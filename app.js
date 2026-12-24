// Simulator OSCE Skills Lab: room realtime untuk koordinator dan penguji per stase.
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
    down: '<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 21h14"/>',
    save: '<path d="M20 6L9 17l-5-5"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    layers: '<path d="M12 2l10 5-10 5L2 7z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>',
    clip: '<path d="M9 4h6a1 1 0 0 1 1 1v1H8V5a1 1 0 0 1 1-1z"/><path d="M16 5h2a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2"/><path d="M9 13l2 2 4-4"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    arrow: '<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    flag: '<path d="M4 22V4"/><path d="M4 4h12l-2 4 2 4H4"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    auto: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
    play: '<path d="M7 4l13 8-13 8z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>',
    vol: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/>',
    mute: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    x: '<path d="M18 6L6 18"/><path d="M6 6l12 12"/>',
    buku: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    perisai: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
    ukur: '<path d="M16 2l6 6L8 22l-6-6z"/><path d="M13 5l2 2M10 8l3 3M7 11l2 2M4.5 13.5l3 3"/>',
  };
  const I = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICON[n] || ''}</svg>`;

  // ---------- util ----------
  const stase = (id) => STASE.find((s) => s.id === id);
  const store = {
    get: (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  const tag = (s) => `<span class="tag"><i style="background:${s.warna}"></i>${s.kode} ${esc(s.nama)}</span>`;
  const jam = (t) => new Date(t).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

  // ---------- kerangka ----------
  // ---------- tema: otomatis / terang / gelap (disimpan per perangkat) ----------
  const TEMA = { auto: ['Otomatis', 'auto'], light: ['Terang', 'sun'], dark: ['Gelap', 'moon'] };
  const temaNow = () => { const t = store.get('osce-tema', 'auto'); return TEMA[t] ? t : 'auto'; };
  function applyTema() {
    const t = temaNow();
    if (t === 'auto') document.documentElement.removeAttribute('data-tema'); else document.documentElement.setAttribute('data-tema', t);
    const dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
    $$('meta[name=theme-color]').forEach((m) => m.setAttribute('content', dark ? '#0b0d12' : '#f5f6f8'));
    $$('[data-tema-btn]').forEach((b) => { b.innerHTML = I(TEMA[t][1]); b.title = 'Tema: ' + TEMA[t][0]; });
    $$('[data-tema-set]').forEach((b) => b.classList.toggle('on', b.dataset.temaSet === t));
  }
  function setTema(t) { store.set('osce-tema', t); applyTema(); toast('Tema: ' + TEMA[t][0]); }
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-tema-btn]')) { const urut = ['auto', 'light', 'dark']; setTema(urut[(urut.indexOf(temaNow()) + 1) % 3]); }
    const b = e.target.closest('[data-tema-set]'); if (b) setTema(b.dataset.temaSet);
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTema);
  const temaBtn = () => `<button class="ib" data-tema-btn aria-label="Ganti tema" title="Tema: ${TEMA[temaNow()][0]}">${I(TEMA[temaNow()][1])}</button>`;
  function bar(judul, sub, back, kanan) {
    return `<header class="bar">${back ? `<a class="back" href="${back}" aria-label="Kembali">${I('back')}</a>` : ''}
      <div class="ttl"><b>${judul}</b>${sub ? `<small>${sub}</small>` : ''}</div>${kanan ? `<div class="kanan">${kanan}</div>` : ''}${temaBtn()}</header>`;
  }
  let toastT;
  function toast(msg) {
    let el = $('#toast');
    if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2200);
  }
  // dialog di dalam halaman (confirm bawaan jelek di HP dan diblokir di beberapa tempat)
  function modal(html, cls, onTutup) {
    const w = document.createElement('div'); w.className = 'modal ' + (cls || '');
    w.innerHTML = `<div class="card" role="dialog" aria-modal="true">${html}</div>`;
    let tertutup = false;
    const tutup = () => { if (tertutup) return; tertutup = true; w.remove(); document.removeEventListener('keydown', kb, true); if (onTutup) onTutup(); setTimeout(flush, 0); };
    const kb = (e) => { if (e.key === 'Escape') { e.stopPropagation(); tutup(); } };
    w.addEventListener('click', (e) => { if (e.target === w || e.target.closest('[data-tutup]')) tutup(); });
    document.addEventListener('keydown', kb, true);
    document.body.appendChild(w);
    return { el: w, tutup };
  }
  function tanya(pesan, oke) {
    return new Promise((res) => {
      let v = false;
      const m = modal(`<p>${esc(pesan)}</p><div class="row end"><button class="btn ghost" data-tutup>Batal</button><button class="btn pri" data-ok>${esc(oke || 'Lanjut')}</button></div>`, '', () => res(v));
      $('[data-ok]', m.el).onclick = () => { v = true; m.tutup(); };
      $('[data-ok]', m.el).focus();
    });
  }
  async function salin(teks, pesan) {
    try { await navigator.clipboard.writeText(teks); toast(pesan || 'Disalin'); return; } catch (e) {}
    const t = document.createElement('textarea'); t.value = teks; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); toast(pesan || 'Disalin'); } catch (e2) { toast('Gagal menyalin'); }
    t.remove();
  }
  let wakeLock = null;
  async function keepAwake() { try { if ('wakeLock' in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => (wakeLock = null)); } } catch (e) {} }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Sync.code()) keepAwake(); });

  // ---------- state room ----------
  const PERAN = { penguji: 'Penguji', koor: 'Koordinator' };
  const linkRoom = (code) => location.origin + location.pathname + '#/room/' + code;
  const sgd = () => { const c = Sync.get('cfg') || {}; return (c.sgd && c.sgd.length ? c.sgd : CFG.SGD || []).filter(Boolean); };
  const fbKey = (sid, nama) => 'fb:' + sid + ':' + nama;
  const fbOf = (sid, nama) => Sync.get(fbKey(sid, nama)) || null;
  // link materi Drive per stase (diatur di config.js)
  function linkDrive(sid) {
    const l = ((CFG.DRIVE || {})[sid] || []).filter((x) => x && /^https:\/\//.test(x.url));
    if (!l.length) return '';
    return `<div class="card"><div class="lbl">Materi stase (Drive)</div><div class="row">${l.map((x) => `<a class="btn sm" href="${esc(x.url)}" target="_blank" rel="noopener">${I('link')}${esc(x.judul)}</a>`).join('')}</div></div>`;
  }
  const statusPill = () => statPill() + auPill() + suaraBtn();
  function statPill() {
    const st = Sync.status(), cls = st === 'online' ? 'on' : /gagal|putus|mati/.test(st) ? 'off' : 'wait';
    const teks = st === 'online' ? 'Online' : /^tes/.test(st) ? 'Mode tes' : st.charAt(0).toUpperCase() + st.slice(1);
    const n = Sync.peers().length + 1;
    return `<span class="pill" id="stat" title="${esc(teks)} · ${n} perangkat tersambung"><span class="dot ${cls}"></span><span class="st-teks">${esc(teks)}</span><span class="muted">${I('users')}${n}</span></span>`;
  }

  // ---------- audio OSCE: diputar koordinator, waktu dibagikan ke semua penguji ----------
  // Titik bunyi diukur dari audio/osce.m4a (diedit dari OSCE.mp3, 88 menit). Urutan tiap putaran:
  // MASUK = suara "silakan masuk, silakan membaca soal" -> 5 dtk -> MULAI = putaran 7 menit dimulai -> BEL.
  // Setelah bel: PINDAH = suara pindah stase -> 10 dtk -> MASUK putaran berikutnya. Bel ke-12 (87:56) = selesai.
  // Format m4a (AAC) dipakai karena lompat posisi di MP3 VBR meleset beberapa detik di browser.
  const AU_SRC = 'audio/osce.m4a?v=2', AU_DUR = 5280;
  const MASUK = [13.84, 453.63, 893.37, 1333.11, 1772.85, 2212.59, 2652.33, 3092.07, 3531.81, 3971.55, 4411.29, 4851.03];
  const MULAI = MASUK.map((m) => m + 5);
  const BEL = MULAI.map((m) => m + 420);
  const PINDAH = [443.63, 883.37, 1323.11, 1762.85, 2202.59, 2642.33, 3082.07, 3521.81, 3961.55, 4401.29, 4841.03];
  const PERINGATAN = [372.73, 812.47, 1250.21, 1689.95, 2129.69, 2569.43, 3009.17, 3448.91, 3888.65, 4328.39, 4768.13, 5207.87];
  const auState = () => Sync.get('au') || { st: 'idle' };
  // ---------- jam bersama ----------
  // au.start memakai jam perangkat "host" (yang terakhir menekan Mulai). Perangkat lain mengukur selisih jamnya
  // dengan host lewat pesan bolak-balik (seperti NTP) supaya timer dan suara tetap sama walau jam HP berbeda.
  let jamOff = 0, sampel = [], hostKini = null;
  const jamNow = () => Date.now() + jamOff;
  const sayaHost = (a) => (a || auState()).host === Sync.id();
  Sync.onPesan((x, d, dari) => {
    if (x === 'jam?') Sync.kirim('jam', { t0: d.t0, ts: Date.now() }, dari);
    if (x === 'jam' && dari === auState().host) {
      const t1 = Date.now(), rtt = t1 - d.t0; if (rtt < 0 || rtt > 5000) return;
      sampel.push({ rtt, off: d.ts - (d.t0 + t1) / 2 }); sampel = sampel.slice(-12);
      jamOff = sampel.reduce((m, x) => (x.rtt < m.rtt ? x : m)).off;
    }
  });
  function tanyaJam() {
    const a = auState();
    if (!a.host || sayaHost(a)) { jamOff = 0; sampel = []; hostKini = a.host || null; return; }
    if (a.host !== hostKini) { hostKini = a.host; sampel = []; for (let i = 0; i < 5; i++) setTimeout(() => Sync.kirim('jam?', { t0: Date.now() }, a.host), i * 400); return; }
    Sync.kirim('jam?', { t0: Date.now() }, a.host);
  }
  setInterval(() => { if (Sync.code()) tanyaJam(); }, 5000);

  function auPos(a) { a = a || auState(); if (a.st === 'run') return (jamNow() - a.start) / 1000; if (a.st === 'pause') return a.pos || 0; if (a.st === 'done') return AU_DUR; return 0; }
  // fase: buka (pembukaan), masuk (5 dtk baca soal), uji (putaran 7 menit), bel (bel berbunyi), pindah (10 dtk), selesai
  function auInfo(a) {
    a = a || auState(); const t = auPos(a), mulai = a.st !== 'idle';
    if (a.st === 'done' || t >= BEL[11]) return { fase: 'selesai', t, putaran: 12, mulai };
    if (t < MASUK[0]) return { fase: 'buka', t, putaran: 1, sisa: MASUK[0] - t, mulai };
    const k = BEL.findIndex((b) => t < b);
    if (t >= MASUK[k] && t < MULAI[k]) return { fase: 'masuk', t, putaran: k + 1, sisa: MULAI[k] - t, mulai };
    if (t >= MULAI[k]) return { fase: 'uji', t, putaran: k + 1, sisa: BEL[k] - t, mepet: t >= PERINGATAN[k], mulai };
    if (t < PINDAH[k - 1]) return { fase: 'bel', t, putaran: k + 1, sisa: PINDAH[k - 1] - t, mulai };
    return { fase: 'pindah', t, putaran: k + 1, sisa: MASUK[k] - t, mulai };
  }
  const mmss = (s) => { s = Math.max(0, Math.ceil(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  function auPill() {
    const a = auState(); if (a.st === 'idle') return '';
    return `<span class="pill au-pill" data-au="pill" title="Waktu sampai bel berikutnya">${I('bell')}<span data-au-teks></span></span>`;
  }
  function tickAu() {
    const a = auState(), inf = auInfo(a);
    const selesai = inf.fase === 'selesai', jeda = a.st === 'pause' ? ' (jeda)' : '';
    const P = inf.putaran;
    const pill = selesai ? 'Selesai'
      : inf.fase === 'buka' ? `Pembukaan · ${mmss(inf.sisa)}`
      : inf.fase === 'masuk' ? `Baca soal P${P} · ${mmss(inf.sisa)}`
      : inf.fase === 'bel' ? `Bel · ${mmss(inf.sisa)}`
      : inf.fase === 'pindah' ? `Pindah ke P${P} · ${mmss(inf.sisa)}`
      : `P${P} · ${mmss(inf.sisa)}`;
    const sub = selesai ? 'Semua putaran selesai'
      : !inf.mulai ? 'Belum dimulai · pembukaan, lalu 12 putaran'
      : inf.fase === 'buka' ? `Pembukaan · lalu silakan masuk${jeda}`
      : inf.fase === 'masuk' ? `Silakan masuk, baca soal · putaran ${P} mulai sebentar lagi${jeda}`
      : inf.fase === 'bel' ? `Bel · putaran ${P - 1} selesai, tunggu aba-aba pindah${jeda}`
      : inf.fase === 'pindah' ? `Pindah stase · lalu masuk putaran ${P}${jeda}`
      : `Putaran ${P} dari 12 · ${a.st === 'pause' ? 'dijeda' : inf.mepet ? 'sebentar lagi bel' : 'sisa waktu sampai bel'}`;
    $$('[data-au]').forEach((el) => {
      if (el.dataset.au === 'pill') { const t = $('[data-au-teks]', el); if (t) t.textContent = pill + jeda; }
      if (el.dataset.au === 'big') el.textContent = selesai ? 'Selesai' : !inf.mulai ? mmss(420) : mmss(inf.sisa);
      if (el.dataset.au === 'sub') el.textContent = sub;
      el.classList.toggle('mepet', inf.fase === 'uji' && inf.mulai && !!inf.mepet);
      el.classList.toggle('pindah', inf.fase !== 'uji' && !selesai);
      el.classList.toggle('selesai', selesai);
    });
    $$('.slots i').forEach((el, i) => { el.className = selesai || i < inf.putaran - 1 ? 'lewat' : i === inf.putaran - 1 && inf.mulai && inf.fase === 'uji' ? 'kini' : ''; });
    ikutiAu();
    $$('[data-sinkron-info]').forEach((el) => (el.textContent = infoSinkron()));
  }
  setInterval(tickAu, 250);
  // ---------- suara: tiap perangkat yang menyalakan suara memutar audionya sendiri, mengikuti au ----------
  let player = null, suaraOn = false, nyetel = false;
  function getPlayer() {
    if (player) return player;
    player = new Audio(AU_SRC); player.preload = 'auto';
    player.addEventListener('ended', () => { if (sayaHost()) Sync.set('au', { st: 'done', host: auState().host }); });
    player.setAttribute('playsinline', '');
    return player;
  }
  // geser manual per perangkat (detik, + = suara dimajukan), disimpan di HP ini
  let geser = 0; try { geser = +(localStorage.getItem('osce-geser') || 0) || 0; } catch (e) {}
  const latensi = 0;
  // iPhone/iPad: AudioContext tidak dipakai lagi. Membuat AudioContext di iOS bisa memindah sesi audio ke mode
  // "ambient" sehingga suara ikut mati saat tombol senyap HP aktif.
  let perluKetuk = false; // true bila HP menolak memutar audio tanpa ketukan (kebijakan iOS/Safari)
  function sesiPlayback() { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} }
  function putar(p) {
    const pr = p.play();
    if (pr && pr.then) pr.then(() => { if (perluKetuk) { perluKetuk = false; segarkanSuara(); } }).catch((e) => {
      if (e && e.name === 'AbortError') return;
      if (!perluKetuk) { perluKetuk = true; segarkanSuara(); toast('Ketuk tombol suara untuk menyalakan'); }
    });
  }
  function ikutiAu() {
    if (!suaraOn || !player || nyetel || player.seeking) return;
    const a = auState(), p = player;
    if (a.st !== 'run') { if (!p.paused) p.pause(); p.playbackRate = 1; return; }
    // posisi yang harus terdengar sekarang, ditambah jeda keluaran speaker dan geser manual
    const mau = auPos(a) + latensi + geser;
    if (mau < 0 || mau >= AU_DUR - 0.3) { if (!p.paused) p.pause(); return; }
    if (p.paused) {
      nyetel = true;
      try { p.currentTime = Math.max(0, mau + 0.25); } catch (e) {}
      putar(p); nyetel = false;
      return;
    }
    const d = p.currentTime - mau; selisihTerakhir = d;
    if (Math.abs(d) > 0.3) { p.currentTime = mau + 0.05; p.playbackRate = 1; }
    else if (Math.abs(d) > 0.02) p.playbackRate = Math.min(1.12, Math.max(0.88, 1 - d * 0.6)); // kejar halus tanpa loncat
    else p.playbackRate = 1;
  }
  let selisihTerakhir = 0;
  // Harus dipanggil langsung dari ketukan (tanpa await sebelumnya): iOS hanya mengizinkan audio
  // yang mulai diputar di dalam ketukan. Setelah sekali diputar, elemen yang sama boleh diputar ulang oleh kode.
  function nyalakanSuara() {
    const p = getPlayer(); suaraOn = true; perluKetuk = false; sesiPlayback(); p.muted = false;
    if (auState().st === 'run') {
      try { p.currentTime = Math.max(0, auPos() + latensi + geser); } catch (e) {}
      putar(p);
    } else {
      // buka izin: putar lalu langsung jeda di ketukan yang sama (tidak terdengar)
      const pr = p.play(); if (pr && pr.catch) pr.catch(() => {}); p.pause();
    }
    keepAwake(); segarkanSuara();
  }
  function matikanSuara() { suaraOn = false; if (player) { player.pause(); player.playbackRate = 1; } segarkanSuara(); }
  const suaraBtn = () => `<button class="ib${suaraOn && !perluKetuk ? ' on' : ''}${perluKetuk ? ' minta' : ''}" data-suara-btn aria-label="${suaraOn ? 'Matikan' : 'Bunyikan'} suara di perangkat ini" title="${suaraOn ? 'Suara menyala di perangkat ini' : 'Suara mati di perangkat ini'}">${I(suaraOn ? 'vol' : 'mute')}</button>`;
  function segarkanSuara() {
    $$('[data-suara-btn]').forEach((b) => (b.outerHTML = suaraBtn()));
    $$('[data-suara-teks]').forEach((el) => (el.innerHTML = suaraKartuIsi()));
  }
  const fmtDtk = (x) => (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x).toFixed(1).replace('.', ',') + ' dtk';
  function infoSinkron() {
    const a = auState();
    if (!a.host) return 'Menunggu koordinator menekan Mulai audio';
    if (sayaHost(a)) return 'HP ini yang jadi acuan waktu';
    if (!sampel.length) return 'Menyamakan jam dengan koordinator...';
    const best = sampel.reduce((m, x) => (x.rtt < m.rtt ? x : m));
    return `Jam disamakan dengan koordinator (akurasi ±${Math.round(best.rtt / 2)} ms)`;
  }
  const suaraKartuIsi = () => perluKetuk
    ? `<button class="btn pri block" data-suara-ketuk>${I('vol')}Ketuk untuk menyalakan suara</button>
       <p class="muted small" style="margin:8px 0 0">HP ini (biasanya iPhone/iPad) menahan audio sampai layar diketuk. Pastikan juga volume media tidak nol.</p>`
    : suaraOn
    ? `<div class="row" style="justify-content:space-between"><span>${I('vol')} Suara OSCE menyala di HP ini</span><button class="btn ghost" data-suara-mati>Matikan</button></div>
       <div class="row" style="margin-top:10px;gap:6px;align-items:center"><span class="muted small" style="flex:1">Kalau suara HP ini masih telat atau lebih cepat dari HP lain, geser:</span>
         <button class="btn ghost" data-geser="-0.1" aria-label="Mundurkan 0,1 detik">−0,1</button><b class="small" data-geser-teks style="min-width:64px;text-align:center">${fmtDtk(geser)}</b><button class="btn ghost" data-geser="0.1" aria-label="Majukan 0,1 detik">+0,1</button></div>
       <div class="muted small" data-sinkron-info style="margin-top:6px">${infoSinkron()}</div>`
    : `<div class="row" style="justify-content:space-between"><span class="muted">Audio OSCE bisa ikut berbunyi dari HP ini, sinkron dengan koordinator.</span><button class="btn pri" data-suara-nyala>${I('vol')}Bunyikan</button></div>`;
  const kartuSuara = () => `<div class="card" data-suara-teks>${suaraKartuIsi()}</div>`;
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-suara-btn]')) suaraOn && !perluKetuk ? matikanSuara() : nyalakanSuara();
    else if (e.target.closest('[data-suara-ketuk]')) nyalakanSuara();
    else if (e.target.closest('[data-suara-nyala]')) nyalakanSuara();
    else if (e.target.closest('[data-suara-mati]')) matikanSuara();
    else if (e.target.closest('[data-geser]')) {
      geser = Math.round((geser + +e.target.closest('[data-geser]').dataset.geser) * 10) / 10; geser = Math.max(-2, Math.min(2, geser));
      localStorage.setItem('osce-geser', geser); $$('[data-geser-teks]').forEach((el) => (el.textContent = fmtDtk(geser))); ikutiAu();
    }
  });
  function setAu(v) { Sync.set('au', v); setTimeout(ikutiAu, 0); }
  function auMulai() {
    const a = auState(), pos = a.st === 'pause' || a.st === 'run' ? auPos(a) : 0;
    jamOff = 0; sampel = []; hostKini = Sync.id();
    Sync.set('au', { st: 'run', start: Date.now() - pos * 1000, host: Sync.id() });
    nyalakanSuara(); // masih di dalam ketukan yang sama, jadi iOS mengizinkan
  }
  function auJeda() { const a = auState(); setAu({ st: 'pause', pos: auPos(a), host: a.host }); }
  function auReset() { if (player) { player.pause(); player.currentTime = 0; } setAu({ st: 'idle' }); }
  function auLompat(k) { // ke 5 detik sebelum bel yang mengakhiri putaran k-1, atau ke awal
    const a = auState(), t = k <= 1 ? 0 : BEL[k - 2] - 5;
    if (a.st === 'run') setAu({ st: 'run', start: jamNow() - t * 1000, host: a.host });
    else setAu({ st: 'pause', pos: t, host: a.host || Sync.id() });
  }
  function auIkuti() { tanyaJam(); ikutiAu(); }
  function kartuAudio() {
    const a = auState(), main = a.st === 'run';
    return `<div class="card"><div class="row" style="justify-content:space-between;margin-bottom:10px"><div class="lbl" style="margin:0">Audio OSCE</div><span class="muted small">88 menit</span></div>
      <div class="au-big" data-au="big">--:--</div><div class="au-sub" data-au="sub"></div>
      <div class="slots">${BEL.map(() => '<i></i>').join('')}</div>
      <div class="row" style="justify-content:center;margin-top:12px">
        ${main ? `<button class="btn" id="auJeda">${I('pause')}Jeda</button>` : `<button class="btn pri" id="auMulai">${I('play')}${a.st === 'pause' ? 'Lanjutkan' : 'Mulai audio'}</button>`}
        <button class="btn ghost" id="auReset">${I('reset')}Ulang</button>
        <select id="auLompat" style="width:auto" aria-label="Lompat ke putaran"><option value="">Lompat ke...</option>${BEL.map((_, i) => `<option value="${i + 1}">${i === 0 ? 'Awal' : 'Bel putaran ' + (i + 1)}</option>`).join('')}</select></div>
      <p class="muted small" style="margin:10px 0 0">Mulai audio juga menyalakan suara di perangkat ini. HP penguji bisa ikut berbunyi dengan tombol Bunyikan di halaman stasenya, dan semuanya mengikuti jeda atau lompat dari sini. Biarkan layar tetap menyala.</p></div>`;
  }
  function pasangAudio() {
    const m = $('#auMulai'); if (m) m.onclick = auMulai;
    const j = $('#auJeda'); if (j) j.onclick = auJeda;
    $('#auReset').onclick = async () => { if (auState().st === 'idle' || (await tanya('Ulang audio dari awal?', 'Ulang'))) auReset(); };
    $('#auLompat').onchange = (e) => { const k = +e.target.value; e.target.value = ''; if (k) { auLompat(k); toast('Ke putaran ' + k); } };
  }

  // ---------- halaman masuk ----------
  function pageMasuk(kodeUrl) {
    const nama = store.get('osce-nama', ''), kode = kodeUrl || store.get('osce-kode', '');
    const tes = Sync.mode() === 'tes';
    app.innerHTML = `
      <div class="hero hero-row"><div><h1>Simulasi OSCE</h1><p>Skills Lab semester 1 · 6 stase · masuk room lalu pilih peran</p></div>
        <div class="seg tema" role="group" aria-label="Tema">${Object.entries(TEMA).map(([k, [nm, ic]]) => `<button data-tema-set="${k}" class="${temaNow() === k ? 'on' : ''}" title="${nm}">${I(ic)}<span class="hide-mobile-inline">${nm}</span></button>`).join('')}</div></div>
      <div class="masuk stack">
        ${tes ? '<div class="card amber note"><p class="warnline"><span><b>Mode tes.</b> Supabase belum diisi di config.js, jadi sinkron hanya antar tab di perangkat ini.</span></p></div>' : ''}
        <div class="card">
          <label class="f">Kode room<div class="row"><input id="kd" class="grow" value="${esc(kode)}" placeholder="mis. KTRG" maxlength="8" style="text-transform:uppercase;letter-spacing:.12em;font-weight:600" autocomplete="off"><button class="btn" id="baru">Buat room</button></div></label>
          <label class="f" style="margin-bottom:0">Nama kamu (opsional)<input id="nm" value="${esc(nama)}" placeholder="mis. Noni" autocomplete="name"></label>
        </div>
        <div class="grid g2">
          <button class="card action" data-go="penguji"><span class="ic">${I('clip')}</span><div><b>Penguji</b><span>Pilih stase & soal, ketuk nama teman yang masuk, isi checklist dan feedback.</span></div></button>
          <button class="card action" data-go="koor"><span class="ic">${I('layers')}</span><div><b>Koordinator</b><span>Buat room, atur daftar SGD, pantau tabel feedback.</span></div></button>
          <a class="card action penuh" href="#/latihan"><span class="ic">${I('buku')}</span><div><b>Latihan mandiri</b><span>Soal APD dan antropometri acak dengan jawabannya. Tanpa kode room, tanpa nama.</span></div></a>
        </div>
        <p class="muted small">Mahasiswa yang diuji tidak perlu membuka aplikasi. Cukup masuk ke stase setiap bel berbunyi.</p>
      </div>`;
    $('#baru').onclick = () => { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; $('#kd').value = Array.from({ length: 4 }, () => a[Math.floor(Math.random() * a.length)]).join(''); toast('Kode room dibuat'); };
    $$('[data-go]').forEach((el) => (el.onclick = () => {
      const k = $('#kd').value.trim().toUpperCase().replace(/[^A-Z0-9]/g, ''), n = $('#nm').value.trim();
      if (!k) { toast('Isi kode room atau tekan Buat room'); return $('#kd').focus(); }
      store.set('osce-nama', n); store.set('osce-kode', k);
      location.hash = `#/s/${k}/${el.dataset.go}`;
    }));
  }

  // ---------- room ----------
  let unsub = null, pendingDraw = null;
  const mengetik = () => { const a = document.activeElement; return !!a && (a.tagName === 'TEXTAREA' || a.tagName === 'SELECT' || (a.tagName === 'INPUT' && a.type !== 'checkbox')); };
  function flush() {
    if (!pendingDraw) return;
    if (!mengetik() && !$('.modal')) { const f = pendingDraw; pendingDraw = null; f(); return; }
    const st = $('#stat'); if (st) st.outerHTML = statPill();
  }
  document.addEventListener('focusout', () => setTimeout(flush, 0));
  function pageRoom(code, peran, sid, nama) {
    const who = `${store.get('osce-nama', '') || 'Tanpa nama'} (${PERAN[peran]}${sid ? ' ' + stase(sid).kode : ''})`;
    if (Sync.code() !== code) Sync.join(code, who); else Sync.setWho(who);
    keepAwake();
    const draw = () => {
      auIkuti();
      const a = document.activeElement, fokus = a && a.id, y = window.scrollY;
      if (peran === 'koor') viewKoor(code);
      else if (!sid) viewPilihStase(code);
      else viewPenguji(code, sid, nama);
      if (fokus && document.getElementById(fokus)) document.getElementById(fokus).focus({ preventScroll: true });
      window.scrollTo(0, y);
      tickAu();
    };
    if (unsub) unsub();
    // digambar ulang setelah event selesai; ditunda selama kursor ada di kolom isian atau dialog terbuka
    unsub = Sync.on(() => { pendingDraw = draw; setTimeout(flush, 0); });
    draw();
  }

  function viewPilihStase(code) {
    const names = sgd();
    app.innerHTML = bar('Pilih stase', `Room <b>${esc(code)}</b> · Penguji`, '#/room/' + code, statusPill()) + `
      <div class="grid g3">${STASE.map((s) => {
        const done = names.filter((n) => (fbOf(s.id, n) || {}).selesai).length;
        const ada = Sync.peers().some((w) => w.includes('Penguji ' + s.kode));
        return `<a class="card action accent" style="--c:${s.warna}" href="#/s/${code}/penguji/${s.id}">
          <div style="flex:1"><span class="muted small">${s.kode}</span><b>${esc(s.nama)}</b>
          <span>${names.length ? `${done}/${names.length} sudah diuji` : 'Daftar SGD belum diisi'}${ada ? ' · sudah ada penguji' : ''}</span></div>${I('arrow')}</a>`;
      }).join('')}</div>`;
  }

  function daftarNama(code, sid, aktif) {
    const names = sgd();
    const tambah = `<div class="row" style="margin-top:8px"><input id="tambahNama" class="grow" placeholder="Nama mahasiswa" autocomplete="off"><button class="btn" id="tambahBtn">Tambah</button></div>`;
    if (!names.length) return `<div class="card"><div class="lbl">Daftar SGD</div><p class="muted">Belum diisi. Minta koordinator mengisinya, atau tambahkan nama di sini.</p>${tambah}</div>`;
    const sudah = names.filter((n) => (fbOf(sid, n) || {}).selesai).length;
    return `<div class="card nama-card"><div class="row" style="justify-content:space-between;margin-bottom:6px"><div class="lbl" style="margin:0">Daftar SGD</div><span class="muted small">${sudah}/${names.length} selesai</span></div>
      <ul class="list nama">${names.map((n) => { const f = fbOf(sid, n); const st = f ? (f.selesai ? 'selesai' : 'diuji') : '';
        return `<li><a href="#/s/${code}/penguji/${sid}/${encodeURIComponent(n)}" class="${n === aktif ? 'aktif' : ''}"><span class="st ${st}">${st === 'selesai' ? I('check') : ''}</span><span style="flex:1">${esc(n)}</span><span class="muted small">${st === 'selesai' ? (f.nilai != null ? f.nilai + '% · ' : '') + jam(f.t) : st === 'diuji' ? 'draf' : ''}</span></a></li>`; }).join('')}</ul>
      <details style="margin-top:8px"><summary class="muted small" style="cursor:pointer">Tambah nama lain</summary>${tambah}</details></div>`;
  }
  function pasangTambah(code, sid) {
    const b = $('#tambahBtn'); if (!b) return;
    const go = () => {
      const n = $('#tambahNama').value.trim(); if (!n) return;
      const list = sgd(); if (!list.includes(n)) list.push(n);
      $('#tambahNama').blur();
      Sync.set('cfg', Object.assign({}, Sync.get('cfg') || {}, { sgd: list }));
      location.hash = `#/s/${code}/penguji/${sid}/${encodeURIComponent(n)}`;
    };
    b.onclick = go; $('#tambahNama').onkeydown = (e) => { if (e.key === 'Enter') go(); };
  }

  // ---------- lembar penilaian & checklist ----------
  // Penguji memilih LEMBAR PENILAIAN modul sekali per stase (boleh lebih dari satu untuk soal gabungan).
  // Disimpan di room sebagai sk:<stase> = { lembar: [id...], kasus: {key, seed} | null }.
  // Feedback menyimpan pilihannya sendiri, jadi mengganti lembar stase tidak mengubah nilai yang sudah tersimpan.
  const LB = window.LEMBAR || {};
  const lembarStase = (sid) => LB[sid] || [];
  const tunggal = (sid) => lembarStase(sid).length === 1;
  const skOf = (sid) => Sync.get('sk:' + sid) || null;
  function lembarDipilih(sid, sk) {
    const semua = lembarStase(sid);
    if (semua.length === 1) return semua;
    const ids = (sk && Array.isArray(sk.lembar)) ? sk.lembar : [];
    return semua.filter((l) => ids.includes(l.id)); // urutan mengikuti modul, bukan urutan centang
  }
  // item gabungan: judul tiap lembar jadi pemisah kelompok bila lebih dari satu lembar
  function itemsDari(sid, sk) {
    const ls = lembarDipilih(sid, sk);
    if (ls.length === 1) return ls[0].items;
    return ls.flatMap((l) => [{ g: l.judul, lembar: true }].concat(l.items));
  }
  const skLabelDari = (sid, sk) => lembarDipilih(sid, sk).map((l) => l.judul).join(' + ');
  function rngDari(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // soal dari bank soal latihan (data-soal.js, sama dengan file docx): skenario, tugas, kunci & pasien simulasi
  const SB = window.SOAL || {};
  const soalStase = (sid) => SB[sid] || [];
  const soalDari = (sid, sk) => (sk && sk.soal ? soalStase(sid).find((x) => x.id === sk.soal) || null : null);
  // butir yang otomatis "tidak diminta soal" (mis. soal tanpa anamnesis / ROM aktif saja)
  function skorAwal(items, so) {
    const out = {}; if (!so || !so.naAuto) return out;
    const re = new RegExp(so.naAuto, 'i');
    items.forEach((it, i) => { if (!it.g && re.test(it.t)) out[i] = 'na'; });
    return out;
  }
  function ubahSk(sid, patch) { Sync.set('sk:' + sid, Object.assign({ lembar: [], soal: null }, skOf(sid) || {}, patch)); }
  // nilai: skor 0 (tidak dilakukan / salah) atau 1 (dilakukan benar) dikali bobot, dibagi skor maksimal;
  // butir bertanda "–" (tidak diminta soal) tidak dihitung. Skor 2 dari versi lama dihitung sebagai 1.
  function hitungNilai(items, skor) {
    let dapat = 0, maks = 0, dinilai = 0, total = 0;
    (items || []).forEach((it, i) => { if (it.g || it.na) return; const v = skor ? skor[i] : undefined; if (v === 'na') return; const b = it.b || 1; total++; maks += b; if (v != null) { dinilai++; dapat += (v >= 1 ? 1 : 0) * b; } });
    return { pct: maks ? Math.round((dapat / maks) * 100) : 0, dinilai, total };
  }
  const labelSoal = (x) => `${x.id} ${x.judul}${x.khusus ? ' · pasien ' + x.khusus.toLowerCase() : ''}`;
  function kartuSkenario(sid) {
    const s = stase(sid), sk = skOf(sid), semua = lembarStase(sid), so = soalDari(sid, sk), daftar = soalStase(sid);
    const dipilih = lembarDipilih(sid, sk);
    const pilihSoal = `<div class="row"><select id="soalPilih" class="grow" aria-label="Pilih soal"><option value="">${so ? 'Ganti soal...' : 'Pilih soal...'}</option>${daftar.map((x) => `<option value="${esc(x.id)}">${esc(labelSoal(x))}</option>`).join('')}</select>
        <button class="btn" id="soalAcak">${I('shuffle')}Acak</button></div>`;
    const atur = semua.length > 1 ? `<details class="det-kecil" style="margin-top:10px"${so ? '' : ' open'}><summary class="small">Atur lembar penilaian sendiri${dipilih.length ? ` (${dipilih.length} dipilih)` : ''}</summary>
        <div class="lembar" style="margin-top:8px">${semua.map((l) => { const on = dipilih.some((x) => x.id === l.id); return `<label class="cek${on ? ' on' : ''}"><input type="checkbox" data-lembar="${esc(l.id)}"${on ? ' checked' : ''}><span>${esc(l.judul)}</span></label>`; }).join('')}</div>
        <p class="muted small" style="margin:8px 0 0">Untuk soal di luar bank soal. Soal gabungan: centang beberapa.</p></details>` : '';
    return `<div class="card accent" style="--c:${s.warna}"><div class="lbl">Soal stase ini</div>
      ${so ? `<div class="big" style="font-size:18px">${esc(labelSoal(so))}</div><p class="muted small" style="margin:6px 0 4px">${esc(so.skenario)}</p>` : '<p class="muted" style="margin:0 0 8px">Belum dipilih. Pilih dari bank soal (sama dengan PDF) atau acak.</p>'}
      ${dipilih.length ? `<p class="small" style="margin:4px 0 10px"><b>Lembar penilaian:</b> ${esc(dipilih.map((l) => l.judul).join(' + '))}</p>` : ''}
      ${pilihSoal}${atur}
      <p class="muted small" style="margin:8px 0 0">Berlaku untuk semua nama di stase ini. Nilai yang sudah tersimpan tetap memakai pilihannya sendiri.</p></div>`;
  }
  function pasangSkenario(sid) {
    $$('[data-lembar]').forEach((cb) => (cb.onchange = () => {
      const now = lembarDipilih(sid, skOf(sid)).map((l) => l.id).filter((x) => x !== cb.dataset.lembar);
      if (cb.checked) now.push(cb.dataset.lembar);
      cb.closest('.cek').classList.toggle('on', cb.checked);
      ubahSk(sid, { lembar: now, soal: null });
    }));
    const pilih = (x) => ubahSk(sid, { soal: x.id, lembar: x.lembar.slice() });
    const sp = $('#soalPilih'); if (sp) sp.onchange = () => { const x = soalStase(sid).find((y) => y.id === sp.value); if (x) { pilih(x); sp.blur(); toast('Soal ' + x.id); } };
    const sa = $('#soalAcak'); if (sa) sa.onclick = () => { const d = soalStase(sid); if (!d.length) return; const x = d[Math.floor(Math.random() * d.length)]; pilih(x); toast('Soal ' + x.id + ' diacak'); };
  }
  // <details> tetap terbuka/tertutup walau halaman digambar ulang karena sinkron
  const bukaTutup = store.get('osce-buka', {});
  document.addEventListener('toggle', (e) => { const d = e.target; if (d.tagName === 'DETAILS' && d.dataset.ingat) { bukaTutup[d.dataset.ingat] = d.open; store.set('osce-buka', bukaTutup); } }, true);
  const det = (id, judul, isi, bawaan) => `<details class="card det" data-ingat="${id}"${(bukaTutup[id] ?? bawaan) ? ' open' : ''}><summary><b>${judul}</b></summary><div class="det-isi">${isi}</div></details>`;
  const kv = (rows) => `<table class="kv"><tbody>${rows.filter((r) => r && r[1] != null && r[1] !== '').map(([a, b]) => `<tr><th>${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</tbody></table>`;
  const ul = (arr) => `<ul>${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  function infoSoal(so) {
    const out = [], k = so.kunci || {};
    out.push(det('soal', 'Soal untuk kandidat', `${so.khusus ? `<span class="tag" style="margin-bottom:8px">Pasien khusus: ${esc(so.khusus)}</span>` : ''}
      <p class="soal-teks">${esc(so.skenario)}</p><div class="lbl" style="margin-top:12px">Tugas</div><ol>${so.tugas.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>${so.info ? `<p class="muted small">${esc(so.info)}</p>` : ''}`, true));
    if (k.sp) {
      let isi = `<p><b>Pasien:</b> ${esc(k.sp)}</p>`;
      if (k.pembuka) isi += `<p><b>Kalimat pembuka:</b> <i>${esc(k.pembuka)}</i></p>`;
      if (k.jawaban && k.jawaban.length) isi += `<div class="lbl">Jawaban bila ditanya</div>${ul(k.jawaban)}`;
      if (k.respons) isi += `<div class="card amber" style="margin:10px 0 0"><b>Respons yang diharapkan</b><p class="small" style="margin:4px 0 0">${esc(k.respons)}</p></div>`;
      out.push(det('sp', 'Pasien simulasi', isi, false));
      if (k.arah) out.push(det('kunci', 'Arah diagnosis', `<p>${esc(k.arah)}</p>`, false));
    } else {
      const isi = (k.jawaban && k.jawaban.length ? ul(k.jawaban) : '') + (k.arah ? `<p class="muted small">${esc(k.arah)}</p>` : '');
      if (isi) out.push(det('kunci', 'Poin kunci untuk penguji', isi, false));
    }
    return out.join('');
  }
  function checklistHtml(items, skor) {
    let no = 0;
    return `<div class="cl">${items.map((it, i) => {
      if (it.g) return `<div class="cl-g${it.lembar ? ' cl-lembar' : ''}">${esc(it.g)}</div>`;
      no++;
      const v = skor ? skor[i] : undefined;
      const tombol = it.na ? '<span class="na-l">N/A</span>'
        : [0, 1].map((n) => { const on = v === n || (n === 1 && v === 2); return `<button class="s${n}${on ? ' on' : ''}" data-skor="${i}" data-v="${n}" aria-label="Skor ${n} untuk butir ${no}" aria-pressed="${on}">${n}</button>`; }).join('')
          + `<button class="sna${v === 'na' ? ' on' : ''}" data-skor="${i}" data-v="na" aria-label="Butir ${no} tidak diminta soal" title="Tidak diminta soal" aria-pressed="${v === 'na'}">–</button>`;
      return `<div class="cl-i${it.na || v === 'na' ? ' na' : ''}"><div class="cl-n">${no}</div><div><div class="cl-t">${esc(it.t)}${it.b > 1 ? `<span class="w">×${it.b}</span>` : ''}</div>${it.c ? `<div class="cl-c">${esc(it.c)}</div>` : ''}</div><div class="sc">${tombol}</div></div>`;
    }).join('')}</div>`;
  }

  function viewPenguji(code, sid, nama) {
    const s = stase(sid);
    const head = bar(`${s.kode} ${esc(s.nama)}`, `Room <b>${esc(code)}</b> · Penguji`, nama ? `#/s/${code}/penguji/${sid}` : `#/s/${code}/penguji`, statusPill());
    if (!nama) {
      app.innerHTML = head + `<div style="margin-bottom:14px">${kartuSuara()}</div><div class="split"><aside class="side stack">${kartuSkenario(sid)}${daftarNama(code, sid, null)}</aside>
        <section class="stack">${linkDrive(sid)}<div class="card hide-mobile"><p class="muted" style="margin:0">Pilih soal stase (dari bank soal), lalu ketuk nama mahasiswa yang baru masuk. Soal, kunci, dan checklist muncul di halaman nama.</p></div></section></div>`;
      pasangSkenario(sid); pasangTambah(code, sid);
      return;
    }
    const fb = fbOf(sid, nama) || {};
    const sk = fb.sk || skOf(sid);
    const items = itemsDari(sid, sk), so = soalDari(sid, sk), awal = skorAwal(items, so);
    const names = sgd(), idx = names.indexOf(nama);
    const berikut = names.slice(idx + 1).concat(names.slice(0, Math.max(0, idx))).find((n) => n !== nama && !(fbOf(sid, n) || {}).selesai);
    if (!items.length) {
      app.innerHTML = head + `<div class="split"><aside class="side stack hide-mobile">${daftarNama(code, sid, nama)}</aside><section class="stack">
        <div class="card"><div class="muted small">Penilaian untuk</div><div class="big">${esc(nama)}</div></div>${kartuSkenario(sid)}</section></div>`;
      pasangSkenario(sid); pasangTambah(code, sid);
      return;
    }
    const skor = Object.assign({}, awal, fb.skor || {});
    const n = hitungNilai(items, skor);
    const beda = fb.sk && skOf(sid) && JSON.stringify(fb.sk) !== JSON.stringify(skOf(sid));
    app.innerHTML = head + `
      <div class="split">
        <aside class="side stack hide-mobile">${daftarNama(code, sid, nama)}</aside>
        <section class="stack">
          <div class="card accent" style="--c:${s.warna}">
            <div class="row" style="justify-content:space-between"><div><div class="muted small">Penilaian untuk</div><div class="big">${esc(nama)}</div></div>
              ${fb.selesai ? `<span class="pill" style="color:var(--ok)">${I('check')}Tersimpan ${jam(fb.t)}</span>` : ''}</div>
            <p class="small" style="margin:8px 0 0">${so ? `<b>Soal ${esc(labelSoal(so))}</b><br>` : ''}<span class="muted">${esc(skLabelDari(sid, sk))}</span>${beda ? ' <span class="muted">(pilihan saat dinilai; stase sekarang memakai pilihan lain)</span>' : ''}</p></div>
          ${so ? infoSoal(so) : ''}
          <div class="lbl" style="margin:18px 0 8px">Checklist penilaian · 0 tidak dilakukan / salah, 1 dilakukan benar, – tidak diminta soal</div>
          ${checklistHtml(items, skor)}
          <div class="card"><label class="f" style="margin:0">Feedback<textarea id="note" rows="5" style="margin-top:8px" placeholder="Yang sudah baik, yang perlu diperbaiki, saran">${esc(fb.note || '')}</textarea></label></div>
          <div class="dock"><div class="score" data-nilai>${n.pct}%</div>
            <div class="meta"><span data-dinilai>${n.dinilai}/${n.total} butir dinilai</span><div class="prog"><i data-prog style="width:${n.total ? (n.dinilai / n.total) * 100 : 0}%"></i></div>${berikut ? `<div>Berikutnya: <b style="color:var(--fg)">${esc(berikut)}</b></div>` : ''}</div>
            <a class="btn hide-desktop" href="#/s/${code}/penguji/${sid}" aria-label="Daftar nama">${I('users')}</a>
            <button class="btn pri" id="selesai">${I('save')}${fb.selesai ? 'Simpan' : 'Selesai'}</button></div>
        </section>
      </div>`;
    pasangTambah(code, sid);
    const qa = $('#qaCari'); if (qa) qa.oninput = () => { const q = qa.value.toLowerCase(); $$('#qaTbl tr').forEach((tr) => (tr.style.display = !q || tr.textContent.toLowerCase().includes(q) ? '' : 'none')); };
    const simpan = (patch) => { const now = fbOf(sid, nama) || {}; const gab = Object.assign({ note: '', selesai: false }, now, { sk: now.sk || sk }, patch); gab.skor = Object.assign({}, awal, now.skor || {}, patch.skor || {}); gab.nilai = hitungNilai(items, gab.skor).pct; Sync.set(fbKey(sid, nama), Object.assign(gab, { t: Date.now(), penguji: store.get('osce-nama', '') || now.penguji || '' })); };
    $$('[data-skor]').forEach((b) => (b.onclick = () => {
      const i = +b.dataset.skor, v = b.dataset.v === 'na' ? 'na' : +b.dataset.v, cur = Object.assign({}, awal, (fbOf(sid, nama) || {}).skor || {});
      if (cur[i] === v) delete cur[i]; else cur[i] = v;
      $$(`[data-skor="${i}"]`).forEach((x) => { const on = String(cur[i]) === x.dataset.v; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
      const baris = b.closest('.cl-i'); if (baris) baris.classList.toggle('na', cur[i] === 'na');
      const m = hitungNilai(items, cur); $('[data-nilai]').textContent = m.pct + '%'; $('[data-dinilai]').textContent = `${m.dinilai}/${m.total} butir dinilai`; $('[data-prog]').style.width = (m.total ? (m.dinilai / m.total) * 100 : 0) + '%';
      simpan({ skor: cur });
    }));
    const note = $('#note');
    note.onchange = () => { if (note.value.trim() || fb.note) simpan({ note: note.value }); };
    $('#selesai').onclick = async () => {
      const m = hitungNilai(items, Object.assign({}, awal, (fbOf(sid, nama) || {}).skor || {}));
      if (m.dinilai < m.total && !(await tanya(`${m.total - m.dinilai} butir belum dinilai dan dihitung 0 (tandai – kalau tidak diminta soal). Tetap simpan?`, 'Simpan'))) return;
      simpan({ note: note.value, selesai: true });
      toast(`${nama}: ${hitungNilai(items, Object.assign({}, awal, (fbOf(sid, nama) || {}).skor || {})).pct}% tersimpan`);
      location.hash = `#/s/${code}/penguji/${sid}`;
    };
  }

  // ---------- koordinator ----------
  const skLabel = (sid, f) => { try { if (!f.sk) return ''; const so = soalDari(sid, f.sk); return (so ? 'Soal ' + labelSoal(so) + ' · ' : '') + skLabelDari(sid, f.sk); } catch (e) { return ''; } };
  function ringkasan(sid, nama, f) {
    const s = stase(sid), sl = skLabel(sid, f);
    return { s, teks: `${nama} · ${s.kode} ${s.nama}${f.nilai != null ? ' · ' + f.nilai + '%' : ''}${sl ? '\nSkenario: ' + sl : ''}\n${f.note || '-'}` + (f.penguji ? `\n(Penguji: ${f.penguji})` : '') };
  }
  function bukaFeedback(sid, nama) {
    const f = fbOf(sid, nama); if (!f) return;
    const r = ringkasan(sid, nama, f);
    const m = modal(`<div class="row" style="justify-content:space-between">${tag(r.s)}<span class="muted small">${f.selesai ? 'Selesai ' + jam(f.t) : 'Draf ' + jam(f.t)}</span></div>
      <div class="row" style="justify-content:space-between;margin:10px 0 4px"><div class="big">${esc(nama)}</div>${f.nilai != null ? `<div class="big">${f.nilai}%</div>` : ''}</div>
      ${skLabel(sid, f) ? `<p class="muted small" style="margin:0 0 8px">${esc(skLabel(sid, f))}</p>` : ''}
      ${rincianSkor(sid, f)}
      <p style="white-space:pre-wrap">${f.note ? esc(f.note) : '<span class="muted">Belum ada feedback.</span>'}</p>
      ${f.penguji ? `<p class="muted small">Penguji: ${esc(f.penguji)}</p>` : ''}
      <div class="row end"><button class="btn" id="mSalin">${I('copy')}Salin</button><button class="btn pri" data-tutup>Tutup</button></div>`);
    $('#mSalin', m.el).onclick = () => salin(r.teks, 'Feedback disalin');
  }
  // butir yang belum sempurna, supaya koordinator langsung tahu bagian yang perlu diulang
  function rincianSkor(sid, f) {
    const items = itemsDari(sid, f.sk); if (!items.length || !f.skor) return '';
    const kurang = items.map((it, i) => ({ it, v: f.skor[i] })).filter((x) => !x.it.g && !x.it.na && !(x.v >= 1) && x.v !== 'na');
    if (!kurang.length) return '<p class="small" style="color:var(--ok)">Semua butir dilakukan benar.</p>';
    return `<details class="det-kecil"><summary class="small">${kurang.length} butir bernilai 0 / belum dinilai</summary><ul class="small">${kurang.map((x) => `<li><b>${x.v == null ? '–' : x.v}</b> · ${esc(x.it.t)}</li>`).join('')}</ul></details>`;
  }
  function viewKoor(code) {
    const c = Sync.get('cfg') || {};
    const names = sgd();
    const online = Sync.peers();
    let qr = '';
    try { if (window.qrcode) { const q = qrcode(0, 'M'); q.addData(linkRoom(code)); q.make(); qr = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } } catch (e) {}
    const semuaFb = () => names.flatMap((n) => STASE.map((s) => { const f = fbOf(s.id, n); return f ? { n, s, f } : null; })).filter(Boolean);
    const list = semuaFb(), selesai = list.filter((x) => x.f.selesai).length;
    app.innerHTML = bar('Koordinator', `Room <b>${esc(code)}</b>`, '#/room/' + code, statusPill()) + `
      <div class="split">
        <aside class="side stack">
          ${kartuAudio()}
          ${kartuSuara()}
          <div class="card"><div class="lbl">Undang penguji</div>
            <div class="row" style="align-items:flex-start;gap:14px">${qr ? `<div class="qr">${qr}</div>` : ''}
              <div style="flex:1;min-width:150px"><div class="muted small">Kode room</div><div class="big" style="letter-spacing:.14em">${esc(code)}</div>
                <p class="muted small">Scan QR atau buka link, lalu pilih Penguji dan stasenya.</p>
                <button class="btn sm" id="salinLink">${I('link')}Salin link</button></div></div></div>
          <div class="card"><label class="f" style="margin-bottom:4px">Daftar SGD (1 nama per baris)<textarea id="sgd" rows="8" placeholder="Nama 1&#10;Nama 2&#10;...">${esc(names.join('\n'))}</textarea></label>
            <p class="muted small" style="margin:0">${names.length} nama. Tersimpan otomatis dan langsung muncul di HP penguji.${CFG.SGD && CFG.SGD.length && !(c.sgd && c.sgd.length) ? ' Diambil dari daftar bawaan.' : ''}</p></div>
          <div class="card"><div class="lbl">Perangkat online (${online.length + 1})</div><ul class="list small"><li style="padding:6px 0">Perangkat ini</li>${online.map((w) => `<li style="padding:6px 0">${esc(w)}</li>`).join('')}</ul></div>
        </aside>
        <section class="stack">
          <div class="card"><div class="row" style="justify-content:space-between;margin-bottom:10px"><div class="lbl" style="margin:0">Tabel feedback · ${selesai} selesai${list.length - selesai ? `, ${list.length - selesai} draf` : ''}</div>
            <div class="row"><button class="btn sm" id="salinSemua" ${list.length ? '' : 'disabled'}>${I('copy')}Salin semua</button><button class="btn sm" id="csv" ${list.length ? '' : 'disabled'}>${I('down')}CSV</button><button class="btn sm ghost" id="kosongkan" ${list.length ? '' : 'disabled'}>${I('reset')}Kosongkan</button></div></div>
            ${names.length ? `<div class="scroll"><table class="tbl matrix"><tr><th>Nama</th>${STASE.map((s) => `<th title="${esc(s.nama)}"><span class="dot" style="background:${s.warna};margin-right:4px"></span>${s.kode}</th>`).join('')}</tr>
              ${names.map((n) => `<tr><td>${esc(n)}</td>${STASE.map((s) => { const f = fbOf(s.id, n); if (!f) return '<td class="n"></td>';
                return `<td class="n"><button class="cell ${f.selesai ? 'ok' : 'jalan'}" data-lihat="${s.id}" data-nama="${esc(n)}" aria-label="Feedback ${esc(n)} ${s.kode}">${f.selesai ? (f.nilai != null ? f.nilai : I('check')) : '...'}</button></td>`; }).join('')}</tr>`).join('')}</table></div>
              <p class="muted small" style="margin-bottom:0">Angka = nilai checklist (%) yang sudah selesai, titik-titik = masih draf. Ketuk sel untuk membaca feedback.</p>` : '<p class="muted">Isi daftar SGD dulu.</p>'}</div>
        </section>
      </div>`;
    pasangAudio();
    $('#sgd').onchange = () => Sync.set('cfg', Object.assign({}, Sync.get('cfg') || {}, { sgd: [...new Set($('#sgd').value.split('\n').map((x) => x.trim()).filter(Boolean))] }));
    $('#salinLink').onclick = () => salin(linkRoom(code), 'Link room disalin');
    $$('[data-lihat]').forEach((el) => (el.onclick = () => bukaFeedback(el.dataset.lihat, el.dataset.nama)));
    $('#salinSemua').onclick = () => salin(semuaFb().map(({ n, s, f }) => ringkasan(s.id, n, f).teks).join('\n\n'), 'Semua feedback disalin');
    $('#csv').onclick = () => {
      const rows = [['nama', 'stase', 'skenario', 'nilai (%)', 'status', 'feedback', 'penguji', 'waktu']].concat(semuaFb().map(({ n, s, f }) => [n, s.kode + ' ' + s.nama, skLabel(s.id, f), f.nilai != null ? f.nilai : '', f.selesai ? 'selesai' : 'draf', f.note || '', f.penguji || '', new Date(f.t).toLocaleString('id-ID')]));
      const csv = rows.map((r) => r.map((x) => '"' + String(x == null ? '' : x).replace(/"/g, '""') + '"').join(',')).join('\n');
      // di dalam bingkai (mis. pratinjau claude.ai) unduhan diblokir, jadi CSV disalin; di Vercel langsung diunduh
      let dibingkai = true; try { dibingkai = window.self !== window.top; } catch (e) {}
      if (dibingkai) return salin(csv, 'CSV disalin. Tempel ke Google Sheets atau Excel');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' })); a.download = `feedback-osce-${code}.csv`; a.click();
    };
    // reset untuk sesi berikutnya: semua feedback ditimpa kosong di semua HP (daftar SGD tetap)
    $('#kosongkan').onclick = async () => {
      if (!(await tanya('Hapus semua feedback di room ini, di semua HP? Download CSV dulu kalau masih perlu. Daftar SGD tetap disimpan.', 'Hapus semua'))) return;
      const kosong = { au: { st: 'idle' } }; Sync.keys('fb:').forEach((k) => (kosong[k] = null));
      if (player) { player.pause(); player.currentTime = 0; }
      Sync.setMany(kosong); toast('Room dikosongkan');
    };
  }

  // ---------- latihan mandiri (latihan.js) ----------
  function pageLatihan(sub) {
    // kalau tab ini tadinya di dalam room, putuskan dulu supaya detak dan pesan jam room tidak terkirim dari sini;
    // masuk lagi ke room akan menyambung ulang seperti biasa
    if (Sync.code()) Sync.leave();
    Latihan.buka(sub, { app, $, $$, esc, bar, toast, salin, I, store });
  }

  // ---------- router ----------
  function route() {
    const h = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map((x) => { try { return decodeURIComponent(x); } catch (e) { return x; } });
    if (unsub && h[0] !== 's') { unsub(); unsub = null; }
    pendingDraw = null;
    $$('.modal').forEach((m) => m.remove());
    Latihan.tutup();
    window.scrollTo(0, 0);
    if (h[0] === 'latihan') return pageLatihan(h[1]);
    if (h[0] === 'room' || h[0] === 'sesi') return pageMasuk((h[1] || '').toUpperCase().replace(/[^A-Z0-9]/g, ''));
    if (h[0] === 's' && h[1] && PERAN[h[2]]) {
      if (h[3] && !stase(h[3])) { location.hash = `#/s/${h[1]}/penguji`; return; }
      return pageRoom(h[1], h[2], h[3], h[4]);
    }
    pageMasuk();
  }
  window.addEventListener('hashchange', () => { route(); applyTema(); tickAu(); });
  route(); applyTema(); tickAu();

  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
