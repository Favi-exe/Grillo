"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckIcon } from "@/components/icons";
import { esEmailValido, normalizarTelefono } from "@/lib/auth/telefono";

interface Props {
  /** Solo el primero de la página lleva id="inscripcion" (es al que apuntan los botones). */
  id?: string;
  fechaTexto: string | null;
  textoAcceso: string;
  enlaceAcceso: string | null;
  enlaceCalendario: string | null;
  tituloWebinar: string;
  oscuro?: boolean;
}

const campo =
  "min-h-[54px] w-full rounded-2xl border-2 border-sand-400 bg-white px-4 text-lg text-sand-900 placeholder:text-sand-600 focus:border-ember-500 focus:outline-none focus:ring-4 focus:ring-ember-200";

function origenDeLaVisita(): string {
  const q = new URLSearchParams(window.location.search);
  const partes = ["utm_source", "utm_medium", "utm_campaign"].map((k) => q.get(k)).filter(Boolean);
  return partes.length ? partes.join("|") : document.referrer ? new URL(document.referrer).hostname : "directo";
}

export default function FormularioInscripcion({ id, fechaTexto, textoAcceso, enlaceAcceso, enlaceCalendario, tituloWebinar, oscuro = false }: Props) {
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [email, setEmail] = useState("");
  const [acepto, setAcepto] = useState(false);
  const [trampa, setTrampa] = useState("");
  const [estado, setEstado] = useState<"libre" | "enviando" | "listo">("libre");
  const [error, setError] = useState<string | null>(null);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (nombre.trim().length < 2) return setError("Escribe tu nombre.");
    if (!esEmailValido(email.trim())) return setError("Escribe tu correo: ahí te llega el enlace para entrar.");
    if (!normalizarTelefono(telefono)) return setError("Escribe un número de WhatsApp válido, por ejemplo +56 9 1234 5678.");
    if (!acepto) return setError("Marca la casilla para que podamos escribirte.");

    setEstado("enviando");
    try {
      const res = await fetch("/api/webinar/inscribir", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, telefono, email: email.trim(), acepto, sitio_web: trampa, origen: origenDeLaVisita() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "No pudimos guardar tu inscripción.");
      setEstado("listo");
    } catch (err) {
      setEstado("libre");
      setError(err instanceof Error ? err.message : "No pudimos guardar tu inscripción.");
    }
  }

  if (estado === "listo") {
    const compartir = `https://wa.me/?text=${encodeURIComponent(
      `Mira este webinar gratuito sobre cómo acompañar a una persona mayor cuando no puedes estar a su lado: ${window.location.origin}/webinar?utm_source=whatsapp&utm_medium=compartido`
    )}`;
    return (
      <div id={id} data-formulario-inscripcion className="scroll-mt-24 rounded-4xl bg-white p-6 text-center shadow-warm-lg ring-1 ring-sand-300 sm:p-8">
        <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gold-400/30 text-ember-800">
          <CheckIcon className="h-8 w-8" aria-hidden="true" />
        </span>
        <h3 className="font-heading text-2xl font-semibold text-dusk-900">¡Listo, {nombre.trim().split(" ")[0]}! Tu cupo está reservado</h3>
        <p className="mt-3 text-lg text-sand-800">
          {fechaTexto ? <>Te esperamos el <strong>{fechaTexto}</strong>. </> : <>Apenas confirmemos la fecha te avisamos. </>}
          {textoAcceso}
        </p>
        <div className="mt-6 flex flex-col gap-3">
          {enlaceAcceso && (
            <a href={enlaceAcceso} className="inline-flex min-h-[54px] items-center justify-center rounded-full bg-ember-700 px-6 text-lg font-semibold text-white hover:bg-ember-800">
              Guardar el enlace para entrar
            </a>
          )}
          {enlaceCalendario && (
            <a href={enlaceCalendario} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[54px] items-center justify-center rounded-full border-2 border-dusk-300 px-6 text-lg font-semibold text-dusk-800 hover:bg-dusk-50">
              Agregar al calendario
            </a>
          )}
          <a href={compartir} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[54px] items-center justify-center rounded-full border-2 border-dusk-300 px-6 text-lg font-semibold text-dusk-800 hover:bg-dusk-50">
            Avisarle a un hermano o una amiga
          </a>
        </div>
        <p className="mt-5 text-sm text-sand-800">Webinar: {tituloWebinar}</p>
      </div>
    );
  }

  return (
    <form
      id={id}
      data-formulario-inscripcion
      onSubmit={enviar}
      noValidate
      className={`scroll-mt-24 rounded-4xl p-6 shadow-warm-lg ring-1 sm:p-8 ${oscuro ? "bg-white ring-white/40" : "bg-white ring-sand-300"}`}
    >
      <h3 className="font-heading text-2xl font-semibold text-dusk-900">Reserva tu cupo gratis</h3>
      <p className="mt-1 text-base text-sand-800">Sin costo y sin tarjeta. Solo tu nombre, tu correo y tu WhatsApp.</p>

      <div className="mt-5 space-y-3.5">
        <label className="block">
          <span className="mb-1 block text-base font-semibold text-sand-900">Tu nombre</span>
          <input className={campo} value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="given-name" placeholder="Ej. Camila" maxLength={80} required />
        </label>
        <label className="block">
          <span className="mb-1 block text-base font-semibold text-sand-900">Tu correo</span>
          <input className={campo} value={email} onChange={(e) => setEmail(e.target.value)} type="email" inputMode="email" autoComplete="email" placeholder="tu@correo.com" maxLength={120} required />
          <span className="mt-1 block text-sm text-sand-800">Aquí te llega el enlace para entrar.</span>
        </label>
        <label className="block">
          <span className="mb-1 block text-base font-semibold text-sand-900">Tu WhatsApp</span>
          <input className={campo} value={telefono} onChange={(e) => setTelefono(e.target.value)} type="tel" inputMode="tel" autoComplete="tel" placeholder="+56 9 1234 5678" required />
        </label>

        {/* Trampa para bots: queda fuera de la vista y una persona nunca la llena. */}
        <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
          <label>
            No llenar este campo
            <input tabIndex={-1} autoComplete="off" value={trampa} onChange={(e) => setTrampa(e.target.value)} />
          </label>
        </div>

        <label className="flex cursor-pointer items-start gap-3 text-base leading-snug text-sand-900">
          <input type="checkbox" checked={acepto} onChange={(e) => setAcepto(e.target.checked)} className="mt-1 h-6 w-6 shrink-0 accent-ember-700" />
          <span>
            Acepto que Griyo me escriba por correo y WhatsApp para enviarme los datos del webinar y novedades de Griyo. Puedo pedir que borren mis datos cuando quiera (ver la{" "}
            <Link href="/privacidad" target="_blank" className="font-semibold text-ember-800 underline">política de privacidad</Link>).
          </span>
        </label>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-2xl bg-clay-400/15 px-4 py-3 text-base font-semibold text-clay-600">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={estado === "enviando"}
        className="mt-5 inline-flex min-h-[60px] w-full items-center justify-center rounded-full bg-ember-700 px-8 text-xl font-bold text-white shadow-warm transition hover:bg-ember-800 active:scale-[0.99] disabled:opacity-60 focus:outline-none focus-visible:ring-4 focus-visible:ring-ember-300"
      >
        {estado === "enviando" ? "Reservando…" : "Quiero mi cupo gratis"}
      </button>
    </form>
  );
}
