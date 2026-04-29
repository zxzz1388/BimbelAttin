# 🏗️ Arsitektur & Prompt — Bimbel Attin
## GitHub Pages + Supabase

---

## 1. Gambaran Arsitektur

```
┌─────────────────────────────────────────────────────┐
│                    BROWSER USER                     │
└────────────────────────┬────────────────────────────┘
                         │ HTTPS
                         ▼
┌─────────────────────────────────────────────────────┐
│              GITHUB PAGES (Frontend)                │
│                                                     │
│  index.html  ──  semua UI dalam 1 file HTML         │
│  CSS inline  ──  dark/light mode, responsive        │
│  JS inline   ──  logic, routing, CMS, try out       │
│                                                     │
│  github.com/username/bimbel-attin                   │
└────────────────────────┬────────────────────────────┘
                         │ fetch() REST API
                         ▼
┌─────────────────────────────────────────────────────┐
│              SUPABASE (Backend)                     │
│                                                     │
│  PostgreSQL Database                                │
│  ├── branches         (data 11 cabang)              │
│  ├── registrations    (pendaftaran siswa)           │
│  ├── videos           (konten video)                │
│  ├── photos           (galeri foto)                 │
│  ├── graduates        (data lulusan PTN)            │
│  ├── discounts        (kode diskon)                 │
│  └── tryouts          (soal try out JSONB)          │
│                                                     │
│  REST API auto-generated oleh Supabase              │
│  Auth: anon key (read) + service key (write CMS)    │
│                                                     │
│  *.supabase.co                                      │
└─────────────────────────────────────────────────────┘
```

---

## 2. Flow Data

### Pengunjung Biasa (Public)
```
Buka website → Load HTML dari GitHub Pages
→ JS fetch() ke Supabase (anon key)
→ Tampilkan: cabang, video, galeri, lulusan, tryout
→ Submit form pendaftaran → INSERT ke registrations
→ Redirect ke WhatsApp admin cabang
```

### Admin CMS
```
Login admin (validasi di frontend vs branches table)
→ Dapat akses CMS panel
→ CRUD: video, foto, lulusan, diskon, tryout
→ Semua operasi via fetch() ke Supabase REST API
→ Data langsung update di database
```

---

## 3. Struktur Database Supabase

### SQL Setup — Jalankan di Supabase SQL Editor

```sql
-- ═══════════════════════════════════════
-- TABEL
-- ═══════════════════════════════════════

-- Cabang
CREATE TABLE branches (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  city        TEXT,
  address     TEXT,
  phone       TEXT,           -- format: 628xxx (untuk wa.me)
  province    TEXT,
  hours       TEXT,
  username    TEXT UNIQUE,    -- login admin cabang
  password    TEXT            -- simpan plain text dulu, upgrade ke hash nanti
);

-- Pendaftaran siswa
CREATE TABLE registrations (
  id          BIGSERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  phone       TEXT NOT NULL,
  email       TEXT,
  school      TEXT,
  grade       TEXT,
  program     TEXT NOT NULL,
  branch      TEXT NOT NULL,
  branch_id   INT REFERENCES branches(id),
  message     TEXT,
  status      TEXT DEFAULT 'Baru',  -- Baru | Disetujui | Ditolak
  disc_code   TEXT,
  disc_pct    INT DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Video pembelajaran
CREATE TABLE videos (
  id          SERIAL PRIMARY KEY,
  title       TEXT NOT NULL,
  subject     TEXT,
  data_url    TEXT,           -- URL video YouTube embed atau direct
  description TEXT,
  level       TEXT,
  date        TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Galeri foto
CREATE TABLE photos (
  id          SERIAL PRIMARY KEY,
  title       TEXT NOT NULL,
  caption     TEXT,
  cat         TEXT,           -- KBM | Try Out | Workshop | Lainnya
  data_url    TEXT,           -- URL gambar (Supabase Storage / external)
  date        TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Data lulusan PTN
CREATE TABLE graduates (
  id           SERIAL PRIMARY KEY,
  title        TEXT NOT NULL,
  year         TEXT,
  caption      TEXT,
  data_url     TEXT,
  count        TEXT,          -- jumlah siswa lolos
  universities TEXT,          -- nama univ dipisah koma
  date         TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- Kode diskon
CREATE TABLE discounts (
  id          SERIAL PRIMARY KEY,
  code        TEXT UNIQUE NOT NULL,
  pct         INT NOT NULL,   -- persentase diskon (10, 15, 20)
  description TEXT,
  active      BOOLEAN DEFAULT TRUE,
  used        INT DEFAULT 0
);

-- Paket Try Out (soal disimpan sebagai JSONB)
CREATE TABLE tryouts (
  id          SERIAL PRIMARY KEY,
  title       TEXT NOT NULL,
  description TEXT,
  cat         TEXT,           -- TPS | Matematika | Literasi | dll
  duration    INT,            -- durasi dalam menit
  questions   JSONB NOT NULL, -- array soal (lihat format di bawah)
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ═══════════════════════════════════════
-- ROW LEVEL SECURITY
-- ═══════════════════════════════════════

ALTER TABLE branches       ENABLE ROW LEVEL SECURITY;
ALTER TABLE registrations  ENABLE ROW LEVEL SECURITY;
ALTER TABLE videos         ENABLE ROW LEVEL SECURITY;
ALTER TABLE photos         ENABLE ROW LEVEL SECURITY;
ALTER TABLE graduates      ENABLE ROW LEVEL SECURITY;
ALTER TABLE discounts      ENABLE ROW LEVEL SECURITY;
ALTER TABLE tryouts        ENABLE ROW LEVEL SECURITY;

-- Public: boleh baca semua
CREATE POLICY "public read branches"      ON branches      FOR SELECT USING (true);
CREATE POLICY "public read registrations" ON registrations FOR SELECT USING (true);
CREATE POLICY "public read videos"        ON videos        FOR SELECT USING (true);
CREATE POLICY "public read photos"        ON photos        FOR SELECT USING (true);
CREATE POLICY "public read graduates"     ON graduates     FOR SELECT USING (true);
CREATE POLICY "public read discounts"     ON discounts     FOR SELECT USING (true);
CREATE POLICY "public read tryouts"       ON tryouts       FOR SELECT USING (true);

-- Public: boleh insert/update/delete (auth dihandle di frontend)
CREATE POLICY "public write branches"      ON branches      FOR ALL USING (true);
CREATE POLICY "public write registrations" ON registrations FOR ALL USING (true);
CREATE POLICY "public write videos"        ON videos        FOR ALL USING (true);
CREATE POLICY "public write photos"        ON photos        FOR ALL USING (true);
CREATE POLICY "public write graduates"     ON graduates     FOR ALL USING (true);
CREATE POLICY "public write discounts"     ON discounts     FOR ALL USING (true);
CREATE POLICY "public write tryouts"       ON tryouts       FOR ALL USING (true);

-- ═══════════════════════════════════════
-- SEED DATA AWAL
-- ═══════════════════════════════════════

INSERT INTO branches (name, city, address, phone, province, hours, username, password) VALUES
('Padang 1 - Lolong',         'Padang',          'Jl. Lolong No. 1',             '6281200000001', 'Sumatera Barat', 'Senin-Sabtu 08.00-21.00', 'padang1',     'cabang1'),
('Padang 2 - Gunung Pangilun','Padang',          'Jl. Gunung Pangilun No. 5',    '6281200000002', 'Sumatera Barat', 'Senin-Sabtu 08.00-21.00', 'padang2',     'cabang2'),
('Lubuk Alung',               'Lubuk Alung',     'Jl. Raya Padang-Bukittinggi',  '6281200000003', 'Sumatera Barat', 'Senin-Sabtu 08.00-21.00', 'lubukalung',  'cabang3'),
('Pariaman',                  'Pariaman',        'Jl. Sudirman No. 12',          '6281200000004', 'Sumatera Barat', 'Senin-Sabtu 08.00-21.00', 'pariaman',    'cabang4'),
('Lubuk Sikaping',            'Lubuk Sikaping',  'Jl. Lintas Sumatera',          '6281200000005', 'Sumatera Barat', 'Senin-Sabtu 08.00-21.00', 'lbksikaping', 'cabang5'),
('Lubuk Basung',              'Lubuk Basung',    'Jl. Diponegoro No. 8',         '6281200000006', 'Sumatera Barat', 'Senin-Sabtu 08.00-21.00', 'lbkbasung',   'cabang6'),
('Padang Panjang',            'Padang Panjang',  'Jl. Soekarno Hatta No. 3',    '6281200000007', 'Sumatera Barat', 'Senin-Sabtu 08.00-21.00', 'pdgpanjang',  'cabang7'),
('Bukittinggi',               'Bukittinggi',     'Jl. A. Yani No. 15',           '6281200000008', 'Sumatera Barat', 'Senin-Sabtu 08.00-21.00', 'bukittinggi', 'cabang8'),
('Batusangkar',               'Batusangkar',     'Jl. Sultan Alam No. 7',        '6281200000009', 'Sumatera Barat', 'Senin-Sabtu 08.00-21.00', 'batusangkar', 'cabang9'),
('Payakumbuh',                'Payakumbuh',      'Jl. Soekarno Hatta No. 22',   '6281200000010', 'Sumatera Barat', 'Senin-Sabtu 08.00-21.00', 'payakumbuh',  'cabang10'),
('Bengkulu',                  'Bengkulu',        'Jl. Ahmad Yani No. 10',        '6281200000011', 'Bengkulu',       'Senin-Sabtu 08.00-21.00', 'bengkulu',    'cabang11');

INSERT INTO discounts (code, pct, description, active) VALUES
('MARKETING10', 10, 'Diskon Tim Marketing', true),
('REFERRAL15',  15, 'Diskon Referral',       true),
('EARLYBIRD20', 20, 'Diskon Early Bird',     true);
```

### Format JSONB untuk kolom `questions` di tabel tryouts

```json
[
  {
    "q": "Teks soal di sini...",
    "opts": ["Pilihan A", "Pilihan B", "Pilihan C", "Pilihan D"],
    "ans": 0,
    "exp": "Penjelasan jawaban benar..."
  }
]
```

---

## 4. Konfigurasi Frontend (HTML)

Ganti 2 variabel ini di bagian atas `<script>` di `index.html`:

```javascript
const SUPABASE_URL  = 'https://xxxxxxxxxxxxxx.supabase.co';
const SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';
```

Cara dapat keduanya:
- Supabase Dashboard → Settings → API
- **Project URL** → isi ke `SUPABASE_URL`
- **anon / public key** → isi ke `SUPABASE_ANON`

---

## 5. Helper Function Supabase REST

Tambahkan ini di awal `<script>`, gantikan fungsi `sv()` dan `loadFromLocal()` lama:

```javascript
// ═══ SUPABASE HELPER ═══
const SUPABASE_URL  = 'GANTI_INI';
const SUPABASE_ANON = 'GANTI_INI';

async function sbFetch(table, method = 'GET', body = null, params = '') {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}${params}`, {
    method,
    headers: {
      'apikey': SUPABASE_ANON,
      'Authorization': `Bearer ${SUPABASE_ANON}`,
      'Content-Type': 'application/json',
      'Prefer': method === 'POST' ? 'return=representation' : ''
    },
    body: body ? JSON.stringify(body) : null
  });
  if (!res.ok) throw new Error(await res.text());
  return method === 'DELETE' ? null : res.json();
}

// Shorthand
const sbGet    = (t, p='')    => sbFetch(t, 'GET',    null, p);
const sbInsert = (t, data)    => sbFetch(t, 'POST',   data);
const sbUpdate = (t, id, data)=> sbFetch(t, 'PATCH',  data, `?id=eq.${id}`);
const sbDelete = (t, id)      => sbFetch(t, 'DELETE', null, `?id=eq.${id}`);
```

---

## 6. Pola Penggunaan di Kode

### Load data saat init
```javascript
async function loadData() {
  const [branches, videos, photos, grads, discounts, tryouts] = await Promise.all([
    sbGet('branches', '?order=id'),
    sbGet('videos',   '?order=created_at.desc'),
    sbGet('photos',   '?order=created_at.desc'),
    sbGet('graduates','?order=year.desc'),
    sbGet('discounts','?active=eq.true'),
    sbGet('tryouts',  '?order=id'),
  ]);
  DB.branches  = branches;
  DB.videos    = videos;
  DB.photos    = photos;
  DB.grads     = grads;
  DB.discounts = discounts;
  DB.tryouts   = tryouts;
  initApp();
}
```

### Submit pendaftaran
```javascript
async function submitReg() {
  // ... validasi ...
  await sbInsert('registrations', {
    name: n, phone: p, email, school, grade,
    program: pr, branch: bv, branch_id: branch.id,
    message, disc_code, disc_pct,
    status: 'Baru'
  });
}
```

### Tambah video (CMS)
```javascript
async function saveVideo() {
  await sbInsert('videos', { title, subject, data_url, description, level, date: today() });
  await refreshVideos();
}
```

### Hapus foto (CMS)
```javascript
async function delPhoto(id) {
  await sbDelete('photos', id);
  DB.photos = DB.photos.filter(p => p.id !== id);
  goCms('photos');
}
```

### Update status pendaftaran (approve/reject)
```javascript
async function approveReg(id) {
  await sbUpdate('registrations', id, { status: 'Disetujui' });
  DB.regs = await sbGet('registrations', '?order=created_at.desc');
  goCms('approve');
}
```

### Validasi login admin cabang dari DB
```javascript
async function doLogin() {
  const user = document.getElementById('luser').value.trim();
  const pass  = document.getElementById('lpw').value;

  if (user === 'admin' && pass === 'admin123') {
    loggedUser = 'super'; enterCms(); return;
  }

  // Cek ke Supabase
  const rows = await sbGet('branches',
    `?username=eq.${encodeURIComponent(user)}&password=eq.${encodeURIComponent(pass)}`
  );
  if (rows.length) { loggedUser = rows[0].id; enterCms(); return; }

  document.getElementById('lerr').textContent = 'Username atau password salah.';
  document.getElementById('lerr').style.display = 'block';
}
```

---

## 7. Struktur Repo GitHub

```
bimbel-attin/
├── index.html          ← satu-satunya file (semua ada di sini)
└── README.md           ← opsional
```

### Setup GitHub Pages
1. Buat repo baru di GitHub (public)
2. Upload `index.html` (rename dari `bimbel-attin.html`)
3. Settings → Pages → Source: **Deploy from branch** → `main` → `/root`
4. Tunggu ~1 menit → website live di `https://username.github.io/bimbel-attin`

---

## 8. Urutan Pengerjaan (Checklist)

```
[ ] 1. Buat project di supabase.com
[ ] 2. Jalankan SQL setup + seed data (lihat section 3)
[ ] 3. Copy Project URL dan anon key dari Settings → API
[ ] 4. Buka index.html, isi SUPABASE_URL dan SUPABASE_ANON
[ ] 5. Ganti fungsi loadData() → async pakai sbGet()
[ ] 6. Ganti submitReg() → async pakai sbInsert()
[ ] 7. Ganti fungsi CMS (save/del video, foto, dll) → async pakai sbInsert/sbDelete
[ ] 8. Ganti doLogin() → cek ke tabel branches di Supabase
[ ] 9. Test di browser lokal (buka file langsung)
[ ] 10. Push ke GitHub → enable GitHub Pages
[ ] 11. Test live di username.github.io/bimbel-attin
```

---

## 9. Prompt untuk Claude (Kerjakan Nanti)

Simpan dan pakai prompt ini saat mau mengerjakan integrasi:

---

### PROMPT UTAMA — Integrasi Supabase

```
Saya punya website bimbel single-file HTML (bimbel-attin.html).
Saat ini semua data disimpan di localStorage (variabel DB dan fungsi sv/loadFromLocal).

Tolong integrasikan ke Supabase dengan ketentuan:

SUPABASE_URL  = "[ISI URL KAMU]"
SUPABASE_ANON = "[ISI ANON KEY KAMU]"

Yang perlu diubah:
1. Tambahkan helper sbFetch, sbGet, sbInsert, sbUpdate, sbDelete di awal script
2. Ubah fungsi loadData() menjadi async, load semua tabel dari Supabase sekaligus (Promise.all)
3. Ubah submitReg() menjadi async, INSERT ke tabel registrations
4. Ubah doLogin() menjadi async, query tabel branches untuk validasi admin cabang
5. Ubah semua fungsi CMS (saveVideo, delVideo, savePhoto, delPhoto, approveReg, rejectReg) 
   menjadi async pakai sbInsert/sbUpdate/sbDelete
6. Setelah setiap operasi CMS, refresh data dari Supabase (bukan dari localStorage)
7. Jaga semua fitur lain tetap berjalan (tryout, dark mode, halaman publik)
8. Jangan hapus fallback data DEF — tetap dipakai kalau Supabase gagal

Berikut file HTML-nya: [PASTE ISI index.html]
```

---

### PROMPT TAMBAHAN — Upload Foto ke Supabase Storage

```
Tambahkan fitur upload foto ke Supabase Storage untuk form tambah foto dan video di CMS.

Setup Storage:
- Bucket name: "media"
- Public bucket: yes

Yang perlu ditambahkan:
1. Fungsi uploadFile(file, folder) yang upload ke Supabase Storage bucket "media"
2. Return public URL dari file yang diupload
3. Di form tambah foto CMS: ganti input URL dengan file picker
4. Di form tambah video CMS: tambah opsi upload thumbnail
5. Tampilkan preview sebelum upload

SUPABASE_URL  = "[ISI URL KAMU]"
SUPABASE_ANON = "[ISI ANON KEY KAMU]"
```

---

### PROMPT TAMBAHAN — Halaman Tryout dari Database

```
Ubah data tryout agar load dari Supabase, bukan dari hardcode.
Tambahkan juga fitur CMS untuk tambah/edit/hapus soal tryout:
- Form tambah paket tryout (judul, kategori, durasi)
- Form tambah soal per paket (pertanyaan, 4 pilihan, index jawaban benar, penjelasan)
- Tampilkan daftar soal yang sudah ada per paket
- Tombol hapus soal individual

Data soal disimpan di kolom questions (JSONB array) di tabel tryouts.
```

---

### PROMPT TAMBAHAN — Notifikasi Email via Supabase Edge Function

```
Tambahkan notifikasi email otomatis saat ada pendaftaran baru.
Gunakan Supabase Edge Function + Resend.com (email API gratis).

Yang dibutuhkan:
1. Buat Edge Function "notify-registration" di Supabase
2. Trigger: setiap INSERT ke tabel registrations
3. Kirim email ke admin dengan data pendaftar
4. Template email HTML yang rapi

Saya sudah punya RESEND_API_KEY = "[ISI KEY KAMU]"
```

---

## 10. Catatan Keamanan

> ⚠️ **Penting sebelum go-live:**

- **anon key aman** dipakai di frontend — ini by design Supabase, dikontrol oleh RLS
- **Password admin cabang** saat ini plain text → upgrade ke bcrypt/hash setelah MVP jalan
- **Super admin** (`admin/admin123`) sebaiknya diganti ke Supabase Auth setelah stable
- **RLS policy** yang ada membolehkan semua operasi publik → cukup untuk MVP, perketat setelah launch
- Jangan pernah expose **service_role key** di frontend

---

*Dokumen ini dibuat untuk proyek Bimbel Attin Indonesia*
*Stack: GitHub Pages (frontend) + Supabase (backend)*
