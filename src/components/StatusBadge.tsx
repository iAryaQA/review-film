import { MovieStatus } from "@prisma/client";

const statusConfig: Record<MovieStatus, { label: string; color: string }> = {
  WATCHLIST: {
    label: "Watchlist",
    color: "bg-blue-600/20 text-blue-400 border-blue-600/30",
  },
  WATCHING: {
    label: "Watching",
    color: "bg-amber-600/20 text-amber-400 border-amber-600/30",
  },
  DONE: {
    label: "Done",
    color: "bg-emerald-600/20 text-emerald-400 border-emerald-600/30",
  },
};

export function StatusBadge({ status }: { status: MovieStatus }) {
  const config = statusConfig[status];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.color}`}
    >
      {config.label}
    </span>
  );
}
