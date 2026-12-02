"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import type { Especialidad, Seccion } from "@prisma/client";
import { completeOnboarding } from "@/app/actions";
import { BASE_COURSES, ESCUELA, ESPECIALIDAD, SECCION } from "@/lib/constants";

export function OnboardingForm({
  initial,
  canCancel,
}: {
  initial: { seccion: Seccion; especialidad: Especialidad; courses: string[] };
  canCancel: boolean;
}) {
  const [seccion, setSeccion] = useState<Seccion>(initial.seccion);
  const [especialidad, setEspecialidad] = useState<Especialidad>(initial.especialidad);
  const [base, setBase] = useState<string[]>(
    initial.courses.length ? BASE_COURSES.filter((c) => initial.courses.includes(c)) : BASE_COURSES,
  );
  const [pending, start] = useTransition();
  const sixth = ESPECIALIDAD[especialidad].sixthCourse;

  const toggle = (c: string) => setBase((b) => (b.includes(c) ? b.filter((x) => x !== c) : [...b, c]));

  return (
    <div className="space-y-5">
      <Section title="1. Escuela Profesional">
        <Option selected label={ESCUELA.EDUCACION_SECUNDARIA.fullName} hint="Serie 100 · UNSCH" />
      </Section>

      <Section title="2. Sección / Grupo">
        <div className="grid grid-cols-3 gap-2">
          {(Object.keys(SECCION) as Seccion[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSeccion(s)}
              className={`rounded-[10px] border py-3 text-sm font-semibold transition ${
                seccion === s ? "border-denim bg-denim text-white" : "border-line bg-card text-navy-800 hover:border-denim"
              }`}
            >
              {SECCION[s]}
            </button>
          ))}
        </div>
      </Section>

      <Section title="3. Especialidad">
        <div className="space-y-2">
          {(Object.keys(ESPECIALIDAD) as Especialidad[]).map((e) => (
            <Option
              key={e}
              selected={especialidad === e}
              onClick={() => setEspecialidad(e)}
              label={ESPECIALIDAD[e].label}
              hint={`6to curso: ${ESPECIALIDAD[e].sixthCourse}`}
            />
          ))}
        </div>
      </Section>

      <Section title="4. Cursos Serie 100 matriculados">
        <p className="mb-3 text-xs text-slate-500">5 cursos base + 6to curso automático según tu especialidad ({sixth}).</p>
        <div className="space-y-2">
          {BASE_COURSES.map((c) => (
            <label key={c} className="flex cursor-pointer items-center gap-3 rounded-[10px] border border-line bg-card px-3 py-2.5 text-sm">
              <input type="checkbox" checked={base.includes(c)} onChange={() => toggle(c)} className="size-4 accent-denim" />
              {c}
            </label>
          ))}
          <div className="flex items-center gap-3 rounded-[10px] border border-denim bg-denim-soft px-3 py-2.5 text-sm">
            <input type="checkbox" checked readOnly disabled className="size-4 accent-denim" />
            <span className="flex-1">{sixth}</span>
            <span className="pill bg-denim text-white">Especialidad seleccionada</span>
          </div>
        </div>
      </Section>

      <div className="flex gap-3">
        {canCancel && (
          <Link href="/pendientes" className="btn-outline flex-1">
            Cancelar
          </Link>
        )}
        <button
          className="btn-primary flex-[2] py-3"
          disabled={pending}
          onClick={() => start(() => completeOnboarding({ seccion, especialidad, courses: [...base, sixth] }))}
        >
          {pending ? "Guardando…" : "Ver mi Semáforo Académico"}
        </button>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card p-4">
      <h2 className="mb-3 text-sm font-bold text-navy-900">{title}</h2>
      {children}
    </section>
  );
}

function Option({ selected, label, hint, onClick }: { selected: boolean; label: string; hint?: string; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center justify-between gap-3 rounded-[10px] border px-3 py-2.5 text-left transition ${
        selected ? "border-denim bg-denim-soft" : "border-line bg-card hover:border-denim"
      }`}
    >
      <span>
        <span className="block text-sm font-semibold text-navy-900">{label}</span>
        {hint && <span className="block text-xs text-slate-500">{hint}</span>}
      </span>
      {selected && <span className="pill bg-denim text-white">Seleccionado</span>}
    </button>
  );
}
