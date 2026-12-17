import { getSupabaseClient, isSupabaseConfigured } from "@/lib/db/supabaseClient";
import { WEBINAR } from "@/lib/webinar";

export interface InscritoWebinar {
  nombre: string;
  telefono: string;
  email: string | null;
  canal: string;
  detalle: string | null;
  creadoEn: string;
}

export interface ResumenWebinar {
  disponible: boolean;
  webinar: { slug: string; titulo: string; fechaISO: string | null };
  total: number;
  conCorreo: number;
  porCanal: { canal: string; total: number }[];
  /** Inscritos por día (YYYY-MM-DD, hora de Chile), del primero a hoy. */
  porDia: { dia: string; total: number }[];
  inscritos: InscritoWebinar[];
  generadoEn: string;
}

const CANALES: Record<string, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  whatsapp: "WhatsApp",
  directo: "Directo",
};

// `origen` se guarda como "fuente|medio|campaña" (con utm) o como el dominio
// de donde vino la visita (sin utm), p. ej. "l.instagram.com".
function canalDeOrigen(origen: string | null): { canal: string; detalle: string | null } {
  if (!origen) return { canal: "Directo", detalle: null };
  const [fuente, ...resto] = origen.split("|");
  const clave = Object.keys(CANALES).find((k) => fuente.toLowerCase().includes(k));
  if (clave) return { canal: CANALES[clave], detalle: resto.filter(Boolean).join(" · ") || (origen.includes("|") ? null : origen) };
  if (/facebook|fb\./i.test(fuente)) return { canal: "Facebook", detalle: fuente };
  if (/google/i.test(fuente)) return { canal: "Google", detalle: fuente };
  return { canal: "Otro", detalle: origen };
}

const diaChile = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Santiago" }).format(new Date(iso));

export async function construirResumenWebinar(): Promise<ResumenWebinar> {
  const base: ResumenWebinar = {
    disponible: false,
    webinar: { slug: WEBINAR.slug, titulo: WEBINAR.titulo, fechaISO: WEBINAR.fechaISO },
    total: 0,
    conCorreo: 0,
    porCanal: [],
    porDia: [],
    inscritos: [],
    generadoEn: new Date().toISOString(),
  };
  if (!isSupabaseConfigured()) return base;

  const { data, error } = await getSupabaseClient()
    .from("webinar_inscripciones")
    .select("nombre,telefono,email,origen,created_at")
    .eq("webinar", WEBINAR.slug)
    .order("created_at", { ascending: false });
  if (error) {
    if (error.code === "42P01" || error.code === "PGRST205") return base;
    throw error;
  }

  const inscritos: InscritoWebinar[] = (data ?? []).map((r) => ({
    nombre: r.nombre,
    telefono: r.telefono,
    email: r.email,
    ...canalDeOrigen(r.origen),
    creadoEn: r.created_at,
  }));

  const conteoCanal = new Map<string, number>();
  const conteoDia = new Map<string, number>();
  for (const i of inscritos) {
    conteoCanal.set(i.canal, (conteoCanal.get(i.canal) ?? 0) + 1);
    const d = diaChile(i.creadoEn);
    conteoDia.set(d, (conteoDia.get(d) ?? 0) + 1);
  }

  const porDia: ResumenWebinar["porDia"] = [];
  if (inscritos.length) {
    const primero = new Date(`${diaChile(inscritos[inscritos.length - 1].creadoEn)}T12:00:00Z`);
    const hoy = new Date(`${diaChile(new Date().toISOString())}T12:00:00Z`);
    for (let d = primero; d <= hoy; d = new Date(d.getTime() + 86_400_000)) {
      const dia = d.toISOString().slice(0, 10);
      porDia.push({ dia, total: conteoDia.get(dia) ?? 0 });
    }
  }

  return {
    ...base,
    disponible: true,
    total: inscritos.length,
    conCorreo: inscritos.filter((i) => i.email).length,
    porCanal: Array.from(conteoCanal, ([canal, total]) => ({ canal, total })).sort((a, b) => b.total - a.total),
    porDia,
    inscritos,
  };
}
