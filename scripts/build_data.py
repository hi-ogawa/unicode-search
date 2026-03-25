#!/usr/bin/env python3
"""Build unified Unicode search data from multiple sources.

Reads:
  data/sources/UnicodeData.txt
  data/sources/Blocks.txt
  data/sources/unicode-latex/src/latex.ts
  data/sources/en.xml (CLDR annotations)

Outputs:
  data/unicode-search.json
"""

import json
import re
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ROOT / "data" / "sources"
OUTPUT = ROOT / "data" / "unicode-search.json"

# Block name → sidebar category mapping
BLOCK_TO_CATEGORY = {
    # Arrows
    "Arrows": "Arrows",
    "Supplemental Arrows-A": "Arrows",
    "Supplemental Arrows-B": "Arrows",
    "Supplemental Arrows-C": "Arrows",
    "Miscellaneous Symbols and Arrows": "Arrows",
    # Math
    "Mathematical Operators": "Math",
    "Miscellaneous Mathematical Symbols-A": "Math",
    "Miscellaneous Mathematical Symbols-B": "Math",
    "Supplemental Mathematical Operators": "Math",
    # Greek
    "Greek and Coptic": "Greek",
    "Greek Extended": "Greek",
    # Punctuation
    "General Punctuation": "Punctuation",
    "Supplemental Punctuation": "Punctuation",
    # Currency
    "Currency Symbols": "Currency",
    # Letterlike
    "Letterlike Symbols": "Letterlike",
    # Numbers
    "Number Forms": "Numbers",
    "Superscripts and Subscripts": "Numbers",
    "Enclosed Alphanumerics": "Numbers",
    "Enclosed Alphanumeric Supplement": "Numbers",
    # Box Drawing
    "Box Drawing": "Box Drawing",
    "Block Elements": "Box Drawing",
    # Geometric
    "Geometric Shapes": "Geometric",
    "Geometric Shapes Extended": "Geometric",
    # Symbols
    "Miscellaneous Symbols": "Symbols",
    "Dingbats": "Symbols",
    "Miscellaneous Technical": "Symbols",
    "Ornamental Dingbats": "Symbols",
    "Control Pictures": "Symbols",
    "Optical Character Recognition": "Symbols",
    "Yijing Hexagram Symbols": "Symbols",
    # Latin
    "Latin-1 Supplement": "Latin",
    "Latin Extended-A": "Latin",
    "Latin Extended-B": "Latin",
    "Latin Extended Additional": "Latin",
    "IPA Extensions": "Latin",
    "Spacing Modifier Letters": "Latin",
    "Phonetic Extensions": "Latin",
    "Phonetic Extensions Supplement": "Latin",
    # Math Alphanumeric (blackboard bold, fraktur, script)
    "Mathematical Alphanumeric Symbols": "Math Alphanumeric",
    # Emoji blocks
    "Emoticons": "Emoji",
    "Miscellaneous Symbols and Pictographs": "Emoji",
    "Supplemental Symbols and Pictographs": "Emoji",
    "Symbols and Pictographs Extended-A": "Emoji",
    "Transport and Map Symbols": "Emoji",
    # Playing cards, mahjong, dominos
    "Mahjong Tiles": "Symbols",
    "Domino Tiles": "Symbols",
    "Playing Cards": "Symbols",
    # Braille
    "Braille Patterns": "Symbols",
    # Musical
    "Musical Symbols": "Symbols",
    # Combining marks (useful subset)
    "Combining Diacritical Marks": "Combining",
    "Combining Diacritical Marks for Symbols": "Combining",
    # CJK punctuation (useful subset)
    "CJK Symbols and Punctuation": "Punctuation",
    # Alchemical
    "Alchemical Symbols": "Symbols",
    # Chess
    "Chess Symbols": "Symbols",
    # Enclosed ideographic
    "Enclosed Ideographic Supplement": "Symbols",
    # Legacy computing
    "Symbols for Legacy Computing": "Symbols",
    "Symbols for Legacy Computing Supplement": "Symbols",
    "Miscellaneous Symbols Supplement": "Symbols",
}


def parse_blocks() -> list[tuple[int, int, str]]:
    """Parse Blocks.txt into (start, end, block_name) tuples."""
    blocks = []
    for line in (SOURCES / "Blocks.txt").read_text().splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        # Format: 0000..007F; Basic Latin
        m = re.match(r"([0-9A-F]+)\.\.([0-9A-F]+);\s*(.+)", line)
        if m:
            blocks.append((int(m.group(1), 16), int(m.group(2), 16), m.group(3).strip()))
    return blocks


def cp_to_block(cp: int, blocks: list[tuple[int, int, str]]) -> str | None:
    """Look up block name for a codepoint."""
    for start, end, name in blocks:
        if start <= cp <= end:
            return name
    return None


def parse_all_names() -> dict[int, str]:
    """Parse UnicodeData.txt into a full cp → name lookup (unfiltered)."""
    names = {}
    for line in (SOURCES / "UnicodeData.txt").read_text().splitlines():
        fields = line.split(";")
        cp = int(fields[0], 16)
        name = fields[1]
        old_name = fields[10]
        if name.startswith("<"):
            if name == "<control>" and old_name:
                name = old_name
            else:
                continue
        names[cp] = name.lower()
    return names


def parse_unicode_data(
    blocks: list[tuple[int, int, str]], all_names: dict[int, str]
) -> dict[int, dict]:
    """Parse UnicodeData.txt, filtering to relevant blocks only."""
    entries = {}
    for line in (SOURCES / "UnicodeData.txt").read_text().splitlines():
        fields = line.split(";")
        cp = int(fields[0], 16)
        name = fields[1]
        old_name = fields[10]

        # Skip range entries (CJK, Hangul, etc.)
        if name.startswith("<"):
            # Use old name for control chars
            if name == "<control>" and old_name:
                name = old_name
            else:
                continue

        block_name = cp_to_block(cp, blocks)
        if not block_name:
            continue
        category = BLOCK_TO_CATEGORY.get(block_name)
        if not category:
            continue

        entries[cp] = {
            "cp": f"U+{cp:04X}",
            "char": chr(cp),
            "name": name.lower(),
            "category": category,
            "keywords": [],
            "latex": [],
        }
        # Add old name tokens as extra keywords if different
        if old_name and old_name.lower() != name.lower():
            entries[cp]["keywords"].extend(old_name.lower().split())

    return entries


def parse_latex() -> dict[str, list[str]]:
    """Parse unicode-latex src/latex.ts into char → [commands] reverse map."""
    latex_file = SOURCES / "unicode-latex" / "src" / "latex.ts"
    content = latex_file.read_text()
    reverse_map: dict[str, list[str]] = {}
    # Match entries like: '\\alpha': 'α',
    for m in re.finditer(r"'(\\\\[^']+)'\s*:\s*'([^']*)'", content):
        cmd = m.group(1).replace("\\\\", "\\")
        char = m.group(2)
        if char:
            reverse_map.setdefault(char, []).append(cmd)
    return reverse_map


def parse_cldr() -> dict[str, dict]:
    """Parse CLDR en.xml into char → {keywords: [...], tts: str}."""
    tree = ET.parse(SOURCES / "en.xml")
    root = tree.getroot()
    annotations: dict[str, dict] = {}
    for ann in root.iter("annotation"):
        cp_attr = ann.get("cp", "")
        if not cp_attr:
            continue
        entry = annotations.setdefault(cp_attr, {"keywords": [], "tts": ""})
        if ann.get("type") == "tts":
            entry["tts"] = ann.text.strip() if ann.text else ""
        else:
            # Keywords are pipe-separated
            if ann.text:
                entry["keywords"] = [k.strip() for k in ann.text.split("|") if k.strip()]
    return annotations


def build():
    print("Parsing Blocks.txt...")
    blocks = parse_blocks()

    print("Parsing UnicodeData.txt (full name lookup)...")
    all_names = parse_all_names()

    print("Parsing UnicodeData.txt (filtered)...")
    entries = parse_unicode_data(blocks, all_names)

    print(f"  {len(entries)} codepoints from relevant blocks")

    print("Parsing unicode-latex...")
    latex_map = parse_latex()
    latex_matched = 0
    latex_added = 0
    for char, commands in latex_map.items():
        # Find matching entry by character
        cp = ord(char) if len(char) == 1 else None
        if cp and cp in entries:
            entries[cp]["latex"] = commands
            latex_matched += 1
        elif cp:
            # LaTeX entry not in our filtered set — add with name from full lookup
            entries[cp] = {
                "cp": f"U+{cp:04X}",
                "char": char,
                "name": all_names.get(cp, ""),
                "category": "LaTeX",
                "keywords": [],
                "latex": commands,
            }
            latex_added += 1
    print(f"  {latex_matched} matched existing entries, {latex_added} added as LaTeX-only")

    print("Parsing CLDR en.xml...")
    cldr = parse_cldr()
    cldr_matched = 0
    cldr_added = 0
    for char, data in cldr.items():
        # CLDR cp is the actual character(s)
        if len(char) == 1:
            cp = ord(char)
        else:
            # Multi-codepoint sequence (ZWJ etc.) — skip for now
            continue

        if cp in entries:
            # Merge CLDR data
            if data["tts"]:
                entries[cp]["name"] = data["tts"]
            if data["keywords"]:
                existing = set(entries[cp]["keywords"])
                for kw in data["keywords"]:
                    if kw.lower() not in {e.lower() for e in existing}:
                        entries[cp]["keywords"].append(kw)
            cldr_matched += 1
        else:
            # CLDR-only entry (emoji not in our block filter)
            block_name = cp_to_block(cp, blocks)
            category = BLOCK_TO_CATEGORY.get(block_name, "") if block_name else ""
            if not category:
                category = "Emoji"  # Default for CLDR entries without block match
            entries[cp] = {
                "cp": f"U+{cp:04X}",
                "char": char,
                "name": data.get("tts", ""),
                "category": category,
                "keywords": data.get("keywords", []),
                "latex": [],
            }
            cldr_added += 1

    print(f"  {cldr_matched} matched existing entries, {cldr_added} added as CLDR-only")

    # Sort by codepoint
    result = [entries[cp] for cp in sorted(entries.keys())]

    # Stats
    categories = {}
    for e in result:
        categories[e["category"]] = categories.get(e["category"], 0) + 1
    print(f"\nTotal entries: {len(result)}")
    print("By category:")
    for cat, count in sorted(categories.items(), key=lambda x: -x[1]):
        print(f"  {cat}: {count}")

    # Write output
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps(result, ensure_ascii=False, indent=None))
    size_kb = OUTPUT.stat().st_size / 1024
    print(f"\nWritten to {OUTPUT} ({size_kb:.0f} KB)")


if __name__ == "__main__":
    build()
