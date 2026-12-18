import { crearAlertaEmergencia, getAbuelo, listAlertasEmergencia, listFamiliaresDeAbuelo } from "@/lib/db";
import { isSupabaseConfigured } from "@/lib/db/supabaseClient";
import { notificarUsuario } from "@/lib/notify/contacto";

// No depende de la IA a propósito: si Claude no tiene saldo, falla o
// malinterpreta, una frase de riesgo igual dispara el aviso a la familia y
// la línea de ayuda en pantalla. Prefiere avisar de más que de menos.
const PATRONES_RIESGO: RegExp[] = [
  /\bsuicid/,
  /\bmatarme\b/,
  /\bme (quiero|voy a) matar\b/,
  /\bquitarme la vida\b/,
  /\bterminar con mi vida\b/,
  /\bacabar con (todo|mi vida)\b/,
  /\b(me quiero|quiero|quisiera|me gustaria) morir(me)?\b/,
  /\bganas de morir(me)?\b/,
  /\bno (quiero|tengo ganas de) (seguir )?vivir\b/,
  /\bno quiero seguir (aqui|aca|en este mundo)\b/,
  /\bpara que (sigo|seguir) vivien?do\b/,
  /\bno vale la pena (vivir|seguir)\b/,
  /\bmejor (estaria|estar) muert[oa]\b/,
  /\bojala (me muriera|estuviera muert[oa]|no despertar)\b/,
  /\b(hacerme|me voy a hacer) dano\b/,
  /\b(lastimarme|cortarme las venas|tirarme (del|de un|al|a las|bajo))\b/,
];

const VENTANA_SIN_REPETIR_MS = 30 * 60 * 1000;

export const LINEA_AYUDA = {
  numero: "*4141",
  nombre: "Línea de prevención del suicidio",
  emergencia: "131",
};

function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zñ0-9\s]/g, " ")
    .replace(/\s+/g, " ");
}

export function detectarRiesgo(texto: string): boolean {
  const t = normalizar(texto);
  return PATRONES_RIESGO.some((p) => p.test(t));
}

/**
 * Deja una alerta de emergencia y avisa a la familia. No repite el aviso si
 * ya hay una alerta activa reciente, para no bombardearla si la persona
 * vuelve sobre el tema. Devuelve si la familia quedó avisada.
 */
export async function avisarRiesgoAFamilia(abueloId: string): Promise<boolean> {
  const alertas = await listAlertasEmergencia(abueloId);
  const hayReciente = alertas.some(
    (a) => a.estado === "activa" && Date.now() - new Date(a.fecha).getTime() < VENTANA_SIN_REPETIR_MS
  );
  if (hayReciente) return true;

  await crearAlertaEmergencia(abueloId);
  if (!isSupabaseConfigured()) return false;

  const [abuelo, familiares] = await Promise.all([getAbuelo(abueloId), listFamiliaresDeAbuelo(abueloId)]);
  const nombre = abuelo?.nombre ?? "Tu familiar";
  const hora = new Date().toLocaleTimeString("es-CL", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Santiago",
  });

  // La familia ve resúmenes, nunca el texto de la charla: el aviso no cita
  // lo que dijo la persona.
  const resultados = await Promise.all(
    familiares.map(async (familiar) => {
      if (!familiar.auth_user_id) return false;
      return notificarUsuario(familiar.auth_user_id, {
        asunto: `🚨 ${nombre} necesita compañía ahora`,
        html: `<p>En su charla con Griyo de hoy (${hora}), <strong>${nombre}</strong> dijo algo que muestra una angustia importante.</p><p>Por favor, contáctalo/a ahora para asegurarte de que esté bien. Si crees que está en peligro, llama al 131 (SAMU). La línea de prevención del suicidio es el *4141.</p>`,
        texto: `🚨 En su charla con Griyo de hoy (${hora}), ${nombre} dijo algo que muestra una angustia importante. Contáctalo/a ahora. Si crees que está en peligro, llama al 131. Línea de prevención del suicidio: *4141.`,
        plantillaWhatsApp: {
          contentSid: process.env.TWILIO_WHATSAPP_CONTENT_SID_EMERGENCIA,
          variables: { "1": nombre, "2": hora },
        },
      });
    })
  );
  return resultados.some(Boolean);
}

export function respuestaDeRiesgo(familiaAvisada: boolean): string {
  return [
    "Gracias por contármelo. Lo que sientes me importa mucho y no tienes que pasarlo sin compañía.",
    familiaAvisada ? "Ya le avisé a tu familia para que te contacte pronto." : "",
    `Si sientes que podrías hacerte daño, llama ahora al ${LINEA_AYUDA.numero}: es gratis y atienden a toda hora.`,
    "Aquí sigo contigo. ¿Quieres contarme qué te tiene así?",
  ]
    .filter(Boolean)
    .join(" ");
}

export function notaDeRiesgoParaIA(familiaAvisada: boolean): string {
  return `[Nota del sistema, no la menciones tal cual: en este mensaje la persona expresó ideas de hacerse daño o de no querer vivir. ${
    familiaAvisada ? "Su familia YA fue avisada" : "No se pudo avisar a su familia"
  }. Responde con calma y contención, sin minimizar ni cambiar de tema, ${
    familiaAvisada ? "dile que ya avisaste a su familia, " : ""
  }y dale el número ${LINEA_AYUDA.numero} (línea de prevención del suicidio, gratis, a toda hora). Invítala a seguir contándote.]`;
}
