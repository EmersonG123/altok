import Image from "next/image";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { LoginCard } from "@/components/login-card";
import { Icon } from "@/components/ui";

const FEATURES = [
  { icon: "clock", text: "Exámenes y entregas al día", pos: "left-5 top-8", delay: "0s" },
  { icon: "file", text: "Recursos PDF por unidad", pos: "right-5 top-24", delay: "1.2s" },
  { icon: "bell", text: "Alertas antes de cada fecha", pos: "left-8 top-40", delay: "2.4s" },
] as const;

export default async function LoginPage({ searchParams }: PageProps<"/">) {
  const user = await getCurrentUser();
  if (user) redirect(user.onboarded ? "/pendientes" : "/onboarding");

  const { error } = await searchParams;
  const domain = (process.env.ALLOWED_EMAIL_DOMAIN ?? "unsch.edu.pe").trim();
  const domainLabel = domain === "*" || domain === "" ? null : "@" + domain;

  let errorMsg: string | null = null;
  if (error === "AccessDenied")
    errorMsg = domainLabel
      ? `Solo se admite el dominio oficial ${domainLabel} (ej. no @gmail.com).`
      : "No se pudo verificar tu cuenta de Google.";
  else if (error) errorMsg = "No se pudo iniciar sesión con Google. Inténtalo nuevamente.";

  return (
    <main className="min-h-screen lg:grid lg:grid-cols-[1.1fr_1fr]">
      {/* Hero */}
      <section className="relative h-80 overflow-hidden sm:h-96 lg:sticky lg:top-0 lg:h-screen">
        <Image
          src="/banner.jpg"
          alt="Ilustración académica AltoK - UNSCH Serie 100"
          fill
          priority
          sizes="(min-width: 1024px) 55vw, 100vw"
          className="animate-kenburns object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-900/95 via-navy-900/45 to-navy-900/10" />

        <div className="absolute inset-0 hidden sm:block">
          {FEATURES.map((f) => (
            <div
              key={f.text}
              className={`absolute ${f.pos} animate-float rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-xs font-medium text-white shadow-lg backdrop-blur-md`}
              style={{ animationDelay: f.delay }}
            >
              <span className="flex items-center gap-1.5">
                <Icon name={f.icon} className="size-3.5" /> {f.text}
              </span>
            </div>
          ))}
        </div>

        <div className="absolute inset-x-0 bottom-0 p-6 pb-14 text-white lg:p-12">
          <span className="pill animate-fade-up bg-white/20 text-white backdrop-blur">Serie 100 · UNSCH</span>
          <h1 className="mt-3 animate-fade-up text-3xl font-bold leading-tight [animation-delay:120ms] lg:text-5xl">
            Tu ciclo Serie 100
            <br />
            bajo control
          </h1>
          <p className="mt-2 max-w-md animate-fade-up text-sm text-white/85 [animation-delay:240ms] lg:text-base">
            Educación Secundaria UNSCH · Exámenes, recursos PDF y avisos en un solo lugar, sin ruido.
          </p>
        </div>
      </section>

      {/* Formulario */}
      <section className="relative -mt-8 flex flex-col rounded-t-3xl bg-bg px-5 pb-10 pt-6 lg:mt-0 lg:items-center lg:justify-center lg:rounded-none lg:px-12">
        <div className="mx-auto w-full max-w-md [animation-delay:150ms]">
          <LoginCard domainLabel={domainLabel} errorMsg={errorMsg} />
          <p className="mt-6 text-center text-xs text-slate-500">AltoK - UNSCH · Plataforma informativa sin chats ni foros</p>
        </div>
      </section>
    </main>
  );
}
