"use client";

import { useId, useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

import { MovieData } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";
import { CategoryBadge } from "./CategoryBadge";
import { StarRatingDisplay } from "./StarRating";
import { PriorityBadge } from "./PriorityBadge";
import { TypeBadge } from "./TypeBadge";
import { Heart, Film, Pencil } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { parseGenres } from "@/lib/genres";


interface MovieCardProps {
  movie: MovieData;
  onToggleFavorite?: (id: string) => void;
}

export function MovieCard({ movie, onToggleFavorite }: MovieCardProps) {
  const root = useRef<HTMLDivElement>(null);
  const heart = useRef<HTMLSpanElement>(null);
  const id = useId();

  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const card = root.current;
    if (!card) return;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    let hovered = false;
    let focused = false;
    const update = () => {
      const active = hovered || focused;
      gsap.to(card, {
        scale: active ? 1.03 : 1,
        boxShadow: active ? "0px 18px 36px rgba(0,0,0,0.4)" : "0px 0px 0px rgba(0,0,0,0)",
        duration: 0.24, ease: "power2.out", overwrite: "auto",
      });
    };
    const enter = () => { hovered = finePointer.matches; update(); };
    const leave = () => { hovered = false; update(); };
    const focus = () => { focused = true; update(); };
    const blur = (event: FocusEvent) => {
      focused = event.relatedTarget instanceof Node && card.contains(event.relatedTarget);
      update();
    };
    const pop = () => {
      if (!heart.current) return;
      gsap.killTweensOf(heart.current);
      gsap.timeline()
        .to(heart.current, { scale: 1.18, duration: 0.11, ease: "power2.out" })
        .to(heart.current, { scale: 1, duration: 0.2, ease: "power2.out" });
    };
    const button = card.querySelector("button");
    card.addEventListener("pointerenter", enter);
    card.addEventListener("pointerleave", leave);
    card.addEventListener("focusin", focus);
    card.addEventListener("focusout", blur);
    button?.addEventListener("click", pop);
    return () => {
      card.removeEventListener("pointerenter", enter);
      card.removeEventListener("pointerleave", leave);
      card.removeEventListener("focusin", focus);
      card.removeEventListener("focusout", blur);
      button?.removeEventListener("click", pop);
    };
  }, { scope: root, dependencies: [Boolean(onToggleFavorite)] });

  return (
    <div ref={root} className="group relative bg-slate-800/50 rounded-xl border border-slate-700/50 overflow-hidden hover:border-slate-600 transition-colors duration-300">
      <Link id={`${id}-details`} href={`/movies/${movie.id}`} className="block focus-visible:outline-2 focus-visible:outline-rose-400">
        <div className="aspect-[2/3] relative overflow-hidden bg-slate-900">
          {movie.posterUrl ? (
            <Image
              src={movie.posterUrl}
              alt={movie.title}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
              unoptimized
              className="object-cover "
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
      <div className="absolute top-2 right-2 flex items-center gap-1">
        <Link
          id={`${id}-edit`}
          href={`/movies/${movie.id}/edit?from=library`}
          onClick={(e) => e.stopPropagation()}
          aria-label={`Edit ${movie.title}`}
          className="w-8 h-8 flex items-center justify-center rounded-full bg-black/50 backdrop-blur-sm transition-colors hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-rose-400"
        >
          <Pencil size={14} className="text-white/70" />
        </Link>
        {onToggleFavorite && (
          <button
            id={`${id}-favorite`}
            type="button"
            aria-label={`${movie.isFavorite ? "Remove from" : "Add to"} favorites: ${movie.title}`}
            aria-pressed={movie.isFavorite}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggleFavorite(movie.id);
            }}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-black/50 backdrop-blur-sm transition-colors hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-rose-400"
          >
            <span ref={heart} className="inline-flex"><Heart
              size={14}
              className={
                movie.isFavorite
                  ? "fill-red-500 text-red-500"
                  : "text-white/70"
              }
            /></span>
          </button>
        )}
      </div>
      <div className="p-3 space-y-2">
        {movie.type && <TypeBadge type={movie.type} />}
        {movie.status === "WATCHLIST" && movie.priority && (
          <PriorityBadge priority={movie.priority} />
        )}
        {movie.starRating && (
          <StarRatingDisplay rating={movie.starRating} size={14} />
        )}
        {movie.categoryRating && <CategoryBadge category={movie.categoryRating} />}
      </div>
    </div>
  );
}
