import type { SVGProps } from "react";

/**
 * Avatar "Mateo": trabajador con casco amarillo y chaleco reflectante (mismo
 * estilo plano que Abuela y Abuelo). `saludando` mueve el brazo; los ojos
 * parpadean solos. Decorativa: va oculta para lectores de pantalla.
 */
export default function Mateo({
  saludando = false,
  ...props
}: { saludando?: boolean } & SVGProps<SVGSVGElement>) {
  const ojo = { transformBox: "fill-box" as const, transformOrigin: "center" };
  return (
    <svg viewBox="0 0 200 230" aria-hidden="true" {...props}>
      {/* cuerpo: polera gris azulada y chaleco naranjo con franjas reflectantes */}
      <path d="M26 230c0-46 30-66 74-66s74 20 74 66z" fill="#46526B" />
      <path d="M63 172l22-6 5 64H32c2-26 14-46 31-58z" fill="#F28C28" />
      <path d="M137 172l-22-6-5 64h58c-2-26-14-46-31-58z" fill="#F28C28" />
      <path d="M40 204h50M110 204h50M36 218h54M110 218h54" stroke="#F5EFDC" strokeWidth="6" strokeLinecap="round" />
      <path d="M78 168q22 16 44 0" fill="none" stroke="#38425A" strokeWidth="6" strokeLinecap="round" />

      {/* cuello y cabeza */}
      <rect x="88" y="140" width="24" height="30" rx="10" fill="#D9A27A" />
      <circle cx="59" cy="113" r="8" fill="#E0AB82" />
      <circle cx="141" cy="113" r="8" fill="#E0AB82" />
      <ellipse cx="100" cy="106" rx="41" ry="47" fill="#EBBB92" />

      {/* patillas */}
      <path d="M60 92v18M140 92v18" stroke="#2F2420" strokeWidth="5" strokeLinecap="round" />

      {/* cejas, mejillas, nariz, sonrisa */}
      <path d="M73 97q10-5 20 0M107 97q10-5 20 0" fill="none" stroke="#2F2420" strokeWidth="4" strokeLinecap="round" />
      <circle cx="72" cy="122" r="7" fill="#D9774A" opacity="0.32" />
      <circle cx="128" cy="122" r="7" fill="#D9774A" opacity="0.32" />
      <path d="M100 112c-5 9-4 12 3 12" fill="none" stroke="#C48C66" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M86 133q14 12 28 0q-14 4-28 0z" fill="#FFFDFB" />
      <path d="M86 133q14 13 28 0" fill="none" stroke="#7A3F14" strokeWidth="3.4" strokeLinecap="round" />

      {/* ojos */}
      <g className="animate-blink" style={ojo}>
        <ellipse cx="85" cy="109" rx="4.2" ry="5.2" fill="#2A1E1E" />
        <circle cx="86.5" cy="107" r="1.4" fill="#fff" />
      </g>
      <g className="animate-blink" style={ojo}>
        <ellipse cx="115" cy="109" rx="4.2" ry="5.2" fill="#2A1E1E" />
        <circle cx="116.5" cy="107" r="1.4" fill="#fff" />
      </g>

      {/* casco amarillo */}
      <path d="M57 84c0-28 18-44 43-44s43 16 43 44z" fill="#F6C026" />
      <rect x="94" y="41" width="12" height="43" rx="3" fill="#E3A91A" />
      <path d="M70 66q8-12 22-16" fill="none" stroke="#FBE08A" strokeWidth="4" strokeLinecap="round" />
      <rect x="49" y="80" width="102" height="10" rx="5" fill="#E3A91A" />

      {/* brazo que saluda */}
      <g
        className={saludando ? "animate-wave-hand" : undefined}
        style={{ transformBox: "view-box", transformOrigin: "150px 190px" }}
      >
        <path d="M150 192q24-18 24-60" fill="none" stroke="#46526B" strokeWidth="24" strokeLinecap="round" />
        <circle cx="174" cy="124" r="13" fill="#EBBB92" />
        <ellipse cx="163" cy="128" rx="4.5" ry="8" fill="#EBBB92" transform="rotate(-30 163 128)" />
        <path d="M168 112v-8M175 110v-9M182 113v-7" stroke="#EBBB92" strokeWidth="6" strokeLinecap="round" />
      </g>
    </svg>
  );
}
