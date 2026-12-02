"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { loginAsAdmin, loginWithGoogle } from "@/app/actions";
import { Icon, Logo } from "@/components/ui";
import { Modal } from "@/components/modal";

type Mode = "student" | "admin";

export function LoginCard({ domainLabel, errorMsg }: { domainLabel: string | null; errorMsg: string | null }) {
  const [mode, setMode] = useState<Mode>("student");

  return (
    <div className="card animate-fade-up p-5 shadow-xl shadow-navy-900/5 sm:p-6">
      <div className="flex items-center gap-3">
        <div className="transition-transform duration-300 hover:rotate-6 hover:scale-110">
          <Logo size={44} />
        </div>
        <div>
          <h2 className="font-bold text-navy-900">Bienvenido a AltoK</h2>
          <p className="text-xs text-slate-500">
            {mode === "admin" ? "Ingresa con tu usuario de administración." : "Elige cómo quieres ingresar."}
          </p>
        </div>
      </div>

      <ModeSwitch mode={mode} onChange={setMode} />

      {errorMsg && mode === "student" && (
        <p className="mt-4 flex animate-fade-up items-start gap-2 rounded-[10px] border border-red-soft bg-red-soft/60 px-3 py-2 text-sm text-red-dark">
          <Icon name="alert" className="mt-0.5 size-4 shrink-0" /> {errorMsg}
        </p>
      )}

      {/* key re-monta el panel para reproducir la animación de entrada al cambiar de modo */}
      <div key={mode} className="animate-fade-up">
        {mode === "student" ? <StudentPanel domainLabel={domainLabel} /> : <AdminPanel />}
      </div>
    </div>
  );
}

// ───────── Selector Estudiante / Administrador ─────────

function ModeSwitch({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) {
  const options: { id: Mode; label: string; icon: "graduation" | "shield" }[] = [
    { id: "student", label: "Estudiante", icon: "graduation" },
    { id: "admin", label: "Administrador", icon: "shield" },
  ];
  return (
    <div role="tablist" aria-label="Tipo de acceso" className="relative mt-5 grid grid-cols-2 rounded-xl bg-surface-alt p-1">
      <span
        aria-hidden
        className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-[10px] bg-card shadow-sm transition-transform duration-300 ease-out"
        style={{ transform: mode === "admin" ? "translateX(100%)" : "translateX(0)" }}
      />
      {options.map((o) => (
        <button
          key={o.id}
          role="tab"
          aria-selected={mode === o.id}
          type="button"
          onClick={() => onChange(o.id)}
          className={`relative z-10 flex items-center justify-center gap-2 rounded-[10px] py-2 text-sm font-semibold transition-colors ${
            mode === o.id ? "text-denim-dark" : "text-slate-500 hover:text-navy-800"
          }`}
        >
          <Icon name={o.icon} className="size-4" /> {o.label}
        </button>
      ))}
    </div>
  );
}

// ───────── Estudiante (Google) ─────────

function StudentPanel({ domainLabel }: { domainLabel: string | null }) {
  const [accepted, setAccepted] = useState(false);
  const [showLegal, setShowLegal] = useState(false);
  const [warnKey, setWarnKey] = useState(0);

  return (
    <form
      action={loginWithGoogle}
      onSubmit={(e) => {
        if (!accepted) {
          e.preventDefault();
          setWarnKey((k) => k + 1);
        }
      }}
      className="mt-5 space-y-4"
    >
      <label
        key={warnKey}
        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition-colors ${
          warnKey > 0 && !accepted ? "animate-shake border-red bg-red-soft/50" : accepted ? "border-denim bg-denim-soft" : "border-line bg-bg hover:border-denim"
        }`}
      >
        <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} className="peer sr-only" />
        <span
          className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border-2 transition-all peer-focus-visible:ring-2 peer-focus-visible:ring-denim ${
            accepted ? "border-denim bg-denim text-white" : "border-slate-400 bg-card"
          }`}
        >
          {accepted && <Icon name="check" className="size-3.5 animate-pop" />}
        </span>
        <span className="text-navy-800">
          Acepto la Política de Privacidad y el tratamiento de mis datos conforme a la Ley N° 29733.{" "}
          <button type="button" onClick={(e) => { e.preventDefault(); setShowLegal(true); }} className="font-semibold text-denim underline underline-offset-2">
            Ver resumen legal
          </button>
        </span>
      </label>
      {warnKey > 0 && !accepted && (
        <p className="animate-fade-up text-xs font-medium text-red-dark">Marca la casilla para continuar.</p>
      )}

      <GoogleButton ready={accepted} />

      {domainLabel && (
        <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
          <Icon name="lock" className="size-3.5" /> Solo correos oficiales {domainLabel}
        </p>
      )}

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
        <button
          type="button"
          className="btn-primary mt-5 w-full"
          onClick={() => {
            setAccepted(true);
            setShowLegal(false);
          }}
        >
          Entendido, acepto
        </button>
      </Modal>
    </form>
  );
}

function GoogleButton({ ready }: { ready: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`btn group w-full border py-3 shadow-sm transition-all duration-300 active:scale-[0.98] ${
        ready
          ? "border-denim bg-card text-navy-900 hover:-translate-y-0.5 hover:shadow-md"
          : "border-line bg-card text-slate-400"
      }`}
    >
      {pending ? (
        <Spinner />
      ) : (
        <svg viewBox="0 0 48 48" className={`size-5 transition-transform duration-300 group-hover:rotate-[360deg] ${ready ? "" : "grayscale"}`} aria-hidden>
          <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
          <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
          <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
          <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
        </svg>
      )}
      {pending ? "Redirigiendo a Google…" : "Ingresar con Google"}
    </button>
  );
}

// ───────── Administrador (usuario / contraseña) ─────────

function AdminPanel() {
  const [state, action] = useActionState(loginAsAdmin, null);
  const [showPass, setShowPass] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const userRef = useRef<HTMLInputElement>(null);
  const passRef = useRef<HTMLInputElement>(null);

  useEffect(() => userRef.current?.focus(), []);
  // Tras un error: selecciona la contraseña para reescribirla rápido.
  useEffect(() => {
    if (state?.error) passRef.current?.select();
  }, [state]);

  const onKey = (e: React.KeyboardEvent) => setCapsLock(e.getModifierState?.("CapsLock") ?? false);

  return (
    <form action={action} className="mt-5 space-y-4">
      <div key={state?.at ?? 0} className={`space-y-3 ${state?.error ? "animate-shake" : ""}`}>
        <FloatingInput ref={userRef} name="username" label="Usuario" icon="user" autoComplete="username" error={!!state?.error} />
        <FloatingInput
          ref={passRef}
          name="password"
          label="Contraseña"
          icon="key"
          type={showPass ? "text" : "password"}
          autoComplete="current-password"
          error={!!state?.error}
          onKeyUp={onKey}
          onKeyDown={onKey}
          trailing={
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              aria-label={showPass ? "Ocultar contraseña" : "Mostrar contraseña"}
              className="rounded-full p-1.5 text-slate-500 transition hover:bg-surface-alt hover:text-navy-800"
            >
              <Icon name={showPass ? "eyeOff" : "eye"} className="size-4" />
            </button>
          }
        />
      </div>

      {capsLock && (
        <p className="flex animate-fade-up items-center gap-1.5 text-xs font-medium text-amber-dark">
          <Icon name="alert" className="size-3.5" /> Bloq Mayús está activado
        </p>
      )}
      {state?.error && (
        <p className="flex animate-fade-up items-center gap-1.5 text-xs font-medium text-red-dark">
          <Icon name="alert" className="size-3.5" /> {state.error}
        </p>
      )}

      <AdminSubmit />
    </form>
  );
}

function AdminSubmit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary group w-full py-3 transition-all hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98]">
      {pending ? <Spinner light /> : <Icon name="shield" className="size-4" />}
      {pending ? "Verificando…" : "Ingresar al panel"}
      {!pending && <Icon name="chevR" className="size-4 transition-transform group-hover:translate-x-1" />}
    </button>
  );
}

function FloatingInput({
  label,
  icon,
  error,
  trailing,
  ref,
  ...rest
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  icon: "user" | "key";
  error?: boolean;
  trailing?: React.ReactNode;
  ref?: React.Ref<HTMLInputElement>;
}) {
  return (
    <div
      className={`group relative flex items-center rounded-xl border bg-card transition focus-within:ring-4 ${
        error ? "border-red focus-within:ring-red-soft" : "border-line focus-within:border-denim focus-within:ring-denim-soft"
      }`}
    >
      <Icon name={icon} className="ml-3 size-4 shrink-0 text-slate-400 transition-colors group-focus-within:text-denim" />
      <input
        ref={ref}
        required
        id={rest.name}
        placeholder=" "
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        {...rest}
        className="peer w-full bg-transparent px-3 pb-2 pt-5 text-sm text-navy-900 outline-none"
      />
      <label
        htmlFor={rest.name}
        className="pointer-events-none absolute left-10 top-1.5 text-[11px] font-semibold text-slate-500 transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-sm peer-placeholder-shown:font-normal peer-focus:top-1.5 peer-focus:text-[11px] peer-focus:font-semibold peer-focus:text-denim"
      >
        {label}
      </label>
      {trailing && <div className="mr-1.5">{trailing}</div>}
    </div>
  );
}

function Spinner({ light }: { light?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`size-5 animate-spin ${light ? "text-white" : "text-denim"}`} fill="none" aria-hidden>
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
      <path d="M22 12a10 10 0 00-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
