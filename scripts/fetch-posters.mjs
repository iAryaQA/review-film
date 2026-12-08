import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const TMDB_API_KEY = 'eaa34a4dd744dc75e71f34e761849b76';
const TMDB_BASE = 'https://api.themoviedb.org/3';
const IMG_BASE = 'https://image.tmdb.org/t/p/w500';

// Delay helper to avoid rate limiting
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function searchTMDB(title, type) {
  // type: 'MOVIE' -> search movies, 'SERIES' -> search tv
  const endpoint = type === 'SERIES' ? 'tv' : 'movie';

  // Clean title: remove season/part info for better search
  const cleanTitle = title
    .replace(/\s*S\d+.*$/i, '')        // remove S1, S2, S1-S2 etc
    .replace(/\s*Part\s*\d+.*/i, '')   // remove Part 1, Part 2
    .replace(/\s*1&2\s*$/i, '')        // remove 1&2
    .replace(/\s*1-\d+\s*$/i, '')      // remove 1-2, 1-3
    .replace(/\s*Season.*$/i, '')      // remove Season X
    .replace(/\s*ah itulah\s*$/i, '')  // AOT special case
    .trim();

  const url = `${TMDB_BASE}/search/${endpoint}?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(cleanTitle)}&language=en-US`;

  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    if (data.results && data.results.length > 0) {
      const hit = data.results[0];
      if (hit.poster_path) return `${IMG_BASE}${hit.poster_path}`;
    }
  } catch (e) {
    // ignore
  }

  // Fallback: try multi search if first attempt failed
  const url2 = `${TMDB_BASE}/search/multi?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(cleanTitle)}&language=en-US`;
  try {
    const res = await fetch(url2);
    if (!res.ok) return null;
    const data = await res.json();
    if (data.results && data.results.length > 0) {
      const hit = data.results.find(r => r.poster_path);
      if (hit?.poster_path) return `${IMG_BASE}${hit.poster_path}`;
    }
  } catch (e) {
    // ignore
  }

  return null;
}

const movies = await prisma.movie.findMany({
  select: { id: true, title: true, type: true, posterUrl: true }
});

console.log(`Found ${movies.length} movies in DB\n`);

let updated = 0;
let skipped = 0;
let failed = 0;
const failedList = [];

for (const movie of movies) {
  // Skip if already has poster
  if (movie.posterUrl) {
    console.log(`⏭️  Skip (already has poster): "${movie.title}"`);
    skipped++;
    continue;
  }

  const posterUrl = await searchTMDB(movie.title, movie.type);

  if (posterUrl) {
    await prisma.movie.update({
      where: { id: movie.id },
      data: { posterUrl }
    });
    console.log(`✅ [${updated + 1}] "${movie.title}" → ${posterUrl}`);
    updated++;
  } else {
    console.log(`❌ Not found: "${movie.title}"`);
    failedList.push(movie.title);
    failed++;
  }

  // Rate limit: 40 requests/sec TMDB limit, be safe
  await sleep(100);
}

console.log('\n=============================');
console.log(`✅ Poster berhasil diupdate : ${updated}`);
console.log(`⏭️  Sudah ada poster (skip)  : ${skipped}`);
console.log(`❌ Tidak ketemu poster      : ${failed}`);
if (failedList.length > 0) {
  console.log('\nJudul yang gagal:');
  failedList.forEach(t => console.log(`  - ${t}`));
}

await prisma.$disconnect();
