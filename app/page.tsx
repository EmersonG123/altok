import Image from "next/image";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { LoginCard } from "@/components/login-card";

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
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col">
      <div className="relative h-72 overflow-hidden sm:mt-6 sm:rounded-t-3xl">
        <Image
          src="/banner.jpg"
          alt="Ilustración académica AltoK - UNSCH Serie 100"
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-900/90 via-navy-900/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6 text-white">
          <span className="pill bg-white/20 text-white backdrop-blur">Serie 100</span>
          <h1 className="mt-3 text-2xl font-bold leading-tight">Tu ciclo Serie 100 bajo control</h1>
          <p className="mt-1 text-sm text-white/85">Educación Secundaria UNSCH · Exámenes y recursos PDF sin ruido.</p>
        </div>
      </div>

      <div className="flex-1 bg-bg px-5 pb-10 pt-6 sm:rounded-b-3xl">
        <LoginCard domainLabel={domainLabel} errorMsg={errorMsg} />
        <p className="mt-6 text-center text-xs text-slate-500">AltoK - UNSCH · Plataforma informativa sin chats ni foros</p>
      </div>
    </main>
  );
}
