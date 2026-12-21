import { NextRequest, NextResponse } from "next/server";
import { AuthError, requireFamiliarConAbuelo } from "@/lib/auth/server";
import { esEmailSintetico } from "@/lib/auth/telefono";
import { getSupabaseClient } from "@/lib/db/supabaseClient";
import { esPlanPago, PLANES_PAGO } from "@/lib/pagos/planes";
import {
  cambiarTarjeta,
  cancelarSuscripcion,
  crearSuscripcion,
  ErrorMercadoPago,
  isMercadoPagoConfigured,
} from "@/lib/pagos/mercadopago";
import {
  condicionesParaPlan,
  FaltanTablasPagos,
  obtenerEstadoPlan,
  PlanNoDisponible,
  registrarSuscripcion,
  sincronizarAbiertas,
  sincronizarPreapproval,
  sincronizarRecienCreada,
  suscripcionVigente,
} from "@/lib/pagos/suscripcion";

const URL_APP = (process.env.NEXT_PUBLIC_APP_URL || "https://www.griyo.cl").replace(/\/$/, "");
const CORREO = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;
const TOKEN = /^[A-Za-z0-9_-]{8,128}$/;

function noHabilitado() {
  return NextResponse.json({ error: "El pago en línea todavía no está habilitado." }, { status: 503 });
}

function responderError(err: unknown, donde: string) {
  if (err instanceof AuthError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
  if (err instanceof FaltanTablasPagos) return noHabilitado();
  if (err instanceof PlanNoDisponible) {
    return NextResponse.json({ error: err.message }, { status: 409 });
  }
  if (err instanceof ErrorMercadoPago) {
    console.error(`[api/suscripcion ${donde}] MercadoPago`, err.status, err.message);
    // Un 400 de MercadoPago al crear o cambiar la tarjeta casi siempre es la tarjeta.
    const msg =
      err.status === 400
        ? "Mercado Pago no aceptó la tarjeta. Revisa los datos o prueba con otra."
        : "Mercado Pago no respondió como esperábamos. Inténtalo de nuevo en unos minutos.";
    return NextResponse.json({ error: msg }, { status: 502 });
  }
  console.error(`[api/suscripcion ${donde}]`, err);
  return NextResponse.json({ error: "Error interno" }, { status: 500 });
}

async function correoDeLaCuenta(authUserId: string): Promise<string | null> {
  const { data } = await getSupabaseClient().auth.admin.getUserById(authUserId);
  const correo = data.user?.email ?? null;
  const contacto = data.user?.app_metadata?.email_contacto;
  // Las cuentas creadas con número de WhatsApp llevan un correo interno que no sirve para pagar.
  if (correo && !esEmailSintetico(correo)) return correo;
  return typeof contacto === "string" ? contacto : null;
}

// Plan actual de la familia, con lo que puede contratar desde ahí.
export async function GET(req: NextRequest) {
  try {
    const { abueloId, authUserId } = await requireFamiliarConAbuelo(req);
    if (isMercadoPagoConfigured()) {
      try {
        await sincronizarAbiertas(abueloId);
      } catch (err) {
        if (!(err instanceof FaltanTablasPagos)) throw err;
      }
    }
    const estado = await obtenerEstadoPlan(abueloId);
    return NextResponse.json({
      ...estado,
      pagosDisponibles: isMercadoPagoConfigured(),
      correoSugerido: await correoDeLaCuenta(authUserId),
      planes: Object.values(PLANES_PAGO),
    });
  } catch (err) {
    return responderError(err, "GET");
  }
}

// Crea la suscripción mensual con la tarjeta que la familia ingresó en el
// formulario de Mercado Pago (llega como token; la tarjeta nunca pasa por aquí).
export async function POST(req: NextRequest) {
  try {
    const { abueloId, usuarioId } = await requireFamiliarConAbuelo(req);
    if (!isMercadoPagoConfigured()) return noHabilitado();

    const body = await req.json().catch(() => ({}));
    const plan = body.plan;
    const correo = typeof body.correo === "string" ? body.correo.trim().toLowerCase() : "";
    const token = typeof body.token === "string" ? body.token : "";
    if (!esPlanPago(plan)) {
      return NextResponse.json({ error: "Elige el plan trimestral o el anual." }, { status: 400 });
    }
    if (!CORREO.test(correo)) {
      return NextResponse.json({ error: "Escribe un correo válido para los comprobantes." }, { status: 400 });
    }
    if (!TOKEN.test(token)) {
      return NextResponse.json({ error: "Faltan los datos de la tarjeta." }, { status: 400 });
    }

    const condiciones = await condicionesParaPlan(abueloId, plan);
    const pre = await crearSuscripcion({
      plan: PLANES_PAGO[plan],
      cuotas: condiciones.cuotas,
      cuotaClp: condiciones.cuotaClp,
      abueloId,
      payerEmail: correo,
      cardTokenId: token,
      backUrl: `${URL_APP}/familia`,
    });
    if (!pre.id) throw new ErrorMercadoPago("La suscripción no trajo id.", 502);
    await registrarSuscripcion({ pre, abueloId, usuarioId, condiciones });
    try {
      await sincronizarRecienCreada(pre.id);
    } catch (err) {
      // La suscripción ya quedó creada y registrada; el conteo se pone al día después.
      console.error("[api/suscripcion POST] no se pudo revisar el primer cobro", pre.id, err);
    }

    return NextResponse.json({ ok: true, estado: await obtenerEstadoPlan(abueloId) });
  } catch (err) {
    return responderError(err, "POST");
  }
}

// Cambia la tarjeta del plan en curso (p. ej. si un cobro fue rechazado).
export async function PATCH(req: NextRequest) {
  try {
    const { abueloId } = await requireFamiliarConAbuelo(req);
    if (!isMercadoPagoConfigured()) return noHabilitado();
    const body = await req.json().catch(() => ({}));
    const token = typeof body.token === "string" ? body.token : "";
    if (!TOKEN.test(token)) {
      return NextResponse.json({ error: "Faltan los datos de la tarjeta." }, { status: 400 });
    }
    const vigente = await suscripcionVigente(abueloId);
    if (!vigente) {
      return NextResponse.json({ error: "No hay un plan en curso al que cambiarle la tarjeta." }, { status: 404 });
    }
    await sincronizarPreapproval(await cambiarTarjeta(vigente.id, token));
    return NextResponse.json({ ok: true, estado: await obtenerEstadoPlan(abueloId) });
  } catch (err) {
    return responderError(err, "PATCH");
  }
}

// Cancela los cobros que faltan del plan en curso.
export async function DELETE(req: NextRequest) {
  try {
    const { abueloId } = await requireFamiliarConAbuelo(req);
    if (!isMercadoPagoConfigured()) return noHabilitado();
    const vigente = await suscripcionVigente(abueloId);
    if (!vigente) {
      return NextResponse.json({ error: "No hay un plan en curso para cancelar." }, { status: 404 });
    }
    await sincronizarPreapproval(await cancelarSuscripcion(vigente.id));
    return NextResponse.json({ ok: true, estado: await obtenerEstadoPlan(abueloId) });
  } catch (err) {
    return responderError(err, "DELETE");
  }
}
