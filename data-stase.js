// Definisi 6 stase, checklist, dan generator soal.
// Checklist diambil dari manual skills lab FK UNS 2026 + catatan kelompok (contoh kalimat).
// Format item: { t: teks yang dinilai, c: contoh kalimat / tips (opsional), b: bobot (default 1) }
// Skor tiap item: 0 = tidak dilakukan / salah, 1 = dilakukan belum sempurna, 2 = sempurna (atau N/A).

(function () {
  const H = {}; // helper
  H.pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
  H.int = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
  H.round1 = (x) => Math.round(x * 10) / 10;
  H.round2 = (x) => Math.round(x * 100) / 100;

  function identitas(rng, jk, usia, pekerjaan, emosiTetap) {
    const g = jk === 'LP' ? H.pick(rng, ['L', 'P']) : jk;
    return {
      jk: g,
      nama: H.pick(rng, NAMA[g]),
      sapaan: g === 'L' ? 'Bapak/Mas' : 'Ibu/Mbak',
      lp: g === 'L' ? 'laki-laki' : 'perempuan',
      usia: Array.isArray(usia) ? H.int(rng, usia[0], usia[1]) : usia,
      pekerjaan: pekerjaan || 'Mahasiswa',
      alamat: H.pick(rng, ALAMAT),
      status: H.pick(rng, ['Belum menikah', 'Belum menikah', 'Menikah']),
      emosi: emosiTetap ? EMOSI.find((e) => e.id === emosiTetap) : H.pick(rng, EMOSI),
    };
  }

  // ---------- Checklist ----------
  const CL = {};

  // Checklist History Taking (Modul Medical Interview & History Taking, no. 1-21) + indikator emosi dari checklist Empati & Sambung Rasa (no. 13-16).
  CL.anamnesis = [
    { g: 'Membuka wawancara' },
    { t: 'Menyapa, memperkenalkan diri, sikap hormat, mengidentifikasi & konfirmasi masalah, menegosiasikan agenda', c: '"Selamat pagi, silakan duduk. Perkenalkan saya dokter ... Apakah posisi duduknya sudah nyaman? ... Ada yang bisa saya bantu?"' },
    { g: 'Sambung rasa' },
    { t: 'Non-verbal sesuai, menulis tidak mengganggu wawancara, tidak menghakimi, empati & dukungan, tampak percaya diri', c: '"Mohon maaf, saya izin wawancara sambil menulis ya." Kontak mata, intonasi mantap.' },
    { g: 'Anamnesis' },
    { t: 'Identitas: nama lengkap, alamat lengkap, tempat/tanggal lahir/umur, pekerjaan, status perkawinan', c: 'NUPAS. "Informasi yang Bapak berikan akan saya jaga kerahasiaannya, apakah bersedia?"' },
    { t: 'Keluhan utama', c: 'Dengarkan cerita pasien tanpa terlalu cepat memotong.' },
    { t: 'Lokasi', c: '"Sakitnya di sebelah mana? Menjalar?"' },
    { t: 'Onset dan kronologi', c: '"Sejak kapan? Tiba-tiba atau perlahan? Terus-menerus atau hilang timbul?"' },
    { t: 'Kualitas keluhan', c: '"Rasanya seperti apa? Ditusuk, diremas, terbakar?"' },
    { t: 'Kuantitas keluhan', c: '"Skala 1-10? Sampai mengganggu aktivitas? Berapa kali sehari?"' },
    { t: 'Faktor pemberat' },
    { t: 'Faktor peringan', c: '"Sudah coba minum obat?"' },
    { t: 'Gejala penyerta yang relevan dengan keluhan & diagnosis banding' },
    { t: 'Riwayat penyakit dahulu', c: 'Keluhan serupa, rawat inap, penyakit kronik; haid bila perempuan.' },
    { t: 'Riwayat kesehatan keluarga' },
    { t: 'Riwayat sosial ekonomi (personal, sosial, lingkungan)', c: '"Berobat dengan biaya pribadi, asuransi, atau BPJS?"' },
    { t: 'Kebiasaan pribadi: kebiasaan, penggunaan obat, alergi, faktor risiko', c: '"Mohon maaf sebelumnya, apakah Bapak merokok atau minum alkohol?"' },
    { g: 'Strategi anamnesis' },
    { t: 'Bahasa mudah dipahami pasien' },
    { t: 'Pertanyaan terbuka secara tepat' },
    { t: 'Pertanyaan tertutup secara tepat' },
    { t: 'Urutan wawancara logis / tepat', c: 'Perpindahan topik smooth (signposting).' },
    { t: 'Memperhatikan waktu' },
    { g: 'Menutup wawancara' },
    { t: 'Tanya hal yang terlewat, resume anamnesis, contracting, signposting', b: 2, c: '"Saya izin menyimpulkan kembali... Apakah ada yang terlewat? Selanjutnya akan dilakukan pemeriksaan fisik, apakah Bapak bersedia?"' },
    { g: 'Respons emosi pasien (checklist Empati & Sambung Rasa no. 13-16)' },
    { t: 'Mengenali adanya emosi atau kekhawatiran pasien' },
    { t: 'Respons empatik verbal maupun nonverbal' },
    { t: 'Memberi waktu/jeda yang sesuai saat pasien sedih, menangis, marah, cemas, atau diam' },
    { t: 'Tenang dan mampu mengendalikan respons emosional diri sendiri' },
  ];

  CL.integrasi = [
    { g: 'A. Profesionalisme' },
    { t: 'Memberi salam dan memperkenalkan diri' },
    { t: 'Menjelaskan tujuan anamnesis' },
    { t: 'Meminta persetujuan pasien' },
    { t: 'Menjaga kenyamanan dan privasi pasien' },
    { g: 'B. Komunikasi' },
    { t: 'Membangun hubungan terapeutik (rapport)' },
    { t: 'Menggunakan bahasa yang mudah dipahami' },
    { t: 'Mendengarkan secara aktif' },
    { t: 'Menunjukkan sikap empati' },
    { g: 'C. Anamnesis' },
    { t: 'Menggali keluhan utama' },
    { t: 'Menggali riwayat penyakit sekarang secara sistematis (7 atribut)' },
    { t: 'Menggali riwayat penyakit dahulu' },
    { t: 'Menggali riwayat pengobatan' },
    { t: 'Menggali riwayat keluarga' },
    { t: 'Menggali riwayat sosial dan faktor risiko' },
    { g: 'D. Clinical reasoning' },
    { t: 'Menjelaskan alasan setiap pertanyaan' },
    { t: 'Mengidentifikasi informasi penting (key findings)' },
    { t: 'Menyusun hipotesis awal berdasarkan anamnesis' },
    { t: 'Menjelaskan langkah pelayanan berikutnya (PF terarah, penunjang bila perlu)' },
    { g: 'E. Penutupan' },
    { t: 'Merangkum hasil anamnesis' },
    { t: 'Mengakhiri wawancara dengan sopan' },
  ];

  // Pemeriksaan fisik: nomor & isi persis checklist manual Skill 1.2; contoh kalimat dari catatan kelompok.
  const pembukaPemfis = (bagian) => [
    { g: 'Persiapan' },
    { t: 'Sambung rasa dan menanyakan identitas pasien', c: '"Selamat pagi, perkenalkan saya dokter ... Apakah suhu dan kursinya sudah nyaman?" NUPAS: nama, usia, pekerjaan, alamat, status.' },
    { t: 'Menerangkan kepada pasien pemeriksaan yang akan dilakukan', c: `"Saya akan memeriksa ${bagian} Bapak meliputi penglihatan, perabaan, pengetukan dan pendengaran. Mungkin kurang nyaman karena harus melepas pakaian atas, apakah Bapak bersedia?"` },
    { t: 'Mencuci tangan sebelum pemeriksaan', c: '"Silakan bersiap di bed pemeriksaan sembari saya mencuci tangan dan menyiapkan alat."' },
  ];
  const generalSurvey = [
    { g: 'General survey dan inspeksi sistem' },
    { t: 'Menilai kesan umum (status kesadaran, tanda distress, ekspresi wajah)', c: 'Compos mentis, tidak ada tanda distress, tidak tampak menahan sakit.' },
    { t: 'Menilai status gizi', c: 'Baik, tidak ada tanda kwashiorkor/marasmus.' },
    { t: 'Menilai suara dan cara berbicara pasien', c: 'Suara normal, tidak serak.' },
    { t: 'Interpretasi data yang didapat saat berjabat tangan', c: 'Normal, tidak berkeringat berlebihan.' },
    { t: 'Menilai status mental dan cara merawat diri' },
    { t: 'Menilai habitus (bangunan tubuh)', c: 'Normal, tidak ada kifosis/lordosis/skoliosis.' },
    { t: 'Menilai postur tubuh / sikap tubuh', c: 'Normal, tidak sedang menahan sakit.' },
    { t: 'Menilai gerak tubuh / body movement', c: 'Tidak ada gerakan involunter.' },
    { t: 'Menilai cara berjalan (gait)', c: 'Cara berjalan saat pasien datang normal.' },
    { t: 'Menilai abnormalitas warna permukaan tubuh yang terlihat', c: 'Tidak ada sianosis, ikterik.' },
    { t: 'Menilai abnormalitas bau (badan, napas, mulut) yang tercium', c: 'Tidak ada bau keton.' },
  ];

  CL.ttv = [
    { g: 'Persiapan' },
    { t: 'Menjelaskan tujuan dan prosedur pemeriksaan pada pasien', c: '"Saya akan mengecek tensi, denyut nadi, napas dan suhu Bapak, apakah bersedia?"' },
    { t: 'Membersihkan alat (termometer) dengan alkohol' },
    { t: 'Mencuci tangan sebelum melakukan pemeriksaan', c: '6 langkah WHO.' },
    { g: 'Pemeriksaan suhu' },
    { t: 'Mempersiapkan termometer dan mengecek angka di bawah 35°C', c: '"Saya kalibrasi termometer dan memastikan menunjukkan di bawah 35°C."' },
    { t: 'Memasang termometer pada aksila, rektal atau oral' },
    { t: 'Memasang termometer selama kurang lebih 3-5 menit', c: '"Saya tunggu 3-5 menit sambil memeriksa tensi."' },
    { g: 'Pemeriksaan tekanan darah' },
    { t: 'Menyiapkan pasien posisi duduk atau telentang, pemeriksa di samping kanan pasien', c: 'Tanyakan tangan dominan.' },
    { t: 'Mempersiapkan tensimeter dan memasang manset pada lengan atas', c: 'Manset 2 jari di atas fossa cubiti.' },
    { t: 'Meraba nadi a. brakialis/radialis dan memompa sampai denyutan tidak teraba' },
    { t: 'Menaikkan 30 mmHg di atasnya, lalu melonggarkan sampai denyutan teraba kembali (sistolik palpatoir)' },
    { t: 'Mengosongkan udara manset sampai tekanan 0' },
    { t: 'Memasang membran stetoskop di fossa cubiti dan memompa sampai sistolik palpatoir + 30 mmHg', c: 'Stetoskop diketuk dan dihangatkan dulu.' },
    { t: 'Melonggarkan kunci pompa 2-3 mmHg dan menentukan sistolik & diastolik', c: 'Korotkoff I dan V. Angka tidak dibulatkan.' },
    { t: 'Melepas manset' },
    { g: 'Pemeriksaan nadi' },
    { t: 'Meraba a. radialis dengan 2 atau 3 jari, sedikit ditekan', c: 'Tangan pasien diletakkan di pangkuan.' },
    { t: 'Menilai frekuensi, irama, pengisian dan elastisitas dinding arteri, kanan dan kiri dibandingkan', c: 'Hitung 1 menit penuh. Normal 60-100x/menit, reguler, isi cukup, elastis.' },
    { g: 'Pemeriksaan pernapasan' },
    { t: 'Memeriksa pernapasan dengan inspeksi dinding dada atau palpasi atau auskultasi', c: 'Pasien tidak boleh tahu sedang dihitung napasnya.' },
    { t: 'Menilai frekuensi napas per menit dan irama', c: 'Normal 12-20x/menit.' },
    { g: 'Penutup' },
    { t: 'Membaca hasil, interpretasi, dan memberitahukan hasil tanda vital kepada pasien' },
    { t: 'Mencuci tangan sesudah pemeriksaan' },
  ];

  CL.thorax = [
    ...pembukaPemfis('dada'),
    ...generalSurvey,
    { t: 'Melakukan teknik inspeksi dada dengan benar', c: '"Inspeksi dada tidak ada DIMS (deformitas, inflamasi, muscle wasting, sikatrik), simetris kanan dan kiri."' },
    { g: 'Palpasi' },
    { t: 'Melakukan teknik palpasi dengan benar', c: 'Gosok tangan dulu agar hangat. "Tidak ada SKN (perubahan suhu, krepitasi, nyeri tekan)."' },
    { t: 'Melakukan palpasi pengembangan dada', c: '"Simetris kanan-kiri, tidak ada ketertinggalan."' },
    { g: 'Perkusi' },
    { t: 'Melakukan teknik perkusi dada dengan benar' },
    { t: 'Mengidentifikasi suara sonor', c: 'Seluruh lapang paru.' },
    { t: 'Mengidentifikasi suara redup', c: 'Area jantung.' },
    { t: 'Mengidentifikasi suara pekak', c: 'Area hepar.' },
    { g: 'Auskultasi' },
    { t: 'Melakukan teknik auskultasi dengan benar' },
    { t: 'Mengidentifikasi suara napas vesikuler', c: 'Inspirasi lebih dominan dari ekspirasi.' },
    { t: 'Mengidentifikasi suara napas bronkial', c: 'Di manubrium sterni, ekspirasi lebih dominan.' },
    { t: 'Mengidentifikasi suara jantung I dan II', c: 'BJ I di SIC V MCL sinistra, BJ II di SIC II parasternal dextra.' },
    { g: 'Penutup' },
    { t: 'Mencuci tangan setelah pemeriksaan selesai', c: '"Silakan memakai kembali pakaiannya dan kembali ke meja sembari saya cuci tangan."' },
    { t: 'Menyampaikan hasil pemeriksaan kepada pasien', c: '"Dari hasil pemeriksaan semuanya normal, apakah ada yang ingin ditanyakan?"' },
  ];

  CL.abdomen = [
    ...pembukaPemfis('perut'),
    ...generalSurvey,
    { t: 'Melakukan teknik inspeksi abdomen dengan benar', c: 'Tanpa menyentuh, dari atas & samping; kaki pasien ditekuk. "Tidak ada DIMS."' },
    { g: 'Auskultasi' },
    { t: 'Melakukan teknik auskultasi dengan benar', c: 'Cek 4 regio, lalu 1 menit penuh di 1 regio.' },
    { t: 'Mengidentifikasi suara bising usus', c: 'Normal 5-34x/menit, tidak ada metallic sound/borborigmi.' },
    { g: 'Perkusi' },
    { t: 'Melakukan teknik perkusi dengan benar', c: '4 regio.' },
    { t: 'Mengidentifikasi suara pekak', c: 'Area hepar.' },
    { t: 'Mengidentifikasi suara timpani', c: 'Lapang perut.' },
    { g: 'Palpasi' },
    { t: 'Melakukan teknik palpasi dengan benar', c: '"Tidak ada nyeri tekan ataupun perubahan suhu."' },
    { g: 'Penutup' },
    { t: 'Mencuci tangan setelah pemeriksaan selesai' },
    { t: 'Menyampaikan hasil pemeriksaan kepada pasien' },
  ];

  const ekstPembuka = (bagian, denganAnamnesis) => [
    { g: 'Persiapan' },
    { t: 'Memperkenalkan diri (NUPAM)' },
    denganAnamnesis
      ? { t: 'Anamnesis singkat: KU, RPS, RPD, RPK, sosial ekonomi, kebiasaan, alergi', b: 2, c: 'Singkat saja: "Sebelumnya pernah seperti ini? Keluarga? Bayarnya BPJS atau mandiri?"' }
      : { t: 'Anamnesis — TIDAK diminta di soal ini (langsung pemeriksaan)', na: true },
    { t: `Menjelaskan pemeriksaan & meminta pasien membuka pakaian area ${bagian}` },
    { t: 'Mencuci tangan sebelum pemeriksaan' },
    { t: 'Meminta izin sebelum memeriksa' },
  ];
  const pasif = (teks, aktifSaja) => aktifSaja
    ? { t: teks + ' — soal ini hanya ROM AKTIF (sebutkan: "karena aktif bisa, pasif tidak dilakukan")', na: true }
    : { t: teks };

  CL.superior = (ana, aktifSaja) => [
    ...ekstPembuka('lengan/bahu', ana),
    { g: 'Bahu (shoulder)' },
    { t: 'Look: anterior, lateral, posterior kedua sisi (DIMS) & laporkan', c: 'Anterior: wasting deltoid, fraktur klavikula. Posterior: wasting trapezius, latissimus dorsi.' },
    { t: 'Feel: sternoklavikula, klavikula, AC joint, skapula — SKN & laporkan' },
    { t: 'Move aktif: abduksi-adduksi, fleksi-ekstensi, rotasi internal-eksternal & laporkan', c: 'Abduksi 0-170°, fleksi 0-165°, ekstensi 0-60°.' },
    pasif('Move pasif bahu', aktifSaja),
    { g: 'Siku (elbow)' },
    { t: 'Look: anterior (cubitus varus/valgus, wasting biseps), posterior (bursitis olecranon)' },
    { t: 'Feel: suhu, bony prominence (epikondilus medial/lateral, olecranon), nyeri tekan', c: 'Nyeri epikondilus lateral = tennis elbow; medial = golfer\'s elbow.' },
    { t: 'Move aktif: fleksi-ekstensi, supinasi-pronasi & laporkan', c: 'Fleksi 0-140°, pronasi 0-75°, supinasi 0-80°.' },
    pasif('Move pasif siku', aktifSaja),
    { g: 'Pergelangan & tangan (wrist & hand)' },
    { t: 'Look: dorsal (kuku, deformitas jari) dan palmar (wasting thenar/hipothenar)' },
    { t: 'Feel: suhu, nyeri tekan sendi radiokarpal s.d. interfalang' },
    { t: 'Move aktif: deviasi radial-ulnar, fleksi-ekstensi, ibu jari (fleksi-ekstensi, abduksi-adduksi, oposisi)' },
    pasif('Move pasif pergelangan & tangan', aktifSaja),
    { g: 'Penutup' },
    { t: 'Menyampaikan interpretasi seluruh hasil ke pasien' },
    { t: 'Mencuci tangan setelah pemeriksaan' },
  ];

  CL.inferior = (ana, aktifSaja) => [
    ...ekstPembuka('tungkai (masih memakai pakaian dalam)', ana),
    { g: 'Panggul (hip)' },
    { t: 'Look: anterior, lateral, posterior — berdiri, berjalan, supinasi & laporkan', c: 'Pelvic tilting, lordosis, skoliosis, wasting gluteal, gait.' },
    { t: 'Ukur true leg length (SIAS–maleolus medialis) & apparent leg length (xiphisternum–maleolus medialis)' },
    { t: 'Feel: origo m. adductor longus & trochanter minor' },
    { t: 'Move aktif: fleksi, ekstensi, abduksi, adduksi, rotasi internal & eksternal', c: 'Fleksi 0-135°, ekstensi 0-(5-20)°.' },
    pasif('Move pasif panggul', aktifSaja),
    { g: 'Lutut (knee)' },
    { t: 'Look: genu valgum/varum (anterior-posterior), recurvatum (lateral)' },
    { t: 'Feel: suhu, nyeri tekan, ukur lingkar paha (wasting otot?)' },
    { t: 'Move aktif: fleksi-ekstensi', c: 'Fleksi 0-150°.' },
    pasif('Move pasif lutut', aktifSaja),
    { g: 'Tumit (ankle) & kaki' },
    { t: 'Look: inflamasi, scar, bengkak, deformitas, hiperhidrosis, ulserasi — bandingkan' },
    { t: 'Feel: suhu, nyeri, maleolus medialis & lateralis' },
    { t: 'Move aktif: walking gait, supinasi, pronasi, dorsofleksi, plantarfleksi', c: 'Supinasi 0-35°, pronasi 0-20°, dorsofleksi 0-15°, plantarfleksi 0-45°.' },
    pasif('Move pasif tumit & kaki', aktifSaja),
    { g: 'Penutup' },
    { t: 'Menyampaikan interpretasi seluruh hasil ke pasien' },
    { t: 'Mencuci tangan setelah pemeriksaan' },
  ];

  // Kebersihan tangan (Skill 1.1 checklist 1-4)
  const enamLangkah = [
    { t: 'Ratakan dengan mengatupkan & memutar kedua telapak tangan' },
    { t: 'Gosok punggung tangan kanan dengan telapak kiri dan sebaliknya' },
    { t: 'Sela-sela jari' },
    { t: 'Belakang jari dengan telapak berlawanan, posisi saling mengunci' },
    { t: 'Ibu jari: genggam & putar, bergantian' },
    { t: 'Putar ujung jari di telapak tangan berlawanan, bergantian' },
  ];
  CL.hh = {
    handrub: { nama: 'Handrub (ABHR) di luar ruang operasi', item: [
      { t: 'Lepas semua perhiasan (jari, pergelangan, leher), siapkan ABHR' },
      { t: 'Ambil ±5 ml ABHR di telapak kiri' }, ...enamLangkah,
      { t: 'Total waktu 20-30 detik' } ] },
    handwash: { nama: 'Handwash sabun & air mengalir di luar ruang operasi', item: [
      { t: 'Lepas perhiasan, siapkan sabun, tisu/handuk disposable, keran menyala' },
      { t: 'Basahi tangan sampai pergelangan dengan air mengalir' },
      { t: 'Ambil ±5 ml sabun di telapak kiri' }, ...enamLangkah,
      { t: 'Bilas dengan air mengalir sampai bersih' },
      { t: 'Keringkan dengan tisu/handuk bersih' },
      { t: 'Matikan keran dengan tisu/handuk tadi' },
      { t: 'Total waktu 40-60 detik' } ] },
    surgrub: { nama: 'Surgical handrubbing (dalam ruang operasi)', item: [
      { t: 'Lepas semua perhiasan (jari, pergelangan, leher)' },
      { t: 'Memakai baju kamar operasi, masker, cap, goggle dan apron bila diperlukan' },
      { t: 'Ambil ±5 ml handrub, operasikan dispenser dengan siku' },
      { t: 'Rendam kuku jari kanan di handrub ±5 detik' },
      { t: 'Usap dari ujung jari sampai siku dengan gerakan memutar sampai kering (10-15 detik), lalu tangan kiri' },
      { t: 'Ambil handrub lagi di telapak kiri' }, ...enamLangkah.slice(0, 5),
      { t: 'Total waktu 1-3 menit', c: 'Checklist 3 tidak memakai gerakan memutar ujung jari di telapak.' } ] },
    surgscrub: { nama: 'Surgical handscrubbing (dalam ruang operasi)', item: [
      { t: 'Lepas semua perhiasan (jari, pergelangan, leher)' },
      { t: 'Memakai baju kamar operasi, masker, cap, goggle dan apron bila diperlukan' },
      { t: 'Nyalakan keran dengan siku, basahi sampai siku; tangan selalu lebih tinggi dari siku' },
      { t: 'Ambil ±5 ml sabun antiseptik dengan siku' },
      { t: 'Rendam kuku jari kanan di sabun ±5 detik' },
      { t: 'Usap dari ujung jari sampai siku memutar (10-15 detik), lalu tangan kiri' },
      { t: 'Ambil ±5 ml sabun lagi di telapak kiri' }, ...enamLangkah.slice(0, 5),
      { t: 'Bilas dengan air mengalir sampai bersih' },
      { t: 'Keringkan dengan handuk disposable satu sisi untuk satu tangan, dari telapak ke siku' },
      { t: 'Total waktu 5 menit', c: 'Checklist 4 tidak memakai gerakan memutar ujung jari di telapak.' } ] },
  };
  const glovesSteril = [
    { t: 'Menyiapkan sarung tangan steril (buka bungkus tanpa menyentuh bagian dalam)' },
    { t: 'Ambil sarung tangan kanan dengan tangan kiri, pegang lipatan bagian dalam' },
    { t: 'Pasang di tangan kanan tanpa menyentuh bagian luar' },
    { t: 'Ambil sarung tangan kiri dengan tangan kanan bersarung, jari di bawah lipatan luar' },
    { t: 'Masukkan tangan kiri, rapikan hanya menyentuh bagian luar' },
    { t: 'Balikkan kedua lipatan dengan memasukkan jari ke celah lipatan' },
    { t: 'Rapikan letak sarung tangan pada jari' },
  ];
  // Checklist-8 modul Skill 1.1 (5 butir)
  const gownSteril = [
    { t: 'Dengan satu tangan mengambil jubah operasi (gown terlipat), hanya menyentuh lapisan paling luar lipatan' },
    { t: 'Memegang gown tanpa gown menyentuh tubuh dan benda lain yang tidak steril' },
    { t: 'Memasukkan kedua lengan pada lengan gown' },
    { t: '(Dibantu asisten) ujung jari tidak menyentuh bagian luar ujung gown' },
    { t: 'Asisten merapikan gown, hanya menyentuh permukaan bagian dalam gown' },
  ];

  // ---------- Generator PPE ----------
  const PPE_LUAR = [];
  for (const body of ['apron', 'gown'])
    for (const eye of ['goggle', 'faceshield', 'keduanya'])
      for (const cap of [0, 1])
        for (const glove of ['nonsteril', 'steril'])
          for (const hh of ['handrub', 'handwash'])
            PPE_LUAR.push(['luar', body, eye, cap, glove, hh].join('|'));
  const PPE_DALAM = [];
  for (const eye of ['goggle', 'faceshield', 'keduanya'])
    for (const apron of [0, 1])
      for (const gown of [0, 1])
        for (const hh of ['surgrub', 'surgscrub'])
          PPE_DALAM.push(['dalam', eye, apron, gown, hh].join('|'));
  const PPE_SOLO = ['solo|handrub', 'solo|handwash', 'solo|surgrub', 'solo|surgscrub', 'solo|gloves', 'solo|gowngloves'];

  const eyeTeks = { goggle: 'goggles', faceshield: 'face shield', keduanya: 'goggles + face shield' };

  function ppeBuild(key) {
    const p = key.split('|');
    const items = [];
    let judul, soal, catatan = [];
    const step = (t, extra) => items.push(Object.assign({ t }, extra || {}));
    const grp = (g) => items.push({ g });
    if (p[0] === 'solo') {
      const k = p[1];
      if (CL.hh[k]) { judul = CL.hh[k].nama; soal = `Lakukan kebersihan tangan: ${CL.hh[k].nama}.`; grp(judul); CL.hh[k].item.forEach((x) => items.push(x)); }
      if (k === 'gloves') { judul = 'Sarung tangan steril tanpa jubah operasi'; soal = 'Lakukan pemakaian sarung tangan steril tanpa jubah operasi, lalu lepaskan dengan benar.'; grp('Memakai'); glovesSteril.forEach((x) => items.push(x)); grp('Melepas'); step('Lepas sarung tangan: bagian luar tidak menyentuh kulit, buang ke tempat sampah infeksius'); step('Kebersihan tangan'); }
      if (k === 'gowngloves') { judul = 'Jubah operasi + sarung tangan steril'; soal = 'Lakukan pemakaian jubah operasi (gown steril) dan sarung tangan steril dengan bantuan asisten.'; grp('Jubah operasi'); gownSteril.forEach((x) => items.push(x)); grp('Sarung tangan steril'); glovesSteril.forEach((x) => items.push(x)); }
      return { judul, soal, items, catatan };
    }
    if (p[0] === 'luar') {
      const [, body, eye, cap, glove, hh] = p;
      const apd = [body === 'apron' ? 'apron' : 'gown', 'masker', cap === '1' ? 'penutup kepala (headcap)' : null, eyeTeks[eye], glove === 'steril' ? 'sarung tangan steril' : 'sarung tangan non-steril'].filter(Boolean);
      judul = 'APD di luar ruang operasi';
      soal = `Lakukan pemakaian APD di LUAR ruang operasi: ${apd.join(', ')}. Setelah itu lepaskan semua APD dan lakukan kebersihan tangan dengan ${hh === 'handrub' ? 'handrub' : 'handwash (sabun & air mengalir)'}.`;
      grp('Memakai APD (urutan modul: gaun/apron → masker → pelindung mata → sarung tangan)');
      step(`Memakai ${body} dengan benar (pilih ukuran, ikat di leher & pinggang)`);
      step('Memakai masker: tutup hidung-mulut-dagu, tekan kawat di batang hidung, ikat erat, cek kebocoran (inspirasi-ekspirasi)');
      if (cap === '1') { step('Memakai penutup kepala, seluruh rambut tertutup'); catatan.push('Penutup kepala tidak ada di urutan APD luar ruang operasi pada modul; di sini diletakkan setelah masker (mengikuti urutan modul dalam ruang operasi: masker, penutup kepala, pelindung mata). Cek ke instruktur.'); }
      step(`Memakai ${eyeTeks[eye]}`);
      if (glove === 'steril') { grp('Sarung tangan steril (paling akhir)'); glovesSteril.forEach((x) => items.push(x)); }
      else step('Memakai sarung tangan non-steril paling akhir, ukuran sesuai, menutupi lengan gaun');
      grp('Melepas APD (urutan modul)');
      step('Melepas sarung tangan (bagian luar yang terkontaminasi tidak menyentuh kulit)');
      step(`Melepas ${body} (bagian depan luar terkontaminasi; pegang dari sisi dalam/belakang)`);
      step(`Kebersihan tangan (${hh})`);
      step(`Melepas ${eyeTeks[eye]} dari tali belakang`);
      if (cap === '1') step('Melepas penutup kepala');
      step('Melepas masker dari tali belakang, tidak menyentuh bagian depan');
      grp(`Kebersihan tangan akhir: ${CL.hh[hh].nama}`);
      CL.hh[hh].item.forEach((x) => items.push(x));
      return { judul, soal, items, catatan };
    }
    // dalam ruang operasi
    const [, eye, apron, gown, hh] = p;
    const apd = ['masker', 'penutup kepala', eyeTeks[eye], apron === '1' ? 'apron' : null, gown === '1' ? 'gown steril' : 'tanpa gown', 'sarung tangan steril'].filter(Boolean);
    judul = 'APD di dalam ruang operasi';
    soal = `Lakukan persiapan di DALAM ruang operasi: pakai ${apd.join(', ')}. Lakukan ${CL.hh[hh].nama.toLowerCase()} sebelum memakai ${gown === '1' ? 'gown dan ' : ''}sarung tangan steril. Setelah itu lepaskan semua APD.`;
    grp('Persiapan');
    step('Melepas semua perhiasan, memakai baju kamar operasi');
    step('Memakai masker');
    step('Memakai penutup kepala');
    step(`Memakai ${eyeTeks[eye]}`);
    if (apron === '1') step('Memakai apron kedap air');
    step(`Menyiapkan / membuka bungkus luar ${gown === '1' ? 'gown dan ' : ''}sarung tangan steril sebelum cuci tangan`);
    grp(CL.hh[hh].nama);
    CL.hh[hh].item.slice(2).forEach((x) => items.push(x));
    if (gown === '1') { grp('Jubah operasi'); gownSteril.forEach((x) => items.push(x)); }
    grp('Sarung tangan steril'); glovesSteril.forEach((x) => items.push(x));
    grp('Melepas APD (urutan modul dalam ruang operasi)');
    if (gown === '1') step('Melepas gown (ikatan sabuk oleh operator, leher & punggung dibantu asisten)');
    if (apron === '1') { step('Melepas apron'); catatan.push('Posisi lepas apron di dalam ruang operasi tidak disebut di modul; di sini setelah gown, sebelum sarung tangan. Cek ke instruktur.'); }
    step('Melepas sarung tangan steril hati-hati, bagian luar tidak menyentuh kulit');
    step(`Melepas ${eyeTeks[eye]} (di anteroom)`);
    step('Melepas penutup kepala (di anteroom)');
    step('Melepas masker');
    step('Kebersihan tangan');
    return { judul, soal, items, catatan };
  }

  // ---------- Generator antropometri ----------
  const ANTRO = {
    'bbu': { judul: 'BB/U anak', anak: true },
    'tbu': { judul: 'PB/U atau TB/U anak', anak: true },
    'imtu': { judul: 'IMT/U anak', anak: true },
    'lila-anak': { judul: 'LILA anak', anak: true },
    'bb-dewasa': { judul: 'Berat badan dewasa' },
    'tb-dewasa': { judul: 'Tinggi badan dewasa' },
    'imt-dewasa': { judul: 'IMT dewasa' },
    'lila-dewasa': { judul: 'LILA wanita usia subur' },
    'rlpp': { judul: 'Rasio lingkar pinggang-panggul (RLPP)' },
  };
  const CL_ANTRO = {
    bbAnak: [
      { t: 'Sambung rasa, tujuan pengukuran & penilaian status gizi' },
      { t: 'Siapkan instrumen: tempat datar, mudah dibaca, kalibrasi', b: 2 },
      { t: 'Siapkan probandus: pakaian minimal, lepas alas kaki, kosongkan kantong', b: 2 },
      { t: 'Membaca skala pada posisi yang benar' },
      { t: 'Ulangi 3x dan hitung rata-rata' },
      { t: 'Mencatat hasil berat badan' },
      { t: 'Memilih growth chart sesuai indikator, jenis kelamin, umur', b: 2 },
      { t: 'Menyebutkan z-score hasil plotting' },
      { t: 'Menginterpretasikan z-score & menyimpulkan', b: 2 },
      { t: 'Aspek profesionalisme: minta izin, hormat, hati-hati, perhatikan kenyamanan, sesuai prioritas, percaya diri, ucapkan terima kasih', b: 2 },
    ],
    tbAnak: [
      { t: 'Sambung rasa, tujuan pengukuran & penilaian status gizi' },
      { t: 'Siapkan instrumen: posisi benar, kalibrasi' },
      { t: 'Siapkan probandus: lepas alas kaki, aksesori kepala; < 24 bulan telentang (PB), ≥ 24 bulan berdiri (TB)', b: 2 },
      { t: 'Pengukuran benar (TB: min. 3 titik tubuh menempel dinding; PB: kepala menempel papan, lutut ditekan)', b: 2 },
      { t: 'Membaca skala pada posisi yang benar' },
      { t: 'Ulangi 3x dan hitung rata-rata' },
      { t: 'Mencatat hasil' },
      { t: 'Memilih growth chart sesuai indikator, jenis kelamin, umur', b: 2 },
      { t: 'Menyebutkan z-score hasil plotting' },
      { t: 'Menginterpretasikan z-score & menyimpulkan', b: 2 },
      { t: 'Aspek profesionalisme: minta izin, hormat, hati-hati, perhatikan kenyamanan, sesuai prioritas, percaya diri, ucapkan terima kasih', b: 2 },
    ],
    imtAnak: [
      { t: 'Sambung rasa & tujuan penilaian status gizi' },
      { t: 'Pengukuran BB benar (instrumen, probandus, kalibrasi, baca skala)', b: 2 },
      { t: 'Pengukuran TB/PB benar', b: 2 },
      { t: 'Menghitung IMT dengan benar' },
      { t: 'Memilih growth chart IMT/U sesuai jenis kelamin & umur' },
      { t: 'Menyebutkan z-score hasil plotting' },
      { t: 'Menginterpretasikan z-score & menyimpulkan', b: 2 },
      { t: 'Aspek profesionalisme: minta izin, hormat, hati-hati, perhatikan kenyamanan, sesuai prioritas, percaya diri, ucapkan terima kasih', b: 2 },
    ],
    lila: [
      { t: 'Sambung rasa' },
      { t: 'Menyebutkan tujuan pengukuran' },
      { t: 'Mempersiapkan instrumen (pita LILA)' },
      { t: 'Siapkan probandus: tanya lengan tidak aktif, berdiri, lengan baju disingsingkan', b: 2 },
      { t: 'Menunjukkan acromion dan olecranon', b: 2 },
      { t: 'Ukur acromion-olecranon (siku ditekuk 90°) dan tandai titik tengah', b: 2 },
      { t: 'Ukur LILA: pita ketat tidak menekan, lurus, lengan lurus relaks', b: 2 },
      { t: 'Membaca skala pada posisi benar' },
      { t: 'Ulangi 3x, hitung rata-rata, catat' },
      { t: 'Interpretasi dengan baku rujukan yang benar', b: 2 },
      { t: 'Aspek profesionalisme: minta izin, hormat, hati-hati, perhatikan kenyamanan, sesuai prioritas, percaya diri, ucapkan terima kasih', b: 2 },
    ],
    bbDewasa: [
      { t: 'Sambung rasa', b: 2 },
      { t: 'Menyebutkan tujuan pengukuran' },
      { t: 'Siapkan instrumen: tempat datar, mudah dibaca, kalibrasi', b: 2 },
      { t: 'Siapkan probandus: pakaian minimal, lepas alas kaki, kosongkan kantong', b: 2 },
      { t: 'Pengukuran benar: berdiri tegak, pandangan lurus, lengan di samping, tidak berpegangan; mata sejajar penunjuk', b: 2 },
      { t: 'Membaca skala pada posisi benar' },
      { t: 'Ulangi 3x, hitung rata-rata, catat' },
      { t: 'Aspek profesionalisme: minta izin, hormat, hati-hati, perhatikan kenyamanan, sesuai prioritas, percaya diri, ucapkan terima kasih', b: 2 },
    ],
    tbDewasa: [
      { t: 'Sambung rasa', b: 2 },
      { t: 'Menyebutkan tujuan pengukuran' },
      { t: 'Siapkan instrumen: posisi benar, kalibrasi' },
      { t: 'Siapkan probandus: lepas alas kaki, posisi antropometri, lepas aksesori kepala', b: 2 },
      { t: 'Menunjukkan vertex dan Frankfort plane', b: 2 },
      { t: 'Pengukuran benar: inspirasi, min. 3 titik menempel dinding, mata sejajar', b: 2 },
      { t: 'Membaca skala pada posisi benar' },
      { t: 'Ulangi 3x, hitung rata-rata, catat' },
      { t: 'Aspek profesionalisme: minta izin, hormat, hati-hati, perhatikan kenyamanan, sesuai prioritas, percaya diri, ucapkan terima kasih', b: 2 },
    ],
    imtDewasa: [
      { t: 'Sambung rasa & tujuan pemeriksaan', b: 2 },
      { t: 'Persiapan pengukuran BB benar', b: 2 },
      { t: 'Pengukuran BB benar' },
      { t: 'Persiapan pengukuran TB benar', b: 2 },
      { t: 'Pengukuran TB benar' },
      { t: 'Menghitung IMT' },
      { t: 'Interpretasi IMT dengan baku rujukan (Asia-Pasifik)', b: 2 },
      { t: 'Aspek profesionalisme: minta izin, hormat, hati-hati, perhatikan kenyamanan, sesuai prioritas, percaya diri, ucapkan terima kasih', b: 2 },
    ],
    rlpp: [
      { t: 'Sambung rasa & tujuan pemeriksaan' },
      { t: 'Siapkan probandus: longgarkan pakaian' },
      { t: 'Tandai titik tengah antara iga terakhir dan SIAS' },
      { t: 'Ukur lingkar pinggang benar (pita mulai angka 0, ketat tidak menekan, lurus)', b: 2 },
      { t: 'Catat lingkar pinggang' },
      { t: 'Tunjukkan simfisis pubis atas & bagian maksimum bokong' },
      { t: 'Ukur lingkar panggul benar', b: 2 },
      { t: 'Catat lingkar panggul' },
      { t: 'Hitung RLPP', b: 2 },
      { t: 'Interpretasi RLPP dengan baku rujukan', b: 2 },
      { t: 'Aspek profesionalisme: minta izin, hormat, hati-hati, perhatikan kenyamanan, sesuai prioritas, percaya diri, ucapkan terima kasih', b: 2 },
    ],
  };
  function klasImt(x) {
    if (x < 16) return 'Gizi kurang berat';
    if (x < 17) return 'Gizi kurang sedang';
    if (x < 18.5) return 'Gizi kurang ringan';
    if (x < 23) return 'BB normal';
    if (x < 25) return 'BB lebih';
    if (x < 30) return 'Obesitas derajat I';
    return 'Obesitas derajat II';
  }
  function antroBuild(key, rng) {
    const a = ANTRO[key];
    const jk = H.pick(rng, ['L', 'P']);
    const lp = jk === 'L' ? 'laki-laki' : 'perempuan';
    const out = { judul: 'Antropometri: ' + a.judul, items: [], data: [], kunciTeks: [] };
    if (a.anak) {
      let umurBln = key === 'tbu' ? H.int(rng, 6, 58) : key === 'lila-anak' ? H.int(rng, 6, 58) : H.int(rng, 3, 58);
      const th = Math.floor(umurBln / 12), bl = umurBln % 12;
      const umurTeks = th ? `${th} tahun ${bl} bulan` : `${bl} bulan`;
      const anak = umurBln < 12 ? 'bayi' : 'anak';
      // angka latihan: sekitar median WHO (rata-rata L/P) dengan variasi; z-score dibaca dari grafik
      const T = [0, 3, 6, 9, 12, 18, 24, 36, 48, 60], MB = [3.3, 6.1, 7.6, 8.6, 9.4, 10.9, 12.0, 14.1, 16.1, 18.2], MT = [49.5, 60.4, 66.4, 70.9, 74.8, 81.2, 86.4, 95.6, 102.9, 109.7];
      const interp = (arr) => { let i = 0; while (T[i + 1] < umurBln) i++; const f = (umurBln - T[i]) / (T[i + 1] - T[i]); return arr[i] + f * (arr[i + 1] - arr[i]); };
      const medBB = interp(MB), medTB = interp(MT);
      const bb = H.round1(medBB * (0.72 + rng() * 0.48));
      const tb = H.round1(medTB * (0.88 + rng() * 0.17));
      const aturanGaris = ' Titik tepat di garis z-score masuk kategori yang lebih ringan (modul).';
      const cara = umurBln < 24 ? 'panjang badan (telentang)' : 'tinggi badan (berdiri)';
      if (key === 'bbu') { out.soal = `Lakukan pengukuran berat badan pada ${anak} ${lp} usia ${umurTeks} dan nilai status gizinya berdasarkan BB/U.`; out.items = CL_ANTRO.bbAnak; out.data.push(['Hasil timbang (rata-rata 3x)', bb + ' kg']); out.kunciTeks.push(`Gunakan grafik WHO BB/U ${lp} ${umurBln < 24 ? '0-2' : '2-5'} tahun. Kategori (Permenkes 2/2020): < -3 SD BB sangat kurang; -3 s.d. < -2 SD BB kurang; -2 s.d. +1 SD BB normal; > +1 SD risiko BB lebih (konfirmasi dengan BB/TB atau IMT/U).${aturanGaris}`); }
      if (key === 'tbu') { out.soal = `Lakukan pengukuran ${cara} pada ${anak} ${lp} usia ${umurTeks} dan nilai status gizinya berdasarkan ${umurBln < 24 ? 'PB/U' : 'TB/U'}.`; out.items = CL_ANTRO.tbAnak; out.data.push(['Hasil ukur (rata-rata 3x)', tb + ' cm']); out.kunciTeks.push(`Usia ${umurBln} bulan → ${umurBln < 24 ? 'PB telentang (bila diukur berdiri, tambah 0,7 cm)' : 'TB berdiri (bila diukur telentang, kurangi 0,7 cm)'}. Grafik WHO ${umurBln < 24 ? 'PB/U 0-2' : 'TB/U 2-5'} tahun ${lp}. Kategori: < -3 SD sangat pendek; -3 s.d. < -2 SD pendek; -2 s.d. +3 SD normal; > +3 SD tinggi.${aturanGaris}`); }
      if (key === 'imtu') { const imt = H.round1(bb / Math.pow(tb / 100, 2)); out.soal = `Lakukan pengukuran BB dan ${cara} pada ${anak} ${lp} usia ${umurTeks}, hitung IMT, dan nilai status gizinya berdasarkan IMT/U.`; out.items = CL_ANTRO.imtAnak; out.data.push(['BB', bb + ' kg'], ['PB/TB', tb + ' cm']); out.kunciTeks.push(`IMT = ${bb} / (${Number((tb / 100).toFixed(3))})² = ${imt} kg/m². Plot di grafik WHO IMT/U ${lp}. Kategori: < -3 SD gizi buruk; -3 s.d. < -2 SD gizi kurang; -2 s.d. +1 SD gizi baik; > +1 s.d. +2 SD berisiko gizi lebih; > +2 s.d. +3 SD gizi lebih; > +3 SD obesitas.${aturanGaris}`); }
      if (key === 'lila-anak') { const lila = H.round1(11 + rng() * 5); out.soal = `Lakukan pengukuran lingkar lengan atas pada ${anak} ${lp} usia ${umurTeks} dan interpretasikan.`; out.items = CL_ANTRO.lila; out.data.push(['Hasil LILA (rata-rata 3x)', lila + ' cm']); out.kunciTeks.push(`Modul: balita KEP bila LILA < 12,5 cm (Kemenkes 2017). ${lila} cm → ${lila < 12.5 ? 'KEP' : 'tidak KEP'}. (Tambahan di luar modul: < 11,5 cm = gizi buruk.)`); }
      return out;
    }
    const usia = H.int(rng, 19, 45);
    const tbD = H.round1((jk === 'L' ? 160 : 150) + rng() * 18);
    const imtTarget = 16 + rng() * 16;
    const bbD = H.round1(imtTarget * Math.pow(tbD / 100, 2));
    const imt = H.round1(bbD / Math.pow(tbD / 100, 2));
    if (key === 'bb-dewasa') { out.soal = `Lakukan pengukuran berat badan pada ${lp} usia ${usia} tahun.`; out.items = CL_ANTRO.bbDewasa; out.data.push(['Hasil timbang', bbD + ' kg']); out.kunciTeks.push('Fokus pada teknik: kalibrasi, posisi, baca skala, 3x rata-rata.'); }
    if (key === 'tb-dewasa') { out.soal = `Lakukan pengukuran tinggi badan pada ${lp} usia ${usia} tahun.`; out.items = CL_ANTRO.tbDewasa; out.data.push(['Hasil ukur', tbD + ' cm']); out.kunciTeks.push('Fokus pada teknik: vertex, Frankfort plane, 3 titik menempel, 3x rata-rata.'); }
    if (key === 'imt-dewasa') { out.soal = `Seorang ${lp} usia ${usia} tahun datang untuk penilaian status gizi. Ukur BB dan TB, hitung IMT, dan interpretasikan.`; out.items = CL_ANTRO.imtDewasa; out.data.push(['BB', bbD + ' kg'], ['TB', tbD + ' cm']); out.kunciTeks.push(`IMT = ${bbD} / (${Number((tbD / 100).toFixed(3))})² = ${imt} kg/m² → ${klasImt(imt)} (klasifikasi Asia-Pasifik di modul).`); }
    if (key === 'lila-dewasa') { const lila = H.round1(20 + rng() * 9); out.soal = `Lakukan pengukuran LILA pada perempuan usia ${usia} tahun (wanita usia subur) dan interpretasikan risiko KEK.`; out.items = CL_ANTRO.lila; out.data.push(['Hasil LILA', lila + ' cm']); out.kunciTeks.push(`Ambang LILA WUS 23,5 cm. ${lila} cm → ${lila < 23.5 ? 'berisiko KEK' : 'tidak berisiko KEK'}.`); }
    if (key === 'rlpp') { const pg = H.round1((jk === 'L' ? 75 : 68) + rng() * 30); const pl = H.round1(pg / (0.75 + rng() * 0.25)); const r = H.round2(pg / pl); const batas = jk === 'L' ? 0.9 : 0.85; out.soal = `Lakukan pengukuran lingkar pinggang dan lingkar panggul pada ${lp} usia ${usia} tahun, hitung RLPP, dan interpretasikan.`; out.items = CL_ANTRO.rlpp; out.data.push(['Lingkar pinggang', pg + ' cm'], ['Lingkar panggul', pl + ' cm']); out.kunciTeks.push(`RLPP = ${pg} / ${pl} = ${r}. Risiko bila ≥ ${batas} untuk ${lp} (WHO; tabel Kemenkes 2017 di modul berupa gambar, cocokkan angkanya) → ${r >= batas ? 'obesitas sentral / risiko tinggi' : 'normal'}.`); }
    return out;
  }

  // ---------- Definisi stase ----------
  const EKST_KEYS = [];
  for (const r of ['superior', 'inferior']) for (const ana of [1, 0]) for (const rom of ['aktif', 'aktifpasif']) EKST_KEYS.push([r, ana, rom].join('|'));
  const EKST_KELUHAN = {
    superior: { kel: 'nyeri bahu kanan sejak 1 minggu setelah mengangkat galon', jawab: [['Lokasi', 'Bahu kanan, tidak menjalar.'], ['Sifat', 'Pegal-nyeri, skala 4/10.'], ['Pemberat', 'Saat mengangkat lengan ke atas.'], ['Peringan', 'Istirahat, dioles balsem.'], ['Kesemutan / lemah', 'Tidak.'], ['Riwayat jatuh / operasi', 'Tidak ada.'], ['Keluarga', 'Tidak ada.'], ['Biaya', 'BPJS.'], ['Alergi', 'Tidak ada.']] },
    inferior: { kel: 'nyeri lutut kiri saat naik tangga sejak 2 minggu', jawab: [['Lokasi', 'Lutut kiri bagian depan.'], ['Sifat', 'Ngilu, skala 4/10.'], ['Pemberat', 'Naik-turun tangga, jongkok.'], ['Peringan', 'Istirahat.'], ['Bengkak / kemerahan', 'Tidak.'], ['Riwayat jatuh / operasi', 'Pernah terkilir saat futsal setahun lalu.'], ['Keluarga', 'Tidak ada.'], ['Biaya', 'Mandiri.'], ['Alergi', 'Tidak ada.']] },
  };

  // ---------- Lembar penilaian per modul (dipakai halaman penguji) ----------
  // Satu stase bisa memakai beberapa lembar sekaligus (mis. soal TTV + abdomen, atau pakai APD + lepas APD + handrub).
  const CL6 = [
    { t: 'Memakai gown/apron dengan prosedur yang benar', c: 'Soal latihan memakai apron, tanpa gown.' },
    { t: 'Masker/respirator menutupi hidung, mulut dan dagu; kawat dieratkan di batang hidung; tali diikat erat di belakang kepala; cek kebocoran dengan inspirasi dan ekspirasi' },
    { t: 'Memakai pelindung mata atau pelindung wajah' },
    { t: 'Memakai sarung tangan paling akhir: jenis dan ukuran sesuai, dirapikan menutupi lengan gaun/pergelangan' },
  ];
  const CL7 = [
    { t: 'Melepaskan sarung tangan' },
    { t: 'Melepaskan gown/apron' },
    { t: 'Cuci tangan' },
    { t: 'Melepaskan pelindung mata atau pelindung wajah' },
    { t: 'Melepaskan masker atau respirator' },
    { t: 'Cuci tangan' },
  ];
  window.LEMBAR = {
    anamnesis: [{ id: 'ht', judul: 'History Taking (21 butir) + respons emosi pasien', items: CL.anamnesis }],
    integrasi: [{ id: 'int', judul: 'Lembar evaluasi Integrasi I (20 butir)', items: CL.integrasi }],
    ppe: [
      { id: 'cl1', judul: 'CL 1 · Handrub di luar ruang operasi', items: CL.hh.handrub.item },
      { id: 'cl2', judul: 'CL 2 · Handwash sabun & air di luar ruang operasi', items: CL.hh.handwash.item },
      { id: 'cl3', judul: 'CL 3 · Surgical handrubbing', items: CL.hh.surgrub.item },
      { id: 'cl4', judul: 'CL 4 · Surgical handscrubbing', items: CL.hh.surgscrub.item },
      { id: 'cl5', judul: 'CL 5 · Sarung tangan steril tanpa jubah', items: glovesSteril },
      { id: 'cl6', judul: 'CL 6 · Memakai APD di luar ruang operasi', items: CL6 },
      { id: 'cl7', judul: 'CL 7 · Melepas APD di luar ruang operasi', items: CL7 },
      { id: 'cl8', judul: 'CL 8 · Jubah operasi', items: gownSteril },
    ],
    pemfis: [
      { id: 'ttv', judul: 'Tanda vital', items: CL.ttv },
      { id: 'thorax', judul: 'Thorax (IPPA)', items: CL.thorax },
      { id: 'abdomen', judul: 'Abdomen (IAPP)', items: CL.abdomen },
    ],
    ekstremitas: [
      { id: 'superior', judul: 'Ekstremitas superior', items: CL.superior(true, false) },
      { id: 'inferior', judul: 'Ekstremitas inferior', items: CL.inferior(true, false) },
    ],
    antropometri: [
      { id: 'bb-dewasa', judul: 'Berat badan dewasa', items: CL_ANTRO.bbDewasa },
      { id: 'tb-dewasa', judul: 'Tinggi badan dewasa', items: CL_ANTRO.tbDewasa },
      { id: 'imt-dewasa', judul: 'IMT dewasa', items: CL_ANTRO.imtDewasa },
      { id: 'lila', judul: 'LILA (dewasa / anak)', items: CL_ANTRO.lila },
      { id: 'rlpp', judul: 'Rasio lingkar pinggang-panggul', items: CL_ANTRO.rlpp },
      { id: 'bbu', judul: 'BB anak & BB/U', items: CL_ANTRO.bbAnak },
      { id: 'tbu', judul: 'PB/TB anak & PB/U atau TB/U', items: CL_ANTRO.tbAnak },
      { id: 'imtu', judul: 'IMT/U anak', items: CL_ANTRO.imtAnak },
    ],
  };

  window.STASE = [
    {
      id: 'anamnesis', kode: '101', nama: 'Anamnesis', warna: '#2563eb',
      keys: () => KASUS.map((k) => k.id),
      label: (key) => KASUS.find((k) => k.id === key).judul,
      build(key, rng) {
        const k = KASUS.find((x) => x.id === key);
        const idn = identitas(rng, k.jk, k.usia, k.pekerjaan, k.emosiTetap);
        return {
          judul: 'Anamnesis: ' + k.judul, sumber: k.sumber, idn,
          soal: k.soal.replace('{lp}', idn.lp).replace('{usia}', idn.usia) + ' Lakukan sambung rasa dan anamnesis yang sistematis, lalu rangkum.',
          sp: { pembuka: k.pembuka, jawaban: k.jawaban },
          kunci: k.kunci, hipotesis: k.hipotesis, dd: k.dd,
          items: CL.anamnesis,
        };
      },
    },
    {
      id: 'ppe', kode: '102', nama: 'PPE / Aseptik', warna: '#0891b2',
      keys: () => [...PPE_SOLO, ...PPE_LUAR, ...PPE_DALAM],
      label: (key) => {
        const b = ppeBuild(key); if (key.startsWith('solo')) return b.judul;
        const p = key.split('|'), M = { apron: 'apron', gown: 'gown', goggle: 'goggle', faceshield: 'face shield', keduanya: 'goggle + face shield', nonsteril: 'sarung tangan non-steril', steril: 'sarung tangan steril', handrub: 'handrub', handwash: 'handwash', surgrub: 'surgical handrub', surgscrub: 'surgical handscrub' };
        const x = p[0] === 'luar' ? [M[p[1]], M[p[2]], p[3] === '1' ? 'penutup kepala' : '', M[p[4]], M[p[5]]] : [M[p[1]], p[2] === '1' ? 'apron' : '', p[3] === '1' ? 'gown' : '', M[p[4]]];
        return (p[0] === 'luar' ? 'Luar OK: ' : 'Dalam OK: ') + x.filter(Boolean).join(', ');
      },
      build(key, rng) {
        const b = ppeBuild(key);
        return { judul: 'PPE: ' + b.judul, soal: b.soal, items: b.items, catatanUrutan: b.catatan, idn: identitas(rng, 'LP', [20, 22]) };
      },
    },
    {
      id: 'pemfis', kode: '103', nama: 'Pemeriksaan fisik', warna: '#16a34a',
      keys: () => ['ttv', 'thorax', 'abdomen'],
      label: (key) => ({ ttv: 'Tanda vital', thorax: 'Thorax', abdomen: 'Abdomen' })[key],
      build(key, rng) {
        const idn = identitas(rng, 'LP', [19, 23]);
        const nama = { ttv: 'tanda vital (TD, nadi, napas, suhu)', thorax: 'fisik thorax (inspeksi, palpasi, perkusi, auskultasi)', abdomen: 'fisik abdomen (inspeksi, auskultasi, perkusi, palpasi)' }[key];
        return {
          judul: 'Pemeriksaan fisik: ' + this.label(key), idn,
          soal: `${idn.nama.split(' ')[0]}, ${idn.lp} ${idn.usia} tahun, datang untuk pemeriksaan kesehatan rutin. Lakukan pemeriksaan ${nama} dan sampaikan hasilnya kepada pasien.`,
          items: CL[key],
          catatanPenguji: key === 'ttv' ? 'Probandus diukur sungguhan. Penguji ikut cek angka bila bisa (TD tidak dibulatkan; nadi & napas 1 menit penuh).' : 'Probandus normal: semua temuan dilaporkan normal sesuai contoh kalimat.',
        };
      },
    },
    {
      id: 'ekstremitas', kode: '104', nama: 'Ekstremitas', warna: '#ea580c',
      keys: () => EKST_KEYS,
      label: (key) => { const [r, ana, rom] = key.split('|'); return `${r === 'superior' ? 'Superior' : 'Inferior'}, ${ana === '1' ? 'dengan' : 'tanpa'} anamnesis, ROM ${rom === 'aktif' ? 'aktif' : 'aktif + pasif'}`; },
      build(key, rng) {
        const [r, ana, rom] = key.split('|');
        const idn = identitas(rng, 'LP', [20, 35]);
        const kl = EKST_KELUHAN[r];
        const bagian = r === 'superior' ? 'motorik ekstremitas superior (bahu, siku, pergelangan & tangan)' : 'motorik ekstremitas inferior (panggul, lutut, tumit & kaki)';
        return {
          judul: 'Ekstremitas: ' + this.label(key), idn,
          soal: (ana === '1' ? `${idn.nama.split(' ')[0]}, ${idn.usia} tahun, datang dengan keluhan ${kl.kel}. Lakukan anamnesis singkat lalu ` : `Seorang ${idn.lp} ${idn.usia} tahun datang untuk pemeriksaan. Tanpa anamnesis, lakukan `) + `pemeriksaan ${bagian}${rom === 'aktif' ? ' dengan ROM aktif saja' : ' dengan ROM aktif dan pasif'}. Bandingkan kedua sisi dan sampaikan hasilnya ke pasien.`,
          sp: ana === '1' ? { pembuka: `Dok, saya ${kl.kel}.`, jawaban: kl.jawab } : null,
          items: CL[r](ana === '1', rom === 'aktif'),
          catatanPenguji: 'Kesalahan umum (modul): bicara ke penguji bukan ke pasien, tidak membandingkan dua sisi, lupa cuci tangan, hanya menyebut checklist tanpa memeriksa, tidak minta pasien membuka area yang diperiksa.',
        };
      },
    },
    {
      id: 'antropometri', kode: '105', nama: 'Antropometri', warna: '#9333ea',
      keys: () => Object.keys(ANTRO),
      label: (key) => ANTRO[key].judul,
      build(key, rng) {
        const b = antroBuild(key, rng);
        return { judul: b.judul, soal: b.soal, items: b.items, dataPenguji: b.data, kunciTeks: b.kunciTeks, catatanPenguji: 'Sebutkan angka "Data untuk penguji" saat kandidat selesai menimbang/mengukur (anggap itu hasil alat).' };
      },
    },
    {
      id: 'integrasi', kode: '106', nama: 'Integrasi', warna: '#dc2626',
      keys: () => KASUS.map((k) => k.id),
      label: (key) => KASUS.find((k) => k.id === key).judul + ' → ' + KASUS.find((k) => k.id === key).hipotesis,
      build(key, rng) {
        const k = KASUS.find((x) => x.id === key);
        const idn = identitas(rng, k.jk, k.usia, k.pekerjaan, k.emosiTetap);
        return {
          judul: 'Integrasi: ' + k.judul, sumber: k.sumber, idn,
          soal: k.soal.replace('{lp}', idn.lp).replace('{usia}', idn.usia) + ' Bangun rapport, lakukan anamnesis sistematis, rangkum, lalu laporkan ke penguji: key findings, problem list, hipotesis awal, diagnosis banding, dan langkah berikutnya.',
          sp: { pembuka: k.pembuka, jawaban: k.jawaban },
          kunci: k.kunci, hipotesis: k.hipotesis, dd: k.dd,
          ttv: k.ttv, pf: k.pf,
          items: CL.integrasi,
          catatanPenguji: 'Tanyakan alasan klinis: "Mengapa Anda menanyakan itu? Informasi apa yang masih diperlukan? Apa langkah berikutnya?" Mahasiswa semester 1 tidak dituntut diagnosis pasti/terapi. Berikan TTV/PF hanya jika kandidat memintanya.',
        };
      },
    },
  ];

  window.OSCE_HELPER = H;
})();
