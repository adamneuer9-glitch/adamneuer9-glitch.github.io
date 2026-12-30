/* Wspólna gra poza Claude: pokój z kodem w linku, telefony łączą się bezpośrednio (PeerJS / WebRTC).
   Pierwsza osoba w pokoju jest pośrednikiem, pozostałe łączą się z nią. Gdy wyjdzie, jej rolę przejmuje inna. */
'use strict';
window.POKOJ = (() => {
  const AB = 'ABCDEFGHJKLMNPRSTUWXYZ23456789', PRE = 'ferajna-pw-', MAX = 8, BIG = 6000, okc = c => typeof c === 'string' && /^[A-Z0-9]{5}$/.test(c);
  const rnd = n => [...crypto.getRandomValues(new Uint32Array(n))].map(v => AB[v % AB.length]).join(''), me = rnd(12), LS = { get(k) { try { return localStorage[k]; } catch { return null; } }, set(k, v) { try { localStorage[k] = v; } catch { } } };
  const url = (new URLSearchParams(location.search).get('p') || '').toUpperCase(), sw = (LS.get('fer_zmiana') || '').split('>'); // zmiana>: kod z linku podmieniony ręcznie
  let code = okc(url) ? sw[0] === url && okc(sw[1]) ? sw[1] : url : okc(LS.get('fer_pokoj')) ? LS.get('fer_pokoj') : rnd(5); LS.set('fer_pokoj', code);
  const link = () => { const u = new URL(location.href); u.search = '?p=' + code; u.hash = ''; return u.href; }; if (!okc(url)) try { history.replaceState(null, '', link()); } catch { }
  const all = new Map([[me, { peer: me, sameTab: true, kind: 'viewer', presence: {} }]]), conns = new Map(); // conns: połączenie -> { id, t }
  let peer = null, host = false, up = null, upT = 0, mine = {}, q = 0, cb = null, gen = 0, state = 'szukam', timer = 0, onst = null;
  const st = s => { state = s; onst?.(); }, emit = (joined, updated, left) => { cb?.({ joined, updated, left }); };
  const gone = id => { const p = all.get(id); if (!p || id === me) return; all.delete(id); emit([], [], [p]); }, clear = () => { for (const id of [...all.keys()]) gone(id); };
  const put = (id, n, s) => { if (id === me || typeof n !== 'number' || !s || typeof s !== 'object') return false; const o = all.get(id); if (o) { if (n <= o.q) return false; o.q = n; o.presence = s; emit([], [o], []); } else { if (all.size >= MAX) return false; const p = { peer: id, sameTab: false, kind: 'viewer', presence: s, q: n }; all.set(id, p); emit([p], [], []); } return true; };
  const tx = (c, m) => { try { if (c.open && (c.dataChannel?.bufferedAmount || 0) < 6e4) c.send(m); } catch { } }, cast = (m, x) => { if (host) { for (const c of conns.keys()) if (c !== x) tx(c, m); } else if (up) tx(up, m); };
  const good = m => m && typeof m === 'object' && typeof m.i === 'string' && /^[A-Z0-9]{12}$/.test(m.i) && JSON.stringify(m).length < BIG;
  const lose = c => { const o = conns.get(c); if (!o) return; conns.delete(c); try { c.close(); } catch { } if (o.id) { gone(o.id); cast({ i: o.id, x: 1 }); } };
  const again = (ms = 900) => { const g = ++gen; clearTimeout(timer); const p = peer; peer = null; up = null; host = false; for (const c of [...conns.keys()]) try { c.close(); } catch { } conns.clear(); try { p?.destroy(); } catch { } clear(); if (state === 'jest') st('szukam'); timer = setTimeout(() => { if (g === gen) claim(); }, ms + Math.random() * 900); };
  const opt = () => ({ debug: 0, ...(window.POKOJ_CFG || {}) });
  /* rozmowa głosowa: kto włączy mikrofon, dzwoni do każdego w pokoju; słuchać może każdy, bez zgody na mikrofon */
  const glos = { on: null, out: new Map(), ins: new Map(), ctx: null,
    async start(ctx) { this.ctx = ctx; if (!navigator.mediaDevices?.getUserMedia) return 'Ta przeglądarka nie obsługuje mikrofonu'; try { this.on = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { return e.name === 'NotAllowedError' ? 'Brak zgody na mikrofon. Włącz ją w ustawieniach strony' : 'Nie mogę włączyć mikrofonu'; } this.sync(); return ''; },
    stop() { this.on?.getTracks().forEach(t => t.stop()); this.on = null; for (const c of this.out.values()) try { c.close(); } catch { } this.out.clear(); },
    sync() { if (!this.on || !peer?.open) return; const L = new Set([...all.values()].filter(p => p.peer !== me && (!this.only || p.peer === this.only)).map(p => p.presence?.pid).filter(v => typeof v === 'string' && !this.hold && /^[\w-]{4,60}$/.test(v))); for (const [k, c] of this.out) if (!L.has(k) || c.p !== peer || c.dead) { try { c.close(); } catch { } this.out.delete(k); } for (const k of L) if (!this.out.has(k)) { const c = peer.call(k, this.on); if (!c) continue; c.p = peer; c.on('close', () => { c.dead = 1; }); c.on('error', () => { c.dead = 1; }); this.out.set(k, c); } },
    ring(c) { if (![...all.values()].some(p => p.presence?.pid === c.peer) || this.ins.size > MAX) return c.close(); c.on('stream', st => { if (this.ins.has(c)) return; const a = new Audio(); a.srcObject = st; a.playsInline = true; this.ins.set(c, a); a.play().catch(() => { const go = () => { a.play().catch(() => { }); removeEventListener('pointerup', go); }; addEventListener('pointerup', go); }); }); const end = () => { const a = this.ins.get(c); if (a) { a.pause(); a.srcObject = null; this.ins.delete(c); } }; c.on('close', end); c.on('error', end); c.answer(); } };
  // próba objęcia pokoju; zajęty kod oznacza, że ktoś już w nim jest
  function claim() {
    const g = ++gen; if (typeof Peer === 'undefined') return st('brak'); const p = peer = new Peer(PRE + code, opt()), live = () => g === gen; p.on('call', c => glos.ring(c)); const lim = setTimeout(() => { if (live() && !host) { st('brak'); again(6000); } }, 12000);
    p.on('open', () => { if (!live()) return p.destroy(); clearTimeout(lim); host = true; st('jest'); });
    p.on('connection', c => { if (!live() || conns.size >= MAX - 1) return c.close(); conns.set(c, { id: null, t: Date.now() });
      c.on('open', () => { for (const o of all.values()) if (o.peer !== me) tx(c, { i: o.peer, n: o.q, s: o.presence }); beat(c); });
      c.on('data', m => { const o = conns.get(c); if (!o || !good(m)) return; if (!o.id) { if (m.i === me || [...conns.values()].some(v => v.id === m.i)) { const old = [...conns].find(([, v]) => v.id === m.i); if (!old) return; conns.delete(old[0]); try { old[0].close(); } catch { } } o.id = m.i; } if (m.i !== o.id) return; o.t = Date.now(); if (m.s && put(m.i, m.n, m.s)) cast({ i: m.i, n: m.n, s: m.s }, c); });
      c.on('close', () => lose(c)); c.on('error', () => lose(c)); });
    p.on('disconnected', () => { if (live() && host) setTimeout(() => { if (live() && p.disconnected && !p.destroyed) try { p.reconnect(); } catch { again(); } }, 1500); });
    p.on('error', e => { if (!live()) return; clearTimeout(lim); if (e.type === 'unavailable-id') return host ? again() : enter(); if (host && (e.type === 'peer-unavailable' || e.type === 'webrtc')) return; if (host && conns.size && e.type === 'network') return; st('brak'); again(6000); });
  }
  function enter() {
    const g = ++gen, live = () => g === gen; try { peer?.destroy(); } catch { } const p = peer = new Peer(opt()); host = false; p.on('call', c => glos.ring(c)); const lim = setTimeout(() => { if (live() && !up?.open) again(); }, 12000);
    p.on('open', () => { if (!live()) return p.destroy(); const c = up = p.connect(PRE + code, { serialization: 'json', reliable: true });
      c.on('open', () => { if (!live()) return; clearTimeout(lim); upT = Date.now(); st('jest'); beat(c); });
      c.on('data', m => { if (!live()) return; upT = Date.now(); if (!good(m)) return; if (m.x) gone(m.i); else if (m.s) put(m.i, m.n, m.s); });
      c.on('close', () => { if (live()) again(300); }); c.on('error', () => { if (live()) again(); }); });
    p.on('error', () => { if (live() && !up?.open) { clearTimeout(lim); again(1500); } });
  }
  const beat = c => tx(c, mine ? { i: me, n: ++q, s: mine } : { i: me });
  setInterval(() => { glos.sync(); const t = Date.now(); if (host) { for (const [c, o] of [...conns]) if (t - o.t > 15000) lose(c); } else if (up?.open && t - upT > 12000) again(300); cast(mine ? { i: me, n: ++q, s: mine } : { i: me }); }, 2000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (host && peer?.disconnected && !peer.destroyed) try { peer.reconnect(); } catch { again(); } else if (!host && !up?.open && state !== 'szukam') again(200); });
  addEventListener('online', () => { if (state !== 'jest') again(200); }); addEventListener('pagehide', () => { try { peer?.destroy(); } catch { } }); addEventListener('pageshow', e => { if (e.persisted) again(200); });
  const room = { peers: () => [...all.values()], onPeers(f) { cb = f; for (const p of all.values()) if (!p.sameTab) emit([p], [], []); }, async presence(o) { mine = { ...o, pid: peer?.id || null }; o = mine; all.get(me).presence = o; cast({ i: me, n: ++q, s: o }); } };
  window.claude = { use: async n => n === 'room' ? room : null }; claim();
  return { get code() { return code; }, get state() { return state; }, get host() { return host; }, link, set onst(f) { onst = f; }, reset: again, glos,
    go(c) { c = String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!okc(c)) return false; if (c !== code) { code = c; LS.set('fer_pokoj', c); if (okc(url)) LS.set('fer_zmiana', url + '>' + c); try { history.replaceState(null, '', link()); } catch { } st('szukam'); again(100); } return true; },
    async invite() { const u = link(), t = `Zagraj ze mną w Ferajnę! Pokój: ${code}`; if (navigator.share) try { await navigator.share({ title: 'Ferajna', text: t, url: u }); return ''; } catch (e) { if (e.name === 'AbortError') return ''; } try { await navigator.clipboard.writeText(`${t} ${u}`); return 'Link skopiowany. Wklej go koledze'; } catch { prompt('Skopiuj link i wyślij koledze:', u); return ''; } } };
})();
