"use client";

import { useEffect, useState } from "react";

/** En el celular, una barra fija con el botón de inscribirse mientras el formulario no está a la vista. */
export default function BarraFija({ texto }: { texto: string }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const formularios = [...document.querySelectorAll<HTMLElement>("[data-formulario-inscripcion]")];
    if (formularios.length === 0) return;
    const enPantalla = new Set<Element>();
    const obs = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) (e.isIntersecting ? enPantalla.add(e.target) : enPantalla.delete(e.target));
        setVisible(enPantalla.size === 0 && window.scrollY > 300);
      },
      { threshold: 0.15 }
    );
    formularios.forEach((f) => obs.observe(f));
    const alScroll = () => setVisible(enPantalla.size === 0 && window.scrollY > 300);
    window.addEventListener("scroll", alScroll, { passive: true });
    return () => {
      obs.disconnect();
      window.removeEventListener("scroll", alScroll);
    };
  }, []);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-sand-400 bg-white/95 p-3 backdrop-blur transition-transform duration-300 lg:hidden ${visible ? "translate-y-0" : "translate-y-full"}`}
      aria-hidden={!visible}
    >
      <a
        href="#inscripcion"
        tabIndex={visible ? 0 : -1}
        className="flex min-h-[56px] w-full items-center justify-center rounded-full bg-ember-700 text-lg font-bold text-white shadow-warm"
      >
        {texto}
      </a>
    </div>
  );
}
