import { db, branchesTable, discountsTable, videosTable, photosTable, graduatesTable, tryoutsTable, marketingTable, pool } from "@workspace/db";
import { sql } from "drizzle-orm";

async function main() {
  console.log("Seeding Bimbel Attin database...");

  await db.execute(sql`TRUNCATE TABLE branches RESTART IDENTITY CASCADE`);
  await db.execute(sql`TRUNCATE TABLE discounts RESTART IDENTITY CASCADE`);
  await db.execute(sql`TRUNCATE TABLE videos RESTART IDENTITY CASCADE`);
  await db.execute(sql`TRUNCATE TABLE photos RESTART IDENTITY CASCADE`);
  await db.execute(sql`TRUNCATE TABLE graduates RESTART IDENTITY CASCADE`);
  await db.execute(sql`TRUNCATE TABLE tryouts RESTART IDENTITY CASCADE`);
  await db.execute(sql`TRUNCATE TABLE marketing RESTART IDENTITY CASCADE`);

  await db.insert(branchesTable).values([
    { name: "Bimbel Attin Padang 1", city: "Padang", province: "Sumatera Barat", address: "Jl. Sawahan No. 12, Padang Timur", phone: "6281234567001", hours: "Senin–Sabtu, 08.00–20.00 WIB", username: "padang1", password: "padang1" },
    { name: "Bimbel Attin Padang 2", city: "Padang", province: "Sumatera Barat", address: "Jl. Khatib Sulaiman No. 88, Padang Utara", phone: "6281234567002", hours: "Senin–Sabtu, 08.00–20.00 WIB", username: "padang2", password: "padang2" },
    { name: "Bimbel Attin Lubuk Alung", city: "Lubuk Alung", province: "Sumatera Barat", address: "Jl. Raya Padang–Bukittinggi KM 25, Lubuk Alung", phone: "6281234567003", hours: "Senin–Sabtu, 08.00–19.00 WIB", username: "lubukalung", password: "lubukalung" },
    { name: "Bimbel Attin Pariaman", city: "Pariaman", province: "Sumatera Barat", address: "Jl. Imam Bonjol No. 45, Pariaman Tengah", phone: "6281234567004", hours: "Senin–Sabtu, 08.00–19.00 WIB", username: "pariaman", password: "pariaman" },
    { name: "Bimbel Attin Lubuk Sikaping", city: "Lubuk Sikaping", province: "Sumatera Barat", address: "Jl. Sudirman No. 31, Lubuk Sikaping, Pasaman", phone: "6281234567005", hours: "Senin–Sabtu, 08.00–19.00 WIB", username: "lubuksikaping", password: "lubuksikaping" },
    { name: "Bimbel Attin Lubuk Basung", city: "Lubuk Basung", province: "Sumatera Barat", address: "Jl. Diponegoro No. 14, Lubuk Basung, Agam", phone: "6281234567006", hours: "Senin–Sabtu, 08.00–19.00 WIB", username: "lubukbasung", password: "lubukbasung" },
    { name: "Bimbel Attin Padang Panjang", city: "Padang Panjang", province: "Sumatera Barat", address: "Jl. Sutan Syahrir No. 22, Padang Panjang", phone: "6281234567007", hours: "Senin–Sabtu, 08.00–19.00 WIB", username: "padangpanjang", password: "padangpanjang" },
    { name: "Bimbel Attin Bukittinggi", city: "Bukittinggi", province: "Sumatera Barat", address: "Jl. Ahmad Yani No. 67, Bukittinggi", phone: "6281234567008", hours: "Senin–Sabtu, 08.00–20.00 WIB", username: "bukittinggi", password: "bukittinggi" },
    { name: "Bimbel Attin Batusangkar", city: "Batusangkar", province: "Sumatera Barat", address: "Jl. Sudirman No. 9, Batusangkar, Tanah Datar", phone: "6281234567009", hours: "Senin–Sabtu, 08.00–19.00 WIB", username: "batusangkar", password: "batusangkar" },
    { name: "Bimbel Attin Payakumbuh", city: "Payakumbuh", province: "Sumatera Barat", address: "Jl. Soekarno Hatta No. 55, Payakumbuh", phone: "6281234567010", hours: "Senin–Sabtu, 08.00–20.00 WIB", username: "payakumbuh", password: "payakumbuh" },
    { name: "Bimbel Attin Bengkulu", city: "Bengkulu", province: "Bengkulu", address: "Jl. S. Parman No. 18, Ratu Samban, Bengkulu", phone: "6281234567011", hours: "Senin–Sabtu, 08.00–20.00 WIB", username: "bengkulu", password: "bengkulu" },
  ]);

  await db.insert(discountsTable).values([
    { code: "MARKETING10", pct: 100000, description: "Diskon Rp 100.000 dari tim marketing", active: true },
    { code: "REFERRAL15", pct: 150000, description: "Diskon Rp 150.000 referral siswa berprestasi", active: true },
    { code: "EARLYBIRD20", pct: 200000, description: "Diskon Rp 200.000 pendaftar awal", active: true },
  ]);

  await db.insert(videosTable).values([
    { title: "Trik Cepat Limit Fungsi UTBK", subject: "Matematika", level: "SMA / UTBK", description: "Bahas trik cepat menyelesaikan limit fungsi aljabar di soal UTBK.", dataUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", date: "2026-02-12" },
    { title: "Pembahasan Soal Penalaran Umum", subject: "TPS", level: "SMA / UTBK", description: "Strategi menjawab soal penalaran umum dalam waktu singkat.", dataUrl: "https://www.youtube.com/watch?v=oHg5SJYRHA0", date: "2026-02-20" },
    { title: "Tata Bahasa Indonesia Literasi", subject: "Literasi", level: "SMA / UTBK", description: "Pemahaman bacaan dan tata bahasa untuk subtes Literasi.", dataUrl: "https://www.youtube.com/watch?v=L_jWHffIx5E", date: "2026-03-01" },
    { title: "Reaksi Redoks Kimia Dasar", subject: "Kimia", level: "SMA Kelas 12", description: "Konsep oksidasi-reduksi dan latihan soal cepat.", dataUrl: "https://www.youtube.com/watch?v=ZZ5LpwO-An4", date: "2026-03-08" },
    { title: "Hukum Newton dalam Soal HOTS", subject: "Fisika", level: "SMA Kelas 11", description: "Penerapan hukum Newton di soal-soal HOTS UTBK.", dataUrl: "https://www.youtube.com/watch?v=hY7m5jjJ9mM", date: "2026-03-15" },
    { title: "Genetika Pewarisan Sifat", subject: "Biologi", level: "SMA Kelas 12", description: "Pewarisan sifat menurut hukum Mendel dengan latihan soal.", dataUrl: "https://www.youtube.com/watch?v=Hh3AmDRA9XY", date: "2026-03-22" },
  ]);

  await db.insert(photosTable).values([
    { title: "KBM Kelas Intensif Padang 1", caption: "Suasana belajar siswa intensif UTBK 2026", cat: "KBM", dataUrl: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=1200", date: "2026-02-10" },
    { title: "KBM Reguler Bukittinggi", caption: "Diskusi kelompok di kelas reguler.", cat: "KBM", dataUrl: "https://images.unsplash.com/photo-1571260899304-425eee4c7efc?w=1200", date: "2026-02-15" },
    { title: "Try Out Akbar SUMBAR", caption: "Try Out gabungan 11 cabang.", cat: "Try Out", dataUrl: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1200", date: "2026-02-25" },
    { title: "Try Out UTBK Bengkulu", caption: "Pelaksanaan try out cabang Bengkulu.", cat: "Try Out", dataUrl: "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=1200", date: "2026-03-05" },
    { title: "Workshop Strategi Belajar", caption: "Workshop motivasi belajar bersama alumni PTN.", cat: "Workshop", dataUrl: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=1200", date: "2026-03-12" },
    { title: "Workshop Manajemen Waktu", caption: "Workshop manajemen waktu menjelang UTBK.", cat: "Workshop", dataUrl: "https://images.unsplash.com/photo-1551836022-deb4988cc6c0?w=1200", date: "2026-03-19" },
    { title: "Outbound Bersama Siswa", caption: "Kegiatan outbound 11 cabang.", cat: "Lainnya", dataUrl: "https://images.unsplash.com/photo-1529390079861-591de354faf5?w=1200", date: "2026-03-26" },
  ]);

  await db.insert(graduatesTable).values([
    { title: "Lulusan PTN Angkatan 2025", year: "2025", caption: "Total 312 siswa lolos ke PTN ternama tahun 2025.", count: "312", universities: "UI, ITB, UGM, UNAND, UNP, UNRI, UNJA, UNIB, UNIBRAW, IPB", dataUrl: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200", date: "2025-08-01" },
    { title: "Lulusan PTN Angkatan 2024", year: "2024", caption: "Total 287 siswa lolos PTN dengan jalur SNBP, SNBT, dan Mandiri.", count: "287", universities: "UI, ITB, UGM, UNAND, UNP, UNRI, UNJA, UNIB, UNDIP, UNS", dataUrl: "https://images.unsplash.com/photo-1564981797816-1043664bf78d?w=1200", date: "2024-08-01" },
    { title: "Lulusan PTN Angkatan 2023", year: "2023", caption: "Total 256 siswa lolos PTN dari 11 cabang Bimbel Attin.", count: "256", universities: "UI, ITB, UGM, UNAND, UNP, UNRI, UNJA, UNIB", dataUrl: "https://images.unsplash.com/photo-1627556704290-2b1f5853ff78?w=1200", date: "2023-08-01" },
  ]);

  await db.insert(tryoutsTable).values([
    {
      title: "Try Out TPS - Penalaran Umum",
      description: "Latihan soal Tes Potensi Skolastik subtes Penalaran Umum.",
      cat: "TPS",
      grade: "UTBK/SNBT",
      subject: "TPS",
      duration: 30,
      questions: [
        { q: "Jika semua siswa Bimbel Attin rajin belajar, dan Andi adalah siswa Bimbel Attin, maka...", opts: ["Andi tidak rajin belajar", "Andi rajin belajar", "Andi mungkin rajin belajar", "Tidak dapat disimpulkan"], ans: 1, exp: "Berdasarkan silogisme: semua A adalah B, x adalah A, maka x adalah B." },
        { q: "Pola bilangan: 2, 6, 12, 20, 30, ... berikutnya adalah?", opts: ["40", "42", "44", "46"], ans: 1, exp: "Selisih: 4, 6, 8, 10, 12 → 30 + 12 = 42." },
        { q: "Antonim kata 'EFEKTIF' adalah...", opts: ["Efisien", "Hemat", "Sia-sia", "Berhasil"], ans: 2, exp: "Efektif berarti berhasil guna; antonimnya sia-sia." },
        { q: "Jika 2x + 3 = 11, maka x = ...", opts: ["3", "4", "5", "6"], ans: 1, exp: "2x = 8, x = 4." },
        { q: "Sinonim 'KOLABORASI' adalah...", opts: ["Persaingan", "Kerja sama", "Pertentangan", "Pemisahan"], ans: 1, exp: "Kolaborasi = bekerja sama." },
      ],
    },
    {
      title: "Try Out Matematika UTBK",
      description: "Latihan Matematika tingkat UTBK SNBT.",
      cat: "Matematika",
      grade: "UTBK/SNBT",
      subject: "Matematika",
      duration: 45,
      questions: [
        { q: "Nilai dari lim x→2 (x²-4)/(x-2) = ...", opts: ["0", "2", "4", "Tak terdefinisi"], ans: 2, exp: "(x-2)(x+2)/(x-2) = x+2 → 4." },
        { q: "Turunan dari f(x) = 3x² + 5x - 2 adalah...", opts: ["6x + 5", "3x + 5", "6x - 2", "9x + 5"], ans: 0, exp: "f'(x) = 6x + 5." },
        { q: "Integral ∫(2x + 1)dx = ...", opts: ["x² + x + C", "2x² + x + C", "x² + C", "2x + C"], ans: 0, exp: "∫(2x+1)dx = x² + x + C." },
        { q: "Jika sin θ = 3/5 dan θ di kuadran I, maka cos θ = ...", opts: ["3/5", "4/5", "5/4", "5/3"], ans: 1, exp: "Segitiga 3-4-5: cos θ = 4/5." },
        { q: "Persamaan kuadrat x² - 5x + 6 = 0 memiliki akar...", opts: ["1 dan 6", "2 dan 3", "-2 dan -3", "1 dan -6"], ans: 1, exp: "(x-2)(x-3)=0 → x = 2, 3." },
      ],
    },
    {
      title: "Try Out Literasi Bahasa Indonesia",
      description: "Latihan subtes Literasi Bahasa Indonesia.",
      cat: "Literasi",
      grade: "UTBK/SNBT",
      subject: "Literasi",
      duration: 30,
      questions: [
        { q: "Kalimat baku yang tepat adalah...", opts: ["Saya pergi ke sekolah dengan menggunakan sepeda", "Saya pergi ke sekolah memakai sepeda", "Saya ke sekolah pakai sepeda", "Saya naik sepeda ke sekolah"], ans: 3, exp: "Kalimat baku ringkas dan efektif." },
        { q: "Kata baku dari 'apotik' adalah...", opts: ["Apotek", "Apoteker", "Apotik", "Apotike"], ans: 0, exp: "Bentuk baku menurut KBBI adalah 'apotek'." },
        { q: "Imbuhan 'me-' pada kata 'memukul' berfungsi sebagai...", opts: ["Pasif", "Aktif transitif", "Aktif intransitif", "Refleksif"], ans: 1, exp: "Memukul = aktif transitif (memerlukan objek)." },
        { q: "Kalimat majemuk setara dihubungkan oleh konjungsi...", opts: ["Karena", "Sehingga", "Dan", "Jika"], ans: 2, exp: "Konjungsi 'dan' menghubungkan klausa setara." },
        { q: "Sinonim kata 'BIJAKSANA' adalah...", opts: ["Cerdik", "Arif", "Pintar", "Pandai"], ans: 1, exp: "Bijaksana paling dekat dengan 'arif'." },
      ],
    },
  ]);

  await db.insert(marketingTable).values([
    { name: "Rina Marlina", username: "marketing1", password: "marketing1", discCode: "MARKETING10" },
    { name: "Budi Santoso", username: "marketing2", password: "marketing2", discCode: "REFERRAL15" },
    { name: "Sari Dewi", username: "marketing3", password: "marketing3", discCode: "EARLYBIRD20" },
  ]);

  console.log("Seed selesai.");
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
