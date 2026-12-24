// Latihan antropometri: logika perhitungan WHO (murni, tanpa DOM, bisa dites di Node).
// Dipindahkan dari artifact "Latihan Antropometri WHO". Semua nama dibungkus di sini; yang keluar hanya window.AntroWHO.
// Data: tabel LMS resmi WHO (paket anthro WHO) untuk 0–5 th, WHO 2007 untuk 5–19 th.
(function () {
'use strict';
var W = null;
function setData(d) { W = d; }

var DAY_MS = 86400000;
var DAYS_PER_MONTH = 30.4375;
var MAX_TAB = 1826;          // hari terakhir tabel WHO 2006 (60 bulan)
var MAX_0_5 = 1856;          // masih 60 bulan penuh
var MIN_5_19 = 1857;         // 61 bulan
var MAX_5_19 = 6939;         // < 228 bulan (19 tahun)
var IDX = ['bfa', 'wfa', 'lfa', 'wfl'];
var IDX_NAME = { bfa: 'IMT/U', wfa: 'BB/U', lfa: 'PB/U atau TB/U', wfl: 'BB/PB atau BB/TB' };
var NA = 'Tidak berlaku';

// ---- LMS ----
function lmsValue(L, M, S, z) {
  if (L === 1 || Math.abs(z) <= 3) return M * Math.pow(1 + L * S * z, 1 / L);
  var sg = Math.sign(z);
  var sd3 = M * Math.pow(1 + L * S * 3 * sg, 1 / L), sd2 = M * Math.pow(1 + L * S * 2 * sg, 1 / L);
  return sd3 + (z - 3 * sg) * Math.abs(sd3 - sd2);
}
// restricted = koreksi WHO di luar ±3 SD (untuk indeks berbasis berat)
function lmsZ(X, L, M, S, noRestrict) {
  var z = (Math.pow(X / M, L) - 1) / (L * S);
  var r = { raw: z, z: z, restricted: false };
  if (noRestrict) return r;
  if (z > 3) {
    var sd3 = M * Math.pow(1 + 3 * L * S, 1 / L), sd2 = M * Math.pow(1 + 2 * L * S, 1 / L);
    r.z = 3 + (X - sd3) / (sd3 - sd2); r.restricted = true; r.sd3 = sd3; r.sd2 = sd2;
  } else if (z < -3) {
    var n3 = M * Math.pow(1 - 3 * L * S, 1 / L), n2 = M * Math.pow(1 - 2 * L * S, 1 / L);
    r.z = -3 + (X - n3) / (n2 - n3); r.restricted = true; r.sd3 = n3; r.sd2 = n2;
  }
  return r;
}
function interp(arr, x) {
  var i = Math.max(0, Math.min(arr.length - 1, Math.floor(x)));
  var f = i >= arr.length - 1 ? 0 : x - i, a = arr[i], b = arr[Math.min(arr.length - 1, i + 1)];
  return a.map(function (v, k) { return v + (b[k] - v) * f; });
}
function sk(sex) { return sex === 'L' ? 'm' : 'f'; }

// LMS menurut umur. ind: bfa | wfa | lfa. 0–5 th per hari; 5–19 th (bfa) per bulan.
function ageLMS(ind, sex, ageDays, monthsOnly) {
  var k = sk(sex);
  if (ageDays <= MAX_0_5) {
    var d = monthsOnly ? Math.round(Math.floor(ageDays / DAYS_PER_MONTH) * DAYS_PER_MONTH) : ageDays;
    d = Math.max(0, Math.min(MAX_TAB, d));
    var r = W[(ind === 'bfa' ? 'b' : ind === 'wfa' ? 'w' : 'l') + k][d];
    return ind === 'lfa' ? { L: 1, M: r[0], S: r[1], ref: 'day', at: d } : { L: r[0], M: r[1], S: r[2], ref: 'day', at: d };
  }
  var months = ageDays / DAYS_PER_MONTH;
  if (monthsOnly) months = Math.floor(months);
  if (ind === 'lfa') { var h = interp(W['H' + k], months - 60); return { L: 1, M: h[0], S: h[1], ref: 'month', at: months }; }
  var v = interp(W['B' + k], months - 60);
  return { L: v[0], M: v[1], S: v[2], ref: 'month', at: months };
}
// LMS BB menurut PB (WFL, 45–110 cm) atau TB (WFH, 65–120 cm)
function wflLMS(sex, len, wfh, step) {
  var start = wfh ? 65 : 45, end = wfh ? 120 : 110;
  var x = step ? Math.round(len / step) * step : len;
  if (x < start - 1e-9 || x > end + 1e-9) return null;
  var v = interp(W[(wfh ? 'fh' : 'fl') + sk(sex)], (x - start) * 10);
  return { L: v[0], M: v[1], S: v[2], at: x, table: wfh ? 'WFH' : 'WFL' };
}
// Untuk grafik (m = bulan)
function lmsAtMonth(ind, sex, band, m) {
  if (band === '5-19') return ageLMS(ind, sex, Math.round(m * DAYS_PER_MONTH));
  var d = Math.min(MAX_TAB, Math.round(m * DAYS_PER_MONTH));
  if (band === '2-5') d = Math.max(731, d); else d = Math.min(730, d);
  return ageLMS(ind, sex, d);
}

// ---- Kategori (Permenkes 2/2020, istilah WHO) ----
function C(en, id_, lo, hi, loIn, hiIn) { return { en: en, id_: id_, lo: lo, hi: hi, loIn: loIn, hiIn: hiIn }; }
// lo/hi batas; loIn/hiIn = batas termasuk
var CATS = {
  bfa05: [C('Severely wasted', 'Gizi buruk', -99, -3, 0, 0), C('Wasted', 'Gizi kurang', -3, -2, 1, 0), C('Normal', 'Gizi baik', -2, 1, 1, 1),
    C('Possible risk of overweight', 'Berisiko gizi lebih', 1, 2, 0, 1), C('Overweight', 'Gizi lebih', 2, 3, 0, 1), C('Obese', 'Obesitas', 3, 99, 0, 0)],
  bfa519: [C('Severely thinness', 'Gizi buruk', -99, -3, 0, 0), C('Thinness', 'Gizi kurang', -3, -2, 1, 0), C('Normal', 'Gizi baik', -2, 1, 1, 1),
    C('Overweight', 'Gizi lebih', 1, 2, 0, 1), C('Obese', 'Obesitas', 2, 99, 0, 0)],
  wfa: [C('Severely underweight', 'Berat badan sangat kurang', -99, -3, 0, 0), C('Underweight', 'Berat badan kurang', -3, -2, 1, 0),
    C('Normal', 'Berat badan normal', -2, 1, 1, 1), C('Risiko berat badan lebih', 'Risiko berat badan lebih', 1, 99, 0, 0)],
  lfa: [C('Severely stunted', 'Sangat pendek', -99, -3, 0, 0), C('Stunted', 'Pendek', -3, -2, 1, 0), C('Normal', 'Normal', -2, 3, 1, 1), C('Tinggi', 'Tinggi', 3, 99, 0, 0)],
  // IMT dewasa: klasifikasi Asia-Pasifik, sama dengan kunci soal 5.1 di data-soal.js
  adult: [C('BB kurang', '', -99, 18.5, 0, 0), C('Normal', '', 18.5, 23, 1, 0), C('BB lebih', '', 23, 25, 1, 0),
    C('Obesitas I', '', 25, 30, 1, 0), C('Obesitas II', '', 30, 999, 1, 0)]
};
CATS.wfl = CATS.bfa05;
var CUTS = { bfa05: [-3, -2, 1, 2, 3], bfa519: [-3, -2, 1, 2], wfa: [-3, -2, 1], lfa: [-3, -2, 3], wfl: [-3, -2, 1, 2, 3], adult: [18.5, 23, 25, 30] };
function catKey(ind, chart) { return chart === 'dewasa' ? 'adult' : ind === 'bfa' ? (chart === '5-19' ? 'bfa519' : 'bfa05') : ind; }
function inCat(c, v) { return (v > c.lo || (c.loIn && v === c.lo)) && (v < c.hi || (c.hiIn && v === c.hi)); }
function categorize(key, v) {
  var cs = CATS[key];
  // buang galat pecahan biner supaya IMT tepat di batas (mis. 64 / 1,6² = 25) tidak jatuh ke kategori bawahnya
  if (key === 'adult') v = Math.round(v * 1e9) / 1e9;
  for (var i = 0; i < cs.length; i++) if (inCat(cs[i], v)) return cs[i];
  return null;
}
function rangeText(c, adult) {
  var f = function (x) { return (x < 0 ? '−' : '+') + Math.abs(x) + ' SD'; };
  if (adult) return c.lo < 0 ? '< 18,5' : c.hi > 100 ? '≥ 30' : String(c.lo).replace('.', ',') + ' – ' + String(c.hi - 0.1).replace('.', ',');
  if (c.lo === -99) return '< ' + f(c.hi);
  if (c.hi === 99) return '> ' + f(c.lo);
  return (c.loIn ? '' : '> ') + f(c.lo) + ' s.d. ' + (c.hiIn ? '' : '< ') + f(c.hi);
}
// Pilihan kategori per indeks. Anak: kelompok 0–5 dan 5–19 tahun dicampur supaya kelompok umurnya tidak bocor.
// Dewasa dipisah: judul kasusnya sudah "IMT dewasa", dan "Overweight" anak mudah tertukar dengan "BB lebih" dewasa.
function catOptions(ind, adult) {
  if (adult) return CATS.adult.map(function (c) { return c.en; });
  if (ind === 'bfa') return ['Severely wasted', 'Wasted', 'Severely thinness', 'Thinness', 'Normal', 'Possible risk of overweight', 'Overweight', 'Obese'];
  return CATS[ind].map(function (c) { return c.en; });
}

// ---- Tanggal & umur ----
function dayNum(y, m, d) { return Math.round(Date.UTC(y, m - 1, d) / DAY_MS); }
function fromDayNum(n) { var dt = new Date(n * DAY_MS); return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() }; }
function daysInMonth(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
function calendarAge(birthN, measN) {
  var b = fromDayNum(birthN), e = fromDayNum(measN);
  var months = (e.y - b.y) * 12 + (e.m - b.m);
  if (e.d < b.d) months--;
  var ty = b.y + Math.floor((b.m - 1 + months) / 12), tm = ((b.m - 1 + months) % 12) + 1;
  var td = Math.min(b.d, daysInMonth(ty, tm));
  return { months: months, years: Math.floor(months / 12), mo: months % 12, days: measN - dayNum(ty, tm, td) };
}
function bandForDays(d) { return d <= 730 ? '0-2' : d <= MAX_0_5 ? '2-5' : d <= MAX_5_19 ? '5-19' : 'dewasa'; }

// ---- Acak ----
function makeRng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function randn(r) { var u = 1 - r(), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function uni(r, a, b) { return a + (b - a) * r(); }
function pick(r, arr) { return arr[Math.floor(r() * arr.length)]; }
function clip(x, a) { return Math.max(-a, Math.min(a, x)); }
function round1(x) { return Math.round(x * 10) / 10; }
function mean(a) { return (a[0] + a[1] + a[2]) / 3; }
function triple(r, x, kind) { return [0, 1, 2].map(function () { return round1(x + (kind === 'w' ? pick(r, [-0.1, 0, 0, 0.1]) : uni(r, -0.3, 0.3))); }); }
// rentang Z target per kategori: ambil di dalam kategori, minimal 0,1 dari batas
function zInCat(r, c) {
  var lo = c.lo === -99 ? c.hi - 1 : c.lo + 0.1, hi = c.hi === 99 ? c.lo + 1 : c.hi - 0.1;
  return uni(r, lo, hi);
}

// ---- Generator ----
// ind: 'acak' | 'bfa' | 'wfa' | 'lfa' | 'wfl' -> indeks yang ditanyakan (satu per kasus)
function generateCase(band, todayN, rng, ind) {
  var r = rng || Math.random;
  ind = ind || 'acak';
  var onlyYoung = ind !== 'acak' && ind !== 'bfa';
  if (onlyYoung && (band === '5-19' || band === 'dewasa')) band = 'acak';
  if (band === 'acak') band = pick(r, onlyYoung ? ['0-2', '2-5'] : ['0-2', '2-5', '5-19', 'dewasa']);
  var focus = band === '5-19' || band === 'dewasa' ? 'bfa' : ind === 'acak' ? pick(r, IDX) : ind;
  var sex = r() < 0.5 ? 'L' : 'P', measN = todayN;
  for (var t = 0; t < 500; t++) {
    var c = band === 'dewasa' ? genAdult(r, sex, measN) : band === '5-19' ? gen519(r, sex, measN) : gen05(r, band, sex, measN, focus);
    if (c) { c.focus = focus; return c; }
  }
  return generateCase(band, todayN, r, ind);
}
function genAdult(r, sex, measN) {
  var cat = pick(r, CATS.adult);
  var h = sex === 'L' ? 166 + 7 * clip(randn(r), 2.5) : 154 + 6 * clip(randn(r), 2.5);
  var lo = cat.lo < 0 ? 15.5 : cat.lo + 0.2, hi = cat.hi > 100 ? 46 : cat.hi - 0.3;
  var w = uni(r, lo, hi) * Math.pow(h / 100, 2);
  var c = solveCase({ band: 'dewasa', sex: sex, ageYears: Math.floor(uni(r, 19, 76)), weights: triple(r, w, 'w'), heights: triple(r, h, 'h'), measN: measN });
  var x = c.idx.bfa;
  return x.category === cat && x.categoryR === cat && okMargin(x, CUTS.adult) ? c : null;
}
function gen519(r, sex, measN) {
  var cat = pick(r, CATS.bfa519);
  var ageDays = Math.floor(uni(r, MIN_5_19, MAX_5_19 + 1));
  var hm = ageLMS('lfa', sex, ageDays), len = hm.M * (1 + hm.S * clip(randn(r), 2.5));
  var b = ageLMS('bfa', sex, ageDays), bmi = lmsValue(b.L, b.M, b.S, zInCat(r, cat));
  var c = solveCase({ band: '5-19', sex: sex, birthN: measN - ageDays, measN: measN, weights: triple(r, bmi * Math.pow(len / 100, 2), 'w'), heights: triple(r, len, 'h'), method: 'berdiri' });
  var x = c.idx.bfa;
  return x.category === cat && x.categoryR === cat && okMargin(x, CUTS.bfa519) ? c : null;
}
function gen05(r, band, sex, measN, focus) {
  var cat = pick(r, CATS[focus === 'bfa' ? 'bfa05' : focus]);
  var ageDays = band === '0-2' ? Math.floor(uni(r, 0, 731)) : Math.floor(uni(r, 731, MAX_TAB + 1));
  var tz = zInCat(r, cat); // Z target untuk indeks yang ditanyakan
  // BB/U: tinggi badan ikut berkorelasi dengan berat supaya IMT tetap realistis
  var hz = focus === 'lfa' ? tz : focus === 'wfa' ? clip(0.6 * tz + 0.8 * randn(r), 3.5) : clip(randn(r), 2.8);
  var hm = ageLMS('lfa', sex, ageDays), trueLen = hm.M * (1 + hm.S * hz);
  var method = band === '0-2' ? 'berbaring' : 'berdiri', adj = 0;
  if (r() < 0.3) { if (band === '0-2') { method = 'berdiri'; adj = -0.7; } else { method = 'berbaring'; adj = 0.7; } }
  var w, L;
  if (focus === 'wfa') { L = ageLMS('wfa', sex, ageDays); w = lmsValue(L.L, L.M, L.S, tz); }
  else if (focus === 'wfl') { L = wflLMS(sex, trueLen, band !== '0-2'); if (!L) return null; w = lmsValue(L.L, L.M, L.S, tz); }
  else { L = ageLMS('bfa', sex, ageDays); var bz = focus === 'bfa' ? tz : clip(randn(r) * 1.1, 3.5); w = lmsValue(L.L, L.M, L.S, bz) * Math.pow(trueLen / 100, 2); }
  if (w < 1.2) return null;
  var c = solveCase({ band: band, sex: sex, birthN: measN - ageDays, measN: measN, weights: triple(r, w, 'w'), heights: triple(r, trueLen + adj, 'h'), method: method });
  if (focus === 'wfl' && (!c.idx.wfl.lms || !c.idx.wfl.lmsAlt || c.idx.wfl.vR === undefined)) return null; // panjang di luar tabel BB/PB
  var f = c.idx[focus];
  if (f.category !== cat || f.categoryR !== cat || !okMargin(f, CUTS[focus === 'bfa' ? 'bfa05' : focus])) return null;
  for (var i = 0; i < IDX.length; i++) { var x = c.idx[IDX[i]]; if (x.v !== undefined && Math.abs(x.v) > 4.5) return null; } // kombinasi tak realistis
  return c;
}
function okMargin(x, cuts) {
  return cuts.every(function (k) { return Math.abs(x.v - k) >= 0.1 && Math.abs(x.vR - k) >= 0.1; });
}

// ---- Kunci jawaban ----
function solveCase(cs) {
  var out = Object.assign({}, cs);
  out.weight = mean(cs.weights); out.height = mean(cs.heights);
  out.weightR = round1(out.weight); out.heightR = round1(out.height);
  out.idx = {};
  if (cs.band === 'dewasa') {
    out.chart = 'dewasa'; out.adj = 0;
    out.usedHeight = out.height; out.usedHeightR = out.heightR;
    out.bmi = out.weight / Math.pow(out.height / 100, 2); out.bmiR = out.weightR / Math.pow(out.heightR / 100, 2);
    out.idx.bfa = { v: out.bmi, vR: out.bmiR, category: categorize('adult', out.bmi), categoryR: categorize('adult', out.bmiR) };
    return out;
  }
  var d = cs.measN - cs.birthN;
  out.ageDays = d; out.cal = calendarAge(cs.birthN, cs.measN);
  out.monthsDecimal = d / DAYS_PER_MONTH; out.monthsFloor = Math.floor(out.monthsDecimal);
  out.chart = bandForDays(d);
  var adj = 0;
  if (d <= 730 && cs.method === 'berdiri') adj = 0.7; else if (d > 730 && d <= MAX_0_5 && cs.method === 'berbaring') adj = -0.7;
  out.adj = adj;
  out.usedHeight = out.height + adj; out.usedHeightR = round1(out.heightR + adj);
  out.bmi = out.weight / Math.pow(out.usedHeight / 100, 2); out.bmiR = out.weightR / Math.pow(out.usedHeightR / 100, 2);
  var sex = cs.sex, young = out.chart !== '5-19';
  var mk = function (ind, X, XR, lms, lmsAlt, noR) {
    var key = catKey(ind, out.chart), o = { lms: lms, lmsAlt: lmsAlt };
    if (!lms) return o;
    o.zr = lmsZ(X, lms.L, lms.M, lms.S, noR);
    o.v = o.zr.z; o.vR = lmsZ(XR, lms.L, lms.M, lms.S, noR).z;
    if (lmsAlt) { o.vAlt = lmsZ(X, lmsAlt.L, lmsAlt.M, lmsAlt.S, noR).z; o.vAltR = lmsZ(XR, lmsAlt.L, lmsAlt.M, lmsAlt.S, noR).z; o.categoryAlt = categorize(key, o.vAlt); }
    o.category = categorize(key, o.v); o.categoryR = categorize(key, o.vR);
    return o;
  };
  out.idx.bfa = mk('bfa', out.bmi, out.bmiR, ageLMS('bfa', sex, d), ageLMS('bfa', sex, d, true));
  if (young) {
    out.idx.wfa = mk('wfa', out.weight, out.weightR, ageLMS('wfa', sex, d), ageLMS('wfa', sex, d, true));
    out.idx.lfa = mk('lfa', out.usedHeight, out.usedHeightR, ageLMS('lfa', sex, d), ageLMS('lfa', sex, d, true), true);
    var wfh = d > 730;
    var l1 = wflLMS(sex, out.usedHeight, wfh), l2 = wflLMS(sex, out.usedHeight, wfh, 0.5);
    var o = mk('wfl', out.weight, out.weightR, l1, l2);
    if (l1) { var lR = wflLMS(sex, out.usedHeightR, wfh); if (lR) o.vR = lmsZ(out.weightR, lR.L, lR.M, lR.S).z; o.categoryR = categorize('wfl', o.vR); }
    out.idx.wfl = o;
  } else {
    out.idx.wfa = { na: true }; out.idx.lfa = { na: true }; out.idx.wfl = { na: true };
  }
  return out;
}

// ---- Penilaian ----
function focusOf(c) { return c.focus || 'bfa'; }
// isian yang diminta untuk indeks yang ditanyakan
function neededFields(c) {
  var i = focusOf(c), adult = c.band === 'dewasa';
  return { age: !adult, weight: i !== 'lfa', height: i !== 'wfa', bmi: i === 'bfa', z: !adult };
}
function parseNum(s) {
  if (s == null) return NaN;
  s = String(s).trim().replace(/\u2212/g, '-').replace(/\s/g, '').replace(',', '.');
  if (s === '' || s === '-' || s === '+') return NaN;
  return Number(s);
}
function grade(c, ans) {
  var res = {}, near = function (a, b) { return b !== undefined && Math.abs(a - b) <= 0.1; };
  var adult = c.band === 'dewasa', f = neededFields(c);
  if (f.age) res.age = { ok: [c.cal.months, c.monthsFloor].indexOf(parseNum(ans.age)) >= 0 };
  if (f.weight) res.weight = { ok: Math.abs(parseNum(ans.weight) - c.weight) < 0.051 };
  if (f.height) res.height = { ok: Math.abs(parseNum(ans.height) - c.usedHeight) < 0.051 };
  var b = parseNum(ans.bmi);
  if (f.bmi) res.bmi = { ok: near(b, c.bmi) || near(b, c.bmiR) };
  res.chart = { ok: ans.chart === c.chart };
  [focusOf(c)].forEach(function (ind) {
    var x = c.idx[ind], cat = ans['cat_' + ind];
    if (x.na) { res['cat_' + ind] = { ok: cat === NA, na: true }; return; }
    if (!adult) {
      var z = parseNum(ans['z_' + ind]);
      var main = near(z, x.v) || near(z, x.vR), alt = near(z, x.vAlt) || near(z, x.vAltR);
      var altOk = c.chart === '5-19'; // 5–19: bulan desimal vs bulan penuh, beda kecil
      res['z_' + ind] = { ok: main || (alt && altOk), alt: !main && alt && !altOk };
    }
    res['cat_' + ind] = { ok: cat === x.category.en };
  });
  var n = 0, keys = Object.keys(res);
  keys.forEach(function (k) { if (res[k].ok) n++; });
  return { items: res, score: n, total: keys.length };
}

var API = {
  setData: setData, siap: function () { return !!W; },
  lmsValue: lmsValue, lmsZ: lmsZ, ageLMS: ageLMS, wflLMS: wflLMS, lmsAtMonth: lmsAtMonth,
  generateCase: generateCase, solveCase: solveCase, grade: grade, neededFields: neededFields, focusOf: focusOf,
  calendarAge: calendarAge, dayNum: dayNum, fromDayNum: fromDayNum, makeRng: makeRng, parseNum: parseNum,
  categorize: categorize, catOptions: catOptions, rangeText: rangeText,
  CATS: CATS, CUTS: CUTS, IDX: IDX, NA: NA
};
if (typeof module !== 'undefined' && module.exports) module.exports = API;
else window.AntroWHO = API;
})();
