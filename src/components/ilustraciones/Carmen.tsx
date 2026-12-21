import type { SVGProps } from "react";

/**
 * Avatar "Carmen": mujer adulta con melena corta y un mechón de canas (mismo
 * estilo plano que Abuela y Abuelo). `saludando` mueve el brazo; los ojos
 * parpadean solos. Decorativa: va oculta para lectores de pantalla.
 */
export default function Carmen({
  saludando = false,
  ...props
}: { saludando?: boolean } & SVGProps<SVGSVGElement>) {
  const ojo = { transformBox: "fill-box" as const, transformOrigin: "center" };
  return (
    <svg viewBox="0 0 200 230" aria-hidden="true" {...props}>
      {/* melena de atrás */}
      <path d="M50 108c0-36 22-60 50-60s50 24 50 60v34c0 9-9 13-15 8l-5-28H70l-5 28c-6 5-15 1-15-8z" fill="#6B4A3E" />

      {/* cuerpo: chaleco terracota y blusa */}
      <path d="M26 230c0-46 30-66 74-66s74 20 74 66z" fill="#D9785F" />
      <path d="M100 164l-20 4 20 26 20-26z" fill="#FFF8EF" />
      <path d="M80 168l20 26-6 36M120 168l-20 26 6 36" fill="none" stroke="#B85E47" strokeWidth="3" strokeLinecap="round" />
      <circle cx="100" cy="186" r="4" fill="#E8B23D" />

      {/* cuello y cabeza */}
      <rect x="88" y="140" width="24" height="30" rx="10" fill="#D9A27C" />
      <ellipse cx="100" cy="106" rx="40" ry="46" fill="#E8B48E" />

      {/* flequillo de lado y mechón de canas */}
      <path d="M58 104c-2-34 18-52 42-52s44 18 42 52c-8-16-18-26-32-30c-16 6-34 14-52 30z" fill="#6B4A3E" />
      <path d="M110 58c10 4 20 12 26 24" fill="none" stroke="#D9D4DE" strokeWidth="5" strokeLinecap="round" />

      {/* aros */}
      <circle cx="61" cy="128" r="4" fill="#E8B23D" />
      <circle cx="139" cy="128" r="4" fill="#E8B23D" />

      {/* cejas, mejillas, nariz, sonrisa */}
      <path d="M76 95q9-5 18 0M106 95q9-5 18 0" fill="none" stroke="#5A3D33" strokeWidth="3" strokeLinecap="round" />
      <circle cx="73" cy="126" r="8" fill="#F5B76C" opacity="0.45" />
      <circle cx="127" cy="126" r="8" fill="#F5B76C" opacity="0.45" />
      <path d="M100 112c-4 9-3 11 2 12" fill="none" stroke="#C98A63" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M85 132q15 13 30 0q-15 5-30 0z" fill="#FFFDFB" />
      <path d="M85 132q15 14 30 0" fill="none" stroke="#A8571B" strokeWidth="3.5" strokeLinecap="round" />

      {/* ojos */}
      <g className="animate-blink" style={ojo}>
        <ellipse cx="85" cy="108" rx="4.5" ry="5.5" fill="#3A2A2E" />
        <circle cx="86.6" cy="106" r="1.5" fill="#fff" />
      </g>
      <g className="animate-blink" style={ojo}>
        <ellipse cx="115" cy="108" rx="4.5" ry="5.5" fill="#3A2A2E" />
        <circle cx="116.6" cy="106" r="1.5" fill="#fff" />
      </g>
      <path d="M78 104l-4-2M122 104l4-2" stroke="#3A2A2E" strokeWidth="2" strokeLinecap="round" />

      {/* brazo que saluda */}
      <g
        className={saludando ? "animate-wave-hand" : undefined}
        style={{ transformBox: "view-box", transformOrigin: "150px 190px" }}
      >
        <path d="M150 192q24-18 24-60" fill="none" stroke="#D9785F" strokeWidth="24" strokeLinecap="round" />
        <circle cx="174" cy="124" r="13" fill="#E8B48E" />
        <ellipse cx="163" cy="128" rx="4.5" ry="8" fill="#E8B48E" transform="rotate(-30 163 128)" />
        <path d="M168 112v-8M175 110v-9M182 113v-7" stroke="#E8B48E" strokeWidth="6" strokeLinecap="round" />
      </g>
    </svg>
  );
}
