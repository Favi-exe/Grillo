"use client";

import { useState } from "react";
import { fetchFamiliar } from "@/lib/auth/fetchConAuth";
import GriyoMascota from "@/components/ilustraciones/GriyoMascota";
import PasoAvatar from "@/components/PasoAvatar";
import { useAvatarElegido } from "@/hooks/useAvatarElegido";

export default function OnboardingAbuelo({ onListo }: { onListo: () => void }) {
  const [nombre, setNombre] = useState("");
  const [fechaNacimiento, setFechaNacimiento] = useState("");
  const [notas, setNotas] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paso, setPaso] = useState<"perfil" | "avatar">("perfil");
  const { elegir } = useAvatarElegido(null, "familiar");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!nombre.trim()) return;
    setCargando(true);
    setError(null);
    try {
      const res = await fetchFamiliar("/api/abuelos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, fechaNacimiento, notasGenerales: notas }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "No se pudo guardar");
      setPaso("avatar");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar");
    } finally {
      setCargando(false);
    }
  }

  const inputCls =
    "min-h-[52px] w-full border-2 border-sand-400 rounded-2xl px-4 text-lg bg-white focus:outline-none focus:ring-4 focus:ring-ember-200 focus:border-ember-400";

  if (paso === "avatar") {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center px-4 py-8 gap-4 bg-sand-200">
        <div className="w-full max-w-md bg-white rounded-3xl p-5 shadow-warm-sm">
          <PasoAvatar
            descripcion={`Elige la cara y la voz con las que conversará ${nombre.trim()}. Desliza para escucharlas; después se puede cambiar en Configuración.`}
            onElegir={async (id) => {
              await elegir(id);
              onListo();
            }}
            onOmitir={onListo}
          />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 gap-6 bg-sand-200">
      <GriyoMascota estado="idle" className="w-24 h-24 -mb-3 opacity-0 animate-fade-rise" />
      <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-warm-sm">
        <h1 className="font-heading text-2xl font-semibold text-sand-900 mb-1">
          Creemos su perfil
        </h1>
        <p className="text-sand-700 mb-4">
          Los datos del usuario: la persona con quien va a conversar Griyo. Tú eres el titular: manejas la cuenta, los avisos y el plan.
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="text"
            required
            placeholder="Su nombre"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            className={inputCls}
          />
          <input
            type="date"
            placeholder="Fecha de nacimiento"
            value={fechaNacimiento}
            onChange={(e) => setFechaNacimiento(e.target.value)}
            className={inputCls}
          />
          <textarea
            placeholder="Notas generales (gustos, temas para conversar, etc.)"
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
            rows={3}
            className={`${inputCls} h-auto py-3 resize-none`}
          />
          {error && <p className="text-clay-600">{error}</p>}
          <button
            type="submit"
            disabled={cargando}
            className="min-h-[52px] bg-ember-600 hover:bg-ember-700 text-white rounded-2xl font-semibold disabled:opacity-60 transition-colors"
          >
            {cargando ? "Guardando..." : "Continuar"}
          </button>
        </form>
      </div>
    </main>
  );
}
