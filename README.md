# Simulator OSCE Skills Lab

Web app statis (tanpa build) untuk latihan OSCE 6 stase: 101 Anamnesis, 102 PPE/Aseptik,
103 Pemeriksaan fisik, 104 Ekstremitas, 105 Antropometri, 106 Integrasi.

## Alur
Halaman awal langsung masuk room. Tidak ada mode latihan, timer, atau durasi per stase (waktu mengikuti bel).
- **Koordinator**: buat room (kode 4 huruf), bagikan QR/link, isi daftar SGD, pantau **tabel feedback**
  (nama x stase). Ketuk sel untuk membaca feedback, lalu salin semua atau unduh CSV.
- **Penguji**: masuk room, pilih Penguji, pilih stase. Saat teman SGD masuk, ketuk namanya:
  soal diacak dari bank soal (tanpa ulang dalam satu room), bisa diacak ulang, dipilih dari bank, atau ditulis sendiri.
  Tombol "Tampilkan ke mahasiswa" menampilkan soal layar penuh. Checklist dipakai sebagai panduan:
  ketuk item yang perlu diperbaiki (tanpa nilai), tulis feedback, lalu **Selesai**. Hasilnya langsung masuk tabel koordinator.
- **Mahasiswa yang diuji** tidak perlu membuka aplikasi. Cukup masuk stase setiap bel berbunyi.
- Daftar SGD bawaan bisa ditulis di `config.js` (`SGD: ['Nama 1', 'Nama 2']`) supaya tidak perlu diketik ulang tiap room.

## Fitur tampilan
- Responsif: HP (1 kolom), tablet, laptop (daftar nama di kiri, lembar feedback di kanan).
- Mode gelap otomatis mengikuti pengaturan perangkat. Tanpa emoji.
- Naskah pasien bisa dicari (mis. ketik "obat").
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

## Mengubah / menambah soal
- `data-kasus.js`: kasus anamnesis & integrasi (naskah pasien, key findings, hipotesis, DD, TTV/PF).
- `data-stase.js`: checklist tiap stase + generator PPE (kombinasi APD) dan antropometri (angka acak + kunci hitung).
- Checklist mengikuti manual skills lab FK UNS 2026 dan catatan kelompok. Hal yang tidak tertulis di modul
  (mis. urutan lepas penutup kepala di luar ruang operasi) diberi tanda peringatan (!) di naskah penguji.

## Catatan batasan v1
- Z-score anak tidak dihitung otomatis; kunci menyebut grafik WHO yang dipakai + kategori Permenkes 2/2020.
- Jam tiap HP dipakai untuk timer; selisih jam antar HP biasanya < 1 detik.

## Sumber data (cek ulang 14 Des 2026)
- Checklist TTV (20 item), thorax (27), abdomen (23): persis manual Skill 1.2; contoh kalimat dari catatan "PEMFIS TTV THORAX ABDOMEN".
- Checklist anamnesis: 21 item checklist History Taking (modul Medical Interview) + 4 indikator respons emosi dari checklist Empati & Sambung Rasa (no. 13-16).
- Checklist integrasi: Lembar Evaluasi SL 106 (20 item).
- Checklist ekstremitas: manual SL104 Limb Motor; contoh kalimat dari catatan "Superior Prames".
- Checklist PPE & kebersihan tangan: Skill 1.1 checklist 1-8 + urutan pakai/lepas APD di bab 3.3 dan 3.4.
- Checklist antropometri: manual antropometri anak & dewasa; kategori z-score Permenkes 2/2020, IMT Asia-Pasifik, LILA WUS 23,5 cm, LILA balita < 12,5 cm (KEP).
- Kasus: 3 dari modul SL 106, 3 dari catatan Integrasi Thorax, 8 dari modul Medical Interview (5 skenario emosi + pusing, suara serak, batuk), 6 latihan tambahan dari contoh soal OSCE Day 1-4.
