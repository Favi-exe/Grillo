import type { ReactNode } from "react";
import GriyoMascota from "@/components/ilustraciones/GriyoMascota";
import {
  AlertIcon,
  CaraAltaIcon,
  CaraBajaIcon,
  CaraBuenaIcon,
  CaraMuyBajaIcon,
  CaraNeutralIcon,
  CheckIcon,
  CricketMark,
  HeartIcon,
  MicIcon,
} from "@/components/icons";

/**
 * Maquetas de las pantallas reales de Griyo, hechas con HTML y CSS (no son
 * fotos ni capturas): se ven nítidas en cualquier pantalla y muestran el
 * producto tal como es. Los nombres y textos son de ejemplo.
 */

export function MarcoTelefono({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`relative mx-auto w-[17.5rem] rounded-[2.6rem] text-left bg-dusk-900 p-[0.6rem] shadow-warm-lg ring-1 ring-dusk-700 ${className}`}
      role="img"
      aria-label="Pantalla de ejemplo de Griyo"
    >
      <div className="absolute left-1/2 top-[0.95rem] z-10 h-[1.1rem] w-20 -translate-x-1/2 rounded-full bg-dusk-900" aria-hidden="true" />
      <div className="relative h-[34rem] overflow-hidden rounded-[2.1rem] bg-sand-100">{children}</div>
    </div>
  );
}

function Burbuja({ quien, children }: { quien: "griyo" | "persona"; children: ReactNode }) {
  return quien === "griyo" ? (
    <div className="max-w-[88%] self-start rounded-2xl rounded-bl-md bg-white px-3.5 py-2.5 text-[0.95rem] leading-snug text-sand-900 shadow-warm-sm">
      {children}
    </div>
  ) : (
    <div className="max-w-[88%] self-end rounded-2xl rounded-br-md bg-ember-700 px-3.5 py-2.5 text-[0.95rem] leading-snug text-white shadow-warm-sm">
      {children}
    </div>
  );
}

/** La charla por voz, como la ve la persona mayor. */
export function PantallaConversacion() {
  return (
    <div className="flex h-full flex-col bg-gradient-to-b from-sand-200 to-sand-100">
      <div className="flex items-center gap-2.5 px-4 pb-2 pt-9">
        <GriyoMascota estado="quieto" className="h-10 w-10 shrink-0" aria-hidden="true" />
        <div className="leading-tight">
          <p className="font-heading text-base font-semibold text-sand-900">Griyo</p>
          <p className="text-xs text-sand-800">Te escucha con calma</p>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2.5 px-3.5 pt-2">
        <Burbuja quien="griyo">Buenas tardes, Hernán. ¿Cómo estuvo tu día?</Burbuja>
        <Burbuja quien="persona">Bien, mijito. Estuve ordenando fotos y me acordé de cuando conocí a mi señora.</Burbuja>
        <Burbuja quien="griyo">Qué lindo recuerdo. ¿Dónde se conocieron?</Burbuja>
        <div className="mt-1 flex items-center gap-1.5 self-center rounded-full bg-gold-400/25 px-3 py-1.5 text-xs font-semibold text-sand-900">
          <HeartIcon className="h-3.5 w-3.5 text-clay-500" aria-hidden="true" />
          Historia guardada para su libro
        </div>
      </div>
      <div className="flex flex-col items-center gap-1 pb-5 pt-2">
        <div className="relative">
          <span className="absolute inset-0 animate-ripple rounded-full bg-ember-400/60" aria-hidden="true" />
          <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-ember-700 text-white shadow-warm">
            <MicIcon className="h-7 w-7" aria-hidden="true" />
          </span>
        </div>
        <p className="text-xs font-semibold text-sand-800">Toca para hablar</p>
      </div>
    </div>
  );
}

const CARAS = [
  { Icono: CaraMuyBajaIcon, etiqueta: "Terrible", color: "text-clay-500" },
  { Icono: CaraBajaIcon, etiqueta: "Mal", color: "text-clay-400" },
  { Icono: CaraNeutralIcon, etiqueta: "Regular", color: "text-sand-700" },
  { Icono: CaraAltaIcon, etiqueta: "Bien", color: "text-gold-600" },
  { Icono: CaraBuenaIcon, etiqueta: "Excelente", color: "text-gold-500" },
];

/** La pantalla de inicio de la persona mayor: "¿Cómo te sientes hoy?". */
export function PantallaMayor() {
  return (
    <div className="flex h-full flex-col gap-3 bg-sand-100 px-4 pb-4 pt-9">
      <div>
        <p className="font-heading text-xl font-semibold text-sand-900">Hola, Hernán 👋</p>
        <p className="text-sm text-sand-800">Qué bueno verte hoy</p>
      </div>
      <div className="rounded-3xl bg-white p-3 shadow-warm-sm">
        <p className="mb-2 text-sm font-semibold text-sand-900">¿Cómo te sientes hoy?</p>
        <div className="grid grid-cols-5 gap-1">
          {CARAS.map(({ Icono, etiqueta, color }, i) => (
            <div
              key={etiqueta}
              className={`flex flex-col items-center gap-0.5 rounded-xl py-1.5 ${i === 3 ? "bg-gold-400/25 ring-2 ring-gold-500" : ""}`}
            >
              <Icono className={`h-7 w-7 ${color}`} aria-hidden="true" />
              <span className="text-[0.62rem] font-semibold text-sand-800">{etiqueta}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-3xl bg-dusk-50 p-3 ring-1 ring-dusk-100">
        <p className="text-xs font-semibold uppercase tracking-wide text-dusk-600">Rodrigo quiere saber</p>
        <p className="mt-1 text-[0.95rem] leading-snug text-sand-900">Papá, ¿cuál fue el puerto que más te gustó conocer?</p>
      </div>
      <div className="rounded-3xl bg-white p-3 shadow-warm-sm">
        <p className="mb-1.5 text-sm font-semibold text-sand-900">Tus recordatorios de hoy</p>
        <ul className="space-y-1.5 text-sm text-sand-900">
          <li className="flex justify-between"><span>Tomar la pastilla de la presión</span><span className="font-semibold">09:00</span></li>
          <li className="flex justify-between"><span>Un vaso de agua</span><span className="font-semibold">17:00</span></li>
        </ul>
      </div>
      <div className="mt-auto flex justify-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-ember-700 text-white shadow-warm">
          <MicIcon className="h-6 w-6" aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}

const BARRAS = [30, 55, 0, 70, 45, 85, 60, 0, 50, 75, 90, 40, 65, 80];
const ANIMOS = ["bg-gold-400", "bg-gold-400", "bg-sand-300", "bg-gold-500", "bg-sand-400", "bg-gold-500", "bg-gold-400", "bg-sand-300", "bg-sand-400", "bg-gold-400", "bg-gold-500", "bg-clay-400", "bg-clay-400", "bg-clay-500"];

/** Lo que ve la familia: actividad, ánimo y un aviso. */
export function PantallaFamilia() {
  return (
    <div className="flex h-full flex-col gap-2.5 bg-sand-100 px-3.5 pb-4 pt-9">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-dusk-600">Vista familiar</p>
        <p className="font-heading text-lg font-semibold leading-tight text-sand-900">Cómo viene Hernán</p>
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          ["8 de 30", "días con charla"],
          ["41", "mensajes"],
          ["14", "historias"],
        ].map(([n, t]) => (
          <div key={t} className="rounded-2xl bg-white px-1 py-2 shadow-warm-sm">
            <p className="font-heading text-lg font-semibold text-ember-800">{n}</p>
            <p className="text-[0.62rem] leading-tight text-sand-800">{t}</p>
          </div>
        ))}
      </div>
      <div className="rounded-2xl bg-white p-3 shadow-warm-sm">
        <p className="mb-2 text-xs font-semibold text-sand-900">Mensajes y ánimo por día</p>
        <div className="flex h-14 items-end gap-[3px]">
          {BARRAS.map((h, i) => (
            <span key={i} className="flex-1 rounded-t-[3px] bg-ember-300" style={{ height: h === 0 ? "3px" : `${h}%`, opacity: h === 0 ? 0.35 : 1 }} />
          ))}
        </div>
        <div className="mt-1 flex gap-[3px]" aria-hidden="true">
          {ANIMOS.map((c, i) => (
            <span key={i} className={`h-1.5 flex-1 rounded-sm ${c}`} />
          ))}
        </div>
      </div>
      <div className="rounded-2xl border border-clay-400/40 bg-clay-400/10 p-3">
        <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-clay-600">
          <AlertIcon className="h-4 w-4" aria-hidden="true" />
          Ánimo bajo
        </div>
        <p className="text-[0.82rem] leading-snug text-sand-900">
          Hernán lleva unos días más apagado. Extraña a sus hijos y a sus compañeros de la mina. Quizás sea un buen momento para llamarlo o pasar a verlo.
        </p>
      </div>
      <div className="flex items-center gap-2 rounded-2xl bg-white p-2.5 text-xs font-semibold text-sand-900 shadow-warm-sm">
        <CheckIcon className="h-4 w-4 text-gold-600" aria-hidden="true" />
        Informe de seguimiento listo para la consulta
      </div>
    </div>
  );
}

/** La portada del libro Legado Vivo. */
export function LibroPortada({ className = "" }: { className?: string }) {
  return (
    <div className={`relative mx-auto aspect-[3/4] w-56 sm:w-64 ${className}`} role="img" aria-label="Portada de ejemplo del libro Legado Vivo">
      <div className="absolute inset-y-2 -right-2 left-2 rounded-r-2xl bg-sand-300" aria-hidden="true" />
      <div className="absolute inset-y-1 -right-1 left-1 rounded-r-2xl bg-sand-200" aria-hidden="true" />
      <div className="relative flex h-full flex-col items-center justify-between rounded-r-2xl rounded-l-md bg-gradient-to-br from-dusk-600 to-dusk-800 px-6 py-8 text-center shadow-warm-lg">
        <span className="absolute inset-y-0 left-0 w-3 rounded-l-md bg-black/20" aria-hidden="true" />
        <CricketMark className="h-10 w-10 text-gold-400" aria-hidden="true" />
        <div>
          <p className="font-heading text-2xl font-semibold leading-tight text-sand-50">El Legado Vivo</p>
          <p className="mb-3 font-heading text-2xl font-semibold leading-tight text-sand-50">de Hernán</p>
          <span className="mx-auto block h-px w-14 bg-gold-400/70" aria-hidden="true" />
          <p className="mt-3 text-xs text-dusk-100">12 historias recopiladas</p>
        </div>
        <p className="text-[0.6rem] font-bold tracking-[0.2em] text-gold-400">GRIYO</p>
      </div>
    </div>
  );
}

/** Una página interior del libro, con un capítulo. */
export function LibroPagina({ className = "" }: { className?: string }) {
  return (
    <div className={`rounded-2xl bg-sand-50 p-5 text-left shadow-warm ${className}`} role="img" aria-label="Página de ejemplo del libro">
      <p className="text-[0.62rem] font-bold tracking-[0.18em] text-ember-700">CAPÍTULO 2</p>
      <p className="mb-2 font-heading text-xl font-semibold text-sand-900">Amor</p>
      <p className="mb-3 border-b border-sand-400 pb-3 font-serif text-sm italic leading-relaxed text-dusk-700">
        Algunas historias de cómo se encontraron dos personas y decidieron quedarse juntas.
      </p>
      <p className="text-[0.62rem] font-bold tracking-wide text-ember-700">10 DE OCTUBRE · ELENA</p>
      <p className="font-serif text-sm leading-relaxed text-sand-900">
        Hernán conoció a Elena en la chacra donde trabajaba. Ella llegaba a vender fruta con su padre y un día él se le acercó a ofrecerle agua. Se casaron en 1966, y él llevó el terno que le prestó su hermano.
      </p>
    </div>
  );
}
