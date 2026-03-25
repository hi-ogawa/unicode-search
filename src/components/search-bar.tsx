import { forwardRef } from "react";
import type { PreparedEntry } from "../lib/search";

type SearchBarProps = {
  query: string;
  activeEntry: PreparedEntry | null;
  isLoading: boolean;
  copyMessage: string | null;
  onChange: (query: string) => void;
  onMove: (direction: 1 | -1) => void;
  onCopyActive: () => void;
};

export const SearchBar = forwardRef<HTMLInputElement, SearchBarProps>(
  function SearchBar(
    {
      query,
      activeEntry,
      isLoading,
      copyMessage,
      onChange,
      onMove,
      onCopyActive,
    },
    ref,
  ) {
    return (
      <div className="space-y-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Search unicode characters</span>
            <input
              ref={ref}
              autoFocus
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              value={query}
              placeholder="Search arrow, sparkles, \\alpha, U+2192..."
              className="w-full rounded-[24px] border border-[var(--line-strong)] bg-[var(--surface-raised)] px-5 py-4 text-base text-[var(--ink-1)] shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] outline-none transition focus:border-[var(--accent)] focus:ring-4 focus:ring-[color-mix(in_oklab,var(--accent)_14%,transparent)]"
              onChange={(event) => {
                onChange(event.currentTarget.value);
              }}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown") {
                  event.preventDefault();
                  onMove(1);
                }

                if (event.key === "ArrowUp") {
                  event.preventDefault();
                  onMove(-1);
                }

                if (event.key === "Enter") {
                  event.preventDefault();
                  onCopyActive();
                }
              }}
            />
          </label>

          <div className="flex items-center gap-2 text-sm text-[var(--ink-3)]">
            <kbd className="rounded-full border border-[var(--line-soft)] bg-[var(--surface-raised)] px-3 py-1 font-mono text-xs tracking-wide">
              ↑↓
            </kbd>
            <span>move</span>
            <kbd className="rounded-full border border-[var(--line-soft)] bg-[var(--surface-raised)] px-3 py-1 font-mono text-xs tracking-wide">
              Enter
            </kbd>
            <span>copy</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-sm">
          <div className="rounded-full border border-[var(--line-soft)] bg-[var(--surface-raised)] px-3 py-1.5 text-[var(--ink-2)]">
            {isLoading
              ? "Loading dataset"
              : activeEntry
                ? `Active: ${activeEntry.name}`
                : "No active result"}
          </div>
          {copyMessage ? (
            <div className="rounded-full bg-[var(--accent)] px-3 py-1.5 text-[var(--accent-ink)]">
              {copyMessage}
            </div>
          ) : null}
        </div>
      </div>
    );
  },
);
