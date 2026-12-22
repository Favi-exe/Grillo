import type { Recordatorio } from "@/lib/types";

/** Cuántos minutos después de la hora pedida todavía vale avisar, por si el cron se atrasa. */
const MARGEN_MINUTOS = 5;

const diaEnChile = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Santiago",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const diaDeLaSemana = (fecha: string) => new Date(`${fecha}T12:00:00Z`).getUTCDay();

const enMinutos = (hora: string) => Number(hora.slice(0, 2)) * 60 + Number(hora.slice(3, 5));

/**
 * ¿Este recordatorio corresponde al día `hoy` (YYYY-MM-DD)? El semanal se repite
 * el mismo día de la semana que su primera fecha (o que el día en que se creó).
 */
export function tocaHoy(r: Recordatorio, hoy: string): boolean {
  if (r.frecuencia === "diario") return true;
  if (r.frecuencia === "semanal") {
    const inicio = r.fecha ?? diaEnChile.format(new Date(r.created_at));
    return hoy >= inicio && diaDeLaSemana(hoy) === diaDeLaSemana(inicio);
  }
  return !r.fecha || r.fecha === hoy;
}

/** ¿`ahora` (HH:MM) es la hora del recordatorio o pasó hace muy poco? */
export function esLaHora(hora: string, ahora: string): boolean {
  const atraso = enMinutos(ahora) - enMinutos(hora);
  return atraso >= 0 && atraso < MARGEN_MINUTOS;
}
