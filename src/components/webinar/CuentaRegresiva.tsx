"use client";

import { useEffect, useState } from "react";

function partes(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { dias: Math.floor(s / 86400), horas: Math.floor((s % 86400) / 3600), minutos: Math.floor((s % 3600) / 60), segundos: s % 60 };
}

/** Cuenta regresiva hasta el inicio. Se calcula en el navegador (no en el servidor) para que nunca quede desfasada. */
export default function CuentaRegresiva({ fechaISO, oscuro = false }: { fechaISO: string; oscuro?: boolean }) {
  const [ahora, setAhora] = useState<number | null>(null);

  useEffect(() => {
    setAhora(Date.now());
    const t = window.setInterval(() => setAhora(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const objetivo = new Date(fechaISO).getTime();
  if (ahora === null) return <div className="h-[4.5rem]" aria-hidden="true" />;

  const falta = objetivo - ahora;
  if (falta <= 0) {
    return (
      <p className={`text-lg font-bold ${oscuro ? "text-gold-400" : "text-ember-800"}`}>
        El webinar ya comenzó o ya terminó. Inscríbete para recibir aviso del próximo.
      </p>
    );
  }

  const p = partes(falta);
  const celdas: [number, string][] = [
    [p.dias, "días"],
    [p.horas, "horas"],
    [p.minutos, "min"],
    [p.segundos, "seg"],
  ];
  return (
    <div className="flex gap-2.5" role="timer" aria-label={`Faltan ${p.dias} días, ${p.horas} horas y ${p.minutos} minutos`}>
      {celdas.map(([n, t]) => (
        <div
          key={t}
          className={`flex min-w-[4.1rem] flex-col items-center rounded-2xl px-2.5 py-2 ${oscuro ? "bg-white/12 text-white" : "bg-white text-dusk-900 shadow-warm-sm ring-1 ring-sand-300"}`}
        >
          <span className="font-heading text-2xl font-semibold tabular-nums leading-none">{String(n).padStart(2, "0")}</span>
          <span className={`mt-1 text-[0.7rem] font-bold uppercase tracking-wide ${oscuro ? "text-dusk-100" : "text-sand-800"}`}>{t}</span>
        </div>
      ))}
    </div>
  );
}
