import {
  startTransition,
  useDeferredValue,
  useEffect,
  useRef,
  useState,
} from "react";
import { CategorySidebar } from "./components/category-sidebar";
import { ResultList } from "./components/result-list";
import { SearchBar } from "./components/search-bar";
import { copyText } from "./lib/clipboard";
import {
  DATASET_PATH,
  filterEntries,
  getCategoryCounts,
  loadEntries,
  type CategoryCount,
  type PreparedEntry,
} from "./lib/search";

type LoadState =
  | { status: "loading" }
  | { status: "ready"; entries: PreparedEntry[]; categories: CategoryCount[] }
  | { status: "error"; message: string };

export function App() {
  const [loadState, setLoadState] = useState<LoadState>({ status: "loading" });
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedCp, setCopiedCp] = useState<string | null>(null);
  const [copyMessage, setCopyMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;

    void loadEntries(DATASET_PATH)
      .then((entries) => {
        if (cancelled) {
          return;
        }

        setLoadState({
          status: "ready",
          entries,
          categories: getCategoryCounts(entries),
        });
      })
      .catch((error: unknown) => {
        if (cancelled) {
          return;
        }

        const message =
          error instanceof Error ? error.message : "Unknown load failure";
        setLoadState({
          status: "error",
          message,
        });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const deferredQuery = useDeferredValue(query);
  const entries = loadState.status === "ready" ? loadState.entries : [];
  const filteredEntries = filterEntries(
    entries,
    deferredQuery,
    selectedCategory,
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [deferredQuery, selectedCategory]);

  useEffect(() => {
    if (activeIndex >= filteredEntries.length) {
      setActiveIndex(filteredEntries.length === 0 ? 0 : filteredEntries.length - 1);
    }
  }, [activeIndex, filteredEntries.length]);

  useEffect(() => {
    if (!copiedCp) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setCopiedCp(null);
      setCopyMessage(null);
    }, 1400);

    return () => window.clearTimeout(timeout);
  }, [copiedCp]);

  const activeEntry = filteredEntries[activeIndex] ?? null;

  async function handleCopy(entry: PreparedEntry) {
    try {
      await copyText(entry.char);
      setCopiedCp(entry.cp);
      setCopyMessage(`${entry.char} copied`);
      inputRef.current?.focus();
    } catch {
      setCopyMessage("Clipboard blocked");
    }
  }

  function handleInputChange(nextQuery: string) {
    startTransition(() => {
      setQuery(nextQuery);
    });
  }

  function handleMove(direction: 1 | -1) {
    if (filteredEntries.length === 0) {
      return;
    }

    setActiveIndex((currentIndex) => {
      const nextIndex = currentIndex + direction;
      if (nextIndex < 0) {
        return filteredEntries.length - 1;
      }
      if (nextIndex >= filteredEntries.length) {
        return 0;
      }
      return nextIndex;
    });
  }

  function handleCategoryChange(category: string | null) {
    setSelectedCategory(category);
    inputRef.current?.focus();
  }

  return (
    <div className="min-h-screen bg-[var(--surface-0)] text-[var(--ink-1)]">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(255,208,122,0.18),_transparent_34%),radial-gradient(circle_at_bottom_right,_rgba(73,112,255,0.14),_transparent_32%),linear-gradient(180deg,_rgba(255,255,255,0.84),_rgba(247,244,238,0.96))]" />
      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
        <header className="mb-4 rounded-[28px] border border-[var(--line-soft)] bg-[var(--surface-glass)] px-4 py-4 shadow-[0_18px_60px_rgba(32,24,14,0.08)] backdrop-blur md:px-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="mb-2 text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-[var(--ink-3)]">
                Unicode Search
              </p>
              <h1 className="text-3xl font-semibold tracking-[-0.04em] text-[var(--ink-1)] sm:text-4xl">
                Symbols, emoji, and LaTeX shortcuts for writing-heavy work.
              </h1>
            </div>
            <div className="rounded-2xl border border-[var(--line-soft)] bg-[var(--surface-raised)] px-4 py-3 text-sm text-[var(--ink-2)] shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]">
              <div>{filteredEntries.length.toLocaleString()} matches</div>
              <div className="text-[var(--ink-3)]">
                {selectedCategory ?? "All categories"}
              </div>
            </div>
          </div>
        </header>

        <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
          <CategorySidebar
            categories={loadState.status === "ready" ? loadState.categories : []}
            selectedCategory={selectedCategory}
            totalCount={entries.length}
            onSelectCategory={handleCategoryChange}
          />

          <main className="flex min-h-[70vh] flex-col rounded-[32px] border border-[var(--line-soft)] bg-[var(--surface-glass)] shadow-[0_24px_80px_rgba(32,24,14,0.08)] backdrop-blur">
            <div className="border-b border-[var(--line-soft)] p-4 sm:p-5">
              <SearchBar
                ref={inputRef}
                query={query}
                activeEntry={activeEntry}
                isLoading={loadState.status === "loading"}
                copyMessage={copyMessage}
                onChange={handleInputChange}
                onMove={handleMove}
                onCopyActive={() => {
                  if (activeEntry) {
                    void handleCopy(activeEntry);
                  }
                }}
              />
            </div>

            {loadState.status === "loading" ? (
              <div className="flex flex-1 items-center justify-center p-8 text-[var(--ink-3)]">
                Loading {DATASET_PATH}...
              </div>
            ) : null}

            {loadState.status === "error" ? (
              <div className="m-4 rounded-3xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                Failed to load dataset: {loadState.message}
              </div>
            ) : null}

            {loadState.status === "ready" ? (
              <ResultList
                entries={filteredEntries}
                activeIndex={activeIndex}
                copiedCp={copiedCp}
                onHover={setActiveIndex}
                onCopy={(entry) => {
                  void handleCopy(entry);
                }}
              />
            ) : null}
          </main>
        </div>
      </div>
    </div>
  );
}
