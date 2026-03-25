import { ResultCard } from "./result-card.tsx";
import type { PreparedEntry } from "../lib/search.ts";

type ResultListProps = {
  entries: PreparedEntry[];
  activeIndex: number;
  copiedCp: string | null;
  onHover: (index: number) => void;
  onCopy: (entry: PreparedEntry) => void;
};

export function ResultList({
  entries,
  activeIndex,
  copiedCp,
  onHover,
  onCopy,
}: ResultListProps) {
  if (entries.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <div className="max-w-md rounded-[28px] border border-dashed border-line-strong bg-surface-raised px-6 py-8 text-center">
          <p className="mb-2 text-lg font-semibold text-ink-1">
            No matches
          </p>
          <p className="text-sm text-ink-3">
            Try a codepoint, a LaTeX command, or a broader keyword like
            &quot;arrow&quot; or &quot;warning&quot;.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-4">
      <div className="grid gap-3">
        {entries.map((entry, index) => (
          <ResultCard
            key={entry.cp}
            entry={entry}
            isActive={index === activeIndex}
            isCopied={entry.cp === copiedCp}
            onHover={() => onHover(index)}
            onCopy={() => onCopy(entry)}
          />
        ))}
      </div>
    </div>
  );
}
