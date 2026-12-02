import { LoginForm } from "./login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  const { error } = await searchParams;

  return (
    <section className="max-w-md">
      <h1 className="text-4xl font-semibold tracking-tight">Iniciar sesión</h1>
      <p className="mt-4 text-muted-foreground">Te enviaremos por correo un enlace para acceder.</p>
      {error === "magic-link" && (
        <p role="alert" className="mt-4 text-red-800">
          No se pudo validar el enlace. Solicita uno nuevo y ábrelo en el mismo navegador.
        </p>
      )}
      <LoginForm />
    </section>
  );
}
