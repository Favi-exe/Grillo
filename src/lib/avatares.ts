// Catálogo de caras y voces con las que Griyo puede acompañar. Cada avatar es
// solo una cara, un nombre y una voz: Griyo sigue siendo el grillo y la marca.
// Este archivo no tiene nada del servidor, así que lo usan el cliente y la API.

export type AvatarId = "griyo" | "rosa" | "hernan" | "carmen" | "jorge" | "mateo" | "elena" | "sol" | "cata" | "tomas";

export type EdadAvatar = "mayor" | "adulta" | "joven" | "grillo";

export interface AvatarInfo {
  id: AvatarId;
  nombre: string;
  /** Cómo se describe la voz en pantalla. */
  voz: string;
  edad: EdadAvatar;
  /** Color del halo en el selector (clases de Tailwind que ya existen en la paleta). */
  halo: string;
  frase: string;
  /** Audio de muestra ya generado (public/voces). */
  audio: string;
}

const juntoAGriyo = (n: string) => `¡Hola! Soy ${n}, y junto a Griyo estoy aquí para acompañarte día a día.`;

export const AVATARES: AvatarInfo[] = [
  {
    id: "griyo",
    nombre: "Griyo",
    voz: "Voz cálida y cercana",
    edad: "grillo",
    halo: "bg-ember-100",
    frase: "¡Hola! Soy Griyo, y estoy aquí para acompañarte día a día.",
    audio: "/voces/griyo.mp3",
  },
  { id: "rosa", nombre: "Rosa", voz: "Voz de mujer, cálida y pausada", edad: "mayor", halo: "bg-dusk-100", frase: juntoAGriyo("Rosa"), audio: "/voces/rosa.mp3" },
  { id: "hernan", nombre: "Hernán", voz: "Voz de hombre, grave y tranquila", edad: "mayor", halo: "bg-gold-400/30", frase: juntoAGriyo("Hernán"), audio: "/voces/hernan.mp3" },
  { id: "carmen", nombre: "Carmen", voz: "Voz de mujer, serena y cercana", edad: "adulta", halo: "bg-ember-200/60", frase: juntoAGriyo("Carmen"), audio: "/voces/carmen.mp3" },
  { id: "jorge", nombre: "Jorge", voz: "Voz de hombre, clara y pausada", edad: "adulta", halo: "bg-dusk-200/60", frase: juntoAGriyo("Jorge"), audio: "/voces/jorge.mp3" },
  { id: "mateo", nombre: "Mateo", voz: "Voz de hombre, tranquila y cercana", edad: "adulta", halo: "bg-sand-300", frase: juntoAGriyo("Mateo"), audio: "/voces/mateo.mp3" },
  { id: "elena", nombre: "Elena", voz: "Voz de mujer, cálida y serena", edad: "adulta", halo: "bg-dusk-300/40", frase: juntoAGriyo("Elena"), audio: "/voces/elena.mp3" },
  { id: "sol", nombre: "Sol", voz: "Voz de mujer joven, luminosa", edad: "joven", halo: "bg-gold-400/40", frase: juntoAGriyo("Sol"), audio: "/voces/sol.mp3" },
  { id: "cata", nombre: "Cata", voz: "Voz de mujer joven, simpática y clara", edad: "joven", halo: "bg-ember-300/40", frase: juntoAGriyo("Cata"), audio: "/voces/cata.mp3" },
  { id: "tomas", nombre: "Tomás", voz: "Voz de hombre joven, amable", edad: "joven", halo: "bg-clay-400/20", frase: juntoAGriyo("Tomás"), audio: "/voces/tomas.mp3" },
];

export const AVATAR_POR_DEFECTO: AvatarId = "griyo";

/** Clave de localStorage: la elección también se recuerda en el dispositivo. */
export const CLAVE_AVATAR = "grillo_avatar";

export function esAvatarId(v: unknown): v is AvatarId {
  return typeof v === "string" && AVATARES.some((a) => a.id === v);
}

export function infoDeAvatar(id: unknown): AvatarInfo {
  return AVATARES.find((a) => a.id === id) ?? AVATARES[0];
}

/** Edad en años cumplidos a partir de "YYYY-MM-DD"; null si no hay fecha válida. */
export function edadEnAnios(fechaNacimiento?: string | null, hoy: Date = new Date()): number | null {
  if (!fechaNacimiento) return null;
  const nac = new Date(`${fechaNacimiento}T12:00:00`);
  if (Number.isNaN(nac.getTime())) return null;
  let edad = hoy.getFullYear() - nac.getFullYear();
  const cumpleEsteAnio = new Date(hoy.getFullYear(), nac.getMonth(), nac.getDate());
  if (hoy < cumpleEsteAnio) edad -= 1;
  return edad >= 0 && edad < 120 ? edad : null;
}

/**
 * La portada de /abuelo muestra a la pareja de abuelitos solo cuando la edad
 * lo justifica (o no se sabe); para quien es más joven sale Griyo solo, para
 * no tratar a todos como si fueran abuelitos.
 */
export function usaIlustracionDeAbuelitos(fechaNacimiento?: string | null): boolean {
  const edad = edadEnAnios(fechaNacimiento);
  return edad === null || edad >= 65;
}
