import { NextRequest, NextResponse } from "next/server";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/db/supabaseClient";
import { getUsuarioByAuthId, createUsuario } from "@/lib/db";
import { AuthError, requireSesionSupabase } from "@/lib/auth/server";

/**
 * Completa el alta de alguien que llegó por un link de invitación (ver
 * /api/invitaciones). El abuelo_id se lee de app_metadata, que solo escribe
 * el servidor al invitar. Nunca de user_metadata: ese lo puede editar el
 * propio usuario, y bastaba eso para vincularse a una familia ajena.
 */
export async function POST(req: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Esto necesita Supabase conectado en este servidor." },
      { status: 503 }
    );
  }

  try {
    const { authUserId } = await requireSesionSupabase(req);

    const yaExiste = await getUsuarioByAuthId(authUserId);
    if (yaExiste) {
      return NextResponse.json({ usuario: yaExiste });
    }

    const authHeader = req.headers.get("authorization") ?? "";
    const token = authHeader.slice(7);
    const { data: userData, error: userError } = await getSupabaseClient().auth.getUser(token);
    if (userError || !userData.user) {
      return NextResponse.json({ error: "Sesión inválida o vencida." }, { status: 401 });
    }

    const appMetadata = userData.user.app_metadata ?? {};
    const abueloId = appMetadata.invitacion_abuelo_id as string | undefined;
    if (!abueloId) {
      return NextResponse.json(
        { error: "Esta invitación no tiene una persona mayor asociada." },
        { status: 400 }
      );
    }

    const body = await req.json();
    const { nombre, relacionConAbuelo } = body as { nombre: string; relacionConAbuelo?: string };
    if (!nombre?.trim()) {
      return NextResponse.json({ error: "Falta el nombre" }, { status: 400 });
    }

    const metadataRelacion = userData.user.user_metadata?.relacion as string | undefined;

    const usuario = await createUsuario({
      nombre: nombre.trim(),
      rol: "familiar",
      relacion_con_abuelo: relacionConAbuelo?.trim() || metadataRelacion || null,
      abuelo_id: abueloId,
      auth_user_id: authUserId,
    });

    // La invitación se usa una sola vez.
    await getSupabaseClient().auth.admin.updateUserById(authUserId, {
      app_metadata: { ...appMetadata, invitacion_abuelo_id: null },
    });

    return NextResponse.json({ usuario }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[api/invitaciones/aceptar]", err);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
