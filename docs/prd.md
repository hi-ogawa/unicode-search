# unicode-search PRD

## Chore

- [x] align tool/config/infra with ytsub-v5
  - [x] tsconfig: adopt `verbatimModuleSyntax`, `noUnusedLocals`, `noUnusedParameters`; drop default-value flags and empty `references`
  - [x] add explicit `.tsx` extensions to all local imports
  - [x] switch `SearchBar` from `forwardRef` to React 19 ref-as-prop
  - [x] simplify Tailwind token bridging so utilities work as `bg-surface-0` instead of `bg-[var(--surface-0)]`
- [x] setup vite-plus (vite, oxfmt, staged)
- [x] bump dependencies to match ytsub-v5 levels (React 19.2.4, TS 6, Vite 8, Tailwind 4.2)
- [ ] deploy SPA on Cloudflare
- [x] check data/unicode-search.json is included in production build (`publicDir: false` + `import.meta.url` asset resolution)
- [ ] add build-data script to repo (`scripts/build_data.py` referenced in MVP but not checked in)
- [ ] add list virtualization for unfiltered "All" view (9k+ DOM nodes)
- [x] setup CLAUDE.md and AGENTS.md

## MVP

- [ ] SPA with single search box, always focused
- [ ] search across name, keywords, latex commands, codepoint
- [ ] results appear as you type (client-side filtering)
- [ ] click or enter to copy character to clipboard
- [ ] category sidebar for browsing
- [ ] data: generated from build pipeline (`python scripts/build_data.py`)

## follow-up

- [ ] optimize JSON payload size (shorten keys, drop empty arrays, category index, drop derivable `char` field — est. 1.3MB → ~700KB)
- [ ] gzip serving for static JSON
