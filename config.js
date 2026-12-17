// ====== SATU-SATUNYA FILE YANG PERLU DIISI ======
// Isi dari Supabase: Project Settings > API (atau Data API).
// Kosongkan dua-duanya = mode tes: sinkron hanya antar tab di SATU perangkat.
window.OSCE_CONFIG = {
  SUPABASE_URL: 'https://sqmuayomtvdhjwaluyyh.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_2JrVKRNiDDrVaTulCje8oQ_Hdx9AxDC', // key publishable/anon, aman ditaruh di web
  // Daftar nama SGD, otomatis dipakai di setiap room baru (koordinator masih bisa mengubah per room).
  SGD: [
    'Afifah Hani Indrasari',
    'Alfond Putra Maheast',
    'Atiqah Fauziah Putri Nuraziz',
    'Dewi Noni Humaira',
    'Fahmi Priya Husada',
    'Jessica Tabita',
    'Marcel Lukito',
    'Najla Fikriya Amalina Zainal',
    'Pramesti Narishwari',
    'Razan Lauzai Muaddab',
    'Salsabila Ulya Arsyah',
    'Yacinta Eltrina',
  ],
  // Link materi per stase untuk penguji. Hapus/ganti sesukanya; link hanya bisa dibuka oleh akun yang punya akses di Drive.
  DRIVE: {
    anamnesis: [
      { judul: 'Modul Medical Interview', url: 'https://docs.google.com/document/d/1BacT_aWEI0GCsI2brkQ67oKBWLEGo3tUJLI6s3JgzEw/edit' },
      { judul: 'Manual Skill 1.1', url: 'https://docs.google.com/document/d/1pLGB18RTmUrSvjuaakirmK-vl9sSB8tOXcjvZNkGndA/edit' },
    ],
    ppe: [
      { judul: 'Manual Skill 1.1 (APD & aseptik)', url: 'https://docs.google.com/document/d/1pLGB18RTmUrSvjuaakirmK-vl9sSB8tOXcjvZNkGndA/edit' },
    ],
    pemfis: [
      { judul: 'Manual Skill 1.2', url: 'https://drive.google.com/file/d/1_X9k8mhw9w4qZaXHSuEERh4izFWgdTpL/view' },
      { judul: 'Catatan TTV, thorax, abdomen', url: 'https://drive.google.com/file/d/16I8e1aYbkI1eoOtw_fPpaSyezvGUQkMq/view' },
    ],
    ekstremitas: [
      { judul: 'Manual SL104 Limb Motor', url: 'https://drive.google.com/file/d/12xZ2_rBojIQZsgnPE7Fy2gNOliefZKA0/view' },
      { judul: 'Catatan Superior', url: 'https://drive.google.com/file/d/1JXgDVQ2KnlNorvMc0okgZMDGETXO8Lhy/view' },
    ],
    antropometri: [
      { judul: 'Modul antropometri anak', url: 'https://drive.google.com/file/d/1tbVN4m2y13by87HnKOCi0AVd1nTmSiqN/view' },
      { judul: 'Modul antropometri dewasa', url: 'https://drive.google.com/file/d/18VD61K_ok10niPjgYOsyuiXur6eaPFHy/view' },
      { judul: 'Catatan OSCE 105', url: 'https://drive.google.com/file/d/1UkoBMkBUHF7kBGg4mIBtfnwvNCnyaxKB/view' },
    ],
    integrasi: [
      { judul: 'Modul Integrasi 1', url: 'https://drive.google.com/file/d/1At08UrQkrrprukPlSOejzgVhRwkOSxLm/view' },
      { judul: 'Catatan integrasi thorax', url: 'https://drive.google.com/file/d/1gGWWlMz2iDtOx6UISQ04kNs_MS8CQbC0/view' },
    ],
  },
};
