# Cybeertalks

Proyecto base con Next.js App Router, TypeScript, Tailwind CSS y componentes shadcn/ui.

## Arranque local

Requiere Node.js 22.12 o posterior.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

La landing y `GET /api/health` funcionan sin configurar servicios. Guarda los valores de tus servicios en `.env.local`.

## Supabase

1. Configura `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
2. En Supabase Auth, habilita Email y autoriza `http://localhost:3000/auth/callback` como Redirect URL. Para un despliegue, autoriza también la URL equivalente de su dominio y configura la Site URL.
3. Usa una plantilla de Magic Link que incluya `{{ .ConfirmationURL }}`. Abre el enlace en el navegador en el que se solicitó para completar el flujo PKCE.
4. Aplica la migración de `supabase/migrations` a un proyecto Supabase nuevo para habilitar la autorización por perfil. Puedes usar el editor SQL de Supabase. Tras crear el usuario en Auth, inserta su UUID y `role = 'admin'` en `public.profiles` desde el editor SQL. También puedes habilitar acceso con `ADMIN_EMAILS`, una lista de correos separados por comas.

El cliente privilegiado usa `SUPABASE_SERVICE_ROLE_KEY`. Los clientes de R2 y Resend se inicializan en servidor al utilizarlos. El envío del Magic Link lo gestiona Supabase Auth.

## Verificación

```bash
npm run build
npm run typecheck
```

La compilación ejecuta ESLint y la validación TypeScript de Next.js.
