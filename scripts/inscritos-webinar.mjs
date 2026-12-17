// Lista a quienes se inscribieron a un webinar, para escribirles (enlace de acceso, recordatorio, etc.).
//
//   node scripts/inscritos-webinar.mjs                 -> tabla en pantalla (webinar actual de src/lib/webinar.ts)
//   node scripts/inscritos-webinar.mjs --csv > lista.csv
//   node scripts/inscritos-webinar.mjs otro-slug       -> otro webinar
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";

const env = Object.fromEntries(
  fs.readFileSync(".env.local", "utf8").split(/\r?\n/)
    .filter((l) => l && !l.startsWith("#") && l.includes("="))
    .map((l) => { const i = l.indexOf("="); return [l.slice(0, i), l.slice(i + 1).trim().replace(/^"|"$/g, "")]; })
);
const slugActual = /slug:\s*"([^"]+)"/.exec(fs.readFileSync("src/lib/webinar.ts", "utf8"))?.[1];
const slug = process.argv.find((a, i) => i >= 2 && !a.startsWith("--")) ?? slugActual;
const csv = process.argv.includes("--csv");

const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const { data, error } = await db
  .from("webinar_inscripciones")
  .select("nombre,telefono,email,origen,created_at")
  .eq("webinar", slug)
  .order("created_at");

if (error) {
  process.exitCode = 1;
  console.error(error.code === "PGRST205" || error.code === "42P01"
    ? "Falta crear la tabla: corre el bloque 'Inscripciones a webinars' de supabase/schema.sql en el SQL editor de Supabase."
    : error.message);
} else if (csv) {
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  console.log("nombre,whatsapp,correo,origen,inscrito_en");
  for (const r of data) console.log([r.nombre, r.telefono, r.email, r.origen, r.created_at].map(esc).join(","));
} else {
  console.log(`Webinar "${slug}": ${data.length} inscrito(s)`);
  console.table(data.map((r) => ({ nombre: r.nombre, whatsapp: r.telefono, correo: r.email ?? "", origen: r.origen ?? "", inscrito: r.created_at.slice(0, 16).replace("T", " ") })));
}
