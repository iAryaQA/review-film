import { ContentType } from "@prisma/client";

const config: Record<ContentType, { label: string; className: string }> = {
  MOVIE:  { label: "Movie",  className: "bg-slate-600/30 text-slate-300 border-slate-600/50" },
  SERIES: { label: "Series", className: "bg-violet-600/20 text-violet-400 border-violet-600/30" },
};

export function TypeBadge({ type }: { type: ContentType }) {
  const { label, className } = config[type];
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium border ${className}`}>
      {label}
    </span>
  );
}
