import type { SVGProps } from "react";

/**
 * Avatar "Tomás": hombre joven de pelo crespo y polerón con capucha (mismo
 * estilo plano que Abuela y Abuelo). `saludando` mueve el brazo; los ojos
 * parpadean solos. Decorativa: va oculta para lectores de pantalla.
 */
export default function Tomas({
  saludando = false,
  ...props
}: { saludando?: boolean } & SVGProps<SVGSVGElement>) {
  const ojo = { transformBox: "fill-box" as const, transformOrigin: "center" };
  return (
    <svg viewBox="0 0 200 230" aria-hidden="true" {...props}>
      {/* cuerpo: polerón verde azulado con capucha y cordones */}
      <path d="M26 230c0-46 30-66 74-66s74 20 74 66z" fill="#4F8F84" />
      <path d="M70 172q30 22 60 0q-6-12-30-12t-30 12z" fill="#3F7A70" />
      <path d="M92 178v22M108 178v22" stroke="#FFF8EF" strokeWidth="3" strokeLinecap="round" />
      <circle cx="92" cy="202" r="2.6" fill="#FFF8EF" />
      <circle cx="108" cy="202" r="2.6" fill="#FFF8EF" />

      {/* cuello y cabeza */}
      <rect x="88" y="140" width="24" height="28" rx="10" fill="#E3AF88" />
      <circle cx="60" cy="112" r="8" fill="#EAB993" />
      <circle cx="140" cy="112" r="8" fill="#EAB993" />
      <ellipse cx="100" cy="106" rx="40" ry="46" fill="#F4CBA6" />

      {/* pelo crespo */}
      <g fill="#3B2A22">
        <circle cx="68" cy="80" r="13" />
        <circle cx="80" cy="66" r="14" />
        <circle cx="96" cy="58" r="15" />
        <circle cx="113" cy="60" r="15" />
        <circle cx="127" cy="70" r="14" />
        <circle cx="134" cy="86" r="11" />
        <circle cx="64" cy="94" r="8" />
        <circle cx="136" cy="98" r="7" />
      </g>

      {/* cejas, mejillas, nariz, sonrisa */}
      <path d="M75 94q9-5 18 0M107 94q9-5 18 0" fill="none" stroke="#3B2A22" strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="73" cy="124" r="7" fill="#E0874E" opacity="0.35" />
      <circle cx="127" cy="124" r="7" fill="#E0874E" opacity="0.35" />
      <path d="M100 111c-4 9-3 11 3 12" fill="none" stroke="#D49A74" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M85 131q15 13 30 0q-15 5-30 0z" fill="#FFFDFB" />
      <path d="M85 131q15 14 30 0" fill="none" stroke="#7A3F14" strokeWidth="3.4" strokeLinecap="round" />

      {/* ojos */}
      <g className="animate-blink" style={ojo}>
        <ellipse cx="85" cy="107" rx="4.4" ry="5.4" fill="#2A1E1E" />
        <circle cx="86.6" cy="105" r="1.5" fill="#fff" />
      </g>
      <g className="animate-blink" style={ojo}>
        <ellipse cx="115" cy="107" rx="4.4" ry="5.4" fill="#2A1E1E" />
        <circle cx="116.6" cy="105" r="1.5" fill="#fff" />
      </g>

      {/* brazo que saluda */}
      <g
        className={saludando ? "animate-wave-hand" : undefined}
        style={{ transformBox: "view-box", transformOrigin: "150px 190px" }}
      >
        <path d="M150 192q24-18 24-60" fill="none" stroke="#4F8F84" strokeWidth="24" strokeLinecap="round" />
        <circle cx="174" cy="124" r="13" fill="#F4CBA6" />
        <ellipse cx="163" cy="128" rx="4.5" ry="8" fill="#F4CBA6" transform="rotate(-30 163 128)" />
        <path d="M168 112v-8M175 110v-9M182 113v-7" stroke="#F4CBA6" strokeWidth="6" strokeLinecap="round" />
      </g>
    </svg>
  );
}
