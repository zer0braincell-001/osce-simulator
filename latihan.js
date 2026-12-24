// Latihan mandiri: soal APD dan antropometri acak dengan kunci, tanpa room dan tanpa nama.
// Halaman ini tidak menyentuh Sync sama sekali. app.js memanggil Latihan.buka(sub, ui) dari router;
// ui berisi alat tampilan milik app.js (bar, toast, salin, ikon, dst.).
(function () {
  let ui, amati = null; // amati = ResizeObserver grafik, dilepas saat pindah halaman
  const acak = (n) => Math.floor(Math.random() * n);

  // ====================================================================
  // APD: "Sesuai modul" memakai generator STASE ppe di data-stase.js
  // ====================================================================
  const stasePpe = () => window.STASE.find((s) => s.id === 'ppe');
  // kunci generator: luar|<apron/gown>|... , dalam|<mata>|<apron 0/1>|<gown 0/1>|... , solo|<nama>
  const pakaiGown = (key) => { const p = key.split('|'); return p[0] === 'luar' ? p[1] === 'gown' : p[0] === 'dalam' ? p[3] === '1' : p[1] === 'gowngloves'; };
  const kunciModul = () => stasePpe().keys().filter((k) => !pakaiGown(k));

  // ---------- APD: "Acak bebas", logika artifact Pengacak APD dan cuci tangan ----------
  const APD = ['Apron', 'Masker', 'Penutup kepala (headcap)', 'Goggles', 'Face shield'];
  const GLV = ['Handscoon steril', 'Handscoon non-steril', 'Tanpa handscoon'];
  const CT = [
    { t: 'Hand rubbing', s: 'Non-surgical, dengan cairan berbasis alkohol' },
    { t: 'Hand washing', s: 'Non-surgical, dengan sabun dan air mengalir' },
    { t: 'Surgical hand rubbing', s: 'Bedah, dengan cairan berbasis alkohol' },
    { t: 'Surgical hand scrubbing', s: 'Bedah, dengan sabun antiseptik dan air mengalir' },
  ];
  const PAKAI = [1, 0, 2, 3, 4], LEPAS = [4, 3, 2, 1, 0]; // indeks APD menurut urutan SGD
  const kecil = (s) => s.charAt(0).toLowerCase() + s.slice(1);
  function soalBebas(denganApd, denganCt) {
    const c = {};
    if (denganApd) {
      const on = APD.map(() => Math.random() < 0.5);
      if (!on.some(Boolean)) on[acak(APD.length)] = true;
      c.items = on; c.glv = acak(GLV.length);
    }
    if (denganCt) c.ct = acak(CT.length);
    return c;
  }
  function teksBebas(c) {
    const p = [];
    if (c.items) p.push('APD: ' + APD.filter((_, i) => c.items[i]).join(', ') + '; ' + GLV[c.glv].toLowerCase());
    if (c.ct != null) p.push('Cuci tangan: ' + CT[c.ct].t + ' (' + CT[c.ct].s.toLowerCase() + ')');
    return p.join('. ');
  }
  function alurBebas(c) {
    if (!c) return ['Tekan Acak untuk melihat alurnya.'];
    if (!c.items || c.ct == null) return ['Alur lengkap butuh APD dan cuci tangan sama-sama diacak.'];
    const on = (i) => c.items[i], bedah = c.ct >= 2, glv = c.glv, siap = [], s = [];
    if (glv === 0) siap.push('membuka kemasan handscoon steril');
    if (c.ct === 3) siap.push('menyiapkan handuk steril');
    if (c.ct === 1) siap.push('menyiapkan tissue atau handuk sekali pakai');
    s.push('Hand rubbing 6 langkah (cukup disebut)');
    s.push(siap.length ? 'Persiapan: ' + siap.join(', ') : 'Persiapan: tidak ada alat yang perlu disiapkan');
    s.push('Memakai APD: ' + PAKAI.filter(on).map((i) => kecil(APD[i])).join(' → '));
    s.push('<b>' + CT[c.ct].t + '</b>: sebutkan semua langkah dan durasinya');
    s.push(glv === 2 ? 'Tanpa handscoon, langsung melakukan tindakan' : 'Memakai ' + kecil(GLV[glv]) + ', lalu melakukan tindakan');
    if (glv !== 2) s.push('Melepas handscoon, buang ke sampah medis');
    s.push((bedah ? 'Surgical hand rubbing' : 'Hand rubbing 6 langkah') + ' (cukup disebut)');
    s.push('Melepas: ' + LEPAS.filter(on).map((i) => kecil(APD[i])).join(' → '));
    s.push('Hand rubbing 6 langkah (cukup disebut)');
    return s;
  }

  // ---------- halaman pilih latihan ----------
  function halPilih() {
    const { app, bar, I } = ui;
    app.innerHTML = bar('Latihan mandiri', 'Tanpa room, tidak dinilai penguji', '#/') + `
      <div class="grid g2">
        <a class="card action" href="#/latihan/apd"><span class="ic">${I('perisai')}</span><div><b>APD dan cuci tangan</b><span>Soal acak sesuai modul atau acak bebas. Ucapkan langkahnya, lalu buka jawabannya.</span></div></a>
        <a class="card action" href="#/latihan/antropometri"><span class="ic">${I('ukur')}</span><div><b>Antropometri</b><span>Hitung IMT dan Z-score WHO dari kasus acak, lengkap dengan langkah hitung dan grafik.</span></div></a>
      </div>
      <p class="muted small" style="margin-top:14px">Latihan ini berjalan di perangkat ini saja dan tidak masuk ke tabel koordinator.</p>`;
  }

  // ---------- halaman APD ----------
  const apd = { mode: 'modul', key: null, pakaiApd: true, pakaiCt: true, cur: null, riwayat: [] };
  function acakModul() {
    const semua = kunciModul().filter((k) => k !== apd.key); // jangan mengulang soal yang sama berturut-turut
    apd.key = semua[acak(semua.length)];
  }
  function halApd() {
    const { app, bar, $$ } = ui;
    app.innerHTML = bar('APD dan cuci tangan', 'Latihan mandiri', '#/latihan') + `
      <div class="lt">
        <div class="tabs tabs-all" role="group" aria-label="Mode soal">
          <button type="button" data-mode="modul">Sesuai modul</button>
          <button type="button" data-mode="bebas">Acak bebas (urutan SGD)</button></div>
        <div id="ltApd" class="stack"></div>
      </div>`;
    const isi = () => {
      $$('[data-mode]').forEach((b) => { const on = b.dataset.mode === apd.mode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      if (apd.mode === 'modul') isiModul(); else isiBebas();
    };
    $$('[data-mode]').forEach((b) => (b.onclick = () => { apd.mode = b.dataset.mode; isi(); }));
    isi();
  }
  function isiModul() {
    const { $, esc, I } = ui;
    if (!apd.key) acakModul();
    const s = stasePpe(), b = s.build(apd.key, Math.random);
    let no = 0;
    $('#ltApd').innerHTML = `
      <section class="card accent" style="--c:${s.warna}" aria-live="polite"><div class="lbl">Soal</div>
        <div class="big" style="font-size:18px;margin-bottom:6px">${esc(b.judul.replace(/^PPE: /, ''))}</div>
        <p class="soal-teks">${esc(b.soal)}</p></section>
      <button type="button" class="btn pri block" id="ltAcak">${I('shuffle')}Acak soal</button>
      <details class="card det"><summary><b>Lihat jawaban</b></summary><div class="det-isi">
        ${b.catatanUrutan.map((c) => `<div class="card amber note" style="margin-bottom:10px"><p class="warnline"><span>${esc(c)}</span></p></div>`).join('')}
        <div class="cl">${b.items.map((it) => it.g ? `<div class="cl-g">${esc(it.g)}</div>`
          : `<div class="cl-i"><div class="cl-n">${++no}</div><div><div class="cl-t">${esc(it.t)}</div>${it.c ? `<div class="cl-c">${esc(it.c)}</div>` : ''}</div></div>`).join('')}</div></div></details>
      <p class="muted small">Ucapkan langkahnya dulu seperti di depan penguji, baru buka jawabannya. Semua soal di mode ini tanpa gown.</p>`;
    $('#ltAcak').onclick = () => { acakModul(); isiModul(); $('#ltAcak').focus({ preventScroll: true }); };
  }
  function isiBebas() {
    const { $, esc, I, salin } = ui;
    $('#ltApd').innerHTML = `
      <div class="card amber note"><p class="warnline"><span>Semua bagian diacak sendiri-sendiri, jadi kombinasinya bisa tidak realistis. Urutannya mengikuti kesepakatan SGD dan berbeda dari modul: di sini masker dipakai sebelum apron, dan apron dilepas paling akhir.</span></p></div>
      <section class="card" aria-live="polite">
        <div id="ltSecApd"><div class="lbl">Alat pelindung diri</div><div class="lt-chips" id="ltAlat"></div><p class="big" id="ltGlv" style="margin:14px 0 0"></p></div>
        <div id="ltSecCt"><div class="lbl">Cuci tangan</div><div class="big" id="ltCt"></div></div>
        <p class="muted small" style="margin:14px 0 0">Urutan tampilan di atas bukan urutan pemakaian. Menyusun urutan yang benar adalah bagian dari latihanmu.</p></section>
      <div class="row"><button type="button" class="btn pri grow" id="ltAcak">${I('shuffle')}Acak</button><button type="button" class="btn" id="ltSalin">${I('copy')}Salin soal</button></div>
      <div class="lt-dua" role="group" aria-label="Bagian yang diacak">
        <label class="cek"><input type="checkbox" id="ltPakaiApd"><span>Acak APD</span></label>
        <label class="cek"><input type="checkbox" id="ltPakaiCt"><span>Acak cuci tangan</span></label></div>
      <p class="muted small" id="ltPesan" role="status"></p>
      <details class="card det" id="ltAlurBox"><summary><b>Lihat alur jawaban (urutan SGD)</b></summary><div class="det-isi"><ol class="lt-alur" id="ltAlur"></ol>
        <p class="muted small">Ucapkan dulu, baru buka. Urutan melepas di sini mengikuti kesepakatan SGD; checklist 7 buku manual melepas apron sebelum cuci tangan pertama, jadi pastikan ke instruktur.</p></div></details>
      <section class="card"><div class="lbl">Soal sebelumnya</div><ol class="list small" id="ltRiwayat"></ol></section>`;
    const pesan = (t) => ($('#ltPesan').textContent = t);
    const gambar = () => {
      const c = apd.cur;
      for (const [id, on] of [['#ltPakaiApd', apd.pakaiApd], ['#ltPakaiCt', apd.pakaiCt]]) { $(id).checked = on; $(id).closest('.cek').classList.toggle('on', on); }
      $('#ltSecApd').hidden = !apd.pakaiApd; $('#ltSecCt').hidden = !apd.pakaiCt;
      $('#ltAlat').innerHTML = c && !c.items ? '' : APD.map((n, i) => `<span class="lt-chip${c ? (c.items[i] ? ' on' : ' off') : ''}">${n}</span>`).join('');
      $('#ltGlv').textContent = !c ? 'Tekan Acak' : c.items ? GLV[c.glv] : 'Tidak diacak';
      $('#ltCt').innerHTML = !c ? 'Tekan Acak' : c.ct != null ? `${CT[c.ct].t}<small>${CT[c.ct].s}</small>` : 'Tidak diacak';
      $('#ltAlur').innerHTML = alurBebas(c).map((s) => `<li>${s}</li>`).join('');
      $('#ltRiwayat').innerHTML = apd.riwayat.length ? apd.riwayat.map((h, i) => `<li><b>${apd.riwayat.length - i}.</b> ${esc(h)}</li>`).join('') : '<li class="muted">Belum ada soal. Tekan Acak untuk mulai.</li>';
    };
    $('#ltAcak').onclick = () => {
      if (!apd.pakaiApd && !apd.pakaiCt) return pesan('Pilih minimal satu bagian untuk diacak.');
      pesan('');
      apd.cur = soalBebas(apd.pakaiApd, apd.pakaiCt);
      $('#ltAlurBox').open = false;
      apd.riwayat = [teksBebas(apd.cur), ...apd.riwayat].slice(0, 10);
      gambar();
    };
    $('#ltPakaiApd').onchange = (e) => { apd.pakaiApd = e.target.checked; gambar(); };
    $('#ltPakaiCt').onchange = (e) => { apd.pakaiCt = e.target.checked; gambar(); };
    $('#ltSalin').onclick = () => { if (!apd.cur) return pesan('Acak soal dulu.'); pesan(''); salin('Soal latihan: ' + teksBebas(apd.cur), 'Soal disalin. Tempel di chat untuk dicek.'); };
    gambar();
  }

  // ====================================================================
  // ANTROPOMETRI: tampilan. Perhitungannya ada di latihan-antro-logic.js (window.AntroWHO)
  // ====================================================================
  const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const UMUR = [['acak', 'Umur acak'], ['0-2', '0–2 th'], ['2-5', '2–5 th'], ['5-19', '5–19 th'], ['dewasa', 'Dewasa']];
  const INDEKS = [['acak', 'Indeks acak'], ['bfa', 'IMT/U'], ['wfa', 'BB/U'], ['lfa', 'PB/U'], ['wfl', 'BB/PB']];
  const NAMA_BAND = { '0-2': '0–2 tahun', '2-5': '2–5 tahun', '5-19': '5–19 tahun', dewasa: 'Dewasa (tanpa Z)' };
  const NAMA_IX = { bfa: 'IMT/U', wfa: 'BB/U', lfa: 'PB/U atau TB/U', wfl: 'BB/PB atau BB/TB' };
  const SATUAN_IX = { bfa: 'IMT (kg/m²)', wfa: 'BB (kg)', lfa: 'PB/TB (cm)', wfl: 'BB (kg)' };
  const KUNCI_STAT = 'osce-latihan-antro';
  const fmt = (x, d) => (x < 0 ? '−' : '') + Math.abs(x).toFixed(d).replace('.', ',');
  const fmtS = (x, d) => (x > 0 ? '+' : '') + fmt(x, d);
  const tiga = (a) => a.map((v) => fmt(v, 1)).join(' · ');
  const tgl = (n) => { const t = AntroWHO.fromDayNum(n); return t.d + ' ' + BULAN[t.m - 1] + ' ' + t.y; };
  const hariIni = () => { const d = new Date(); return AntroWHO.dayNum(d.getFullYear(), d.getMonth() + 1, d.getDate()); };
  const S = { ind: 'acak', mode: 'acak', c: null, ans: {}, checked: false, stats: null, refInd: 'bfa', refBand: '0-2' };

  // tabel LMS (320 KB) diambil sekali, hanya saat halaman ini dibuka
  let muat = null;
  function muatWho() {
    if (!muat) muat = fetch('who.json').then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then((d) => AntroWHO.setData(d)).catch((e) => { muat = null; throw e; });
    return muat;
  }
  async function halAntro() {
    const { app, bar, $, I } = ui;
    const kepala = bar('Antropometri', 'Latihan mandiri', '#/latihan');
    if (!AntroWHO.siap()) {
      app.innerHTML = kepala + '<div class="card" id="ltMuat"><p class="muted">Memuat data WHO...</p></div>';
      const kotak = $('#ltMuat');
      try { await muatWho(); } catch (e) {
        if (!kotak.isConnected) return;
        kotak.innerHTML = `<p><b>Data WHO gagal dimuat.</b> Periksa koneksi internet, lalu coba lagi.</p><button type="button" class="btn" id="ltUlang">${I('reset')}Coba lagi</button>`;
        $('#ltUlang').onclick = halAntro;
        return;
      }
      if (!kotak.isConnected) return; // sudah pindah halaman
    }
    pasangAntro(kepala);
  }

  function pasangAntro(kepala) {
    const { app, $, $$, esc, I, store } = ui, A = AntroWHO, IDX = A.IDX;
    const el = (id) => document.getElementById('an-' + id);
    const KOLOM = ['age', 'weight', 'height', 'bmi', 'chart'].concat(...IDX.map((i) => ['z_' + i, 'cat_' + i]));
    if (!S.stats) { const st = store.get(KUNCI_STAT, null); S.stats = st && typeof st.n === 'number' && typeof st.perfect === 'number' ? st : { n: 0, perfect: 0 }; }
    const pil = (arr, attr) => arr.map(([k, t]) => `<button type="button" class="lt-pil" ${attr}="${k}" aria-pressed="false">${t}</button>`).join('');
    const opsi = (arr) => '<option value="">Pilih kategori</option>' + arr.map((o) => `<option>${o}</option>`).join('');
    app.innerHTML = kepala + `
      <div class="lt" id="anRoot">
        <div class="row" style="justify-content:space-between;margin-bottom:10px"><span class="muted small">WHO 2006 (0–5 th), WHO 2007 (5–19 th), Asia-Pasifik (dewasa)</span><span class="pill"><b id="an-stat"></b> sempurna</span></div>
        <div class="lt-baris" role="group" aria-label="Kelompok umur" id="an-modes">${pil(UMUR, 'data-m')}</div>
        <div class="lt-baris" role="group" aria-label="Indeks yang dilatih" id="an-inds">${pil(INDEKS, 'data-i')}</div>
        <div class="stack">
          <section class="card lt-kasus" id="an-kasus" aria-live="polite"></section>
          <form class="card" id="an-f" autocomplete="off" novalidate>
            <div class="lt-form">
              <label class="f">Umur (bulan penuh)<input id="an-age" inputmode="numeric" placeholder="mis. 14"></label>
              <label class="f">BB rata-rata (kg)<input id="an-weight" inputmode="decimal" placeholder="mis. 9,43"></label>
              <label class="f">PB/TB dipakai (cm)<input id="an-height" inputmode="decimal" placeholder="mis. 76,47" aria-describedby="an-tb-ket"></label>
              <label class="f">IMT (kg/m²)<input id="an-bmi" inputmode="decimal" placeholder="mis. 16,2"></label>
              <label class="f lebar">Kelompok grafik / tabel<select id="an-chart"><option value="">Pilih kelompok</option>
                <option value="0-2">0–2 tahun (WHO 2006, panjang badan, BB/PB)</option>
                <option value="2-5">2–5 tahun (WHO 2006, tinggi badan, BB/TB)</option>
                <option value="5-19">5–19 tahun (WHO 2007)</option>
                <option value="dewasa">Dewasa ≥ 19 tahun (tanpa Z-score)</option></select></label>
            </div>
            <p class="muted small" id="an-tb-ket" style="margin:0 0 10px">Rata-rata dari 3 kali ukur. PB/TB dikoreksi dulu bila cara ukurnya tidak sesuai umur.</p>
            <div class="lbl" id="an-ixJudul"></div>
            ${IDX.map((i) => `<div class="lt-form" id="an-row_${i}">
              <div class="lt-z"><button type="button" class="btn" data-tanda="z_${i}" aria-label="Ganti tanda Z ${NAMA_IX[i]}">±</button><input id="an-z_${i}" inputmode="decimal" placeholder="Z-score, mis. −1,35" aria-label="Z-score ${NAMA_IX[i]}"></div>
              <select id="an-cat_${i}" aria-label="Kategori ${NAMA_IX[i]}"></select></div>`).join('')}
            <div class="row" style="margin-top:14px"><button class="btn pri grow" type="submit">${I('check')}Periksa jawaban</button><button class="btn" id="an-baru" type="button">${I('shuffle')}Kasus baru</button></div>
          </form>
          <section class="card" id="an-hasil" aria-live="polite" hidden></section>
          <details class="card det" id="an-ref"><summary><b>Grafik referensi (untuk latihan plot manual)</b></summary><div class="det-isi">
            <p class="muted small">Garis −3 s.d. +3 SD digambar dari tabel LMS WHO untuk jenis kelamin kasus ini. Pilih sendiri indeks dan kelompok umur yang sesuai.</p>
            <div class="lt-baris" id="an-refInd" role="group" aria-label="Indeks grafik">${pil(IDX.map((i) => [i, NAMA_IX[i]]), 'data-i')}</div>
            <div class="lt-baris" id="an-refBand" role="group" aria-label="Kelompok umur grafik">${pil(['0-2', '2-5', '5-19'].map((b) => [b, NAMA_BAND[b]]), 'data-b')}</div>
            <svg class="gr" id="an-refSvg" role="img" aria-label="Grafik referensi WHO"></svg></div></details>
          <details class="card det"><summary><b>Aturan yang dipakai kunci jawaban</b></summary><div class="det-isi">${aturan()}</div></details>
        </div>
      </div>`;

    const tulisStat = () => { el('stat').textContent = S.stats.perfect + ' / ' + S.stats.n; };
    const bersih = () => KOLOM.forEach((k) => { el(k).classList.remove('lt-ok', 'lt-salah', 'lt-dekat'); el(k).removeAttribute('aria-invalid'); });
    const baca = () => KOLOM.forEach((k) => (S.ans[k] = el(k).value));
    const tekan = (id, attr, nilai) => $$('#an-' + id + ' button').forEach((b) => { const on = b.dataset[attr] === nilai; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });

    function gambarKasus() {
      const c = S.c, cewek = c.sex === 'P', dewasa = c.band === 'dewasa', fi = A.focusOf(c), perlu = A.neededFields(c);
      $('#anRoot').classList.toggle('p', cewek);
      tekan('modes', 'm', S.mode); tekan('inds', 'i', S.ind);
      const balita = S.ind !== 'acak' && S.ind !== 'bfa';
      $$('#an-modes button').forEach((b) => (b.disabled = balita && (b.dataset.m === '5-19' || b.dataset.m === 'dewasa')));
      const jk = `<span class="lt-jk">${cewek ? 'Perempuan' : 'Laki-laki'}</span>`;
      const fakta = dewasa
        ? [['Jenis kelamin', jk], ['Umur', c.ageYears + ' tahun'], ['Berat badan (3×)', tiga(c.weights) + ' kg'], ['Tinggi badan (3×)', tiga(c.heights) + ' cm <small>berdiri</small>']]
        : [['Jenis kelamin', jk], ['Tanggal lahir', tgl(c.birthN)], ['Tanggal ukur', tgl(c.measN)], ['Cara ukur', c.method === 'berbaring' ? 'Berbaring (recumbent)' : 'Berdiri (standing)'],
          ['Berat badan (3×)', tiga(c.weights) + ' kg'], [(c.method === 'berbaring' ? 'Panjang badan' : 'Tinggi badan') + ' (3×)', tiga(c.heights) + ' cm']];
      el('kasus').innerHTML = `<div class="big">Hitung ${dewasa ? 'IMT dewasa' : NAMA_IX[fi]}</div><dl class="lt-fakta">${fakta.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
      ['age', 'weight', 'height', 'bmi'].forEach((k) => (el(k).closest('label').hidden = !perlu[k]));
      el('tb-ket').hidden = !perlu.weight && !perlu.height;
      IDX.forEach((i) => { el('row_' + i).hidden = i !== fi; el('cat_' + i).innerHTML = opsi(A.catOptions(i, dewasa)); });
      $('#an-row_bfa .lt-z').hidden = dewasa;
      el('ixJudul').textContent = dewasa ? 'Kategori IMT dewasa' : 'Z-score dan kategori ' + NAMA_IX[fi];
      KOLOM.forEach((k) => (el(k).value = S.ans[k] || ''));
      bersih();
      if (S.checked) gambarHasil(); else el('hasil').hidden = true;
      gambarRef();
    }
    function kasusBaru() {
      S.c = A.generateCase(S.mode, hariIni(), null, S.ind); S.ans = {}; S.checked = false;
      gambarKasus();
      el('kasus').scrollIntoView({ block: 'nearest' });
    }
    function gambarHasil() {
      const c = S.c, g = A.grade(c, S.ans), it = g.items, dewasa = c.band === 'dewasa', fi = A.focusOf(c), perlu = A.neededFields(c), x = c.idx[fi];
      bersih();
      Object.keys(it).forEach((k) => { if (el(k)) { el(k).classList.add(it[k].ok ? 'lt-ok' : it[k].alt ? 'lt-dekat' : 'lt-salah'); if (!it[k].ok && !it[k].alt) el(k).setAttribute('aria-invalid', 'true'); } });
      const baris = (k, label, kunci, cat) => {
        const r = it[k], cls = r.ok ? 'ok' : r.alt ? 'dekat' : 'salah';
        return `<div class="lt-r ${cls}"><span class="lt-i" role="img" aria-label="${r.ok ? 'Benar' : r.alt ? 'Mendekati' : 'Salah'}">${r.alt && !r.ok ? '≈' : I(r.ok ? 'check' : 'x')}</span><span>${label}: <b>${esc(S.ans[k] ? (k === 'chart' ? NAMA_BAND[S.ans[k]] : S.ans[k]) : 'kosong')}</b></span><span class="lt-k">${kunci}</span>${cat ? `<span class="lt-n">${cat}</span>` : ''}</div>`;
      };
      let b = '';
      if (perlu.age) b += baris('age', 'Umur', c.cal.months + ' bln', c.cal.months !== c.monthsFloor ? `Kalender ${c.cal.months} bln, hari ÷ 30,4375 = ${c.monthsFloor} bln; keduanya diterima.` : '');
      if (perlu.weight) b += baris('weight', 'BB rata-rata', fmt(c.weight, 2) + ' kg');
      if (perlu.height) b += baris('height', 'PB/TB dipakai', fmt(c.usedHeight, 2) + ' cm', c.adj ? `Perlu koreksi ${fmtS(c.adj, 1)} cm karena cara ukur tidak sesuai umur.` : '');
      if (perlu.bmi) b += baris('bmi', 'IMT', fmt(c.bmi, 2), Math.abs(c.bmi - c.bmiR) >= 0.005 ? `Dengan rata-rata dibulatkan 1 desimal: ${fmt(c.bmiR, 2)} (juga diterima).` : '');
      b += baris('chart', 'Kelompok grafik', NAMA_BAND[c.chart]);
      if (!dewasa) {
        const lain = fi === 'wfl' ? 'tabel per 0,5 cm' : 'tabel bulanan';
        let cat = '';
        if (it['z_' + fi].alt) cat = `Cocok dengan ${lain} (${fmtS(x.vAlt, 2)}), tapi kunci memakai ${fi === 'wfl' ? 'PB/TB tepat' : 'umur dalam hari'}.`;
        else if (x.vAlt !== undefined && Math.abs(x.v - x.vAlt) > 0.1 && c.chart !== '5-19') cat = `Bila memakai ${lain}: ${fmtS(x.vAlt, 2)}${x.categoryAlt.en !== x.category.en ? ' → ' + x.categoryAlt.en : ''}.`;
        b += baris('z_' + fi, 'Z-score', fmtS(x.v, 2), cat);
      }
      b += baris('cat_' + fi, 'Kategori', esc(x.category.en), (x.category.id_ && x.category.id_ !== x.category.en ? x.category.id_ + ', ' : '') + A.rangeText(x.category, dewasa));
      el('hasil').innerHTML = `<div class="big">${g.score === g.total ? 'Semua benar' : g.score + ' dari ' + g.total + ' benar'}</div><div class="lt-rows">${b}</div>
        <div class="lbl" style="margin-top:18px">Langkah hitung</div><ol class="lt-langkah">${langkah(c)}</ol>
        <div class="lbl" style="margin-top:18px">Posisi di grafik</div><svg class="gr" id="an-hasilSvg" role="img" aria-label="Posisi kasus di grafik"></svg>`;
      el('hasil').hidden = false;
      gambarPosisi();
    }
    const gambarPosisi = () => { const c = S.c, s = el('hasilSvg'); if (s) grafik(s, c.band === 'dewasa' ? 'adult' : A.focusOf(c), c.chart, c.sex, c); };
    const gambarRef = () => { tekan('refInd', 'i', S.refInd); tekan('refBand', 'b', S.refBand); if (el('ref').open) grafik(el('refSvg'), S.refInd, S.refBand, S.c.sex, null); };

    const klik = (id, f) => el(id).addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && !b.disabled) f(b.dataset); });
    klik('modes', (d) => { S.mode = d.m; kasusBaru(); });
    klik('inds', (d) => { S.ind = d.i; if (S.ind !== 'acak' && S.ind !== 'bfa' && (S.mode === '5-19' || S.mode === 'dewasa')) S.mode = 'acak'; kasusBaru(); });
    klik('refInd', (d) => { S.refInd = d.i; gambarRef(); });
    klik('refBand', (d) => { S.refBand = d.b; gambarRef(); });
    el('ref').addEventListener('toggle', gambarRef);
    el('baru').onclick = kasusBaru;
    // papan ketik angka di iPhone tidak punya tanda minus
    $$('[data-tanda]').forEach((b) => (b.onclick = () => { const z = el(b.dataset.tanda), v = z.value.trim().replace(/^\u2212/, '-'); z.value = v.startsWith('-') ? v.slice(1) : '-' + v; baca(); z.focus(); }));
    el('f').addEventListener('input', baca); el('f').addEventListener('change', baca);
    el('f').addEventListener('submit', (e) => {
      e.preventDefault(); baca();
      const g = A.grade(S.c, S.ans);
      if (!S.checked) { S.stats.n++; if (g.score === g.total) S.stats.perfect++; store.set(KUNCI_STAT, S.stats); tulisStat(); }
      S.checked = true; gambarHasil();
      el('hasil').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    });
    let lebar = 0;
    amati = new ResizeObserver(() => { const w = $('#anRoot') && $('#anRoot').clientWidth; if (!w || w === lebar) return; lebar = w; if (S.checked) gambarPosisi(); gambarRef(); });

    tulisStat();
    // kasus yang sedang dikerjakan dipertahankan saat kembali ke halaman ini di hari yang sama
    if (S.c && S.c.measN === hariIni()) gambarKasus(); else kasusBaru();
    window.scrollTo(0, 0);
    amati.observe($('#anRoot'));
  }

  // ---------- langkah hitung ----------
  function barisLms(i, x, X, satuan) {
    const L = x.lms, zr = x.zr;
    const di = i === 'wfl' ? `${L.table === 'WFH' ? 'TB' : 'PB'} ${fmt(L.at, 2)} cm (tabel ${L.table === 'WFH' ? 'weight-for-height' : 'weight-for-length'})` : L.ref === 'day' ? `hari ke-${L.at}` : `${fmt(L.at, 2)} bulan`;
    let s = `Nilai LMS pada ${di}: L = ${fmt(L.L, 4)}, M = ${fmt(L.M, 4)}, S = ${fmt(L.S, 5)}`;
    if (i === 'lfa') s += `<span class="lt-f">L = 1, jadi Z = (X/M − 1) / S = (${fmt(X, 2)}/${fmt(L.M, 4)} − 1) / ${fmt(L.S, 5)} = ${fmtS(zr.z, 2)}</span>`;
    else s += `<span class="lt-f">Z = ((X/M)^L − 1) / (L·S) = ((${fmt(X, 2)}/${fmt(L.M, 4)})^${fmt(L.L, 4)} − 1) / (${fmt(L.L, 4)}×${fmt(L.S, 5)}) = ${fmtS(zr.raw, 3)}</span>`;
    if (zr.restricted) s += `|Z| &gt; 3, pakai koreksi WHO: SD3 = ${fmt(zr.sd3, 3)}, SD2 = ${fmt(zr.sd2, 3)} ${satuan}<span class="lt-f">Z = ${zr.raw > 0 ? '3' : '−3'} + (${fmt(X, 2)} − ${fmt(zr.sd3, 3)}) / ${fmt(Math.abs(zr.sd3 - zr.sd2), 3)} = ${fmtS(zr.z, 2)}</span>`;
    return s + `→ <b>${x.category.en}</b> (${x.category.id_ !== x.category.en ? x.category.id_ + ', ' : ''}${AntroWHO.rangeText(x.category)}).`;
  }
  function langkahRata(c, perlu) {
    const jml = (a) => fmt(a[0] + a[1] + a[2], 1), isi = (a) => a.map((v) => fmt(v, 1)).join(' + ');
    return `<li>Rata-rata 3 kali pengukuran:${perlu.weight ? `<span class="lt-f">BB = (${isi(c.weights)}) ÷ 3 = ${jml(c.weights)} ÷ 3 = ${fmt(c.weight, 2)} kg</span>` : ''}${perlu.height ? `<span class="lt-f">${c.band === 'dewasa' ? 'TB' : 'PB/TB'} = (${isi(c.heights)}) ÷ 3 = ${jml(c.heights)} ÷ 3 = ${fmt(c.height, 2)} cm</span>` : ''}</li>`;
  }
  function langkah(c) {
    const fi = AntroWHO.focusOf(c), perlu = AntroWHO.neededFields(c);
    if (c.band === 'dewasa') {
      const x = c.idx.bfa;
      return `<li>Umur ${c.ageYears} tahun (≥ 19 th), jadi dipakai IMT dewasa tanpa Z-score.</li>${langkahRata(c, perlu)}
        <li>IMT = BB ÷ (TB dalam m)²<span class="lt-f">= ${fmt(c.weight, 2)} ÷ (${fmt(c.height / 100, 4)})² = ${fmt(c.weight, 2)} ÷ ${fmt(Math.pow(c.height / 100, 2), 4)} = ${fmt(c.bmi, 2)} kg/m²</span></li>
        <li>${fmt(c.bmi, 2)} berada di rentang ${AntroWHO.rangeText(x.category, true)} (Asia-Pasifik) → <b>${x.category.en}</b>.</li>`;
    }
    let s = `<li>Umur: ${tgl(c.measN)} − ${tgl(c.birthN)} = <b>${c.ageDays} hari</b> = ${c.cal.years} th ${c.cal.mo} bln ${c.cal.days} hr → <b>${c.cal.months} bulan penuh</b> → kelompok <b>${NAMA_BAND[c.chart]}</b>.</li>` + langkahRata(c, perlu);
    if (!perlu.height) s += '<li>BB/U hanya memakai berat badan; PB/TB dan cara ukur tidak dipakai.</li>';
    else if (c.chart === '5-19') s += `<li>Umur ≥ 61 bulan, TB dipakai apa adanya: ${fmt(c.usedHeight, 2)} cm.</li>`;
    else if (c.adj) s += `<li>Umur ${c.ageDays <= 730 ? '&lt; 24 bulan, harus panjang badan (berbaring), tapi diukur berdiri: tambah 0,7 cm' : '≥ 24 bulan, harus tinggi badan (berdiri), tapi diukur berbaring: kurangi 0,7 cm'}.<span class="lt-f">${fmt(c.height, 2)} ${c.adj > 0 ? '+' : '−'} 0,7 = ${fmt(c.usedHeight, 2)} cm</span></li>`;
    else s += `<li>Cara ukur sudah sesuai umur, PB/TB dipakai apa adanya: ${fmt(c.usedHeight, 2)} cm.</li>`;
    if (fi === 'bfa') return s + `<li>IMT = BB ÷ (PB/TB dalam m)²<span class="lt-f">= ${fmt(c.weight, 2)} ÷ (${fmt(c.usedHeight / 100, 4)})² = ${fmt(c.bmi, 2)} kg/m²</span></li><li><b>IMT/U</b> (X = IMT ${fmt(c.bmi, 2)}). ${barisLms('bfa', c.idx.bfa, c.bmi, 'kg/m²')}</li>`;
    if (fi === 'wfa') return s + `<li><b>BB/U</b> (X = BB ${fmt(c.weight, 2)} kg). ${barisLms('wfa', c.idx.wfa, c.weight, 'kg')}</li>`;
    if (fi === 'lfa') return s + `<li><b>${c.chart === '0-2' ? 'PB/U' : 'TB/U'}</b> (X = ${fmt(c.usedHeight, 2)} cm). ${barisLms('lfa', c.idx.lfa, c.usedHeight, 'cm')}</li>`;
    return s + `<li><b>${c.chart === '0-2' ? 'BB/PB' : 'BB/TB'}</b> (X = BB ${fmt(c.weight, 2)} kg). ${barisLms('wfl', c.idx.wfl, c.weight, 'kg')}</li>`;
  }
  function aturan() {
    const A = AntroWHO;
    const tabel = [['BB/U 0–60 bln', 'wfa'], ['PB/U atau TB/U 0–60 bln', 'lfa'], ['BB/PB atau BB/TB 0–60 bln', 'wfl'], ['IMT/U 0–60 bln', 'bfa05'], ['IMT/U 5–19 th', 'bfa519'], ['IMT dewasa (Asia-Pasifik)', 'adult']]
      .map(([n, k]) => `<tr><th colspan="2">${n}</th></tr>` + A.CATS[k].map((c) => `<tr><td>${c.en}${c.id_ && c.id_ !== c.en ? ` <span class="muted">(${c.id_})</span>` : ''}</td><td>${A.rangeText(c, k === 'adult')}</td></tr>`).join('')).join('');
    return `<ul class="small">
      <li>Tanggal ukur selalu tanggal hari ini. Umur = tanggal ukur − tanggal lahir. Bulan penuh dihitung secara kalender (sisa hari dibuang); hari ÷ 30,4375 dibulatkan ke bawah juga diterima.</li>
      <li>BB dan PB/TB = rata-rata 3 kali pengukuran. Rata-rata boleh 2 desimal atau dibulatkan 1 desimal; IMT dan Z dari keduanya diterima.</li>
      <li>&lt; 24 bulan memakai panjang badan (berbaring); bila diukur berdiri, tambah 0,7 cm. 24–60 bulan memakai tinggi badan; bila diukur berbaring, kurangi 0,7 cm. Koreksi dipakai untuk PB/U, BB/PB, dan IMT/U.</li>
      <li>BB/PB memakai tabel weight-for-length (45–110 cm) untuk &lt; 24 bulan dan weight-for-height (65–120 cm) untuk 24–60 bulan. Kunci memakai PB/TB tepat; jawaban dari tabel per 0,5 cm ditandai kuning bila berbeda.</li>
      <li>IMT/U, BB/U, PB/U 0–5 tahun: tabel LMS WHO per hari (seperti WHO Anthro). Jawaban dari tabel bulanan ditandai kuning bila berbeda.</li>
      <li>Tiap kasus menanyakan satu indeks; pilih indeksnya atau biarkan acak. Isian yang tidak diperlukan indeks itu disembunyikan, tapi data kasus tetap lengkap.</li>
      <li>5–19 tahun: hanya IMT/U (WHO 2007), sesuai Permenkes 2/2020. Karena itu BB/U, PB/U, dan BB/PB hanya muncul untuk 0–5 tahun.</li>
      <li>Dewasa (≥ 19 tahun): IMT dengan klasifikasi Asia-Pasifik, sama dengan soal 5.1. Bukan batas WHO umum (25 dan 30).</li>
      <li>Z = ((X/M)<sup>L</sup> − 1) / (L·S). Untuk indeks berbasis berat (BB/U, BB/PB, IMT/U), bila |Z| &gt; 3 dipakai koreksi WHO: Z = ±3 + (X − SD3) / (jarak SD3 ke SD2). PB/U tidak dikoreksi.</li>
      <li>Toleransi: BB dan PB/TB ±0,05; IMT ±0,1; Z ±0,1.</li></ul>
      <table class="lt-tabel"><tbody>${tabel}</tbody></table>`;
  }

  // ---------- grafik SVG (warna dari style.css, jadi ikut tema tanpa digambar ulang) ----------
  const DOM_UMUR = { '0-2': [0, 24], '2-5': [24, 60], '5-19': [61, 228] };
  const DOM_PB = { '0-2': [45, 110], '2-5': [65, 120] };
  function langkahSkala(rentang, target) { const raw = rentang / target, p = Math.pow(10, Math.floor(Math.log10(raw))); return [1, 2, 5, 10].map((m) => m * p).find((s) => s >= raw); }
  function grafikDewasa(svg, W, c) {
    const H = 118, lo = 14, hi = 46, b = [lo, ...AntroWHO.CUTS.adult, hi], x = (v) => 10 + (W - 20) * (Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H);
    let o = b.slice(1).map((v, i) => `<rect class="gr-d${i}" x="${x(b[i])}" y="50" width="${x(v) - x(b[i])}" height="28"/>`).join('');
    o += AntroWHO.CUTS.adult.map((v) => `<line class="gr-batas" x1="${x(v)}" x2="${x(v)}" y1="50" y2="84"/><text x="${x(v)}" y="98" text-anchor="middle" font-size="12">${String(v).replace('.', ',')}</text>`).join('');
    if (c) o += `<path d="M${x(c.bmi)} 47 l-7 -12 h14z"/><text x="${Math.max(38, Math.min(W - 38, x(c.bmi)))}" y="26" text-anchor="middle" font-size="15" font-weight="700">IMT ${fmt(c.bmi, 1)}</text>`;
    svg.innerHTML = o;
  }
  function grafik(svg, ind, band, sex, c) {
    const A = AntroWHO, W = svg.clientWidth || 320;
    if (ind === 'adult') return grafikDewasa(svg, W, c);
    const H = Math.round(Math.min(420, Math.max(260, W * 0.62)));
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H);
    if (band === '5-19' && ind !== 'bfa') { svg.innerHTML = `<text x="${W / 2}" y="${H / 2 - 9}" text-anchor="middle" font-size="14">Indeks ini tidak dipakai untuk<tspan x="${W / 2}" dy="20">5–19 tahun (Permenkes 2/2020)</tspan></text>`; return; }
    const pb = ind === 'wfl', [a0, a1] = pb ? DOM_PB[band] : DOM_UMUR[band];
    const N = 120, xs = [...Array(N + 1)].map((_, i) => a0 + (a1 - a0) * i / N);
    const lms = (x) => (pb ? A.wflLMS(sex, x, band === '2-5') : A.lmsAtMonth(ind, sex, band, x));
    const garis = {};
    for (let z = -3; z <= 3; z++) garis[z] = xs.map((x) => { const p = lms(x); return A.lmsValue(p.L, p.M, p.S, z); });
    let ymin = Math.min(...garis[-3]), ymax = Math.max(...garis[3]), px = null, py = null, pz = null;
    if (c && c.band !== 'dewasa' && c.chart === band && !c.idx[ind].na) {
      px = pb ? c.usedHeight : c.ageDays / 30.4375; py = ind === 'bfa' ? c.bmi : ind === 'lfa' ? c.usedHeight : c.weight; pz = c.idx[ind].v;
      ymin = Math.min(ymin, py); ymax = Math.max(ymax, py);
    }
    const ys = langkahSkala(ymax - ymin, 9); ymin = Math.floor(ymin / ys) * ys; ymax = Math.ceil(ymax / ys) * ys;
    const pad = { l: 34, r: 26, t: 12, b: 34 };
    const X = (v) => pad.l + (W - pad.l - pad.r) * (v - a0) / (a1 - a0), Y = (v) => H - pad.b - (H - pad.t - pad.b) * (v - ymin) / (ymax - ymin);
    const cls = sex === 'P' ? 'p' : 'l';
    let o = `<rect class="gr-latar ${cls}" x="${pad.l}" y="${pad.t}" width="${W - pad.l - pad.r}" height="${H - pad.t - pad.b}"/>`;
    for (let v = ymin; v <= ymax + 1e-9; v += ys) o += `<line class="gr-grid" x1="${pad.l}" x2="${W - pad.r}" y1="${Y(v)}" y2="${Y(v)}"/><text class="gr-m" x="${pad.l - 5}" y="${Y(v) + 4}" text-anchor="end" font-size="11">${+v.toFixed(1)}</text>`;
    const sempit = W < 520;
    const xstep = pb ? (sempit ? 10 : 5) : band === '5-19' ? (sempit ? 24 : 12) : band === '2-5' ? 6 : 3;
    const minor = pb ? 1 : band === '5-19' ? 3 : 1;
    for (let m = Math.ceil(a0 / minor) * minor; m <= a1; m += minor) {
      const major = m % xstep === 0, mid = (band === '5-19' && !pb && m % 12 === 0) || (pb && m % 5 === 0);
      o += `<line class="gr-grid${major || mid ? ' tebal' : ' tipis'}" x1="${X(m)}" x2="${X(m)}" y1="${pad.t}" y2="${H - pad.b}"/>`;
      if (major) o += `<text class="gr-m" x="${X(m)}" y="${H - pad.b + 15}" text-anchor="middle" font-size="11">${pb ? m : band === '5-19' ? m / 12 : m}</text>`;
    }
    for (let z = -3; z <= 3; z++) {
      o += `<polyline class="gr-z gr-z${Math.abs(z)}" points="${xs.map((m, i) => X(m).toFixed(1) + ',' + Y(garis[z][i]).toFixed(1)).join(' ')}"/>`;
      o += `<text class="gr-t${Math.abs(z)}" x="${W - pad.r + 4}" y="${Y(garis[z][N]) + 4}" font-size="12" font-weight="600">${z > 0 ? '+' + z : z < 0 ? '−' + -z : z}</text>`;
    }
    const xl = pb ? (band === '0-2' ? 'PB (cm)' : 'TB (cm)') : band === '5-19' ? 'umur (tahun)' : 'umur (bulan)';
    o += `<text class="gr-m" x="${pad.l}" y="${H - 3}" font-size="11">${SATUAN_IX[ind]} menurut ${xl} · ${sex === 'P' ? 'perempuan' : 'laki-laki'}</text>`;
    if (px !== null) {
      const kanan = X(px) > W * 0.62;
      o += `<circle class="gr-titik ${cls}" cx="${X(px)}" cy="${Y(py)}" r="6"/><text class="gr-label" x="${X(px) + (kanan ? -10 : 10)}" y="${Math.max(24, Y(py) - 10)}" text-anchor="${kanan ? 'end' : 'start'}" font-size="13" font-weight="700">${fmt(py, 1)} · Z ${fmtS(pz, 2)}</text>`;
    }
    svg.innerHTML = o;
  }

  window.Latihan = {
    buka(sub, alat) {
      ui = alat;
      if (sub === 'apd') return halApd();
      if (sub === 'antropometri') return halAntro();
      halPilih();
    },
    tutup() { if (amati) { amati.disconnect(); amati = null; } },
    // bagian murni, untuk uji otomatis
    apd: { kunciModul, soalBebas, teksBebas, alurBebas },
  };
})();
