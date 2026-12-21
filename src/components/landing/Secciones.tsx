import Link from "next/link";
import type { ReactNode } from "react";
import { botonPrimario, botonSecundario, Contenedor, Etiqueta } from "./base";
import GriyoMascota from "@/components/ilustraciones/GriyoMascota";
import AvatarFigura from "@/components/AvatarFigura";
import { AVATARES } from "@/lib/avatares";
import {
  AlertIcon,
  BellIcon,
  CaraBuenaIcon,
  ChartIcon,
  CheckIcon,
  CricketMark,
  HeartIcon,
  MailIcon,
  MicIcon,
  PeopleIcon,
  PillIcon,
  PhoneIcon,
} from "@/components/icons";
import { CONTACTO_PRIVACIDAD } from "@/lib/legal";
import {
  LibroPagina,
  LibroPortada,
  MarcoTelefono,
  PantallaConversacion,
  PantallaFamilia,
  PantallaMayor,
} from "./Maquetas";

const REGISTRO = "/registro";
const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_CONTACTO?.replace(/\D/g, "") || "";

const ENLACES = [
  { href: "#como-funciona", texto: "Cómo funciona" },
  { href: "#funciones", texto: "Qué hace" },
  { href: "#legado", texto: "Legado Vivo" },
  { href: "#preguntas", texto: "Preguntas" },
];

export function Navegacion() {
  return (
    <header className="sticky top-0 z-40 border-b border-sand-400/60 bg-sand-100/85 backdrop-blur-md">
      <Contenedor className="flex h-[4.25rem] items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2" aria-label="Griyo, inicio">
          <CricketMark className="h-8 w-8 text-ember-700" aria-hidden="true" />
          <span className="font-heading text-2xl font-semibold text-dusk-800">Griyo</span>
        </Link>
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Secciones">
          {ENLACES.map((e) => (
            <a key={e.href} href={e.href} className="text-base font-semibold text-sand-900 transition hover:text-ember-700">
              {e.texto}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2.5">
          <Link href="/login" className="hidden min-h-[44px] items-center rounded-full px-4 text-base font-semibold text-dusk-800 hover:bg-white/70 sm:inline-flex">
            Ingresar
          </Link>
          <Link href={REGISTRO} className="inline-flex min-h-[44px] items-center rounded-full bg-ember-700 px-5 text-base font-semibold text-white shadow-warm-sm transition hover:bg-ember-800">
            Probar Griyo
          </Link>
          <details className="group relative lg:hidden">
            <summary className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-full bg-white/80 text-dusk-800 shadow-warm-sm [&::-webkit-details-marker]:hidden" aria-label="Abrir el menú">
              <span className="block h-0.5 w-5 bg-current shadow-[0_6px_0_currentColor,0_-6px_0_currentColor]" />
            </summary>
            <div className="absolute right-0 top-14 w-60 rounded-3xl bg-white p-3 shadow-warm-lg ring-1 ring-sand-300">
              {ENLACES.map((e) => (
                <a key={e.href} href={e.href} className="block rounded-2xl px-4 py-3 text-base font-semibold text-sand-900 hover:bg-sand-100">
                  {e.texto}
                </a>
              ))}
              <Link href="/login" className="block rounded-2xl px-4 py-3 text-base font-semibold text-dusk-700 hover:bg-sand-100">
                Ingresar
              </Link>
            </div>
          </details>
        </div>
      </Contenedor>
    </header>
  );
}

function Chip({ children, className = "" }: { children: ReactNode; className: string }) {
  return (
    <div className={`absolute z-20 flex items-center gap-2 rounded-2xl bg-white px-3.5 py-2.5 text-sm font-semibold text-sand-900 shadow-warm-lg ring-1 ring-sand-300 ${className}`}>
      {children}
    </div>
  );
}

export function Heroe() {
  return (
    <section className="relative overflow-hidden bg-dusk-soft">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-dawn/35 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-52 -left-32 h-[28rem] w-[28rem] rounded-full bg-dusk-300/30 blur-3xl" />
      <Contenedor className="relative grid items-center gap-12 pb-20 pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:pb-28 lg:pt-20">
        <div>
          <div className="opacity-0 animate-fade-rise">
            <Etiqueta>Compañía por voz, cada día</Etiqueta>
          </div>
          <h1 className="mt-5 font-heading text-[2.45rem] font-semibold leading-[1.08] text-dusk-900 opacity-0 animate-fade-rise stagger-1 sm:text-5xl lg:text-[3.6rem]">
            Compañía <span className="subrayado-calido">cada día</span> para quien más quieres.{" "}
            <span className="text-ember-700">Tranquilidad para ti.</span>
          </h1>
          <p className="mt-6 max-w-xl text-xl leading-relaxed text-sand-800 opacity-0 animate-fade-rise stagger-2">
            Griyo conversa por voz con tu mamá o tu papá, le recuerda sus remedios y citas, guarda sus historias en un libro y te avisa cuando nota que algo cambia.
          </p>
          <div className="mt-9 flex flex-col gap-3 opacity-0 animate-fade-rise stagger-3 sm:flex-row">
            <Link href={REGISTRO} className={botonPrimario}>
              Quiero probar Griyo
            </Link>
            <a href="#como-funciona" className={botonSecundario}>
              Ver cómo funciona
            </a>
          </div>
          <ul className="mt-8 space-y-2.5 text-base text-sand-900 opacity-0 animate-fade-rise stagger-4">
            {[
              "Funciona desde el navegador: no hay nada que instalar",
              "Te registras solo con tu número de WhatsApp",
              "La familia ve resúmenes, nunca el texto de las charlas",
            ].map((t) => (
              <li key={t} className="flex items-start gap-2.5">
                <CheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-ember-700" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-md opacity-0 animate-fade-rise stagger-2">
          <div aria-hidden="true" className="absolute inset-x-2 inset-y-10 rounded-[3rem] bg-dusk shadow-warm-lg" />
          <div className="relative px-4 pb-6 pt-14">
            <div className="absolute left-4 right-4 top-3 z-0 flex justify-center" aria-hidden="true">
              <GriyoMascota estado="feliz" className="h-24 w-24 drop-shadow-lg" />
            </div>
            <MarcoTelefono className="relative z-10 mt-6">
              <PantallaConversacion />
            </MarcoTelefono>
            <Chip className="bottom-[3.2rem] left-0 animate-float-slow sm:-left-6">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ember-100 text-ember-700">
                <PillIcon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="leading-tight">
                09:00
                <span className="block text-xs font-medium text-sand-800">Pastilla de la presión</span>
              </span>
            </Chip>
            <Chip className="right-0 top-[7.4rem] hidden animate-float sm:-right-6 sm:flex">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-dusk-100 text-dusk-700">
                <BellIcon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="leading-tight">
                Aviso a la familia
                <span className="block text-xs font-medium text-sand-800">Nota algo distinto</span>
              </span>
            </Chip>
          </div>
        </div>
      </Contenedor>
    </section>
  );
}

export function FranjaConfianza() {
  const items = [
    { Icono: MicIcon, t: "Conversa por voz", d: "Se habla y se escucha" },
    { Icono: HeartIcon, t: "Guarda sus historias", d: "Se vuelven un libro" },
    { Icono: BellIcon, t: "Avisa a la familia", d: "Cuando algo cambia" },
    { Icono: PillIcon, t: "Recuerda lo importante", d: "Remedios y citas" },
  ];
  return (
    <section className="border-y border-sand-300 bg-sand-50" aria-label="Lo esencial">
      <Contenedor className="grid grid-cols-2 gap-x-4 gap-y-6 py-8 lg:grid-cols-4">
        {items.map(({ Icono, t, d }) => (
          <div key={t} className="flex items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ember-100 text-ember-700">
              <Icono className="h-6 w-6" aria-hidden="true" />
            </span>
            <p className="leading-tight">
              <span className="block text-base font-bold text-sand-900">{t}</span>
              <span className="text-sm text-sand-800">{d}</span>
            </p>
          </div>
        ))}
      </Contenedor>
    </section>
  );
}

export function Problema() {
  return (
    <section className="relative overflow-hidden bg-dusk-900 text-sand-100">
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-dusk-500/30 blur-3xl" />
      <Contenedor className="relative grid items-center gap-12 py-20 lg:grid-cols-2 lg:py-28">
        <div className="aparecer">
          <Etiqueta oscuro>Lo que pasa entre una llamada y otra</Etiqueta>
          <h2 className="mt-5 font-heading text-4xl font-semibold leading-tight text-white sm:text-[2.75rem]">
            La soledad se siente más fuerte en el silencio de la tarde.
          </h2>
          <p className="mt-6 text-xl leading-relaxed text-dusk-100">
            Llamas cuando puedes, y aun así hay horas largas en que nadie conversa con ella o con él. Griyo está en esos ratos: escucha con paciencia, se interesa por su vida de verdad y, sin que tengas que preguntar, te mantiene al tanto.
          </p>
          <ul className="mt-8 space-y-4">
            {[
              ["Conversa, no solo avisa", "Responde con calidez a lo que cuenta y hace preguntas de seguimiento."],
              ["Se interesa por su historia", "Invita a recordar y guarda lo que cuenta para que no se pierda."],
              ["Te cuida a ti también", "Si algo cambia, te enteras a tiempo, sin vigilar todo el día."],
            ].map(([t, d]) => (
              <li key={t} className="flex gap-3">
                <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold-400 text-dusk-900">
                  <CheckIcon className="h-4 w-4" aria-hidden="true" />
                </span>
                <p className="text-lg leading-snug">
                  <span className="font-bold text-white">{t}.</span> <span className="text-dusk-100">{d}</span>
                </p>
              </li>
            ))}
          </ul>
        </div>
        <div className="aparecer rounded-5xl bg-gradient-to-b from-sand-200 to-sand-300 p-6 shadow-warm-lg">
          <ul className="grid grid-cols-5 gap-x-1 gap-y-3 sm:gap-x-2">
            {AVATARES.map((av, n) => (
              <li key={av.id} className="text-center">
                <div
                  className="flex aspect-[200/230] items-end overflow-hidden [&_.animate-wave-hand]:[animation-delay:var(--retraso)]"
                  style={{ "--retraso": `-${(n * 0.7).toFixed(1)}s` } as React.CSSProperties}
                >
                  <AvatarFigura id={av.id} saludando className="h-auto w-full" />
                </div>
                <p className="-mt-1 font-heading text-sm font-semibold text-dusk-800 sm:text-base">{av.nombre}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-center font-heading text-lg font-semibold text-dusk-800">Con Griyo, siempre hay alguien que escucha.</p>
          <p className="mt-1 text-center text-base text-sand-800">Cada persona elige la cara y la voz que más le gusta para conversar.</p>
        </div>
      </Contenedor>
    </section>
  );
}

export function ComoFunciona() {
  const pasos = [
    {
      n: "1",
      t: "Crea tu cuenta en un minuto",
      d: "Solo con tu número de WhatsApp. El correo es opcional. Cuéntanos el nombre de tu familiar.",
    },
    {
      n: "2",
      t: "Deja listo su celular o tablet",
      d: "Tocas “Vincular este dispositivo” una sola vez. Después no pide contraseña ni inicia sesión: abre y conversa.",
    },
    {
      n: "3",
      t: "Griyo conversa cada día, tú ves cómo está",
      d: "Ella o él toca el botón y habla. Tú ves su ánimo, sus historias y recibes un aviso si algo cambia.",
    },
  ];
  return (
    <section id="como-funciona" className="scroll-mt-20 bg-sand-100 py-20 lg:py-28">
      <Contenedor>
        <div className="aparecer mx-auto max-w-2xl text-center">
          <Etiqueta>Cómo funciona</Etiqueta>
          <h2 className="mt-5 font-heading text-4xl font-semibold leading-tight text-dusk-900 sm:text-[2.75rem]">
            Tres pasos y Griyo ya está en casa
          </h2>
          <p className="mt-4 text-xl text-sand-800">También puede crear su cuenta el propio usuario, y entonces es su propio titular: Griyo lo va guiando con su voz.</p>
        </div>
        <ol className="mt-14 grid gap-6 lg:grid-cols-3">
          {pasos.map((p) => (
            <li key={p.n} className="aparecer relative rounded-4xl bg-white p-8 shadow-warm-sm ring-1 ring-sand-300">
              <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-ember-700 font-heading text-3xl font-semibold text-white shadow-warm-sm">
                {p.n}
              </span>
              <h3 className="font-heading text-2xl font-semibold leading-snug text-dusk-900">{p.t}</h3>
              <p className="mt-3 text-lg leading-relaxed text-sand-800">{p.d}</p>
            </li>
          ))}
        </ol>
        <div className="aparecer mt-12 text-center">
          <Link href={REGISTRO} className={botonPrimario}>
            Empezar ahora
          </Link>
        </div>
      </Contenedor>
    </section>
  );
}

export function Funciones() {
  const lista = [
    { Icono: MicIcon, t: "Conversación por voz", d: "Sin teclados ni menús. Griyo responde con voz cálida y paciente, y se interesa por lo que cuenta." },
    { Icono: PillIcon, t: "Recordatorios amables", d: "Medicamentos, agua, citas médicas y fechas importantes, a la hora justa y sin retos." },
    { Icono: CaraBuenaIcon, t: "Su ánimo, día a día", d: "Puede marcar con una carita cómo se siente, y Griyo también lo nota en la charla." },
    { Icono: BellIcon, t: "Avisos a la familia", d: "Si lleva días con el ánimo más bajo o sin conversar, o si toca el botón de ayuda, se enteran." },
    { Icono: PeopleIcon, t: "Preguntas de la familia", d: "Deja preguntas para que Griyo se las haga, como “¿cómo conociste a mamá?”. Las respuestas se guardan." },
    { Icono: ChartIcon, t: "Informe para la consulta", d: "Descarga un resumen de actividad y ánimo para llevar al control médico, sin el texto de las charlas." },
  ];
  return (
    <section id="funciones" className="scroll-mt-20 bg-sand-200 py-20 lg:py-28">
      <Contenedor>
        <div className="aparecer mx-auto max-w-2xl text-center">
          <Etiqueta>Qué hace Griyo</Etiqueta>
          <h2 className="mt-5 font-heading text-4xl font-semibold leading-tight text-dusk-900 sm:text-[2.75rem]">
            Mucho más que un recordatorio
          </h2>
        </div>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {lista.map(({ Icono, t, d }) => (
            <article key={t} className="aparecer group rounded-4xl bg-white p-7 shadow-warm-sm ring-1 ring-sand-300 transition hover:-translate-y-1 hover:shadow-warm">
              <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-ember-100 to-gold-400/40 text-ember-800">
                <Icono className="h-7 w-7" aria-hidden="true" />
              </span>
              <h3 className="font-heading text-xl font-semibold text-dusk-900">{t}</h3>
              <p className="mt-2 text-lg leading-relaxed text-sand-800">{d}</p>
            </article>
          ))}
        </div>
      </Contenedor>
    </section>
  );
}

export function AsiSeVe() {
  return (
    <section className="overflow-hidden bg-sand-50 py-20 lg:py-28">
      <Contenedor>
        <div className="aparecer mx-auto max-w-2xl text-center">
          <Etiqueta>Así se ve</Etiqueta>
          <h2 className="mt-5 font-heading text-4xl font-semibold leading-tight text-dusk-900 sm:text-[2.75rem]">
            Simple para ella. Claro para ti.
          </h2>
          <p className="mt-4 text-xl text-sand-800">Dos pantallas pensadas para dos personas distintas. Los nombres y textos son de ejemplo.</p>
        </div>
        <div className="mt-14 grid gap-14 lg:grid-cols-2 lg:gap-8">
          <div className="aparecer text-center">
            <MarcoTelefono>
              <PantallaMayor />
            </MarcoTelefono>
            <h3 className="mt-8 font-heading text-2xl font-semibold text-dusk-900">Lo que ve el usuario</h3>
            <p className="mx-auto mt-2 max-w-sm text-lg text-sand-800">Letra grande, pocos botones y un solo gesto: tocar y hablar.</p>
          </div>
          <div className="aparecer text-center">
            <MarcoTelefono>
              <PantallaFamilia />
            </MarcoTelefono>
            <h3 className="mt-8 font-heading text-2xl font-semibold text-dusk-900">Lo que ves tú</h3>
            <p className="mx-auto mt-2 max-w-sm text-lg text-sand-800">Cómo viene, qué historias contó y un aviso si hace falta acompañarlo más de cerca.</p>
          </div>
        </div>
      </Contenedor>
    </section>
  );
}

export function LegadoVivo() {
  return (
    <section id="legado" className="relative scroll-mt-20 overflow-hidden bg-gradient-to-br from-dusk-800 via-dusk-700 to-dusk-900 py-20 text-sand-100 lg:py-28">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-dawn/20 blur-3xl" />
      <Contenedor className="relative grid items-center gap-14 lg:grid-cols-[1fr_1.05fr]">
        <div className="aparecer relative mx-auto flex w-full max-w-md items-end justify-center py-6">
          <LibroPortada className="relative z-10 shrink-0 -rotate-3" />
          <LibroPagina className="relative z-20 -ml-8 mb-[-1.25rem] hidden w-52 shrink-0 rotate-3 sm:block" />
        </div>
        <div className="aparecer">
          <Etiqueta oscuro>Legado Vivo</Etiqueta>
          <h2 className="mt-5 font-heading text-4xl font-semibold leading-tight text-white sm:text-[2.75rem]">
            Sus historias no se pierden. Se vuelven un libro.
          </h2>
          <p className="mt-6 text-xl leading-relaxed text-dusk-100">
            Mientras conversa, Griyo guarda lo que ella o él cuenta: cómo conoció a su pareja, su primer trabajo, el barrio donde creció. Todo se ordena en capítulos para que la familia lo tenga siempre.
          </p>
          <ul className="mt-8 space-y-3.5">
            {[
              "Un libro en PDF, con capítulos por tema y las fechas de cada historia",
              "Se pueden sumar fotos y preguntas de la familia",
              "Griyo no inventa: el libro usa solo lo que tu familiar contó",
              "Las historias se guardan desde el primer día; el libro completo viene con el plan anual",
            ].map((t) => (
              <li key={t} className="flex items-start gap-3 text-lg">
                <HeartIcon className="mt-1 h-5 w-5 shrink-0 text-gold-400" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
          <Link href={REGISTRO} className={`${botonPrimario} mt-10 bg-gold-500 !text-dusk-900 hover:bg-gold-400`}>
            Quiero empezar el libro de mi familiar
          </Link>
        </div>
      </Contenedor>
    </section>
  );
}

export function Privacidad() {
  const puntos = [
    { t: "La familia ve resúmenes, no las charlas", d: "Historias, ánimo y avisos. El texto de lo que se conversa no se muestra." },
    { t: "Cada familia ve solo lo suyo", d: "Los datos están separados por familia y las fotos van a un almacenamiento privado." },
    { t: "Tú decides sobre los datos", d: "Puedes descargar toda la información o pedir que se borre, cuando quieras." },
    { t: "Hablamos claro sobre lo que es", d: "Griyo es una inteligencia artificial que acompaña. No es una persona, ni un servicio médico, ni un servicio de urgencia." },
  ];
  return (
    <section className="bg-sand-100 py-20 lg:py-28">
      <Contenedor className="grid items-start gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="aparecer">
          <Etiqueta>Confianza</Etiqueta>
          <h2 className="mt-5 font-heading text-4xl font-semibold leading-tight text-dusk-900 sm:text-[2.75rem]">
            Cuidamos su intimidad como cuidarías la tuya
          </h2>
          <p className="mt-5 text-xl leading-relaxed text-sand-800">
            Una conversación es algo personal. Por eso decidimos qué se guarda y qué se ve antes de pensar en cualquier otra cosa.
          </p>
          <p className="mt-5 text-base text-sand-800">
            Lee la <Link href="/privacidad" className="font-semibold text-ember-800 underline">política de privacidad</Link> y los{" "}
            <Link href="/terminos" className="font-semibold text-ember-800 underline">términos de uso</Link>.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {puntos.map((p) => (
            <div key={p.t} className="aparecer rounded-4xl bg-white p-6 shadow-warm-sm ring-1 ring-sand-300">
              <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-dusk-100 text-dusk-700">
                <CheckIcon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="font-heading text-lg font-semibold leading-snug text-dusk-900">{p.t}</h3>
              <p className="mt-2 text-base leading-relaxed text-sand-800">{p.d}</p>
            </div>
          ))}
        </div>
      </Contenedor>
    </section>
  );
}

const PREGUNTAS: { p: string; r: string }[] = [
  { p: "¿Tengo que instalar algo?", r: "No. Griyo funciona desde el navegador del celular, la tablet o el computador (mejor en Chrome). Dejas el acceso listo una vez y después solo se abre y se conversa." },
  { p: "¿Mi familiar tiene que saber de tecnología?", r: "No. Se usa tocando un botón grande y hablando. La familia lo deja configurado una sola vez, y no hay contraseñas que recordar en ese dispositivo." },
  { p: "¿Está hablando con una persona?", r: "No: Griyo es una inteligencia artificial pensada para acompañar. Lo decimos con claridad dentro de la aplicación y aquí." },
  { p: "¿Qué ve la familia?", r: "Resúmenes de las historias, el ánimo, la actividad, los recordatorios y los avisos. No ve el texto de las charlas." },
  { p: "¿Griyo reemplaza a un médico o a una emergencia?", r: "No. No da diagnósticos ni reemplaza a un profesional de salud. Sus señales son orientativas. Ante una emergencia hay que llamar al 131 (SAMU). El botón de ayuda avisa a la familia, pero no garantiza que alguien responda." },
  { p: "¿Necesito correo electrónico?", r: "No. Puedes crear tu cuenta solo con tu número de WhatsApp. El correo es opcional." },
  { p: "¿Cuánto cuesta?", r: "Griyo está en etapa piloto. Escríbenos y te contamos cómo sumarte y cuáles son las condiciones." },
];

export function PreguntasFrecuentes() {
  return (
    <section id="preguntas" className="scroll-mt-20 bg-sand-200 py-20 lg:py-28">
      <Contenedor className="max-w-3xl">
        <div className="aparecer text-center">
          <Etiqueta>Preguntas frecuentes</Etiqueta>
          <h2 className="mt-5 font-heading text-4xl font-semibold leading-tight text-dusk-900 sm:text-[2.75rem]">Lo que suelen preguntarnos</h2>
        </div>
        <div className="mt-12 space-y-3">
          {PREGUNTAS.map(({ p, r }) => (
            <details key={p} className="group aparecer rounded-3xl bg-white shadow-warm-sm ring-1 ring-sand-300 open:ring-ember-300">
              <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-lg font-bold text-sand-900 focus:outline-none focus-visible:ring-4 focus-visible:ring-ember-300 [&::-webkit-details-marker]:hidden rounded-3xl">
                {p}
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ember-100 text-xl font-bold text-ember-800 transition group-open:rotate-45" aria-hidden="true">
                  +
                </span>
              </summary>
              <p className="px-6 pb-6 text-lg leading-relaxed text-sand-800">{r}</p>
            </details>
          ))}
        </div>
      </Contenedor>
    </section>
  );
}

export function CierreYContacto() {
  return (
    <section id="contacto" className="relative scroll-mt-20 overflow-hidden bg-[linear-gradient(160deg,#A8571B_0%,#7A4A6B_48%,#362B44_100%)] py-20 text-center lg:py-28">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_0%,rgba(255,253,251,0.28),transparent)]" />
      <Contenedor className="relative max-w-3xl">
        <GriyoMascota estado="feliz" className="mx-auto h-28 w-28 drop-shadow-lg" aria-hidden="true" />
        <h2 className="mt-4 font-heading text-4xl font-semibold leading-tight text-white sm:text-5xl">
          Que hoy mismo tenga con quién conversar
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-xl leading-relaxed text-sand-50">
          Crea tu cuenta en un minuto, o escríbenos y te ayudamos a dejar Griyo listo para tu familiar.
        </p>
        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href={REGISTRO} className={`${botonPrimario} bg-white !text-ember-800 hover:bg-sand-100`}>
            Probar Griyo
          </Link>
          {WHATSAPP ? (
            <a href={`https://wa.me/${WHATSAPP}`} className="inline-flex min-h-[56px] items-center justify-center gap-2 rounded-full border-2 border-white/70 px-8 text-lg font-semibold text-white transition hover:bg-white/15">
              <PhoneIcon className="h-5 w-5" aria-hidden="true" />
              Escríbenos por WhatsApp
            </a>
          ) : (
            <a href={`mailto:${CONTACTO_PRIVACIDAD}`} className="inline-flex min-h-[56px] items-center justify-center gap-2 rounded-full border-2 border-white/70 px-8 text-lg font-semibold text-white transition hover:bg-white/15">
              <MailIcon className="h-5 w-5" aria-hidden="true" />
              {CONTACTO_PRIVACIDAD}
            </a>
          )}
        </div>
      </Contenedor>
    </section>
  );
}

export function PieDePagina({ avisoMeta = false }: { avisoMeta?: boolean }) {
  return (
    <footer className="bg-dusk-900 py-12 text-dusk-100">
      <Contenedor>
        <div className="flex flex-col items-start justify-between gap-8 sm:flex-row">
          <div className="max-w-sm">
            <p className="flex items-center gap-2 font-heading text-2xl font-semibold text-white">
              <CricketMark className="h-7 w-7 text-gold-400" aria-hidden="true" />
              Griyo
            </p>
            <p className="mt-3 text-base leading-relaxed">Tu compañía de cada día. Griyo es un proyecto de la empresa Soy Plus.</p>
          </div>
          <nav className="grid grid-cols-2 gap-x-10 gap-y-2.5 text-base" aria-label="Enlaces del pie">
            {ENLACES.map((e) => (
              <a key={e.href} href={`/${e.href}`} className="hover:text-white">
                {e.texto}
              </a>
            ))}
            <Link href="/login" className="hover:text-white">Ingresar</Link>
            <Link href="/registro" className="hover:text-white">Crear cuenta</Link>
            <Link href="/privacidad" className="hover:text-white">Privacidad</Link>
            <Link href="/terminos" className="hover:text-white">Términos de uso</Link>
          </nav>
        </div>
        <p className="mt-10 flex items-start gap-2 border-t border-white/10 pt-6 text-sm leading-relaxed text-dusk-200">
          <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          Griyo es una inteligencia artificial de compañía. No es un servicio médico ni de urgencia y no entrega diagnósticos. En una emergencia llama al 131 (SAMU).
        </p>
        {/* Meta pide este aviso en las páginas que reciben tráfico de sus anuncios. */}
        {avisoMeta && (
          <p className="mt-4 text-xs leading-relaxed text-dusk-300">
            Este sitio no forma parte de Facebook ni de Meta Platforms, Inc., y no está respaldado por Facebook ni por Meta de ninguna manera. Facebook e Instagram son marcas registradas de Meta Platforms, Inc.
          </p>
        )}
      </Contenedor>
    </footer>
  );
}
