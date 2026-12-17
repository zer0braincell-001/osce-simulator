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
  const store = {
    get: (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  const tag = (s) => `<span class="tag"><i style="background:${s.warna}"></i>${s.kode} ${esc(s.nama)}</span>`;
  const jam = (t) => new Date(t).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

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
  const naskahLengkap = (sc) => blokIdentitas(sc) + blokEmosi(sc) + blokSP(sc) + blokKunci(sc);
  // checklist sebagai panduan feedback: ketuk item yang perlu diperbaiki (tanpa angka)
  function blokChecklistFb(sc, tanda) {
    let no = 0;
    return `<div class="cl fb">${sc.items.map((it, i) => {
      if (it.g) return `<div class="cl-g">${esc(it.g)}</div>`;
      no++;
      const on = tanda.includes(i);
      return `<div class="cl-i ${it.na ? 'na' : ''} ${on ? 'flag' : ''}" ${it.na ? '' : `data-flag="${i}" role="button" tabindex="0" aria-pressed="${on}"`}><div class="cl-n">${no}</div>
        <div class="cl-t">${esc(it.t)}${it.c ? `<div class="cl-c">${esc(it.c)}</div>` : ''}</div>
        <div class="fl">${it.na ? '<span class="na-l">N/A</span>' : `<span class="flag-btn">${on ? I('flag') + 'Perbaiki' : 'OK'}</span>`}</div></div>`;
    }).join('')}</div>`;
  }

  // ---------- state room ----------
  const PERAN = { penguji: 'Penguji', koor: 'Koordinator' };
  const linkRoom = (code) => location.origin + location.pathname + '#/room/' + code;
  const sgd = () => { const c = Sync.get('cfg') || {}; return (c.sgd && c.sgd.length ? c.sgd : CFG.SGD || []).filter(Boolean); };
  const fbKey = (sid, nama) => 'fb:' + sid + ':' + nama;
  const fbOf = (sid, nama) => Sync.get(fbKey(sid, nama)) || null;
  function soalDari(sid, fb) {
    if (!fb || !fb.soal || !stase(sid).keys().includes(fb.soal.key)) return null;
    return buildSoal(sid, fb.soal.key, fb.soal.seed);
  }
  const teksSoal = (sc, fb) => (fb && fb.soal && fb.soal.teks) || (sc && sc.soal) || '';
  // acak tanpa ulang dalam satu room: soal yang sudah dipakai di stase ini tidak keluar lagi sampai habis
  function acakKey(sid, kecuali) {
    const all = stase(sid).keys();
    const dipakai = Sync.keys('fb:' + sid + ':').map((k) => Sync.get(k)).filter((f) => f && f.soal).map((f) => f.soal.key);
    let pool = all.filter((k) => !dipakai.includes(k) && k !== kecuali);
    if (!pool.length) pool = all.filter((k) => k !== kecuali);
    if (!pool.length) pool = all;
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function statusPill() {
    const st = Sync.status(), cls = st === 'online' ? 'on' : /gagal|putus|mati/.test(st) ? 'off' : 'wait';
    const teks = st === 'online' ? 'Online' : /^tes/.test(st) ? 'Mode tes' : st.charAt(0).toUpperCase() + st.slice(1);
    const n = Sync.peers().length + 1;
    return `<span class="pill" id="stat" title="${n} perangkat tersambung"><span class="dot ${cls}"></span>${esc(teks)}<span class="muted">${I('users')}${n}</span></span>`;
  }

  // ---------- halaman masuk ----------
  function pageMasuk(kodeUrl) {
    const nama = store.get('osce-nama', ''), kode = kodeUrl || store.get('osce-kode', '');
    const tes = Sync.mode() === 'tes';
    app.innerHTML = `
      <div class="hero"><h1>Simulasi OSCE</h1><p>Skills Lab semester 1 · 6 stase · masuk room lalu pilih peran</p></div>
      <div class="masuk stack">
        ${tes ? '<div class="card amber note"><p class="warnline"><span><b>Mode tes.</b> Supabase belum diisi di config.js, jadi sinkron hanya antar tab di perangkat ini.</span></p></div>' : ''}
        <div class="card">
          <label class="f">Kode room<div class="row"><input id="kd" class="grow" value="${esc(kode)}" placeholder="mis. KTRG" maxlength="8" style="text-transform:uppercase;letter-spacing:.12em;font-weight:600" autocomplete="off"><button class="btn" id="baru">Buat room</button></div></label>
          <label class="f" style="margin-bottom:0">Nama kamu (opsional)<input id="nm" value="${esc(nama)}" placeholder="mis. Noni" autocomplete="name"></label>
        </div>
        <div class="grid g2">
          <button class="card action" data-go="penguji"><span class="ic">${I('clip')}</span><div><b>Penguji</b><span>Pilih stase, ketuk nama teman yang masuk, tulis feedback.</span></div></button>
          <button class="card action" data-go="koor"><span class="ic">${I('layers')}</span><div><b>Koordinator</b><span>Buat room, atur daftar SGD, pantau tabel feedback.</span></div></button>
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
    const st = $('#stat'); if (st) st.outerHTML = statusPill();
  }
  document.addEventListener('focusout', () => setTimeout(flush, 0));
  function pageRoom(code, peran, sid, nama) {
    const who = `${store.get('osce-nama', '') || 'Tanpa nama'} (${PERAN[peran]}${sid ? ' ' + stase(sid).kode : ''})`;
    if (Sync.code() !== code) Sync.join(code, who); else Sync.setWho(who);
    keepAwake();
    const draw = () => {
      const a = document.activeElement, fokus = a && a.id, y = window.scrollY;
      if (peran === 'koor') viewKoor(code);
      else if (!sid) viewPilihStase(code);
      else viewPenguji(code, sid, nama);
      if (fokus && document.getElementById(fokus)) document.getElementById(fokus).focus({ preventScroll: true });
      window.scrollTo(0, y);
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
        return `<li><a href="#/s/${code}/penguji/${sid}/${encodeURIComponent(n)}" class="${n === aktif ? 'aktif' : ''}"><span class="st ${st}">${st === 'selesai' ? I('check') : ''}</span><span style="flex:1">${esc(n)}</span><span class="muted small">${st === 'selesai' ? jam(f.t) : st === 'diuji' ? 'sedang diuji' : ''}</span></a></li>`; }).join('')}</ul>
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

  function viewPenguji(code, sid, nama) {
    const s = stase(sid);
    const head = bar(`${s.kode} ${esc(s.nama)}`, `Room <b>${esc(code)}</b> · Penguji`, nama ? `#/s/${code}/penguji/${sid}` : `#/s/${code}/penguji`, statusPill());
    if (!nama) {
      app.innerHTML = head + `<div class="split"><aside class="side">${daftarNama(code, sid, null)}</aside>
        <section class="hide-mobile"><div class="card"><p class="muted">Ketuk nama mahasiswa yang baru masuk ke stase. Soal diacak otomatis dari bank soal, dan bisa kamu ganti atau tulis sendiri.</p></div></section></div>`;
      pasangTambah(code, sid);
      return;
    }
    let fb = fbOf(sid, nama);
    if (!fb) { // pertama kali dibuka: beri soal acak, lalu Sync.set memicu gambar ulang
      Sync.set(fbKey(sid, nama), { soal: { key: acakKey(sid), seed: newSeed() }, tanda: [], note: '', selesai: false, penguji: store.get('osce-nama', ''), t: Date.now() });
      return;
    }
    const sc = soalDari(sid, fb);
    const tanda = fb.tanda || [];
    const tab = store.get('osce-tab', 'cl');
    const names = sgd(), idx = names.indexOf(nama);
    const berikut = names.slice(idx + 1).concat(names.slice(0, Math.max(0, idx))).find((n) => n !== nama && !(fbOf(sid, n) || {}).selesai);
    app.innerHTML = head + `
      <div class="split">
        <aside class="side stack hide-mobile">${daftarNama(code, sid, nama)}</aside>
        <section class="stack">
          <div class="card accent" style="--c:${s.warna}">
            <div class="row" style="justify-content:space-between"><div><div class="muted small">Mahasiswa</div><div class="big">${esc(nama)}</div></div>
              ${fb.selesai ? `<span class="pill" style="color:var(--ok)">${I('check')}Selesai ${jam(fb.t)}</span>` : ''}</div>
            <div class="lbl" style="margin-top:14px">Soal${sc ? ' · ' + esc(sc.judul) : ''}</div>
            <p class="soal-teks">${esc(teksSoal(sc, fb))}</p>
            <div class="row" style="margin-top:12px">
              <button class="btn pri sm" id="tampil">${I('eye')}Tampilkan ke mahasiswa</button>
              <button class="btn sm" id="acakUlang">${I('shuffle')}Acak ulang</button>
              <button class="btn sm ghost" id="ubahSoal">${I('edit')}Ganti / tulis soal</button></div></div>
          ${sc ? `<div class="tabs tabs-all"><button class="${tab === 'cl' ? 'on' : ''}" data-tab="cl">Checklist</button><button class="${tab === 'sk' ? 'on' : ''}" data-tab="sk">Skenario & naskah</button></div>
          <div class="stack" ${tab === 'sk' ? '' : 'hidden'}>${naskahLengkap(sc)}</div>
          <div ${tab === 'cl' ? '' : 'hidden'}><p class="muted small" style="margin:0 0 8px">Ketuk item yang perlu diperbaiki. Tidak ada nilai, hanya catatan.</p>${blokChecklistFb(sc, tanda)}</div>` : ''}
          <div class="card"><label class="f" style="margin:0">Feedback untuk ${esc(nama)}<textarea id="note" rows="4" placeholder="Yang sudah baik, yang perlu diperbaiki, saran">${esc(fb.note || '')}</textarea></label></div>
          <div class="dock"><div class="meta"><b style="color:var(--fg)">${tanda.length}</b> item perlu diperbaiki${berikut ? `<br>Berikutnya: ${esc(berikut)}` : ''}</div>
            <a class="btn hide-desktop" href="#/s/${code}/penguji/${sid}">${I('users')}Daftar</a>
            <button class="btn pri" id="selesai">${I('save')}${fb.selesai ? 'Simpan' : 'Selesai'}</button></div>
        </section>
      </div>`;
    pasangQa(); pasangTambah(code, sid);
    const simpan = (patch) => { const now = fbOf(sid, nama) || fb; Sync.set(fbKey(sid, nama), Object.assign({}, now, patch, { t: Date.now(), penguji: store.get('osce-nama', '') || now.penguji || '' })); };
    $$('[data-tab]').forEach((el) => (el.onclick = () => { store.set('osce-tab', el.dataset.tab); viewPenguji(code, sid, nama); }));
    $$('[data-flag]').forEach((el) => {
      const tog = () => { const i = +el.dataset.flag; const now = (fbOf(sid, nama) || fb).tanda || []; simpan({ tanda: now.includes(i) ? now.filter((x) => x !== i) : now.concat(i).sort((a, b) => a - b) }); };
      el.onclick = tog; el.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tog(); } };
    });
    $('#note').onchange = () => simpan({ note: $('#note').value });
    $('#tampil').onclick = () => {
      const m = modal(`<div class="lbl">${s.kode} ${esc(s.nama)}</div><p class="soal-teks xl">${esc(teksSoal(sc, fb))}</p><p class="muted small" style="text-align:center">Ketuk di mana saja untuk menutup</p>`, 'layar');
      m.el.addEventListener('click', () => m.tutup());
    };
    $('#acakUlang').onclick = async () => {
      if (tanda.length && !(await tanya('Acak soal baru? Tanda pada checklist akan dikosongkan.', 'Acak'))) return;
      simpan({ soal: { key: acakKey(sid, fb.soal && fb.soal.key), seed: newSeed() }, tanda: [] }); toast('Soal baru');
    };
    $('#ubahSoal').onclick = () => {
      const m = modal(`<div class="lbl">Ganti soal</div>
        <label class="f">Pilih dari bank soal<select id="mPilih">${s.keys().map((k) => `<option value="${esc(k)}" ${fb.soal && fb.soal.key === k ? 'selected' : ''}>${esc(s.label(k))}</option>`).join('')}</select></label>
        <label class="f">Teks soal (boleh ditulis ulang)<textarea id="mTeks" rows="5">${esc(teksSoal(sc, fb))}</textarea></label>
        <p class="muted small" style="margin-top:0">Checklist dan naskah mengikuti soal bank yang dipilih. Teks yang kamu tulis hanya mengganti kalimat soal.</p>
        <div class="row end"><button class="btn ghost" data-tutup>Batal</button><button class="btn pri" id="mOk">Pakai</button></div>`);
      const sel = $('#mPilih', m.el), ta = $('#mTeks', m.el);
      let seed = fb.soal ? fb.soal.seed : newSeed(), manual = false;
      ta.oninput = () => (manual = true);
      sel.onchange = () => { seed = newSeed(); if (!manual) ta.value = buildSoal(sid, sel.value, seed).soal; };
      $('#mOk', m.el).onclick = () => {
        const asli = buildSoal(sid, sel.value, seed).soal, teks = ta.value.trim();
        const ganti = !fb.soal || sel.value !== fb.soal.key;
        m.tutup();
        simpan({ soal: { key: sel.value, seed, teks: teks && teks !== asli ? teks : '' }, tanda: ganti ? [] : tanda });
        toast('Soal diganti');
      };
    };
    $('#selesai').onclick = () => {
      simpan({ note: $('#note').value, selesai: true });
      toast(`Feedback ${nama} tersimpan`);
      location.hash = `#/s/${code}/penguji/${sid}`;
    };
  }

  // ---------- koordinator ----------
  function ringkasan(sid, nama, f) {
    const s = stase(sid), sc = soalDari(sid, f);
    const items = sc ? (f.tanda || []).map((i) => sc.items[i] && sc.items[i].t).filter(Boolean) : [];
    const soal = teksSoal(sc, f);
    const teks = `${nama} · ${s.kode} ${s.nama}\nSoal: ${soal}\n` + (items.length ? 'Perlu diperbaiki:\n' + items.map((x) => '- ' + x).join('\n') + '\n' : '') + (f.note ? 'Feedback: ' + f.note + '\n' : '') + (f.penguji ? 'Penguji: ' + f.penguji : '');
    return { s, items, soal, teks: teks.trim() };
  }
  function bukaFeedback(sid, nama) {
    const f = fbOf(sid, nama); if (!f) return;
    const r = ringkasan(sid, nama, f);
    const m = modal(`<div class="row" style="justify-content:space-between">${tag(r.s)}<span class="muted small">${f.selesai ? 'Selesai ' + jam(f.t) : 'Sedang diuji'}</span></div>
      <div class="big" style="margin:10px 0 4px">${esc(nama)}</div>
      <div class="lbl" style="margin-top:12px">Soal</div><p>${esc(r.soal)}</p>
      ${r.items.length ? `<div class="lbl">Perlu diperbaiki (${r.items.length})</div><ul>${r.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="muted small">Tidak ada item checklist yang ditandai.</p>'}
      ${f.note ? `<div class="lbl">Feedback</div><p style="white-space:pre-wrap">${esc(f.note)}</p>` : ''}
      ${f.penguji ? `<p class="muted small">Penguji: ${esc(f.penguji)}</p>` : ''}
      <div class="row end"><button class="btn" id="mSalin">${I('copy')}Salin</button><button class="btn pri" data-tutup>Tutup</button></div>`);
    $('#mSalin', m.el).onclick = () => salin(r.teks, 'Feedback disalin');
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
          <div class="card"><div class="row" style="justify-content:space-between;margin-bottom:10px"><div class="lbl" style="margin:0">Tabel feedback · ${selesai} selesai${list.length - selesai ? `, ${list.length - selesai} sedang diuji` : ''}</div>
            <div class="row"><button class="btn sm" id="salinSemua" ${list.length ? '' : 'disabled'}>${I('copy')}Salin semua</button><button class="btn sm" id="csv" ${list.length ? '' : 'disabled'}>${I('down')}CSV</button></div></div>
            ${names.length ? `<div class="scroll"><table class="tbl matrix"><tr><th>Nama</th>${STASE.map((s) => `<th title="${esc(s.nama)}"><span class="dot" style="background:${s.warna};margin-right:4px"></span>${s.kode}</th>`).join('')}</tr>
              ${names.map((n) => `<tr><td>${esc(n)}</td>${STASE.map((s) => { const f = fbOf(s.id, n); if (!f) return '<td class="n"></td>';
                const nT = (f.tanda || []).length;
                return `<td class="n"><button class="cell ${f.selesai ? 'ok' : 'jalan'}" data-lihat="${s.id}" data-nama="${esc(n)}" aria-label="Feedback ${esc(n)} ${s.kode}">${f.selesai ? I('check') + (nT ? nT : '') : '...'}</button></td>`; }).join('')}</tr>`).join('')}</table></div>
              <p class="muted small" style="margin-bottom:0">Centang = selesai, angka = jumlah item yang perlu diperbaiki, titik-titik = sedang diuji. Ketuk sel untuk membaca feedback.</p>` : '<p class="muted">Isi daftar SGD dulu.</p>'}</div>
        </section>
      </div>`;
    $('#sgd').onchange = () => Sync.set('cfg', Object.assign({}, Sync.get('cfg') || {}, { sgd: [...new Set($('#sgd').value.split('\n').map((x) => x.trim()).filter(Boolean))] }));
    $('#salinLink').onclick = () => salin(linkRoom(code), 'Link room disalin');
    $$('[data-lihat]').forEach((el) => (el.onclick = () => bukaFeedback(el.dataset.lihat, el.dataset.nama)));
    $('#salinSemua').onclick = () => salin(semuaFb().map(({ n, s, f }) => ringkasan(s.id, n, f).teks).join('\n\n'), 'Semua feedback disalin');
    $('#csv').onclick = () => {
      const rows = [['nama', 'stase', 'status', 'soal', 'perlu diperbaiki', 'feedback', 'penguji', 'waktu']].concat(semuaFb().map(({ n, s, f }) => { const r = ringkasan(s.id, n, f); return [n, s.kode + ' ' + s.nama, f.selesai ? 'selesai' : 'sedang diuji', r.soal, r.items.join('; '), f.note || '', f.penguji || '', new Date(f.t).toLocaleString('id-ID')]; }));
      const csv = rows.map((r) => r.map((x) => '"' + String(x == null ? '' : x).replace(/"/g, '""') + '"').join(',')).join('\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' })); a.download = `feedback-osce-${code}.csv`; a.click();
    };
  }

  // ---------- router ----------
  function route() {
    const h = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map((x) => { try { return decodeURIComponent(x); } catch (e) { return x; } });
    if (unsub && h[0] !== 's') { unsub(); unsub = null; }
    pendingDraw = null; qaQuery = '';
    $$('.modal').forEach((m) => m.remove());
    window.scrollTo(0, 0);
    if (h[0] === 'room' || h[0] === 'sesi') return pageMasuk((h[1] || '').toUpperCase().replace(/[^A-Z0-9]/g, ''));
    if (h[0] === 's' && h[1] && PERAN[h[2]]) {
      if (h[3] && !stase(h[3])) { location.hash = `#/s/${h[1]}/penguji`; return; }
      return pageRoom(h[1], h[2], h[3], h[4]);
    }
    pageMasuk();
  }
  window.addEventListener('hashchange', route);
  route();

  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
