import { getSupabaseClient } from "@/lib/db/supabaseClient";
import { avisarCobroFallido } from "@/lib/pagos/avisoCobro";
import type { EstadoSuscripcion, Suscripcion } from "@/lib/types";
import {
  condicionesNormales,
  condicionesPasoAnual,
  esPlanPago,
  PLANES_PAGO,
  type CondicionesCobro,
  type PlanPagoId,
} from "./planes";
import {
  cancelarSuscripcion,
  contarCobrosAprobados,
  leerReferenciaExterna,
  obtenerSuscripcion,
  type Preapproval,
} from "./mercadopago";

// Cada suscripción de MercadoPago queda en `suscripciones_mp`, con cuántos
// pagos lleva y cuántos le tocan. Lo vigente se refleja en la tabla
// `suscripciones` de siempre (la que ve y edita /admin).

export class FaltanTablasPagos extends Error {
  constructor() {
    super("Falta crear la tabla de pagos: corre el bloque \"Pagos con MercadoPago\" de supabase/schema.sql en Supabase.");
  }
}

export class PlanNoDisponible extends Error {}

interface FilaMp {
  id: string;
  abuelo_id: string;
  usuario_id: string | null;
  plan: PlanPagoId;
  estado_mp: string;
  monto_clp: number;
  cuotas_total: number;
  cuotas_pagadas: number;
  abono_meses: number;
  proximo_cobro: string | null;
  created_at: string;
  updated_at: string;
}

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

export interface EstadoPlan {
  plan: string | null;
  estado: EstadoSuscripcion | null;
  libroIncluido: boolean;
  cobro: CobroEnCurso | null;
  ofertaAnual: CondicionesCobro | null;
}

function tablaFaltante(error: { code?: string } | null): boolean {
  return error?.code === "42P01" || error?.code === "PGRST205";
}

function fechaChile(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-CA", { timeZone: "America/Santiago" });
}

function hoyChile(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "America/Santiago" });
}

function completado(f: FilaMp): boolean {
  return f.cuotas_pagadas >= f.cuotas_total;
}

/**
 * El plan que cuenta hoy: el más nuevo que se está cobrando o que llegó a
 * pagar algo. Los intentos abandonados (cancelados o pendientes sin ningún
 * pago) no cuentan.
 */
function cobroActual(filas: FilaMp[]): FilaMp | null {
  return (
    filas.find((f) => f.estado_mp === "authorized" || f.estado_mp === "paused" || f.cuotas_pagadas > 0) ?? null
  );
}

/**
 * Quién puede bajar el libro: quien completó los 12 pagos del anual (contando
 * los meses del trimestral que se abonaron al pasarse), las cuentas piloto o
 * en prueba, y un plan anual que el administrador activó a mano.
 */
function incluyeLibro(s: Suscripcion | null, filas: FilaMp[]): boolean {
  if (s?.estado === "piloto" || s?.estado === "prueba") return true;
  const anuales = filas.filter((f) => f.plan === "anual");
  if (anuales.some((f) => f.cuotas_pagadas + f.abono_meses >= PLANES_PAGO.anual.cuotas)) return true;
  return s?.plan === "anual" && s.estado === "activa" && anuales.length === 0;
}

async function leerSuscripcion(abueloId: string): Promise<Suscripcion | null> {
  const { data, error } = await getSupabaseClient()
    .from("suscripciones")
    .select("*")
    .eq("abuelo_id", abueloId)
    .maybeSingle();
  if (error) {
    if (tablaFaltante(error)) return null;
    throw error;
  }
  return (data as Suscripcion | null) ?? null;
}

async function leerFilasMp(abueloId: string): Promise<FilaMp[]> {
  const { data, error } = await getSupabaseClient()
    .from("suscripciones_mp")
    .select("*")
    .eq("abuelo_id", abueloId)
    .order("created_at", { ascending: false });
  if (error) {
    if (tablaFaltante(error) || error.code === "42703") throw new FaltanTablasPagos();
    throw error;
  }
  return (data as FilaMp[]) ?? [];
}

export async function obtenerEstadoPlan(abueloId: string): Promise<EstadoPlan> {
  const suscripcion = await leerSuscripcion(abueloId);
  let filas: FilaMp[] = [];
  try {
    filas = await leerFilasMp(abueloId);
  } catch (err) {
    if (!(err instanceof FaltanTablasPagos)) throw err;
  }
  const actual = cobroActual(filas);
  return {
    plan: suscripcion?.plan ?? null,
    estado: suscripcion?.estado ?? null,
    libroIncluido: incluyeLibro(suscripcion, filas),
    cobro: actual
      ? {
          plan: actual.plan,
          estadoMp: actual.estado_mp,
          cuotaClp: actual.monto_clp,
          cuotasPagadas: actual.cuotas_pagadas,
          cuotasTotal: actual.cuotas_total,
          abonoMeses: actual.abono_meses,
          completado: completado(actual),
          proximoCobro: fechaChile(actual.proximo_cobro),
        }
      : null,
    ofertaAnual: actual?.plan === "trimestral" ? condicionesPasoAnual(actual.cuotas_pagadas) : null,
  };
}

/**
 * Con qué condiciones se puede contratar `plan` hoy. Desde el trimestral (en
 * curso o terminado) el anual sale con los meses ya pagados descontados.
 */
export async function condicionesParaPlan(abueloId: string, plan: PlanPagoId): Promise<CondicionesCobro> {
  const actual = cobroActual(await leerFilasMp(abueloId));
  const enCurso = actual && !completado(actual) && (actual.estado_mp === "authorized" || actual.estado_mp === "paused");

  if (actual?.plan === "trimestral" && plan === "anual" && (enCurso || completado(actual))) {
    return condicionesPasoAnual(actual.cuotas_pagadas);
  }
  if (enCurso && actual.plan === "anual") {
    throw new PlanNoDisponible("Ya tienen el plan anual en curso.");
  }
  if (enCurso && actual.plan === plan) {
    throw new PlanNoDisponible("Ya tienen este plan en curso.");
  }
  return condicionesNormales(plan);
}

export async function registrarSuscripcion(params: {
  pre: Preapproval;
  abueloId: string;
  usuarioId: string;
  condiciones: CondicionesCobro;
}): Promise<void> {
  const { pre, condiciones } = params;
  const { error } = await getSupabaseClient().from("suscripciones_mp").insert({
    id: pre.id,
    abuelo_id: params.abueloId,
    usuario_id: params.usuarioId,
    plan: condiciones.plan,
    estado_mp: pre.status,
    monto_clp: condiciones.cuotaClp,
    cuotas_total: condiciones.cuotas,
    abono_meses: condiciones.abonoMeses,
    proximo_cobro: pre.next_payment_date ?? null,
  });
  if (error) {
    if (tablaFaltante(error) || error.code === "42703") throw new FaltanTablasPagos();
    throw error;
  }
}

/**
 * Recién creada, MercadoPago cobra el primer mes en unos segundos: se espera
 * un poco a que aparezca para que la familia vea "pago 1 de N" al tiro.
 */
export async function sincronizarRecienCreada(preapprovalId: string): Promise<void> {
  for (let intento = 0; intento < 4; intento++) {
    const pre = await obtenerSuscripcion(preapprovalId);
    await sincronizarPreapproval(pre);
    if (pre.status !== "authorized" && pre.status !== "pending") return;
    const { data } = await getSupabaseClient()
      .from("suscripciones_mp")
      .select("cuotas_pagadas")
      .eq("id", preapprovalId)
      .maybeSingle();
    if ((data?.cuotas_pagadas ?? 0) > 0) return;
    await new Promise((r) => setTimeout(r, 1500));
  }
}

/** La suscripción que hoy se puede cancelar o a la que se le puede cambiar la tarjeta. */
export async function suscripcionVigente(abueloId: string): Promise<FilaMp | null> {
  const actual = cobroActual(await leerFilasMp(abueloId));
  if (!actual || completado(actual)) return null;
  return actual.estado_mp === "authorized" || actual.estado_mp === "paused" ? actual : null;
}

/**
 * Lleva a la base lo que dice MercadoPago de una suscripción. Se llama desde
 * el webhook, al crearla y al cambiar la tarjeta, así que debe poder correr
 * más de una vez con el mismo dato sin efectos distintos.
 */
export async function sincronizarPreapproval(pre: Preapproval): Promise<void> {
  const ref = leerReferenciaExterna(pre.external_reference);
  if (!ref || !esPlanPago(ref.plan)) return;
  const plan = ref.plan;
  const db = getSupabaseClient();

  const filas = await leerFilasMp(ref.abueloId);
  const fila = filas.find((f) => f.id === pre.id);
  // Solo se sincronizan suscripciones que esta app creó y registró.
  if (!fila) return;

  let pagadas = fila.cuotas_pagadas;
  try {
    pagadas = Math.max(pagadas, await contarCobrosAprobados(pre.id));
  } catch (err) {
    console.error("[pagos] no se pudieron contar los cobros", pre.id, err);
  }
  const terminado = pagadas >= fila.cuotas_total;

  let estadoMp = pre.status;
  if (terminado && pre.status === "authorized") {
    // Completó sus pagos: se cierra para que MercadoPago no cobre un mes de más.
    try {
      estadoMp = (await cancelarSuscripcion(pre.id)).status;
    } catch (err) {
      console.error("[pagos] no se pudo cerrar la suscripción completada", pre.id, err);
    }
  }

  const ahora = new Date().toISOString();
  const proximoCobro = terminado ? null : pre.next_payment_date ?? null;
  const { error: errFila } = await db
    .from("suscripciones_mp")
    .update({ estado_mp: estadoMp, cuotas_pagadas: pagadas, proximo_cobro: proximoCobro, updated_at: ahora })
    .eq("id", pre.id);
  if (errFila) throw errFila;

  // Solo al pasar a pausada (no en cada aviso repetido): se le cuenta a la familia.
  if (pre.status === "paused" && fila.estado_mp !== "paused") {
    await avisarCobroFallido(ref.abueloId, plan).catch((err) =>
      console.error("[pagos] fallo avisando del cobro fallido", pre.id, err)
    );
  }

  const actual = await leerSuscripcion(ref.abueloId);
  const espejo = async (cambios: Partial<Suscripcion>) => {
    const { error } = await db
      .from("suscripciones")
      .upsert({ abuelo_id: ref.abueloId, ...cambios, updated_at: ahora }, { onConflict: "abuelo_id" });
    if (error && !tablaFaltante(error)) throw error;
  };

  if (terminado) {
    await espejo({
      plan,
      estado: "activa",
      precio_clp: fila.monto_clp,
      proximo_cobro: null,
      notas: `Plan ${plan} completado: ${pagadas} de ${fila.cuotas_total} pagos con MercadoPago (${pre.id})`,
    });
    return;
  }

  if (pre.status === "authorized") {
    const mismoPlanActivo = actual?.plan === plan && actual?.estado === "activa";
    await espejo({
      plan,
      estado: "activa",
      precio_clp: fila.monto_clp,
      inicio: mismoPlanActivo ? actual?.inicio ?? hoyChile() : hoyChile(),
      proximo_cobro: fechaChile(proximoCobro),
      notas: `Pago mensual con MercadoPago: ${pagadas} de ${fila.cuotas_total} pagos (${pre.id})`,
    });

    // Al pasar del trimestral al anual (o si quedó un intento colgado) se
    // cancela lo anterior en MercadoPago para no cobrar dos planes a la vez.
    const otras = filas.filter(
      (f) => f.id !== pre.id && (f.estado_mp === "authorized" || f.estado_mp === "pending" || f.estado_mp === "paused")
    );
    for (const otra of otras) {
      try {
        const cancelada = await cancelarSuscripcion(otra.id);
        await db.from("suscripciones_mp").update({ estado_mp: cancelada.status, updated_at: ahora }).eq("id", otra.id);
      } catch (err) {
        console.error("[pagos] no se pudo cancelar la suscripción anterior", otra.id, err);
      }
    }
    return;
  }

  if (pre.status === "cancelled" || pre.status === "paused") {
    const quedaOtra = filas.some((f) => f.id !== pre.id && f.estado_mp === "authorized");
    if (quedaOtra || !actual || actual.plan !== plan || actual.estado !== "activa") return;
    const { error } = await db
      .from("suscripciones")
      .update({ estado: pre.status === "cancelled" ? "cancelada" : "pausada", updated_at: ahora })
      .eq("abuelo_id", ref.abueloId);
    if (error && !tablaFaltante(error)) throw error;
  }
}

const REVISAR_CADA_MS = 12 * 60 * 60 * 1000;

/**
 * Revisa en MercadoPago las suscripciones abiertas que pueden haber cambiado
 * (ya pasó la fecha de cobro o hace rato que no se revisan), por si un aviso
 * del webhook no llegó. Así la mayoría de las visitas no consulta a MercadoPago.
 */
export async function sincronizarAbiertas(abueloId: string): Promise<void> {
  const filas = await leerFilasMp(abueloId);
  const ahora = Date.now();
  const abiertas = filas.filter((f) => {
    if (f.estado_mp === "pending") return true;
    if ((f.estado_mp !== "authorized" && f.estado_mp !== "paused") || completado(f)) return false;
    const cobroPasado = f.proximo_cobro ? new Date(f.proximo_cobro).getTime() <= ahora : false;
    // El primer cobro se aprueba unos segundos después de crear la suscripción.
    const esperandoPrimerPago = f.cuotas_pagadas === 0 && ahora - new Date(f.created_at).getTime() < 2 * 24 * 60 * 60 * 1000;
    return cobroPasado || esperandoPrimerPago || ahora - new Date(f.updated_at).getTime() > REVISAR_CADA_MS;
  });
  for (const fila of abiertas) {
    try {
      await sincronizarPreapproval(await obtenerSuscripcion(fila.id));
    } catch (err) {
      console.error("[pagos] no se pudo revisar la suscripción", fila.id, err);
    }
  }
}
