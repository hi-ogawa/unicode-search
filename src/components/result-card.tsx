import type { PreparedEntry } from "../lib/search";

type ResultCardProps = {
  entry: PreparedEntry;
  isActive: boolean;
  isCopied: boolean;
  onHover: () => void;
  onCopy: () => void;
};

export function ResultCard({
  entry,
  isActive,
  isCopied,
  onHover,
  onCopy,
}: ResultCardProps) {
  return (
    <button
      type="button"
      className={[
        "group grid w-full grid-cols-[72px_minmax(0,1fr)] gap-4 rounded-[28px] border px-4 py-4 text-left transition sm:grid-cols-[88px_minmax(0,1fr)_auto]",
        isActive
          ? "border-[var(--accent)] bg-[color-mix(in_oklab,var(--accent)_10%,white)] shadow-[0_14px_40px_rgba(44,90,160,0.12)]"
          : "border-[var(--line-soft)] bg-[var(--surface-raised)] hover:border-[var(--line-strong)] hover:bg-white",
      ].join(" ")}
      onMouseEnter={onHover}
      onFocus={onHover}
      onClick={onCopy}
    >
      <div className="flex h-[72px] w-[72px] items-center justify-center rounded-[22px] border border-[var(--line-soft)] bg-[var(--surface-0)] text-4xl shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] sm:h-[88px] sm:w-[88px] sm:text-5xl">
        <span className="leading-none">{entry.char}</span>
      </div>

      <div className="min-w-0">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[var(--surface-0)] px-2.5 py-1 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-[var(--ink-3)]">
            {entry.category}
          </span>
          <span className="font-mono text-sm text-[var(--ink-3)]">
            {entry.cp}
          </span>
        </div>
        <div className="text-lg font-semibold tracking-[-0.02em] text-[var(--ink-1)]">
          {entry.name}
        </div>
        {entry.latex.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {entry.latex.slice(0, 4).map((command) => (
              <span
                key={command}
                className="rounded-full border border-[var(--line-soft)] bg-[var(--surface-0)] px-2.5 py-1 font-mono text-xs text-[var(--ink-2)]"
              >
                {command}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      <div className="col-span-2 flex items-end justify-between sm:col-span-1 sm:flex-col sm:items-end">
        <div className="text-sm text-[var(--ink-3)]">
          {entry.keywords.length > 0 ? `${entry.keywords.length} keywords` : " "}
        </div>
        <span
          className={[
            "rounded-full px-3 py-1.5 text-sm transition",
            isCopied
              ? "bg-[var(--accent)] text-[var(--accent-ink)]"
              : "border border-[var(--line-soft)] bg-[var(--surface-0)] text-[var(--ink-2)] group-hover:text-[var(--ink-1)]",
          ].join(" ")}
        >
          {isCopied ? "Copied" : "Copy"}
        </span>
      </div>
    </button>
  );
}
