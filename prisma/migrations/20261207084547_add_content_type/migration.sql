-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Movie" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "year" INTEGER,
    "posterUrl" TEXT,
    "description" TEXT,
    "genre" TEXT,
    "director" TEXT,
    "duration" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'WATCHLIST',
    "isFavorite" BOOLEAN NOT NULL DEFAULT false,
    "starRating" INTEGER,
    "categoryRating" TEXT,
    "review" TEXT,
    "priority" TEXT,
    "type" TEXT NOT NULL DEFAULT 'MOVIE',
    "totalSeasons" INTEGER,
    "totalEpisodes" INTEGER,
    "collectionId" TEXT,
    "collectionOrder" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Movie_collectionId_fkey" FOREIGN KEY ("collectionId") REFERENCES "Collection" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Movie" ("categoryRating", "collectionId", "collectionOrder", "createdAt", "description", "director", "duration", "genre", "id", "isFavorite", "posterUrl", "priority", "review", "starRating", "status", "title", "updatedAt", "year") SELECT "categoryRating", "collectionId", "collectionOrder", "createdAt", "description", "director", "duration", "genre", "id", "isFavorite", "posterUrl", "priority", "review", "starRating", "status", "title", "updatedAt", "year" FROM "Movie";
DROP TABLE "Movie";
ALTER TABLE "new_Movie" RENAME TO "Movie";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
