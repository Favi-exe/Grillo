"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchAbuelo } from "@/lib/auth/fetchConAuth";
import { borrarTokenDispositivo } from "@/lib/auth/deviceToken";
import { cerrarSesionFamiliar } from "@/lib/auth/familiarSession";
import ElegirAvatar from "@/components/ElegirAvatar";
import InvitarFamiliar from "@/components/InvitarFamiliar";
import MarcoConfiguracion from "@/components/configuracion/MarcoConfiguracion";
import { CuentaYLegal, TamanoDelTexto } from "@/components/configuracion/OpcionesGenerales";
import { useAvatarElegido } from "@/hooks/useAvatarElegido";
import type { Abuelo } from "@/lib/types";

/** Configuración de quien usa Griyo (el usuario): su cara y voz, el texto y su cuenta. */
export default function ConfiguracionUsuarioPage() {
  const router = useRouter();
  const [abuelo, setAbuelo] = useState<Abuelo | null>(null);
  const [cargado, setCargado] = useState(false);
  const { avatar, elegir } = useAvatarElegido(abuelo?.avatar, "abuelo");

  useEffect(() => {
    fetchAbuelo("/api/abuelos")
      .then(async (res) => {
        if (!res.ok) {
          router.replace("/abuelo");
          return;
        }
        setAbuelo((await res.json()).abuelo);
        setCargado(true);
      })
      .catch(() => router.replace("/abuelo"));
  }, [router]);

  if (!cargado) return null;

  return (
    <MarcoConfiguracion volverA="/abuelo" subtitulo={abuelo?.nombre}>
      <ElegirAvatar
        avatar={avatar}
        onElegir={elegir}
        descripcion="Elige con quién quieres conversar: desliza y escucha cada voz."
      />
      <TamanoDelTexto />
      <div className="opacity-0 animate-fade-rise stagger-2">
        <InvitarFamiliar />
      </div>
      <CuentaYLegal
        etiquetaSalir="No soy yo (cerrar sesión)"
        onSalir={async () => {
          borrarTokenDispositivo();
          await cerrarSesionFamiliar();
          router.push("/login");
        }}
      />
    </MarcoConfiguracion>
  );
}
