# Requirements Document

## Introduction

The Bulk Import Film feature allows the CineTrack owner to add many films at once by uploading an XLSX or CSV file. The file is parsed in the browser, deduplicated against existing library titles, previewed in a modal before confirmation, and then sent as a batch to a new API route. This eliminates the need to add films one-by-one from the existing single-add form.

## Glossary

- **Import_Modal**: The step-based modal component (`ImportModal`) that guides the user through file selection, preview, and import confirmation.
- **Parser**: The client-side utility (`import-parser.ts`) responsible for parsing XLSX or CSV file bytes into an array of normalized `ParsedMovie` objects.
- **Bulk_API**: The server-side API route (`POST /api/movies/bulk`) that accepts a JSON array of film records and persists them via `prisma.movie.createMany()`.
- **ParsedMovie**: The normalized data structure produced by the Parser for each row in the uploaded file, before deduplication.
- **ImportRow**: A `ParsedMovie` annotated with an `action` field — either `"import"` or `"skip"` — determined by duplicate detection.
- **Duplicate**: A film whose `title` matches an existing movie title in the database using a case-insensitive comparison.
- **Template**: The downloadable CSV file at `public/import-template.csv` that shows the expected column structure.
- **Toast**: The existing `Toast` component used to display the post-import result notification.
- **Dashboard**: The page at `src/app/(dashboard)/dashboard/page.tsx` where the Import button is placed.

---

## Requirements

### Requirement 1: File Upload and Parsing

**User Story:** As the CineTrack owner, I want to upload an XLSX or CSV file, so that the app can read the film data without me manually entering each one.

#### Acceptance Criteria

1. WHEN the user selects a file via the Import_Modal file input, THE Import_Modal SHALL accept files with `.xlsx` and `.csv` extensions only.
2. IF the user selects a file with an unsupported extension, THEN THE Import_Modal SHALL display an inline error message and SHALL NOT proceed to the preview step.
3. WHEN a valid file is selected, THE Parser SHALL parse the file contents client-side using the SheetJS library and produce an array of `ParsedMovie` objects.
4. WHEN parsing a CSV file, THE Parser SHALL treat the first row as the header row to map column names to fields.
5. WHEN parsing an XLSX file, THE Parser SHALL treat the first row of the first sheet as the header row to map column names to fields.
6. THE Parser SHALL map the following header names (case-insensitive) to `ParsedMovie` fields: `title`, `year`, `director`, `duration`, `genre`, `description`, `posterUrl`, `status`, `isFavorite`.
7. WHEN a row has an empty or whitespace-only `title` cell, THE Parser SHALL skip that row and SHALL NOT include it in the parsed output.
8. IF the uploaded file contains zero valid rows after parsing, THEN THE Import_Modal SHALL display an error message stating no valid rows were found and SHALL NOT proceed to the preview step.

---

### Requirement 2: Data Normalization

**User Story:** As the CineTrack owner, I want imported film data to be automatically normalized to match the app's data model, so that I do not need to format the spreadsheet precisely.

#### Acceptance Criteria

1. THE Parser SHALL normalize the `status` field by converting the value to uppercase and SHALL default to `"WATCHLIST"` when the value is absent or does not match `WATCHLIST`, `WATCHING`, or `DONE`.
2. THE Parser SHALL normalize the `isFavorite` field by treating string values `"true"`, `"1"`, and `"yes"` (case-insensitive) as `true` and all other values as `false`.
3. THE Parser SHALL normalize the `year` field by parsing it as an integer and SHALL set it to `null` when the value is absent or not a valid integer between 1800 and 2100.
4. THE Parser SHALL normalize the `duration` field by parsing it as a non-negative integer and SHALL set it to `null` when the value is absent or not a valid non-negative integer.
5. THE Parser SHALL normalize the `genre` field by splitting the comma-separated string and retaining only values that match a recognized genre from `GENRE_OPTIONS` in `src/lib/genres.ts`.
6. THE Parser SHALL trim leading and trailing whitespace from all string fields before producing a `ParsedMovie` object.

---

### Requirement 3: Duplicate Detection

**User Story:** As the CineTrack owner, I want duplicate films to be detected and skipped automatically, so that I do not create repeated entries in my library.

#### Acceptance Criteria

1. WHEN the Import_Modal transitions to the preview step, THE Import_Modal SHALL fetch the current list of existing movie titles from the Bulk_API via a `GET /api/movies` request and extract the `title` field from each result.
2. THE Import_Modal SHALL annotate each `ParsedMovie` as `action: "import"` when no existing movie title matches the `ParsedMovie`'s `title` using a case-insensitive comparison.
3. THE Import_Modal SHALL annotate each `ParsedMovie` as `action: "skip"` when an existing movie title matches the `ParsedMovie`'s `title` using a case-insensitive comparison.
4. WHEN all rows in the parsed file are annotated as `action: "skip"`, THE Import_Modal SHALL display a message indicating all films already exist and SHALL disable the confirm import button.

---

### Requirement 4: Preview Modal

**User Story:** As the CineTrack owner, I want to review which films will be imported and which will be skipped before confirming, so that I can verify the data looks correct.

#### Acceptance Criteria

1. THE Import_Modal SHALL display a table in the preview step listing every `ImportRow` from the parsed file, one row per film.
2. WHEN an `ImportRow` has `action: "import"`, THE Import_Modal SHALL display a green badge labelled `IMPORT` on that row.
3. WHEN an `ImportRow` has `action: "skip"`, THE Import_Modal SHALL display a slate-colored badge labelled `SKIP` on that row.
4. THE Import_Modal SHALL display the film `title` and `status` for each `ImportRow` in the preview table.
5. THE Import_Modal SHALL display a summary line above the table showing the count of films to be imported and the count of films to be skipped.
6. THE Import_Modal SHALL display a "Confirm Import" button that is enabled only when at least one `ImportRow` has `action: "import"`.
7. THE Import_Modal SHALL display a "Cancel" button that closes the modal and resets it to the idle step.

---

### Requirement 5: Bulk API Endpoint

**User Story:** As the CineTrack owner, I want imported films to be persisted to the database in a single batch operation, so that the import completes efficiently.

#### Acceptance Criteria

1. THE Bulk_API SHALL accept `POST` requests at `/api/movies/bulk` with a JSON body containing an array of film objects under the key `movies`.
2. WHEN a request is received without a valid session cookie, THE Bulk_API SHALL return an HTTP 401 response.
3. WHEN the `movies` array in the request body is empty or absent, THE Bulk_API SHALL return an HTTP 400 response with a descriptive error message.
4. WHEN valid film records are received, THE Bulk_API SHALL insert all records using `prisma.movie.createMany()` with `skipDuplicates: false` (deduplication is handled client-side before this call).
5. WHEN the batch insert succeeds, THE Bulk_API SHALL return an HTTP 200 response with a JSON body containing `{ imported: number, skipped: number }` where `imported` equals the number of records inserted and `skipped` is passed through from the request body.
6. IF a database error occurs during the batch insert, THE Bulk_API SHALL return an HTTP 500 response with a descriptive error message.

---

### Requirement 6: Import Confirmation and Result

**User Story:** As the CineTrack owner, I want to see the import result immediately after confirming, so that I know how many films were added.

#### Acceptance Criteria

1. WHEN the user clicks "Confirm Import", THE Import_Modal SHALL transition to the `importing` step and SHALL display a loading indicator.
2. WHEN the Bulk_API returns a success response, THE Import_Modal SHALL close automatically and THE Dashboard SHALL display a Toast notification with the message `"{imported} film berhasil ditambahkan, {skipped} di-skip"`.
3. WHEN the Bulk_API returns an error response, THE Import_Modal SHALL remain open, SHALL transition back to the preview step, and SHALL display an inline error message.
4. WHEN the import completes successfully, THE Dashboard SHALL refresh its movie sections to reflect the newly added films.

---

### Requirement 7: Import Entry Point

**User Story:** As the CineTrack owner, I want an Import button on the Dashboard, so that I can access the bulk import feature without navigating away.

#### Acceptance Criteria

1. THE Dashboard SHALL display an "Import" button in the quick actions row alongside the existing "Add Movie", "View Library", "Favorites", and "Watchlist" buttons.
2. WHEN the user clicks the "Import" button, THE Import_Modal SHALL open in the idle step.
3. THE Dashboard SHALL apply the same visual style (slate background, icon, font size, padding) to the Import button as the existing "View Library", "Favorites", and "Watchlist" quick action buttons.

---

### Requirement 8: Download Template

**User Story:** As the CineTrack owner, I want to download a CSV template, so that I know exactly which columns the import file expects.

#### Acceptance Criteria

1. THE Import_Modal SHALL display a "Download Template" link in the idle step.
2. WHEN the user clicks "Download Template", THE Import_Modal SHALL trigger a download of the file at `/import-template.csv`.
3. THE Template file SHALL contain a single header row with these columns in order: `title`, `year`, `director`, `duration`, `genre`, `description`, `posterUrl`, `status`, `isFavorite`.
4. THE Template file SHALL include one example data row to illustrate valid values for each column.
