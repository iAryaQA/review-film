"use client";

import { CollectionData } from "@/lib/types";
import { Library, Film, Pencil, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface CollectionCardProps {
  collection: CollectionData;
  onDelete: (id: string) => void;
  onRename: (id: string, currentName: string) => void;
}

export function CollectionCard({ collection, onDelete, onRename }: CollectionCardProps) {
  const coverUrl = collection.coverMovie?.posterUrl ?? null;
  const count = collection._count?.movies ?? 0;

  return (
    <div className="group relative bg-slate-800/50 rounded-xl border border-slate-700/50 overflow-hidden hover:border-slate-600 transition-colors">
      <Link href={`/collections/${collection.id}`} className="block">
        {/* Cover */}
        <div className="aspect-[3/2] relative overflow-hidden bg-slate-900">
          {coverUrl ? (
            <Image src={coverUrl} alt={collection.name} fill unoptimized className="object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900">
              <Library size={40} className="text-slate-600" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
          <div className="absolute bottom-2 left-3 right-3">
            <h3 className="text-white font-semibold text-sm leading-tight line-clamp-1">
              {collection.name}
            </h3>
            <p className="text-slate-300 text-xs mt-0.5 flex items-center gap-1">
              <Film size={11} /> {count} film
            </p>
          </div>
        </div>
      </Link>

      {/* Actions */}
      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => { e.preventDefault(); onRename(collection.id, collection.name); }}
          className="p-1.5 rounded-lg bg-black/50 backdrop-blur-sm hover:bg-black/70 transition-colors"
        >
          <Pencil size={13} className="text-white" />
        </button>
        <button
          onClick={(e) => { e.preventDefault(); onDelete(collection.id); }}
          className="p-1.5 rounded-lg bg-black/50 backdrop-blur-sm hover:bg-red-600/80 transition-colors"
        >
          <Trash2 size={13} className="text-white" />
        </button>
      </div>
    </div>
  );
}
