# 01 — MVP Pantallas Visuales

**Estado:** Implemented
**Depende de:** —
**Fecha:** 2026-08-22

**Objetivo:** Portar a Next.js (App Router + TypeScript + Tailwind v4) las cinco pantallas visuales del prototipo estático en `references/templates/` (biblioteca, detalle de juego, reproductor simulado, autenticación mock y salón de la fama), sin implementar ningún motor de juego real.

## Scope

**Incluye:**

- Layout raíz con navegación (`Nav`) y footer, ya con fuentes (`Press Start 2P`, `Courier Prime`, `JetBrains Mono`) y `app/globals.css` migrados desde el template (ya existen en el repo, revisar y ajustar solo si hace falta).
- Ruteo real de Next.js (App Router, en inglés) reemplazando el router SPA por hash del template:
  - `/` → Biblioteca (grid de juegos, búsqueda, filtro por categoría)
  - `/games/[id]` → Detalle del juego + leaderboard del juego
  - `/games/[id]/play` → Reproductor simulado (HUD, "arena" visual, pausa, modal de fin de partida)
  - `/hall-of-fame` → Salón de la fama (podio + tabla, con tabs por juego)
  - `/login` → Autenticación mock (iniciar sesión / crear cuenta / invitado)
- Datos ficticios centralizados en `app/data/` (juegos, jugadores, generador determinista de puntuaciones), portados de `data.jsx` a TypeScript con tipos explícitos. Estructurado para que en el futuro se reemplace por llamadas a una base de datos real.
- Sesión de usuario mock: cualquier nombre de usuario ingresado inicia sesión (sin validar contraseña ni backend), persistida en `localStorage` (clave `av_user`), con opción de "jugar como invitado" (sin sesión).
- Puntajes guardados desde el reproductor simulado, persistidos en `localStorage` (clave `av_scores`).
- Simulación visual del reproductor idéntica al template: puntuación que sube sola cada 220ms, subida de nivel cada 2500 puntos, pausa/reanudar, botón "FIN", modal de game over con input de iniciales y botón "guardar puntuación".
- Componentes de UI reutilizables migrados 1:1 en comportamiento visual: `GameCard`, `Nav` (con menú móvil), leaderboard, podio, chips de categoría/tabs.
- Responsive (el template ya incluye estilos para el panel móvil de navegación — se mantiene).

**No incluye:**

- Ningún motor de juego real ni lógica jugable (los 8 juegos del catálogo — Bloque Buster, Caída, Serpentina, etc. — no son jugables, solo se simula el HUD).
- Backend, API routes, base de datos o autenticación real (OAuth con Google/GitHub son solo botones decorativos sin funcionalidad, igual que en el template).
- Persistencia server-side o sincronización multi-dispositivo de puntajes.
- Internacionalización (la app queda en español, como el template).
- Tests automatizados (no se piden en este spec).
- Cualquier feature no presente en `references/templates/` (p. ej. perfiles de usuario, notificaciones, tienda de créditos — el contador de "créditos" en el nav es solo decorativo, como en el template).

## Modelo de datos

Todo vive en `app/data/games.ts` (o archivo equivalente dentro de `app/data/`), como mock estático tipado:

```ts
export type GameCategory = "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";

export interface Game {
  id: string;
  title: string;
  short: string;
  long: string;
  cat: GameCategory;
  cover: string; // clase CSS de fondo, p.ej. "cover-bricks"
  color: "cyan" | "magenta" | "yellow" | "green";
  best: number;
  plays: string;
}

export interface ScoreRow {
  rank: number;
  name: string;
  score: number;
  date: string;
}

export const GAMES: Game[];
export const CATEGORIES: GameCategory[] | "TODOS"[];
export const PLAYERS: string[];
export function seededScores(seed: number, count?: number): ScoreRow[];
```

Estado de sesión y puntajes (no son "datos" del catálogo, sino estado de cliente):

- `localStorage["av_user"]` → `{ name: string } | null`
- `localStorage["av_scores"]` → `Array<{ game: string; score: number; name: string; at: number }>`

Ambos se leen/escriben desde un client component (p. ej. un hook `useSession` o manejo directo en el layout/páginas que lo necesiten), replicando el comportamiento de `app.jsx`.

## Plan de implementación

1. **Datos mock**: crear `app/data/games.ts` con `GAMES`, `CATEGORIES`, `PLAYERS` y `seededScores`, portados desde `data.jsx` con tipos TS. El proyecto sigue compilando y corriendo (`npm run dev`) sin cambios visuales aún.
2. **Sesión de cliente**: crear un módulo cliente (p. ej. `app/lib/session.ts` o un componente `SessionProvider` si hace falta compartir estado entre `Nav` y las páginas) que maneje login/logout/guardar puntaje contra `localStorage`, replicando `av_user`/`av_scores` de `app.jsx`.
3. **Nav global**: crear `app/components/Nav.tsx` (client component) con logo, links a Biblioteca (`/`) y Salón de la Fama (`/hall-of-fame`), contador de créditos decorativo, botón de sesión (login/logout) y menú móvil. Integrarlo en `app/layout.tsx` junto al footer, reemplazando el contenido actual de scaffold.
4. **Página Biblioteca** (`/`, `app/page.tsx`): grid de `GameCard` con búsqueda por texto y chips de filtro por categoría, hero con título "ARCADE VAULT". Reemplaza el contenido actual del scaffold de `create-next-app`.
5. **Página Detalle** (`/games/[id]/page.tsx`): portada del juego, tags, descripción, stats, botones "Jugar ahora" / "Volver al vault", y leaderboard lateral (usa `seededScores`). 404/`notFound()` si el `id` no existe en `GAMES`.
6. **Página Reproductor** (`/games/[id]/play/page.tsx`, client component): HUD (jugador, puntuación, vidas, nivel), simulación con `setInterval`, pausa, botón FIN, "arena" visual con CSS del template, y modal de game over con guardado de puntaje vía el módulo de sesión.
7. **Página Login** (`/login/page.tsx`, client component): tabs iniciar sesión / crear cuenta, formulario mock, botón "jugar como invitado", botones decorativos de Google/GitHub. Al enviar, guarda sesión y redirige a `/`.
8. **Página Salón de la Fama** (`/hall-of-fame/page.tsx`): tabs por juego, podio (top 3) y tabla completa de puntuaciones vía `seededScores`, fila destacada "tu mejor marca" si hay sesión activa.
9. **Revisión visual final**: correr `npm run dev`, navegar las 5 pantallas y compararlas visualmente contra `references/templates/Arcade Vault.html` abierto en el navegador; ajustar clases/CSS si algo no calza (`app/globals.css` puede necesitar ajustes menores de selectores al migrar de SPA a App Router, p. ej. el contenedor `#root`).

## Criterios de aceptación


- [x] `npm run dev` levanta la app sin errores y `/` muestra la biblioteca de juegos con búsqueda y filtro por categoría funcionando.
- [x] Click en una tarjeta de juego navega a `/games/[id]` y muestra el detalle correcto con leaderboard.
- [x] Botón "Jugar ahora" navega a `/games/[id]/play`, donde la puntuación sube automáticamente, el nivel avanza cada 2500 puntos, y pausa/reanudar funciona.
- [x] Botón "FIN" en el reproductor abre el modal de game over; guardar la puntuación la persiste en `localStorage["av_scores"]` y muestra el estado "guardado".
- [x] `/login` permite iniciar sesión con cualquier usuario/contraseña, crear cuenta, o entrar como invitado; el nombre de usuario aparece en el Nav tras iniciar sesión y persiste tras recargar la página.
- [x] Cerrar sesión desde el Nav borra `localStorage["av_user"]` y el Nav vuelve a mostrar "Iniciar Sesión".
- [x] `/hall-of-fame` muestra podio y tabla por cada juego (tabs), y si hay sesión activa muestra la fila "tu mejor marca".
- [x] El menú móvil (hamburguesa) del Nav abre/cierra correctamente en viewport angosto.
- [x] Ningún juego del catálogo tiene lógica jugable real — solo la simulación visual descrita.
- [x] El look retro-neón (colores, fuentes pixel/mono, CRT, scanlines) coincide visualmente con `references/templates/Arcade Vault.html`.


## Decisiones tomadas y descartadas

- **Rutas en inglés** (`/games/[id]`, `/hall-of-fame`, `/login`) en vez de español, por convención estándar de proyectos Next.js — decisión explícita del usuario, aunque el contenido de la UI se mantiene en español.
- **CSS portado casi tal cual** desde `styles.css` a `app/globals.css` (ya hecho en el repo) en vez de reescribir todo con utilidades Tailwind, para máxima fidelidad visual con el template. Nuevo código adicional (si se necesita) se escribe con Tailwind.
- **Fuentes del template mantenidas** (Press Start 2P, Courier Prime, JetBrains Mono vía `next/font/google`) en vez de las Geist del scaffold — ya configurado en `layout.tsx`.
- **Simulación de partida replicada tal cual** (score automático, niveles, pausa, modal de fin) porque sigue siendo 100% visual/mock — no constituye "implementar un juego", solo UI que imita el flujo de una partida.
- **Router SPA por hash reemplazado por App Router real** de Next.js — es la forma idiomática de rutear en este framework y evita reinventar navegación que Next.js ya resuelve.
- **Persistencia con `localStorage`** para sesión y puntajes, sin backend, replicando exactamente el comportamiento del template (`av_user`, `av_scores`).
- **Login totalmente mock**, sin validación real ni backend — coherente con el alcance "solo la parte visual".
