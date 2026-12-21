import { createHmac, randomUUID, timingSafeEqual } from "crypto";
import type { PlanPago } from "./planes";

// Cliente mínimo de Suscripciones de MercadoPago (API REST, sin SDK).
// Usa las credenciales de la aplicación "Griyo" dentro de la cuenta de
// Soy Plus: la plata llega a la misma cuenta, pero con webhook propio.
// Sin MP_ACCESS_TOKEN (o sin la Public Key) queda en modo sin pagos (la app muestra los planes y
// avisa que el pago en línea aún no está disponible).

const API = "https://api.mercadopago.com";

export type EstadoPreapproval = "pending" | "authorized" | "paused" | "cancelled";

export interface Preapproval {
  id: string;
  status: EstadoPreapproval | string;
  external_reference?: string | null;
  init_point?: string;
  next_payment_date?: string | null;
  auto_recurring?: { transaction_amount?: number; frequency?: number; frequency_type?: string };
}

export class ErrorMercadoPago extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function isMercadoPagoConfigured(): boolean {
  return Boolean(process.env.MP_ACCESS_TOKEN && process.env.NEXT_PUBLIC_MP_PUBLIC_KEY);
}

async function llamar<T>(ruta: string, init: RequestInit = {}): Promise<T> {
  const token = process.env.MP_ACCESS_TOKEN;
  if (!token) throw new ErrorMercadoPago("MercadoPago no está configurado.", 503);
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  headers.set("Content-Type", "application/json");
  const res = await fetch(`${API}${ruta}`, { ...init, headers, cache: "no-store" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detalle = typeof data?.message === "string" ? data.message : `HTTP ${res.status}`;
    throw new ErrorMercadoPago(detalle, res.status);
  }
  return data as T;
}

/** Referencia externa sin datos personales: solo el id interno y el plan. */
export function referenciaExterna(abueloId: string, plan: PlanPago["id"]): string {
  return `griyo:${abueloId}:${plan}`;
}

export function leerReferenciaExterna(ref: string | null | undefined): { abueloId: string; plan: string } | null {
  const m = /^griyo:([0-9a-f-]{36}):(trimestral|anual)$/i.exec(ref ?? "");
  return m ? { abueloId: m[1], plan: m[2] } : null;
}

function sumarMeses(fecha: Date, meses: number, dias = 0): Date {
  const d = new Date(fecha);
  d.setMonth(d.getMonth() + meses);
  d.setDate(d.getDate() + dias);
  return d;
}

/**
 * Suscripción mensual con la tarjeta ya validada (card token de CardForm):
 * no hace falta cuenta de Mercado Pago. MercadoPago cobra el primer mes al
 * crearla y luego uno por mes. La fecha de término queda pasado el último
 * cobro para que no haya uno de más; igual se cancela al completar los pagos.
 */
export async function crearSuscripcion(params: {
  plan: PlanPago;
  cuotas: number;
  cuotaClp: number;
  abueloId: string;
  payerEmail: string;
  cardTokenId: string;
  backUrl: string;
}): Promise<Preapproval> {
  const ahora = new Date();
  return llamar<Preapproval>("/preapproval", {
    method: "POST",
    headers: { "X-Idempotency-Key": randomUUID() },
    body: JSON.stringify({
      // MercadoPago rechaza el texto con caracteres como la raya larga (—): solo texto simple.
      reason: `Griyo plan ${params.plan.nombre.toLowerCase()} ${params.cuotas} pagos mensuales`,
      external_reference: referenciaExterna(params.abueloId, params.plan.id),
      payer_email: params.payerEmail,
      card_token_id: params.cardTokenId,
      back_url: params.backUrl,
      status: "authorized",
      auto_recurring: {
        frequency: 1,
        frequency_type: "months",
        end_date: sumarMeses(ahora, params.cuotas - 1, 20).toISOString(),
        transaction_amount: params.cuotaClp,
        currency_id: "CLP",
      },
    }),
  });
}

/** Cambia la tarjeta de una suscripción (p. ej. tras un cobro rechazado) y la reactiva. */
export async function cambiarTarjeta(id: string, cardTokenId: string): Promise<Preapproval> {
  return llamar<Preapproval>(`/preapproval/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify({ card_token_id: cardTokenId, status: "authorized" }),
  });
}

interface CobroAutorizado {
  id?: number | string;
  preapproval_id?: string;
  status?: string;
  payment?: { id?: number | string; status?: string } | null;
}

/** Cuántos cobros de la suscripción quedaron efectivamente pagados. */
export async function contarCobrosAprobados(preapprovalId: string): Promise<number> {
  // MercadoPago entrega de a 12 como máximo (un valor mayor en limit da 400).
  let aprobados = 0;
  for (let offset = 0; offset < 120; offset += 12) {
    const data = await llamar<{ results?: CobroAutorizado[]; paging?: { total?: number } }>(
      `/authorized_payments/search?preapproval_id=${encodeURIComponent(preapprovalId)}&limit=12&offset=${offset}`
    );
    const resultados = data.results ?? [];
    aprobados += resultados.filter((c) => c.payment?.status === "approved").length;
    if (resultados.length < 12 || offset + 12 >= (data.paging?.total ?? 0)) break;
  }
  return aprobados;
}

export async function obtenerSuscripcion(id: string): Promise<Preapproval> {
  return llamar<Preapproval>(`/preapproval/${encodeURIComponent(id)}`);
}

export async function cancelarSuscripcion(id: string): Promise<Preapproval> {
  return llamar<Preapproval>(`/preapproval/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify({ status: "cancelled" }),
  });
}

/** Cada cobro de una suscripción ("factura"); trae el id de su suscripción. */
export async function obtenerCobroAutorizado(id: string): Promise<CobroAutorizado> {
  return llamar<CobroAutorizado>(`/authorized_payments/${encodeURIComponent(id)}`);
}

/**
 * Valida el header x-signature de un webhook (HMAC-SHA256 con la clave
 * secreta de la aplicación). Aunque pase, el webhook vuelve a consultar el
 * recurso a MercadoPago: nunca se confía en el contenido de la notificación.
 */
export function firmaWebhookValida(params: {
  xSignature: string | null;
  xRequestId: string | null;
  dataId: string | null;
  secreto: string;
}): boolean {
  const partes = Object.fromEntries(
    (params.xSignature ?? "").split(",").map((p) => {
      const [k, ...v] = p.trim().split("=");
      return [k, v.join("=")];
    })
  );
  const ts = partes.ts;
  const v1 = partes.v1;
  if (!ts || !v1) return false;

  let manifiesto = "";
  if (params.dataId) manifiesto += `id:${params.dataId.toLowerCase()};`;
  if (params.xRequestId) manifiesto += `request-id:${params.xRequestId};`;
  manifiesto += `ts:${ts};`;

  const esperado = createHmac("sha256", params.secreto).update(manifiesto).digest("hex");
  const a = Buffer.from(esperado);
  const b = Buffer.from(v1);
  return a.length === b.length && timingSafeEqual(a, b);
}
