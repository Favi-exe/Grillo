export type Medio = "correo" | "whatsapp";

/** Elegir si la cuenta se crea con correo o con WhatsApp. */
export default function SelectorMedio({ medio, onChange }: { medio: Medio; onChange: (m: Medio) => void }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex gap-2 bg-sand-100 rounded-full p-1">
        {(["correo", "whatsapp"] as const).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={medio === m}
            onClick={() => onChange(m)}
            className={`flex-1 min-h-[44px] rounded-full font-semibold transition-colors ${
              medio === m ? "bg-ember-600 text-white" : "text-sand-700"
            }`}
          >
            {m === "correo" ? "Con correo" : "Con WhatsApp"}
          </button>
        ))}
      </div>
      {medio === "whatsapp" && (
        <span className="text-sm text-sand-600 text-center">
          Entras con tu número. Los mensajes por WhatsApp todavía no están activos.
        </span>
      )}
    </div>
  );
}
