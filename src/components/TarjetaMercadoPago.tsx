"use client";

import { useEffect, useRef, useState } from "react";
import { formatoClp } from "@/lib/pagos/planes";
import { LockIcon } from "@/components/icons";

// Formulario de tarjeta con los campos seguros de MercadoPago.js (Secure
// Fields). Número, vencimiento y código son iframes de Mercado Pago: la
// tarjeta nunca pasa por Griyo, solo un token de un uso que va al servidor.
// No se usa CardForm porque su token no traía el código de seguridad y
// MercadoPago rechaza la suscripción ("generated without cvv validation").

interface CampoSeguro {
  mount(contenedorId: string): CampoSeguro;
  unmount(): void;
}

interface MercadoPagoSdk {
  fields: {
    create(tipo: "cardNumber" | "expirationDate" | "securityCode", opciones: Record<string, unknown>): CampoSeguro;
    createCardToken(datos: {
      cardholderName: string;
      identificationType: string;
      identificationNumber: string;
    }): Promise<{ id?: string }>;
  };
  getIdentificationTypes(): Promise<{ id: string; name: string }[]>;
}

declare global {
  interface Window {
    MercadoPago?: new (publicKey: string, opciones?: { locale?: string }) => MercadoPagoSdk;
  }
}

const SDK = "https://sdk.mercadopago.com/js/v2";
let cargaSdk: Promise<void> | null = null;

function cargarSdk(): Promise<void> {
  if (window.MercadoPago) return Promise.resolve();
  cargaSdk ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SDK;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      cargaSdk = null;
      reject(new Error("No pudimos cargar el formulario de Mercado Pago."));
    };
    document.head.appendChild(script);
  });
  return cargaSdk;
}

const NOMBRES_CAMPO: Record<string, string> = {
  cardNumber: "el número de la tarjeta",
  expirationMonth: "el vencimiento",
  expirationYear: "el vencimiento",
  expirationDate: "el vencimiento",
  securityCode: "el código de seguridad",
  cardholderName: "el nombre que aparece en la tarjeta",
  identificationType: "el tipo de documento",
  identificationNumber: "el número de documento",
};

/** Mercado Pago rechaza con una lista de errores por campo: se traduce a qué revisar. */
function mensajeDeErrores(err: unknown): string {
  const lista = Array.isArray(err) ? err : err && typeof err === "object" ? Object.values(err) : [];
  const campos = new Set<string>();
  for (const e of lista) {
    const texto = JSON.stringify(e ?? "");
    for (const [clave, nombre] of Object.entries(NOMBRES_CAMPO)) {
      if (texto.includes(clave)) campos.add(nombre);
    }
  }
  if (campos.size === 0) return "Revisa los datos de la tarjeta: hay alguno incompleto o con error.";
  return `Revisa ${[...campos].join(", ")}.`;
}

const CORREO = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;
const campo =
  "w-full min-h-[52px] rounded-2xl border-2 border-sand-300 bg-white px-4 text-lg text-sand-900 focus:outline-none focus:border-ember-500";
const campoIframe = "h-[52px] w-full rounded-2xl border-2 border-sand-300 bg-white px-4 py-3";
const etiqueta = "block text-base font-semibold text-sand-900 mb-1";
const estiloIframe = { fontSize: "18px", color: "#3b2a20" };

export default function TarjetaMercadoPago({
  monto,
  correoInicial,
  textoBoton,
  aclaracion,
  onToken,
}: {
  monto: number;
  correoInicial: string;
  textoBoton: string;
  aclaracion?: string;
  onToken: (token: string, correo: string) => Promise<void>;
}) {
  const [listo, setListo] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tiposDoc, setTiposDoc] = useState<{ id: string; name: string }[]>([]);
  const [correo, setCorreo] = useState(correoInicial);
  const [titular, setTitular] = useState("");
  const [tipoDoc, setTipoDoc] = useState("");
  const [numeroDoc, setNumeroDoc] = useState("");
  const mpRef = useRef<MercadoPagoSdk | null>(null);
  const vivoRef = useRef(true);

  useEffect(() => {
    const publicKey = process.env.NEXT_PUBLIC_MP_PUBLIC_KEY;
    if (!publicKey) {
      setError("El pago con tarjeta todavía no está habilitado.");
      return;
    }
    vivoRef.current = true;
    const campos: CampoSeguro[] = [];

    cargarSdk()
      .then(async () => {
        if (!vivoRef.current || !window.MercadoPago) return;
        const mp = new window.MercadoPago(publicKey, { locale: "es-CL" });
        campos.push(
          mp.fields.create("cardNumber", { placeholder: "1234 1234 1234 1234", style: estiloIframe }).mount("mp-numero"),
          mp.fields.create("expirationDate", { placeholder: "MM/AA", style: estiloIframe }).mount("mp-vencimiento"),
          mp.fields.create("securityCode", { placeholder: "123", style: estiloIframe }).mount("mp-codigo")
        );
        mpRef.current = mp;
        const tipos = await mp.getIdentificationTypes().catch(() => []);
        if (!vivoRef.current) return;
        setTiposDoc(tipos);
        setTipoDoc((actual) => actual || tipos[0]?.id || "");
        setListo(true);
      })
      .catch((err) => {
        if (vivoRef.current) setError(err instanceof Error ? err.message : "No pudimos cargar el formulario.");
      });

    return () => {
      vivoRef.current = false;
      mpRef.current = null;
      for (const c of campos) {
        try {
          c.unmount();
        } catch {
          // El campo puede no haber terminado de montarse; no hay nada que limpiar.
        }
      }
    };
  }, []);

  async function pagar() {
    const mp = mpRef.current;
    if (!mp || procesando) return;
    setError(null);
    const correoLimpio = correo.trim();
    if (!CORREO.test(correoLimpio)) {
      setError("Escribe un correo válido para los comprobantes.");
      return;
    }
    if (!titular.trim() || !numeroDoc.trim()) {
      setError("Completa el nombre que aparece en la tarjeta y el documento.");
      return;
    }
    setProcesando(true);
    try {
      let token: string | undefined;
      try {
        token = (
          await mp.fields.createCardToken({
            cardholderName: titular.trim(),
            identificationType: tipoDoc,
            identificationNumber: numeroDoc.trim(),
          })
        )?.id;
      } catch (err) {
        throw new Error(mensajeDeErrores(err));
      }
      if (!token) throw new Error("Revisa los datos de la tarjeta: hay alguno incompleto o con error.");
      await onToken(token, correoLimpio);
    } catch (err) {
      if (vivoRef.current) setError(err instanceof Error ? err.message : "No pudimos registrar el pago.");
    } finally {
      if (vivoRef.current) setProcesando(false);
    }
  }

  return (
    <form
      className="mt-5 space-y-4"
      aria-describedby="mp-sello"
      onSubmit={(e) => {
        e.preventDefault();
        void pagar();
      }}
    >
      <div id="mp-sello" className="flex items-start gap-3 rounded-2xl border-2 border-dusk-100 bg-dusk-50 px-4 py-3">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-dusk-700">
          <LockIcon className="h-5 w-5" />
        </span>
        <p className="text-base text-sand-800">
          <strong className="text-sand-900">Pago seguro procesado por Mercado Pago.</strong> Los datos de la tarjeta
          van directo a Mercado Pago: Griyo no los ve ni los guarda.
        </p>
      </div>
      <div>
        <label htmlFor="mp-correo" className={etiqueta}>
          Correo para los comprobantes
        </label>
        <input
          id="mp-correo"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          placeholder="nombre@correo.com"
          className={campo}
        />
      </div>
      <div>
        <span className={etiqueta}>Número de la tarjeta (crédito o débito)</span>
        <div id="mp-numero" className={campoIframe} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <span className={etiqueta}>Vencimiento</span>
          <div id="mp-vencimiento" className={campoIframe} />
        </div>
        <div>
          <span className={etiqueta}>Código de seguridad</span>
          <div id="mp-codigo" className={campoIframe} />
        </div>
      </div>
      <div>
        <label htmlFor="mp-titular" className={etiqueta}>
          Nombre que aparece en la tarjeta
        </label>
        <input
          id="mp-titular"
          type="text"
          autoComplete="cc-name"
          value={titular}
          onChange={(e) => setTitular(e.target.value)}
          placeholder="Como aparece en la tarjeta"
          className={campo}
        />
      </div>
      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4">
        <div>
          <label htmlFor="mp-tipo-doc" className={etiqueta}>
            Documento
          </label>
          <select id="mp-tipo-doc" value={tipoDoc} onChange={(e) => setTipoDoc(e.target.value)} className={campo}>
            {tiposDoc.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="mp-numero-doc" className={etiqueta}>
            Número
          </label>
          <input
            id="mp-numero-doc"
            type="text"
            value={numeroDoc}
            onChange={(e) => setNumeroDoc(e.target.value)}
            placeholder="12345678-9"
            className={campo}
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="text-clay-600">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={!listo || procesando}
        className="min-h-[56px] w-full rounded-2xl bg-ember-700 hover:bg-ember-800 text-white text-lg font-semibold disabled:opacity-60 transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-ember-300"
      >
        {!listo ? "Cargando formulario..." : procesando ? "Procesando..." : textoBoton}
      </button>
      <p className="text-sm text-sand-700">{aclaracion ?? `El primer cobro de ${formatoClp(monto)} se hace hoy.`}</p>
    </form>
  );
}
