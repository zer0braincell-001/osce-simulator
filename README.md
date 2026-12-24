# Simulator OSCE Skills Lab

Web app statis (tanpa build) untuk latihan OSCE 6 stase: 101 Anamnesis, 102 PPE/Aseptik,
103 Pemeriksaan fisik, 104 Ekstremitas, 105 Antropometri, 106 Integrasi.

## Alur
Halaman awal dipakai untuk masuk room sebagai Koordinator atau Penguji, atau membuka **Latihan mandiri** tanpa room.
Tidak ada timer atau durasi per stase (waktu mengikuti bel).
- **Koordinator**: buat room (kode 4 huruf), bagikan QR/link, isi daftar SGD, pantau **tabel feedback**
  (nama x stase). Ketuk sel untuk membaca feedback, lalu salin semua atau unduh CSV.
- **Penguji**: masuk room, pilih Penguji, pilih stase, lalu pilih **soal** dari bank soal (sama dengan file
  *Bank Soal OSCE Latihan*, 38 soal) atau tekan Acak. Lembar penilaian modul yang cocok otomatis terpilih. Soal berlaku untuk
  semua nama di stase itu. Saat teman SGD masuk, ketuk namanya: muncul soal dan tugas kandidat, panduan pasien simulasi,
  kunci, dan **checklist penilaian** (skor 0 tidak dilakukan / salah atau 1 dilakukan benar, tombol – untuk butir yang tidak diminta soal). Tulis feedback, lalu
  **Selesai**. Nilai (%) dan feedback langsung masuk tabel koordinator.
  - Semua soal APD (102) tanpa gown; butir gown di checklist 6-7 dinilai sebagai apron.
  - Lembar penilaian: 101 History Taking (21 butir) + respons emosi; 102 checklist 1-8 Skill 1.1; 103 tanda vital, thorax,
    abdomen; 104 superior, inferior; 105 lembar antropometri dewasa & anak; 106 lembar evaluasi Integrasi (20 butir).
  - Soal di luar bank soal: buka "Atur lembar penilaian sendiri" lalu centang lembarnya.
  - Bank soal ada di `data-soal.js`. Feedback menyimpan soal dan lembarnya sendiri, jadi mengganti soal stase tidak
    mengubah nilai yang sudah tersimpan.
- **Mahasiswa yang diuji** tidak perlu membuka aplikasi. Cukup masuk stase setiap bel berbunyi.
- Daftar SGD bawaan bisa ditulis di `config.js` (`SGD: ['Nama 1', 'Nama 2']`) supaya tidak perlu diketik ulang tiap room.

## Latihan mandiri
Bisa dibuka tanpa kode room dan tanpa nama (`#/latihan`). Semuanya berjalan di perangkat itu saja: tidak masuk room, tidak
mengirim apa pun ke Supabase, dan tidak muncul di tabel koordinator. Kalau tab-nya tadinya di dalam room, koneksi room
dilepas dulu dan tersambung lagi saat masuk room kembali.
- **APD dan cuci tangan** (`#/latihan/apd`), jawaban tertutup sampai diketuk:
  - *Sesuai modul* (bawaan): generator `ppe` di `data-stase.js`, 41 kombinasi. Semua kombinasi yang memakai gown atau
    jubah operasi dibuang. Catatan "Cek ke instruktur" dari generator ikut tampil di jawaban.
  - *Acak bebas (urutan SGD)*: tiap alat dan teknik cuci tangan diacak sendiri-sendiri, jadi kombinasinya bisa tidak
    realistis, dan urutannya berbeda dari modul. Menyimpan 10 soal terakhir selama halaman belum dimuat ulang.
- **Antropometri** (`#/latihan/antropometri`): kasus acak IMT/U, BB/U, PB/U atau TB/U, BB/PB atau BB/TB, dan IMT dewasa,
  dengan penilaian, langkah hitung, dan grafik. Tanggal ukur = tanggal hari ini. Statistik disimpan di browser.
  - Anak: tabel LMS WHO 2006 (0-5 tahun) dan WHO 2007 (5-19 tahun) di `who.json`, kategori Permenkes 2/2020.
    `who.json` jangan diubah; berkas ini hanya dimuat saat halaman antropometri dibuka.
  - Dewasa: IMT Asia-Pasifik, sama dengan soal 5.1 (< 18,5 kurang; 18,5-22,9 normal; 23-24,9 BB lebih;
    25-29,9 obesitas I; >= 30 obesitas II).
- Kode: `latihan.js` (halaman) dan `latihan-antro-logic.js` (perhitungan, keluar sebagai `window.AntroWHO`).

## Room
- Room tidak disimpan di server. Isinya tersimpan di browser tiap HP dan disalin antar HP lewat Supabase, jadi masuk lagi
  dengan kode yang sama akan memunculkan data lama. Untuk sesi baru: tekan **Buat room** (kode baru) atau tombol
  **Kosongkan** di tabel koordinator (hapus semua feedback di semua HP yang online; daftar SGD tetap). Download CSV dulu.

## Audio OSCE
- `audio/osce.m4a` (88 menit, diedit dari OSCE.mp3, AAC 1,5 MB). Urutannya:
  pembukaan sekitar 14 detik, lalu tiap putaran: suara "silakan masuk, silakan membaca soal" + 5 detik baca soal,
  putaran 7 menit penuh sampai bel, bel berbunyi, suara pindah stase + 10 detik pindah, lalu putaran berikutnya.
  Bunyi peringatan sekitar 66 detik sebelum bel. Bel ke-12 (menit 87:56) = selesai.
  Hening ditambahkan di tengah putaran dan sesudah suara pindah stase supaya durasinya pas.
  Dipakai m4a, bukan mp3: di MP3 VBR, lompat posisi (seek) di browser bisa meleset 4 sampai 6 detik dari suara aslinya.
- Koordinator menekan **Mulai audio**; audio berbunyi dari HP/laptop koordinator (sambungkan ke speaker, layar dibiarkan menyala).
- iPhone/iPad hanya memutar audio yang dimulai dari ketukan. Kalau HP menahan audio, ikon speaker berkedip dan muncul
  tombol **Ketuk untuk menyalakan suara**. App tidak memakai AudioContext (di iOS bisa membuat suara ikut mati saat mode senyap)
  dan meminta sesi audio "playback" di iOS 17 ke atas.
- Penguji bisa menekan **Bunyikan** (atau ikon speaker di pojok atas) supaya audio juga berbunyi dari HP-nya. Semua HP mengikuti
  posisi audio koordinator: jam tiap HP disamakan dulu dengan jam koordinator (pesan bolak-balik seperti NTP), lalu tiap player
  digeser halus (kecepatan 0,88 sampai 1,12) atau dilompatkan kalau selisihnya lebih dari 0,3 detik. Tiap HP punya tombol
  geser ±0,1 detik untuk menyetel manual. Jeda, ulang, dan lompat ikut ke semua HP.
- Semua penguji melihat sisa waktu sampai bel berikutnya di pojok atas (mis. "P3 · 04:12"). Jeda/ulang/lompat ke bel
  tertentu ikut tersinkron.

## Fitur tampilan
- Tema bisa dipilih: Otomatis (ikut perangkat), Terang, atau Gelap. Tombol di pojok kanan atas, disimpan per perangkat.
- Responsif: HP (1 kolom), tablet, laptop (daftar nama di kiri, lembar feedback di kanan).
- Tanpa emoji.
- Bisa dipasang ke layar utama (PWA).

## Menyambungkan HP (Supabase Realtime, gratis)
Tanpa langkah ini app jalan di **mode tes**: sinkron hanya antar tab di satu perangkat.
1. Buka https://supabase.com → Sign in → **New project** (nama bebas, region Singapore, password DB bebas).
2. Setelah project jadi: **Project Settings → API** (atau **Data API**). Salin **Project URL** dan key **anon public**.
3. Isi `config.js`:
   ```js
   SUPABASE_URL: 'https://xxxx.supabase.co',
   SUPABASE_ANON_KEY: 'eyJ...',
   ```
Tidak perlu bikin tabel. App hanya memakai kanal *broadcast* Realtime. Feedback tersimpan di HP-HP dalam room
(localStorage) dan ikut tersalin ke HP yang baru masuk; salin atau unduh CSV dari HP koordinator setelah selesai.

## Deploy
Folder ini bisa langsung di-upload ke Vercel (New Project → import repo / drag folder), Netlify, atau GitHub Pages.
Tidak ada build step. Buka `index.html` lewat http (bukan file://).

## Bank soal dan checklist
Skenario dan checklist ada di `data-kasus.js` dan `data-stase.js`, diambil dari manual skills lab FK UNS 2026
(Skill 1.1 APD checklist 1-8, Skill 1.2 tanda vital & IPPA thorax/abdomen, Limb Motor superior/inferior,
Antropometri dewasa & anak, Medical Interview/History Taking, Integrasi I).

## Mengubah / menambah soal
- `data-kasus.js`: kasus anamnesis & integrasi (naskah pasien, key findings, hipotesis, DD, TTV/PF).
- `data-stase.js`: checklist tiap stase + generator PPE (kombinasi APD) dan antropometri (angka acak + kunci hitung).
- Checklist mengikuti manual skills lab FK UNS 2026 dan catatan kelompok. Hal yang tidak tertulis di modul
  (mis. urutan lepas penutup kepala di luar ruang operasi) diberi tanda peringatan (!) di naskah penguji.

## Catatan batasan v1
- Di stase 105 (Penguji), Z-score anak tidak dihitung otomatis; kunci menyebut grafik WHO yang dipakai + kategori Permenkes 2/2020.

## Sumber data (cek ulang 14 Des 2026)
- Checklist TTV (20 item), thorax (27), abdomen (23): persis manual Skill 1.2; contoh kalimat dari catatan "PEMFIS TTV THORAX ABDOMEN".
- Checklist anamnesis: 21 item checklist History Taking (modul Medical Interview) + 4 indikator respons emosi dari checklist Empati & Sambung Rasa (no. 13-16).
- Checklist integrasi: Lembar Evaluasi SL 106 (20 item).
- Checklist ekstremitas: manual SL104 Limb Motor; contoh kalimat dari catatan "Superior Prames".
- Checklist PPE & kebersihan tangan: Skill 1.1 checklist 1-8 + urutan pakai/lepas APD di bab 3.3 dan 3.4.
- Checklist antropometri: manual antropometri anak & dewasa; kategori z-score Permenkes 2/2020, IMT Asia-Pasifik, LILA WUS 23,5 cm, LILA balita < 12,5 cm (KEP).
- Kasus: 3 dari modul SL 106, 3 dari catatan Integrasi Thorax, 8 dari modul Medical Interview (5 skenario emosi + pusing, suara serak, batuk), 6 latihan tambahan dari contoh soal OSCE Day 1-4.
