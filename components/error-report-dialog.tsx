"use client";

import { useState, useTransition } from "react";
import { submitErrorReport } from "@/app/actions";
import { ERROR_REASONS } from "@/lib/constants";
import { Modal } from "@/components/modal";

export function ErrorReportDialog({ task, onClose }: { task: { id: string; courseName: string } | null; onClose: () => void }) {
  const [reason, setReason] = useState(ERROR_REASONS[0]);
  const [suggestion, setSuggestion] = useState("");
  const [done, setDone] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const close = () => {
    setDone(null);
    setSuggestion("");
    setReason(ERROR_REASONS[0]);
    onClose();
  };

  return (
    <Modal open={!!task} onClose={close} title="Reportar error en ficha">
      {done ? (
        <>
          <p className="rounded-xl bg-green-soft p-4 text-sm text-green-dark">{done}</p>
          <button className="btn-primary mt-4 w-full" onClick={close}>
            Aceptar
          </button>
        </>
      ) : (
        <>
          <p className="mb-1 text-sm font-semibold text-navy-900">{task?.courseName}</p>
          <p className="mb-4 text-xs text-slate-500">Envía una alerta estructurada al administrador (sin chat):</p>
          <div className="space-y-2">
            {ERROR_REASONS.map((r) => (
              <label key={r} className="flex cursor-pointer items-center gap-3 rounded-[10px] border border-line px-3 py-2.5 text-sm has-[:checked]:border-denim has-[:checked]:bg-denim-soft">
                <input type="radio" name="reason" checked={reason === r} onChange={() => setReason(r)} className="accent-denim" />
                {r}
              </label>
            ))}
          </div>
          <label className="label mt-4">Dato correcto sugerido (opcional)</label>
          <input
            className="input"
            placeholder="Ej. Pabellón Educación - Aula 206, 10:00 a.m."
            value={suggestion}
            onChange={(e) => setSuggestion(e.target.value)}
          />
          <div className="mt-5 flex gap-2">
            <button className="btn-outline flex-1" onClick={close}>
              Cancelar
            </button>
            <button
              className="btn flex-1 bg-red text-white hover:bg-red-dark"
              disabled={pending}
              onClick={() => start(async () => setDone(await submitErrorReport(task!.id, reason, suggestion)))}
            >
              {pending ? "Enviando…" : "Enviar alerta"}
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}
