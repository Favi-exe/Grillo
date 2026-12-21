import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireAbueloAccess, requireAbueloOFamiliar, requireFamiliar } from "@/lib/auth/server";
import { createAbuelo, updateAbuelo, updateUsuario, getAbuelo } from "@/lib/db";
import { esAvatarId } from "@/lib/avatares";

// Usado por la pantalla del abuelo (token de dispositivo o su propia
// sesión) para saber su propio nombre/notas sin exponer nunca su abuelo_id
// al cliente.
export async function GET(req: NextRequest) {
  try {
    const { abueloId } = await requireAbueloAccess(req);
    const abuelo = await getAbuelo(abueloId);
    if (!abuelo) {
      return NextResponse.json({ error: "No encontrado" }, { status: 404 });
    }
    return NextResponse.json({ abuelo });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[api/abuelos GET]", err);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

// Crea el perfil del abuelo/a y lo vincula al familiar que hace la llamada.
// Por ahora cada cuenta familiar administra un único abuelo (limitación
// conocida del MVP — ver PROGRESO.md).
export async function POST(req: NextRequest) {
  try {
    const ctx = await requireFamiliar(req);
    if (ctx.abueloId) {
      return NextResponse.json(
        { error: "Esta cuenta ya tiene un usuario vinculado." },
        { status: 409 }
      );
    }

    const body = await req.json();
    const { nombre, fechaNacimiento, notasGenerales } = body as {
      nombre: string;
      fechaNacimiento?: string;
      notasGenerales?: string;
    };
    if (!nombre?.trim()) {
      return NextResponse.json({ error: "Falta el nombre" }, { status: 400 });
    }

    const abuelo = await createAbuelo({
      nombre: nombre.trim(),
      fecha_nacimiento: fechaNacimiento || null,
      notas_generales: notasGenerales?.trim() || null,
    });

    await updateUsuario(ctx.usuarioId, { abuelo_id: abuelo.id });

    return NextResponse.json({ abuelo }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[api/abuelos POST]", err);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

// Cambia la cara y la voz con las que Griyo acompaña. Lo pueden hacer la
// persona mayor desde su pantalla o su familia desde /familia.
export async function PATCH(req: NextRequest) {
  try {
    const { abueloId } = await requireAbueloOFamiliar(req);
    const body = await req.json().catch(() => ({}));
    const avatar = (body as { avatar?: unknown }).avatar;
    if (!esAvatarId(avatar)) {
      return NextResponse.json({ error: "Ese avatar no existe." }, { status: 400 });
    }
    try {
      await updateAbuelo(abueloId, { avatar });
    } catch (err) {
      // Si la base aún no tiene la columna, no es un error para quien elige:
      // la elección queda en su dispositivo hasta que se corra el SQL.
      const code = (err as { code?: string })?.code;
      if (code === "42703" || code === "PGRST204") {
        return NextResponse.json({ ok: true, guardadoEnServidor: false });
      }
      throw err;
    }
    return NextResponse.json({ ok: true, guardadoEnServidor: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[api/abuelos PATCH]", err);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
