import { NextRequest, NextResponse } from "next/server";
import { vozDeAvatar } from "@/lib/voces";

/**
 * TTS server-side (ElevenLabs). Si no hay key, devuelve useBrowserTTS:true
 * para que el frontend hable con SpeechSynthesis nativo (ver
 * src/hooks/useSpeechSynthesis.ts). Cuando se cargue ELEVENLABS_API_KEY,
 * esta ruta empieza a devolver audio real en base64 sin tocar nada más.
 *
 * Con la key cargada nunca se cae a la voz del navegador: si ElevenLabs falla
 * (p. ej. 429 por límite de peticiones simultáneas de la cuenta) se reintenta
 * y, si sigue fallando, se responde sin audio. Mezclar dos voces en una misma
 * conversación confunde más que un silencio puntual. La excepción es quedarse
 * sin caracteres del plan, que no se arregla reintentando.
 */

const MAX_CACHE = 60;
const MAX_TEXTO_EN_CACHE = 200;
const cache = new Map<string, string>();

async function pedirAElevenLabs(url: string, init: RequestInit): Promise<Response> {
  let res = await fetch(url, init);
  for (let intento = 1; intento <= 3 && res.status === 429; intento++) {
    await new Promise((r) => setTimeout(r, 350 * intento));
    res = await fetch(url, init);
  }
  return res;
}

export async function POST(req: NextRequest) {
  const { texto, avatar } = await req.json();

  if (!texto) {
    return NextResponse.json({ error: "Falta texto" }, { status: 400 });
  }

  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ useBrowserTTS: true, texto, fuente: "mock" });
  }

  const voz = vozDeAvatar(avatar);
  const clave = `${voz}|${texto}`;
  const enCache = cache.get(clave);
  if (enCache) {
    return NextResponse.json({ audioBase64: enCache, mimeType: "audio/mpeg", fuente: "real" });
  }

  try {
    const res = await pedirAElevenLabs(`https://api.elevenlabs.io/v1/text-to-speech/${voz}`, {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text: texto,
        model_id: "eleven_multilingual_v2",
        voice_settings: { stability: 0.6, similarity_boost: 0.8 },
      }),
    });

    if (!res.ok) {
      const detalle = await res.text();
      // Sin caracteres en el plan la falla no es pasajera: ahí es mejor la voz
      // del navegador que dejar a Griyo mudo.
      if (detalle.includes("quota_exceeded")) {
        console.error("[api/tts] se acabaron los caracteres de ElevenLabs");
        return NextResponse.json({ useBrowserTTS: true, texto, fuente: "mock" });
      }
      throw new Error(`ElevenLabs respondió ${res.status}`);
    }

    const arrayBuffer = await res.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");
    if (String(texto).length <= MAX_TEXTO_EN_CACHE) {
      if (cache.size >= MAX_CACHE) cache.delete(cache.keys().next().value as string);
      cache.set(clave, base64);
    }
    return NextResponse.json({
      audioBase64: base64,
      mimeType: "audio/mpeg",
      fuente: "real",
    });
  } catch (err) {
    console.error("[api/tts] ElevenLabs falló, se responde sin audio:", err);
    return NextResponse.json({ useBrowserTTS: false, fuente: "error" });
  }
}
