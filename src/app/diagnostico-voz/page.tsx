"use client";

import { useState } from "react";

// Página temporal: muestra qué eventos entrega el reconocimiento de voz del
// navegador en un teléfono real. No envía ni guarda nada.
const EVENTOS = ["start", "audiostart", "soundstart", "speechstart", "speechend", "soundend", "audioend", "nomatch"];

export default function DiagnosticoVoz() {
  const [lineas, setLineas] = useState<string[]>([]);

  function probar() {
    const Rec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const inicio = Date.now();
    const anotar = (t: string) => setLineas((l) => [...l, `${((Date.now() - inicio) / 1000).toFixed(1)}s ${t}`]);
    setLineas([navigator.userAgent]);
    if (!Rec) return anotar("este navegador no tiene reconocimiento de voz");
    const rec = new Rec();
    rec.lang = "es-419";
    rec.interimResults = true;
    EVENTOS.forEach((e) => (rec[`on${e}`] = () => anotar(e)));
    rec.onresult = (ev: any) => anotar("TEXTO: " + Array.from(ev.results, (r: any) => r[0].transcript).join(" "));
    rec.onerror = (ev: any) => anotar("ERROR: " + ev.error);
    rec.onend = () => anotar("FIN");
    rec.start();
  }

  return (
    <main className="min-h-screen p-6 flex flex-col gap-4 bg-sand-200">
      <h1 className="font-heading text-2xl font-semibold text-sand-900">Prueba del micrófono</h1>
      <p className="text-sand-700">Toca el botón, di una frase y saca una captura de lo que aparezca.</p>
      <button onClick={probar} className="min-h-[52px] rounded-2xl bg-ember-600 text-white font-semibold text-lg">
        Probar
      </button>
      <pre className="whitespace-pre-wrap break-words bg-white rounded-2xl p-4 text-base">{lineas.join("\n")}</pre>
    </main>
  );
}
