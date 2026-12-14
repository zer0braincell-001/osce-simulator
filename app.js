// Simulator OSCE Skills Lab — satu halaman, routing pakai hash.
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const app = $('#app');
  const CFG = window.OSCE_CONFIG || {};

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
  const fmt = (ms) => { ms = Math.max(0, ms); const s = Math.ceil(ms / 1000); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const store = {
    get: (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };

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
  document.addEventListener('click', () => { if (actx && actx.state === 'suspended') actx.resume(); }, true);

  // ---------- timer ----------
  // tm = { st: 'idle'|'run'|'pause', end, rem, dur }
  function remaining(tm) {
    if (!tm) return null;
    if (tm.st === 'run') return tm.end - Date.now();
    if (tm.st === 'pause') return tm.rem;
    return tm.dur;
  }
  const lastRem = {};
  function tick() {
    document.querySelectorAll('[data-timer]').forEach((el) => {
      const key = el.dataset.timer;
      const tm = key === 'lokal' ? lokalTimer : Sync.get('tm:' + key);
      if (!tm) { el.textContent = '--:--'; return; }
      const r = remaining(tm);
      el.textContent = fmt(r);
      el.classList.toggle('habis', tm.st === 'run' && r <= 0);
      el.classList.toggle('mepet', tm.st === 'run' && r > 0 && r <= 60000);
      el.classList.toggle('jeda', tm.st === 'pause');
      if (el.dataset.bunyi && tm.st === 'run') {
        const prev = lastRem[key];
        if (prev != null && prev > 60000 && r <= 60000 && r > 0) beep(1, 660);
        if (prev != null && prev > 0 && r <= 0) beep(3, 990);
      }
      lastRem[key] = tm.st === 'run' ? r : null;
    });
  }
  setInterval(tick, 250);
  const durMs = () => (Number(Sync.get('cfg', {}).dur) || CFG.DURASI_MENIT || 10) * 60000;
  function timerAksi(sid, aksi) {
    const tm = Sync.get('tm:' + sid) || { st: 'idle', dur: durMs() };
    if (aksi === 'mulai') { const r = tm.st === 'pause' ? tm.rem : tm.dur; Sync.set('tm:' + sid, { st: 'run', end: Date.now() + r, dur: tm.dur }); beep(1, 880); }
    if (aksi === 'jeda') Sync.set('tm:' + sid, { st: 'pause', rem: remaining(tm), dur: tm.dur });
    if (aksi === 'reset') Sync.set('tm:' + sid, { st: 'idle', dur: durMs() });
  }
  let lokalTimer = { st: 'idle', dur: 10 * 60000 };

  // ---------- komponen tampilan soal ----------
  function blokIdentitas(sc) {
    if (!sc.idn) return '';
    const i = sc.idn;
    return `<div class="kartu idn"><div class="lbl">Identitas pasien / probandus</div>
      <div class="nama-besar">${esc(i.nama)}</div>
      <div>${i.jk === 'L' ? 'Laki-laki' : 'Perempuan'}, ${esc(i.usia)} tahun · ${esc(i.pekerjaan)}</div>
      <div>${esc(i.alamat)} · ${esc(i.status)}</div></div>`;
  }
  function blokEmosi(sc) {
    if (!sc.idn) return '';
    const e = sc.idn.emosi;
    return `<div class="kartu emosi"><div class="lbl">Emosi yang diperankan</div><div class="nama-besar">${esc(e.nama)}</div>
      <div><b>Cara memerankan:</b> ${esc(e.akting)}</div></div>`;
  }
  function blokSP(sc) {
    if (!sc.sp) return '';
    return `<div class="kartu"><div class="lbl">Naskah pasien simulasi</div>
      <p class="pembuka">Ucapan pembuka (spontan): <b>"${esc(sc.sp.pembuka)}"</b></p>
      <p class="kecil">Jawab hanya kalau ditanya. Informasi yang tidak ditanyakan jangan diberikan.</p>
      <table class="qa">${sc.sp.jawaban.map(([q, a]) => `<tr><th>${esc(q)}</th><td>${esc(a)}</td></tr>`).join('')}</table></div>`;
  }
  function blokKunci(sc) {
    let h = '';
    if (sc.kunci) h += `<div class="kartu kunci"><div class="lbl">Key findings yang harus tergali</div><ul>${sc.kunci.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      <p><b>Hipotesis awal:</b> ${esc(sc.hipotesis)}</p><p><b>Diagnosis banding:</b> ${sc.dd.map(esc).join('; ')}</p>
      ${sc.sumber ? `<p class="kecil">Sumber kasus: ${esc(sc.sumber)}</p>` : ''}</div>`;
    if (sc.ttv) h += `<div class="kartu"><div class="lbl">Hasil TTV & pemeriksaan (berikan bila diminta kandidat)</div>
      <p>TD ${esc(sc.ttv.td)} mmHg · Nadi ${sc.ttv.n}x/menit · RR ${sc.ttv.rr}x/menit · Suhu ${sc.ttv.s}°C</p><ul>${sc.pf.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
    if (sc.dataPenguji) h += `<div class="kartu"><div class="lbl">Data untuk penguji</div><table class="qa">${sc.dataPenguji.map(([a, b]) => `<tr><th>${esc(a)}</th><td><b>${esc(b)}</b></td></tr>`).join('')}</table>
      ${(sc.kunciTeks || []).map((x) => `<p>${esc(x)}</p>`).join('')}</div>`;
    if (sc.catatanUrutan && sc.catatanUrutan.length) h += `<div class="kartu catatan">${sc.catatanUrutan.map((x) => `<p>⚠️ ${esc(x)}</p>`).join('')}</div>`;
    if (sc.catatanPenguji) h += `<div class="kartu catatan"><p>${esc(sc.catatanPenguji)}</p></div>`;
    if (sc.idn && sc.idn.emosi && (sc.sid === 'anamnesis' || sc.sid === 'integrasi' || sc.sid === 'pemfis' || sc.sp)) h += `<div class="kartu"><div class="lbl">Respons yang diharapkan terhadap emosi "${esc(sc.idn.emosi.nama)}"</div><p>${esc(sc.idn.emosi.harapan)}</p></div>`;
    return h;
  }
  function blokChecklist(sc, skor, editable) {
    let no = 0;
    const rows = sc.items.map((it, i) => {
      if (it.g) return `<div class="cl-grup">${esc(it.g)}</div>`;
      no++;
      const v = it.na ? 2 : skor ? skor[i] : null;
      const btn = editable && !it.na ? [0, 1, 2].map((n) => `<button class="sk ${v === n ? 'on s' + n : ''}" data-i="${i}" data-n="${n}">${n}</button>`).join('') : it.na ? '<span class="na">N/A</span>' : '';
      return `<div class="cl-item ${it.na ? 'is-na' : ''}"><div class="cl-no">${no}</div><div class="cl-t">${esc(it.t)}${it.b > 1 ? ` <span class="bobot">×${it.b}</span>` : ''}${it.c ? `<div class="cl-c">${esc(it.c)}</div>` : ''}</div><div class="cl-sk">${btn}</div></div>`;
    }).join('');
    return `<div class="checklist">${rows}</div>`;
  }

  // ---------- halaman: beranda ----------
  function totalSkenario() {
    return STASE.map((s) => ({ s, n: s.keys().length }));
  }
  function pageHome() {
    const tot = totalSkenario();
    const sum = tot.reduce((a, b) => a + b.n, 0);
    app.innerHTML = `
      <header class="top"><h1>Simulator OSCE</h1><p>Skills Lab semester 1 · 6 stase</p></header>
      <div class="menu">
        <a class="besar" href="#/acak"><span>🎲</span><b>Latihan berkelompok</b><small>Randomizer soal tiap stase, tanpa perlu koneksi</small></a>
        <a class="besar" href="#/sesi"><span>📡</span><b>Simulasi OSCE realtime</b><small>Beberapa HP tersambung: kandidat, penguji, pasien, koordinator</small></a>
        <a class="besar" href="#/bank"><span>📚</span><b>Bank soal</b><small>Lihat semua skenario, naskah, dan checklist</small></a>
      </div>
      <div class="kartu"><div class="lbl">Total skenario: ${sum}</div>
        <table class="qa">${tot.map(({ s, n }) => `<tr><th><span class="dot" style="background:${s.warna}"></span>${s.kode} ${esc(s.nama)}</th><td>${n} skenario${s.id === 'anamnesis' ? ` (× ${EMOSI.length} emosi pasien = ${n * EMOSI.length} variasi)` : ''}</td></tr>`).join('')}</table>
        <p class="kecil">PPE dihitung dari semua kombinasi APD + jenis kebersihan tangan. Nama, usia, dan emosi pasien diacak setiap soal.</p></div>`;
  }

  // ---------- halaman: randomizer ----------
  function doneMap() { return store.get('osce-done', {}); }
  function tandai(sid, key) { const d = doneMap(); d[sid] = d[sid] || []; if (!d[sid].includes(key)) d[sid].push(key); store.set('osce-done', d); }
  function acakKey(sid, pakaiDone, usedList) {
    const all = stase(sid).keys();
    const sudah = pakaiDone ? doneMap()[sid] || [] : usedList || [];
    let pool = all.filter((k) => !sudah.includes(k));
    let putaranBaru = false;
    if (!pool.length) { pool = all; putaranBaru = true; }
    return { key: pool[Math.floor(Math.random() * pool.length)], putaranBaru };
  }
  function pageAcak() {
    const pilih = store.get('osce-acak-pilih', STASE.map((s) => s.id));
    const cur = store.get('osce-acak-cur', []);
    const d = doneMap();
    const progres = STASE.map((s) => { const n = s.keys().length, x = (d[s.id] || []).filter((k) => s.keys().includes(k)).length; return `<div class="prog"><span>${s.kode} ${esc(s.nama)}</span><div class="bar"><i style="width:${(x / n) * 100}%;background:${s.warna}"></i></div><span>${x}/${n}</span></div>`; }).join('');
    const totN = STASE.reduce((a, s) => a + s.keys().length, 0), totX = STASE.reduce((a, s) => a + (d[s.id] || []).length, 0);
    app.innerHTML = `
      <header class="top kecilh"><a href="#/">←</a><h2>Latihan berkelompok</h2></header>
      <div class="kartu"><div class="lbl">Stase yang diacak</div><div class="chips">${STASE.map((s) => `<label class="chip"><input type="checkbox" data-pilih="${s.id}" ${pilih.includes(s.id) ? 'checked' : ''}> ${s.kode} ${esc(s.nama)}</label>`).join('')}</div>
        <div class="row"><button class="btn utama" id="acakPaket">🎲 Acak paket (1 soal tiap stase terpilih)</button></div>
        <p class="kecil">Acak tanpa ulang: soal yang sudah keluar tidak muncul lagi sampai semua skenario di stase itu habis.</p></div>
      <div class="kartu timerbox"><div class="lbl">Timer latihan</div><div class="timer" data-timer="lokal" data-bunyi="1">--:--</div>
        <div class="row"><select id="lokalDur">${[5, 7, 8, 10, 12, 15].map((m) => `<option value="${m}" ${lokalTimer.dur === m * 60000 ? 'selected' : ''}>${m} menit</option>`).join('')}</select>
        <button class="btn" id="lkMulai">Mulai</button><button class="btn" id="lkJeda">Jeda</button><button class="btn" id="lkReset">Reset</button></div></div>
      <div id="hasil">${cur.map((c, idx) => kartuAcak(c, idx)).join('')}</div>
      <div class="kartu"><div class="lbl">Progres cakupan: ${totX}/${totN} skenario sudah keluar</div>${progres}
        <button class="btn kecil" id="resetDone">Reset progres</button></div>`;
    app.querySelectorAll('[data-pilih]').forEach((el) => el.onchange = () => { store.set('osce-acak-pilih', [...app.querySelectorAll('[data-pilih]:checked')].map((x) => x.dataset.pilih)); });
    $('#acakPaket').onclick = () => {
      const ids = store.get('osce-acak-pilih', STASE.map((s) => s.id));
      if (!ids.length) return alert('Pilih minimal satu stase.');
      const baru = ids.map((sid) => { const r = acakKey(sid, true); tandai(sid, r.key); return { sid, key: r.key, seed: newSeed(), baru: r.putaranBaru }; });
      store.set('osce-acak-cur', baru); pageAcak();
    };
    app.querySelectorAll('[data-ulang]').forEach((el) => el.onclick = () => {
      const idx = +el.dataset.ulang; const c = store.get('osce-acak-cur', []); const r = acakKey(c[idx].sid, true); tandai(c[idx].sid, r.key);
      c[idx] = { sid: c[idx].sid, key: r.key, seed: newSeed(), baru: r.putaranBaru }; store.set('osce-acak-cur', c); pageAcak();
    });
    app.querySelectorAll('[data-buka]').forEach((el) => el.onclick = () => { const box = $('#det-' + el.dataset.buka); box.hidden = !box.hidden; el.textContent = box.hidden ? 'Buka naskah & checklist' : 'Tutup naskah'; });
    $('#lokalDur').onchange = (e) => { lokalTimer = { st: 'idle', dur: +e.target.value * 60000 }; };
    $('#lkMulai').onclick = () => { const r = lokalTimer.st === 'pause' ? lokalTimer.rem : lokalTimer.dur; lokalTimer = { st: 'run', end: Date.now() + r, dur: lokalTimer.dur }; beep(1); };
    $('#lkJeda').onclick = () => { if (lokalTimer.st === 'run') lokalTimer = { st: 'pause', rem: remaining(lokalTimer), dur: lokalTimer.dur }; };
    $('#lkReset').onclick = () => { lokalTimer = { st: 'idle', dur: lokalTimer.dur }; };
    $('#resetDone').onclick = () => { if (confirm('Reset progres cakupan di HP ini?')) { store.set('osce-done', {}); pageAcak(); } };
  }
  function kartuAcak(c, idx) {
    const s = stase(c.sid); if (!s || !s.keys().includes(c.key)) return '';
    const sc = buildSoal(c.sid, c.key, c.seed);
    return `<div class="kartu soal" style="border-left-color:${s.warna}">
      <div class="lbl" style="color:${s.warna}">${s.kode} · ${esc(s.nama)}${c.baru ? ' · <i>putaran baru</i>' : ''}</div>
      <p class="soal-teks">${esc(sc.soal)}</p>
      <div class="row"><button class="btn" data-buka="${idx}">Buka naskah & checklist</button><button class="btn" data-ulang="${idx}">🎲 Acak ulang</button></div>
      <div id="det-${idx}" hidden><h3>${esc(sc.judul)}</h3>${blokIdentitas(sc)}${blokEmosi(sc)}${blokSP(sc)}${blokKunci(sc)}<div class="lbl">Checklist</div>${blokChecklist(sc, null, false)}</div></div>`;
  }

  // ---------- halaman: bank soal ----------
  function pageBank(sid, key) {
    if (sid && key) {
      const s = stase(sid), sc = buildSoal(sid, key, 12345);
      app.innerHTML = `<header class="top kecilh"><a href="#/bank">←</a><h2>${esc(sc.judul)}</h2></header>
        <div class="kartu soal" style="border-left-color:${s.warna}"><div class="lbl">Soal untuk kandidat</div><p class="soal-teks">${esc(sc.soal)}</p></div>
        ${blokIdentitas(sc)}${blokEmosi(sc)}${blokSP(sc)}${blokKunci(sc)}<div class="lbl">Checklist</div>${blokChecklist(sc, null, false)}
        <p class="kecil">Nama/usia/emosi di halaman ini contoh; saat diacak akan berubah.</p>`;
      return;
    }
    const d = doneMap();
    app.innerHTML = `<header class="top kecilh"><a href="#/">←</a><h2>Bank soal</h2></header>` + STASE.map((s) => `
      <details class="kartu" ${sid === s.id ? 'open' : ''}><summary><span class="dot" style="background:${s.warna}"></span><b>${s.kode} ${esc(s.nama)}</b> · ${s.keys().length} skenario</summary>
      <ol class="bank">${s.keys().map((k) => `<li><a href="#/bank/${s.id}/${encodeURIComponent(k)}">${(d[s.id] || []).includes(k) ? '✅ ' : ''}${esc(s.label(k))}</a></li>`).join('')}</ol></details>`).join('');
  }

  // ---------- halaman: sesi realtime ----------
  const PERAN = { kandidat: 'Kandidat (dokter)', penguji: 'Penguji', pasien: 'Pasien simulasi', koor: 'Koordinator' };
  function pageSesi() {
    const nama = store.get('osce-nama', ''), kode = store.get('osce-kode', '');
    const tes = Sync.mode() === 'tes';
    app.innerHTML = `<header class="top kecilh"><a href="#/">←</a><h2>Simulasi OSCE realtime</h2></header>
      ${tes ? '<div class="kartu catatan"><p><b>Mode tes:</b> Supabase belum diisi di config.js, jadi sinkron hanya antar tab di HP/laptop ini. Cocok untuk coba-coba dulu.</p></div>' : ''}
      <div class="kartu"><label>Nama kamu<input id="nm" value="${esc(nama)}" placeholder="mis. Noni"></label>
        <label>Kode sesi<div class="row"><input id="kd" value="${esc(kode)}" placeholder="mis. KTRG" maxlength="8" style="text-transform:uppercase"><button class="btn" id="baru">Buat baru</button></div></label>
        <p class="kecil">Semua HP dalam satu kelompok memakai kode yang sama.</p></div>
      <div class="kartu"><div class="lbl">Pilih peran</div>
        <button class="btn utama lebar" data-go="koor">🧭 Koordinator (bel, timer semua stase, rotasi, rekap nilai)</button>
        <table class="peran">${STASE.map((s) => `<tr><th><span class="dot" style="background:${s.warna}"></span>${s.kode} ${esc(s.nama)}</th>
          <td><button class="btn" data-go="kandidat" data-s="${s.id}">Kandidat</button><button class="btn" data-go="penguji" data-s="${s.id}">Penguji</button><button class="btn" data-go="pasien" data-s="${s.id}">Pasien</button></td></tr>`).join('')}</table></div>`;
    $('#baru').onclick = () => { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; $('#kd').value = Array.from({ length: 4 }, () => a[Math.floor(Math.random() * a.length)]).join(''); };
    app.querySelectorAll('[data-go]').forEach((el) => el.onclick = () => {
      const k = $('#kd').value.trim().toUpperCase().replace(/[^A-Z0-9]/g, ''), n = $('#nm').value.trim();
      if (!k) return alert('Isi kode sesi dulu (atau tekan "Buat baru").');
      store.set('osce-nama', n); store.set('osce-kode', k);
      location.hash = `#/s/${k}/${el.dataset.go}${el.dataset.s ? '/' + el.dataset.s : ''}`;
    });
  }

  // state sesi
  const cfgSesi = () => Object.assign({ dur: CFG.DURASI_MENIT || 10, peserta: [], ronde: 0 }, Sync.get('cfg', {}));
  function kandidatOf(sid) {
    const c = cfgSesi(), ov = Sync.get('kd:' + sid);
    if (ov && ov.r === c.ronde && ov.nama) return ov.nama;
    const p = c.peserta.filter(Boolean); if (!p.length) return '';
    const i = STASE.findIndex((s) => s.id === sid);
    return p[(((i - c.ronde) % p.length) + p.length) % p.length];
  }
  function soalSesi(sid) { const st = Sync.get('st:' + sid); return st && stase(sid).keys().includes(st.key) ? buildSoal(sid, st.key, st.seed) : null; }
  function acakSesi(sid) {
    const used = Sync.get('used:' + sid, []);
    const r = acakKey(sid, false, used);
    const u = r.putaranBaru ? [r.key] : [...used, r.key];
    Sync.setMany({ ['st:' + sid]: { key: r.key, seed: newSeed() }, ['used:' + sid]: u, ['sc:' + sid]: null });
  }

  function headerSesi(code, peran, sid) {
    const s = sid && stase(sid);
    return `<header class="top kecilh sesi" ${s ? `style="background:${s.warna}"` : ''}><a href="#/sesi">←</a>
      <div><h2>${s ? s.kode + ' ' + esc(s.nama) + ' · ' + PERAN[peran] : 'Koordinator'}</h2><small>Sesi ${esc(code)} · <span id="stat">${esc(Sync.status())}</span></small></div></header>`;
  }

  let unsub = null, pendingDraw = null;
  document.addEventListener('focusout', () => { if (pendingDraw) { const f = pendingDraw; pendingDraw = null; setTimeout(f, 0); } });
  function pageSesiRole(code, peran, sid) {
    if (Sync.code() !== code) Sync.join(code, `${store.get('osce-nama', '?')} (${PERAN[peran]}${sid ? ' ' + stase(sid).kode : ''})`);
    else Sync.setWho(`${store.get('osce-nama', '?')} (${PERAN[peran]}${sid ? ' ' + stase(sid).kode : ''})`);
    keepAwake();
    const draw = () => {
      const fokus = document.activeElement && document.activeElement.id;
      const scrollY = window.scrollY;
      if (peran === 'koor') viewKoor(code);
      else if (peran === 'kandidat') viewKandidat(code, sid);
      else if (peran === 'pasien') viewPasien(code, sid);
      else viewPenguji(code, sid);
      if (fokus && document.getElementById(fokus)) { const el = document.getElementById(fokus); el.focus(); if (el.setSelectionRange && el.value != null) try { el.setSelectionRange(el.value.length, el.value.length); } catch (e) {} }
      window.scrollTo(0, scrollY);
      tick();
    };
    if (unsub) unsub();
    unsub = Sync.on(() => {
      // jangan gambar ulang saat sedang mengetik
      const a = document.activeElement;
      if (a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && a.type === 'text'))) { pendingDraw = draw; const st = $('#stat'); if (st) st.textContent = Sync.status(); return; }
      draw();
    });
    draw();
  }

  function timerBlok(sid, kontrol) {
    return `<div class="kartu timerbox"><div class="timer" data-timer="${sid}" data-bunyi="1">--:--</div>
      ${kontrol ? `<div class="row"><button class="btn utama" data-tm="mulai">▶ Mulai</button><button class="btn" data-tm="jeda">⏸ Jeda</button><button class="btn" data-tm="reset">↺ Reset</button></div>` : ''}</div>`;
  }
  function pasangTimer(sid) { app.querySelectorAll('[data-tm]').forEach((el) => el.onclick = () => timerAksi(sid, el.dataset.tm)); }

  function viewKandidat(code, sid) {
    const sc = soalSesi(sid), kd = kandidatOf(sid);
    app.innerHTML = headerSesi(code, 'kandidat', sid) + timerBlok(sid, false) +
      (kd ? `<div class="kartu"><div class="lbl">Kandidat</div><div class="nama-besar">${esc(kd)}</div></div>` : '') +
      (sc ? `<div class="kartu soal" style="border-left-color:${stase(sid).warna}"><div class="lbl">Soal</div><p class="soal-teks besar">${esc(sc.soal)}</p></div>`
        : `<div class="kartu"><p>Menunggu penguji/koordinator mengacak soal...</p></div>`);
  }
  function viewPasien(code, sid) {
    const sc = soalSesi(sid);
    let isi = '';
    if (!sc) isi = '<div class="kartu"><p>Menunggu soal diacak...</p></div>';
    else {
      const probandus = !sc.sp;
      isi = blokIdentitas(sc) + (sc.idn ? blokEmosi(sc) : '') + (probandus
        ? `<div class="kartu"><div class="lbl">Peranmu</div><p>Kamu jadi <b>probandus</b>. Ikuti instruksi kandidat. Pakai identitas di atas saat ditanya nama/usia/pekerjaan/alamat.</p></div>` + (sc.dataPenguji ? `<div class="kartu kecil"><p>Angka hasil ukur dipegang penguji.</p></div>` : '')
        : blokSP(sc));
    }
    app.innerHTML = headerSesi(code, 'pasien', sid) + timerBlok(sid, false) + isi;
  }
  function viewPenguji(code, sid) {
    const sc = soalSesi(sid), s = stase(sid), c = cfgSesi();
    const scState = Sync.get('sc:' + sid) || {};
    const cocok = sc && scState.seed === sc.seed;
    const skor = cocok ? scState.s || {} : {};
    const prof = cocok ? scState.prof : null;
    const kd = kandidatOf(sid);
    const tab = store.get('osce-tab-' + sid, 'cl');
    const dariSaya = Sync.keys('res:').map((k) => Sync.get(k)).filter((r) => r && r.sid === sid && r.ronde === c.ronde && r.seed === (sc && sc.seed));
    app.innerHTML = headerSesi(code, 'penguji', sid) + timerBlok(sid, true) + `
      <div class="kartu"><div class="row"><label class="grow">Kandidat (ronde ${c.ronde + 1})<input id="kdIn" value="${esc(kd)}" placeholder="nama kandidat"></label></div>
        <div class="row"><button class="btn" id="acak">🎲 Acak soal</button>
        <select id="pilihSoal"><option value="">— pilih soal tertentu —</option>${s.keys().map((k) => `<option value="${esc(k)}" ${sc && sc.key === k ? 'selected' : ''}>${esc(s.label(k))}</option>`).join('')}</select></div></div>` +
      (!sc ? '<div class="kartu"><p>Belum ada soal. Tekan "Acak soal".</p></div>' : `
      <div class="kartu soal" style="border-left-color:${s.warna}"><div class="lbl">Soal kandidat · ${esc(sc.judul)}</div><p class="soal-teks">${esc(sc.soal)}</p></div>
      <div class="tabs"><button class="${tab === 'cl' ? 'on' : ''}" data-tab="cl">Checklist & nilai</button><button class="${tab === 'sk' ? 'on' : ''}" data-tab="sk">Skenario lengkap</button></div>
      ${tab === 'sk' ? blokIdentitas(sc) + blokEmosi(sc) + blokSP(sc) + blokKunci(sc) : `
      <div class="kartu nilai"><div>Nilai sementara: <b class="angka">${nilai(sc.items, skor)}</b></div><div class="kecil">0 = tidak/salah · 1 = belum sempurna · 2 = sempurna</div></div>
      ${blokChecklist(sc, skor, true)}
      <div class="kartu"><div class="lbl">Profesionalisme (0-4)</div><div class="row">${[0, 1, 2, 3, 4].map((n) => `<button class="sk ${prof === n ? 'on s2' : ''}" data-prof="${n}">${n}</button>`).join('')}</div>
        <label>Catatan / umpan balik<textarea id="catatan" rows="3">${esc(cocok ? scState.note || '' : '')}</textarea></label>
        <button class="btn utama lebar" id="simpan">💾 Simpan nilai${kd ? ' untuk ' + esc(kd) : ''}</button>
        ${dariSaya.length ? `<p class="ok">✔ Tersimpan ${dariSaya.length}x untuk soal ini (terakhir: ${esc(dariSaya[dariSaya.length - 1].kandidat || '-')}, ${dariSaya[dariSaya.length - 1].nilai})</p>` : ''}</div>`}`);
    pasangTimer(sid);
    $('#kdIn').onchange = (e) => Sync.set('kd:' + sid, { r: c.ronde, nama: e.target.value.trim() });
    $('#acak').onclick = () => { if (!sc || confirm('Acak soal baru? Checklist yang sedang diisi akan dikosongkan.')) acakSesi(sid); };
    $('#pilihSoal').onchange = (e) => { if (e.target.value) Sync.setMany({ ['st:' + sid]: { key: e.target.value, seed: newSeed() }, ['sc:' + sid]: null }); };
    app.querySelectorAll('[data-tab]').forEach((el) => el.onclick = () => { store.set('osce-tab-' + sid, el.dataset.tab); viewPenguji(code, sid); tick(); });
    if (!sc) return;
    const simpanSc = (patch) => { const cur = Sync.get('sc:' + sid) || {}; const base = cur.seed === sc.seed ? cur : { seed: sc.seed, s: {} }; Sync.set('sc:' + sid, Object.assign({}, base, patch)); };
    app.querySelectorAll('.sk[data-i]').forEach((el) => el.onclick = () => { const s2 = Object.assign({}, skor, { [el.dataset.i]: +el.dataset.n }); simpanSc({ s: s2 }); });
    app.querySelectorAll('[data-prof]').forEach((el) => el.onclick = () => simpanSc({ prof: +el.dataset.prof }));
    const cat = $('#catatan'); if (cat) cat.onchange = () => simpanSc({ note: cat.value });
    const btn = $('#simpan');
    if (btn) btn.onclick = () => {
      const belum = sc.items.filter((it, i) => !it.g && !it.na && skor[i] == null).length;
      if (belum && !confirm(`${belum} item belum dinilai (dihitung 0). Simpan?`)) return;
      const id = Date.now() + '-' + Math.random().toString(36).slice(2, 6);
      Sync.set('res:' + id, { id, t: Date.now(), ronde: c.ronde, sid, kandidat: $('#kdIn').value.trim(), soal: sc.judul, key: sc.key, seed: sc.seed, nilai: nilai(sc.items, skor), prof: prof == null ? '' : prof, note: (cat && cat.value) || '', penguji: store.get('osce-nama', ''), skor });
    };
  }

  function viewKoor(code) {
    const c = cfgSesi();
    const hasil = Sync.keys('res:').map((k) => Sync.get(k)).filter(Boolean).sort((a, b) => a.t - b.t);
    const peserta = [...new Set([...c.peserta.filter(Boolean), ...hasil.map((r) => r.kandidat).filter(Boolean)])];
    const sel = (p, sid) => { const r = hasil.filter((x) => x.kandidat === p && x.sid === sid); return r.length ? r[r.length - 1].nilai : ''; };
    const online = Sync.peers();
    app.innerHTML = headerSesi(code, 'koor') + `
      <div class="kartu"><div class="lbl">Pengaturan</div>
        <label>Durasi per stase (menit)<input id="dur" type="number" min="1" max="60" value="${esc(c.dur)}"></label>
        <label>Peserta kelompok, urut (1 nama per baris; dipakai untuk rotasi)<textarea id="peserta" rows="6" placeholder="Nama 1&#10;Nama 2&#10;...">${esc(c.peserta.join('\n'))}</textarea></label>
        <p class="kecil">Rotasi: tiap ronde, kandidat pindah ke stase berikutnya (101 → 102 → ... → 106 → 101).</p></div>
      <div class="kartu"><div class="lbl">Kontrol semua stase · Ronde ${c.ronde + 1}</div>
        <div class="row wrap"><button class="btn" id="acakSemua">🎲 Acak soal semua stase</button><button class="btn utama" id="mulaiSemua">▶ Mulai semua</button><button class="btn" id="jedaSemua">⏸ Jeda semua</button><button class="btn" id="resetSemua">↺ Reset timer</button><button class="btn utama" id="ronde">⏭ Ronde berikutnya</button><button class="btn" id="bel">🔔 Bunyikan bel</button></div>
        <p class="kecil">"Ronde berikutnya" = rotasi kandidat + acak soal baru + reset timer.</p></div>
      <div class="kartu"><table class="tabel"><tr><th>Stase</th><th>Soal</th><th>Kandidat</th><th>Timer</th></tr>
        ${STASE.map((s) => { const sc = soalSesi(s.id); return `<tr><td><span class="dot" style="background:${s.warna}"></span>${s.kode} ${esc(s.nama)}</td><td>${sc ? esc(s.label(sc.key)) : '<i>belum</i>'}</td><td>${esc(kandidatOf(s.id) || '-')}</td><td class="timer kecil" data-timer="${s.id}" data-bunyi="1"></td></tr>`; }).join('')}</table></div>
      <div class="kartu"><div class="lbl">Rekap nilai (${hasil.length} tersimpan)</div>
        ${peserta.length ? `<div class="scroll"><table class="tabel"><tr><th>Peserta</th>${STASE.map((s) => `<th>${s.kode}</th>`).join('')}<th>Rata²</th></tr>
          ${peserta.map((p) => { const v = STASE.map((s) => sel(p, s.id)); const ada = v.filter((x) => x !== ''); return `<tr><td>${esc(p)}</td>${v.map((x) => `<td class="${x === '' ? '' : x >= 75 ? 'lulus' : 'kurang'}">${x}</td>`).join('')}<td><b>${ada.length ? Math.round(ada.reduce((a, b) => a + b, 0) / ada.length) : ''}</b></td></tr>`; }).join('')}</table></div>` : '<p class="kecil">Belum ada nilai.</p>'}
        <div class="row"><button class="btn" id="csv">⬇ Unduh CSV</button></div></div>
      <div class="kartu"><div class="lbl">Perangkat online (${online.length})</div><ul class="kecil">${online.map((w) => `<li>${esc(w)}</li>`).join('') || '<li>—</li>'}</ul></div>`;
    const simpanCfg = () => Sync.set('cfg', Object.assign({}, c, { dur: Math.max(1, +$('#dur').value || 10), peserta: $('#peserta').value.split('\n').map((x) => x.trim()).filter(Boolean) }));
    $('#dur').onchange = simpanCfg; $('#peserta').onchange = simpanCfg;
    $('#acakSemua').onclick = () => STASE.forEach((s) => acakSesi(s.id));
    const semua = (aksi) => { const obj = {}, now = Date.now(), d = durMs(); STASE.forEach((s) => { const tm = Sync.get('tm:' + s.id) || { st: 'idle', dur: d }; if (aksi === 'mulai') obj['tm:' + s.id] = { st: 'run', end: now + (tm.st === 'pause' ? tm.rem : tm.dur), dur: tm.dur }; if (aksi === 'jeda') obj['tm:' + s.id] = { st: 'pause', rem: remaining(tm), dur: tm.dur }; if (aksi === 'reset') obj['tm:' + s.id] = { st: 'idle', dur: d }; }); Sync.setMany(obj); };
    $('#mulaiSemua').onclick = () => { semua('mulai'); beep(1); };
    $('#jedaSemua').onclick = () => semua('jeda');
    $('#resetSemua').onclick = () => semua('reset');
    $('#bel').onclick = () => beep(3, 990);
    $('#ronde').onclick = () => { if (!confirm('Lanjut ke ronde berikutnya? Kandidat dirotasi dan soal diacak ulang.')) return; Sync.set('cfg', Object.assign({}, c, { ronde: c.ronde + 1 })); STASE.forEach((s) => acakSesi(s.id)); semua('reset'); };
    $('#csv').onclick = () => {
      const rows = [['waktu', 'ronde', 'stase', 'kandidat', 'soal', 'nilai', 'profesionalisme', 'penguji', 'catatan']].concat(hasil.map((r) => [new Date(r.t).toLocaleString('id-ID'), r.ronde + 1, stase(r.sid).kode + ' ' + stase(r.sid).nama, r.kandidat, r.soal, r.nilai, r.prof, r.penguji, r.note]));
      const csv = rows.map((r) => r.map((x) => '"' + String(x == null ? '' : x).replace(/"/g, '""') + '"').join(',')).join('\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' })); a.download = `rekap-osce-${code}.csv`; a.click();
    };
  }

  // ---------- router ----------
  function route() {
    const h = decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/').filter(Boolean);
    if (unsub && h[0] !== 's') { unsub(); unsub = null; }
    window.scrollTo(0, 0);
    if (!h.length) return pageHome();
    if (h[0] === 'acak') return pageAcak();
    if (h[0] === 'bank') return pageBank(h[1], h[2]);
    if (h[0] === 'sesi') return pageSesi();
    if (h[0] === 's' && h[1] && h[2]) {
      if (h[2] !== 'koor' && !stase(h[3])) return pageSesi();
      return pageSesiRole(h[1], h[2], h[3]);
    }
    pageHome();
  }
  window.addEventListener('hashchange', route);
  route();
})();
