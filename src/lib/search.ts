export const DATASET_PATH = new URL(
  "../../data/unicode-search.json",
  import.meta.url,
).href;

export type UnicodeEntry = {
  cp: string;
  char: string;
  name: string;
  category: string;
  keywords: string[];
  latex: string[];
};

export type PreparedEntry = UnicodeEntry & {
  searchText: string;
};

export type CategoryCount = {
  category: string;
  count: number;
};

export async function loadEntries(path: string) {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const data = (await response.json()) as UnicodeEntry[];
  return data.map(prepareEntry);
}

export function filterEntries(
  entries: PreparedEntry[],
  query: string,
  selectedCategory: string | null,
) {
  const normalizedQuery = normalize(query);

  return entries.filter((entry) => {
    if (selectedCategory && entry.category !== selectedCategory) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    return entry.searchText.includes(normalizedQuery);
  });
}

export function getCategoryCounts(entries: PreparedEntry[]): CategoryCount[] {
  const counts = new Map<string, number>();

  for (const entry of entries) {
    counts.set(entry.category, (counts.get(entry.category) ?? 0) + 1);
  }

  return [...counts.entries()]
    .map(([category, count]) => ({ category, count }))
    .sort(
      (left, right) =>
        right.count - left.count || left.category.localeCompare(right.category),
    );
}

function prepareEntry(entry: UnicodeEntry): PreparedEntry {
  return {
    ...entry,
    searchText: normalize(
      [entry.name, entry.cp, ...entry.keywords, ...entry.latex].join(" "),
    ),
  };
}

function normalize(value: string) {
  return value.trim().toLowerCase();
}
