import { CategoryRating } from "@prisma/client";

const categoryConfig: Record<
  CategoryRating,
  { label: string; color: string }
> = {
  JELEK: {
    label: "Jelek",
    color: "bg-red-600/20 text-red-400 border-red-600/30",
  },
  B_AJA: {
    label: "B aja",
    color: "bg-orange-600/20 text-orange-400 border-orange-600/30",
  },
  BAGUS: {
    label: "Bagus",
    color: "bg-emerald-600/20 text-emerald-400 border-emerald-600/30",
  },
  PEAK: {
    label: "Peak",
    color: "bg-purple-600/20 text-purple-400 border-purple-600/30",
  },
};

export function CategoryBadge({
  category,
}: {
  category: CategoryRating | null;
}) {
  if (!category) return null;
  const config = categoryConfig[category];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.color}`}
    >
      {config.label}
    </span>
  );
}

export const CATEGORY_OPTIONS = Object.entries(categoryConfig).map(
  ([value, { label }]) => ({ value, label })
);
