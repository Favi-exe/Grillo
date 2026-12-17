// Envía por correo el enlace de acceso a todos los inscritos del webinar actual.
// Toma el enlace de `enlaceAcceso` en src/lib/webinar.ts (o del argumento --enlace).
//
//   node scripts/enviar-enlace-webinar.mjs                         -> solo muestra a quién le escribiría
//   node scripts/enviar-enlace-webinar.mjs --enviar                -> envía de verdad
//   node scripts/enviar-enlace-webinar.mjs --enlace https://... --enviar
//
// Necesita RESEND_API_KEY y un remitente con dominio verificado (RESEND_FROM_EMAIL):
// con el remitente de pruebas de Resend los correos no llegan a los inscritos.
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";

const env = Object.fromEntries(
  fs.readFileSync(".env.local", "utf8").split(/\r?\n/)
    .filter((l) => l && !l.startsWith("#") && l.includes("="))
    .map((l) => { const i = l.indexOf("="); return [l.slice(0, i), l.slice(i + 1).trim().replace(/^"|"$/g, "")]; })
);
const fuente = fs.readFileSync("src/lib/webinar.ts", "utf8");
const slug = /slug:\s*"([^"]+)"/.exec(fuente)?.[1];
const titulo = /titulo:\s*"([^"]+)"/.exec(fuente)?.[1] ?? "el webinar de Griyo";
const argEnlace = process.argv.indexOf("--enlace");
const enlace = argEnlace > 0 ? process.argv[argEnlace + 1] : /enlaceAcceso:\s*"([^"]+)"/.exec(fuente)?.[1];
const enviar = process.argv.includes("--enviar");

if (!enlace || !/^https?:\/\//.test(enlace)) {
  console.error("Falta el enlace: ponlo en enlaceAcceso de src/lib/webinar.ts o pásalo con --enlace https://...");
  process.exit(1);
}
if (enviar && !env.RESEND_API_KEY) {
  console.error("Falta RESEND_API_KEY en .env.local.");
  process.exit(1);
}

const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const { data, error } = await db.from("webinar_inscripciones").select("nombre,email").eq("webinar", slug).order("created_at");
if (error) {
  console.error(error.message);
  process.exit(1);
}
const destinatarios = data.filter((r) => r.email);
console.log(`Webinar "${slug}": ${data.length} inscrito(s), ${destinatarios.length} con correo. Enlace: ${enlace}`);

const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

let enviados = 0;
for (const r of destinatarios) {
  if (!enviar) {
    console.log(`  (sin enviar) ${r.nombre} <${r.email}>`);
    continue;
  }
  const nombre = esc(r.nombre.split(" ")[0]);
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:17px;line-height:1.55;color:#2E2438;max-width:560px">
<p>¡Hola, ${nombre}!</p>
<p>Este es tu enlace para entrar al webinar gratuito <strong>“${esc(titulo)}”</strong>.</p>
<p style="margin:24px 0"><a href="${esc(enlace)}" style="background:#B4561A;color:#ffffff;text-decoration:none;font-weight:bold;font-size:18px;padding:14px 28px;border-radius:999px;display:inline-block">Entrar al webinar</a></p>
<p>Un abrazo,<br>El equipo de Griyo</p>
<p style="font-size:13px;color:#6B5E6E">Recibes este correo porque te inscribiste en griyo.cl/webinar. Si quieres que borremos tus datos, escribe a contacto@griyo.cl.</p>
</div>`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env.RESEND_FROM_EMAIL || "Griyo <onboarding@resend.dev>",
      to: r.email,
      subject: "Tu enlace para el webinar de Griyo",
      html,
    }),
  });
  if (res.ok) enviados++;
  else console.error(`  Falló ${r.email}: ${res.status} ${await res.text()}`);
  await new Promise((ok) => setTimeout(ok, 600));
}
if (enviar) console.log(`Enviados: ${enviados} de ${destinatarios.length}.`);
else console.log("Nada enviado. Agrega --enviar para enviarlos de verdad.");
