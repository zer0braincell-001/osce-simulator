// Simulator OSCE Skills Lab: satu halaman, routing pakai hash.
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const app = $('#app');
  const CFG = window.OSCE_CONFIG || {};

  // ---------- ikon (SVG garis, tanpa emoji) ----------
  const ICON = {
    back: '<path d="M15 18l-6-6 6-6"/>',
    shuffle: '<path d="M16 3h5v5"/><path d="M4 20L21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l5 5"/>',
    play: '<path d="M7 4l13 8-13 8z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>',
    next: '<path d="M5 5l9 7-9 7z"/><path d="M19 5v14"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    down: '<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 21h14"/>',
    save: '<path d="M20 6L9 17l-5-5"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5V21h16"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    layers: '<path d="M12 2l10 5-10 5L2 7z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    arrow: '<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
  };
  const I = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICON[n] || ''}</svg>`;

  // ---------- util ----------
  function mulberry32(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const newSeed = () => Math.floor(Math.random() * 2 ** 31);
  const stase = (id) => STASE.find((s) => s.id === id);
  const cache = {};
  function buildSoal(sid, key, seed) {
    const ck = sid + '#' + key + '#' + seed;
    if (!cache[ck]) cache[ck] = Object.assign({ sid, key, seed }, stase(sid).build(key, mulberry32(seed)));
    return cache[ck];
  }
  function nilai(items, skor) {
    let dapat = 0, max = 0;
    items.forEach((it, i) => { if (it.g) return; const b = it.b || 1; max += 2 * b; dapat += (it.na ? 2 : (skor[i] || 0)) * b; });
    return max ? Math.round((dapat / max) * 100) : 0;
  }
  function dinilai(items, skor) {
    let n = 0, x = 0;
    items.forEach((it, i) => { if (it.g || it.na) return; n++; if (skor[i] != null) x++; });
    return { n, x };
  }
  const fmt = (ms) => { ms = Math.max(0, ms); const s = Math.ceil(ms / 1000); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const store = {
    get: (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  const tag = (s, extra) => `<span class="tag"><i style="background:${s.warna}"></i>${s.kode} ${esc(s.nama)}${extra || ''}</span>`;
  const sumSkenario = () => STASE.reduce((a, s) => a + s.keys().length, 0);

  // ---------- kerangka ----------
  function bar(judul, sub, back, kanan) {
    return `<header class="bar">${back ? `<a class="back" href="${back}" aria-label="Kembali">${I('back')}</a>` : ''}
      <div class="ttl"><b>${judul}</b>${sub ? `<small>${sub}</small>` : ''}</div>${kanan || ''}</header>`;
  }
  let toastT;
  function toast(msg) {
    let el = $('#toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2200);
  }
  // dialog konfirmasi di dalam halaman (lebih rapi di HP daripada confirm bawaan)
  function tanya(pesan, oke) {
    return new Promise((res) => {
      const w = document.createElement('div'); w.className = 'modal';
      w.innerHTML = `<div class="card" role="dialog" aria-modal="true"><p>${esc(pesan)}</p><div class="row end"><button class="btn ghost" data-v="0">Batal</button><button class="btn pri" data-v="1">${esc(oke || 'Lanjut')}</button></div></div>`;
      const tutup = (v) => { w.remove(); document.removeEventListener('keydown', kb, true); res(v); };
      const kb = (e) => { if (e.key === 'Escape') { e.stopPropagation(); tutup(false); } if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); tutup(true); } };
      w.onclick = (e) => { if (e.target === w) tutup(false); const b = e.target.closest('[data-v]'); if (b) tutup(b.dataset.v === '1'); };
      document.addEventListener('keydown', kb, true);
      document.body.appendChild(w); $('[data-v="1"]', w).focus();
    });
  }
  let keyHandler = null;
  document.addEventListener('keydown', (e) => {
    const a = document.activeElement;
    if (!keyHandler || e.ctrlKey || e.metaKey || e.altKey || $('.modal')) return;
    if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT')) return;
    keyHandler(e);
  });

  // ---------- suara & layar ----------
  let actx;
  function beep(n, freq) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      for (let i = 0; i < (n || 1); i++) {
        const o = actx.createOscillator(), g = actx.createGain();
        o.frequency.value = freq || 880; o.connect(g); g.connect(actx.destination);
        const t0 = actx.currentTime + i * 0.45; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.5, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.35);
        o.start(t0); o.stop(t0 + 0.4);
      }
      if (navigator.vibrate) navigator.vibrate(n > 1 ? [300, 150, 300, 150, 300] : 200);
    } catch (e) {}
  }
  let wakeLock = null;
  async function keepAwake() { try { if ('wakeLock' in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => (wakeLock = null)); } } catch (e) {} }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Sync.code()) keepAwake(); });
  document.addEventListener('pointerdown', () => { if (actx && actx.state === 'suspended') actx.resume(); }, true);

  // ---------- timer ----------
  // tm = { st: 'idle'|'run'|'pause', end, rem, dur }
  function remaining(tm) {
    if (!tm) return null;
    if (tm.st === 'run') return tm.end - Date.now();
    if (tm.st === 'pause') return tm.rem;
    return tm.dur;
  }
  let lokalTimer = { st: 'idle', dur: store.get('osce-lokal-dur', 10) * 60000 };
  const tmOf = (key) => (key === 'lokal' ? lokalTimer : Sync.get('tm:' + key) || { st: 'idle', dur: durMs() });
  const lastRem = {};
  function tick() {
    const seen = {};
    $$('[data-timer]').forEach((el) => {
      const key = el.dataset.timer, tm = tmOf(key), r = remaining(tm);
      el.textContent = fmt(r);
      el.classList.toggle('habis', tm.st === 'run' && r <= 0);
      el.classList.toggle('mepet', tm.st === 'run' && r > 0 && r <= 60000);
      el.classList.toggle('jeda', tm.st === 'pause');
      if (el.dataset.bunyi && tm.st === 'run' && !seen[key]) {
        seen[key] = 1;
        const prev = lastRem[key];
        if (prev != null && prev > 60000 && r <= 60000 && r > 0) beep(1, 660);
        if (prev != null && prev > 0 && r <= 0) beep(3, 990);
      }
      lastRem[key] = tm.st === 'run' ? r : null;
    });
    $$('[data-tbar]').forEach((el) => { const tm = tmOf(el.dataset.tbar), r = remaining(tm); el.style.width = Math.max(0, Math.min(100, (r / (tm.dur || 1)) * 100)) + '%'; });
    $$('[data-tstate]').forEach((el) => {
      const tm = tmOf(el.dataset.tstate), r = remaining(tm);
      el.textContent = tm.st === 'run' ? (r <= 0 ? 'Waktu habis' : r <= 60000 ? 'Sisa kurang dari 1 menit' : 'Berjalan') : tm.st === 'pause' ? 'Dijeda' : `Siap, ${Math.round(tm.dur / 60000)} menit`;
    });
  }
  setInterval(tick, 250);
  const durMs = () => (Number((Sync.get('cfg', {}) || {}).dur) || CFG.DURASI_MENIT || 10) * 60000;
  function timerAksi(sid, aksi) {
    const tm = Sync.get('tm:' + sid) || { st: 'idle', dur: durMs() };
    if (aksi === 'mulai') { if (tm.st === 'run') return; const r = tm.st === 'pause' ? tm.rem : tm.dur; Sync.set('tm:' + sid, { st: 'run', end: Date.now() + r, dur: tm.dur }); beep(1, 880); }
    if (aksi === 'jeda') { if (tm.st !== 'run') return; Sync.set('tm:' + sid, { st: 'pause', rem: remaining(tm), dur: tm.dur }); }
    if (aksi === 'reset') Sync.set('tm:' + sid, { st: 'idle', dur: durMs() });
  }
  function timerCard(key, o) {
    o = o || {};
    const kontrol = o.kontrol ? `<div class="row" style="justify-content:center;margin-top:12px">
        <button class="btn pri" data-tm="mulai">${I('play')}Mulai</button><button class="btn" data-tm="jeda">${I('pause')}Jeda</button><button class="btn" data-tm="reset">${I('reset')}Reset</button></div>` : '';
    return `<div class="card timer-card"><div class="timer ${o.size || ''}" data-timer="${key}" data-bunyi="1">--:--</div>
      <div class="tbar"><i data-tbar="${key}"></i></div><div class="tstate" data-tstate="${key}"></div>${o.extra || ''}${kontrol}</div>`;
  }
  function pasangTimer(sid) { $$('[data-tm]').forEach((el) => (el.onclick = () => timerAksi(sid, el.dataset.tm))); }

  // ---------- komponen skenario ----------
  function blokIdentitas(sc) {
    if (!sc.idn) return '';
    const i = sc.idn;
    return `<div class="card"><div class="lbl">Pasien / probandus</div><div class="big">${esc(i.nama)}</div>
      <div>${i.jk === 'L' ? 'Laki-laki' : 'Perempuan'}, ${esc(i.usia)} tahun, ${esc(i.pekerjaan)}</div>
      <div class="muted small">${esc(i.alamat)} · ${esc(i.status)}</div></div>`;
  }
  function blokEmosi(sc) {
    if (!sc.idn || !sc.idn.emosi) return '';
    const e = sc.idn.emosi;
    return `<div class="card amber"><div class="lbl">Emosi yang diperankan</div><div class="big">${esc(e.nama)}</div>
      <p><b>Cara memerankan:</b> ${esc(e.akting)}</p></div>`;
  }
  function blokSP(sc) {
    if (!sc.sp) return '';
    return `<div class="card"><div class="lbl">Naskah pasien simulasi</div>
      <p class="muted small">Ucapan pembuka (spontan):</p><p class="say">"${esc(sc.sp.pembuka)}"</p>
      <p class="muted small">Jawab hanya bila ditanya. Info yang tidak ditanyakan jangan diberikan.</p>
      <div class="qa-search"><input id="qaCari" type="search" placeholder="Cari pertanyaan (mis. demam, obat, keluarga)" autocomplete="off"></div>
      <table class="kv" id="qaTbl">${sc.sp.jawaban.map(([q, a]) => `<tr data-qa="${esc((q + ' ' + a).toLowerCase())}"><th>${esc(q)}</th><td>${esc(a)}</td></tr>`).join('')}</table>
      <p class="muted small" id="qaKosong" hidden>Tidak ada yang cocok. Jawab sesuai kasus atau "tidak tahu, Dok".</p></div>`;
  }
  let qaQuery = '';
  function pasangQa() {
    const inp = $('#qaCari'); if (!inp) return;
    const apply = () => {
      const q = qaQuery.trim().toLowerCase(); let ada = 0;
      $$('#qaTbl tr').forEach((tr) => { const ok = !q || tr.dataset.qa.includes(q); tr.hidden = !ok; if (ok) ada++; });
      $('#qaKosong').hidden = ada > 0;
    };
    inp.value = qaQuery; inp.oninput = () => { qaQuery = inp.value; apply(); }; apply();
  }
  function blokKunci(sc) {
    let h = '';
    if (sc.kunci) h += `<div class="card green"><div class="lbl">Key findings yang harus tergali</div><ul>${sc.kunci.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      <p><b>Hipotesis awal:</b> ${esc(sc.hipotesis)}</p><p><b>Diagnosis banding:</b> ${sc.dd.map(esc).join('; ')}</p>
      ${sc.sumber ? `<p class="muted small">Sumber kasus: ${esc(sc.sumber)}</p>` : ''}</div>`;
    if (sc.ttv) h += `<div class="card"><div class="lbl">Hasil TTV & pemeriksaan (beri bila diminta)</div>
      <div class="row" style="gap:6px 18px"><span>TD <b>${esc(sc.ttv.td)}</b> mmHg</span><span>Nadi <b>${sc.ttv.n}</b>x/menit</span><span>RR <b>${sc.ttv.rr}</b>x/menit</span><span>Suhu <b>${sc.ttv.s}</b>°C</span></div>
      <ul>${sc.pf.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
    if (sc.dataPenguji) h += `<div class="card info"><div class="lbl">Data untuk penguji</div><table class="kv">${sc.dataPenguji.map(([a, b]) => `<tr><th>${esc(a)}</th><td><b>${esc(b)}</b></td></tr>`).join('')}</table>
      ${(sc.kunciTeks || []).map((x) => `<p class="small">${esc(x)}</p>`).join('')}</div>`;
    const catatan = [].concat(sc.catatanUrutan || [], sc.catatanPenguji ? [sc.catatanPenguji] : []);
    if (catatan.length) h += `<div class="card amber note">${catatan.map((x) => `<p class="warnline">${esc(x)}</p>`).join('')}</div>`;
    if (sc.idn && sc.idn.emosi && sc.idn.emosi.harapan && sc.sp) h += `<div class="card"><div class="lbl">Respons yang diharapkan: ${esc(sc.idn.emosi.nama)}</div><p>${esc(sc.idn.emosi.harapan)}</p></div>`;
    return h;
  }
  function blokChecklist(sc, skor, editable, cur) {
    let no = 0;
    const rows = sc.items.map((it, i) => {
      if (it.g) return `<div class="cl-g">${esc(it.g)}</div>`;
      no++;
      const v = it.na ? 2 : skor ? skor[i] : null;
      const btn = it.na ? '<span class="na-l">N/A</span>' : editable ? [0, 1, 2].map((n) => `<button class="${v === n ? 'on s' + n : ''}" data-i="${i}" data-n="${n}" aria-label="Nilai ${n}">${n}</button>`).join('') : '';
      return `<div class="cl-i ${it.na ? 'na' : ''} ${cur === i ? 'cur' : ''}" data-row="${i}"><div class="cl-n">${no}</div><div class="cl-t">${esc(it.t)}${it.b > 1 ? `<span class="w">x${it.b}</span>` : ''}${it.c ? `<div class="cl-c">${esc(it.c)}</div>` : ''}</div>${btn ? `<div class="sc">${btn}</div>` : ''}</div>`;
    }).join('');
    return `<div class="cl ${editable ? 'edit' : ''}">${rows}</div>`;
  }
  function naskahLengkap(sc) { return blokIdentitas(sc) + blokEmosi(sc) + blokSP(sc) + blokKunci(sc); }

  // ---------- beranda ----------
  function pageHome() {
    const sum = sumSkenario();
    app.innerHTML = `
      <div class="hero"><h1>Simulator OSCE</h1><p>Skills Lab semester 1 · 6 stase · ${sum} skenario</p></div>
      <div class="grid g3" style="margin-top:18px">
        <a class="card action" href="#/acak"><span class="ic">${I('shuffle')}</span><div><b>Latihan berkelompok</b><span>Acak soal tiap stase tanpa ulang. Tidak perlu internet.</span></div></a>
        <a class="card action" href="#/sesi"><span class="ic">${I('users')}</span><div><b>Simulasi OSCE realtime</b><span>Beberapa perangkat tersambung: kandidat, penguji, pasien, koordinator.</span></div></a>
        <a class="card action" href="#/bank"><span class="ic">${I('book')}</span><div><b>Bank soal</b><span>Semua skenario, naskah pasien, dan checklist.</span></div></a>
      </div>
      <h2 class="sec">Stase</h2>
      <div class="grid g3">${STASE.map((s) => { const n = s.keys().length; return `<a class="card action accent" style="--c:${s.warna}" href="#/bank/${s.id}">
        <div style="flex:1"><span class="muted small">${s.kode}</span><b>${esc(s.nama)}</b><span>${n} skenario${s.id === 'anamnesis' ? ` · x${EMOSI.length} emosi = ${n * EMOSI.length} variasi` : ''}</span></div>${I('arrow')}</a>`; }).join('')}</div>
      <p class="muted small" style="margin-top:14px">PPE dihitung dari kombinasi APD dan jenis kebersihan tangan. Nama, usia, dan emosi pasien diacak setiap soal.</p>`;
  }

  // ---------- randomizer ----------
  function doneMap() { return store.get('osce-done', {}); }
  function tandai(sid, key) { const d = doneMap(); d[sid] = d[sid] || []; if (!d[sid].includes(key)) d[sid].push(key); store.set('osce-done', d); }
  function acakKey(sid, pakaiDone, usedList) {
    const all = stase(sid).keys();
    let sudah = pakaiDone ? doneMap()[sid] || [] : usedList || [];
    let pool = all.filter((k) => !sudah.includes(k));
    let putaranBaru = false;
    if (!pool.length) {
      pool = all; putaranBaru = true;
      if (pakaiDone) { const d = doneMap(); d[sid] = []; store.set('osce-done', d); }
    }
    return { key: pool[Math.floor(Math.random() * pool.length)], putaranBaru };
  }
  const terbuka = {};
  function pageAcak() {
    const pilih = store.get('osce-acak-pilih', STASE.map((s) => s.id));
    const cur = store.get('osce-acak-cur', []);
    const d = doneMap();
    const totN = sumSkenario(), totX = STASE.reduce((a, s) => a + (d[s.id] || []).filter((k) => s.keys().includes(k)).length, 0);
    app.innerHTML = bar('Latihan berkelompok', 'Acak tanpa ulang sampai semua skenario keluar', '#/') + `
      <div class="split">
        <aside class="side stack">
          <div class="card"><div class="lbl">Stase yang diacak</div>
            <div class="row">${STASE.map((s) => `<label class="toggle ${pilih.includes(s.id) ? 'on' : ''}"><input type="checkbox" data-pilih="${s.id}" ${pilih.includes(s.id) ? 'checked' : ''}><span class="dot" style="background:${s.warna}"></span>${s.kode} ${esc(s.nama)}</label>`).join('')}</div>
            <button class="btn pri block" id="acakPaket" style="margin-top:14px">${I('shuffle')}Acak paket</button>
            <p class="muted small hide-m" style="text-align:center">Tekan <span class="kbd">Spasi</span> untuk acak</p></div>
          ${timerCard('lokal', { size: 'mid', kontrol: true, extra: `<div class="row" style="justify-content:center;margin-top:10px"><select id="lokalDur" style="width:auto">${[5, 7, 8, 10, 12, 15].map((m) => `<option value="${m}" ${lokalTimer.dur === m * 60000 ? 'selected' : ''}>${m} menit</option>`).join('')}</select></div>` })}
          <div class="card"><div class="lbl">Cakupan: ${totX} dari ${totN} skenario sudah keluar</div>
            ${STASE.map((s) => { const n = s.keys().length, x = (d[s.id] || []).filter((k) => s.keys().includes(k)).length; return `<div class="progrow"><span>${s.kode} ${esc(s.nama)}</span><div class="pb"><i style="width:${(x / n) * 100}%;background:${s.warna}"></i></div><span>${x}/${n}</span></div>`; }).join('')}
            <button class="btn sm ghost" id="resetDone" style="margin-top:8px">${I('reset')}Reset progres</button></div>
        </aside>
        <section class="stack" id="hasil">${cur.length ? cur.map((c, idx) => kartuAcak(c, idx)).join('') : `<div class="card"><p class="muted">Pilih stase lalu tekan <b>Acak paket</b>. Satu soal per stase akan muncul di sini. Soal yang sudah keluar tidak diulang sampai semua skenario di stase itu habis.</p></div>`}</section>
      </div>`;
    $$('[data-pilih]').forEach((el) => (el.onchange = () => { el.parentElement.classList.toggle('on', el.checked); store.set('osce-acak-pilih', $$('[data-pilih]:checked').map((x) => x.dataset.pilih)); }));
    const acakPaket = () => {
      const ids = store.get('osce-acak-pilih', STASE.map((s) => s.id));
      if (!ids.length) return toast('Pilih minimal satu stase');
      const baru = ids.map((sid) => { const r = acakKey(sid, true); tandai(sid, r.key); return { sid, key: r.key, seed: newSeed(), baru: r.putaranBaru }; });
      Object.keys(terbuka).forEach((k) => delete terbuka[k]);
      store.set('osce-acak-cur', baru); pageAcak(); tick();
      if (window.innerWidth < 1000) $('#hasil').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    $('#acakPaket').onclick = acakPaket;
    keyHandler = (e) => { if (e.code === 'Space') { e.preventDefault(); acakPaket(); } };
    $$('[data-ulang]').forEach((el) => (el.onclick = () => {
      const idx = +el.dataset.ulang, c = store.get('osce-acak-cur', []), r = acakKey(c[idx].sid, true); tandai(c[idx].sid, r.key);
      c[idx] = { sid: c[idx].sid, key: r.key, seed: newSeed(), baru: r.putaranBaru }; delete terbuka[idx];
      const y = window.scrollY; store.set('osce-acak-cur', c); pageAcak(); window.scrollTo(0, y); tick();
    }));
    $$('[data-buka]').forEach((el) => (el.onclick = () => {
      const i = el.dataset.buka, box = $('#det-' + i); box.hidden = !box.hidden; terbuka[i] = !box.hidden;
      el.innerHTML = box.hidden ? `${I('eye')}Lihat naskah & checklist` : `${I('eye')}Tutup naskah`;
      if (!box.hidden) pasangQa();
    }));
    $('#lokalDur').onchange = (e) => { store.set('osce-lokal-dur', +e.target.value); lokalTimer = { st: 'idle', dur: +e.target.value * 60000 }; tick(); };
    $$('[data-tm]').forEach((el) => (el.onclick = () => {
      const a = el.dataset.tm;
      if (a === 'mulai' && lokalTimer.st !== 'run') { const r = lokalTimer.st === 'pause' ? lokalTimer.rem : lokalTimer.dur; lokalTimer = { st: 'run', end: Date.now() + r, dur: lokalTimer.dur }; beep(1); }
      if (a === 'jeda' && lokalTimer.st === 'run') lokalTimer = { st: 'pause', rem: remaining(lokalTimer), dur: lokalTimer.dur };
      if (a === 'reset') lokalTimer = { st: 'idle', dur: lokalTimer.dur };
      tick();
    }));
    $('#resetDone').onclick = async () => { if (await tanya('Reset progres cakupan di perangkat ini?', 'Reset')) { store.set('osce-done', {}); pageAcak(); tick(); } };
  }
  function kartuAcak(c, idx) {
    const s = stase(c.sid); if (!s || !s.keys().includes(c.key)) return '';
    const sc = buildSoal(c.sid, c.key, c.seed), buka = !!terbuka[idx];
    return `<div class="card accent" style="--c:${s.warna}">
      <div class="row" style="justify-content:space-between;margin-bottom:10px">${tag(s)}${c.baru ? '<span class="muted small">Putaran baru dimulai</span>' : ''}</div>
      <p class="soal-teks">${esc(sc.soal)}</p>
      <div class="row" style="margin-top:12px"><button class="btn sm" data-buka="${idx}">${I('eye')}${buka ? 'Tutup naskah' : 'Lihat naskah & checklist'}</button><button class="btn sm ghost" data-ulang="${idx}">${I('shuffle')}Acak ulang</button></div>
      <div id="det-${idx}" ${buka ? '' : 'hidden'} class="stack" style="margin-top:14px"><div class="lbl" style="margin:0">${esc(sc.judul)}</div>${naskahLengkap(sc)}<div class="lbl">Checklist</div>${blokChecklist(sc, null, false)}</div></div>`;
  }

  // ---------- bank soal ----------
  let bankCari = '';
  function pageBank(sid, key) {
    if (sid && key && stase(sid) && stase(sid).keys().includes(key)) {
      const s = stase(sid), sc = buildSoal(sid, key, 12345);
      app.innerHTML = bar(esc(sc.judul), `${s.kode} ${esc(s.nama)}`, '#/bank/' + sid) + `
        <div class="split lebar">
          <div class="stack"><div class="card accent" style="--c:${s.warna}"><div class="lbl">Soal untuk kandidat</div><p class="soal-teks">${esc(sc.soal)}</p></div>${naskahLengkap(sc)}
            <p class="muted small">Nama, usia, dan emosi di halaman ini hanya contoh. Saat diacak akan berubah.</p></div>
          <div><div class="lbl">Checklist</div>${blokChecklist(sc, null, false)}</div>
        </div>`;
      pasangQa();
      return;
    }
    const d = doneMap();
    app.innerHTML = bar('Bank soal', `${sumSkenario()} skenario`, '#/') + `
      <div class="qa-search" style="max-width:520px"><input id="bankCari" type="search" placeholder="Cari skenario (mis. DBD, gown, LILA)" autocomplete="off"></div>
      <div class="stack" id="bankList">${STASE.map((s) => `
        <details class="card" data-st="${s.id}" ${sid === s.id ? 'open' : ''}><summary><span class="dot" style="background:${s.warna}"></span>${s.kode} ${esc(s.nama)}<span class="muted small" style="font-weight:400">· ${s.keys().length}</span></summary>
        <ul class="list">${s.keys().map((k) => `<li data-cari="${esc(s.label(k).toLowerCase())}"><a href="#/bank/${s.id}/${encodeURIComponent(k)}"><span class="chk">${(d[s.id] || []).includes(k) ? I('check') : ''}</span><span style="flex:1">${esc(s.label(k))}</span></a></li>`).join('')}</ul></details>`).join('')}</div>
      <p class="muted small" id="bankKosong" hidden>Tidak ada skenario yang cocok.</p>`;
    const inp = $('#bankCari');
    const apply = () => {
      const q = bankCari.trim().toLowerCase(); let total = 0;
      $$('#bankList details').forEach((det) => {
        let n = 0; $$('li', det).forEach((li) => { const ok = !q || li.dataset.cari.includes(q); li.hidden = !ok; if (ok) n++; });
        det.hidden = q && !n; if (q && n) det.open = true; total += n;
      });
      $('#bankKosong').hidden = total > 0;
    };
    inp.value = bankCari; inp.oninput = () => { bankCari = inp.value; apply(); }; if (bankCari) apply();
  }

  // ---------- sesi realtime ----------
  const PERAN = { kandidat: 'Kandidat', penguji: 'Penguji', pasien: 'Pasien', koor: 'Koordinator' };
  const linkSesi = (code) => location.origin + location.pathname + '#/sesi/' + code;
  function pageSesi(kodeUrl) {
    const nama = store.get('osce-nama', ''), kode = kodeUrl || store.get('osce-kode', '');
    const tes = Sync.mode() === 'tes';
    app.innerHTML = bar('Simulasi OSCE realtime', 'Gabung sesi lalu pilih peran', '#/') + `
      <div class="split">
        <aside class="side stack">
          ${tes ? '<div class="card amber note"><p class="warnline"><span><b>Mode tes.</b> Supabase belum diisi di config.js, jadi sinkron hanya antar tab di perangkat ini.</span></p></div>' : ''}
          <div class="card">
            <label class="f">Nama kamu<input id="nm" value="${esc(nama)}" placeholder="mis. Noni" autocomplete="name"></label>
            <label class="f">Kode sesi<div class="row"><input id="kd" class="grow" value="${esc(kode)}" placeholder="mis. KTRG" maxlength="8" style="text-transform:uppercase;letter-spacing:.12em;font-weight:600" autocomplete="off"><button class="btn" id="baru">Buat baru</button></div></label>
            <p class="muted small" style="margin:0">Semua perangkat dalam satu kelompok memakai kode yang sama. Koordinator bisa membagikan QR/link.</p></div>
        </aside>
        <section class="stack">
          <button class="card action" data-go="koor" style="text-align:left;width:100%;cursor:pointer;font:inherit;color:inherit"><span class="ic">${I('layers')}</span><div><b>Koordinator</b><span>Bel, timer semua stase, rotasi kandidat, rekap nilai, QR undangan.</span></div></button>
          <div class="card"><div class="lbl">Peran per stase</div><div class="role">${STASE.map((s) => `
            <div class="role-st"><div class="nm"><span class="dot" style="background:${s.warna}"></span>${s.kode} ${esc(s.nama)}</div>
              <div class="seg">${['penguji', 'pasien', 'kandidat'].map((p) => `<button data-go="${p}" data-s="${s.id}">${PERAN[p]}</button>`).join('')}</div></div>`).join('')}</div>
            <p class="muted small" style="margin-bottom:0">Penguji: checklist dan skenario lengkap. Pasien: identitas, emosi, naskah. Kandidat: soal dan timer besar.</p></div>
        </section>
      </div>`;
    $('#baru').onclick = () => { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; $('#kd').value = Array.from({ length: 4 }, () => a[Math.floor(Math.random() * a.length)]).join(''); };
    $$('[data-go]').forEach((el) => (el.onclick = () => {
      const k = $('#kd').value.trim().toUpperCase().replace(/[^A-Z0-9]/g, ''), n = $('#nm').value.trim();
      if (!n) { toast('Isi nama dulu'); return $('#nm').focus(); }
      if (!k) { toast('Isi kode sesi atau tekan Buat baru'); return $('#kd').focus(); }
      store.set('osce-nama', n); store.set('osce-kode', k);
      location.hash = `#/s/${k}/${el.dataset.go}${el.dataset.s ? '/' + el.dataset.s : ''}`;
    }));
  }

  // state sesi
  const cfgSesi = () => Object.assign({ dur: CFG.DURASI_MENIT || 10, peserta: [], ronde: 0 }, Sync.get('cfg', {}) || {});
  function kandidatOf(sid) {
    const c = cfgSesi(), ov = Sync.get('kd:' + sid);
    if (ov && ov.r === c.ronde && ov.nama) return ov.nama;
    const p = c.peserta.filter(Boolean); if (!p.length) return '';
    const i = STASE.findIndex((s) => s.id === sid);
    return p[(((i - c.ronde) % p.length) + p.length) % p.length];
  }
  function soalSesi(sid) { const st = Sync.get('st:' + sid); return st && stase(sid).keys().includes(st.key) ? buildSoal(sid, st.key, st.seed) : null; }
  function acakSesi(sid) {
    const used = Sync.get('used:' + sid, []) || [];
    const r = acakKey(sid, false, used);
    const u = r.putaranBaru ? [r.key] : [...used, r.key];
    Sync.setMany({ ['st:' + sid]: { key: r.key, seed: newSeed() }, ['used:' + sid]: u, ['sc:' + sid]: null });
  }
  function statusPill() {
    const st = Sync.status(), cls = st === 'online' ? 'on' : /gagal|putus|mati/.test(st) ? 'off' : 'wait';
    const teks = st === 'online' ? 'Online' : /^tes/.test(st) ? 'Mode tes' : st.charAt(0).toUpperCase() + st.slice(1);
    const n = Sync.peers().length + 1;
    return `<span class="pill" id="stat" title="${n} perangkat tersambung"><span class="dot ${cls}"></span>${esc(teks)}<span class="muted">${I('users')}${n}</span></span>`;
  }
  function barSesi(code, peran, sid, kananExtra) {
    const s = sid && stase(sid);
    return bar(s ? `${s.kode} ${esc(s.nama)} · ${PERAN[peran]}` : 'Koordinator', `Sesi <b>${esc(code)}</b>`, '#/sesi/' + code, (kananExtra || '') + statusPill());
  }

  let unsub = null, pendingDraw = null;
  const mengetik = () => { const a = document.activeElement; return !!a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && a.type !== 'checkbox')); };
  // gambar ulang yang tertunda baru dijalankan setelah keluar dari semua kolom isian
  const flush = () => { if (pendingDraw && !mengetik()) { const f = pendingDraw; pendingDraw = null; f(); } else if (pendingDraw) { const st = $('#stat'); if (st) st.outerHTML = statusPill(); } };
  document.addEventListener('focusout', () => setTimeout(flush, 0));
  function pageSesiRole(code, peran, sid) {
    const who = `${store.get('osce-nama', '?')} (${PERAN[peran]}${sid ? ' ' + stase(sid).kode : ''})`;
    if (Sync.code() !== code) Sync.join(code, who); else Sync.setWho(who);
    keepAwake();
    const draw = () => {
      const a = document.activeElement, fokus = a && a.id, y = window.scrollY;
      if (peran === 'koor') viewKoor(code);
      else if (peran === 'kandidat') viewKandidat(code, sid);
      else if (peran === 'pasien') viewPasien(code, sid);
      else viewPenguji(code, sid);
      if (fokus && document.getElementById(fokus)) { const el = document.getElementById(fokus); el.focus({ preventScroll: true }); if (el.setSelectionRange && typeof el.value === 'string' && el.type !== 'number') try { el.setSelectionRange(el.value.length, el.value.length); } catch (e) {} }
      window.scrollTo(0, y);
      tick();
    };
    if (unsub) unsub();
    // digambar ulang setelah event selesai; ditunda selama kursor ada di kolom isian
    unsub = Sync.on(() => { pendingDraw = draw; setTimeout(flush, 0); });
    draw();
  }

  function viewKandidat(code, sid) {
    const sc = soalSesi(sid), kd = kandidatOf(sid), s = stase(sid);
    app.innerHTML = barSesi(code, 'kandidat', sid) + `<div class="kandidat-wrap">
      ${timerCard(sid, { size: 'xl' })}
      <div class="card accent" style="--c:${s.warna}">${kd ? `<div class="lbl">Kandidat</div><div class="big" style="margin-bottom:14px">${esc(kd)}</div>` : ''}
        <div class="lbl">Soal</div>${sc ? `<p class="soal-teks xl">${esc(sc.soal)}</p>` : '<p class="muted">Menunggu penguji atau koordinator mengacak soal.</p>'}</div></div>`;
    keyHandler = null;
  }
  function viewPasien(code, sid) {
    const sc = soalSesi(sid);
    const timerPill = `<span class="pill"><span class="timer inline" data-timer="${sid}" data-bunyi="1">--:--</span></span>`;
    let isi;
    if (!sc) isi = '<div class="card"><p class="muted">Menunggu soal diacak.</p></div>';
    else if (!sc.sp) isi = `<div class="grid g2">${blokIdentitas(sc)}<div class="card info"><div class="lbl">Peranmu</div><p>Kamu jadi <b>probandus</b>. Ikuti instruksi kandidat. Pakai identitas ini bila ditanya nama, usia, pekerjaan, atau alamat.</p>${sc.dataPenguji ? '<p class="muted small">Angka hasil ukur dipegang penguji.</p>' : ''}</div></div>`;
    else isi = `<div class="split"><aside class="side stack">${blokIdentitas(sc)}${blokEmosi(sc)}</aside><section>${blokSP(sc)}</section></div>`;
    app.innerHTML = barSesi(code, 'pasien', sid, timerPill) + isi;
    pasangQa();
    keyHandler = null;
  }

  const curIdx = {};
  function nextUnscored(items, skor, from) {
    const n = items.length;
    for (let k = 1; k <= n; k++) { const i = (from + k) % n; const it = items[i]; if (!it.g && !it.na && skor[i] == null) return i; }
    return -1;
  }
  function viewPenguji(code, sid) {
    const sc = soalSesi(sid), s = stase(sid), c = cfgSesi();
    const scState = Sync.get('sc:' + sid) || {};
    const cocok = sc && scState.seed === sc.seed;
    const skor = cocok ? scState.s || {} : {};
    const prof = cocok ? scState.prof : null;
    const kd = kandidatOf(sid);
    const tab = store.get('osce-tab-' + sid, 'cl');
    const tersimpan = sc ? Sync.keys('res:').map((k) => Sync.get(k)).filter((r) => r && r.sid === sid && r.ronde === c.ronde && r.seed === sc.seed) : [];
    let cur = null;
    if (sc) {
      if (curIdx[sid] && curIdx[sid].seed === sc.seed) cur = curIdx[sid].i; else cur = nextUnscored(sc.items, skor, -1);
      curIdx[sid] = { seed: sc.seed, i: cur };
    }
    const pr = sc ? dinilai(sc.items, skor) : { n: 0, x: 0 };
    const kontrolSoal = `<div class="card"><label class="f">Kandidat · ronde ${c.ronde + 1}<input id="kdIn" value="${esc(kd)}" placeholder="nama kandidat" autocomplete="off"></label>
        <div class="row"><button class="btn" id="acak">${I('shuffle')}Acak soal</button>
        <select id="pilihSoal" class="grow" style="width:auto"><option value="">Pilih soal tertentu</option>${s.keys().map((k) => `<option value="${esc(k)}" ${sc && sc.key === k ? 'selected' : ''}>${esc(s.label(k))}</option>`).join('')}</select></div></div>`;
    if (!sc) {
      app.innerHTML = barSesi(code, 'penguji', sid) + `<div class="split"><aside class="side stack">${timerCard(sid, { size: 'mid', kontrol: true })}${kontrolSoal}</aside>
        <section><div class="card"><p class="muted">Belum ada soal. Tekan <b>Acak soal</b> atau pilih soal tertentu.</p></div></section></div>`;
    } else {
      app.innerHTML = barSesi(code, 'penguji', sid) + `
      <div class="split">
        <aside class="side stack">
          ${timerCard(sid, { size: 'mid', kontrol: true })}
          ${kontrolSoal}
          <div class="card accent" style="--c:${s.warna}"><div class="lbl">Soal kandidat · ${esc(sc.judul)}</div><p class="soal-teks">${esc(sc.soal)}</p></div>
          <div class="tabs"><button class="${tab === 'cl' ? 'on' : ''}" data-tab="cl">Checklist</button><button class="${tab === 'sk' ? 'on' : ''}" data-tab="sk">Skenario lengkap</button></div>
          <div class="tabpane stack" data-pane="sk" ${tab === 'sk' ? '' : 'style="display:none"'}>${naskahLengkap(sc)}</div>
        </aside>
        <section class="tabpane" data-pane="cl" ${tab === 'cl' ? '' : 'style="display:none"'}>
          <div class="row" style="justify-content:space-between;margin-bottom:8px"><span class="muted small">0 = tidak dilakukan · 1 = kurang sempurna · 2 = sempurna</span><span class="muted small hide-m">Keyboard: <span class="kbd">0</span> <span class="kbd">1</span> <span class="kbd">2</span> nilai item aktif, <span class="kbd">&uarr;</span><span class="kbd">&darr;</span> pindah</span></div>
          ${blokChecklist(sc, skor, true, cur)}
          <div class="card" style="margin-top:14px"><div class="lbl">Profesionalisme (0-4)</div><div class="sc">${[0, 1, 2, 3, 4].map((n) => `<button class="${prof === n ? 'on s2' : ''}" data-prof="${n}">${n}</button>`).join('')}</div>
            <label class="f" style="margin:14px 0 0">Catatan / umpan balik<textarea id="catatan" rows="3" placeholder="Hal yang perlu diperbaiki">${esc(cocok ? scState.note || '' : '')}</textarea></label>
            ${tersimpan.length ? `<p class="small" style="color:var(--ok)">${I('check')} Tersimpan ${tersimpan.length}x untuk soal ini. Terakhir: ${esc(tersimpan[tersimpan.length - 1].kandidat || '-')}, nilai ${tersimpan[tersimpan.length - 1].nilai}.</p>` : ''}</div>
          <div class="dock"><div><div class="score">${nilai(sc.items, skor)}</div></div>
            <div class="meta">${pr.x}/${pr.n} item dinilai<div class="prog"><i style="width:${pr.n ? (pr.x / pr.n) * 100 : 0}%"></i></div></div>
            ${cur >= 0 ? `<button class="btn sm" id="keCur">${I('down')}<span class="hide-d">Berikut</span><span class="hide-m">Item berikut</span></button>` : ''}
            <button class="btn pri" id="simpan">${I('save')}Simpan</button></div>
        </section>
      </div>`;
    }
    pasangTimer(sid);
    pasangQa();
    $('#kdIn').onchange = (e) => Sync.set('kd:' + sid, { r: c.ronde, nama: e.target.value.trim() });
    $('#acak').onclick = async () => { if (!sc || !Object.keys(skor).length || await tanya('Acak soal baru? Nilai yang sedang diisi akan dikosongkan.', 'Acak')) { acakSesi(sid); toast('Soal baru diacak'); } };
    $('#pilihSoal').onchange = (e) => { if (e.target.value) Sync.setMany({ ['st:' + sid]: { key: e.target.value, seed: newSeed() }, ['sc:' + sid]: null }); };
    if (!sc) { keyHandler = null; return; }
    $$('[data-tab]').forEach((el) => (el.onclick = () => { store.set('osce-tab-' + sid, el.dataset.tab); viewPenguji(code, sid); tick(); }));
    const simpanSc = (patch) => { const now = Sync.get('sc:' + sid) || {}; const base = now.seed === sc.seed ? now : { seed: sc.seed, s: {} }; Sync.set('sc:' + sid, Object.assign({}, base, patch)); };
    const beriNilai = (i, n, scroll) => {
      const now = Sync.get('sc:' + sid) || {};
      const s2 = Object.assign({}, now.seed === sc.seed ? now.s || {} : {}, { [i]: n });
      curIdx[sid] = { seed: sc.seed, i: nextUnscored(sc.items, s2, i) };
      simpanSc({ s: s2 });
      if (scroll) { const el = $('.cl-i.cur'); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    };
    $$('.cl.edit .sc button[data-i]').forEach((el) => (el.onclick = (e) => { e.stopPropagation(); beriNilai(+el.dataset.i, +el.dataset.n, false); }));
    $$('.cl.edit .cl-i').forEach((el) => (el.onclick = () => { if (el.classList.contains('na')) return; curIdx[sid] = { seed: sc.seed, i: +el.dataset.row }; $$('.cl-i.cur').forEach((x) => x.classList.remove('cur')); el.classList.add('cur'); }));
    $$('[data-prof]').forEach((el) => (el.onclick = () => simpanSc({ prof: +el.dataset.prof })));
    const cat = $('#catatan'); cat.onchange = () => simpanSc({ note: cat.value });
    const keCur = $('#keCur'); if (keCur) keCur.onclick = () => { const el = $('.cl-i.cur'); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
    keyHandler = (e) => {
      const ci = curIdx[sid] && curIdx[sid].i;
      if (['0', '1', '2'].includes(e.key) && ci != null && ci >= 0) { e.preventDefault(); beriNilai(ci, +e.key, true); }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const idx = sc.items.map((it, i) => (!it.g && !it.na ? i : -1)).filter((i) => i >= 0);
        let p = idx.indexOf(ci); p = p < 0 ? 0 : Math.max(0, Math.min(idx.length - 1, p + (e.key === 'ArrowDown' ? 1 : -1)));
        curIdx[sid] = { seed: sc.seed, i: idx[p] };
        $$('.cl-i.cur').forEach((x) => x.classList.remove('cur'));
        const el = $(`.cl-i[data-row="${idx[p]}"]`); if (el) { el.classList.add('cur'); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      }
    };
    $('#simpan').onclick = async () => {
      const belum = pr.n - pr.x;
      if (belum && !(await tanya(`${belum} item belum dinilai dan dihitung 0. Tetap simpan?`, 'Simpan'))) return;
      const id = Date.now() + '-' + Math.random().toString(36).slice(2, 6), nl = nilai(sc.items, skor), kand = $('#kdIn').value.trim();
      Sync.set('res:' + id, { id, t: Date.now(), ronde: c.ronde, sid, kandidat: kand, soal: sc.judul, key: sc.key, seed: sc.seed, nilai: nl, prof: prof == null ? '' : prof, note: cat.value || '', penguji: store.get('osce-nama', ''), skor });
      toast(`Nilai ${nl} tersimpan${kand ? ' untuk ' + kand : ''}`);
    };
  }

  function viewKoor(code) {
    const c = cfgSesi();
    const hasil = Sync.keys('res:').map((k) => Sync.get(k)).filter(Boolean).sort((a, b) => a.t - b.t);
    const peserta = [...new Set([...c.peserta.filter(Boolean), ...hasil.map((r) => r.kandidat).filter(Boolean)])];
    const sel = (p, sid) => { const r = hasil.filter((x) => x.kandidat === p && x.sid === sid); return r.length ? r[r.length - 1].nilai : ''; };
    const online = Sync.peers();
    let qr = '';
    try { if (window.qrcode) { const q = qrcode(0, 'M'); q.addData(linkSesi(code)); q.make(); qr = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } } catch (e) {}
    app.innerHTML = barSesi(code, 'koor') + `
      <div class="split">
        <aside class="side stack">
          <div class="card"><div class="lbl">Undang perangkat</div>
            <div class="row" style="align-items:flex-start;gap:14px">${qr ? `<div class="qr">${qr}</div>` : ''}
              <div style="flex:1;min-width:150px"><div class="muted small">Kode sesi</div><div class="big" style="letter-spacing:.14em">${esc(code)}</div>
                <p class="muted small">Scan QR atau buka link, isi nama, lalu pilih peran.</p>
                <div class="row"><button class="btn sm" id="salin">${I('link')}Salin link</button>${navigator.share ? `<button class="btn sm ghost" id="bagikan">Bagikan</button>` : ''}</div></div></div></div>
          <div class="card"><div class="lbl">Pengaturan</div>
            <label class="f">Durasi per stase (menit)<input id="dur" type="number" inputmode="numeric" min="1" max="60" value="${esc(c.dur)}"></label>
            <label class="f" style="margin-bottom:4px">Peserta, urut (1 nama per baris, dipakai untuk rotasi)<textarea id="peserta" rows="6" placeholder="Nama 1&#10;Nama 2&#10;...">${esc(c.peserta.join('\n'))}</textarea></label>
            <p class="muted small" style="margin:0">Tiap ronde kandidat pindah ke stase berikutnya (101, 102, ... 106, lalu kembali ke 101).</p></div>
          <div class="card"><div class="lbl">Perangkat online (${online.length + 1})</div><ul class="list small"><li style="padding:6px 0">Perangkat ini</li>${online.map((w) => `<li style="padding:6px 0">${esc(w)}</li>`).join('')}</ul></div>
        </aside>
        <section class="stack">
          <div class="card"><div class="row" style="justify-content:space-between;margin-bottom:10px"><div class="lbl" style="margin:0">Ronde ${c.ronde + 1}</div><span class="muted small">Ronde berikutnya = rotasi kandidat, acak soal baru, reset timer</span></div>
            <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">
              <button class="btn pri" id="mulaiSemua">${I('play')}Mulai semua</button><button class="btn" id="jedaSemua">${I('pause')}Jeda semua</button>
              <button class="btn" id="resetSemua">${I('reset')}Reset timer</button><button class="btn" id="acakSemua">${I('shuffle')}Acak semua soal</button>
              <button class="btn pri" id="ronde">${I('next')}Ronde berikutnya</button><button class="btn" id="bel">${I('bell')}Bunyikan bel</button></div></div>
          <div class="grid g3">${STASE.map((s) => { const sc = soalSesi(s.id); return `<div class="card accent st-card" style="--c:${s.warna}">
            <div class="top">${tag(s)}<span class="timer inline" data-timer="${s.id}" data-bunyi="1">--:--</span></div>
            <div class="tbar" style="margin-top:0"><i data-tbar="${s.id}"></i></div>
            <div class="q">${sc ? esc(s.label(sc.key)) : '<span class="muted">Belum diacak</span>'}</div>
            <div class="muted small" style="margin:6px 0 10px">Kandidat: <b style="color:var(--fg)">${esc(kandidatOf(s.id) || '-')}</b></div>
            <div class="row"><button class="btn sm" data-st="${s.id}" data-a="mulai" aria-label="Mulai">${I('play')}</button><button class="btn sm" data-st="${s.id}" data-a="jeda" aria-label="Jeda">${I('pause')}</button><button class="btn sm" data-st="${s.id}" data-a="reset" aria-label="Reset">${I('reset')}</button><button class="btn sm ghost" data-st="${s.id}" data-a="acak">${I('shuffle')}Acak</button></div></div>`; }).join('')}</div>
          <div class="card"><div class="row" style="justify-content:space-between;margin-bottom:8px"><div class="lbl" style="margin:0">Rekap nilai (${hasil.length} tersimpan)</div><button class="btn sm" id="csv" ${hasil.length ? '' : 'disabled'}>${I('down')}Unduh CSV</button></div>
            ${peserta.length ? `<div class="scroll"><table class="tbl"><tr><th>Peserta</th>${STASE.map((s) => `<th style="text-align:center">${s.kode}</th>`).join('')}<th style="text-align:center">Rata-rata</th></tr>
              ${peserta.map((p) => { const v = STASE.map((s) => sel(p, s.id)); const ada = v.filter((x) => x !== ''); return `<tr><td>${esc(p)}</td>${v.map((x) => `<td class="n ${x === '' ? '' : x >= 75 ? 'lulus' : 'kurang'}">${x}</td>`).join('')}<td class="n"><b>${ada.length ? Math.round(ada.reduce((a, b) => a + b, 0) / ada.length) : ''}</b></td></tr>`; }).join('')}</table></div>` : '<p class="muted small">Belum ada nilai. Isi daftar peserta untuk rotasi otomatis.</p>'}</div>
        </section>
      </div>`;
    const simpanCfg = () => Sync.set('cfg', Object.assign({}, cfgSesi(), { dur: Math.max(1, Math.min(60, +$('#dur').value || 10)), peserta: $('#peserta').value.split('\n').map((x) => x.trim()).filter(Boolean) }));
    $('#dur').onchange = simpanCfg; $('#peserta').onchange = simpanCfg;
    $('#salin').onclick = async () => {
      const url = linkSesi(code);
      try { await navigator.clipboard.writeText(url); toast('Link disalin'); }
      catch (e) { const t = document.createElement('textarea'); t.value = url; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); toast('Link disalin'); } catch (e2) { toast(url); } t.remove(); }
    };
    const bg = $('#bagikan'); if (bg) bg.onclick = () => navigator.share({ title: 'Sesi OSCE ' + code, url: linkSesi(code) }).catch(() => {});
    $('#acakSemua').onclick = () => { STASE.forEach((s) => acakSesi(s.id)); toast('Soal semua stase diacak'); };
    const semua = (aksi) => { const obj = {}, now = Date.now(), d = durMs(); STASE.forEach((s) => { const tm = Sync.get('tm:' + s.id) || { st: 'idle', dur: d }; if (aksi === 'mulai' && tm.st !== 'run') obj['tm:' + s.id] = { st: 'run', end: now + (tm.st === 'pause' ? tm.rem : tm.dur), dur: tm.dur }; if (aksi === 'jeda' && tm.st === 'run') obj['tm:' + s.id] = { st: 'pause', rem: remaining(tm), dur: tm.dur }; if (aksi === 'reset') obj['tm:' + s.id] = { st: 'idle', dur: d }; }); if (Object.keys(obj).length) Sync.setMany(obj); };
    $('#mulaiSemua').onclick = () => { semua('mulai'); beep(1); };
    $('#jedaSemua').onclick = () => semua('jeda');
    $('#resetSemua').onclick = () => semua('reset');
    $('#bel').onclick = () => beep(3, 990);
    $('#ronde').onclick = async () => { if (!(await tanya('Lanjut ke ronde berikutnya? Kandidat dirotasi, soal diacak ulang, dan timer direset.', 'Lanjut'))) return; Sync.set('cfg', Object.assign({}, c, { ronde: c.ronde + 1 })); STASE.forEach((s) => acakSesi(s.id)); semua('reset'); toast('Ronde ' + (c.ronde + 2) + ' siap'); };
    $$('[data-st]').forEach((el) => (el.onclick = () => { const sid = el.dataset.st, a = el.dataset.a; if (a === 'acak') { acakSesi(sid); toast(stase(sid).kode + ' diacak'); } else timerAksi(sid, a); }));
    $('#csv').onclick = () => {
      const rows = [['waktu', 'ronde', 'stase', 'kandidat', 'soal', 'nilai', 'profesionalisme', 'penguji', 'catatan']].concat(hasil.map((r) => [new Date(r.t).toLocaleString('id-ID'), r.ronde + 1, stase(r.sid).kode + ' ' + stase(r.sid).nama, r.kandidat, r.soal, r.nilai, r.prof, r.penguji, r.note]));
      const csv = rows.map((r) => r.map((x) => '"' + String(x == null ? '' : x).replace(/"/g, '""') + '"').join(',')).join('\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' })); a.download = `rekap-osce-${code}.csv`; a.click();
    };
    keyHandler = null;
  }

  // ---------- router ----------
  function route() {
    const h = decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/').filter(Boolean);
    if (unsub && h[0] !== 's') { unsub(); unsub = null; }
    pendingDraw = null; keyHandler = null; qaQuery = '';
    window.scrollTo(0, 0);
    if (!h.length) return pageHome();
    if (h[0] === 'acak') return pageAcak();
    if (h[0] === 'bank') return pageBank(h[1], h[2]);
    if (h[0] === 'sesi') return pageSesi((h[1] || '').toUpperCase().replace(/[^A-Z0-9]/g, ''));
    if (h[0] === 's' && h[1] && h[2] && PERAN[h[2]]) {
      if (!store.get('osce-nama', '')) return pageSesi(h[1]);
      if (h[2] !== 'koor' && !stase(h[3])) return pageSesi(h[1]);
      return pageSesiRole(h[1], h[2], h[3]);
    }
    pageHome();
  }
  window.addEventListener('hashchange', () => { route(); tick(); });
  route(); tick();

  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
