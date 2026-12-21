import type { SVGProps } from "react";

/**
 * Avatar "Cata": estudiante con pelo corto, lentes redondos, audífonos y
 * chaqueta de mezclilla (mismo estilo plano que Abuela y Abuelo). `saludando`
 * mueve el brazo; los ojos parpadean solos. Decorativa: va oculta para
 * lectores de pantalla.
 */
export default function Cata({
  saludando = false,
  ...props
}: { saludando?: boolean } & SVGProps<SVGSVGElement>) {
  const ojo = { transformBox: "fill-box" as const, transformOrigin: "center" };
  return (
    <svg viewBox="0 0 200 230" aria-hidden="true" {...props}>
      {/* pelo corto de atrás */}
      <path d="M54 108c-2-38 18-60 46-60s48 22 46 60v26c0 6-6 8-10 4l-6-8H70l-6 8c-4 4-10 2-10-4z" fill="#4A2F3F" />

      {/* cuerpo: chaqueta de mezclilla con polera clara y tirantes de mochila */}
      <path d="M26 230c0-46 30-66 74-66s74 20 74 66z" fill="#5B7FA6" />
      <path d="M82 166l18 14 18-14-4 36H86z" fill="#FFF8EF" />
      <path d="M72 164l12 12-6 6M128 164l-12 12 6 6" fill="none" stroke="#486A8F" strokeWidth="3" strokeLinecap="round" />
      <path d="M64 174q-8 26-10 56M136 174q8 26 10 56" fill="none" stroke="#33465F" strokeWidth="9" strokeLinecap="round" />

      {/* cuello y cabeza */}
      <rect x="89" y="140" width="22" height="30" rx="10" fill="#E3B48E" />
      <ellipse cx="100" cy="106" rx="39" ry="45" fill="#F3CDA7" />

      {/* flequillo de lado */}
      <path d="M60 102c-2-32 16-52 42-52s40 20 38 52c-6-12-14-20-24-24c-10 8-34 18-56 24z" fill="#4A2F3F" />
      <path d="M74 66q16-10 34-8" fill="none" stroke="#6B4A5C" strokeWidth="3" strokeLinecap="round" />

      {/* lentes redondos */}
      <circle cx="85" cy="109" r="11.5" fill="#FFFFFF" fillOpacity="0.28" stroke="#33465F" strokeWidth="2.6" />
      <circle cx="115" cy="109" r="11.5" fill="#FFFFFF" fillOpacity="0.28" stroke="#33465F" strokeWidth="2.6" />
      <path d="M96.5 108q3.5-3 7 0" fill="none" stroke="#33465F" strokeWidth="2.6" strokeLinecap="round" />

      {/* cejas, mejillas, nariz, sonrisa */}
      <path d="M75 92q10-6 20 0M105 92q10-6 20 0" fill="none" stroke="#4A2F3F" strokeWidth="3" strokeLinecap="round" />
      <circle cx="73" cy="126" r="7.5" fill="#F5976C" opacity="0.4" />
      <circle cx="127" cy="126" r="7.5" fill="#F5976C" opacity="0.4" />
      <path d="M100 116c-3 7-2 9 2 10" fill="none" stroke="#D49A74" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M86 133q14 13 28 0q-14 4-28 0z" fill="#FFFDFB" />
      <path d="M86 133q14 14 28 0" fill="none" stroke="#A8571B" strokeWidth="3.4" strokeLinecap="round" />

      {/* ojos */}
      <g className="animate-blink" style={ojo}>
        <ellipse cx="85" cy="109" rx="4.4" ry="5.4" fill="#3A2A2E" />
        <circle cx="86.6" cy="107" r="1.5" fill="#fff" />
      </g>
      <g className="animate-blink" style={ojo}>
        <ellipse cx="115" cy="109" rx="4.4" ry="5.4" fill="#3A2A2E" />
        <circle cx="116.6" cy="107" r="1.5" fill="#fff" />
      </g>

      {/* audífonos */}
      <path d="M58 100c0-34 18-52 42-52s42 18 42 52" fill="none" stroke="#33465F" strokeWidth="6" strokeLinecap="round" />
      <rect x="49" y="100" width="15" height="28" rx="7" fill="#E4684F" />
      <rect x="136" y="100" width="15" height="28" rx="7" fill="#E4684F" />

      {/* brazo que saluda */}
      <g
        className={saludando ? "animate-wave-hand" : undefined}
        style={{ transformBox: "view-box", transformOrigin: "150px 190px" }}
      >
        <path d="M150 192q24-18 24-60" fill="none" stroke="#5B7FA6" strokeWidth="24" strokeLinecap="round" />
        <circle cx="174" cy="124" r="13" fill="#F3CDA7" />
        <ellipse cx="163" cy="128" rx="4.5" ry="8" fill="#F3CDA7" transform="rotate(-30 163 128)" />
        <path d="M168 112v-8M175 110v-9M182 113v-7" stroke="#F3CDA7" strokeWidth="6" strokeLinecap="round" />
      </g>
    </svg>
  );
}
