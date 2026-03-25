# Agent Guide

## Quick Reference

| Command      | When             |
| ------------ | ---------------- |
| `pnpm dev`   | Start dev server |
| `pnpm tsc`   | After changes    |
| `pnpm build` | Before commit    |

## Key Docs

| File             | Purpose                           |
| ---------------- | --------------------------------- |
| `docs/prd.md`    | Task list (features & priorities) |
| `docs/README.md` | Design, data pipeline, arch plan  |

Read `docs/prd.md` for the task list and `docs/README.md` for architecture context before implementing features.

## Project Shape

Single-page Unicode/emoji/LaTeX search app. No backend, no router, no auth.

- `src/app.tsx` — root component, owns all state
- `src/components/` — presentational components (search-bar, category-sidebar, result-list, result-card)
- `src/lib/` — search logic, clipboard
- `data/unicode-search.json` — static dataset (9,408 entries, loaded at runtime via fetch)
- `data/sources/` — raw source files for the data pipeline

## Conventions

- File names: kebab-case
- Explicit `.tsx`/`.ts` extensions on all local imports (`verbatimModuleSyntax`)
- Minimize file splits (multiple components per file when related)
- Run `.ts` scripts with `node` (not `tsx`/`ts-node`) — Node natively supports TypeScript stripping
- Prefer `undefined` over `null`
- Prefer optional properties (`{ x?: T }`) over explicit undefined (`{ x: T | undefined }`)
- Make props/params required when all call sites always pass them — don't default to optional
- Tailwind tokens: use shorthand utilities (`bg-surface-0`, `text-ink-1`) not `bg-[var(--surface-0)]`

## Agent Rules

- **Never run long-running tasks** (dev servers, watch modes, etc.)
- Use `pnpm build` to verify code, not `pnpm dev`
- User runs `pnpm dev` manually in their terminal

## Git Workflow

1. Create feature branch before starting work
2. Commit logical changes separately
3. Confirm with user before committing
4. **Never rebase, never amend, never force push**
