"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  rating: number | null;
  onChange?: (rating: number) => void;
  readonly?: boolean;
  size?: number;
}

export function StarRating({
  rating,
  onChange,
  readonly = false,
  size = 20,
}: StarRatingProps) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          onClick={() => onChange?.(star)}
          className={cn(
            "transition-colors",
            readonly ? "cursor-default" : "cursor-pointer hover:scale-110"
          )}
        >
          <Star
            size={size}
            className={cn(
              "transition-colors",
              rating && star <= rating
                ? "fill-amber-400 text-amber-400"
                : "fill-none text-slate-600"
            )}
          />
        </button>
      ))}
    </div>
  );
}

export function StarRatingDisplay({
  rating,
  size = 16,
}: {
  rating: number | null;
  size?: number;
}) {
  if (!rating) return null;
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={
            star <= rating
              ? "fill-amber-400 text-amber-400"
              : "fill-none text-slate-600"
          }
        />
      ))}
      <span className="text-sm text-slate-400 ml-1">{rating}/5</span>
    </div>
  );
}
