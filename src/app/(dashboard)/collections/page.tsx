"use client";

import { useCallback, useEffect, useState } from "react";
import { CollectionData } from "@/lib/types";
import { CollectionCard } from "@/components/CollectionCard";
import { ConfirmModal } from "@/components/Modal";
import { useToast } from "@/components/Toast";
import { Library, Plus, X } from "lucide-react";

export default function CollectionsPage() {
  const [collections, setCollections] = useState<CollectionData[]>([]);
  const [loading, setLoading]         = useState(true);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newName, setNewName]         = useState("");
  const [creating, setCreating]       = useState(false);
  const [renameId, setRenameId]       = useState<string | null>(null);
  const [renameName, setRenameName]   = useState("");
  const [renaming, setRenaming]       = useState(false);
  const [deleteId, setDeleteId]       = useState<string | null>(null);
  const { addToast } = useToast();

  const fetchCollections = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/collections");
      if (res.ok) setCollections(await res.json());
    } catch {
      addToast("Gagal memuat collections", "error");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => { fetchCollections(); }, [fetchCollections]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const res = await fetch("/api/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        addToast(`Collection "${data.name}" dibuat`);
        setNewName("");
        setCreateModalOpen(false);
        fetchCollections();
      } else {
        addToast(data.error || "Gagal membuat collection", "error");
      }
    } catch {
      addToast("Gagal membuat collection", "error");
    } finally {
      setCreating(false);
    }
  };

  const handleRename = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameId || !renameName.trim()) return;
    setRenaming(true);
    try {
      const res = await fetch(`/api/collections/${renameId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: renameName.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        addToast("Collection diperbarui");
        setRenameId(null);
        fetchCollections();
      } else {
        addToast(data.error || "Gagal mengubah nama", "error");
      }
    } catch {
      addToast("Gagal mengubah nama", "error");
    } finally {
      setRenaming(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      const res = await fetch(`/api/collections/${deleteId}`, { method: "DELETE" });
      if (res.ok) {
        addToast("Collection dihapus");
        setDeleteId(null);
        fetchCollections();
      } else {
        addToast("Gagal menghapus collection", "error");
      }
    } catch {
      addToast("Gagal menghapus collection", "error");
    }
  };

  const deleteTarget = collections.find((c) => c.id === deleteId);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Collections</h1>
          <p className="text-slate-400 text-sm mt-1">Kelompokkan film ke dalam koleksi</p>
        </div>
        <button
          onClick={() => setCreateModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus size={16} />
          New Collection
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-slate-400 flex items-center gap-2">
            <div className="w-5 h-5 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
            Loading...
          </div>
        </div>
      ) : collections.length === 0 ? (
        <div className="text-center py-20">
          <Library size={48} className="mx-auto text-slate-600 mb-4" />
          <h3 className="text-lg font-medium text-slate-400 mb-2">Belum ada collection</h3>
          <p className="text-slate-500 mb-4">Buat collection untuk mengelompokkan film favoritmu</p>
          <button
            onClick={() => setCreateModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg transition-colors"
          >
            <Plus size={16} />
            New Collection
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {collections.map((col) => (
            <CollectionCard
              key={col.id}
              collection={col}
              onDelete={(id) => setDeleteId(id)}
              onRename={(id, name) => { setRenameId(id); setRenameName(name); }}
            />
          ))}
        </div>
      )}

      {/* Create Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setCreateModalOpen(false)} />
          <div className="relative bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-6 w-full max-w-sm mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">New Collection</h3>
              <button onClick={() => setCreateModalOpen(false)} className="text-slate-400 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <input
                autoFocus
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nama collection"
                className="w-full px-4 py-2.5 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/50"
              />
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={creating || !newName.trim()}
                  className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-medium rounded-lg transition-colors"
                >
                  {creating ? "Creating..." : "Create"}
                </button>
                <button type="button" onClick={() => setCreateModalOpen(false)} className="px-4 py-2.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Rename Modal */}
      {renameId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setRenameId(null)} />
          <div className="relative bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-6 w-full max-w-sm mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">Rename Collection</h3>
              <button onClick={() => setRenameId(null)} className="text-slate-400 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleRename} className="space-y-4">
              <input
                autoFocus
                type="text"
                value={renameName}
                onChange={(e) => setRenameName(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500/50"
              />
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={renaming || !renameName.trim()}
                  className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-medium rounded-lg transition-colors"
                >
                  {renaming ? "Saving..." : "Save"}
                </button>
                <button type="button" onClick={() => setRenameId(null)} className="px-4 py-2.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      <ConfirmModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Hapus Collection"
        message={`Hapus "${deleteTarget?.name}"? Film-film di dalamnya tidak akan ikut terhapus.`}
        confirmLabel="Hapus"
      />
    </div>
  );
}
