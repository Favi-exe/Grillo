import type { ReactNode } from "react";

export const botonPrimario =
  "inline-flex min-h-[56px] items-center justify-center gap-2 rounded-full bg-ember-700 px-8 text-lg font-semibold text-white shadow-warm transition hover:bg-ember-800 active:scale-[0.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-ember-300";
export const botonSecundario =
  "inline-flex min-h-[56px] items-center justify-center gap-2 rounded-full border-2 border-dusk-300 bg-white/70 px-8 text-lg font-semibold text-dusk-800 transition hover:bg-white focus:outline-none focus-visible:ring-4 focus-visible:ring-dusk-200";

export function Contenedor({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-6xl px-5 sm:px-8 ${className}`}>{children}</div>;
}

export function Etiqueta({ children, oscuro = false }: { children: ReactNode; oscuro?: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-4 py-1.5 text-sm font-bold tracking-wide ${
        oscuro ? "bg-white/10 text-gold-400" : "bg-ember-100 text-ember-800"
      }`}
    >
      {children}
    </span>
  );
}
