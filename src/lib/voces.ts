import { esAvatarId, type AvatarId } from "@/lib/avatares";

// Solo del servidor. Cada avatar usa una voz de ElevenLabs de la cuenta de
// Griyo. Se pueden cambiar sin tocar código con ELEVENLABS_VOICE_<AVATAR>
// (por ejemplo ELEVENLABS_VOICE_ROSA); la de Griyo sigue siendo ELEVENLABS_VOICE_ID.
const SANDRA_CHILENA = "cAzLs1rIO47XcpNAlQ2c";

const VOCES_POR_DEFECTO: Record<AvatarId, string> = {
  griyo: SANDRA_CHILENA,
  rosa: "I6l6HMSXnLBBXnb2W3fB", // Nayla: mujer, cálida
  hernan: "hdxjKAOPVXS5PaqBjgEz", // José Rivera: hombre, cálido y narrativo
  carmen: "EXAVITQu4vr4xnSDxMaL", // Sarah: mujer, serena (voz de la biblioteca base)
  jorge: "l1zE9xgNpUTaQCZzpNJa", // Alberto Rodríguez: hombre, claro y narrativo
  mateo: "9ZVfdvBemUaGEWZgCiv0", // Mateo: hombre chileno, tranquilo y conversacional
  elena: "prblQcKOdF08ozhxP2mk", // Angela: mujer chilena, cálida y serena
  sol: "F3pPb09f6SpwgQJHax6h", // Liz: mujer joven, luminosa
  cata: "6Gr4AVmTax1pMJO0lHRK", // Catalina: mujer joven chilena, conversacional
  tomas: "bIHbv24MWmeRgasZH58o", // Will: hombre joven, relajado
};

export function vozDeAvatar(avatar: unknown): string {
  if (!esAvatarId(avatar) || avatar === "griyo") {
    return process.env.ELEVENLABS_VOICE_ID || SANDRA_CHILENA;
  }
  return process.env[`ELEVENLABS_VOICE_${avatar.toUpperCase()}`] || VOCES_POR_DEFECTO[avatar];
}
