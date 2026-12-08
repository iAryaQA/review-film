import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

const TMDB_API_KEY = 'eaa34a4dd744dc75e71f34e761849b76';
const TMDB_BASE = 'https://api.themoviedb.org/3';
const IMG_BASE = 'https://image.tmdb.org/t/p/w500';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

// Manual mapping: DB title -> correct TMDB search query + type
// type: 'movie' or 'tv'
const manualMappings = [
  { dbTitle: "Squid Game 1",                      query: "Squid Game",                        type: "tv" },
  { dbTitle: "Squid Game 3",                      query: "Squid Game",                        type: "tv" },
  { dbTitle: "Sweet Home 1 & 2",                  query: "Sweet Home",                        type: "tv" },
  { dbTitle: "Alchemist of Soul 1",               query: "Alchemy of Souls",                  type: "tv" },
  { dbTitle: "Alchemist of Soul 2",               query: "Alchemy of Souls",                  type: "tv" },
  { dbTitle: "Sakamoto Days Series",              query: "Sakamoto Days",                     type: "tv" },
  { dbTitle: "Call me Chiro",                     query: "Call Me Chihiro",                   type: "movie" },
  { dbTitle: "500 Day of summer",                 query: "500 Days of Summer",                type: "movie" },
  { dbTitle: "Twingkling Watermellom",            query: "Twinkling Watermelon",              type: "tv" },
  { dbTitle: "Bussines Proposal",                 query: "Business Proposal",                 type: "tv" },
  { dbTitle: "The Gengster",                      query: "The Gangster the Cop the Devil",    type: "movie" },
  { dbTitle: "Friendly Riverly",                  query: "Friendly Rivalry",                  type: "tv" },
  { dbTitle: "High Scholl Undercover",            query: "High School Return of a Gangster",  type: "tv" },
  { dbTitle: "HOTTYD LA",                         query: "How to Train Your Dragon",          type: "movie" },
  { dbTitle: "Forest GUMP",                       query: "Forrest Gump",                      type: "movie" },
  { dbTitle: "Chainsawman Reze ARCH",             query: "Chainsaw Man",                      type: "tv" },
  { dbTitle: "You are aple of my eye",            query: "You Are the Apple of My Eye",       type: "movie" },
  { dbTitle: "Even if this love Disspers from the world to Night", query: "Even If This Love Disappears from the World Tonight", type: "movie" },
  { dbTitle: "18 x 2 Beyond Yountiful Day",       query: "18x2 Beyond Youthful Days",         type: "movie" },
  { dbTitle: "Teach Your Leasson",                query: "Teach Me How",                      type: "tv" },
  { dbTitle: "IF Whises Could Kill",              query: "If Wishes Could Kill",              type: "tv" },
  { dbTitle: "Yami No Tsugai",                    query: "Yami no Tsugai",                    type: "tv" },
  { dbTitle: "Nippon Sengoku",                    query: "The Elusive Samurai",               type: "tv" },
  { dbTitle: "Togari Boshi No Atelier S1",        query: "Atelier of Witch Hat",              type: "tv" },
  { dbTitle: "Inter Stellar",                     query: "Interstellar",                      type: "movie" },
  { dbTitle: "Demon Slayer Series",               query: "Demon Slayer Kimetsu no Yaiba",     type: "tv" },
  { dbTitle: "Bon Apetit Your Majesty",           query: "Bon Appetit Your Majesty",          type: "tv" },
  { dbTitle: "Our Unwriten Soul",                 query: "Our Undiscovered Universe",         type: "tv" },
  { dbTitle: "Kimi No Suinzo tabetai",            query: "I Want to Eat Your Pancreas",       type: "movie" },
  { dbTitle: "The Eash Palace",                   query: "The Heavenly Idol",                 type: "tv" },
  { dbTitle: "Konosuba Series",                   query: "KonoSuba",                          type: "tv" },
  { dbTitle: "Residen Evil",                      query: "Resident Evil",                     type: "movie" },
  { dbTitle: "Vindland Saga",                     query: "Vinland Saga",                      type: "tv" },
  { dbTitle: "Summer Vocation",                   query: "Summer Vacation",                   type: "movie" },
  { dbTitle: "The Odeseey",                       query: "The Odyssey",                       type: "movie" },
];

let updated = 0;
let failed = 0;
const failedList = [];

for (const entry of manualMappings) {
  const url = `${TMDB_BASE}/search/${entry.type}?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(entry.query)}&language=en-US`;
  
  let posterUrl = null;
  try {
    const res = await fetch(url);
    const data = await res.json();
    if (data.results && data.results.length > 0) {
      const hit = data.results[0];
      if (hit.poster_path) posterUrl = `${IMG_BASE}${hit.poster_path}`;
    }
  } catch (e) { /* ignore */ }

  if (!posterUrl) {
    console.log(`❌ Not found: "${entry.dbTitle}" (searched: "${entry.query}")`);
    failedList.push(entry.dbTitle);
    failed++;
    await sleep(100);
    continue;
  }

  const movie = await prisma.movie.findFirst({
    where: { title: entry.dbTitle },
    select: { id: true }
  });

  if (!movie) {
    console.log(`⚠️  DB miss: "${entry.dbTitle}"`);
    failed++;
    await sleep(100);
    continue;
  }

  await prisma.movie.update({
    where: { id: movie.id },
    data: { posterUrl }
  });
  console.log(`✅ [${updated + 1}] "${entry.dbTitle}" → ${posterUrl}`);
  updated++;
  await sleep(100);
}

console.log('\n=============================');
console.log(`✅ Berhasil diupdate : ${updated}`);
console.log(`❌ Gagal             : ${failed}`);
if (failedList.length > 0) {
  console.log('\nMasih gagal:');
  failedList.forEach(t => console.log(`  - ${t}`));
}

await prisma.$disconnect();
