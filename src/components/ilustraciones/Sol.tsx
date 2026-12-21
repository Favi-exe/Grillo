import type { SVGProps } from "react";

/**
 * Avatar "Sol": mujer joven con pelo largo y aros (mismo estilo plano que
 * Abuela y Abuelo). `saludando` mueve el brazo; los ojos parpadean solos.
 * Decorativa: va oculta para lectores de pantalla.
 */
export default function Sol({
  saludando = false,
  ...props
}: { saludando?: boolean } & SVGProps<SVGSVGElement>) {
  const ojo = { transformBox: "fill-box" as const, transformOrigin: "center" };
  return (
    <svg viewBox="0 0 200 230" aria-hidden="true" {...props}>
      {/* pelo largo de atrás */}
      <path d="M50 106c0-36 22-58 50-58s50 22 50 58v78c0 9-10 12-15 5l-6-37H71l-6 37c-5 7-15 4-15-5z" fill="#3E2C2A" />

      {/* cuerpo: suéter dorado */}
      <path d="M26 230c0-46 30-66 74-66s74 20 74 66z" fill="#E8B23D" />
      <path d="M80 166q20 16 40 0" fill="none" stroke="#C9952A" strokeWidth="6" strokeLinecap="round" />
      <path d="M52 200l8 4M148 200l-8 4M60 214l8 3M140 214l-8 3" stroke="#C9952A" strokeWidth="3" strokeLinecap="round" />

      {/* cuello y cabeza */}
      <rect x="89" y="140" width="22" height="30" rx="10" fill="#E3B48E" />
      <ellipse cx="100" cy="106" rx="39" ry="45" fill="#F3CDA7" />

      {/* flequillo con partidura al medio */}
      <path d="M60 100c-2-32 16-50 40-50s42 18 40 50c-8-16-20-26-34-28l-6 8-6-8c-14 2-26 12-34 28z" fill="#3E2C2A" />

      {/* aros */}
      <circle cx="62" cy="126" r="6" fill="none" stroke="#C96B22" strokeWidth="2.5" />
      <circle cx="138" cy="126" r="6" fill="none" stroke="#C96B22" strokeWidth="2.5" />

      {/* cejas, mejillas con pecas, nariz, sonrisa */}
      <path d="M77 95q8-5 16 0M107 95q8-5 16 0" fill="none" stroke="#3E2C2A" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="74" cy="124" r="8" fill="#F5976C" opacity="0.4" />
      <circle cx="126" cy="124" r="8" fill="#F5976C" opacity="0.4" />
      <g fill="#C98A63">
        <circle cx="70" cy="119" r="1.2" />
        <circle cx="76" cy="121" r="1.2" />
        <circle cx="72" cy="125" r="1.2" />
        <circle cx="130" cy="119" r="1.2" />
        <circle cx="124" cy="121" r="1.2" />
        <circle cx="128" cy="125" r="1.2" />
      </g>
      <path d="M100 112c-3 8-2 10 2 11" fill="none" stroke="#D49A74" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M85 130q15 14 30 0q-15 5-30 0z" fill="#FFFDFB" />
      <path d="M85 130q15 15 30 0" fill="none" stroke="#A8571B" strokeWidth="3.5" strokeLinecap="round" />

      {/* ojos con pestañas */}
      <g className="animate-blink" style={ojo}>
        <ellipse cx="85" cy="108" rx="4.6" ry="5.8" fill="#3A2A2E" />
        <circle cx="86.7" cy="106" r="1.6" fill="#fff" />
      </g>
      <g className="animate-blink" style={ojo}>
        <ellipse cx="115" cy="108" rx="4.6" ry="5.8" fill="#3A2A2E" />
        <circle cx="116.7" cy="106" r="1.6" fill="#fff" />
      </g>
      <path d="M79 103l-4-3M121 103l4-3" stroke="#3A2A2E" strokeWidth="2" strokeLinecap="round" />

      {/* brazo que saluda */}
      <g
        className={saludando ? "animate-wave-hand" : undefined}
        style={{ transformBox: "view-box", transformOrigin: "150px 190px" }}
      >
        <path d="M150 192q24-18 24-60" fill="none" stroke="#E8B23D" strokeWidth="24" strokeLinecap="round" />
        <circle cx="174" cy="124" r="13" fill="#F3CDA7" />
        <ellipse cx="163" cy="128" rx="4.5" ry="8" fill="#F3CDA7" transform="rotate(-30 163 128)" />
        <path d="M168 112v-8M175 110v-9M182 113v-7" stroke="#F3CDA7" strokeWidth="6" strokeLinecap="round" />
      </g>
    </svg>
  );
}
