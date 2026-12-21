import { NextRequest, NextResponse } from "next/server";
import {
  ErrorMercadoPago,
  firmaWebhookValida,
  isMercadoPagoConfigured,
  obtenerCobroAutorizado,
  obtenerSuscripcion,
} from "@/lib/pagos/mercadopago";
import { FaltanTablasPagos, sincronizarPreapproval } from "@/lib/pagos/suscripcion";

// Avisos de MercadoPago (aplicación "Griyo", tópicos de Planes y
// suscripciones). Lo único que se usa del aviso es el id: el estado real se
// vuelve a pedir a MercadoPago antes de tocar la base.
export async function POST(req: NextRequest) {
  if (!isMercadoPagoConfigured()) return NextResponse.json({ ok: true });

  const body = await req.json().catch(() => ({}));
  const tipo = req.nextUrl.searchParams.get("type") ?? body?.type ?? req.nextUrl.searchParams.get("topic");
  const dataId = req.nextUrl.searchParams.get("data.id") ?? (body?.data?.id != null ? String(body.data.id) : null);

  const secreto = process.env.MP_WEBHOOK_SECRET;
  if (secreto) {
    const valida = firmaWebhookValida({
      xSignature: req.headers.get("x-signature"),
      xRequestId: req.headers.get("x-request-id"),
      dataId,
      secreto,
    });
    if (!valida) return NextResponse.json({ error: "Firma no válida" }, { status: 401 });
  }

  if (!dataId) return NextResponse.json({ ok: true });

  try {
    if (tipo === "subscription_preapproval") {
      await sincronizarPreapproval(await obtenerSuscripcion(dataId));
    } else if (tipo === "subscription_authorized_payment") {
      const cobro = await obtenerCobroAutorizado(dataId);
      if (cobro.preapproval_id) {
        await sincronizarPreapproval(await obtenerSuscripcion(cobro.preapproval_id));
      }
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    // Un recurso que MercadoPago no conoce (o que es de otra aplicación) no se
    // va a arreglar reintentando: se acusa recibo para que no insista.
    if (err instanceof ErrorMercadoPago && (err.status === 404 || err.status === 403)) {
      return NextResponse.json({ ok: true, ignorado: true });
    }
    if (err instanceof FaltanTablasPagos) {
      console.error("[webhook mercadopago]", err.message);
    } else {
      console.error("[webhook mercadopago]", tipo, dataId, err);
    }
    // Un 500 hace que MercadoPago reintente más tarde, que es lo que queremos.
    return NextResponse.json({ error: "No se pudo procesar" }, { status: 500 });
  }
}
