import { LoginForm } from "./login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  const { error } = await searchParams;

  return (
    <section className="shell flex justify-center py-16 sm:py-24">
      <div className="glass w-full max-w-md p-7 sm:p-9">
        <h1 className="font-heading text-3xl font-extrabold tracking-tight">Iniciar sesión</h1>
        <p className="mt-3 text-muted-foreground">Accede al bar con el correo de tu invitación.</p>
        {error === "magic-link" && <p role="alert" className="mt-4 text-rose-300">El enlace no es válido o ha caducado.</p>}
        {error === "callback" && <p role="alert" className="mt-4 text-rose-300">No se pudo completar el acceso. Vuelve a intentarlo en este navegador.</p>}
        {error === "membership" && <p role="alert" className="mt-4 text-rose-300">No pudimos verificar tu acceso. Vuelve a intentarlo.</p>}
        <LoginForm />
      </div>
    </section>
  );
}
