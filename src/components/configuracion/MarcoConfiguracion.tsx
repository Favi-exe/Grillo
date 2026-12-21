import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeftIcon } from "@/components/icons";

/** Armazón común de las pantallas de configuración (familia y usuario). */
export default function MarcoConfiguracion({
  volverA,
  subtitulo,
  children,
}: {
  volverA: string;
  subtitulo?: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-sand-200 px-4 py-6">
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        <header className="opacity-0 animate-fade-rise">
          <Link
            href={volverA}
            className="inline-flex min-h-[48px] items-center gap-1 rounded-full pr-3 text-lg font-semibold text-dusk-700 hover:text-dusk-900 focus:outline-none focus-visible:ring-4 focus-visible:ring-ember-300"
          >
            <ChevronLeftIcon className="h-6 w-6" />
            Volver
          </Link>
          <h1 className="font-heading text-3xl font-semibold text-sand-900">Configuración</h1>
          {subtitulo && <p className="text-lg text-sand-700">{subtitulo}</p>}
        </header>
        {children}
      </div>
    </main>
  );
}

/** Tarjeta con título para una opción suelta de la configuración. */
export function SeccionConfig({
  titulo,
  descripcion,
  children,
}: {
  titulo: string;
  descripcion?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-3xl bg-white p-5 shadow-warm-sm opacity-0 animate-fade-rise stagger-1">
      <h2 className="font-heading text-lg font-semibold text-sand-900">{titulo}</h2>
      {descripcion && <p className="mb-3 text-base text-sand-700">{descripcion}</p>}
      <div className={descripcion ? "" : "mt-3"}>{children}</div>
    </section>
  );
}
