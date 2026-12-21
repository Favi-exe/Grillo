import Link from "next/link";
import { SettingsIcon } from "@/components/icons";

/** Tuerca que lleva a la pantalla de configuración. */
export default function BotonConfiguracion({ href }: { href: string }) {
  return (
    <Link
      href={href}
      aria-label="Configuración"
      title="Configuración"
      className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-sand-800 shadow-warm-sm transition-colors hover:bg-sand-100 focus:outline-none focus-visible:ring-4 focus-visible:ring-ember-300"
    >
      <SettingsIcon className="h-6 w-6" />
    </Link>
  );
}
