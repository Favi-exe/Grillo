import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireAdmin } from "@/lib/auth/server";
import { construirResumenWebinar } from "@/lib/admin/webinar";

export const dynamic = "force-dynamic";

// Inscritos al webinar actual, con datos de contacto. Solo cuentas de ADMIN_EMAILS.
export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req);
    const resumen = await construirResumenWebinar();
    return NextResponse.json(resumen, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[api/admin/webinar GET]", err);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
