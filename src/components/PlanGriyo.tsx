"use client";

import { useEffect, useMemo, useState } from "react";
import { fetchFamiliar } from "@/lib/auth/fetchConAuth";
import { publicarPlanGriyo, recargarPlanGriyo, usePlanGriyo, type PlanGriyoEstado } from "@/hooks/usePlanGriyo";
import { condicionesNormales, formatoClp, PLANES_PAGO, type CondicionesCobro } from "@/lib/pagos/planes";
import { CheckIcon, HeartIcon, WalletIcon } from "@/components/icons";
import TarjetaMercadoPago from "@/components/TarjetaMercadoPago";

function fechaLarga(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(`${iso}T12:00:00`);
  return Number.isNaN(d.getTime())
    ? null
    : d.toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric" });
}

function claveDe(c: CondicionesCobro): string {
  return `${c.plan}-${c.abonoMeses}`;
}

/** Qué puede contratar la familia desde donde está. */
function opcionesPara(estado: PlanGriyoEstado): CondicionesCobro[] {
  const c = estado.cobro;
  const enCurso = c && !c.completado && (c.estadoMp === "authorized" || c.estadoMp === "paused");
  if (c?.plan === "trimestral" && estado.ofertaAnual && (enCurso || c.completado)) {
    return c.completado ? [condicionesNormales("trimestral"), estado.ofertaAnual] : [estado.ofertaAnual];
  }
  if (enCurso) return [];
  return [condicionesNormales("trimestral"), condicionesNormales("anual")];
}

function TarjetaOpcion({
  opcion,
  esRenovacion,
  elegida,
  onElegir,
}: {
  opcion: CondicionesCobro;
  esRenovacion: boolean;
  elegida: boolean;
  onElegir: () => void;
}) {
  const plan = PLANES_PAGO[opcion.plan];
  const titulo =
    opcion.abonoMeses > 0 ? "Pasar al anual" : esRenovacion && opcion.plan === "trimestral" ? "3 meses más" : plan.nombre;
  return (
    <button
      type="button"
      onClick={onElegir}
      aria-pressed={elegida}
      className={`relative text-left rounded-2xl border-2 p-4 min-h-[56px] transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-ember-300 ${
        elegida ? "border-ember-600 bg-ember-100/60" : "border-sand-300 bg-white hover:border-ember-400"
      }`}
    >
      {plan.incluyeLibro && (
        <span className="absolute -top-3 left-4 rounded-full bg-gold-500 px-3 py-0.5 text-sm font-semibold text-sand-900">
          Recomendado
        </span>
      )}
      <span className="block font-heading text-lg font-semibold text-sand-900">{titulo}</span>
      <span className="block text-2xl font-semibold text-sand-900">
        {formatoClp(opcion.cuotaClp)} <span className="text-base font-normal text-sand-700">al mes</span>
      </span>
      <span className="block text-base text-sand-700">
        {opcion.cuotas} pagos mensuales · total {formatoClp(opcion.cuotaClp * opcion.cuotas)}
      </span>
      {opcion.abonoMeses > 0 && (
        <span className="mt-1 block text-base font-semibold text-dusk-700">
          Descontamos {opcion.abonoMeses === 1 ? "el mes que ya pagaron" : `los ${opcion.abonoMeses} meses que ya pagaron`}
        </span>
      )}
      <ul className="mt-3 space-y-1 text-base text-sand-800">
        <li className="flex gap-2">
          <CheckIcon className="w-5 h-5 shrink-0 text-ember-700" />
          Conversación diaria, recordatorios y avisos a la familia
        </li>
        <li className="flex gap-2">
          {plan.incluyeLibro ? (
            <HeartIcon className="w-5 h-5 shrink-0 text-gold-600" />
          ) : (
            <CheckIcon className="w-5 h-5 shrink-0 text-ember-700" />
          )}
          {plan.incluyeLibro
            ? "Libro Legado Vivo en PDF con sus historias y fotos, al completar el año"
            : "Sus historias se guardan para un libro futuro"}
        </li>
      </ul>
    </button>
  );
}

export default function PlanGriyo({ nombrePersona }: { nombrePersona: string }) {
  const { estado, error: errorCarga } = usePlanGriyo();
  const [elegida, setElegida] = useState<string | null>(null);
  const [mostrarTarjeta, setMostrarTarjeta] = useState(false);
  const [cambiarTarjeta, setCambiarTarjeta] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [confirmarCancelar, setConfirmarCancelar] = useState(false);
  const [cancelando, setCancelando] = useState(false);
  const [errorCancelar, setErrorCancelar] = useState<string | null>(null);

  const opciones = useMemo(() => (estado ? opcionesPara(estado) : []), [estado]);
  const opcion =
    opciones.find((o) => claveDe(o) === elegida) ?? opciones.find((o) => o.plan === "anual") ?? opciones[0] ?? null;

  useEffect(() => {
    function alAbrirOferta() {
      setElegida(null);
      setMostrarTarjeta(false);
    }
    window.addEventListener("griyo:elegir-anual", alAbrirOferta);
    return () => window.removeEventListener("griyo:elegir-anual", alAbrirOferta);
  }, []);

  if (errorCarga) {
    return (
      <section id="plan" className="bg-white rounded-3xl shadow-warm-sm p-5">
        <p className="text-clay-600">{errorCarga}</p>
      </section>
    );
  }
  if (!estado) {
    return <div className="bg-white rounded-3xl shadow-warm-sm p-5 h-40 animate-pulse" aria-hidden="true" />;
  }

  const c = estado.cobro;
  const enCurso = Boolean(c && !c.completado && (c.estadoMp === "authorized" || c.estadoMp === "paused"));
  const pausado = enCurso && c?.estadoMp === "paused";
  const proximo = fechaLarga(c?.proximoCobro ?? null);
  const faltanLibro = PLANES_PAGO.anual.cuotas - (c ? c.cuotasPagadas + c.abonoMeses : 0);

  async function enviar(metodo: "POST" | "PATCH", cuerpo: Record<string, unknown>, exito: string) {
    const res = await fetchFamiliar("/api/suscripcion", {
      method: metodo,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cuerpo),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error ?? "No pudimos registrar el pago");
    if (estado && data.estado) publicarPlanGriyo({ ...estado, ...data.estado });
    else await recargarPlanGriyo();
    setMostrarTarjeta(false);
    setCambiarTarjeta(false);
    setElegida(null);
    setAviso(exito);
  }

  async function cancelar() {
    setCancelando(true);
    setErrorCancelar(null);
    try {
      const res = await fetchFamiliar("/api/suscripcion", { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "No pudimos cancelar el plan");
      setConfirmarCancelar(false);
      setAviso("Cancelamos los pagos que faltaban. No se cobrará de nuevo.");
      if (estado && data.estado) publicarPlanGriyo({ ...estado, ...data.estado });
      else await recargarPlanGriyo();
    } catch (err) {
      setErrorCancelar(err instanceof Error ? err.message : "No pudimos cancelar el plan");
    } finally {
      setCancelando(false);
    }
  }

  let resumen: React.ReactNode;
  if (c && enCurso) {
    resumen = (
      <>
        Tienen el plan <strong className="text-sand-900">{c.plan}</strong>: pago {c.cuotasPagadas} de {c.cuotasTotal}
        {c.abonoMeses > 0 && ` (más ${c.abonoMeses === 1 ? "1 mes" : `${c.abonoMeses} meses`} del trimestral)`},{" "}
        {formatoClp(c.cuotaClp)} al mes con tarjeta{proximo && !pausado ? `. Próximo cobro: ${proximo}` : ""}.
        {c.plan === "anual" &&
          (faltanLibro > 0
            ? ` El libro Legado Vivo de ${nombrePersona} se libera al completar los 12 meses: ${
                faltanLibro === 1 ? "falta 1 pago" : `faltan ${faltanLibro} pagos`
              }.`
            : ` El libro Legado Vivo de ${nombrePersona} ya está disponible.`)}
      </>
    );
  } else if (c?.completado && c.plan === "trimestral") {
    resumen = (
      <>
        Completaron los 3 meses del plan trimestral. ¿Cómo siguen? Pueden sumar 3 meses más o pasar al anual: lo que
        ya pagaron se descuenta y al completar el año reciben el libro Legado Vivo de {nombrePersona}.
      </>
    );
  } else if (c?.completado && c.plan === "anual") {
    resumen = (
      <>
        Completaron el año con Griyo y el libro Legado Vivo de {nombrePersona} ya está disponible. Cuando quieran,
        pueden seguir con un nuevo plan.
      </>
    );
  } else if (c && c.estadoMp === "cancelled" && c.cuotasPagadas > 0) {
    resumen = (
      <>
        El plan {c.plan} se canceló con {c.cuotasPagadas} de {c.cuotasTotal} pagos. Las historias de {nombrePersona} se
        siguen guardando; cuando quieran, pueden elegir un plan de nuevo.
      </>
    );
  } else if (c?.estadoMp === "pending") {
    resumen = <>Mercado Pago todavía está confirmando la tarjeta. Esto puede tardar unos minutos.</>;
  } else if (estado.estado === "piloto" || estado.estado === "prueba") {
    resumen = <>Hoy están en el piloto gratuito de Griyo. Cuando quieran, pueden elegir un plan.</>;
  } else {
    resumen = (
      <>
        Elige cómo acompañar a {nombrePersona}. Se paga mes a mes con tarjeta de crédito o débito, sin cuenta de
        Mercado Pago, y el plan termina solo al completar sus pagos.
      </>
    );
  }

  return (
    <section id="plan" className="bg-white rounded-3xl shadow-warm-sm p-5 scroll-mt-6">
      <div className="flex items-center gap-3 mb-1">
        <span className="w-10 h-10 shrink-0 rounded-2xl bg-ember-100 text-ember-700 flex items-center justify-center">
          <WalletIcon className="w-5 h-5" />
        </span>
        <h2 className="font-heading text-lg font-semibold text-sand-900">Plan de Griyo</h2>
      </div>

      {aviso && (
        <p role="status" className="mt-3 rounded-2xl bg-dusk-50 px-4 py-3 text-base text-sand-900">
          {aviso}
        </p>
      )}

      <p className="mt-2 text-base text-sand-700">{resumen}</p>

      {pausado && estado.pagosDisponibles && (
        <div className="mt-4 rounded-2xl bg-clay-400/15 px-4 py-3 text-base text-sand-900">
          <p>
            <strong>No pudimos cobrar el pago de este mes.</strong> Mercado Pago lo volverá a intentar. Para no perder
            el plan, revisa que la tarjeta tenga saldo o cámbiala por otra.
          </p>
          {!cambiarTarjeta && (
            <button
              type="button"
              onClick={() => setCambiarTarjeta(true)}
              className="mt-3 min-h-[48px] rounded-2xl bg-ember-700 hover:bg-ember-800 px-5 text-white font-semibold"
            >
              Cambiar la tarjeta
            </button>
          )}
        </div>
      )}

      {cambiarTarjeta && c && (
        <TarjetaMercadoPago
          monto={c.cuotaClp}
          correoInicial={estado.correoSugerido ?? ""}
          textoBoton="Guardar la nueva tarjeta"
          aclaracion="Los pagos que faltan se cobrarán a esta tarjeta."
          onToken={(token) => enviar("PATCH", { token }, "Listo, cambiamos la tarjeta del plan.")}
        />
      )}

      {c?.plan === "trimestral" && enCurso && estado.ofertaAnual && (
        <p className="mt-3 text-base text-sand-800">
          <strong>¿Prefieren el anual?</strong> Descontamos lo que ya pagaron del trimestral y los meses que faltan
          quedan en {formatoClp(estado.ofertaAnual.cuotaClp)} al mes. Al completar el año reciben el libro Legado Vivo
          con todo lo que {nombrePersona} ya conversó con Griyo.
        </p>
      )}

      {opciones.length > 0 && (
        <>
          <div className={`mt-5 grid gap-4 ${opciones.length > 1 ? "sm:grid-cols-2" : ""}`}>
            {opciones.map((o) => (
              <TarjetaOpcion
                key={claveDe(o)}
                opcion={o}
                esRenovacion={Boolean(c?.completado && c.plan === "trimestral")}
                elegida={opcion ? claveDe(opcion) === claveDe(o) : false}
                onElegir={() => {
                  setElegida(claveDe(o));
                  setMostrarTarjeta(false);
                }}
              />
            ))}
          </div>

          {!estado.pagosDisponibles ? (
            <p className="mt-5 rounded-2xl bg-sand-100 px-4 py-3 text-base text-sand-800">
              Muy pronto podrás pagar aquí con tarjeta.
            </p>
          ) : opcion && mostrarTarjeta ? (
            <TarjetaMercadoPago
              key={claveDe(opcion)}
              monto={opcion.cuotaClp}
              correoInicial={estado.correoSugerido ?? ""}
              textoBoton={`Pagar ${formatoClp(opcion.cuotaClp)} y activar el plan`}
              aclaracion={`Se cobran ${opcion.cuotas} pagos de ${formatoClp(opcion.cuotaClp)}, uno por mes, desde hoy. El plan termina solo después del último pago.`}
              onToken={(token, correo) =>
                enviar(
                  "POST",
                  { plan: opcion.plan, token, correo },
                  "¡Listo! El primer pago quedó registrado. Gracias por confiar en Griyo."
                )
              }
            />
          ) : (
            opcion && (
              <button
                type="button"
                onClick={() => setMostrarTarjeta(true)}
                className="mt-5 min-h-[56px] w-full rounded-2xl bg-ember-700 hover:bg-ember-800 text-white text-lg font-semibold transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-ember-300"
              >
                Continuar con {opcion.abonoMeses > 0 ? "el anual" : `el plan ${opcion.plan}`} ·{" "}
                {formatoClp(opcion.cuotaClp)} al mes
              </button>
            )
          )}
        </>
      )}

      {enCurso && estado.pagosDisponibles && c && (
        <div className="mt-5 border-t border-sand-200 pt-4">
          {confirmarCancelar ? (
            <div>
              <p className="text-base text-sand-800">
                ¿Cancelar los pagos que faltan? Llevan {c.cuotasPagadas} de {c.cuotasTotal}.
                {c.plan === "anual" && " El libro Legado Vivo se libera solo al completar los 12 meses."} Las
                historias de {nombrePersona} se siguen guardando.
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={cancelar}
                  disabled={cancelando}
                  className="min-h-[48px] rounded-2xl bg-clay-500 hover:bg-clay-600 px-5 text-white font-semibold disabled:opacity-60"
                >
                  {cancelando ? "Cancelando..." : "Sí, cancelar"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmarCancelar(false)}
                  className="min-h-[48px] rounded-2xl px-5 text-sand-800 hover:bg-sand-200 font-semibold"
                >
                  No, mantener
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmarCancelar(true)}
              className="min-h-[48px] text-base text-sand-700 underline underline-offset-4 hover:text-sand-900"
            >
              Cancelar el plan
            </button>
          )}
          {errorCancelar && <p className="mt-3 text-clay-600">{errorCancelar}</p>}
        </div>
      )}
    </section>
  );
}
