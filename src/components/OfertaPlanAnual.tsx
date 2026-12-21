"use client";

import { useEffect, useState } from "react";
import { usePlanGriyo } from "@/hooks/usePlanGriyo";
import { formatoClp } from "@/lib/pagos/planes";
import { HeartIcon, XIcon } from "@/components/icons";

// A quien paga el trimestral se le ofrece el anual de vez en cuando: si
// cierra la oferta, vuelve a aparecer pasado este plazo.
const CLAVE = "grillo_oferta_anual_cerrada";
const DIAS_ENTRE_OFERTAS = 21;

function ofertaCerradaHacePoco(): boolean {
  try {
    const cerrada = Number(localStorage.getItem(CLAVE) ?? 0);
    return Date.now() - cerrada < DIAS_ENTRE_OFERTAS * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

export default function OfertaPlanAnual({ nombrePersona }: { nombrePersona: string }) {
  const { estado } = usePlanGriyo();
  const [oculta, setOculta] = useState(true);

  useEffect(() => {
    setOculta(ofertaCerradaHacePoco());
  }, []);

  const c = estado?.cobro;
  const tieneTrimestral =
    c?.plan === "trimestral" && (c.completado || c.estadoMp === "authorized" || c.estadoMp === "paused");
  const oferta = estado?.ofertaAnual;
  if (!tieneTrimestral || !oferta || oculta || !estado.pagosDisponibles) return null;

  function cerrar() {
    try {
      localStorage.setItem(CLAVE, String(Date.now()));
    } catch {
      // Sin localStorage la oferta vuelve a salir en la próxima visita; no es grave.
    }
    setOculta(true);
  }

  return (
    <section className="relative rounded-3xl bg-gold-400/25 p-5 pr-14">
      <button
        type="button"
        onClick={cerrar}
        aria-label="Cerrar la oferta"
        className="absolute right-2 top-2 min-h-[48px] min-w-[48px] flex items-center justify-center rounded-full text-sand-800 hover:bg-gold-400/40"
      >
        <XIcon className="w-5 h-5" />
      </button>
      <div className="flex items-center gap-3 mb-1">
        <span className="w-10 h-10 shrink-0 rounded-2xl bg-white/70 text-gold-600 flex items-center justify-center">
          <HeartIcon className="w-5 h-5" />
        </span>
        <h2 className="font-heading text-lg font-semibold text-sand-900">
          Las historias de {nombrePersona} ya pueden ser un libro
        </h2>
      </div>
      <p className="text-base text-sand-800">
        Griyo ha ido guardando todo lo que {nombrePersona} le cuenta. Si pasan al plan anual, descontamos lo
        que ya pagaron del trimestral: quedan {oferta.cuotas} pagos de {formatoClp(oferta.cuotaClp)} al mes y, al
        completar el año, reciben el libro Legado Vivo con esas historias desde el primer día.
      </p>
      <a
        href="#plan"
        onClick={() => window.dispatchEvent(new Event("griyo:elegir-anual"))}
        className="mt-4 inline-flex min-h-[52px] items-center rounded-2xl bg-ember-700 hover:bg-ember-800 px-5 text-white font-semibold"
      >
        Ver el plan anual
      </a>
    </section>
  );
}
