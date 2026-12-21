import type { SVGProps } from "react";

/**
 * Avatar "Jorge": hombre adulto con pelo y barba oscuros (mismo estilo
 * plano que Abuela y Abuelo). `saludando` mueve el brazo; los ojos parpadean
 * solos. Decorativa: va oculta para lectores de pantalla.
 */
export default function Jorge({
  saludando = false,
  ...props
}: { saludando?: boolean } & SVGProps<SVGSVGElement>) {
  const ojo = { transformBox: "fill-box" as const, transformOrigin: "center" };
  return (
    <svg viewBox="0 0 200 230" aria-hidden="true" {...props}>
      {/* cuerpo: suéter morado con cuello de camisa */}
      <path d="M26 230c0-46 30-66 74-66s74 20 74 66z" fill="#5E4E7B" />
      <path d="M78 168q22 18 44 0" fill="none" stroke="#4A3B5C" strokeWidth="6" strokeLinecap="round" />
      <path d="M82 166l18 12-12 10zM118 166l-18 12 12 10z" fill="#FFF8EF" stroke="#F3E4D2" strokeWidth="1" />
      <path d="M48 218h104" stroke="#4A3B5C" strokeWidth="3" strokeLinecap="round" opacity="0.5" />

      {/* cuello y cabeza */}
      <rect x="88" y="140" width="24" height="30" rx="10" fill="#E2AE85" />
      <circle cx="59" cy="112" r="8" fill="#E9B98F" />
      <circle cx="141" cy="112" r="8" fill="#E9B98F" />
      <ellipse cx="100" cy="106" rx="41" ry="47" fill="#F2C7A2" />

      {/* pelo corto oscuro */}
      <path d="M59 100c-3-32 15-50 41-50s44 18 41 50c-4-10-8-16-14-20c-10 4-38 6-54 0c-6 4-10 10-14 20z" fill="#4A3228" />
      <path d="M78 62c8-4 18-5 28-4M112 60c8 1 14 4 18 8" fill="none" stroke="#6B4A3E" strokeWidth="3" strokeLinecap="round" />
      <path d="M60 98v14M140 98v14" stroke="#4A3228" strokeWidth="5" strokeLinecap="round" />

      {/* barba corta y bigote */}
      <path d="M61 114c2 26 18 40 39 40s37-14 39-40c-5 10-9 13-13 13c-6-7-16-10-26-10s-20 3-26 10c-4 0-8-3-13-13z" fill="#4A3228" />
      <path d="M100 125q-7-5-15-2q-2 6 6 6q6 0 9-4zM100 125q7-5 15-2q2 6-6 6q-6 0-9-4z" fill="#3B271F" />
      <path d="M87 134q13 10 26 0q-13 4-26 0z" fill="#FFFDFB" />
      <path d="M87 134q13 11 26 0" fill="none" stroke="#7A3F14" strokeWidth="3.2" strokeLinecap="round" />

      {/* cejas, mejillas, nariz */}
      <path d="M73 94q10-6 20 0M107 94q10-6 20 0" fill="none" stroke="#3B271F" strokeWidth="4" strokeLinecap="round" />
      <circle cx="72" cy="118" r="7" fill="#E0874E" opacity="0.3" />
      <circle cx="128" cy="118" r="7" fill="#E0874E" opacity="0.3" />
      <path d="M100 110c-5 9-4 12 3 12" fill="none" stroke="#D49A74" strokeWidth="2.6" strokeLinecap="round" />

      {/* ojos */}
      <g className="animate-blink" style={ojo}>
        <ellipse cx="85" cy="107" rx="4.2" ry="5.2" fill="#3A2A2E" />
        <circle cx="86.5" cy="105" r="1.4" fill="#fff" />
      </g>
      <g className="animate-blink" style={ojo}>
        <ellipse cx="115" cy="107" rx="4.2" ry="5.2" fill="#3A2A2E" />
        <circle cx="116.5" cy="105" r="1.4" fill="#fff" />
      </g>

      {/* brazo que saluda */}
      <g
        className={saludando ? "animate-wave-hand" : undefined}
        style={{ transformBox: "view-box", transformOrigin: "150px 190px" }}
      >
        <path d="M150 192q24-18 24-60" fill="none" stroke="#5E4E7B" strokeWidth="24" strokeLinecap="round" />
        <circle cx="174" cy="124" r="13" fill="#F2C7A2" />
        <ellipse cx="163" cy="128" rx="4.5" ry="8" fill="#F2C7A2" transform="rotate(-30 163 128)" />
        <path d="M168 112v-8M175 110v-9M182 113v-7" stroke="#F2C7A2" strokeWidth="6" strokeLinecap="round" />
      </g>
    </svg>
  );
}
