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
- Antes de publicar, completa `LEGAL_OWNER_NAME`, `LEGAL_OWNER_TAX_ID`, `LEGAL_OWNER_ADDRESS` y, si procede, `LEGAL_OWNER_REGISTRY`. Confirma la región de Supabase y las garantías aplicables a cada proveedor. Configura `PODCAST_YOUTUBE_URL` con el enlace oficial. Hasta entonces el botón lleva a una búsqueda en YouTube.

## Acceso por invitación y área de miembros

1. Aplica la migración `20261203010000_member_profiles_and_whatsapp.sql` después de la migración de solicitudes.
2. Habilita Google en Supabase Auth y configura su Client ID y Client Secret en el panel de Supabase. Registra en Google la URL de callback del proveedor que muestra Supabase. En las Redirect URLs de Supabase, autoriza `http://localhost:3000/auth/callback` y la ruta equivalente en producción. Google y Magic Link vuelven a esa misma ruta.
3. Solo acceden a `/app` las cuentas con perfil en estado `active` o `trial` y las cuentas con email verificado incluido en `ADMIN_EMAILS`. La aprobación del CRM crea el perfil con estado `trial`. Usar Google por primera vez no concede acceso.
4. Configura las credenciales de R2 y `R2_BUCKET_NAME=cybeertalks-files`. La API normaliza los avatares a WebP y guarda el objeto bajo `avatars/{userId}`. El bucket puede mantenerse privado. `profiles.avatar_url` guarda una URL interna que requiere sesión de miembro y sirve la imagen desde R2 a través del servidor. No necesita una URL pública del bucket.
5. Gestiona los grupos desde `/admin/whatsapp`. Para rotar un enlace, genera uno nuevo en WhatsApp y sustituye el anterior en el grupo del CRM. La revocación del enlace anterior se hace en WhatsApp.

## Recursos, newsletters y gestión de miembros

1. Aplica la migración `20261203020000_resources_newsletters_and_members.sql`. Convierte el rol anterior `user` a `member` y añade el estado `banned`. Una prueba con fecha vencida pierde el acceso hasta que un admin la amplíe o active al miembro. Una extensión suma 15 días desde la fecha de fin o desde hoy si ya venció. El bloqueo prevalece sobre `ADMIN_EMAILS`; esta lista sigue otorgando acceso administrativo a cuentas habilitadas aunque su rol sea `member`.
2. El Cajón reutiliza el bucket privado de R2. El panel admite archivos de hasta 10 MB y la API de descarga firma el enlace durante un minuto, tras comprobar el acceso y la publicación.
3. Configura `SITE_URL` con el origen público de Cybeertalks, además del remitente y las credenciales de Resend. Todas las audiencias excluyen a quienes hayan desactivado la newsletter. El pie del correo lleva a las preferencias de `/app/perfil`.
4. Cada campaña se envía en un lote de hasta 100 correos individuales. Las campañas y los envíos de prueba comparten un máximo interno de 100 mensajes diarios y 3.000 mensuales en UTC. Resend aplica la cuota real de la cuenta, que también puede incluir otros envíos. Si el proveedor no confirma un envío, revisa su estado en Resend antes de reenviarlo.
5. Ejecuta `npm test`, `npm run build` y `npm run typecheck` para verificar los cambios.

## Blog

Aplica la migración `20261207000000_create_posts.sql` y gestiona los artículos en `/admin/blog`. El slug se genera al crear cada artículo y se conserva al editar el título para mantener los enlaces existentes. El blog público solo muestra artículos publicados.

Las portadas opcionales reutilizan el bucket privado de R2. Se convierten a WebP y se almacenan bajo `blog/{uuid}-{filename}`. El sitio firma su lectura durante un minuto, con acceso público para artículos publicados y acceso administrativo para borradores.

## Conservación de datos

La política de privacidad establece un máximo de seis meses para eliminar solicitudes rechazadas. La aplicación no automatiza esa purga. El equipo debe revisar los rechazos periódicamente y eliminar los registros a tiempo desde Supabase, así como las copias de trabajo en el correo de administración. La fecha de creación de la solicitud permite aplicar un criterio conservador cuando no se dispone de la fecha exacta de rechazo.

La baja por petición o por inactividad prolongada requiere una revisión del equipo. Ocultar el teléfono solo lo retira del directorio. La baja completa requiere revisar también los datos de cuenta en Supabase y el avatar en R2, además de las copias que deban conservarse por una obligación legal.

## Editor visual y contactos

Aplica `20261210000000_visual_blog_and_phones.sql` antes de desplegar. Los artículos existentes conservan el formato Markdown. El editor convierte al formato HTML sanitizado al guardar. Los teléfonos existentes siguen siendo válidos y las nuevas ediciones se guardan con su prefijo internacional y el signo `+`.

La exportación de contactos de WhatsApp se limita a números visibles de miembros activos o en prueba vigente. El archivo se descarga al equipo del administrador. Crea el grupo en WhatsApp y pega su enlace de invitación en el panel.
