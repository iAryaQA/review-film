# Design Document: Bulk Import Film

## Overview

The Bulk Import Film feature adds a client-driven spreadsheet import pipeline to CineTrack. The user uploads an XLSX or CSV file; the browser parses it with SheetJS, normalizes each row, compares titles against the existing library, and shows a preview modal. On confirmation the client POSTs the filtered records to a new `/api/movies/bulk` route that runs a single `prisma.movie.createMany()` insert. A Toast notification reports the final counts.

The design is intentionally constrained to client-side parsing and a single API round-trip to keep the server stateless and the user flow predictable.

---

## Architecture

```mermaid
flowchart TD
    A[Dashboard Page] -->|click Import| B(ImportModal – idle)
    B -->|file selected| C[import-parser.ts\nSheetJS parse + normalize]
    C -->|ParsedMovie[]| D[Duplicate detection\nGET /api/movies]
    D -->|ImportRow[]| E(ImportModal – preview)
    E -->|confirm| F[POST /api/movies/bulk\nJSON body]
    F -->|prisma.movie.createMany| G[(SQLite via Prisma)]
    G -->|{ imported, skipped }| H(ImportModal – done / auto-close)
    H --> I[Toast notification\non Dashboard]
```

The pipeline has four distinct layers:

| Layer | Location | Responsibility |
|---|---|---|
| Parsing | `src/lib/import-parser.ts` (client) | File bytes → `ParsedMovie[]` |
| Deduplication | `ImportModal` component (client) | Annotate rows with `"import"` / `"skip"` |
| Persistence | `src/app/api/movies/bulk/route.ts` (server) | Batch insert + return counts |
| Notification | `Dashboard` page (client) | Show Toast, refresh lists |

---

## Components and Interfaces

### `ParsedMovie` (src/lib/import-parser.ts)

```typescript
export interface ParsedMovie {
  title: string;
  year: number | null;
  director: string | null;
  duration: number | null;
  genre: string | null;        // serialized JSON array via serializeGenres()
  description: string | null;
  posterUrl: string | null;
  status: "WATCHLIST" | "WATCHING" | "DONE";
  isFavorite: boolean;
}
```

### `ImportRow` (src/lib/import-parser.ts)

```typescript
export interface ImportRow extends ParsedMovie {
  action: "import" | "skip";
}
```

### `parseImportFile(file: File): Promise<ParsedMovie[]>` (src/lib/import-parser.ts)

Accepts a `File` object from the browser file input.  
Returns a promise resolving to the array of valid, normalized `ParsedMovie` objects (rows with empty titles are excluded).  
Throws a typed error when the file extension is unsupported.

### `BulkImportRequestBody` (src/app/api/movies/bulk/route.ts)

```typescript
interface BulkImportRequestBody {
  movies: ParsedMovie[];
  skipped: number;             // pre-counted by client for pass-through in response
}
```

### `BulkImportResponse`

```typescript
interface BulkImportResponse {
  imported: number;
  skipped: number;
}
```

### `ImportModal` (src/components/ImportModal.tsx)

A self-contained modal component that manages the full import flow. It owns no external state; the Dashboard passes an `isOpen` / `onClose` / `onImportSuccess` interface.

```typescript
interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess: (imported: number, skipped: number) => void;
}
```

Internal step machine: `"idle" | "parsing" | "preview" | "importing" | "done"`

### Dashboard changes (src/app/(dashboard)/dashboard/page.tsx)

- Add `importModalOpen: boolean` state.
- Add `Import` button to `quickActions` array (uses `Upload` icon from lucide-react, slate background).
- Render `<ImportModal>` with `onImportSuccess` that shows a Toast and re-runs `fetchData()`.

---

## Data Models

No schema changes are required. The existing `Movie` model in `prisma/schema.prisma` already contains all importable fields.

The `genre` column stores a JSON-serialized string array produced by `serializeGenres()` from `src/lib/genres.ts`, which is the same format used by the existing `POST /api/movies` route.

### Field Mapping: Spreadsheet Column → Prisma Field

| Spreadsheet column (case-insensitive) | `ParsedMovie` field | Prisma `Movie` field | Notes |
|---|---|---|---|
| `title` | `title` | `title` | Required; trimmed |
| `year` | `year` | `year` | Int 1800–2100 or null |
| `director` | `director` | `director` | Trimmed string or null |
| `duration` | `duration` | `duration` | Non-negative Int or null |
| `genre` | `genre` | `genre` | Comma-separated → filtered → `serializeGenres()` |
| `description` | `description` | `description` | Trimmed string or null |
| `posterUrl` | `posterUrl` | `posterUrl` | Trimmed string or null |
| `status` | `status` | `status` | Uppercase; default `WATCHLIST` |
| `isFavorite` | `isFavorite` | `isFavorite` | `"true"/"1"/"yes"` → `true`; else `false` |

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Invalid file extensions are always rejected

*For any* file whose extension is not `.xlsx` or `.csv` (case-insensitive), `parseImportFile` SHALL throw an error and SHALL NOT return a `ParsedMovie` array.

**Validates: Requirements 1.2**

---

### Property 2: Whitespace-only titles are always excluded

*For any* spreadsheet row whose `title` cell is a string composed entirely of whitespace characters (including the empty string), the `ParsedMovie` array returned by `parseImportFile` SHALL NOT contain an entry for that row.

**Validates: Requirements 1.7**

---

### Property 3: Header name mapping is case-insensitive

*For any* valid spreadsheet where column headers use any casing variant of the recognized names (e.g., `TITLE`, `Title`, `title`), the Parser SHALL map each column to the correct `ParsedMovie` field and produce identical field values as if the headers were all lowercase.

**Validates: Requirements 1.6**

---

### Property 4: Status normalization always produces a valid enum value

*For any* string value supplied in the `status` column, the normalized `ParsedMovie.status` SHALL be exactly one of `"WATCHLIST"`, `"WATCHING"`, or `"DONE"`. When the input is absent or does not match any of these (after uppercase conversion), the result SHALL be `"WATCHLIST"`.

**Validates: Requirements 2.1**

---

### Property 5: isFavorite normalization is a total boolean function

*For any* string value supplied in the `isFavorite` column, the normalized `ParsedMovie.isFavorite` SHALL be `true` only when the trimmed, lowercased value is one of `"true"`, `"1"`, or `"yes"`; for every other input it SHALL be `false`.

**Validates: Requirements 2.2**

---

### Property 6: Year normalization preserves valid integers and nullifies the rest

*For any* value in the `year` column, `ParsedMovie.year` SHALL be `null` or an integer in the closed range [1800, 2100]. When the input is a string representation of an integer in that range, the output SHALL equal the parsed integer.

**Validates: Requirements 2.3**

---

### Property 7: Genre normalization retains only recognized genres

*For any* comma-separated genre string, the serialized `ParsedMovie.genre` value, when deserialized, SHALL contain only values present in `GENRE_OPTIONS` from `src/lib/genres.ts`, and SHALL NOT contain values absent from that list.

**Validates: Requirements 2.5**

---

### Property 8: Duplicate detection is correct and exhaustive

*For any* set of existing movie titles (the "library") and any array of `ParsedMovie` objects, every `ImportRow` annotated `"import"` SHALL have a `title` that does not match any library title under a case-insensitive comparison, and every `ImportRow` annotated `"skip"` SHALL have a `title` that does match at least one library title under the same comparison.

**Validates: Requirements 3.2, 3.3**

---

### Property 9: Preview summary counts match row annotations

*For any* array of `ImportRow` objects, the summary counts displayed in the preview modal SHALL exactly equal the number of rows with `action: "import"` and the number of rows with `action: "skip"` respectively.

**Validates: Requirements 4.5**

---

### Property 10: Confirm button enabled state matches importable row existence

*For any* array of `ImportRow` objects, the "Confirm Import" button SHALL be enabled if and only if at least one row has `action: "import"`.

**Validates: Requirements 4.6**

---

## Error Handling

| Scenario | Handling |
|---|---|
| Unsupported file type | `parseImportFile` throws; ImportModal shows inline error, stays on idle step |
| File parses to zero valid rows | ImportModal shows inline error "No valid rows found", stays on idle step |
| All rows are duplicates | Confirm button disabled; informational message shown in preview step |
| `GET /api/movies` fails during dedup | ImportModal shows inline error, stays on idle step |
| `POST /api/movies/bulk` returns 4xx | ImportModal shows inline error in preview step, user can retry |
| `POST /api/movies/bulk` returns 5xx | ImportModal shows inline error in preview step, user can retry |
| Network error during POST | ImportModal catches fetch rejection, shows inline error in preview step |

All errors are shown inline within the modal — no navigating away. The user can always dismiss the modal via the Cancel/close button.

---

## Testing Strategy

### Unit Tests (example-based)

- `import-parser.ts`: test CSV header row handling, XLSX first-sheet parsing, single example of each normalization field (status default, isFavorite truth table, genre filter, year boundary values).
- `ImportModal`: test Cancel closes modal, test that "done" step auto-closes, test loading spinner appears on `importing` step.
- Bulk API route: test 401 on missing session, test 400 on empty movies array, test 200 with correct response shape on valid input (use mock for Prisma).

### Property-Based Tests (fast-check)

The TypeScript ecosystem uses [fast-check](https://fast-check.io/) for property-based testing. Each property test runs a minimum of **100 iterations**.

- **Property 1** — Generate arbitrary file objects with random non-xlsx/csv extensions; verify `parseImportFile` always throws.
- **Property 2** — Generate spreadsheet data where title cells are arbitrary whitespace strings; verify no row appears in output.
- **Property 3** — Generate valid row data with randomly cased column headers; verify parsed fields match expected values.
- **Property 4** — Generate arbitrary status strings; verify normalized value is always a valid enum or `"WATCHLIST"`.
- **Property 5** — Generate arbitrary isFavorite strings; verify boolean output is correct per the spec rule.
- **Property 6** — Generate arbitrary year values (integers, floats, strings, nulls); verify output is null or in [1800, 2100].
- **Property 7** — Generate arbitrary comma-separated strings mixing valid and invalid genres; verify output array contains only `GENRE_OPTIONS` members.
- **Property 8** — Generate arbitrary existing-title sets and ParsedMovie arrays; verify annotation correctness and exhaustiveness.
- **Property 9** — Generate arbitrary ImportRow arrays; verify displayed counts match actual counts.
- **Property 10** — Generate arbitrary ImportRow arrays; verify button enabled state.

Tag format for each test: `Feature: bulk-import, Property {N}: {property_text}`

### Integration Tests

- `POST /api/movies/bulk` with a real (test) database: verify rows appear in DB after call, verify correct `imported` count in response.
- End-to-end: upload a CSV file in a browser test (Playwright), confirm preview appears with correct badges, confirm Toast appears after import.
