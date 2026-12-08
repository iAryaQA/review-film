"use client";

import { useState, useCallback, useRef } from "react";
import { X, Upload } from "lucide-react";
import type { ParsedMovie, ImportRow } from "@/lib/import-parser";

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess: (imported: number, skipped: number) => void;
}

type Step = "idle" | "parsing" | "preview" | "importing";

function Spinner({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-4">
      <div className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
      <p className="text-slate-300 text-sm">{label}</p>
    </div>
  );
}

export function ImportModal({ isOpen, onClose, onImportSuccess }: ImportModalProps) {
  const [step, setStep] = useState<Step>("idle");
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const reset = useCallback(() => {
    setStep("idle");
    setRows([]);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  const handleFileChange = useCallback(async (file: File) => {
    setError(null);
    setStep("parsing");

    let parsed: ParsedMovie[];
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/movies/parse", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Terjadi kesalahan saat membaca file.");
        setStep("idle");
        return;
      }
      parsed = data.rows as ParsedMovie[];
    } catch {
      setError("Terjadi kesalahan saat membaca file.");
      setStep("idle");
      return;
    }

    if (parsed.length === 0) {
      setError("Tidak ada baris valid ditemukan dalam file.");
      setStep("idle");
      return;
    }

    // Fetch existing titles to deduplicate
    let existingTitles: Set<string> = new Set();
    try {
      const res = await fetch("/api/movies");
      if (res.ok) {
        const movies: { title: string }[] = await res.json();
        existingTitles = new Set(movies.map((m) => m.title.toLowerCase()));
      }
    } catch {
      // If we can't fetch, just import everything
    }

    const annotated: ImportRow[] = parsed.map((movie) => ({
      ...movie,
      action: existingTitles.has(movie.title.toLowerCase()) ? "skip" : "import",
    }));

    setRows(annotated);
    setStep("preview");
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFileChange(file);
    },
    [handleFileChange]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const file = e.dataTransfer.files?.[0];
      if (file) handleFileChange(file);
    },
    [handleFileChange]
  );

  const handleConfirmImport = useCallback(async () => {
    setError(null);
    setStep("importing");

    const importMovies = rows
      .filter((r) => r.action === "import")
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      .map(({ action: _action, ...movie }) => movie);
    const skipCount = rows.filter((r) => r.action === "skip").length;

    try {
      const res = await fetch("/api/movies/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ movies: importMovies, skipped: skipCount }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Gagal mengimport film.");
        setStep("preview");
        return;
      }

      onImportSuccess(data.imported, data.skipped);
      handleClose();
    } catch {
      setError("Terjadi kesalahan jaringan. Silakan coba lagi.");
      setStep("preview");
    }
  }, [rows, onImportSuccess, handleClose]);

  if (!isOpen) return null;

  const isPreview = step === "preview";
  const importCount = rows.filter((r) => r.action === "import").length;
  const skipCount = rows.filter((r) => r.action === "skip").length;
  const allSkipped = rows.length > 0 && importCount === 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Modal panel */}
      <div
        className={`relative bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-6 w-full mx-4 animate-fade-in transition-all ${
          isPreview ? "max-w-3xl" : "max-w-md"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Import Film</h3>
          <button
            onClick={handleClose}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Step: idle */}
        {step === "idle" && (
          <div>
            {/* Drop zone */}
            <div
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center gap-3 border-2 border-dashed border-slate-600 rounded-lg p-8 cursor-pointer hover:border-red-500 hover:bg-slate-700/40 transition-colors"
            >
              <Upload size={32} className="text-slate-400" />
              <p className="text-slate-300 text-sm text-center">
                Drag &amp; drop file di sini, atau{" "}
                <span className="text-red-400 font-medium">klik untuk memilih</span>
              </p>
              <p className="text-slate-500 text-xs">.xlsx, .xls, .csv</p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                className="hidden"
                onChange={handleInputChange}
              />
            </div>

            {/* Template download */}
            <div className="mt-3 text-center">
              <a
                href="/import-template.xlsx"
                download
                className="text-sm text-red-400 hover:text-red-300 transition-colors"
              >
                Download Template Excel
              </a>
            </div>

            {/* Inline error */}
            {error && (
              <p className="mt-3 text-red-400 text-sm text-center">{error}</p>
            )}

            {/* Footer buttons */}
            <div className="flex justify-end mt-5">
              <button
                onClick={handleClose}
                className="bg-slate-700 hover:bg-slate-600 text-slate-300 px-4 py-2 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Step: parsing */}
        {step === "parsing" && <Spinner label="Parsing file..." />}

        {/* Step: importing */}
        {step === "importing" && <Spinner label="Mengimport film..." />}

        {/* Step: preview */}
        {step === "preview" && (
          <div>
            {/* Summary */}
            <p className="text-slate-300 text-sm mb-3">
              <span className="text-white font-medium">{importCount}</span> film akan diimport,{" "}
              <span className="text-white font-medium">{skipCount}</span> di-skip
            </p>

            {/* All-skipped message */}
            {allSkipped && (
              <p className="text-slate-400 text-sm mb-3 italic">
                Semua film sudah ada di library
              </p>
            )}

            {/* Table */}
            <div className="max-h-96 overflow-y-auto rounded-lg border border-slate-700">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-slate-800 border-b border-slate-700">
                  <tr>
                    <th className="text-slate-400 text-left px-3 py-2 font-medium w-10">No.</th>
                    <th className="text-slate-400 text-left px-3 py-2 font-medium">Title</th>
                    <th className="text-slate-400 text-left px-3 py-2 font-medium w-28">Status</th>
                    <th className="text-slate-400 text-left px-3 py-2 font-medium w-24">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, idx) => (
                    <tr
                      key={idx}
                      className="border-b border-slate-700/50 last:border-0 hover:bg-slate-700/30"
                    >
                      <td className="px-3 py-2 text-slate-400">{idx + 1}</td>
                      <td className="px-3 py-2 text-white">{row.title}</td>
                      <td className="px-3 py-2 text-slate-300">{row.status}</td>
                      <td className="px-3 py-2">
                        {row.action === "import" ? (
                          <span className="inline-block px-2 py-0.5 rounded text-xs font-semibold bg-emerald-600 text-white">
                            IMPORT
                          </span>
                        ) : (
                          <span className="inline-block px-2 py-0.5 rounded text-xs font-semibold bg-slate-600 text-slate-300">
                            SKIP
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Inline error from failed POST */}
            {error && (
              <p className="mt-3 text-red-400 text-sm">{error}</p>
            )}

            {/* Footer buttons */}
            <div className="flex justify-end gap-3 mt-5">
              <button
                onClick={handleClose}
                className="bg-slate-700 hover:bg-slate-600 text-slate-300 px-4 py-2 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmImport}
                disabled={allSkipped}
                className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Confirm Import
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
