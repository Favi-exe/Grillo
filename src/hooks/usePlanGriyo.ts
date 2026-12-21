"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchFamiliar } from "@/lib/auth/fetchConAuth";
import type { EstadoSuscripcion } from "@/lib/types";
import type { CondicionesCobro, PlanPago, PlanPagoId } from "@/lib/pagos/planes";

export interface CobroEnCurso {
  plan: PlanPagoId;
  estadoMp: string;
  cuotaClp: number;
  cuotasPagadas: number;
  cuotasTotal: number;
  abonoMeses: number;
  completado: boolean;
  proximoCobro: string | null;
}

export interface PlanGriyoEstado {
  plan: string | null;
  estado: EstadoSuscripcion | null;
  libroIncluido: boolean;
  cobro: CobroEnCurso | null;
  ofertaAnual: CondicionesCobro | null;
  pagosDisponibles: boolean;
  correoSugerido: string | null;
  planes: PlanPago[];
}

// Varias tarjetas de /familia leen el plan (la del plan, la oferta del anual y
// la del libro): comparten una sola consulta y se enteran juntas de los cambios.
let enCurso: Promise<PlanGriyoEstado> | null = null;
const oyentes = new Set<(e: PlanGriyoEstado) => void>();

async function pedir(): Promise<PlanGriyoEstado> {
  const res = await fetchFamiliar("/api/suscripcion");
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "No pudimos revisar el plan");
  return data as PlanGriyoEstado;
}

export function recargarPlanGriyo(): Promise<PlanGriyoEstado> {
  enCurso = pedir();
  enCurso.then((e) => oyentes.forEach((o) => o(e))).catch(() => {});
  return enCurso;
}

/** Reparte un estado que ya llegó (p. ej. en la respuesta de pagar) sin volver a pedirlo. */
export function publicarPlanGriyo(e: PlanGriyoEstado): void {
  enCurso = Promise.resolve(e);
  oyentes.forEach((o) => o(e));
}

export function usePlanGriyo() {
  const [estado, setEstado] = useState<PlanGriyoEstado | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    oyentes.add(setEstado);
    (enCurso ?? recargarPlanGriyo())
      .then(setEstado)
      .catch((err) => setError(err instanceof Error ? err.message : "No pudimos revisar el plan"));
    return () => {
      oyentes.delete(setEstado);
      if (oyentes.size === 0) enCurso = null;
    };
  }, []);

  const recargar = useCallback(() => recargarPlanGriyo(), []);
  return { estado, error, recargar };
}
