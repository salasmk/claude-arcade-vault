# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

Arcade Vault ("Es una plataforma para jugar online y competir por la mayor cantidad de puntos") — currently just the unmodified `create-next-app` scaffold (Next.js 16.3.2, React 19, App Router, TypeScript, Tailwind CSS v4). No custom routes, components, or data layer exist yet.

This project follows Spec Driven Design via the `/spec` and `/spec-impl` commands (see https://github.com/Klerith/fernando-skills). Install the skills with `npx skills@latest add Klerith/fernando-skills` if they aren't available.

## Commands

- `npm run dev` — start the dev server (Turbopack)
- `npm run build` — production build
- `npm run start` — run the production build
- `npm run lint` — ESLint (flat config via `eslint.config.mjs`, extends `eslint-config-next` core-web-vitals + typescript)

There is no test runner configured yet.

## Architecture notes

- App Router lives under `app/`; `app/layout.tsx` defines the root HTML shell (Geist fonts, global CSS) and `app/page.tsx` is the home route.
- Path alias `@/*` maps to the repo root (`tsconfig.json`).
- Tailwind v4 is configured through PostCSS (`@tailwindcss/postcss` in `postcss.config.mjs`), not a `tailwind.config.*` file.
- **This Next.js version differs from your training data.** Before writing framework code (routing, data fetching, config), consult the version-matched docs in `node_modules/next/dist/docs/` as instructed in `AGENTS.md`.
