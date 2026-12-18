import { NextRequest, NextResponse } from "next/server";
import { chatWithGriyo, type ChatResult } from "@/lib/ai/claude";
import { getAbuelo, createConversacion, contarConversacionesDesde } from "@/lib/db";
import { AuthError, requireAbueloAccess } from "@/lib/auth/server";
import { chequearYAvisarAnimo } from "@/lib/animo";
import { sanitizarMetricasVoz } from "@/lib/voz/metricas";
import { avisarRiesgoAFamilia, detectarRiesgo, notaDeRiesgoParaIA, respuestaDeRiesgo } from "@/lib/riesgo";
import type { ChatMessage } from "@/lib/types";

// Techo de mensajes por persona mayor en una ventana móvil de 24hs — para no
// quemar créditos de la API de Claude si algo queda repitiéndose o alguien
// abusa del chat. Configurable con LIMITE_MENSAJES_DIARIOS; 60 por defecto
// (generoso para uso real, pero corta un loop o un abuso antes de que
// duela la factura).
const LIMITE_MENSAJES_24HS = Number(process.env.LIMITE_MENSAJES_DIARIOS ?? 60);
const VENTANA_LIMITE_MS = 24 * 60 * 60 * 1000;

export async function POST(req: NextRequest) {
  try {
    const { abueloId } = await requireAbueloAccess(req);

    const body = await req.json();
    const { historia, mensaje }: { historia: ChatMessage[]; mensaje: string } = body;
    if (!mensaje) {
      return NextResponse.json({ error: "Falta el mensaje" }, { status: 400 });
    }
    // Medidas del ritmo del habla (solo números): opcionales y validadas.
    const voz = sanitizarMetricasVoz(body.voz);

    const abuelo = await getAbuelo(abueloId);
    if (!abuelo) {
      return NextResponse.json({ error: "Persona mayor no encontrada" }, { status: 404 });
    }

    const desde = new Date(Date.now() - VENTANA_LIMITE_MS).toISOString();
    const usoReciente = await contarConversacionesDesde(abueloId, desde);
    const alcanzoElLimite = usoReciente >= LIMITE_MENSAJES_24HS;

    // Se revisa antes que el límite diario y que la IA: una frase de riesgo
    // nunca puede recibir "hoy ya charlamos bastante" ni depender del saldo.
    const riesgo = detectarRiesgo(mensaje);
    let familiaAvisada = false;
    if (riesgo) {
      try {
        familiaAvisada = await avisarRiesgoAFamilia(abueloId);
      } catch (err) {
        console.error("[chat] fallo avisando riesgo a la familia:", err);
      }
    }

    // No hay cuenta de auth para el abuelo — "creado_por" usa su propio
    // abuelo_id como sentinel de "esto lo pidió él mismo por voz".
    let result: ChatResult = alcanzoElLimite
      ? {
          reply: "Hoy ya charlamos bastante. Descansemos un poco y seguimos mañana, ¿te parece?",
          toolCalls: [],
          fuente: "limite",
        }
      : await chatWithGriyo(
          { abueloId, usuarioId: abueloId },
          abuelo.nombre,
          abuelo.notas_generales,
          historia ?? [],
          riesgo ? `${mensaje}\n\n${notaDeRiesgoParaIA(familiaAvisada)}` : mensaje
        );
    // Las respuestas simuladas o de límite no saben contener una crisis.
    if (riesgo && result.fuente !== "real") {
      result = { ...result, reply: respuestaDeRiesgo(familiaAvisada) };
    }

    const nuevaHistoria: ChatMessage[] = [
      ...(historia ?? []),
      { role: "user", content: mensaje, timestamp: new Date().toISOString(), ...(voz ? { voz } : {}) },
      { role: "assistant", content: result.reply, timestamp: new Date().toISOString() },
    ];

    // Una respuesta de "límite alcanzado" no cuenta como uso nuevo — si
    // se guardara, cada intento posterior seguiría empujando la ventana.
    if (!alcanzoElLimite) {
      // Se espera el guardado: en Vercel el servidor puede congelarse apenas
      // se responde, y una escritura sin await se perdía — eso subcontaba el
      // uso (panel /admin) y el tope de mensajes diarios.
      try {
        await createConversacion({
          abuelo_id: abueloId,
          fecha: new Date().toISOString(),
          transcripcion_completa: nuevaHistoria,
        });
      } catch (err) {
        console.error("[chat] no se pudo persistir conversación:", err);
      }

      // Solo chequea el patrón de ánimo cuando se guardó una memoria nueva
      // esta vuelta — no en cada mensaje, para no gastar una consulta y una
      // eventual llamada extra a Claude de más.
      if (result.toolCalls.some((t) => t.nombre === "guardar_memoria")) {
        try {
          await chequearYAvisarAnimo(abueloId, abuelo.nombre);
        } catch (err) {
          console.error("[chat] fallo chequeando el ánimo:", err);
        }
      }
    }

    return NextResponse.json({
      reply: result.reply,
      toolCalls: result.toolCalls,
      fuente: result.fuente,
      historia: nuevaHistoria,
      ...(riesgo ? { riesgo: { familiaAvisada } } : {}),
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[api/chat] error:", err);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}
