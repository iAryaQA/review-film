# Implementation Plan: Bulk Import Film

## Overview

Implement the Bulk Import Film feature by adding a client-side parsing utility, a new bulk API route, a multi-step ImportModal component, and wiring everything into the Dashboard. The build order progresses from pure utility functions (easy to test in isolation) through the API layer, then the UI component, and finally Dashboard integration.

---

## Tasks

- [x] 1. Install SheetJS and create the import parser utility
  - Run `npm install xlsx` to add the SheetJS package
  - Create `src/lib/import-parser.ts` exporting the `ParsedMovie` and `ImportRow` interfaces and the `parseImportFile(file: File): Promise<ParsedMovie[]>` function
  - Use `read` from `xlsx` with `type: "array"` to handle both XLSX and CSV formats
  - Implement file extension validation — throw a typed `ImportError` for unsupported extensions
  - Implement header row mapping (case-insensitive) for all nine fields: `title`, `year`, `director`, `duration`, `genre`, `description`, `posterUrl`, `status`, `isFavorite`
  - Implement all normalization rules: whitespace trimming, status uppercase + fallback to `WATCHLIST`, isFavorite truthy set (`true/1/yes`), year integer validation [1800–2100], duration non-negative integer, genre filtering via `GENRE_OPTIONS` and `serializeGenres()` from `src/lib/genres.ts`
  - Skip rows with empty or whitespace-only `title`
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6_

  - [ ]* 1.1 Write property tests for import-parser.ts
    - Use `fast-check` (`npm install --save-dev fast-check`) to generate arbitrary inputs
    - **Property 1: Invalid file extensions are always rejected** — `fc.string()` filtered to non-xlsx/csv extensions → verify `parseImportFile` throws
    - **Property 2: Whitespace-only titles are always excluded** — generate rows with whitespace-only titles → verify absent from output
    - **Property 3: Header name mapping is case-insensitive** — generate random-cased header strings → verify correct field mapping
    - **Property 4: Status normalization always produces a valid enum value** — `fc.string()` as status → verify output ∈ {WATCHLIST, WATCHING, DONE}
    - **Property 5: isFavorite normalization is a total boolean function** — `fc.string()` as isFavorite → verify true only for "true"/"1"/"yes"
    - **Property 6: Year normalization preserves valid integers and nullifies the rest** — `fc.oneof(fc.integer(), fc.string(), fc.constant(null))` → verify output is null or in [1800, 2100]
    - **Property 7: Genre normalization retains only recognized genres** — `fc.array(fc.string())` joined as CSV → verify output genres ⊆ GENRE_OPTIONS
    - Configure each property test for minimum 100 iterations
    - Tag format: `Feature: bulk-import, Property {N}: {property_text}`
    - _Requirements: 1.2, 1.6, 1.7, 2.1, 2.2, 2.3, 2.5_

- [x] 2. Create the bulk import API route
  - Create `src/app/api/movies/bulk/route.ts` with a named `POST` export
  - Call `getCurrentSession()` from `src/lib/auth.ts`; return 401 if no session
  - Parse the JSON body and validate that `movies` is a non-empty array; return 400 otherwise
  - Call `prisma.movie.createMany({ data: movies, skipDuplicates: false })`
  - Return `{ imported: result.count, skipped: body.skipped }` with status 200
  - Wrap in try/catch — return 500 on database error
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6_

- [x] 3. Add the CSV import template to public/
  - Create `public/import-template.csv` with a single header row: `title,year,director,duration,genre,description,posterUrl,status,isFavorite`
  - Add one example data row: `Inception,2010,Christopher Nolan,148,"Sci-Fi,Thriller",A thief who steals corporate secrets,,DONE,false`
  - _Requirements: 8.3, 8.4_

- [x] 4. Checkpoint — Verify parser and API
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Build the ImportModal component
  - Create `src/components/ImportModal.tsx` with the `ImportModalProps` interface (`isOpen`, `onClose`, `onImportSuccess`)
  - Implement the four-step state machine: `"idle" | "parsing" | "preview" | "importing"`
  - **Idle step**: file input (accept `.xlsx,.csv`), "Download Template" anchor pointing to `/import-template.csv`, "Cancel" button
  - **Parsing step**: show a spinner while `parseImportFile` runs and `GET /api/movies` resolves
  - On parse error or zero valid rows: return to idle step and display inline error message
  - **Preview step**: render a table of `ImportRow` objects showing `title`, `status`, and an action badge (green `IMPORT` / slate `SKIP`)
  - Render summary line above table: `"{n} film akan diimport, {m} di-skip"`
  - "Confirm Import" button enabled only when at least one row has `action: "import"`; "Cancel" button resets to idle
  - When all rows are `action: "skip"`: show informational message and disable Confirm button
  - **Importing step**: show spinner, POST to `/api/movies/bulk` with `{ movies: importRows, skipped: skipCount }`
  - On API success: call `onImportSuccess(imported, skipped)` and call `onClose()`
  - On API error: return to preview step and show inline error
  - Use the existing `Modal` component from `src/components/Modal.tsx` with `max-w-3xl` override for the preview table width
  - Use `Upload` icon from lucide-react for file upload affordance
  - _Requirements: 1.1, 1.2, 1.8, 3.1, 3.2, 3.3, 3.4, 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 6.1, 6.2, 6.3, 8.1, 8.2_

  - [ ]* 5.1 Write property tests for ImportModal deduplication and UI state
    - **Property 8: Duplicate detection is correct and exhaustive** — generate arbitrary existing-title sets and ParsedMovie arrays via fast-check; call the deduplication function directly and verify every row is annotated correctly
    - **Property 9: Preview summary counts match row annotations** — generate arbitrary ImportRow arrays; render component and verify displayed counts match actual import/skip counts
    - **Property 10: Confirm button enabled state matches importable row existence** — generate arbitrary ImportRow arrays; verify button disabled state equals (zero import rows)
    - Configure each property test for minimum 100 iterations
    - Tag format: `Feature: bulk-import, Property {N}: {property_text}`
    - _Requirements: 3.2, 3.3, 4.5, 4.6_

- [x] 6. Integrate ImportModal into the Dashboard
  - Add `import { useState } from "react"` already present — add `importModalOpen` boolean state
  - Add `Import` to the `quickActions` array: `{ label: "Import", icon: Upload, color: "bg-slate-700 hover:bg-slate-600", onClick: () => setImportModalOpen(true) }`
  - Refactor the `quickActions` map to support both `href` (ActionLink) and `onClick` (button) entries
  - Add `import { ImportModal } from "@/components/ImportModal"` and render `<ImportModal isOpen={importModalOpen} onClose={() => setImportModalOpen(false)} onImportSuccess={handleImportSuccess} />`
  - Implement `handleImportSuccess(imported: number, skipped: number)`: show Toast with message `"{imported} film berhasil ditambahkan, {skipped} di-skip"` and call `fetchData()` to refresh all movie sections
  - Import `Upload` from lucide-react
  - _Requirements: 6.2, 6.4, 7.1, 7.2, 7.3_

- [x] 7. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

---

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP.
- Each task references specific requirements for traceability.
- Property tests use [fast-check](https://fast-check.io/) and run a minimum of 100 iterations each.
- The `Modal` component's inner `div` uses `max-w-md` by default; ImportModal wraps it and applies `max-w-3xl` for the preview table via a wrapper div or by passing a `className` prop if Modal is extended.
- The `genre` field is stored as a JSON string array in SQLite — always pass through `serializeGenres()` before writing to the DB.
- SheetJS (`xlsx`) handles both `.xlsx` and `.csv` formats with the same `read` API; detect format by file extension before calling `read`.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["2", "3"] },
    { "id": 1, "tasks": ["1.1"] },
    { "id": 2, "tasks": ["4"] },
    { "id": 3, "tasks": ["5.1"] },
    { "id": 4, "tasks": ["6"] },
    { "id": 5, "tasks": ["7"] }
  ]
}
```
