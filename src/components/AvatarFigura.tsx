import type { SVGProps } from "react";
import Abuela from "@/components/ilustraciones/Abuela";
import Abuelo from "@/components/ilustraciones/Abuelo";
import Carmen from "@/components/ilustraciones/Carmen";
import Jorge from "@/components/ilustraciones/Jorge";
import Sol from "@/components/ilustraciones/Sol";
import Mateo from "@/components/ilustraciones/Mateo";
import Elena from "@/components/ilustraciones/Elena";
import Cata from "@/components/ilustraciones/Cata";
import Tomas from "@/components/ilustraciones/Tomas";
import GriyoMascota from "@/components/ilustraciones/GriyoMascota";
import type { AvatarId } from "@/lib/avatares";

/** Dibuja la cara de un avatar (todas comparten el mismo estilo y proporción). */
export default function AvatarFigura({
  id,
  saludando = false,
  ...props
}: { id: AvatarId; saludando?: boolean } & SVGProps<SVGSVGElement>) {
  switch (id) {
    case "rosa":
      return <Abuela saludando={saludando} {...props} />;
    case "hernan":
      return <Abuelo saludando={saludando} {...props} />;
    case "carmen":
      return <Carmen saludando={saludando} {...props} />;
    case "jorge":
      return <Jorge saludando={saludando} {...props} />;
    case "mateo":
      return <Mateo saludando={saludando} {...props} />;
    case "elena":
      return <Elena saludando={saludando} {...props} />;
    case "cata":
      return <Cata saludando={saludando} {...props} />;
    case "sol":
      return <Sol saludando={saludando} {...props} />;
    case "tomas":
      return <Tomas saludando={saludando} {...props} />;
    default:
      return <GriyoMascota estado={saludando ? "feliz" : "idle"} {...props} />;
  }
}
