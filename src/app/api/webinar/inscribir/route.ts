import { NextRequest, NextResponse } from "next/server";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/db/supabaseClient";
import { esEmailValido, normalizarTelefono } from "@/lib/auth/telefono";
import { WEBINAR } from "@/lib/webinar";
import { correoConfirmacionWebinar } from "@/lib/webinarCorreo";
import { enviarEmail } from "@/lib/notify/email";

export const dynamic = "force-dynamic";

// Freno básico contra abuso: por IP y por instancia del servidor. No es una
// defensa completa (en Vercel cada instancia tiene su propia memoria), pero
// corta lo más burdo sin sumar infraestructura.
const VENTANA_MS = 60_000;
const MAX_POR_VENTANA = 8;
const intentos = new Map<string, number[]>();

function demasiadosIntentos(ip: string): boolean {
  const ahora = Date.now();
  const recientes = (intentos.get(ip) ?? []).filter((t) => ahora - t < VENTANA_MS);
  recientes.push(ahora);
  intentos.set(ip, recientes);
  if (intentos.size > 5000) intentos.clear();
  return recientes.length > MAX_POR_VENTANA;
}

function limpiar(texto: unknown, max: number): string {
  return String(texto ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}

function esTablaFaltante(err: unknown): boolean {
  const code = (err as { code?: string })?.code;
  return code === "42P01" || code === "PGRST205";
}

export async function POST(req: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Las inscripciones todavía no están disponibles." }, { status: 503 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "desconocida";
  if (demasiadosIntentos(ip)) {
    return NextResponse.json({ error: "Demasiados intentos. Espera un minuto y vuelve a probar." }, { status: 429 });
  }

  try {
    const body = await req.json().catch(() => ({}));

    // Campo oculto que una persona nunca llena: si viene con algo, es un bot.
    // Se responde "ok" para que no sepa que lo descartamos.
    if (limpiar(body.sitio_web, 200)) return NextResponse.json({ ok: true });

    const nombre = limpiar(body.nombre, 80);
    if (nombre.length < 2) {
      return NextResponse.json({ error: "Escribe tu nombre." }, { status: 400 });
    }
    const telefono = normalizarTelefono(limpiar(body.telefono, 30));
    if (!telefono) {
      return NextResponse.json(
        { error: "Escribe un número de WhatsApp válido, por ejemplo +56 9 1234 5678." },
        { status: 400 }
      );
    }
    const email = limpiar(body.email, 120).toLowerCase();
    if (!esEmailValido(email)) {
      return NextResponse.json({ error: "Escribe tu correo: ahí te llega el enlace para entrar." }, { status: 400 });
    }
    if (body.acepto !== true) {
      return NextResponse.json({ error: "Hace falta aceptar para poder escribirte." }, { status: 400 });
    }
    const origen = limpiar(body.origen, 120) || null;

    const { error } = await getSupabaseClient()
      .from("webinar_inscripciones")
      .upsert({ webinar: WEBINAR.slug, nombre, telefono, email, origen }, { onConflict: "webinar,telefono" });
    if (error) throw error;

    // La inscripción ya quedó guardada: si el correo falla, no se le dice a la
    // persona que algo salió mal; se puede reenviar después con el script.
    const correo = correoConfirmacionWebinar(nombre);
    await enviarEmail({ to: email, ...correo }).catch((err) => console.error("[api/webinar/inscribir] correo", err));

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (esTablaFaltante(err)) {
      console.error("[api/webinar/inscribir] falta la tabla webinar_inscripciones (correr supabase/schema.sql)");
      return NextResponse.json({ error: "Las inscripciones todavía no están disponibles." }, { status: 503 });
    }
    console.error("[api/webinar/inscribir]", err);
    return NextResponse.json({ error: "No pudimos guardar tu inscripción. Intenta de nuevo." }, { status: 500 });
  }
}
