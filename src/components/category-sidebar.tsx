import type { CategoryCount } from "../lib/search.ts";

type CategorySidebarProps = {
  categories: CategoryCount[];
  selectedCategory: string | null;
  totalCount: number;
  onSelectCategory: (category: string | null) => void;
};

export function CategorySidebar({
  categories,
  selectedCategory,
  totalCount,
  onSelectCategory,
}: CategorySidebarProps) {
  return (
    <aside className="rounded-[32px] border border-line-soft bg-surface-glass p-3 shadow-[0_24px_80px_rgba(32,24,14,0.08)] backdrop-blur lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)] lg:overflow-hidden">
      <div className="mb-3 px-3 pt-2">
        <h2 className="text-sm font-semibold uppercase tracking-[0.22em] text-ink-3">
          Browse
        </h2>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-2 lg:block lg:space-y-2 lg:overflow-y-auto lg:pb-0">
        <CategoryButton
          label="All"
          count={totalCount}
          isActive={selectedCategory === null}
          onClick={() => onSelectCategory(null)}
        />
        {categories.map((category) => (
          <CategoryButton
            key={category.category}
            label={category.category}
            count={category.count}
            isActive={selectedCategory === category.category}
            onClick={() => onSelectCategory(category.category)}
          />
        ))}
      </div>
    </aside>
  );
}

type CategoryButtonProps = {
  label: string;
  count: number;
  isActive: boolean;
  onClick: () => void;
};

function CategoryButton({
  label,
  count,
  isActive,
  onClick,
}: CategoryButtonProps) {
  return (
    <button
      type="button"
      className={[
        "flex min-w-max items-center gap-3 rounded-[22px] border px-4 py-3 text-left transition lg:w-full",
        isActive
          ? "border-accent bg-[color-mix(in_oklab,var(--color-accent)_12%,white)] text-ink-1 shadow-[0_8px_30px_rgba(44,90,160,0.12)]"
          : "border-line-soft bg-surface-raised text-ink-2 hover:border-line-strong hover:text-ink-1",
      ].join(" ")}
      onClick={onClick}
    >
      <span className="truncate">{label}</span>
      <span className="ml-auto rounded-full bg-surface-0 px-2.5 py-1 text-xs text-ink-3">
        {count.toLocaleString()}
      </span>
    </button>
  );
}
