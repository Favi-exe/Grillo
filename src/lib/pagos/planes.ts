// Planes que la familia puede contratar y pagar con tarjeta (MercadoPago).
// Los dos se cobran mes a mes y terminan solos al completar sus pagos.
// Solo el anual trae el libro Legado Vivo, y se libera al completar los 12
// pagos; las historias se guardan con cualquier plan, así que el libro sale
// con todo lo conversado desde el primer día.
export type PlanPagoId = "trimestral" | "anual";

export interface PlanPago {
  id: PlanPagoId;
  nombre: string;
  cuotaClp: number;
  cuotas: number;
  totalClp: number;
  incluyeLibro: boolean;
}

export const PLANES_PAGO: Record<PlanPagoId, PlanPago> = {
  trimestral: {
    id: "trimestral",
    nombre: "Trimestral",
    cuotaClp: 39990,
    cuotas: 3,
    totalClp: 119970,
    incluyeLibro: false,
  },
  anual: {
    id: "anual",
    nombre: "Anual",
    cuotaClp: 19990,
    cuotas: 12,
    totalClp: 239880,
    incluyeLibro: true,
  },
};

export interface CondicionesCobro {
  plan: PlanPagoId;
  cuotas: number;
  cuotaClp: number;
  abonoMeses: number;
}

export function condicionesNormales(plan: PlanPagoId): CondicionesCobro {
  return { plan, cuotas: PLANES_PAGO[plan].cuotas, cuotaClp: PLANES_PAGO[plan].cuotaClp, abonoMeses: 0 };
}

/**
 * Paso del trimestral al anual: los meses ya pagados del trimestral cuentan
 * como meses del año, y lo pagado se descuenta del total del anual. El resto
 * se reparte en los meses que faltan (se redondea hacia abajo, a favor de la
 * familia).
 */
export function condicionesPasoAnual(pagosTrimestral: number): CondicionesCobro {
  const abonoMeses = Math.max(0, Math.min(PLANES_PAGO.trimestral.cuotas, Math.floor(pagosTrimestral)));
  const cuotas = PLANES_PAGO.anual.cuotas - abonoMeses;
  const restante = PLANES_PAGO.anual.totalClp - abonoMeses * PLANES_PAGO.trimestral.cuotaClp;
  return { plan: "anual", cuotas, cuotaClp: Math.floor(restante / cuotas), abonoMeses };
}

export function esPlanPago(v: unknown): v is PlanPagoId {
  return v === "trimestral" || v === "anual";
}

export function formatoClp(monto: number): string {
  return `$${monto.toLocaleString("es-CL")}`;
}
