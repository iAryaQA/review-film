"use client";

import { MovieData } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";
import { CategoryBadge } from "./CategoryBadge";
import { StarRatingDisplay } from "./StarRating";
import { Heart, Film } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { parseGenres } from "@/lib/genres";

interface MovieCardProps {
  movie: MovieData;
  onToggleFavorite?: (id: string) => void;
}

export function MovieCard({ movie, onToggleFavorite }: MovieCardProps) {
  return (
    <div className="group relative bg-slate-800/50 rounded-xl border border-slate-700/50 overflow-hidden hover:border-slate-600 transition-all duration-300 hover:shadow-xl hover:shadow-black/20">
      <Link href={`/movies/${movie.id}`}>
        <div className="aspect-[2/3] relative overflow-hidden bg-slate-900">
          {movie.posterUrl ? (
            <Image
              src={movie.posterUrl}
              alt={movie.title}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
              unoptimized
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900">
              <Film size={48} className="text-slate-600" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
          <div className="absolute top-2 left-2">
            <StatusBadge status={movie.status} />
          </div>
          {onToggleFavorite && (
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onToggleFavorite(movie.id);
              }}
              className="absolute top-2 right-2 p-1.5 rounded-full bg-black/50 backdrop-blur-sm transition-colors hover:bg-black/70"
            >
              <Heart
                size={16}
                className={
                  movie.isFavorite
                    ? "fill-red-500 text-red-500"
                    : "text-white/70"
                }
              />
            </button>
          )}
          <div className="absolute bottom-0 left-0 right-0 p-3">
            <h3 className="text-white font-semibold text-sm leading-tight line-clamp-2">
              {movie.title}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              {movie.year && (
                <span className="text-slate-400 text-xs">{movie.year}</span>
              )}
              {(() => {
                const genres = parseGenres(movie.genre);
                return genres.length ? (
                  <span className="text-slate-500 text-xs truncate">· {genres.slice(0, 2).join(", ")}{genres.length > 2 ? " +" + (genres.length - 2) : ""}</span>
                ) : null;
              })()}
            </div>
          </div>
        </div>
      </Link>
      <div className="p-3 space-y-2">
        {movie.starRating && (
          <StarRatingDisplay rating={movie.starRating} size={14} />
        )}
        {movie.categoryRating && <CategoryBadge category={movie.categoryRating} />}
      </div>
    </div>
  );
}
