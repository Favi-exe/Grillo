import Link from "next/link";
import type { ReactNode } from "react";
import GriyoMascota from "@/components/ilustraciones/GriyoMascota";
import { BellIcon, CalendarIcon, CheckIcon, ClockIcon, CricketMark, HeartIcon, MicIcon, PeopleIcon, XIcon } from "@/components/icons";
import { Contenedor, Etiqueta } from "@/components/landing/base";
import { LibroPortada, MarcoTelefono, PantallaConversacion, PantallaMayor } from "@/components/landing/Maquetas";
import { enlaceGoogleCalendar, fechaDelWebinar, textoDia, textoHora, WEBINAR } from "@/lib/webinar";
import BarraFija from "./BarraFija";
import CuentaRegresiva from "./CuentaRegresiva";
import FormularioInscripcion from "./FormularioInscripcion";
import VideoCecilia from "./VideoCecilia";

function mayuscula(t: string) {
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function datosDeFecha() {
  const inicio = fechaDelWebinar();
  const dia = inicio ? mayuscula(textoDia(inicio)) : null;
  const hora = inicio ? textoHora(inicio) : null;
  return {
    inicio,
    dia,
    diaMin: inicio ? textoDia(inicio) : null,
    hora,
    completa: dia && hora ? `${dia} a las ${hora} h (hora de Chile)` : null,
    completaMin: inicio && hora ? `${textoDia(inicio)} a las ${hora} h (hora de Chile)` : null,
  };
}

function Formulario({ id, oscuro = false }: { id?: string; oscuro?: boolean }) {
  const { completaMin } = datosDeFecha();
  return (
    <FormularioInscripcion
      id={id}
      fechaTexto={completaMin}
      textoAcceso={WEBINAR.textoAcceso}
      enlaceAcceso={WEBINAR.enlaceAcceso}
      enlaceCalendario={enlaceGoogleCalendar()}
      tituloWebinar={WEBINAR.titulo}
      oscuro={oscuro}
    />
  );
}

function Capitulo({ n, titulo, oscuro = false }: { n: string; titulo: string; oscuro?: boolean }) {
  return (
    <p className={`flex items-center gap-3 text-sm font-bold uppercase tracking-[0.18em] ${oscuro ? "text-gold-400" : "text-ember-700"}`}>
      <span className={`h-px w-8 ${oscuro ? "bg-gold-400/60" : "bg-ember-700/50"}`} aria-hidden="true" />
      Capítulo {n} · {titulo}
    </p>
  );
}

export function BarraSuperior() {
  return (
    <header className="border-b border-white/10 bg-[#2B2236]">
      <Contenedor className="flex h-[4.25rem] items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2" aria-label="Griyo, inicio">
          <CricketMark className="h-8 w-8 text-gold-400" aria-hidden="true" />
          <span className="font-heading text-2xl font-semibold text-white">Griyo</span>
        </Link>
        <a
          href="#inscripcion"
          className="inline-flex min-h-[44px] items-center rounded-full bg-ember-700 px-5 text-base font-semibold text-white shadow-warm-sm transition hover:bg-ember-800"
        >
          Reservar mi cupo
        </a>
      </Contenedor>
    </header>
  );
}

export function Heroe() {
  const { completa } = datosDeFecha();
  const { anfitriona } = WEBINAR;
  return (
    <section className="relative overflow-hidden bg-[linear-gradient(150deg,#2B2236_0%,#3A2D48_55%,#5A3A4F_100%)] text-white">
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 top-10 h-[36rem] w-[36rem] rounded-full bg-ember-500/25 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-40 h-[28rem] w-[28rem] rounded-full bg-dusk-400/25 blur-3xl" />
      <Contenedor className="relative grid items-center gap-10 pb-14 pt-10 lg:grid-cols-[1.15fr_0.85fr] lg:pb-0 lg:pt-14">
        <div className="lg:pb-20">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-4 py-1.5 text-sm font-bold uppercase tracking-[0.12em] text-sand-100 opacity-0 animate-fade-rise">
            <span className="h-2 w-2 rounded-full bg-gold-400" aria-hidden="true" />
            Webinar gratuito · {completa ?? "Fecha por confirmar"}
          </p>
          <h1 className="mt-5 font-heading text-[2.2rem] font-semibold leading-[1.08] opacity-0 animate-fade-rise stagger-1 sm:text-5xl lg:text-[3.5rem]">
            En {WEBINAR.duracionMin} minutos aprenderás a acompañar a tu mamá o papá <span className="text-gold-400">cada semana</span>, aunque vivas lejos
          </h1>
          <p className="mt-5 max-w-2xl text-xl font-semibold leading-snug text-ember-300 opacity-0 animate-fade-rise stagger-2 sm:text-2xl">
            Y a guardar su historia en un libro para toda la familia.
          </p>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-dusk-100 opacity-0 animate-fade-rise stagger-2">
            Con {anfitriona.nombre}, asistente social. Aunque no seas bueno con la tecnología.
          </p>
          <div className="mt-8 flex flex-col gap-3 opacity-0 animate-fade-rise stagger-3 sm:flex-row">
            <a href="#inscripcion" className="inline-flex min-h-[58px] items-center justify-center gap-2 rounded-2xl bg-ember-600 px-8 text-lg font-bold text-white shadow-warm-lg transition hover:bg-ember-500">
              Quiero mi cupo gratis <span aria-hidden="true">→</span>
            </a>
            <a href="#programa" className="inline-flex min-h-[58px] items-center justify-center rounded-2xl border-2 border-white/40 px-8 text-lg font-bold text-white transition hover:bg-white/10">
              Ver el programa
            </a>
          </div>
          <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-base font-semibold text-sand-100 opacity-0 animate-fade-rise stagger-4">
            <li className="flex items-center gap-2"><PeopleIcon className="h-5 w-5 text-gold-400" aria-hidden="true" />100% online</li>
            <li className="flex items-center gap-2"><ClockIcon className="h-5 w-5 text-gold-400" aria-hidden="true" />{WEBINAR.duracionMin} minutos</li>
            <li className="flex items-center gap-2"><HeartIcon className="h-5 w-5 text-gold-400" aria-hidden="true" />Sin costo</li>
          </ul>
        </div>

        <div className={`relative mx-auto w-full max-w-[18rem] self-end opacity-0 animate-fade-rise stagger-2 sm:max-w-sm lg:max-w-none ${anfitriona.foto ? "" : "hidden lg:block"}`}>
          <div aria-hidden="true" className="absolute inset-x-6 bottom-0 top-16 rounded-t-[10rem] bg-gradient-to-b from-ember-500/50 to-transparent" />
          {anfitriona.foto ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={anfitriona.foto} alt={anfitriona.nombre} className="relative mx-auto max-h-[34rem] w-auto object-contain object-bottom" />
              <div className="absolute bottom-6 left-1/2 w-max -translate-x-1/2 rounded-2xl bg-white px-5 py-3 text-center text-dusk-900 shadow-warm-lg">
                <p className="font-heading text-lg font-semibold leading-tight">{anfitriona.nombre}</p>
                <p className="text-sm text-sand-800">{anfitriona.cargo}</p>
              </div>
            </>
          ) : (
            <div className="relative pb-14 pt-4">
              <GriyoMascota estado="feliz" className="absolute -top-2 left-1/2 z-20 h-20 w-20 -translate-x-1/2 drop-shadow-lg" aria-hidden="true" />
              <MarcoTelefono className="relative z-10 mt-10">
                <div className="absolute inset-0">
                  <PantallaMayor />
                </div>
                <div className="absolute inset-0 animate-pantalla-alterna">
                  <PantallaConversacion />
                </div>
              </MarcoTelefono>
              <div className="absolute bottom-24 left-0 z-20 flex items-center gap-2.5 rounded-2xl bg-white px-3.5 py-2.5 text-dusk-900 shadow-warm-lg animate-flotar">
                <BellIcon className="h-5 w-5 text-ember-700" aria-hidden="true" />
                <span className="text-sm font-semibold leading-tight">Aviso a la familia<br /><span className="font-normal text-sand-800">Hoy conversaron 20 min</span></span>
              </div>
              <p className="absolute bottom-0 left-1/2 w-max -translate-x-1/2 text-sm font-semibold text-dusk-100">
                Así acompaña Griyo a tu familiar
              </p>
            </div>
          )}
        </div>
      </Contenedor>
    </section>
  );
}

export function PasosInscripcion() {
  const { diaMin, hora } = datosDeFecha();
  return (
    <section className="bg-dusk-soft py-14 lg:py-20">
      <Contenedor className="grid items-start gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <div>
            <Paso n={1} texto="Mira el video" />
            <VideoCecilia
              mp4={WEBINAR.video.mp4}
              youtubeId={WEBINAR.video.youtubeId}
              poster={WEBINAR.video.poster}
              subtitulos={WEBINAR.video.subtitulos}
              titulo="Mensaje de bienvenida de Cecilia"
            />
          </div>
          <ul className="mt-6 grid gap-2.5 text-base text-sand-900 sm:grid-cols-3">
            {[
              { Icono: CalendarIcon, t: diaMin && hora ? mayuscula(diaMin) : "Fecha por confirmar", d: diaMin && hora ? `${hora} h, hora de Chile` : "Te avisamos por correo" },
              { Icono: PeopleIcon, t: "100% online y gratis", d: "Desde tu celular o computador" },
              { Icono: ClockIcon, t: `${WEBINAR.duracionMin} minutos`, d: "Con tiempo para tus preguntas" },
            ].map(({ Icono, t, d }) => (
              <li key={t} className="flex items-start gap-3 rounded-2xl bg-white/70 px-4 py-3 ring-1 ring-sand-300">
                <Icono className="mt-0.5 h-5 w-5 shrink-0 text-ember-700" aria-hidden="true" />
                <span>
                  <span className="block font-bold leading-snug">{t}</span>
                  <span className="block text-sm text-sand-800">{d}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-5 lg:sticky lg:top-6">
          {WEBINAR.fechaISO && (
            <div className="rounded-4xl bg-white/60 p-5 ring-1 ring-sand-300">
              <p className="mb-3 text-sm font-bold uppercase tracking-wide text-dusk-700">
                Empieza el {diaMin} a las {hora} h
              </p>
              <CuentaRegresiva fechaISO={WEBINAR.fechaISO} />
            </div>
          )}
          {WEBINAR.cupos !== null && (
            <p className="rounded-2xl bg-gold-400/25 px-4 py-3 text-base font-bold text-sand-900">
              Cupos limitados: quedan {WEBINAR.cupos}.
            </p>
          )}
          <div>
            <Paso n={2} texto="Reserva tu cupo" />
            <Formulario id="inscripcion" />
          </div>
        </div>
      </Contenedor>
    </section>
  );
}

function Paso({ n, texto }: { n: number; texto: string }) {
  return (
    <p className="mb-3 flex items-center gap-2.5 text-sm font-bold uppercase tracking-[0.16em] text-dusk-800">
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ember-700 text-sm text-white">{n}</span>
      Paso {n} · {texto}
    </p>
  );
}

function BotonReservar({ texto = "Quiero reservar mi cupo", oscuro = false }: { texto?: string; oscuro?: boolean }) {
  return (
    <div className="aparecer mt-10 text-center">
      <a
        href="#inscripcion"
        className={`inline-flex min-h-[56px] items-center justify-center rounded-full px-8 text-lg font-bold shadow-warm transition ${
          oscuro ? "bg-gold-500 text-dusk-900 hover:bg-gold-400" : "bg-ember-700 text-white hover:bg-ember-800"
        }`}
      >
        {texto}
      </a>
    </div>
  );
}

export function DosFormas() {
  return (
    <section className="bg-sand-100 py-20 lg:py-24">
      <Contenedor className="max-w-3xl">
        <div className="aparecer rounded-4xl bg-white p-7 text-center shadow-warm-sm ring-1 ring-sand-300 sm:p-10">
          <h2 className="font-heading text-3xl font-semibold leading-tight text-dusk-900 sm:text-4xl">
            Hay dos formas de pasar esta semana
          </h2>
          <ol className="mx-auto mt-8 max-w-xl space-y-3 text-left">
            <li className="flex items-start gap-4 rounded-2xl bg-sand-100 px-5 py-4">
              <span className="font-heading text-2xl font-semibold text-sand-700">1.</span>
              <span className="text-lg leading-snug text-sand-700 line-through decoration-2">
                Preguntándote cada noche si de verdad está bien.
              </span>
            </li>
            <li className="flex items-start gap-4 rounded-2xl bg-ember-50 px-5 py-4 ring-2 ring-ember-300">
              <span className="font-heading text-2xl font-semibold text-ember-700">2.</span>
              <span className="text-lg font-semibold leading-snug text-dusk-900">
                Sabiendo cómo acompañarla aunque no puedas estar a su lado.
              </span>
            </li>
          </ol>
          <p className="mt-7 font-heading text-xl font-semibold text-ember-700">En el webinar te mostramos la segunda.</p>
        </div>
        <BotonReservar />
      </Contenedor>
    </section>
  );
}

export function AntesYDespues() {
  const antes = [
    "Te enteras de cómo está solo cuando llamas.",
    "Las visitas se van en preguntar si tomó los remedios.",
    "Te preocupas, pero no sabes bien qué mirar.",
    "Sus historias se quedan sin contar.",
  ];
  const despues = [
    "Tienes un plan simple de contacto para la semana.",
    "Conversan de su vida, no solo de remedios.",
    "Sabes qué señales mirar y cuándo pedir ayuda profesional.",
    "Empiezas a guardar su historia para la familia.",
  ];
  return (
    <section className="bg-sand-50 py-20 lg:py-28">
      <Contenedor className="max-w-5xl">
        <div className="aparecer mx-auto max-w-3xl text-center">
          <h2 className="font-heading text-4xl font-semibold leading-tight text-dusk-900 sm:text-[2.75rem]">
            Antes del webinar. <span className="text-ember-700">Después del webinar.</span>
          </h2>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          <article className="aparecer rounded-4xl bg-sand-200 p-7 ring-1 ring-sand-300">
            <h3 className="font-heading text-2xl font-semibold text-sand-800">Antes</h3>
            <ul className="mt-5 space-y-4">
              {antes.map((t) => (
                <li key={t} className="flex items-start gap-3 text-lg leading-snug text-sand-800">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-clay-400/20 text-clay-600">
                    <XIcon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </article>
          <article className="aparecer rounded-4xl bg-white p-7 shadow-warm ring-2 ring-ember-300">
            <h3 className="font-heading text-2xl font-semibold text-ember-700">Después</h3>
            <ul className="mt-5 space-y-4">
              {despues.map((t) => (
                <li key={t} className="flex items-start gap-3 text-lg font-semibold leading-snug text-dusk-900">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ember-700 text-white">
                    <CheckIcon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </article>
        </div>
        <BotonReservar texto="Quiero ese después" />
      </Contenedor>
    </section>
  );
}

function Linea({ children, tono = "claro" }: { children: ReactNode; tono?: "claro" | "suave" | "oro" }) {
  const color = tono === "claro" ? "text-white" : tono === "oro" ? "text-gold-400" : "text-dusk-100";
  return <p className={`aparecer font-heading text-2xl font-medium leading-snug sm:text-3xl ${color}`}>{children}</p>;
}

export function CapituloMundo() {
  return (
    <section className="relative overflow-hidden bg-dusk-900 py-20 lg:py-28">
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-dusk-500/30 blur-3xl" />
      <Contenedor className="relative max-w-3xl">
        <Capitulo n="1" titulo="Tu mundo hoy" oscuro />
        <div className="mt-8 space-y-6">
          <Linea>El teléfono suena. <span className="text-dusk-200">“Hola, ¿cómo has estado?”</span></Linea>
          <Linea tono="suave">“Bien, mijito. Aquí, tranquila.”</Linea>
          <Linea>Cuelgas. Y te queda la duda de si es verdad.</Linea>
          <p className="aparecer pt-2 text-xl leading-relaxed text-dusk-100">
            Trabajas, tienes hijos, estás cansado. No puedes estar ahí todos los días, y eso pesa. Entre una llamada y la siguiente hay muchas horas en que nadie conversa con ella o con él, y tú no te enteras de cómo van pasando.
          </p>
          <Linea tono="oro">Si te suena conocido, este webinar es para ti.</Linea>
        </div>
      </Contenedor>
    </section>
  );
}

export function CapituloLlamada() {
  const pilares = [
    { Icono: MicIcon, t: "Compañía todos los días", d: "Que alguien converse con ella o con él, con paciencia, cada día." },
    { Icono: BellIcon, t: "Señales a tiempo", d: "Enterarte cuando algo cambia, sin vigilar ni preguntar todo el rato." },
    { Icono: HeartIcon, t: "Su historia, guardada", d: "Lo que cuenta hoy se queda para siempre, en un libro para la familia." },
  ];
  return (
    <section className="bg-sand-50 py-20 lg:py-28">
      <Contenedor>
        <div className="aparecer mx-auto max-w-3xl text-center">
          <div className="flex justify-center"><Capitulo n="2" titulo="La llamada" /></div>
          <h2 className="mt-5 font-heading text-4xl font-semibold leading-tight text-dusk-900 sm:text-[2.75rem]">
            ¿Y si hubiera una forma de estar cerca sin estar ahí?
          </h2>
          <p className="mt-5 text-xl leading-relaxed text-sand-800">
            En el webinar vas a ver, paso a paso, cómo lograr tres cosas que hoy parecen imposibles cuando vives lejos o no te da el tiempo.
          </p>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {pilares.map(({ Icono, t, d }) => (
            <article key={t} className="aparecer rounded-4xl bg-white p-7 shadow-warm-sm ring-1 ring-sand-300">
              <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-ember-100 to-gold-400/40 text-ember-800">
                <Icono className="h-7 w-7" aria-hidden="true" />
              </span>
              <h3 className="font-heading text-xl font-semibold text-dusk-900">{t}</h3>
              <p className="mt-2 text-lg leading-relaxed text-sand-800">{d}</p>
            </article>
          ))}
        </div>
        <div className="aparecer mt-10 text-center">
          <a href="#inscripcion" className="inline-flex min-h-[56px] items-center justify-center rounded-full bg-ember-700 px-8 text-lg font-semibold text-white shadow-warm transition hover:bg-ember-800">
            Quiero reservar mi cupo
          </a>
        </div>
      </Contenedor>
    </section>
  );
}

export function CapituloMiedos() {
  const miedos = [
    { duda: "“No soy bueno con la tecnología.”", respuesta: "No hace falta. Se usa con un botón y la voz, y en el webinar lo vemos paso a paso." },
    { duda: "“Una máquina no reemplaza a la familia.”", respuesta: "Tienes razón, y no pretende hacerlo. Acompaña entre una visita y otra, y te acerca a ella o a él." },
    { duda: "“No tengo tiempo.”", respuesta: `Son ${WEBINAR.duracionMin} minutos, sin nada que preparar. Solo conectarte desde tu celular o computador.` },
  ];
  return (
    <section className="bg-sand-200 py-20 lg:py-28">
      <Contenedor>
        <div className="aparecer mx-auto max-w-3xl text-center">
          <div className="flex justify-center"><Capitulo n="3" titulo="Lo que te frena" /></div>
          <h2 className="mt-5 font-heading text-4xl font-semibold leading-tight text-dusk-900 sm:text-[2.75rem]">
            Es normal que dudes. Lo hablamos de frente.
          </h2>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {miedos.map((m) => (
            <article key={m.duda} className="aparecer rounded-4xl bg-white p-7 shadow-warm-sm ring-1 ring-sand-300">
              <p className="font-heading text-xl font-semibold italic leading-snug text-dusk-700">{m.duda}</p>
              <span className="my-4 block h-px w-12 bg-ember-300" aria-hidden="true" />
              <p className="text-lg leading-relaxed text-sand-900">{m.respuesta}</p>
            </article>
          ))}
        </div>
      </Contenedor>
    </section>
  );
}

export function CapituloGuia() {
  const { anfitriona } = WEBINAR;
  return (
    <section className="bg-gradient-to-br from-dusk-800 via-dusk-700 to-dusk-900 py-20 text-sand-100 lg:py-28">
      <Contenedor className="grid items-center gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="aparecer mx-auto w-full max-w-xs">
          <div className="relative aspect-square overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-dawn to-dusk-400 shadow-warm-lg ring-4 ring-white/20">
            {anfitriona.foto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={anfitriona.foto} alt={`${anfitriona.nombre}`} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center font-heading text-8xl font-semibold text-white/90" aria-hidden="true">
                {anfitriona.nombre.charAt(0)}
              </div>
            )}
          </div>
        </div>
        <div className="aparecer">
          <Capitulo n="4" titulo="Tu guía" oscuro />
          <h2 className="mt-5 font-heading text-4xl font-semibold leading-tight text-white sm:text-[2.75rem]">{anfitriona.nombre}</h2>
          <p className="mt-2 text-lg font-bold text-gold-400">{anfitriona.cargo}</p>
          <p className="mt-6 text-xl leading-relaxed text-dusk-100">{anfitriona.bio}</p>
          <a href="#inscripcion" className="mt-8 inline-flex min-h-[56px] items-center justify-center rounded-full bg-gold-500 px-8 text-lg font-bold text-dusk-900 shadow-warm transition hover:bg-gold-400">
            Quiero estar en el webinar
          </a>
        </div>
      </Contenedor>
    </section>
  );
}

export function CapituloCamino() {
  return (
    <section id="programa" className="scroll-mt-20 bg-sand-100 py-20 lg:py-28">
      <Contenedor className="max-w-4xl">
        <div className="aparecer text-center">
          <div className="flex justify-center"><Capitulo n="5" titulo="El camino" /></div>
          <h2 className="mt-5 font-heading text-4xl font-semibold leading-tight text-dusk-900 sm:text-[2.75rem]">
            Lo que vamos a recorrer juntos
          </h2>
        </div>
        <ol className="mt-12 space-y-4">
          {WEBINAR.agenda.map((a, i) => (
            <li key={a.titulo} className="aparecer flex gap-5 rounded-4xl bg-white p-6 shadow-warm-sm ring-1 ring-sand-300 sm:p-7">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ember-700 font-heading text-2xl font-semibold text-white">
                {i + 1}
              </span>
              <div>
                <h3 className="font-heading text-xl font-semibold leading-snug text-dusk-900">{a.titulo}</h3>
                <p className="mt-1.5 text-lg leading-relaxed text-sand-800">{a.detalle}</p>
              </div>
            </li>
          ))}
        </ol>
        <BotonReservar texto="Quiero estar en el webinar" />
      </Contenedor>
    </section>
  );
}

export function CapituloRegreso() {
  const logros = [
    "Un plan simple para acompañar a tu familiar cada semana, sin que sea una carga",
    "Las señales de aviso que conviene mirar, y qué hacer cuando las notas",
    "Una forma de guardar su historia antes de que se pierda",
    "Respuestas a tus dudas concretas",
  ];
  return (
    <section className="overflow-hidden bg-sand-200 py-20 lg:py-28">
      <Contenedor className="grid items-center gap-14 lg:grid-cols-2">
        <div className="aparecer">
          <Capitulo n="6" titulo="Lo que te llevas" />
          <h2 className="mt-5 font-heading text-4xl font-semibold leading-tight text-dusk-900 sm:text-[2.75rem]">
            Vuelves a tu día a día con algo nuevo
          </h2>
          <ul className="mt-7 space-y-4">
            {logros.map((t) => (
              <li key={t} className="flex items-start gap-3 text-xl leading-snug text-sand-900">
                <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ember-700 text-white">
                  <CheckIcon className="h-4 w-4" aria-hidden="true" />
                </span>
                {t}
              </li>
            ))}
          </ul>
          {WEBINAR.bono && (
            <div className="mt-8 rounded-3xl bg-gold-400/30 p-5 ring-1 ring-gold-500/50">
              <p className="text-sm font-bold uppercase tracking-wide text-ember-800">Para quienes se inscriben</p>
              <p className="mt-1 text-lg font-semibold text-sand-900">{WEBINAR.bono}</p>
            </div>
          )}
        </div>
        <div className="aparecer text-center">
          <LibroPortada className="-rotate-2" />
          <p className="mt-6 font-heading text-lg font-semibold text-dusk-800">Ejemplo del libro de historias que verás en el webinar.</p>
        </div>
      </Contenedor>
    </section>
  );
}

export function CierreInscripcion() {
  const { diaMin, hora } = datosDeFecha();
  return (
    <section className="relative overflow-hidden bg-[linear-gradient(160deg,#A8571B_0%,#7A4A6B_48%,#362B44_100%)] py-20 lg:py-28">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_0%,rgba(255,253,251,0.25),transparent)]" />
      <Contenedor className="relative grid items-center gap-12 lg:grid-cols-[1fr_0.9fr]">
        <div className="aparecer text-center lg:text-left">
          <GriyoMascota estado="feliz" className="mx-auto h-24 w-24 drop-shadow-lg lg:mx-0" aria-hidden="true" />
          <h2 className="mt-4 font-heading text-4xl font-semibold leading-tight text-white sm:text-5xl">
            Tu próximo capítulo {diaMin && hora ? <>empieza el {diaMin}</> : <>está por empezar</>}
          </h2>
          <p className="mt-5 text-xl leading-relaxed text-sand-50">
            No necesitas saber nada de tecnología ni preparar nada. Solo reservar tu cupo y conectarte.
          </p>
          {WEBINAR.fechaISO && (
            <div className="mt-7 flex justify-center lg:justify-start">
              <CuentaRegresiva fechaISO={WEBINAR.fechaISO} oscuro />
            </div>
          )}
        </div>
        <div className="aparecer">
          <Formulario oscuro />
        </div>
      </Contenedor>
    </section>
  );
}

export function PreguntasWebinar() {
  const preguntas: { p: string; r: string }[] = [
    { p: "¿Tiene algún costo?", r: "No. El webinar es gratuito y no pedimos tarjeta." },
    { p: "¿Cómo entro?", r: WEBINAR.textoAcceso },
    { p: "¿Necesito instalar algo?", r: "Solo necesitas un celular o computador con internet. Te explicamos cómo conectarte." },
    {
      p: "¿Y si no puedo conectarme ese día?",
      r: WEBINAR.enviaremosGrabacion
        ? "Si te inscribes, te enviamos la grabación para que la veas cuando puedas."
        : "Inscríbete igual: te avisaremos de los próximos webinars.",
    },
    { p: "¿Griyo es un servicio médico?", r: "No. Griyo es una inteligencia artificial de compañía. No da diagnósticos ni reemplaza a un profesional de salud. En una emergencia, llama al 131 (SAMU)." },
    { p: "¿Qué hacen con mis datos?", r: "Usamos tu nombre, tu correo y tu WhatsApp solo para enviarte los datos del webinar y novedades de Griyo. Puedes pedir que los borremos escribiendo a contacto@griyo.cl." },
  ];
  return (
    <section className="bg-sand-50 py-20 lg:py-24">
      <Contenedor className="max-w-3xl">
        <div className="aparecer text-center">
          <h2 className="font-heading text-3xl font-semibold leading-tight text-dusk-900 sm:text-4xl">Antes de inscribirte</h2>
        </div>
        <div className="mt-10 space-y-3">
          {preguntas.map(({ p, r }) => (
            <details key={p} className="group aparecer rounded-3xl bg-white shadow-warm-sm ring-1 ring-sand-300 open:ring-ember-300">
              <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-4 rounded-3xl px-6 py-4 text-lg font-bold text-sand-900 focus:outline-none focus-visible:ring-4 focus-visible:ring-ember-300 [&::-webkit-details-marker]:hidden">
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

export { BarraFija };
