# SPEC 02 — Home Landing Page

> **Estado:** Implemented
> **Depende de:** SPEC 01
> **Fecha:** 2026-08-22
> **Objetivo:** Portar a Next.js la landing page (`home.jsx`) de `references/templates/home-about/` como nueva ruta `/`, moviendo la Biblioteca actual a `/games` y actualizando la navegación global para distinguir ambas.

## Scope

**Incluye:**

- Nueva página de landing en `/` (`app/page.tsx`), portada 1:1 (estructura, copy y comportamiento visual) desde `references/templates/home-about/home.jsx`: hero con siluetas flotantes animadas, sección "¿Por qué Arcade Vault?" (feature grid), rail de juegos destacados (primeros 6 de `GAMES`), sección de stats, sección de "actividad en vivo" (ticker de puntuaciones + top jugadores), sección de precios (plan único gratis + FAQ), y CTA final.
- Animación de aparición al hacer scroll (`reveal`/`in` vía `IntersectionObserver`), portada desde el hook `useReveal` del template.
- La Biblioteca actual (grid de juegos con búsqueda y filtro por categoría, hoy en `app/page.tsx`) se mueve tal cual a `app/games/page.tsx`, sirviendo en la ruta `/games`.
- Actualización de `app/components/Nav.tsx`: se agrega el link "Inicio" (`/`) antes de "Biblioteca"; "Biblioteca" pasa a apuntar a `/games`; la lógica `isActive` se ajusta a las nuevas rutas (desktop y panel móvil).
- El logo del Nav (que hoy navega a `/`) sigue apuntando a `/`, que ahora es la landing en vez de la Biblioteca.
- Los botones de la landing navegan con `next/navigation`/`next/link` a rutas reales: "Explorar juegos" y "Ver todos los juegos" → `/games`; "Crear cuenta" y "Empezar gratis" → `/login`; tarjetas del rail de juegos destacados → `/games/[id]`; "Ver salón" → `/hall-of-fame`.
- Los datos de "actividad en vivo" (ticker de últimas puntuaciones) y "top jugadores · hoy" del home se portan como constantes estáticas dentro del propio componente de la landing, igual que en el template — no se generan desde `seededScores` ni se guardan en `app/data/games.ts`. Es contenido decorativo temporal.
- Componente `MiniCard` (tarjeta compacta del rail de juegos destacados) se crea como parte de la implementación de la landing, distinto de `GameCard` (usado en `/games` y en la biblioteca).

**No incluye:**

- La pantalla "Acerca de" (`about.jsx`) y su formulario de contacto — queda para un spec futuro. El link "Acerca de" del `nav.jsx` del template **no** se agrega en este spec.
- Cambiar el generador de datos mock (`seededScores`, `GAMES`, `PLAYERS`) para alimentar la sección de actividad/top jugadores del home — queda como mejora futura si se decide.
- Cualquier lógica de juego real, backend, autenticación real o persistencia nueva (fuera de lo ya definido en SPEC 01).
- Rediseño del footer o del layout raíz más allá de lo estrictamente necesario para acomodar la nueva ruta.
- Tests automatizados.

## Modelo de datos

Esta spec no introduce estructuras de datos nuevas en `app/data/games.ts`. Reutiliza `GAMES` (para el rail de juegos destacados) del modelo de SPEC 01.

Las filas del ticker de actividad y de la tabla de top jugadores del home son constantes locales al componente de la landing (arrays literales, no exportados), con esta forma:

```ts
// dentro de app/page.tsx (o un componente auxiliar de la landing)
interface ActivityRow {
  p: string;   // nombre del jugador
  g: string;   // nombre del juego
  s: number;   // puntuación
  t: string;   // texto relativo, p.ej. "hace 2 min"
  c: "cyan" | "magenta" | "yellow" | "green";
}

interface TopPlayerRow {
  r: number;   // ranking
  p: string;   // nombre del jugador
  s: number;   // puntuación
}
```

## Plan de implementación

1. **Mover Biblioteca a `/games`**: crear `app/games/page.tsx` con el contenido actual de `app/page.tsx` (grid, búsqueda, filtro por categoría) sin cambios de comportamiento. `npm run dev` sigue funcionando y `/games` muestra la biblioteca.
2. **Componente `MiniCard`**: crear `app/components/MiniCard.tsx` (client component), portado desde la función `MiniCard` de `home.jsx`, recibiendo un `Game` y navegando a `/games/[id]` al hacer click (usando `useRouter`, igual patrón que `GameCard`).
3. **Componente `FloatingSilhouettes` y `FeatureIcon`**: crear `app/components/HomeDecor.tsx` (o archivo equivalente) con los SVGs decorativos y el icono de features, portados tal cual desde `home.jsx`.
4. **Nueva landing en `app/page.tsx`**: reemplazar el contenido actual (que se movió en el paso 1) por la landing completa portada de `home.jsx` — hero, hook `useReveal`, secciones "¿Por qué Arcade Vault?", rail de juegos (usando `MiniCard` y los primeros 6 elementos de `GAMES`), stats, actividad en vivo (ticker + top jugadores con las constantes locales), precios/FAQ, y CTA final. Todos los botones navegan con `useRouter`/`Link` a las rutas reales indicadas en el Scope.
5. **Actualizar `Nav`**: agregar el link "Inicio" (`/`) antes de "Biblioteca" en el nav de escritorio y en el panel móvil; cambiar el href de "Biblioteca" a `/games`; ajustar `isActive` para que "Inicio" esté activo solo en `/` exacto y "Biblioteca" esté activo en `/games` y `/games/[id]` (y su ruta de juego).
6. **Revisión visual final**: correr `npm run dev`, comparar `/` contra `references/templates/home-about/home.jsx` (o el HTML standalone del template si aplica) y verificar que `/games` conserva el comportamiento de biblioteca sin regresiones; ajustar clases/CSS si algo no calza.

## Criterios de aceptación

- [x] `npm run dev` levanta la app sin errores y `/` muestra la landing (hero, features, rail de juegos, stats, actividad en vivo, precios, CTA final).
- [x] `/games` muestra la biblioteca de juegos con búsqueda y filtro por categoría funcionando exactamente igual que antes de este spec.
- [x] En la landing, "Explorar juegos" y "Ver todos los juegos" navegan a `/games`; "Crear cuenta" y "Empezar gratis" navegan a `/login`.
- [x] Las tarjetas del rail "Juegos disponibles ahora" navegan a `/games/[id]` del juego correspondiente.
- [x] El botón "Ver salón" de la sección de actividad navega a `/hall-of-fame`.
- [x] Las secciones marcadas con la clase `reveal` aparecen con la animación de fade/slide al hacer scroll hasta ellas.
- [x] El Nav muestra "Inicio" y "Biblioteca" como links separados; "Inicio" se resalta como activo solo en `/`, y "Biblioteca" se resalta como activo en `/games` y en `/games/[id]`.
- [x] El link del logo del Nav sigue llevando a `/` (ahora la landing).
- [x] El look retro-neón (siluetas flotantes, degradados de texto, glow) coincide visualmente con `home.jsx` del template.

## Decisiones tomadas y descartadas

- **`/` pasa a ser la landing y la Biblioteca se mueve a `/games`** — sigue la separación de rutas del template (`home.jsx` vs. Biblioteca) y reutiliza el segmento `/games` ya existente para el detalle (`/games/[id]`), en vez de introducir un segmento nuevo como `/library`.
- **Solo se porta `home.jsx` en este spec; `about.jsx` queda fuera** — decisión explícita del usuario para mantener el spec acotado a una sola pantalla.
- **Datos de actividad/top jugadores del home quedan hardcodeados como constantes locales**, igual que en el template, en vez de generarse con `seededScores` — decisión explícita del usuario ("dejarla como constante temporalmente"); se puede revisar en un spec futuro.
- **`MiniCard` como componente nuevo y separado de `GameCard`** — son visualmente distintos (tarjeta compacta 1:1 sin leaderboard ni botón "jugar") y el template ya los define como componentes independientes.

## Lo que **no** está en este spec

- Pantalla "Acerca de" y formulario de contacto (`about.jsx`).
- Cambios al generador de datos mock para alimentar actividad en vivo / top jugadores.
- Cualquier lógica de juego real, backend o autenticación real.
- Tests automatizados.

Cada uno de estos, si se implementa, va en su propio spec.
