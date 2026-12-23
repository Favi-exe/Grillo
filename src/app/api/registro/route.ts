import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/db/supabaseClient";
import { esEmailSintetico, esEmailValido, normalizarTelefono } from "@/lib/auth/telefono";
import { crearCuentaAuth, CuentaYaExisteError } from "@/lib/auth/crearCuenta";

/**
 * Alta de un familiar con correo o con número de WhatsApp/teléfono (basta uno
 * de los dos). La cuenta se crea ya confirmada vía la Admin API. El perfil
 * (nombre, relación, persona mayor) se completa después, en el onboarding de
 * /familia.
 */
export async function POST(req: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Crear una cuenta necesita Supabase conectado en este servidor." },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const { telefono, password, email } = body as {
      telefono?: string;
      password?: string;
      email?: string;
    };

    const telefonoNormalizado = telefono?.trim() ? normalizarTelefono(telefono) : null;
    if (telefono?.trim() && !telefonoNormalizado) {
      return NextResponse.json(
        { error: "Escribe un número de WhatsApp válido, por ejemplo +56 9 1234 5678." },
        { status: 400 }
      );
    }
    const correo = email?.trim().toLowerCase() || null;
    if (correo && (!esEmailValido(correo) || esEmailSintetico(correo))) {
      return NextResponse.json({ error: "Ese correo no parece válido." }, { status: 400 });
    }
    if (!telefonoNormalizado && !correo) {
      return NextResponse.json({ error: "Escribe tu correo o tu número de WhatsApp." }, { status: 400 });
    }
    if (!password || password.length < 6) {
      return NextResponse.json(
        { error: "La contraseña tiene que tener al menos 6 caracteres." },
        { status: 400 }
      );
    }
    await crearCuentaAuth({ telefono: telefonoNormalizado, email: correo, password });
    return NextResponse.json({ identificador: telefonoNormalizado ?? correo }, { status: 201 });
  } catch (err) {
    if (err instanceof CuentaYaExisteError) {
      return NextResponse.json(
        { error: "Ya existe una cuenta con esos datos. Ingresa, o recupera tu contraseña." },
        { status: 409 }
      );
    }
    console.error("[api/registro]", err);
    return NextResponse.json({ error: "No pudimos crear la cuenta. Intenta de nuevo." }, { status: 500 });
  }
}
