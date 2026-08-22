# SPEC 03 — Acerca de + Envío de Correo (Contacto)

> **Estado:** Implemented
> **Depende de:** SPEC 01, SPEC 02
> **Fecha:** 2026-08-22
> **Objetivo:** Portar a Next.js la pantalla "Acerca de" (`about.jsx`) de `references/templates/home-about/` como nueva ruta `/about`, con un formulario de contacto que envía un correo real a través de Resend mediante un API route.

## Scope

**Incluye:**

- Nueva página `/about` (`app/about/page.tsx`), portada 1:1 (estructura, copy y comportamiento visual) desde `references/templates/home-about/about.jsx`: hero "Acerca de" con misión y fila de highlights (corazón, navegador, planta), divisor animado, y sección de contacto con formulario (nombre, correo, mensaje).
- Animación de aparición al hacer scroll (`reveal`/`in` vía `IntersectionObserver`), portada como hook local `useReveal` dentro de `app/about/page.tsx` — mismo patrón que el `useReveal` local de `app/page.tsx` (SPEC 02), sin extraerlo a un archivo compartido.
- Envío real de correo: el formulario hace `fetch` (POST) a un nuevo API route `app/api/contact/route.ts`, que usa el SDK de Resend para enviar el mensaje.
- Validación en cliente y en el API route: nombre, correo y mensaje no vacíos, y formato de correo válido (regex simple). Si la validación de campos vacíos falla, se mantiene la animación `shake` existente del template.
- Estados de envío en el formulario:
  - **Enviando:** el botón muestra estado de carga/deshabilitado mientras se espera la respuesta del API route.
  - **Éxito:** solo tras respuesta OK del servidor, se muestra la animación de terminal de éxito ya presente en el template (líneas `[OK] ...` y mensaje final con el nombre del remitente).
  - **Error:** si el API route responde con error (validación fallida, fallo de Resend, red caída), se muestra una línea de error dentro del mismo bloque tipo terminal (mismo estilo visual, color de error), y el formulario permanece editable para reintentar.
- Variable de entorno `RESEND_API_KEY` (Resend), documentada en un nuevo archivo `.env.example` (no se versiona `.env.local`).
- Correo enviado a `klismansm95@gmail.com`, con remitente `onboarding@resend.dev` (dominio de pruebas de Resend, no requiere verificación de dominio propio). Asunto y cuerpo incluyen nombre, correo y mensaje del formulario.
- Dependencia nueva `resend` agregada a `package.json`.
- Actualización de `app/components/Nav.tsx`: se agrega el link "Acerca de" (`/about`) tanto en el nav de escritorio como en el panel móvil, y se ajusta `isActive` para reconocer la nueva ruta.

**No incluye:**

- Rate limiting, captcha o cualquier protección anti-spam en el API route — fuera de alcance para este spec (proyecto de curso/demo).
- Persistencia de los mensajes de contacto en base de datos o archivo — el mensaje solo se envía por correo, no se guarda.
- Verificación de dominio propio en Resend — se usa el dominio de pruebas `onboarding@resend.dev`.
- Autenticación real, lógica de juego, o cambios a `/games`, `/`, `/hall-of-fame` más allá del link agregado en el Nav.
- Tests automatizados.

## Modelo de datos

Esta spec no introduce estructuras persistentes nuevas en `app/data/`. El único "dato" es el payload del formulario de contacto, tipado en el API route:

```ts
// app/api/contact/route.ts
interface ContactPayload {
  name: string;
  email: string;
  msg: string;
}
```

No hay tabla, archivo ni store nuevo — el payload se valida, se usa para componer el correo vía Resend, y se descarta.

## Plan de implementación

1. **Instalar dependencia:** agregar `resend` a `package.json` (`npm install resend`).
2. **Configurar variable de entorno:** crear `.env.example` con `RESEND_API_KEY=` documentado; el usuario coloca su propia key en `.env.local` (no versionado, ya cubierto por `.gitignore` de Next.js).
3. **Crear API route:** `app/api/contact/route.ts` con handler `POST` que:
   - Valida `name`, `email`, `msg` no vacíos y formato de `email` con regex.
   - Si la validación falla, responde 400 con un mensaje de error.
   - Si es válida, instancia el SDK de Resend con `RESEND_API_KEY` y envía el correo a `klismansm95@gmail.com` desde `onboarding@resend.dev`, con asunto tipo `Nuevo mensaje de contacto — Arcade Vault` y cuerpo con nombre, correo y mensaje.
   - Responde 200 en éxito, 500 si Resend falla.
4. **Crear página `/about`:** `app/about/page.tsx` (client component), portando el hero, highlights, divisor y sección de contacto desde `about.jsx`. El formulario mantiene estado local (`form`, `sent`, `shake`) y agrega estado de envío/error (`sending`, `error`). Al hacer submit válido, llama a `fetch("/api/contact", { method: "POST", body: JSON.stringify(form) })`; en éxito muestra el bloque terminal existente; en error muestra línea de error dentro del mismo bloque.
5. **Actualizar `Nav`:** agregar el link "Acerca de" (`/about`) después de "Salón de la Fama" en el nav de escritorio y en el panel móvil; ajustar `isActive` para resaltarlo solo en `/about`.
6. **Revisión visual y funcional:** correr `npm run dev`, comparar `/about` contra `references/templates/home-about/about.jsx`, enviar un mensaje de prueba real y confirmar que llega el correo a `klismansm95@gmail.com`; probar también el caso de error (ej. quitando temporalmente la API key) para verificar que se muestra el mensaje de error sin romper la UI.

## Criterios de aceptación

- [x] `npm run dev` levanta la app sin errores y `/about` muestra el hero "Acerca de", la fila de highlights, el divisor animado y el formulario de contacto.
- [x] Las secciones marcadas con la clase `reveal` aparecen con la animación de fade/slide al hacer scroll hasta ellas.
- [x] Enviar el formulario con campos vacíos dispara la animación `shake` y no llama al API route.
- [x] Enviar el formulario con un correo con formato inválido muestra el error correspondiente y no llama al API route.
- [x] Enviar el formulario con datos válidos llama a `POST /api/contact`, y mientras espera respuesta el botón muestra estado de carga/deshabilitado.
- [x] Con `RESEND_API_KEY` válida configurada, el envío exitoso muestra el bloque terminal de éxito y el correo llega realmente a `klismansm95@gmail.com` (remitente `onboarding@resend.dev`).
- [x] Si el API route falla (validación, Resend caído, o `RESEND_API_KEY` ausente/ inválida), se muestra un mensaje de error dentro del bloque tipo terminal, y el formulario sigue siendo editable para reintentar.
- [x] El Nav muestra el link "Acerca de" apuntando a `/about`, resaltado como activo solo en esa ruta, tanto en escritorio como en el panel móvil.
- [x] El look retro-neón (highlights, divisor de píxeles, terminal de éxito/error) coincide visualmente con `about.jsx` del template.

## Decisiones tomadas y descartadas

- **API Route (`app/api/contact/route.ts`) en vez de Server Action** — decisión explícita del usuario; mantiene el envío de correo detrás de un endpoint HTTP explícito en vez de una función de servidor invocada directamente desde el formulario.
- **Destino fijo `klismansm95@gmail.com` y remitente `onboarding@resend.dev`** — decisión explícita del usuario; usa el dominio de pruebas de Resend para evitar el paso de verificación de dominio propio en esta iteración.
- **Terminal de éxito solo tras confirmación real del servidor** (en vez del comportamiento optimista del template) — decisión explícita del usuario; ahora que el envío es real, la UI debe reflejar éxito o fallo verdaderos en vez de asumir éxito inmediato.
- **Se agrega validación de formato de email**, además de "campos no vacíos" ya presente en el template — decisión explícita del usuario, para evitar mensajes con un correo de respuesta claramente inválido.
- **Sin rate limiting ni anti-spam** — decisión explícita del usuario; el proyecto es de curso/demo y se prioriza mantener el spec acotado.
- **`useReveal` se repite como hook local en `app/about/page.tsx`** en vez de extraerse a un archivo compartido — sigue el mismo patrón ya establecido en SPEC 02 (`app/page.tsx` define su propio `useReveal` local); extraerlo es una mejora futura opcional, no parte de este spec.
- **Se agrega el link "Acerca de" al Nav** — a diferencia de SPEC 02 (que lo dejó fuera explícitamente porque `about.jsx` aún no existía), esta spec sí lo implementa, por lo que corresponde exponerlo en la navegación; decisión explícita del usuario.

## Riesgos identificados

- **Dependencia de una API key externa (Resend):** si `RESEND_API_KEY` no está configurada o la cuenta de Resend tiene restricciones (p. ej. límites del plan gratuito, dominio de pruebas solo permite enviar a la propia cuenta verificada), el envío puede fallar incluso con el formulario correctamente implementado. El plan de implementación contempla probar el caso de error explícitamente por esta razón.
- **Remitente de dominio de pruebas (`onboarding@resend.dev`):** Resend puede limitar el envío desde este remitente a la dirección de correo asociada a la cuenta de Resend del usuario. Si el destino `klismansm95@gmail.com` no coincide con esa cuenta, el envío podría fallar en producción real aunque funcione en pruebas locales con la cuenta correcta.

## Lo que **no** está en este spec

- Rate limiting o protección anti-spam en el API route.
- Persistencia de mensajes de contacto en base de datos.
- Verificación de dominio propio en Resend.
- Cambios a `/`, `/games` o `/hall-of-fame` más allá del link agregado en el Nav.
- Tests automatizados.

Cada uno de estos, si se implementa, va en su propio spec.
