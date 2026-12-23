"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * STT via Web Speech API del navegador — funciona sin ninguna API key.
 * Cuando haya OPENAI_API_KEY para Whisper, se puede rutear el audio grabado
 * a /api/stt en lugar de usar esto, sin tocar el resto de la UI.
 *
 * Chrome en Android corta el reconocimiento en la primera pausa, y las
 * personas mayores hablan con pausas: así se perdían frases enteras (en una
 * prueba, "no sé, siento que me quiero matar" llegó como "no sé"). Por eso
 * se reinicia solo después de cada corte y junta lo dicho, hasta que la
 * persona toque el botón o se quede callada SILENCIO_MS. `continuous = true`
 * solo se usa en computador: ahí evita los huecos entre reinicios, pero en
 * Android repite frases en los resultados y en iPhone no es confiable.
 */

// Margen para pensar a mitad de una frase. Quien termina antes toca el botón.
const SILENCIO_MS = 8000;
const ESPERA_INICIAL_MS = 15000;
const ERRORES_IGNORABLES = new Set(["no-speech", "aborted"]);

interface UseSpeechRecognitionResult {
  disponible: boolean;
  escuchando: boolean;
  /** Lo dicho hasta ahora; mientras escucha incluye lo provisional. */
  transcripcion: string;
  error: string | null;
  iniciar: () => void;
  detener: () => void;
}

function unir(...partes: string[]): string {
  return partes.map((p) => p.trim()).filter(Boolean).join(" ");
}

export function useSpeechRecognition(lang = "es-419"): UseSpeechRecognitionResult {
  const [disponible, setDisponible] = useState(false);
  const [escuchando, setEscuchando] = useState(false);
  const [transcripcion, setTranscripcion] = useState("");
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  const activoRef = useRef(false);
  const enSesionRef = useRef(false);
  const acumuladoRef = useRef("");
  const sesionFinalRef = useRef("");
  const sesionProvisionalRef = useRef("");
  const inicioRef = useRef(0);
  const ultimaVozRef = useRef<number | null>(null);
  const relojRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const terminar = useCallback(() => {
    activoRef.current = false;
    if (relojRef.current) clearInterval(relojRef.current);
    relojRef.current = null;
    const texto = unir(acumuladoRef.current);
    setTranscripcion(texto);
    setEscuchando(false);
  }, []);

  const arrancarSesionRef = useRef<() => void>(() => {});

  // Un reconocedor nuevo en cada sesión, creado al momento de usarlo: en un
  // Android real, reutilizar el creado al cargar la página no entregaba texto,
  // y uno recién creado sí.
  const arrancarSesion = useCallback(() => {
    if (!activoRef.current) return;
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    sesionFinalRef.current = "";
    sesionProvisionalRef.current = "";

    const recognition = new SpeechRecognition();
    recognition.lang = lang;
    const esMovil =
      /Android|iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    recognition.continuous = !esMovil;
    recognition.interimResults = true;
    recognition.onresult = (event: any) => {
      let final = "";
      let provisional = "";
      for (let i = 0; i < event.results.length; i++) {
        const r = event.results[i];
        if (r.isFinal) final += " " + r[0].transcript;
        else provisional += " " + r[0].transcript;
      }
      sesionFinalRef.current = final;
      sesionProvisionalRef.current = provisional;
      if (unir(final, provisional)) ultimaVozRef.current = Date.now();
      setTranscripcion(unir(acumuladoRef.current, final, provisional));
    };

    recognition.onerror = (event: any) => {
      if (ERRORES_IGNORABLES.has(event.error)) return;
      setError(event.error ?? "Error de reconocimiento de voz");
      activoRef.current = false;
    };

    recognition.onend = () => {
      enSesionRef.current = false;
      // Android a veces cierra sin marcar como final lo último que oyó.
      acumuladoRef.current = unir(
        acumuladoRef.current,
        // En modo continuo lo provisional es la frase siguiente, no una copia.
        recognition.continuous
          ? unir(sesionFinalRef.current, sesionProvisionalRef.current)
          : sesionFinalRef.current || sesionProvisionalRef.current
      );
      sesionFinalRef.current = "";
      sesionProvisionalRef.current = "";
      // Fuera del onend, para que el navegador alcance a soltar la sesión anterior.
      if (activoRef.current) setTimeout(arrancarSesionRef.current, 0);
      else terminar();
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      enSesionRef.current = true;
    } catch (err) {
      console.warn("[useSpeechRecognition] no pudo iniciar:", err);
      terminar();
    }
  }, [lang, terminar]);
  arrancarSesionRef.current = arrancarSesion;

  useEffect(() => {
    setDisponible(
      Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)
    );
    return () => {
      activoRef.current = false;
      if (relojRef.current) clearInterval(relojRef.current);
      const recognition = recognitionRef.current;
      if (!recognition) return;
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      try {
        recognition.abort();
      } catch {
        // ya estaba detenido
      }
    };
  }, []);

  const iniciar = useCallback(() => {
    if (!disponible || activoRef.current) return;
    setError(null);
    setTranscripcion("");
    acumuladoRef.current = "";
    ultimaVozRef.current = null;
    inicioRef.current = Date.now();
    activoRef.current = true;
    setEscuchando(true);
    arrancarSesion();

    relojRef.current = setInterval(() => {
      if (!activoRef.current) return;
      const ahora = Date.now();
      const callado =
        ultimaVozRef.current === null
          ? ahora - inicioRef.current > ESPERA_INICIAL_MS
          : ahora - ultimaVozRef.current > SILENCIO_MS;
      if (callado) {
        activoRef.current = false;
        if (enSesionRef.current) recognitionRef.current?.stop();
        else terminar();
      }
    }, 300);
  }, [disponible, arrancarSesion, terminar]);

  const detener = useCallback(() => {
    if (!recognitionRef.current) return;
    activoRef.current = false;
    // Si está en plena sesión, onend junta lo último y termina.
    if (enSesionRef.current) recognitionRef.current.stop();
    else terminar();
  }, [terminar]);

  return { disponible, escuchando, transcripcion, error, iniciar, detener };
}
