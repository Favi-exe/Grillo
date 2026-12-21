import { getAbuelo, listFamiliaresDeAbuelo } from "@/lib/db";
import { notificarUsuario } from "@/lib/notify/contacto";

const URL_APP = (process.env.NEXT_PUBLIC_APP_URL || "https://www.griyo.cl").replace(/\/$/, "");

function escapar(texto: string): string {
  return texto.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/**
 * Avisa a los titulares (la familia vinculada) que Mercado Pago no pudo cobrar
 * el pago del mes y pausó el plan. Solo se llama al pasar a "paused" (no en
 * cada aviso del webhook), así que no se repite. Devuelve a cuántos les llegó.
 */
export async function avisarCobroFallido(abueloId: string, plan: string): Promise<number> {
  const [abuelo, familiares] = await Promise.all([getAbuelo(abueloId), listFamiliaresDeAbuelo(abueloId)]);
  const nombre = abuelo?.nombre ?? "tu familiar";
  const asunto = "No pudimos cobrar el pago de este mes de Griyo";
  const cuerpo = `Mercado Pago no pudo cobrar el pago del plan ${plan} de Griyo para acompañar a ${nombre}. Lo vuelve a intentar, pero si no se logra, el plan queda pausado. Revisa que la tarjeta tenga saldo o cámbiala desde la vista familiar.`;

  let llegaron = 0;
  await Promise.all(
    familiares.map(async (f) => {
      if (!f.auth_user_id) return;
      const llego = await notificarUsuario(f.auth_user_id, {
        asunto,
        html: `<p>${escapar(cuerpo)}</p><p><a href="${URL_APP}/familia#plan">Cambiar la tarjeta</a></p>`,
        texto: `${cuerpo}\n\nCambiar la tarjeta: ${URL_APP}/familia#plan`,
      }).catch((err) => {
        console.error("[pagos] no se pudo avisar del cobro fallido", f.id, err);
        return false;
      });
      if (llego) llegaron += 1;
    })
  );
  return llegaron;
}
