import { requireUser } from "@/lib/session";
import { OnboardingForm } from "@/components/onboarding-form";
import { Logo } from "@/components/ui";

export default async function OnboardingPage() {
  const user = await requireUser({ onboarded: false });
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-8">
      <div className="mb-6 flex items-center gap-3">
        <Logo size={44} />
        <div>
          <h1 className="text-xl font-bold text-navy-900">Perfil Serie 100 · AltoK - UNSCH</h1>
          <p className="text-sm text-slate-600">{user.email}</p>
        </div>
      </div>
      <p className="mb-6 text-sm text-slate-600">
        Filtraremos tu semáforo de pendientes para mostrar únicamente las evaluaciones de tu sección, especialidad y cursos
        matriculados.
      </p>
      <OnboardingForm
        initial={{
          seccion: user.seccion,
          especialidad: user.especialidad,
          courses: user.enrolledCourses,
        }}
        canCancel={user.onboarded}
      />
    </main>
  );
}
