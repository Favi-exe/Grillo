import { getSupabaseClient } from "@/lib/db/supabaseClient";
import { emailSinteticoDeTelefono } from "@/lib/auth/telefono";
import { esCorreoAdmin } from "@/lib/auth/server";

export class CuentaYaExisteError extends Error {
  constructor() {
    super("Ya existe una cuenta con esos datos.");
  }
}

/**
 * Crea la cuenta de Auth, identificada por teléfono (WhatsApp) o por correo,
 * ya confirmada: no hay mail de confirmación que esperar. Con teléfono, el
 * teléfono y el correo de contacto opcional se guardan en app_metadata: a
 * diferencia de user_metadata, el cliente no puede modificarlo, y es de donde
 * salen los avisos a la familia. Con correo, la cuenta queda marcada como
 * `correo_sin_verificar` y un correo de administrador no se puede registrar
 * por esta vía (si no, cualquiera podría reclamarlo y entrar a /admin).
 */
export async function crearCuentaAuth(params: {
  telefono: string | null;
  email: string | null;
  password: string;
}): Promise<{ userId: string }> {
  const { telefono, password } = params;
  const email = params.email?.toLowerCase() ?? null;
  if (!telefono && !email) throw new Error("Falta el teléfono o el correo.");
  if (!telefono && esCorreoAdmin(email!)) throw new CuentaYaExisteError();

  const { data, error } = await getSupabaseClient().auth.admin.createUser({
    email: telefono ? emailSinteticoDeTelefono(telefono) : email!,
    password,
    email_confirm: true,
    app_metadata: telefono
      ? { telefono, ...(email ? { email_contacto: email } : {}) }
      : { correo_sin_verificar: true },
  });
  if (error || !data.user) {
    const yaExiste =
      (error as { code?: string } | null)?.code === "email_exists" ||
      error?.message?.toLowerCase().includes("already");
    if (yaExiste) throw new CuentaYaExisteError();
    throw error ?? new Error("No se pudo crear la cuenta de Auth.");
  }
  return { userId: data.user.id };
}
