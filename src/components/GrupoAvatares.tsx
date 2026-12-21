import AvatarFigura from "@/components/AvatarFigura";
import type { AvatarId } from "@/lib/avatares";

/** Varias personas saludando juntas, cada una con su ritmo, para bienvenidas sin un solo "tipo" de usuario. */
export default function GrupoAvatares({
  ids,
  className = "",
}: {
  ids: AvatarId[];
  className?: string;
}) {
  return (
    <div className={`flex items-end justify-center ${className}`} aria-hidden="true">
      {ids.map((id, n) => (
        <div
          key={id}
          className={`w-[4.5rem] shrink-0 [&_.animate-wave-hand]:[animation-delay:var(--retraso)] ${n > 0 ? "-ml-2" : ""}`}
          style={{ "--retraso": `-${(n * 0.7).toFixed(1)}s` } as React.CSSProperties}
        >
          <AvatarFigura id={id} saludando className="h-auto w-full" />
        </div>
      ))}
    </div>
  );
}
