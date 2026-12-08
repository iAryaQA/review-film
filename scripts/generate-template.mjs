import XLSX from 'xlsx';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Sheet 1: Data template dengan contoh
const dataSheet = [
  // Header row
  ['title', 'year', 'director', 'duration', 'genre', 'description', 'posterUrl', 'status', 'isFavorite', 'type', 'totalSeasons', 'totalEpisodes'],
  // Example rows
  ['Inception', 2010, 'Christopher Nolan', 148, 'Sci-Fi,Thriller', 'A thief who steals corporate secrets', '', 'DONE', 'false', 'MOVIE', '', ''],
  ['The Matrix', 1999, 'Wachowski Sisters', 136, 'Sci-Fi,Action', 'A hacker discovers reality is simulated', '', 'DONE', 'true', 'MOVIE', '', ''],
  ['Breaking Bad', 2008, 'Vince Gilligan', 47, 'Crime,Drama,Thriller', 'A chemistry teacher turned meth producer', '', 'DONE', 'true', 'SERIES', 5, 62],
  ['Stranger Things', 2016, 'The Duffer Brothers', 50, 'Sci-Fi,Horror,Drama', 'Kids uncover supernatural mysteries', '', 'WATCHLIST', 'false', 'SERIES', 4, 34],
];

// Sheet 2: Instructions
const instructionsSheet = [
  ['PANDUAN IMPORT FILM & SERIES'],
  [''],
  ['Kolom yang tersedia:'],
  ['title', '(Wajib) Judul film atau series'],
  ['year', '(Opsional) Tahun rilis, contoh: 2010'],
  ['director', '(Opsional) Nama sutradara/creator'],
  ['duration', '(Opsional) Durasi dalam menit, contoh: 148 untuk film, 47 untuk durasi per episode series'],
  ['genre', '(Opsional) Genre dipisah koma, contoh: Sci-Fi,Thriller'],
  ['', 'Pilihan: Action, Adventure, Animation, Comedy, Crime, Documentary, Drama, Fantasy, Horror, Mystery, Romance, Sci-Fi, Thriller, War, Western'],
  ['description', '(Opsional) Deskripsi singkat'],
  ['posterUrl', '(Opsional) URL gambar poster'],
  ['status', '(Opsional) Status menonton: WATCHLIST, WATCHING, atau DONE. Default: WATCHLIST'],
  ['isFavorite', '(Opsional) Apakah favorit: true atau false. Default: false'],
  ['type', '(Opsional) Tipe konten: MOVIE atau SERIES. Default: MOVIE'],
  ['totalSeasons', '(Opsional) Jumlah season untuk series, contoh: 5'],
  ['totalEpisodes', '(Opsional) Total episode untuk series, contoh: 62'],
  [''],
  ['Cara menggunakan:'],
  ['1. Isi data mulai dari baris 2 (di bawah header)'],
  ['2. Hanya kolom "title" yang wajib diisi'],
  ['3. Untuk series, isi type=SERIES dan totalEpisodes/totalSeasons jika diketahui'],
  ['4. Simpan file ini sebagai .xlsx atau export ke .csv'],
  ['5. Upload di halaman Movies > tombol Import'],
  [''],
  ['Tips:'],
  ['- Untuk genre, pisahkan dengan koma tanpa spasi tambahan'],
  ['- Film/series yang sudah ada (judul sama) akan di-skip otomatis'],
  ['- Kolom kosong akan diabaikan'],
  ['- totalEpisodes dan totalSeasons hanya untuk type=SERIES'],
];

// Create workbook
const wb = XLSX.utils.book_new();

// Add data sheet
const ws1 = XLSX.utils.aoa_to_sheet(dataSheet);
// Set column widths
ws1['!cols'] = [
  { wch: 20 }, // title
  { wch: 6 },  // year
  { wch: 20 }, // director
  { wch: 10 }, // duration
  { wch: 20 }, // genre
  { wch: 40 }, // description
  { wch: 15 }, // posterUrl
  { wch: 12 }, // status
  { wch: 12 }, // isFavorite
  { wch: 10 }, // type
  { wch: 12 }, // totalSeasons
  { wch: 14 }, // totalEpisodes
];
XLSX.utils.book_append_sheet(wb, ws1, 'Data');

// Add instructions sheet
const ws2 = XLSX.utils.aoa_to_sheet(instructionsSheet);
ws2['!cols'] = [{ wch: 15 }, { wch: 70 }];
XLSX.utils.book_append_sheet(wb, ws2, 'Panduan');

// Write file
const outputPath = join(__dirname, '..', 'public', 'import-template.xlsx');
XLSX.writeFile(wb, outputPath);

console.log('✅ Template Excel berhasil dibuat:', outputPath);
