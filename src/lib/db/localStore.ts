import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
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

interface DbShape {
  usuarios: Usuario[];
  abuelos: Abuelo[];
  recordatorios: Recordatorio[];
  memorias: Memoria[];
  conversaciones: Conversacion[];
  alertas_emergencia: AlertaEmergencia[];
  alertas_animo: AlertaAnimo[];
  registros_animo: RegistroAnimo[];
  abuelo_dispositivos: AbueloDispositivo[];
  push_subscriptions: PushSubscriptionRow[];
  fotos: Foto[];
  preguntas_familia: PreguntaFamilia[];
  preferencias_charla: PreferenciaCharla[];
  consentimientos: Consentimiento[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

// Sin datos de ejemplo: el modo local arranca vacío, igual que Supabase.
// Nota: el login real (email+contraseña) necesita Supabase Auth — en modo
// local solo sirve para probar el resto de los flujos con datos propios.
function vacio(): DbShape {
  return {
    usuarios: [],
    abuelos: [],
    recordatorios: [],
    memorias: [],
    conversaciones: [],
    alertas_emergencia: [],
    alertas_animo: [],
    registros_animo: [],
    abuelo_dispositivos: [],
    push_subscriptions: [],
    fotos: [],
    preguntas_familia: [],
    preferencias_charla: [],
    consentimientos: [],
  };
}

function ensureDb(): DbShape {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial = vacio();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), "utf-8");
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    const parsed = JSON.parse(raw) as Partial<DbShape>;
    // Compatibilidad con db.json generados antes de sumar estas colecciones.
    if (!parsed.alertas_emergencia) parsed.alertas_emergencia = [];
    if (!parsed.alertas_animo) parsed.alertas_animo = [];
    if (!parsed.registros_animo) parsed.registros_animo = [];
    if (!parsed.abuelo_dispositivos) parsed.abuelo_dispositivos = [];
    if (!parsed.push_subscriptions) parsed.push_subscriptions = [];
    if (!parsed.fotos) parsed.fotos = [];
    if (!parsed.preguntas_familia) parsed.preguntas_familia = [];
    if (!parsed.preferencias_charla) parsed.preferencias_charla = [];
    if (!parsed.consentimientos) parsed.consentimientos = [];
    return parsed as DbShape;
  } catch {
    const initial = vacio();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), "utf-8");
    return initial;
  }
}

function save(db: DbShape) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf-8");
}

export const localStore = {
  // --- Usuarios ---
  listUsuarios(): Usuario[] {
    return ensureDb().usuarios;
  },
  getUsuario(id: string): Usuario | undefined {
    return ensureDb().usuarios.find((u) => u.id === id);
  },
  listFamiliaresDeAbuelo(abueloId: string): Usuario[] {
    return ensureDb().usuarios.filter((u) => u.abuelo_id === abueloId && u.rol === "familiar");
  },
  getUsuarioByAuthId(authUserId: string): Usuario | undefined {
    return ensureDb().usuarios.find((u) => u.auth_user_id === authUserId);
  },
  createUsuario(input: Omit<Usuario, "id" | "created_at">): Usuario {
    const db = ensureDb();
    const nuevo: Usuario = { ...input, id: randomUUID(), created_at: new Date().toISOString() };
    db.usuarios.push(nuevo);
    save(db);
    return nuevo;
  },
  updateUsuario(id: string, patch: Partial<Usuario>): Usuario | undefined {
    const db = ensureDb();
    const idx = db.usuarios.findIndex((u) => u.id === id);
    if (idx === -1) return undefined;
    db.usuarios[idx] = { ...db.usuarios[idx], ...patch };
    save(db);
    return db.usuarios[idx];
  },

  // --- Abuelos ---
  listAbuelos(): Abuelo[] {
    return ensureDb().abuelos;
  },
  getAbuelo(id: string): Abuelo | undefined {
    return ensureDb().abuelos.find((a) => a.id === id);
  },
  updateAbuelo(id: string, patch: Partial<Pick<Abuelo, "avatar">>): Abuelo | undefined {
    const db = ensureDb();
    const idx = db.abuelos.findIndex((a) => a.id === id);
    if (idx === -1) return undefined;
    db.abuelos[idx] = { ...db.abuelos[idx], ...patch };
    save(db);
    return db.abuelos[idx];
  },
  createAbuelo(input: Omit<Abuelo, "id" | "created_at">): Abuelo {
    const db = ensureDb();
    const nuevo: Abuelo = { ...input, id: randomUUID(), created_at: new Date().toISOString() };
    db.abuelos.push(nuevo);
    save(db);
    return nuevo;
  },

  // --- Recordatorios ---
  listRecordatorios(abueloId: string): Recordatorio[] {
    return ensureDb()
      .recordatorios.filter((r) => r.abuelo_id === abueloId)
      .sort((a, b) => a.hora.localeCompare(b.hora));
  },
  createRecordatorio(input: Omit<Recordatorio, "id" | "created_at">): Recordatorio {
    const db = ensureDb();
    const nuevo: Recordatorio = {
      ...input,
      id: randomUUID(),
      created_at: new Date().toISOString(),
    };
    db.recordatorios.push(nuevo);
    save(db);
    return nuevo;
  },
  updateRecordatorio(id: string, patch: Partial<Recordatorio>): Recordatorio | undefined {
    const db = ensureDb();
    const idx = db.recordatorios.findIndex((r) => r.id === id);
    if (idx === -1) return undefined;
    db.recordatorios[idx] = { ...db.recordatorios[idx], ...patch };
    save(db);
    return db.recordatorios[idx];
  },
  deleteRecordatorio(id: string): boolean {
    const db = ensureDb();
    const before = db.recordatorios.length;
    db.recordatorios = db.recordatorios.filter((r) => r.id !== id);
    save(db);
    return db.recordatorios.length < before;
  },
  // Cruza todos los abuelos — la usa el envío de notificaciones push, que
  // corre una sola vez por tick de cron para todo el mundo, no por abuelo.
  listTodosRecordatoriosActivos(): Recordatorio[] {
    return ensureDb().recordatorios.filter((r) => r.activo);
  },

  // --- Memorias ---
  listMemorias(abueloId: string): Memoria[] {
    return ensureDb()
      .memorias.filter((m) => m.abuelo_id === abueloId)
      .sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
  },
  createMemoria(input: Omit<Memoria, "id">): Memoria {
    const db = ensureDb();
    const nueva: Memoria = { ...input, id: randomUUID() };
    db.memorias.push(nueva);
    save(db);
    return nueva;
  },

  // --- Conversaciones ---
  createConversacion(input: Omit<Conversacion, "id">): Conversacion {
    const db = ensureDb();
    const nueva: Conversacion = { ...input, id: randomUUID() };
    db.conversaciones.push(nueva);
    save(db);
    return nueva;
  },
  listConversaciones(abueloId: string): Conversacion[] {
    return ensureDb().conversaciones.filter((c) => c.abuelo_id === abueloId);
  },
  contarConversacionesDesde(abueloId: string, desde: string): number {
    return ensureDb().conversaciones.filter(
      (c) => c.abuelo_id === abueloId && c.fecha >= desde
    ).length;
  },

  // --- Alertas de emergencia ---
  crearAlertaEmergencia(abueloId: string): AlertaEmergencia {
    const db = ensureDb();
    const nueva: AlertaEmergencia = {
      id: randomUUID(),
      abuelo_id: abueloId,
      estado: "activa",
      fecha: new Date().toISOString(),
      fecha_resuelta: null,
    };
    db.alertas_emergencia.push(nueva);
    save(db);
    return nueva;
  },
  listAlertasEmergencia(abueloId: string): AlertaEmergencia[] {
    return ensureDb()
      .alertas_emergencia.filter((a) => a.abuelo_id === abueloId)
      .sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
  },
  resolverAlertaEmergencia(id: string): AlertaEmergencia | undefined {
    const db = ensureDb();
    const idx = db.alertas_emergencia.findIndex((a) => a.id === id);
    if (idx === -1) return undefined;
    db.alertas_emergencia[idx] = {
      ...db.alertas_emergencia[idx],
      estado: "resuelta",
      fecha_resuelta: new Date().toISOString(),
    };
    save(db);
    return db.alertas_emergencia[idx];
  },

  // --- Alertas de ánimo ---
  crearAlertaAnimo(abueloId: string, resumen: string): AlertaAnimo {
    const db = ensureDb();
    const nueva: AlertaAnimo = {
      id: randomUUID(),
      abuelo_id: abueloId,
      fecha: new Date().toISOString(),
      resumen,
    };
    db.alertas_animo.push(nueva);
    save(db);
    return nueva;
  },
  listAlertasAnimo(abueloId: string): AlertaAnimo[] {
    return ensureDb()
      .alertas_animo.filter((a) => a.abuelo_id === abueloId)
      .sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
  },

  // --- Registros directos de ánimo ("¿cómo te sientes hoy?") ---
  crearRegistroAnimo(abueloId: string, valencia: number): RegistroAnimo {
    const db = ensureDb();
    const nuevo: RegistroAnimo = {
      id: randomUUID(),
      abuelo_id: abueloId,
      valencia,
      fecha: new Date().toISOString(),
    };
    db.registros_animo.push(nuevo);
    save(db);
    return nuevo;
  },
  listRegistrosAnimo(abueloId: string): RegistroAnimo[] {
    return ensureDb()
      .registros_animo.filter((r) => r.abuelo_id === abueloId)
      .sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
  },

  // --- Dispositivos del abuelo (login persistente sin contraseña) ---
  crearDispositivo(input: {
    abueloId: string;
    nombreDispositivo?: string | null;
    creadoPor?: string | null;
  }): AbueloDispositivo {
    const db = ensureDb();
    const nuevo: AbueloDispositivo = {
      id: randomUUID(),
      abuelo_id: input.abueloId,
      token: randomUUID() + randomUUID(), // token largo, no adivinable
      nombre_dispositivo: input.nombreDispositivo ?? null,
      creado_por: input.creadoPor ?? null,
      created_at: new Date().toISOString(),
      ultimo_acceso: null,
    };
    db.abuelo_dispositivos.push(nuevo);
    save(db);
    return nuevo;
  },
  getAbueloIdPorToken(token: string): string | undefined {
    const db = ensureDb();
    const idx = db.abuelo_dispositivos.findIndex((d) => d.token === token);
    if (idx === -1) return undefined;
    db.abuelo_dispositivos[idx] = {
      ...db.abuelo_dispositivos[idx],
      ultimo_acceso: new Date().toISOString(),
    };
    save(db);
    return db.abuelo_dispositivos[idx].abuelo_id;
  },
  listDispositivos(abueloId: string): AbueloDispositivo[] {
    return ensureDb().abuelo_dispositivos.filter((d) => d.abuelo_id === abueloId);
  },
  eliminarDispositivo(id: string): boolean {
    const db = ensureDb();
    const before = db.abuelo_dispositivos.length;
    db.abuelo_dispositivos = db.abuelo_dispositivos.filter((d) => d.id !== id);
    save(db);
    return db.abuelo_dispositivos.length < before;
  },

  // --- Suscripciones a notificaciones push ---
  guardarPushSubscription(input: {
    abueloId: string;
    endpoint: string;
    p256dh: string;
    auth: string;
  }): PushSubscriptionRow {
    const db = ensureDb();
    // Mismo endpoint ya suscrito (recarga, reinstalación): reemplaza en vez
    // de duplicar.
    db.push_subscriptions = db.push_subscriptions.filter((s) => s.endpoint !== input.endpoint);
    const nueva: PushSubscriptionRow = {
      id: randomUUID(),
      abuelo_id: input.abueloId,
      endpoint: input.endpoint,
      p256dh: input.p256dh,
      auth: input.auth,
      created_at: new Date().toISOString(),
    };
    db.push_subscriptions.push(nueva);
    save(db);
    return nueva;
  },
  listPushSubscriptions(abueloId: string): PushSubscriptionRow[] {
    return ensureDb().push_subscriptions.filter((s) => s.abuelo_id === abueloId);
  },
  eliminarPushSubscriptionPorEndpoint(endpoint: string): boolean {
    const db = ensureDb();
    const before = db.push_subscriptions.length;
    db.push_subscriptions = db.push_subscriptions.filter((s) => s.endpoint !== endpoint);
    save(db);
    return db.push_subscriptions.length < before;
  },

  // --- Fotos del libro ---
  createFoto(input: Omit<Foto, "id" | "created_at">): Foto {
    const db = ensureDb();
    const nueva: Foto = { ...input, id: randomUUID(), created_at: new Date().toISOString() };
    db.fotos.push(nueva);
    save(db);
    return nueva;
  },
  listFotos(abueloId: string): Foto[] {
    return ensureDb()
      .fotos.filter((f) => f.abuelo_id === abueloId)
      .sort((a, b) => (a.created_at < b.created_at ? -1 : 1));
  },
  getFoto(id: string): Foto | undefined {
    return ensureDb().fotos.find((f) => f.id === id);
  },
  deleteFoto(id: string): boolean {
    const db = ensureDb();
    const before = db.fotos.length;
    db.fotos = db.fotos.filter((f) => f.id !== id);
    save(db);
    return db.fotos.length < before;
  },

  // --- Preguntas de la familia ---
  createPreguntaFamilia(
    input: Omit<PreguntaFamilia, "id" | "created_at" | "estado" | "respondida_at">
  ): PreguntaFamilia {
    const db = ensureDb();
    const nueva: PreguntaFamilia = {
      ...input,
      id: randomUUID(),
      estado: "pendiente",
      created_at: new Date().toISOString(),
      respondida_at: null,
    };
    db.preguntas_familia.push(nueva);
    save(db);
    return nueva;
  },
  listPreguntasFamilia(abueloId: string): PreguntaFamilia[] {
    return ensureDb()
      .preguntas_familia.filter((p) => p.abuelo_id === abueloId)
      .sort((a, b) => (a.created_at < b.created_at ? -1 : 1));
  },
  getPreguntaFamilia(id: string): PreguntaFamilia | undefined {
    return ensureDb().preguntas_familia.find((p) => p.id === id);
  },
  marcarPreguntaFamiliaRespondida(id: string): PreguntaFamilia | undefined {
    const db = ensureDb();
    const idx = db.preguntas_familia.findIndex((p) => p.id === id);
    if (idx === -1) return undefined;
    db.preguntas_familia[idx] = {
      ...db.preguntas_familia[idx],
      estado: "respondida",
      respondida_at: new Date().toISOString(),
    };
    save(db);
    return db.preguntas_familia[idx];
  },
  deletePreguntaFamilia(id: string): boolean {
    const db = ensureDb();
    const before = db.preguntas_familia.length;
    db.preguntas_familia = db.preguntas_familia.filter((p) => p.id !== id);
    save(db);
    return db.preguntas_familia.length < before;
  },

  // --- Seguimiento (solo fechas, sin el texto de las charlas) ---
  listConversacionesFechas(abueloId: string, desde: string): { id: string; fecha: string }[] {
    return ensureDb()
      .conversaciones.filter((c) => c.abuelo_id === abueloId && c.fecha >= desde)
      .map((c) => ({ id: c.id, fecha: c.fecha }))
      .sort((a, b) => (a.fecha < b.fecha ? -1 : 1));
  },
  getConversacionesPorIds(ids: string[]): Conversacion[] {
    const set = new Set(ids);
    return ensureDb().conversaciones.filter((c) => set.has(c.id));
  },

  // --- Aviso diario ---
  getPreferenciaCharla(abueloId: string): PreferenciaCharla | undefined {
    return ensureDb().preferencias_charla.find((p) => p.abuelo_id === abueloId);
  },
  listPreferenciasCharla(): PreferenciaCharla[] {
    return ensureDb().preferencias_charla;
  },
  guardarPreferenciaCharla(
    abueloId: string,
    patch: Partial<Pick<PreferenciaCharla, "hora" | "activo" | "ultimo_aviso" | "ultimo_aviso_familia">>
  ): PreferenciaCharla {
    const db = ensureDb();
    const idx = db.preferencias_charla.findIndex((p) => p.abuelo_id === abueloId);
    const base: PreferenciaCharla =
      idx === -1
        ? { abuelo_id: abueloId, hora: "11:00", activo: true, updated_at: new Date().toISOString() }
        : db.preferencias_charla[idx];
    const nueva = { ...base, ...patch, updated_at: new Date().toISOString() };
    if (idx === -1) db.preferencias_charla.push(nueva);
    else db.preferencias_charla[idx] = nueva;
    save(db);
    return nueva;
  },

  // --- Consentimientos ---
  getConsentimiento(authUserId: string, version: string): Consentimiento | undefined {
    return ensureDb().consentimientos.find(
      (c) => c.auth_user_id === authUserId && c.version === version
    );
  },
  registrarConsentimiento(authUserId: string, version: string): Consentimiento {
    const db = ensureDb();
    const previo = db.consentimientos.find(
      (c) => c.auth_user_id === authUserId && c.version === version
    );
    if (previo) return previo;
    const nuevo: Consentimiento = {
      id: randomUUID(),
      auth_user_id: authUserId,
      version,
      aceptado_en: new Date().toISOString(),
    };
    db.consentimientos.push(nuevo);
    save(db);
    return nuevo;
  },

  // --- Borrado de una persona mayor y todo lo suyo ---
  eliminarAbuelo(abueloId: string): boolean {
    const db = ensureDb();
    const antes = db.abuelos.length;
    db.abuelos = db.abuelos.filter((a) => a.id !== abueloId);
    db.usuarios = db.usuarios.filter((u) => u.abuelo_id !== abueloId);
    db.recordatorios = db.recordatorios.filter((r) => r.abuelo_id !== abueloId);
    db.memorias = db.memorias.filter((m) => m.abuelo_id !== abueloId);
    db.conversaciones = db.conversaciones.filter((c) => c.abuelo_id !== abueloId);
    db.alertas_emergencia = db.alertas_emergencia.filter((a) => a.abuelo_id !== abueloId);
    db.alertas_animo = db.alertas_animo.filter((a) => a.abuelo_id !== abueloId);
    db.registros_animo = db.registros_animo.filter((r) => r.abuelo_id !== abueloId);
    db.abuelo_dispositivos = db.abuelo_dispositivos.filter((d) => d.abuelo_id !== abueloId);
    db.push_subscriptions = db.push_subscriptions.filter((p) => p.abuelo_id !== abueloId);
    db.fotos = db.fotos.filter((f) => f.abuelo_id !== abueloId);
    db.preguntas_familia = db.preguntas_familia.filter((p) => p.abuelo_id !== abueloId);
    db.preferencias_charla = db.preferencias_charla.filter((p) => p.abuelo_id !== abueloId);
    save(db);
    return db.abuelos.length < antes;
  },
};
