import type { SVGProps } from "react";

/**
 * Avatar "Elena": mujer de la casa con moño y delantal (mismo estilo plano que
 * Abuela y Abuelo). `saludando` mueve el brazo; los ojos parpadean solos.
 * Decorativa: va oculta para lectores de pantalla.
 */
export default function Elena({
  saludando = false,
  ...props
}: { saludando?: boolean } & SVGProps<SVGSVGElement>) {
  const ojo = { transformBox: "fill-box" as const, transformOrigin: "center" };
  return (
    <svg viewBox="0 0 200 230" aria-hidden="true" {...props}>
      {/* moño */}
      <circle cx="100" cy="42" r="18" fill="#7A4A2E" />
      <path d="M88 38q12-8 24 0" fill="none" stroke="#9A6240" strokeWidth="3" strokeLinecap="round" />

      {/* cuerpo: suéter verde salvia con delantal crema */}
      <path d="M26 230c0-46 30-66 74-66s74 20 74 66z" fill="#6F8F6A" />
      <path d="M76 168h48l8 62H68z" fill="#F4E6CF" />
      <rect x="86" y="204" width="28" height="18" rx="5" fill="none" stroke="#DCC7A4" strokeWidth="2.5" />
      <path d="M80 168q20 16 40 0" fill="none" stroke="#5A7955" strokeWidth="6" strokeLinecap="round" />
      <path d="M82 170q2-16 18-16t18 16" fill="none" stroke="#F4E6CF" strokeWidth="5" strokeLinecap="round" />

      {/* cuello y cabeza */}
      <rect x="89" y="140" width="22" height="30" rx="10" fill="#DDAA84" />
      <ellipse cx="100" cy="106" rx="40" ry="46" fill="#EDBD97" />

      {/* pelo recogido */}
      <path d="M58 104c-4-34 14-54 42-54s46 20 42 54c-6-14-14-24-26-28c-6 6-18 10-34 8c-10 4-18 12-24 20z" fill="#7A4A2E" />
      <path d="M70 70q14-10 30-8" fill="none" stroke="#9A6240" strokeWidth="3" strokeLinecap="round" />

      {/* aros de perla */}
      <circle cx="61" cy="126" r="3.4" fill="#FFF8EF" stroke="#DCC7A4" strokeWidth="1.2" />
      <circle cx="139" cy="126" r="3.4" fill="#FFF8EF" stroke="#DCC7A4" strokeWidth="1.2" />

      {/* cejas, mejillas, arruguitas, nariz, sonrisa */}
      <path d="M75 96q9-5 18 0M107 96q9-5 18 0" fill="none" stroke="#5A3A24" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="73" cy="123" r="8" fill="#E0874E" opacity="0.32" />
      <circle cx="127" cy="123" r="8" fill="#E0874E" opacity="0.32" />
      <path d="M72 108l-5-2M72 112l-5 1M128 108l5-2M128 112l5 1" stroke="#C48C66" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M100 112c-4 8-3 11 3 12" fill="none" stroke="#C98F6A" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M85 131q15 14 30 0q-15 5-30 0z" fill="#FFFDFB" />
      <path d="M85 131q15 15 30 0" fill="none" stroke="#A8571B" strokeWidth="3.4" strokeLinecap="round" />

      {/* ojos */}
      <g className="animate-blink" style={ojo}>
        <ellipse cx="85" cy="108" rx="4.4" ry="5.4" fill="#3A2A2E" />
        <circle cx="86.6" cy="106" r="1.5" fill="#fff" />
      </g>
      <g className="animate-blink" style={ojo}>
        <ellipse cx="115" cy="108" rx="4.4" ry="5.4" fill="#3A2A2E" />
        <circle cx="116.6" cy="106" r="1.5" fill="#fff" />
      </g>

      {/* brazo que saluda */}
      <g
        className={saludando ? "animate-wave-hand" : undefined}
        style={{ transformBox: "view-box", transformOrigin: "150px 190px" }}
      >
        <path d="M150 192q24-18 24-60" fill="none" stroke="#6F8F6A" strokeWidth="24" strokeLinecap="round" />
        <circle cx="174" cy="124" r="13" fill="#EDBD97" />
        <ellipse cx="163" cy="128" rx="4.5" ry="8" fill="#EDBD97" transform="rotate(-30 163 128)" />
        <path d="M168 112v-8M175 110v-9M182 113v-7" stroke="#EDBD97" strokeWidth="6" strokeLinecap="round" />
      </g>
    </svg>
  );
}
