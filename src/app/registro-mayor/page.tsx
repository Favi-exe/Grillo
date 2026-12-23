"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { iniciarSesionConIdentificador, isSupabaseAuthConfigured } from "@/lib/auth/familiarSession";
import { esEmailValido, formatearTelefono, normalizarTelefono } from "@/lib/auth/telefono";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";
import { CheckIcon } from "@/components/icons";
import GriyoMascota from "@/components/ilustraciones/GriyoMascota";
import GrupoAvatares from "@/components/GrupoAvatares";
import CasillaConsentimiento from "@/components/CasillaConsentimiento";
import SelectorMedio, { type Medio } from "@/components/SelectorMedio";
import PasoAvatar from "@/components/PasoAvatar";
import { useAvatarElegido } from "@/hooks/useAvatarElegido";

type Paso = "intro" | "nombre" | "contacto" | "confirmar" | "avatar" | "listo";

const NARRACION: Record<Paso, string> = {
  intro:
    "Hola. Soy Griyo. Vamos a crear tu cuenta juntos. Son solo unos pasos sencillos, yo te voy guiando en cada uno.",
  nombre: "Primero, dime cómo te llamas.",
  contacto: "Ahora necesito tu correo o el número de tu celular, para guardar tu cuenta.",
  confirmar: "Perfecto. Cuando quieras, creamos tu cuenta.",
  avatar: "Ahora elige con quién quieres conversar. Desliza para conocer cada voz.",
  listo: "Listo. Tu cuenta ya está creada. Ya puedes empezar a hablar conmigo.",
};

export default function RegistroMayorPage() {
  const router = useRouter();
  const [paso, setPaso] = useState<Paso>("intro");
  const [nombre, setNombre] = useState("");
  const [medio, setMedio] = useState<Medio>("correo");
  const [telefono, setTelefono] = useState("");
  const [email, setEmail] = useState("");
  const [errorContacto, setErrorContacto] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const [acepto, setAcepto] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [passwordGenerada, setPasswordGenerada] = useState<string | null>(null);
  const [narrando, setNarrando] = useState(false);

  const { avatar, elegir: elegirAvatar } = useAvatarElegido(null, "abuelo");
  const { disponible: ttsDisponible, hablar } = useSpeechSynthesis("es-419");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Misma voz cálida (ElevenLabs) que usa el chat principal — antes esta
  // pantalla usaba directo la síntesis nativa del navegador, que suena
  // robótica y es la primera voz que escucha la persona al crear su cuenta.
  async function narrar(texto: string, avatarVoz?: string) {
    // La mascota mueve la boca mientras Griyo habla.
    setNarrando(true);
    const parar = setTimeout(() => setNarrando(false), Math.min(9000, 1500 + texto.length * 70));
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texto, avatar: avatarVoz }),
      });
      const data = await res.json();
      if (data.audioBase64) {
        audioRef.current?.pause();
        const audio = new Audio(`data:${data.mimeType};base64,${data.audioBase64}`);
        audioRef.current = audio;
        audio.onended = () => {
          clearTimeout(parar);
          setNarrando(false);
        };
        try {
          await audio.play();
        } catch {
          // Sin gesto previo el navegador bloquea el audio: se reproduce con el primer toque,
          // en vez de cambiar a otra voz.
          const alTocar = () => {
            if (audioRef.current === audio) void audio.play().catch(() => {});
          };
          window.addEventListener("pointerdown", alTocar, { once: true });
          window.addEventListener("keydown", alTocar, { once: true });
        }
        return;
      }
      // Solo se habla con la voz del navegador cuando el servidor no tiene voz real configurada.
      if (data.useBrowserTTS && ttsDisponible) hablar(texto);
    } catch (err) {
      console.error("[registro-mayor tts]", err);
    }
  }

  useEffect(() => {
    narrar(NARRACION[paso], avatar);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paso]);

  async function crearCuenta() {
    setCargando(true);
    setError(null);
    try {
      const res = await fetch("/api/registro-mayor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          medio === "correo" ? { nombre, email: email.trim() } : { nombre, telefono }
        ),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "No pudimos crear la cuenta");

      // Establece la sesión en ESTE navegador — de acá en más queda
      // guardada, nunca más va a pedir iniciar sesión en este dispositivo.
      await iniciarSesionConIdentificador(data.identificador, data.password);
      setPasswordGenerada(data.password);
      setPaso("avatar");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No pudimos crear la cuenta");
    } finally {
      setCargando(false);
    }
  }

  const inputCls =
    "min-h-[64px] w-full border-2 border-sand-400 rounded-3xl px-6 text-2xl bg-white focus:outline-none focus:ring-4 focus:ring-ember-200 focus:border-ember-400";
  const botonCls =
    "min-h-[64px] w-full bg-ember-600 hover:bg-ember-700 text-white text-xl rounded-3xl font-semibold disabled:opacity-60 transition-colors";

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 gap-6 bg-dusk-soft">
      <GriyoMascota estado={narrando ? "hablando" : "idle"} className="w-32 h-32 -mb-4 animate-pop-in" />

      <div className="w-full max-w-md bg-white rounded-4xl p-7 shadow-warm-lg animate-pop-in">
        {paso === "intro" && (
          <div className="flex flex-col gap-5 text-center">
            <GrupoAvatares ids={["rosa", "mateo", "elena", "cata", "hernan"]} className="mx-auto -mb-2" />
            <h1 className="font-heading text-3xl font-semibold text-sand-900">
              ¡Hola! Soy Griyo 🦗
            </h1>
            <p className="text-xl text-sand-800 leading-relaxed">
              Vamos a crear tu cuenta juntos. Son solo unos pasos sencillos, yo te voy guiando en
              cada uno.
            </p>
            {!isSupabaseAuthConfigured() ? (
              <p className="text-clay-600 text-lg">
                Todavía no puedo crear cuentas: falta conectar Supabase en este servidor.
              </p>
            ) : (
              <button onClick={() => setPaso("nombre")} className={botonCls}>
                Empezar
              </button>
            )}
          </div>
        )}

        {paso === "nombre" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (nombre.trim()) setPaso("contacto");
            }}
            className="flex flex-col gap-5"
          >
            <h1 className="font-heading text-2xl font-semibold text-sand-900 text-center">
              ¿Cómo te llamas?
            </h1>
            <input
              autoFocus
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Tu nombre"
              className={inputCls}
            />
            <button type="submit" disabled={!nombre.trim()} className={botonCls}>
              Continuar
            </button>
          </form>
        )}

        {paso === "contacto" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (medio === "whatsapp" && !normalizarTelefono(telefono)) {
                setErrorContacto("Revisa el número: tiene que ser un celular, por ejemplo +56 9 1234 5678.");
                return;
              }
              if (medio === "correo" && !esEmailValido(email)) {
                setErrorContacto("Ese correo no parece válido.");
                return;
              }
              setErrorContacto(null);
              setPaso("confirmar");
            }}
            className="flex flex-col gap-5"
          >
            <h1 className="font-heading text-2xl font-semibold text-sand-900 text-center">
              {medio === "correo" ? "Ahora tu correo" : "Ahora el número de tu celular"}
            </h1>
            <p className="text-lg text-sand-700 text-center">
              Es para guardar tu cuenta. Si no estás seguro/a, pídele una mano a un familiar.
            </p>
            <SelectorMedio
              medio={medio}
              onChange={(m) => {
                setMedio(m);
                setErrorContacto(null);
              }}
            />
            {medio === "correo" ? (
              <input
                autoFocus
                type="email"
                autoComplete="email"
                aria-label="Tu correo"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
                className={inputCls}
              />
            ) : (
              <input
                autoFocus
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                aria-label="Tu número de celular"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                placeholder="+56 9 1234 5678"
                className={inputCls}
              />
            )}
            {errorContacto && <p className="text-clay-600 text-lg text-center">{errorContacto}</p>}
            <button type="submit" disabled={!(medio === "correo" ? email : telefono).trim()} className={botonCls}>
              Continuar
            </button>
          </form>
        )}

        {paso === "confirmar" && (
          <div className="flex flex-col gap-5 text-center">
            <h1 className="font-heading text-2xl font-semibold text-sand-900">
              Perfecto, {nombre}
            </h1>
            <p className="text-xl text-sand-800 leading-relaxed">
              Voy a crear tu cuenta con {medio === "correo" ? "el correo" : "el número"}{" "}
              <span className="font-semibold break-all">
                {medio === "correo"
                  ? email.trim()
                  : formatearTelefono(normalizarTelefono(telefono) ?? telefono)}
              </span>
              .
            </p>
            <div className="text-left bg-sand-100 rounded-2xl p-4">
              <CasillaConsentimiento checked={acepto} onChange={setAcepto} grande />
            </div>
            {error && <p className="text-clay-600 text-lg">{error}</p>}
            <button onClick={crearCuenta} disabled={cargando || !acepto} className={botonCls}>
              {cargando ? "Creando tu cuenta..." : "Crear mi cuenta"}
            </button>
            <button
              onClick={() => setPaso("contacto")}
              disabled={cargando}
              className="text-sand-600 underline text-lg"
            >
              Corregir {medio === "correo" ? "el correo" : "el número"}
            </button>
          </div>
        )}

        {paso === "avatar" && (
          <PasoAvatar
            titulo={`${nombre}, elige con quién conversar`}
            descripcion="Desliza hacia los lados: cada uno te dice una frase para que escuches su voz."
            onElegir={async (id) => {
              await elegirAvatar(id);
              setPaso("listo");
            }}
            onOmitir={() => setPaso("listo")}
          />
        )}

        {paso === "listo" && (
          <div className="flex flex-col gap-5 text-center animate-pop-in">
            <span className="mx-auto w-14 h-14 rounded-2xl bg-ember-100 text-ember-700 flex items-center justify-center">
              <CheckIcon className="w-7 h-7" />
            </span>
            <h1 className="font-heading text-2xl font-semibold text-sand-900">
              ¡Listo, {nombre}!
            </h1>
            <p className="text-xl text-sand-800 leading-relaxed">
              Tu cuenta ya está creada. Este dispositivo va a recordar quién eres — no te voy a
              volver a pedir que inicies sesión.
            </p>
            {passwordGenerada && (
              <div className="bg-sand-100 rounded-2xl p-4">
                <p className="text-base text-sand-700 mb-1">
                  Por las dudas, tu contraseña es:
                </p>
                <p className="text-2xl font-semibold text-sand-900 tabular-nums">
                  {passwordGenerada}
                </p>
                <p className="text-sm text-sand-600 mt-1">
                  Guárdala en un papel o cuéntale a un familiar, por si algún día hace falta.
                </p>
              </div>
            )}
            <button onClick={() => router.push("/abuelo")} className={botonCls}>
              Empezar a hablar con Griyo
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
