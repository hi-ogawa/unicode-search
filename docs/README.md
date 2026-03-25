# unicode-search

Quick Unicode, symbol, and emoji search SPA for day-to-day dev writing.

## concept

Single search box that matches across:

- unicode character names ("arrow", "check", "star")
- latex commands (`\alpha`, `\to`, `\infty`)
- emoji keywords ("smile", "thumbs up")

Click/Enter to copy character to clipboard. That's it.

## inspiration

- [amp-what.com](https://www.amp-what.com/) - instant keyword search across Unicode
- [JoyPixels emoji keyboard](https://chromewebstore.google.com/detail/emoji-keyboard-by-joypixe/ipdjnhgkpapgippgcgkfcbpdpcgifncb) - browse-by-category, quick copy
- [unicode-latex](https://github.com/JuliaEditorSupport/unicode-latex) - LaTeX command to Unicode mapping

## design

- SPA, no backend, all data client-side
- single search input, always focused
- results appear as you type (client-side filtering)
- click or enter to copy character
- category sidebar for browsing (arrows, math, emoji, etc.)
- data: unicode names + latex mappings + emoji keywords from reference sources

## data

### target structure

```json
{
  "char": "α",
  "cp": "U+03B1",
  "name": "greek small letter alpha",
  "category": "greek",
  "keywords": ["alpha", "greek"],
  "latex": ["\\alpha"]
}
```

field → feature mapping:

| field      | search                                              | display                                        | browse                    | copy               |
| ---------- | --------------------------------------------------- | ---------------------------------------------- | ------------------------- | ------------------ |
| `char`     |                                                     | primary (the glyph)                            |                           | the thing you copy |
| `cp`       | by codepoint ("U+03B1")                             | secondary (useful for invisible/similar chars) |                           |                    |
| `name`     | primary text match ("arrow", "alpha")               | label under the glyph                          |                           |                    |
| `category` |                                                     |                                                | powers sidebar categories |                    |
| `keywords` | additional terms not in name (emoji tags, synonyms) |                                                |                           |                    |
| `latex`    | match LaTeX commands (`\alpha`)                     | shown as hint for math users                   |                           |                    |

- **search** matches query against `name` + `keywords` + `latex` + `cp`
- **display** shows `char` prominently, with `name`, `cp`, `latex` as secondary info
- **browse** uses `category` to group results in sidebar
- **copy** always copies `char` to clipboard

note: `char` and `cp` are fully derivable from each other via `String.fromCodePoint()` / `codePointAt()`. works correctly for surrogate pairs (U+10000+ like emoji). keeping both for convenience — `cp` is the natural key from source data, `char` is precomputed for display/copy.

### data sources (local: `data/sources/`)

1. **UnicodeData.txt** — Unicode consortium character database
   - url: https://www.unicode.org/Public/UNIDATA/UnicodeData.txt
   - 40,575 lines, semicolon-delimited, 15 fields per line
   - useful fields: name (field 1), old name (field 10), General Category (field 2)
   - quirks: control chars use `<control>` as name (real name in field 10); CJK/Hangul use range entries (First/Last pairs, not individual lines); no Block info

2. **Blocks.txt** — Unicode block assignments (code point ranges → block names)
   - url: https://unicode.org/Public/UCD/latest/ucd/Blocks.txt
   - needed because UnicodeData.txt has no block info
   - format: `start..end; Block Name` (e.g. `2190..21FF; Arrows`)

3. **unicode-latex/** — LaTeX command to Unicode mappings (shallow clone)
   - repo: https://github.com/JuliaEditorSupport/unicode-latex
   - data file: `src/latex.ts` — single TS object, 2,548 entries
   - format: `'\command': 'char'` — simple key-value, easy to parse
   - covers: greek, arrows, math, relations, super/subscripts, blackboard bold, fraktur, fractions, misc
   - quirks: some multi-codepoint values (base + combining mark); duplicate targets (`\to` and `\rightarrow` both → `→`)

4. **en.xml** — Unicode CLDR annotations (English)
   - url: https://raw.githubusercontent.com/unicode-org/cldr/main/common/annotations/en.xml
   - 1,967 unique codepoints, each with two entries: keywords (pipe-separated) + tts short name
   - covers: emoji (rich keywords, includes slang like "idk", "smh") + some non-emoji (punctuation, math, currency — sparser keywords)
   - does NOT cover all emoji — derived ZWJ combos are in a separate file
   - no category/group info — just flat list

### analysis: source → field mapping

| target field | source                                                                              | extraction                                        |
| ------------ | ----------------------------------------------------------------------------------- | ------------------------------------------------- |
| `cp`         | UnicodeData.txt field 0                                                             | hex string, prefix with `U+`                      |
| `char`       | derived from `cp`                                                                   | `String.fromCodePoint()`                          |
| `name`       | UnicodeData.txt field 1; CLDR tts overrides for emoji                               | fall back to field 10 for `<control>` chars       |
| `keywords`   | CLDR keywords (emoji + some symbols); for non-CLDR chars, tokenize the Unicode name | merge both sources                                |
| `latex`      | unicode-latex `src/latex.ts`                                                        | reverse map: char → [commands]                    |
| `category`   | Blocks.txt (block name) as primary grouping                                         | curate ~15-20 sidebar categories from block names |

### gaps and decisions

1. **scope filtering** — UnicodeData.txt has 40k lines but expands to ~150k with ranges. most useless (CJK ideographs alone = 20k+). strategy: include only blocks relevant to dev writing, skip CJK/Hangul/surrogates/private-use/ancient scripts.

2. **category taxonomy** — Blocks.txt has ~330 blocks. group into ~15 sidebar categories by merging related blocks:

   | sidebar category  | blocks included                                                                                                 |
   | ----------------- | --------------------------------------------------------------------------------------------------------------- |
   | Arrows            | Arrows, Supplemental Arrows-A/B/C, Misc Symbols and Arrows                                                      |
   | Math              | Mathematical Operators, Misc Mathematical Symbols-A/B, Supplemental Mathematical Operators                      |
   | Greek             | Greek and Coptic                                                                                                |
   | Punctuation       | General Punctuation, Supplemental Punctuation                                                                   |
   | Currency          | Currency Symbols                                                                                                |
   | Letterlike        | Letterlike Symbols                                                                                              |
   | Numbers           | Number Forms, Superscripts and Subscripts, Enclosed Alphanumerics                                               |
   | Box Drawing       | Box Drawing, Block Elements                                                                                     |
   | Geometric         | Geometric Shapes, Geometric Shapes Extended                                                                     |
   | Symbols           | Miscellaneous Symbols, Dingbats, Miscellaneous Technical                                                        |
   | Latin             | Latin-1 Supplement, Latin Extended-A/B (accented chars, special chars)                                          |
   | Math Alphanumeric | Mathematical Alphanumeric Symbols (blackboard bold, fraktur, script)                                            |
   | Emoji - Faces     | Emoticons                                                                                                       |
   | Emoji - Objects   | Miscellaneous Symbols and Pictographs, Supplemental Symbols and Pictographs, Symbols and Pictographs Extended-A |
   | Emoji - Travel    | Transport and Map Symbols                                                                                       |

3. **emoji ZWJ sequences** — skip derived ZWJ combos (skin tone + gender). base emoji from CLDR en.xml are enough.

4. **multi-codepoint latex entries** — include as-is (~8 entries). they render as single glyphs and are useful.

### build plan: data pipeline

write a build script that:

1. parse UnicodeData.txt — extract cp, name (field 1, fallback field 10), general category (field 2). skip range entries (CJK/Hangul).
2. parse Blocks.txt — build cp-range → block-name lookup. map block names to sidebar categories.
3. parse unicode-latex `src/latex.ts` — build reverse map: char → [latex commands].
4. parse CLDR en.xml — extract cp → {keywords, tts name}. for entries with CLDR data, use tts as name (better than UnicodeData for emoji).
5. filter: only include codepoints whose block maps to one of the sidebar categories above.
6. merge: for each included codepoint, combine all sources into target structure.
7. output: single JSON file ready for the SPA to consume.

## tech

- TBD (leaning lightweight: single HTML or Preact)
- static JSON data files bundled in
