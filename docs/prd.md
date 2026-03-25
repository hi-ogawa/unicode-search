# unicode-search PRD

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
