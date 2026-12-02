"use client";

import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import { submitYapePayment } from "@/app/actions";
import { YAPE } from "@/lib/constants";
import { Modal } from "@/components/modal";
import { Icon } from "@/components/ui";

export function YapeDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [code, setCode] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [pending, start] = useTransition();
  const input = useRef<HTMLInputElement>(null);

  const close = () => {
    setCode("");
    setFile(null);
    setError(null);
    setSent(false);
    onClose();
  };

  const submit = () => {
    if (!code.trim()) return setError("Ingresa el número de operación de Yape.");
    if (!/^\d{6,8}$/.test(code.trim())) return setError("El código de operación debe tener entre 6 y 8 dígitos.");
    if (!file) return setError("Adjunta la captura de tu pago Yape.");
    const fd = new FormData();
    fd.set("operationCode", code.trim());
    fd.set("receipt", file);
    start(async () => {
      const res = await submitYapePayment(fd);
      if ("error" in res && res.error) setError(res.error);
      else setSent(true);
    });
  };

  return (
    <Modal open={open} onClose={close} title={<span className="text-yape">PAGO CON YAPE · AltoK - UNSCH</span>}>
      {sent ? (
        <div className="text-center">
          <span className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-green-soft text-green-dark">
            <Icon name="check" />
          </span>
          <p className="font-bold text-navy-900">Comprobante enviado</p>
          <p className="mt-1 text-sm text-slate-600">
            Verificación pendiente (Plazo máximo: 24 horas). Te avisaremos cuando tu suscripción esté activa.
          </p>
          <button className="btn-primary mt-5 w-full" onClick={close}>
            Entendido
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl bg-yape p-4 text-center text-white">
            <p className="text-sm font-semibold">Suscripción Mensual AltoK - UNSCH</p>
            <p className="text-xs text-white/80">
              {YAPE.monto} · Acceso por {YAPE.dias} días
            </p>
            <div className="mx-auto mt-3 w-48 overflow-hidden rounded-xl bg-white p-2">
              <Image src="/yape-qr.jpg" alt={`Código QR Yape de ${YAPE.titular}`} width={400} height={400} className="h-auto w-full" />
            </div>
            <p className="mt-3 text-sm font-bold">{YAPE.titular}</p>
            <p className="text-xs text-yape-teal">Yape oficial · {YAPE.numero}</p>
          </div>

          <div>
            <label className="label">Captura de pago Yape adjunta *</label>
            <input
              ref={input}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                setFile(e.target.files?.[0] ?? null);
                setError(null);
              }}
            />
            <button type="button" onClick={() => input.current?.click()} className="btn-outline w-full justify-between">
              <span className="truncate">{file ? `✓ ${file.name}` : "Subir captura"}</span>
              <span className="text-xs text-denim">{file ? "Cambiar" : <Icon name="upload" className="size-4" />}</span>
            </button>
            <p className="mt-1 text-[11px] text-slate-500">Obligatorio para validar tu abono en máximo 24 horas.</p>
          </div>

          <div>
            <label className="label">Número de Operación Yape (6-8 dígitos) *</label>
            <input
              className="input tracking-widest"
              inputMode="numeric"
              maxLength={8}
              placeholder="Ej. 8492017"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, ""));
                setError(null);
              }}
            />
          </div>

          {error && <p className="text-sm font-medium text-red-dark">{error}</p>}

          <button className="btn-yape w-full py-3" disabled={pending} onClick={submit}>
            {pending ? "Enviando…" : "Enviar comprobante para validación"}
          </button>
        </div>
      )}
    </Modal>
  );
}
