import { randomUUID } from "crypto";
import { getSupabaseClient } from "./supabaseClient";
import type {
  Usuario,
  Abuelo,
  Recordatorio,
  Memoria,
  Conversacion,
  AlertaEmergencia,
  AlertaAnimo,
  RegistroAnimo,
  AbueloDispositivo,
  PushSubscriptionRow,
  Foto,
  PreguntaFamilia,
  PreferenciaCharla,
  Consentimiento,
} from "@/lib/types";

export const supabaseStore = {
  async listUsuarios(): Promise<Usuario[]> {
    const { data, error } = await getSupabaseClient().from("usuarios").select("*");
    if (error) throw error;
    return data as Usuario[];
  },
  async getUsuario(id: string): Promise<Usuario | undefined> {
    const { data, error } = await getSupabaseClient()
      .from("usuarios")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    return (data as Usuario) ?? undefined;
  },
  async listFamiliaresDeAbuelo(abueloId: string): Promise<Usuario[]> {
    const { data, error } = await getSupabaseClient()
      .from("usuarios")
      .select("*")
      .eq("abuelo_id", abueloId)
      .eq("rol", "familiar");
    if (error) throw error;
    return data as Usuario[];
  },
  async getUsuarioByAuthId(authUserId: string): Promise<Usuario | undefined> {
    const { data, error } = await getSupabaseClient()
      .from("usuarios")
      .select("*")
      .eq("auth_user_id", authUserId)
      .maybeSingle();
    if (error) throw error;
    return (data as Usuario) ?? undefined;
  },
  async createUsuario(input: Omit<Usuario, "id" | "created_at">): Promise<Usuario> {
    const nuevo = { ...input, id: randomUUID(), created_at: new Date().toISOString() };
    const { data, error } = await getSupabaseClient()
      .from("usuarios")
      .insert(nuevo)
      .select()
      .single();
    if (error) throw error;
    return data as Usuario;
  },
  async updateUsuario(id: string, patch: Partial<Usuario>): Promise<Usuario | undefined> {
    const { data, error } = await getSupabaseClient()
      .from("usuarios")
      .update(patch)
      .eq("id", id)
      .select()
      .maybeSingle();
    if (error) throw error;
    return (data as Usuario) ?? undefined;
  },

  async listAbuelos(): Promise<Abuelo[]> {
    const { data, error } = await getSupabaseClient().from("abuelos").select("*");
    if (error) throw error;
    return data as Abuelo[];
  },
  async getAbuelo(id: string): Promise<Abuelo | undefined> {
    const { data, error } = await getSupabaseClient()
      .from("abuelos")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    return (data as Abuelo) ?? undefined;
  },
  async updateAbuelo(id: string, patch: Partial<Pick<Abuelo, "avatar">>): Promise<Abuelo | undefined> {
    const { data, error } = await getSupabaseClient()
      .from("abuelos")
      .update(patch)
      .eq("id", id)
      .select()
      .maybeSingle();
    if (error) throw error;
    return (data as Abuelo) ?? undefined;
  },
  async createAbuelo(input: Omit<Abuelo, "id" | "created_at">): Promise<Abuelo> {
    const nuevo = { ...input, id: randomUUID(), created_at: new Date().toISOString() };
    const { data, error } = await getSupabaseClient()
      .from("abuelos")
      .insert(nuevo)
      .select()
      .single();
    if (error) throw error;
    return data as Abuelo;
  },

  async listRecordatorios(abueloId: string): Promise<Recordatorio[]> {
    const { data, error } = await getSupabaseClient()
      .from("recordatorios")
      .select("*")
      .eq("abuelo_id", abueloId)
      .order("hora", { ascending: true });
    if (error) throw error;
    return data as Recordatorio[];
  },
  async createRecordatorio(
    input: Omit<Recordatorio, "id" | "created_at">
  ): Promise<Recordatorio> {
    const nuevo = { ...input, id: randomUUID(), created_at: new Date().toISOString() };
    const { data, error } = await getSupabaseClient()
      .from("recordatorios")
      .insert(nuevo)
      .select()
      .single();
    if (error) throw error;
    return data as Recordatorio;
  },
  async updateRecordatorio(
    id: string,
    patch: Partial<Recordatorio>
  ): Promise<Recordatorio | undefined> {
    const { data, error } = await getSupabaseClient()
      .from("recordatorios")
      .update(patch)
      .eq("id", id)
      .select()
      .maybeSingle();
    if (error) throw error;
    return (data as Recordatorio) ?? undefined;
  },
  async deleteRecordatorio(id: string): Promise<boolean> {
    const { error } = await getSupabaseClient().from("recordatorios").delete().eq("id", id);
    if (error) throw error;
    return true;
  },
  async listTodosRecordatoriosActivos(): Promise<Recordatorio[]> {
    const { data, error } = await getSupabaseClient()
      .from("recordatorios")
      .select("*")
      .eq("activo", true);
    if (error) throw error;
    return data as Recordatorio[];
  },

  async listMemorias(abueloId: string): Promise<Memoria[]> {
    const { data, error } = await getSupabaseClient()
      .from("memorias")
      .select("*")
      .eq("abuelo_id", abueloId)
      .order("fecha", { ascending: false });
    if (error) throw error;
    return data as Memoria[];
  },
  async createMemoria(input: Omit<Memoria, "id">): Promise<Memoria> {
    const nueva = { ...input, id: randomUUID() };
    const { data, error } = await getSupabaseClient()
      .from("memorias")
      .insert(nueva)
      .select()
      .single();
    if (error) throw error;
    return data as Memoria;
  },

  async createConversacion(input: Omit<Conversacion, "id">): Promise<Conversacion> {
    const nueva = { ...input, id: randomUUID() };
    const { data, error } = await getSupabaseClient()
      .from("conversaciones")
      .insert(nueva)
      .select()
      .single();
    if (error) throw error;
    return data as Conversacion;
  },
  async listConversaciones(abueloId: string): Promise<Conversacion[]> {
    const { data, error } = await getSupabaseClient()
      .from("conversaciones")
      .select("*")
      .eq("abuelo_id", abueloId);
    if (error) throw error;
    return data as Conversacion[];
  },
  async contarConversacionesDesde(abueloId: string, desde: string): Promise<number> {
    const { count, error } = await getSupabaseClient()
      .from("conversaciones")
      .select("id", { count: "exact", head: true })
      .eq("abuelo_id", abueloId)
      .gte("fecha", desde);
    if (error) throw error;
    return count ?? 0;
  },

  async crearAlertaEmergencia(abueloId: string): Promise<AlertaEmergencia> {
    const nueva = {
      id: randomUUID(),
      abuelo_id: abueloId,
      estado: "activa" as const,
      fecha: new Date().toISOString(),
      fecha_resuelta: null,
    };
    const { data, error } = await getSupabaseClient()
      .from("alertas_emergencia")
      .insert(nueva)
      .select()
      .single();
    if (error) throw error;
    return data as AlertaEmergencia;
  },
  async listAlertasEmergencia(abueloId: string): Promise<AlertaEmergencia[]> {
    const { data, error } = await getSupabaseClient()
      .from("alertas_emergencia")
      .select("*")
      .eq("abuelo_id", abueloId)
      .order("fecha", { ascending: false });
    if (error) throw error;
    return data as AlertaEmergencia[];
  },
  async resolverAlertaEmergencia(id: string): Promise<AlertaEmergencia | undefined> {
    const { data, error } = await getSupabaseClient()
      .from("alertas_emergencia")
      .update({ estado: "resuelta", fecha_resuelta: new Date().toISOString() })
      .eq("id", id)
      .select()
      .maybeSingle();
    if (error) throw error;
    return (data as AlertaEmergencia) ?? undefined;
  },

  async crearAlertaAnimo(abueloId: string, resumen: string): Promise<AlertaAnimo> {
    const nueva = {
      id: randomUUID(),
      abuelo_id: abueloId,
      fecha: new Date().toISOString(),
      resumen,
    };
    const { data, error } = await getSupabaseClient()
      .from("alertas_animo")
      .insert(nueva)
      .select()
      .single();
    if (error) throw error;
    return data as AlertaAnimo;
  },
  async listAlertasAnimo(abueloId: string): Promise<AlertaAnimo[]> {
    const { data, error } = await getSupabaseClient()
      .from("alertas_animo")
      .select("*")
      .eq("abuelo_id", abueloId)
      .order("fecha", { ascending: false });
    if (error) throw error;
    return data as AlertaAnimo[];
  },

  async crearRegistroAnimo(abueloId: string, valencia: number): Promise<RegistroAnimo> {
    const nuevo = {
      id: randomUUID(),
      abuelo_id: abueloId,
      valencia,
      fecha: new Date().toISOString(),
    };
    const { data, error } = await getSupabaseClient()
      .from("registros_animo")
      .insert(nuevo)
      .select()
      .single();
    if (error) throw error;
    return data as RegistroAnimo;
  },
  async listRegistrosAnimo(abueloId: string): Promise<RegistroAnimo[]> {
    const { data, error } = await getSupabaseClient()
      .from("registros_animo")
      .select("*")
      .eq("abuelo_id", abueloId)
      .order("fecha", { ascending: false });
    if (error) throw error;
    return data as RegistroAnimo[];
  },

  async crearDispositivo(input: {
    abueloId: string;
    nombreDispositivo?: string | null;
    creadoPor?: string | null;
  }): Promise<AbueloDispositivo> {
    const nuevo = {
      id: randomUUID(),
      abuelo_id: input.abueloId,
      token: randomUUID() + randomUUID(),
      nombre_dispositivo: input.nombreDispositivo ?? null,
      creado_por: input.creadoPor ?? null,
      created_at: new Date().toISOString(),
      ultimo_acceso: null,
    };
    const { data, error } = await getSupabaseClient()
      .from("abuelo_dispositivos")
      .insert(nuevo)
      .select()
      .single();
    if (error) throw error;
    return data as AbueloDispositivo;
  },
  async getAbueloIdPorToken(token: string): Promise<string | undefined> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from("abuelo_dispositivos")
      .select("id, abuelo_id")
      .eq("token", token)
      .maybeSingle();
    if (error) throw error;
    if (!data) return undefined;
    await client
      .from("abuelo_dispositivos")
      .update({ ultimo_acceso: new Date().toISOString() })
      .eq("id", data.id);
    return data.abuelo_id as string;
  },
  async listDispositivos(abueloId: string): Promise<AbueloDispositivo[]> {
    const { data, error } = await getSupabaseClient()
      .from("abuelo_dispositivos")
      .select("*")
      .eq("abuelo_id", abueloId);
    if (error) throw error;
    return data as AbueloDispositivo[];
  },
  async eliminarDispositivo(id: string): Promise<boolean> {
    const { error } = await getSupabaseClient().from("abuelo_dispositivos").delete().eq("id", id);
    if (error) throw error;
    return true;
  },

  async guardarPushSubscription(input: {
    abueloId: string;
    endpoint: string;
    p256dh: string;
    auth: string;
  }): Promise<PushSubscriptionRow> {
    const client = getSupabaseClient();
    // Mismo endpoint ya suscrito (recarga, reinstalación): reemplaza en vez
    // de duplicar — la columna endpoint es unique.
    await client.from("push_subscriptions").delete().eq("endpoint", input.endpoint);
    const nueva = {
      id: randomUUID(),
      abuelo_id: input.abueloId,
      endpoint: input.endpoint,
      p256dh: input.p256dh,
      auth: input.auth,
      created_at: new Date().toISOString(),
    };
    const { data, error } = await client
      .from("push_subscriptions")
      .insert(nueva)
      .select()
      .single();
    if (error) throw error;
    return data as PushSubscriptionRow;
  },
  async listPushSubscriptions(abueloId: string): Promise<PushSubscriptionRow[]> {
    const { data, error } = await getSupabaseClient()
      .from("push_subscriptions")
      .select("*")
      .eq("abuelo_id", abueloId);
    if (error) throw error;
    return data as PushSubscriptionRow[];
  },
  async eliminarPushSubscriptionPorEndpoint(endpoint: string): Promise<boolean> {
    const { error } = await getSupabaseClient()
      .from("push_subscriptions")
      .delete()
      .eq("endpoint", endpoint);
    if (error) throw error;
    return true;
  },

  async createFoto(input: Omit<Foto, "id" | "created_at">): Promise<Foto> {
    const nueva = { ...input, id: randomUUID(), created_at: new Date().toISOString() };
    const { data, error } = await getSupabaseClient().from("fotos").insert(nueva).select().single();
    if (error) throw error;
    return data as Foto;
  },
  async listFotos(abueloId: string): Promise<Foto[]> {
    const { data, error } = await getSupabaseClient()
      .from("fotos")
      .select("*")
      .eq("abuelo_id", abueloId)
      .order("created_at", { ascending: true });
    if (error) throw error;
    return data as Foto[];
  },
  async getFoto(id: string): Promise<Foto | undefined> {
    const { data, error } = await getSupabaseClient()
      .from("fotos")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    return (data as Foto) ?? undefined;
  },
  async deleteFoto(id: string): Promise<boolean> {
    const { error } = await getSupabaseClient().from("fotos").delete().eq("id", id);
    if (error) throw error;
    return true;
  },

  async createPreguntaFamilia(
    input: Omit<PreguntaFamilia, "id" | "created_at" | "estado" | "respondida_at">
  ): Promise<PreguntaFamilia> {
    const nueva = {
      ...input,
      id: randomUUID(),
      estado: "pendiente",
      created_at: new Date().toISOString(),
      respondida_at: null,
    };
    const { data, error } = await getSupabaseClient()
      .from("preguntas_familia")
      .insert(nueva)
      .select()
      .single();
    if (error) throw error;
    return data as PreguntaFamilia;
  },
  async listPreguntasFamilia(abueloId: string): Promise<PreguntaFamilia[]> {
    const { data, error } = await getSupabaseClient()
      .from("preguntas_familia")
      .select("*")
      .eq("abuelo_id", abueloId)
      .order("created_at", { ascending: true });
    if (error) throw error;
    return data as PreguntaFamilia[];
  },
  async getPreguntaFamilia(id: string): Promise<PreguntaFamilia | undefined> {
    const { data, error } = await getSupabaseClient()
      .from("preguntas_familia")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    return (data as PreguntaFamilia) ?? undefined;
  },
  async marcarPreguntaFamiliaRespondida(id: string): Promise<PreguntaFamilia | undefined> {
    const { data, error } = await getSupabaseClient()
      .from("preguntas_familia")
      .update({ estado: "respondida", respondida_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .maybeSingle();
    if (error) throw error;
    return (data as PreguntaFamilia) ?? undefined;
  },
  async deletePreguntaFamilia(id: string): Promise<boolean> {
    const { error } = await getSupabaseClient().from("preguntas_familia").delete().eq("id", id);
    if (error) throw error;
    return true;
  },

  // --- Seguimiento (solo fechas, sin el texto de las charlas) ---
  async listConversacionesFechas(
    abueloId: string,
    desde: string
  ): Promise<{ id: string; fecha: string }[]> {
    const { data, error } = await getSupabaseClient()
      .from("conversaciones")
      .select("id,fecha")
      .eq("abuelo_id", abueloId)
      .gte("fecha", desde)
      .order("fecha", { ascending: true })
      .limit(20000);
    if (error) throw error;
    return (data ?? []) as { id: string; fecha: string }[];
  },
  async getConversacionesPorIds(ids: string[]): Promise<Conversacion[]> {
    if (ids.length === 0) return [];
    const { data, error } = await getSupabaseClient()
      .from("conversaciones")
      .select("*")
      .in("id", ids);
    if (error) throw error;
    return data as Conversacion[];
  },

  // --- Aviso diario ---
  async getPreferenciaCharla(abueloId: string): Promise<PreferenciaCharla | undefined> {
    const { data, error } = await getSupabaseClient()
      .from("preferencias_charla")
      .select("*")
      .eq("abuelo_id", abueloId)
      .maybeSingle();
    if (error) {
      if (error.code === "42P01" || error.code === "PGRST205") return undefined;
      throw error;
    }
    return (data as PreferenciaCharla) ?? undefined;
  },
  async listPreferenciasCharla(): Promise<PreferenciaCharla[]> {
    const { data, error } = await getSupabaseClient().from("preferencias_charla").select("*");
    if (error) {
      if (error.code === "42P01" || error.code === "PGRST205") return [];
      throw error;
    }
    return data as PreferenciaCharla[];
  },
  async guardarPreferenciaCharla(
    abueloId: string,
    patch: Partial<Pick<PreferenciaCharla, "hora" | "activo" | "ultimo_aviso" | "ultimo_aviso_familia">>
  ): Promise<PreferenciaCharla> {
    const { data, error } = await getSupabaseClient()
      .from("preferencias_charla")
      .upsert(
        { abuelo_id: abueloId, ...patch, updated_at: new Date().toISOString() },
        { onConflict: "abuelo_id" }
      )
      .select()
      .single();
    if (error) throw error;
    return data as PreferenciaCharla;
  },

  // --- Consentimientos ---
  async getConsentimiento(authUserId: string, version: string): Promise<Consentimiento | undefined> {
    const { data, error } = await getSupabaseClient()
      .from("consentimientos")
      .select("*")
      .eq("auth_user_id", authUserId)
      .eq("version", version)
      .maybeSingle();
    if (error) throw error;
    return (data as Consentimiento) ?? undefined;
  },
  async registrarConsentimiento(authUserId: string, version: string): Promise<Consentimiento> {
    const { data, error } = await getSupabaseClient()
      .from("consentimientos")
      .upsert(
        { auth_user_id: authUserId, version, aceptado_en: new Date().toISOString() },
        { onConflict: "auth_user_id,version" }
      )
      .select()
      .single();
    if (error) throw error;
    return data as Consentimiento;
  },

  // --- Borrado de una persona mayor y todo lo suyo ---
  async eliminarAbuelo(abueloId: string): Promise<boolean> {
    const { error } = await getSupabaseClient().from("abuelos").delete().eq("id", abueloId);
    if (error) throw error;
    return true;
  },
};
