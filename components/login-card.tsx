"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { loginAsAdmin, loginWithGoogle } from "@/app/actions";
import { Logo } from "@/components/ui";
import { Modal } from "@/components/modal";

export function LoginCard({ domainLabel, errorMsg }: { domainLabel: string | null; errorMsg: string | null }) {
  const [accepted, setAccepted] = useState(false);
  const [showLegal, setShowLegal] = useState(false);
  const [warn, setWarn] = useState(false);

  return (
    <div className="card p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <Logo size={44} />
        <div>
          <h2 className="font-bold text-navy-900">Acceso Institucional · AltoK - UNSCH</h2>
          <p className="text-xs text-slate-500">
            {domainLabel
              ? `Exclusivo para estudiantes de la UNSCH con correo oficial ${domainLabel}.`
              : "Ingresa con tu cuenta de Google."}
          </p>
        </div>
      </div>

      {errorMsg && (
        <p className="mt-4 rounded-[10px] border border-red-soft bg-red-soft/60 px-3 py-2 text-sm text-red-dark">{errorMsg}</p>
      )}

      <form
        action={loginWithGoogle}
        onSubmit={(e) => {
          if (!accepted) {
            e.preventDefault();
            setWarn(true);
          }
        }}
        className="mt-5 space-y-4"
      >
        <GoogleButton />

        {domainLabel && (
          <p className="flex items-center gap-2 text-xs text-slate-500">
            <span className="text-green">✓</span> Validación estricta: solo dominio {domainLabel}
          </p>
        )}

        <label className="flex cursor-pointer items-start gap-3 rounded-[10px] bg-denim-soft p-3 text-sm text-navy-800">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => {
              setAccepted(e.target.checked);
              setWarn(false);
            }}
            className="mt-0.5 size-4 accent-denim"
          />
          <span>
            Acepto la Política de Privacidad y el tratamiento de mis datos conforme a la Ley N° 29733.{" "}
            <button type="button" onClick={() => setShowLegal(true)} className="font-semibold text-denim underline">
              Ver resumen legal Ley N° 29733
            </button>
          </span>
        </label>
        {warn && <p className="text-xs font-medium text-red-dark">Debes aceptar la Política de Privacidad (Ley N° 29733) para ingresar.</p>}
      </form>

      <AdminLogin />

      <Modal open={showLegal} onClose={() => setShowLegal(false)} title="Ley N° 29733 · Protección de Datos Personales">
        <div className="space-y-3 text-sm text-slate-600">
          <p>
            • <b>Finalidad:</b> Verificar tu pertenencia a la UNSCH (Serie 100), filtrar pendientes de Educación Secundaria y
            personalizar la marca de agua de recursos.
          </p>
          <p>
            • <b>Datos tratados:</b> Correo institucional, nombre (desde tu cuenta de Google), escuela profesional, sección y
            número de operación Yape si solicitas suscripción.
          </p>
          <p>
            • <b>Derechos ARCO:</b> Puedes solicitar actualización o eliminación de tus datos académicos en cualquier momento
            conforme a la Ley N° 29733 (Perú).
          </p>
        </div>
        <button className="btn-primary mt-5 w-full" onClick={() => setShowLegal(false)}>
          Entendido
        </button>
      </Modal>
    </div>
  );
}

function AdminLogin() {
  const [error, action, pending] = useActionState(loginAsAdmin, null);
  return (
    <details className="mt-5 border-t border-line pt-4">
      <summary className="cursor-pointer text-xs font-semibold text-slate-500">Acceso administrador</summary>
      <form action={action} className="mt-3 space-y-3">
        <input name="username" required autoComplete="username" placeholder="Usuario" className="w-full rounded-[10px] border border-line bg-white px-3 py-2 text-sm" />
        <input name="password" type="password" required autoComplete="current-password" placeholder="Contraseña" className="w-full rounded-[10px] border border-line bg-white px-3 py-2 text-sm" />
        {error && <p className="text-xs font-medium text-red-dark">{error}</p>}
        <button type="submit" disabled={pending} className="btn-primary w-full">
          {pending ? "Ingresando…" : "Ingresar como administrador"}
        </button>
      </form>
    </details>
  );
}

function GoogleButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn w-full border border-line bg-white py-3 text-navy-900 shadow-sm hover:bg-surface-alt">
      <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
        <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
        <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
        <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
        <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
      </svg>
      {pending ? "Redirigiendo a Google…" : "Ingresar con Google"}
    </button>
  );
}
