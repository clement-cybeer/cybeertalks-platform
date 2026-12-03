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

## Solicitudes y CRM

- Aplica, en orden, las dos migraciones de `supabase/migrations`. La segunda crea `applications` y añade el estado y la fecha de fin de prueba a `profiles`.
- Configura `ADMIN_EMAILS`, `RESEND_API_KEY` y `RESEND_FROM_EMAIL` con un remitente autorizado en Resend. Cada solicitud se guarda antes de enviar los dos correos. Si Resend falla, se registra el error y la solicitud sigue disponible en el CRM.
- En Supabase Auth, configura la **Site URL** y edita la plantilla **Invite user** para que el enlace de invitación apunte a `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}`. Mantén la plantilla de Magic Link conforme a la sección anterior.
- El CRM está en `/admin/solicitudes`. La aprobación inicia una prueba de 30 días y conserva el rol previo del perfil. Si la dirección ya pertenece a una cuenta confirmada o previamente invitada, la aprobación reutiliza esa cuenta.
- Antes de publicar, completa `LEGAL_OWNER_NAME` y `LEGAL_CONTACT_EMAIL` y adapta los textos legales a los datos del titular y sus plazos de conservación. Configura `PODCAST_YOUTUBE_URL` con el enlace oficial. Hasta entonces el botón lleva a una búsqueda en YouTube.
