import { enlaceGoogleCalendar, fechaDelWebinar, textoDia, textoHora, WEBINAR } from "@/lib/webinar";

function escaparHtml(texto: string): string {
  return texto.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function boton(href: string, texto: string): string {
  return `<p style="margin:24px 0"><a href="${escaparHtml(href)}" style="background:#B4561A;color:#ffffff;text-decoration:none;font-weight:bold;font-size:18px;padding:14px 28px;border-radius:999px;display:inline-block">${texto}</a></p>`;
}

/** Correo que recibe quien se inscribe. Si ya hay enlace de acceso, va incluido. */
export function correoConfirmacionWebinar(nombre: string): { subject: string; html: string } {
  const primerNombre = escaparHtml(nombre.trim().split(" ")[0] || nombre);
  const fecha = fechaDelWebinar();
  const cuando = fecha
    ? `Te esperamos el <strong>${textoDia(fecha)} a las ${textoHora(fecha)}</strong> (hora de Chile).`
    : "Apenas confirmemos la fecha te escribimos a este correo.";
  const acceso = WEBINAR.enlaceAcceso
    ? `${boton(WEBINAR.enlaceAcceso, "Entrar al webinar")}<p>Guarda este correo: con ese botón entras el día del webinar.</p>`
    : `<p>${escaparHtml(WEBINAR.textoAcceso)}</p>`;
  const calendario = enlaceGoogleCalendar();

  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:17px;line-height:1.55;color:#2E2438;max-width:560px">
<p>¡Hola, ${primerNombre}!</p>
<p>Tu cupo para el webinar gratuito <strong>“${escaparHtml(WEBINAR.titulo)}”</strong> con ${escaparHtml(WEBINAR.anfitriona.nombre)} está reservado.</p>
<p>${cuando}</p>
${acceso}
${calendario ? `<p><a href="${escaparHtml(calendario)}" style="color:#B4561A;font-weight:bold">Agregar a mi calendario</a></p>` : ""}
<p>Un abrazo,<br>El equipo de Griyo</p>
<p style="font-size:13px;color:#6B5E6E">Recibes este correo porque te inscribiste en griyo.cl/webinar. Si no fuiste tú o quieres que borremos tus datos, responde este correo o escribe a contacto@griyo.cl.</p>
</div>`;

  return {
    subject: WEBINAR.enlaceAcceso ? "Tu enlace para el webinar de Griyo" : "Tu cupo para el webinar de Griyo está reservado",
    html,
  };
}
