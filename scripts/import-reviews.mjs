import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

// Data dari ya_gitulah_movie.md — persis seperti di file, skip no.97 (komentar kosong)
const reviews = [
  { title: "Squid Game 1", review: "Salah satu series yang buat gw suka drakor :v" },
  { title: "Squid Game 2", review: "Konflik mulai memuncak disini" },
  { title: "Squid Game 3", review: "Terlalu di apakan gitu" },
  { title: "Sweet Home 1 & 2", review: "GG si main char nya agak gmana gitu wkwk" },
  { title: "Alchemist of Soul 1", review: "First drakor yang visual + cinematic nya wow" },
  { title: "Alchemist of Soul 2", review: "My mbg jir GYJ :v" },
  { title: "Solo Leveling 1-2", review: "Dah liat komiknya jadi bagus aja" },
  { title: "Sakamoto Days Series", review: "Action nya bagus tapi world buildnya jelek aja :V" },
  { title: "Call me Chiro", review: "Hikmah nya adalah jgn menghakimi orang lain berdasarkan masa lalu nya (tergantung situasi :v)" },
  { title: "500 Day of summer", review: "Inimah film horor kocak" },
  { title: "Light Shop", review: "GG bjir se univers sama Moving" },
  { title: "Hear me Our Summer", review: "INI MAH MBG JIR MINJUU *plot twist nya anjir lah wkwk" },
  { title: "Twingkling Watermellom", review: "First drakor tema Scholl + slice of life yang seru" },
  { title: "Bussines Proposal", review: "Bagus mc nya plenger :v" },
  { title: "Study Group", review: "Seruuuu" },
  { title: "Big Mouse", review: "Nonton karna rekomendasi si pemi woylah" },
  { title: "Moving", review: "GELOOO SERU PARAHHHHH WAJIB NONTON" },
  { title: "Doona", review: "Isinya suzy di kokop doang anjir tapi bagus" },
  { title: "The Gengster", review: "Mampus la itu kena hantam cok" },
  { title: "Friendly Riverly", review: "Bagus tapi jomok anjg" },
  { title: "The Witch", review: "Borring bgt tapi eps eps 9+ nya okela" },
  { title: "Love Reset", review: "Awokawooka Pasutri Kocak" },
  { title: "Melo Movie", review: "Park Boyoung Lucu bgt disini" },
  { title: "Queen Of Tears", review: "Kim jiwoon Nonaaaaaa CKP BGT GILA tapi emg seru si" },
  { title: "High Scholl Undercover", review: "Well well well lagi lagi ada mbg minju disini juga cople nya plenger kocak wkwk" },
  { title: "2521", review: "Hell nah horor ini mah" },
  { title: "Love Sick", review: "Emang sakit anjg" },
  { title: "Pavane", review: "anjg" },
  { title: "The Witch Part 1 & 2", review: "GILAAAAAAA BAGUS PARAH" },
  { title: "HOTTYD LA", review: "Salah satu animasi GOAT njir lah" },
  { title: "Love Untangled", review: "Bagus tapi kek ada yang kurang tapi apa ya?" },
  { title: "Forest GUMP", review: "Just DO *Itu yang selalu dilakukan gump" },
  { title: "Creation of the god 1&2", review: "Cina kalo ngasi CGI ga nanggung emg cokk" },
  { title: "Chainsawman Reze ARCH", review: "Yahaha SATE" },
  { title: "Before Grandma DIE", review: "Horor yang ini aga beda" },
  { title: "You are aple of my eye", review: "Ini mau versi jepang, taiwan, korea sama sama horor cok" },
  { title: "The Last 10 Years", review: "gw anjg" },
  { title: "Even if this love Disspers from the world to Night", review: "Mau versi jepang atau pun koreanya (ada shin shiah :v) ending ga berubah tae, Horor, Nangis" },
  { title: "18 x 2 Beyond Yountiful Day", review: "Ya mau gmana lagi ygy INI DEFINISI KANGEN" },
  { title: "Drawing Closer", review: "Gajelas jir bagus bgt. *mayat semua tae" },
  { title: "Perfect Crown", review: "awkawok ini kerajaan apa si" },
  { title: "Teach Your Leasson", review: "Jangan samakan 1 detik orang lain dengan satu detik yang lu punya" },
  { title: "Love Take Two", review: "Ya gitulah" },
  { title: "The Wonderfools", review: "Isinya pelenger semua anjir" },
  { title: "Koe No Katachi", review: "Gatau ini nonton kapan tapi intinya peak char development jir" },
  { title: "Hello World", review: "Ini Juga" },
  { title: "Hoppers", review: "Awalnya gw kesel sama ni mc kek tai wkwk" },
  { title: "Monarch Legacy", review: "Hell nah awalnya bagus, lama lama ini cuma drama sekeluarga problematik tai ada jomok pula" },
  { title: "IF Whises Could Kill", review: "Si siwon siwon itu tai bgt" },
  { title: "Tatsuki Fujimoto 17-26", review: "GILAAAAAAA BAGUS PARAH" },
  { title: "Yami No Tsugai", review: "Awalnya bagus tapi b aja si" },
  { title: "Nippon Sengoku", review: "Gila padahal isinya kebanyakan ngoceh" },
  { title: "Togari Boshi No Atelier S1", review: "ANIMASI NYA PEAK SI tapi alurnya b aja entah kenapa kek ada yang kurang ya" },
  { title: "Yusha Kei", review: "Pahlawan entah kenapa ini tapi bagus" },
  { title: "Inter Stellar", review: "Peak SAINS FICTION" },
  { title: "Bitch x Rich S2", review: "First time liat yerim disini" },
  { title: "The First Frost", review: "Bagus, so sad yifan disini" },
  { title: "Knight of seven Kingdom", review: "Sir Duncan The TALLLLL" },
  { title: "Game OF Thrones", review: "Series yang saampe 8 season anjeng 1 eps 1 jam tae awokaowk tapi worth" },
  { title: "House of the dragon S1-S2", review: "Gila si ini perang naga epic banget lho ya" },
  { title: "Can This love be Translated", review: "GYJ CAKEP BGTTTTT" },
  { title: "JJK S1 - S2", review: "Emg gacor ni mappa" },
  { title: "AOT 1-ah itulah", review: "PEAK ANIME EVER" },
  { title: "Frieren 1-2", review: "Anime lain mulai dari 0 tapi ini mulai dari selesai, Anime peak emg beda" },
  { title: "Hell Paradise 1-2", review: "Bagus bjir, fight nya + Sistem power nya jga bagus" },
  { title: "Demon Slayer Series", review: "Dari series aja udh bagus, yang movie peak parah apalagi di arch infinity castle sama lawan upper 6" },
  { title: "Bon Apetit Your Majesty", review: "Yonna Nonaaaaa, bagus jir ni time travel" },
  { title: "Our Unwriten Soul", review: "Minjii:(" },
  { title: "Dan da dan S1-S2", review: "Cuma gara gara biji anjir" },
  { title: "Tastefully Yours", review: "Masak masak yang aga drama wkwk" },
  { title: "Summer Ghost", review: "Padal cuma sejam jir peak bgt" },
  { title: "Kimi No Suinzo tabetai", review: "Malah mati dibunuh kocak" },
  { title: "Josee the tiger and fish", review: "ya ya ya saya setuju" },
  { title: "Tunnel to Summer", review: "Cuma orang yang iseng nemu terowongan" },
  { title: "Mushoku Tensei S1-S3", review: "Bagus tapi cabul tai si rudeus ini" },
  { title: "The Eash Palace", review: "Bagus parah ni pemburu setan wkkw" },
  { title: "Konosuba Series", review: "Isekai Komedi terPEAK sepanjang sejarah anime" },
  { title: "Spiderman Brand New", review: "Untung si gendut balik inget :V" },
  { title: "Parasite", review: "Plot twist nya ngauwor lho ya, bisa ada basement gitu" },
  { title: "Hacksaw Ridge", review: "God let me got one more !!!!!!" },
  { title: "Coloni", review: "Triger gw nnton Kingdom" },
  { title: "The Menu", review: "Chesee Burger :v" },
  { title: "20th Century Girl", review: "Jadi ubi amjink" },
  { title: "Kingdom : Ashin of The North", review: "Zombie yang beda nih, seru jir" },
  { title: "Hope", review: "Gajelas" },
  { title: "Obsession", review: "Poor Nikki" },
  { title: "Kakushigoto: I Have a Secret", review: "Entah kek flat ajaa" },
  { title: "Residen Evil", review: "Kurir Apes Iho ya" },
  { title: "Project Hail Mary", review: "Seru juga keknya temenan sama alien" },
  { title: "DUNE", review: "Sci-FI Bagus" },
  { title: "DUNE PART TWO", review: "PEAKKK WAR ATRADISEEEEEE" },
  { title: "Soulmate", review: "Pertemanan macam apa ini dawgh" },
  { title: "Weapons", review: "Nenek nya kena gb lho yah" },
  { title: "Arrival", review: "Mind blowing gila" },
  { title: "Shangri-La Frontier", review: "Burung Caboel" },
  { title: "The Intouchables", review: "Nyari karyawan malah dapet sahabat Iho ya" },
  // no. 97 Vindland Saga — komentar kosong, SKIP
  { title: "Doctor X : Mafia in White", review: "PEAK SERIES DOKTER DOKTERANNNNNNNN" },
  { title: "Sweet Home S3", review: "Yah gitu deh happy end sih harusnya" },
  { title: "BNHA S5", review: "Prepare War Bjir" },
  { title: "Dead End - Job", review: "Bagus ni wajib ada s2, masih banyak yang perlu dibahas jir ga paham paham bgt gw sama konsep yin and yang ini" },
  { title: "Godzilla Minus One", review: "Bisa bisanya tu kadal di war in jir" },
  { title: "The Remarried Empress", review: "Bagus jir, makan tu soviestu raja gajelas pantek" },
  { title: "Godzilla Minus Zero", review: "Atomic Breath nya terlalu iconic" },
  { title: "Look Back", review: "Plot Anjg short movie doang dahal" },
  { title: "The Odeseey", review: "Bang Toyip pulang\" langsung bantai bantai lho ya" },
  { title: "Other Mommy", review: "Absurd jir tu iblis dateng dari mana kocak" },
  { title: "Sunshine Through the Rain", review: "PEAKKK DRACIN Ingfokan cwe spek Xu Fangli" },
  { title: "Francesca Next Door", review: "Vampire imup" },
  { title: "Wednesday 1&2", review: "Emma mayrs disini cakep bgt jirs tp mlh jadi werewolf alpha lho ya" },
  { title: "Minecraft", review: "Nyawit ni sutradara tapi enjoy parah seruuu wkwkw steve anjg" },
  { title: "Ramayana", review: "Anjg 3h 28min tai pegel pantat gw, tapi emg bagus bgt jir sfx nya gila sih cgi nya juga oke" },
  { title: "COMPANION", review: "Bagus sih sex dollnya ngejar lho ya" },
];

// Load all movies once, match manually (SQLite doesn't support mode: insensitive)
const allMovies = await prisma.movie.findMany({ select: { id: true, title: true } });
const movieMap = new Map(allMovies.map(m => [m.title.toLowerCase().trim(), m]));

let updated = 0;
let skipped = 0;
const notFound = [];

for (const entry of reviews) {
  const movie = movieMap.get(entry.title.toLowerCase().trim());

  if (!movie) {
    notFound.push(entry.title);
    skipped++;
    continue;
  }

  await prisma.movie.update({
    where: { id: movie.id },
    data: { review: entry.review, status: 'DONE' }
  });
  updated++;
  console.log(`✅ [${updated}] "${movie.title}"`);
}

console.log('\n=============================');
console.log(`✅ Berhasil diupdate : ${updated}`);
console.log(`⏭️  Dilewati (skip)  : ${skipped} (Vindland Saga — komentar kosong)`);
if (notFound.length > 0) {
  console.log(`❌ Tidak ketemu di DB:`);
  notFound.forEach(t => console.log(`   - ${t}`));
} else {
  console.log(`✅ Semua judul match dengan DB`);
}

await prisma.$disconnect();
