// Sinkron state antar HP. State = peta kunci -> {v, t} (last-writer-wins per kunci).
// Transport: Supabase Realtime broadcast (tanpa tabel) atau BroadcastChannel (mode tes satu perangkat).
(function () {
  const listeners = new Set(), xlist = new Set();
  let store = {}, code = null, transport = null, me = Math.random().toString(36).slice(2, 8);
  let status = 'mati', peers = {};

  function persist() { if (code) try { localStorage.setItem('osce-sesi-' + code, JSON.stringify(store)); } catch (e) {} }
  function emit() { listeners.forEach((f) => f()); }
  function merge(entries) {
    let changed = false;
    for (const k in entries) {
      const e = entries[k];
      if (!store[k] || e.t > store[k].t || (e.t === store[k].t && JSON.stringify(e.v) > JSON.stringify(store[k].v))) { store[k] = e; changed = true; }
    }
    if (changed) { persist(); emit(); }
  }
  function onMsg(m) {
    if (!m || m.from === me) return;
    if (m.who) { peers[m.from] = { who: m.who, at: Date.now() }; }
    if (m.type === 'set' || m.type === 'full') merge(m.entries);
    if (m.type === 'hello') { send({ type: 'full', entries: store }); }
    if (m.type === 'ping') emit();
    if (m.type === 'x' && (!m.to || m.to === me)) xlist.forEach((f) => f(m.x, m.d || {}, m.from));
  }
  let myWho = '';
  function send(m) { m.from = me; m.who = myWho; if (transport) transport.send(m); }

  function localTransport(c) {
    const bc = new BroadcastChannel('osce-' + c);
    bc.onmessage = (ev) => onMsg(ev.data);
    status = 'tes (1 perangkat)';
    setTimeout(() => { send({ type: 'hello' }); emit(); }, 50);
    return { send: (m) => bc.postMessage(m), close: () => bc.close() };
  }
  function supaTransport(c, cfg) {
    const client = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, { realtime: { params: { eventsPerSecond: 20 } } });
    const ch = client.channel('osce-' + c, { config: { broadcast: { self: false, ack: false } } });
    ch.on('broadcast', { event: 'm' }, ({ payload }) => onMsg(payload));
    status = 'menyambung...';
    ch.subscribe((s) => {
      status = s === 'SUBSCRIBED' ? 'online' : s === 'CHANNEL_ERROR' || s === 'TIMED_OUT' ? 'gagal tersambung' : s === 'CLOSED' ? 'terputus' : s;
      if (s === 'SUBSCRIBED') send({ type: 'hello' });
      emit();
    });
    // detak tiap 20 dtk supaya daftar perangkat online tetap segar
    const hb = setInterval(() => send({ type: 'ping' }), 20000);
    return { send: (m) => ch.send({ type: 'broadcast', event: 'm', payload: m }), close: () => { clearInterval(hb); client.removeChannel(ch); } };
  }

  window.Sync = {
    join(c, who) {
      if (transport) transport.close();
      code = c; myWho = who || ''; peers = {};
      try { store = JSON.parse(localStorage.getItem('osce-sesi-' + c) || '{}'); } catch (e) { store = {}; }
      const cfg = window.OSCE_CONFIG || {};
      transport = cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase ? supaTransport(c, cfg) : localTransport(c);
      emit();
    },
    setWho(w) { myWho = w; send({ type: 'ping' }); },
    leave() { if (transport) transport.close(); transport = null; code = null; status = 'mati'; },
    get(k, d) { return store[k] ? store[k].v : d; },
    keys(prefix) { return Object.keys(store).filter((k) => k.startsWith(prefix)); },
    set(k, v) { const e = { v, t: Math.max(Date.now(), (store[k] ? store[k].t : 0) + 1) }; store[k] = e; persist(); send({ type: 'set', entries: { [k]: e } }); emit(); },
    setMany(obj) { let t = Date.now(); for (const k in obj) if (store[k]) t = Math.max(t, store[k].t + 1); const entries = {}; for (const k in obj) { entries[k] = { v: obj[k], t }; store[k] = entries[k]; } persist(); send({ type: 'set', entries }); emit(); },
    on(f) { listeners.add(f); return () => listeners.delete(f); },
    // pesan langsung (tidak disimpan), mis. untuk menyamakan jam antar perangkat
    kirim(x, d, to) { send({ type: 'x', x, d, to }); },
    onPesan(f) { xlist.add(f); return () => xlist.delete(f); },
    id: () => me,
    status: () => status,
    code: () => code,
    peers: () => Object.values(peers).filter((p) => Date.now() - p.at < 60000).map((p) => p.who),
    mode: () => ((window.OSCE_CONFIG || {}).SUPABASE_URL ? 'supabase' : 'tes'),
  };
})();
