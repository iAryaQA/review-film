"use client";

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { GenreCount } from "@/lib/types";

const COLORS = [
  "#ef4444", "#f97316", "#eab308", "#22c55e",
  "#06b6d4", "#6366f1", "#ec4899", "#a855f7",
];

interface GenrePieChartProps {
  data: GenreCount[];
  totalMovies: number;
  totalWatchlist: number;
  totalWatching: number;
  totalCompleted: number;
  totalFavorites: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: { name: string; value: number; payload: GenreCount }[];
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0];
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 shadow-xl">
      <p className="text-white text-sm font-medium">{name}</p>
      <p className="text-slate-300 text-xs">{value} film</p>
    </div>
  );
}

export function GenrePieChart({
  data,
  totalMovies,
  totalWatchlist,
  totalWatching,
  totalCompleted,
  totalFavorites,
}: GenrePieChartProps) {
  if (!data.length) {
    return (
      <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-4 flex items-center justify-center h-24 text-slate-500 text-sm">
        Belum ada film untuk ditampilkan
      </div>
    );
  }

  const summaryItems = [
    { label: "Total",      value: totalMovies,    color: "text-red-400" },
    { label: "Watchlist",  value: totalWatchlist,  color: "text-blue-400" },
    { label: "Watching",   value: totalWatching,   color: "text-yellow-400" },
    { label: "Completed",  value: totalCompleted,  color: "text-emerald-400" },
    { label: "Favorites",  value: totalFavorites,  color: "text-pink-400" },
  ];

  return (
    <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-4">
      <div className="flex flex-col lg:flex-row gap-4 items-center">
        {/* Pie chart */}
        <div className="w-full lg:w-72 shrink-0">
          <p className="text-sm font-medium text-slate-300 mb-1">Genre Breakdown</p>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
                dataKey="count"
                nameKey="genre"
              >
                {data.map((_, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} stroke="transparent" />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Right side: stats + legend */}
        <div className="flex-1 w-full space-y-4">
          {/* Summary row */}
          <div className="grid grid-cols-5 gap-2">
            {summaryItems.map((item) => (
              <div key={item.label} className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-3 text-center">
                <p className={`text-xl font-bold ${item.color}`}>{item.value}</p>
                <p className="text-slate-400 text-xs mt-0.5">{item.label}</p>
              </div>
            ))}
          </div>

          {/* Genre legend */}
          <div className="flex flex-wrap gap-x-3 gap-y-1.5">
            {data.map((item, index) => (
              <div key={item.genre} className="flex items-center gap-1.5 text-xs text-slate-300">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                {item.genre}
                <span className="text-slate-500">({item.count})</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
