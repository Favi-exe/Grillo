"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchFamiliar } from "@/lib/auth/fetchConAuth";
import type { ResumenWebinar } from "@/lib/admin/webinar";
import { CalendarIcon, MailIcon, PeopleIcon, SearchIcon } from "@/components/icons";
import { Chip, diaCalendario, fechaCorta, numero, Tarjeta, TituloSeccion, VacioInfo } from "./ui";

const COLOR_CANAL: Record<string, string> = {
  Instagram: "bg-ember-500",
  Facebook: "bg-dusk-500",
  WhatsApp: "bg-gold-500",
  Directo: "bg-sand-500",
};

function descargarCsv(r: ResumenWebinar) {
  const esc = (v: string | null) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const filas = [
    ["nombre", "correo", "whatsapp", "canal", "detalle", "inscrito_en"],
    ...r.inscritos.map((i) => [i.nombre, i.email, i.telefono, i.canal, i.detalle, i.creadoEn]),
  ];
  // BOM para que Excel abra bien las tildes.
  const blob = new Blob(["﻿" + filas.map((f) => f.map(esc).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `inscritos-${r.webinar.slug}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function VistaWebinar() {
  const [datos, setDatos] = useState<ResumenWebinar | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");

  const cargar = useCallback(async () => {
    try {
      const res = await fetchFamiliar("/api/admin/webinar");
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "No se pudo cargar el webinar.");
      setDatos(data as ResumenWebinar);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo cargar el webinar.");
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const filtrados = useMemo(() => {
    if (!datos) return [];
    const q = busqueda.trim().toLowerCase();
    if (!q) return datos.inscritos;
    return datos.inscritos.filter((i) => [i.nombre, i.email, i.telefono, i.canal, i.detalle].some((v) => v?.toLowerCase().includes(q)));
  }, [datos, busqueda]);

  if (error) return <Tarjeta><VacioInfo>{error}</VacioInfo></Tarjeta>;
  if (!datos) return <div className="bg-white rounded-3xl shadow-warm-sm h-48 animate-pulse" aria-label="Cargando webinar" />;
  if (!datos.disponible) {
    return (
      <Tarjeta>
        <VacioInfo>Todavía no existe la tabla de inscripciones. Corre el bloque del webinar de supabase/schema.sql en Supabase.</VacioInfo>
      </Tarjeta>
    );
  }

  const maxCanal = Math.max(1, ...datos.porCanal.map((c) => c.total));
  const maxDia = Math.max(1, ...datos.porDia.map((d) => d.total));
  const hoy = datos.porDia.at(-1)?.total ?? 0;
  const fecha = datos.webinar.fechaISO
    ? new Intl.DateTimeFormat("es-CL", { timeZone: "America/Santiago", weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(datos.webinar.fechaISO))
    : "Fecha por confirmar";

  return (
    <div className="flex flex-col gap-5">
      <Tarjeta>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ember-700 uppercase tracking-wide">Webinar actual</p>
            <h2 className="font-heading text-2xl font-semibold text-sand-900 leading-tight">{datos.webinar.titulo}</h2>
            <p className="mt-1 flex items-center gap-2 text-sand-800"><CalendarIcon className="w-5 h-5" />{fecha} h</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href="/webinar" target="_blank" rel="noopener noreferrer" className="min-h-[46px] inline-flex items-center px-5 rounded-full border-2 border-dusk-300 font-semibold text-dusk-800 hover:bg-dusk-50">
              Ver la página
            </a>
            <button
              type="button"
              onClick={() => descargarCsv(datos)}
              disabled={!datos.total}
              className="min-h-[46px] px-5 rounded-full bg-ember-600 text-white font-semibold hover:bg-ember-700 disabled:opacity-50"
            >
              Descargar planilla
            </button>
          </div>
        </div>
        <dl className="mt-6 grid gap-3 sm:grid-cols-3">
          {[
            { Icono: PeopleIcon, t: "Inscritos", v: numero.format(datos.total) },
            { Icono: CalendarIcon, t: "Hoy", v: numero.format(hoy) },
            { Icono: MailIcon, t: "Con correo", v: numero.format(datos.conCorreo) },
          ].map(({ Icono, t, v }) => (
            <div key={t} className="rounded-2xl bg-sand-100 px-4 py-3">
              <dt className="flex items-center gap-2 text-sm font-semibold text-sand-800"><Icono className="w-4 h-4" />{t}</dt>
              <dd className="font-heading text-3xl font-semibold text-sand-900">{v}</dd>
            </div>
          ))}
        </dl>
      </Tarjeta>

      <div className="grid gap-5 lg:grid-cols-2">
        <Tarjeta aria-labelledby="t-canal">
          <TituloSeccion id="t-canal" titulo="De dónde llegaron" nota="Según el enlace que usaron (griyo.cl/webinar/ig, /fb, /wa)." />
          {datos.porCanal.length === 0 ? (
            <VacioInfo>Aún no hay inscritos.</VacioInfo>
          ) : (
            <ul className="space-y-3">
              {datos.porCanal.map((c) => (
                <li key={c.canal}>
                  <div className="flex justify-between text-sand-900 font-semibold">
                    <span>{c.canal}</span>
                    <span>{numero.format(c.total)} · {Math.round((c.total / datos.total) * 100)}%</span>
                  </div>
                  <div className="mt-1 h-3 rounded-full bg-sand-200 overflow-hidden">
                    <div className={`h-full rounded-full ${COLOR_CANAL[c.canal] ?? "bg-sand-600"}`} style={{ width: `${(c.total / maxCanal) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Tarjeta>

        <Tarjeta aria-labelledby="t-dia">
          <TituloSeccion id="t-dia" titulo="Inscritos por día" />
          {datos.porDia.length === 0 ? (
            <VacioInfo>Aún no hay inscritos.</VacioInfo>
          ) : (
            <ul className="space-y-2">
              {datos.porDia.slice(-14).map((d) => (
                <li key={d.dia} className="grid grid-cols-[7.5rem_1fr_2rem] items-center gap-3 text-sm">
                  <span className="text-sand-800">{diaCalendario(d.dia)}</span>
                  <span className="h-3 rounded-full bg-sand-200 overflow-hidden">
                    <span className="block h-full rounded-full bg-ember-400" style={{ width: `${(d.total / maxDia) * 100}%` }} />
                  </span>
                  <span className="text-right font-semibold text-sand-900">{d.total}</span>
                </li>
              ))}
            </ul>
          )}
        </Tarjeta>
      </div>

      <Tarjeta aria-labelledby="t-lista">
        <TituloSeccion
          id="t-lista"
          titulo="Inscritos"
          nota="Datos personales: úsalos solo para el webinar y novedades de Griyo, como aceptaron al inscribirse."
          derecha={
            <label className="relative">
              <span className="sr-only">Buscar inscrito</span>
              <SearchIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-sand-700" />
              <input
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar"
                className="min-h-[42px] w-44 sm:w-56 rounded-full border-2 border-sand-300 pl-9 pr-3 focus:border-ember-400 focus:outline-none"
              />
            </label>
          }
        />
        {filtrados.length === 0 ? (
          <VacioInfo>{datos.total ? "Nadie coincide con la búsqueda." : "Aún no hay inscritos."}</VacioInfo>
        ) : (
          <div className="overflow-x-auto -mx-2">
            <table className="w-full min-w-[640px] text-left">
              <thead className="text-sm text-sand-700">
                <tr>
                  <th className="px-2 py-2 font-semibold">Nombre</th>
                  <th className="px-2 py-2 font-semibold">Correo</th>
                  <th className="px-2 py-2 font-semibold">WhatsApp</th>
                  <th className="px-2 py-2 font-semibold">Origen</th>
                  <th className="px-2 py-2 font-semibold">Inscrito</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-200">
                {filtrados.map((i) => (
                  <tr key={`${i.telefono}-${i.creadoEn}`} className="text-sand-900">
                    <td className="px-2 py-2.5 font-semibold">{i.nombre}</td>
                    <td className="px-2 py-2.5">{i.email ? <a href={`mailto:${i.email}`} className="underline decoration-sand-400 hover:text-ember-700">{i.email}</a> : "—"}</td>
                    <td className="px-2 py-2.5">
                      <a href={`https://wa.me/${i.telefono.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="underline decoration-sand-400 hover:text-ember-700">{i.telefono}</a>
                    </td>
                    <td className="px-2 py-2.5"><Chip tono={i.canal === "Directo" ? "neutro" : "info"}>{i.canal}</Chip></td>
                    <td className="px-2 py-2.5 text-sm text-sand-800 whitespace-nowrap">{fechaCorta(i.creadoEn)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Tarjeta>
    </div>
  );
}
