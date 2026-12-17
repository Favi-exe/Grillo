/**
 * Datos del webinar. Es lo único que hay que editar para cambiar la fecha, el
 * video de Cecilia, la agenda o los textos de la invitación (/webinar).
 * Todo lo que está en `null` se muestra de forma elegante como "por confirmar"
 * o simplemente no se muestra: no se inventa nada.
 */
export const WEBINAR = {
  /** Identifica este webinar en la base de inscritos. Cambiarlo al hacer uno nuevo. */
  slug: "griyo-acompanar-a-distancia",

  titulo: "Cómo acompañar a tu mamá o papá mayor cuando no puedes estar a su lado",

  /** Fecha y hora de inicio con zona horaria de Chile, p. ej. "2027-01-21T19:00:00-03:00". null = por confirmar. */
  fechaISO: "2026-12-20T19:00:00-03:00" as string | null,
  duracionMin: 45,

  /** Enlace para entrar (Zoom, Meet, YouTube en vivo…). Va en el correo de confirmación y se muestra al inscribirse. null = se envía después con scripts/enviar-enlace-webinar.mjs. */
  enlaceAcceso: "https://meet.google.com/wrj-tuot-npb" as string | null,

  /**
   * Video de bienvenida de Cecilia. Poner UNA de las dos opciones:
   *  - mp4: archivo en /public (p. ej. "/webinar/cecilia.mp4") o una URL completa. Recomendado: H.264, vertical u horizontal, menos de 20 MB.
   *  - youtubeId: el código del video de YouTube (p. ej. "dQw4w9WgXcQ").
   * poster: imagen que se ve mientras carga. subtitulos: archivo .vtt en español (muy recomendable: el video parte sin sonido).
   */
  video: {
    mp4: null as string | null,
    youtubeId: null as string | null,
    poster: null as string | null,
    subtitulos: null as string | null,
  },

  anfitriona: {
    nombre: "Cecilia Fernández",
    cargo: "Asistente social · cofundadora de Griyo",
    bio: "Trabaja cerca de las personas mayores y de las familias que las cuidan: participa en fundaciones de personas mayores y tuvo la idea de Griyo. En este webinar te cuenta lo que ha aprendido y cómo puedes aplicarlo desde mañana.",
    /** Foto en /public (p. ej. "/webinar/cecilia.jpg"). null = se muestra su inicial. */
    foto: null as string | null,
  },

  /** Lo que se va a ver, en orden. Es una propuesta: ajustar con Cecilia. */
  agenda: [
    { titulo: "Lo que casi nadie te cuenta de la soledad en la vejez", detalle: "Cómo se ve en el día a día y por qué una llamada a la semana no siempre alcanza." },
    { titulo: "Las señales que conviene mirar (sin alarmarte)", detalle: "Cambios de ánimo, de rutina y de conversación: qué observar y cuándo pedir ayuda profesional." },
    { titulo: "Cómo acompañar a distancia, de verdad", detalle: "Hábitos simples para estar presente aunque no estés al lado." },
    { titulo: "Su historia, en un libro", detalle: "Por qué conviene guardar lo que cuenta hoy y cómo hacerlo sin que sea una tarea más." },
    { titulo: "Griyo en acción y tus preguntas", detalle: "Una demostración en vivo y tiempo para resolver tus dudas." },
  ],

  /** Un regalo para quienes se inscriben. null = no se muestra. Solo poner lo que realmente se va a entregar. */
  bono: null as string | null,

  /** Cupos disponibles si son limitados de verdad. null = no se muestra. */
  cupos: null as number | null,

  /** true solo si se va a enviar la grabación a quienes no puedan conectarse. */
  enviaremosGrabacion: false,

  /** Qué se les promete a quienes se inscriben respecto del acceso. */
  textoAcceso: "Te enviaremos el enlace de acceso a tu correo antes del webinar.",
};

const TZ = "America/Santiago";

export function fechaDelWebinar(): Date | null {
  if (!WEBINAR.fechaISO) return null;
  const d = new Date(WEBINAR.fechaISO);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** "jueves 21 de enero" */
export function textoDia(d: Date): string {
  return new Intl.DateTimeFormat("es-CL", { timeZone: TZ, weekday: "long", day: "numeric", month: "long" }).format(d);
}

/** "19:00" */
export function textoHora(d: Date): string {
  return new Intl.DateTimeFormat("es-CL", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d);
}

/** Enlace para agregar el webinar a Google Calendar (no necesita nada del servidor). */
export function enlaceGoogleCalendar(): string | null {
  const inicio = fechaDelWebinar();
  if (!inicio) return null;
  const fin = new Date(inicio.getTime() + WEBINAR.duracionMin * 60000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const detalle = `Webinar gratuito de Griyo con ${WEBINAR.anfitriona.nombre}.${WEBINAR.enlaceAcceso ? ` Enlace: ${WEBINAR.enlaceAcceso}` : ""}`;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `Webinar: ${WEBINAR.titulo}`,
    dates: `${fmt(inicio)}/${fmt(fin)}`,
    details: detalle,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
