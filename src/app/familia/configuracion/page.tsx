"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { cerrarSesionFamiliar, haySesionActiva } from "@/lib/auth/familiarSession";
import { fetchFamiliar } from "@/lib/auth/fetchConAuth";
import ElegirAvatar from "@/components/ElegirAvatar";
import PreferenciaCharla from "@/components/PreferenciaCharla";
import ControlDatos from "@/components/ControlDatos";
import MarcoConfiguracion from "@/components/configuracion/MarcoConfiguracion";
import { CuentaYLegal, TamanoDelTexto } from "@/components/configuracion/OpcionesGenerales";
import { useAvatarElegido } from "@/hooks/useAvatarElegido";
import type { Abuelo, Usuario } from "@/lib/types";

/** Configuración del titular: cara y voz del usuario, hora de la charla, datos y cuenta. */
export default function ConfiguracionTitularPage() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [abuelo, setAbuelo] = useState<Abuelo | null>(null);
  const [cargado, setCargado] = useState(false);
  const { avatar, elegir } = useAvatarElegido(abuelo?.avatar, "familiar");

  useEffect(() => {
    (async () => {
      if (!(await haySesionActiva())) return router.replace("/login");
      const res = await fetchFamiliar("/api/perfil");
      if (!res.ok) return router.replace("/login");
      const data = await res.json();
      if (!data.usuario || !data.abuelo) return router.replace("/familia");
      setUsuario(data.usuario);
      setAbuelo(data.abuelo);
      setCargado(true);
    })().catch(() => router.replace("/login"));
  }, [router]);

  if (!cargado) return null;
  const nombre = abuelo?.nombre ?? "";

  return (
    <MarcoConfiguracion volverA="/familia" subtitulo={`Titular: ${usuario?.nombre} · Usuario: ${nombre}`}>
      <ElegirAvatar
        avatar={avatar}
        onElegir={elegir}
        descripcion={`Elijan con quién quiere conversar ${nombre}: desliza y escucha cada voz. También puede cambiarlo desde su pantalla.`}
      />
      <div className="opacity-0 animate-fade-rise stagger-1">
        <PreferenciaCharla nombrePersona={nombre} />
      </div>
      <TamanoDelTexto />
      <div className="opacity-0 animate-fade-rise stagger-2">
        <ControlDatos nombrePersona={nombre} />
      </div>
      <CuentaYLegal
        etiquetaSalir="Cerrar sesión"
        onSalir={async () => {
          await cerrarSesionFamiliar();
          router.push("/login");
        }}
      />
    </MarcoConfiguracion>
  );
}
