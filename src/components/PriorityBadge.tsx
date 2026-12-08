"use client";

import { WatchPriority } from "@prisma/client";

const CONFIG: Record<WatchPriority, { label: string; className: string }> = {
  HIGH:   { label: "High",   className: "bg-red-600/20 text-red-400 border-red-600/30" },
  MEDIUM: { label: "Medium", className: "bg-amber-600/20 text-amber-400 border-amber-600/30" },
  LOW:    { label: "Low",    className: "bg-slate-600/40 text-slate-400 border-slate-600/50" },
};

interface PriorityBadgeProps {
  priority: WatchPriority;
  size?: "sm" | "md";
}

export function PriorityBadge({ priority, size = "sm" }: PriorityBadgeProps) {
  const { label, className } = CONFIG[priority];
  return (
    <span
      className={`inline-flex items-center border font-medium rounded-full ${className} ${
        size === "sm" ? "px-1.5 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs"
      }`}
    >
      {label}
    </span>
  );
}
