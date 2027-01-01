/* Zapis gry: od razu po zarobku, co 30 s, przy schowaniu lub zamknięciu strony, razem z miejscem gracza. */
'use strict';
const TRWA = {
  t: 0, last: 0,
  // gdzie postawić gracza po powrocie: w budynku drzwi od ulicy, w aucie miejsce obok auta
  gdzie() {
    const p = G.player; if (!G.on || !p || p.down || G.caught) return G.save.pos;
    const d = G.room ? PLACE.doors[G.room] : null, c = p.car || p.ride && p; if (G.room && !d) return G.save.pos;
    let { x, z, h } = d || p; if (c) { const a = c.h || 0; x = c.x + Math.cos(a) * 2.2; z = c.z - Math.sin(a) * 2.2; h = a; }
    if (!isFinite(x + z) || x < -1200) return G.save.pos; const r = v => Math.round(v * 100) / 100; return { x: r(x), z: r(z), h: r(h || 0), room: G.room || null };
  },
  soon() { if (this.t) return; this.t = setTimeout(() => { this.t = 0; G.persist(); }, 1500); },
  postep() { const s = G.save; return !!(s.mis || s.cor || s.wear || s.pos || s.money !== 150 || s.cars.length || s.outfits.length > 1 || Object.values(s.ple || {}).some(n => n > 0)); },
  punkt() { const q = G.save.pos; return q && isFinite(q.x + q.z) && !START.wyb ? { x: q.x, z: q.z, h: q.h || 0 } : null; },
  tytul() { const e = $('gop'); if (!e) return; const j = this.postep(); $('got').textContent = j ? 'Graj dalej' : 'Graj'; e.hidden = !j; e.textContent = j ? ZAPIS.opis({ ...G.save, nick: G.nick }) : ''; }
};
{ const P = G.persist; G.persist = () => { if (G.on) G.save.pos = TRWA.gdzie(); P(); TRWA.last = performance.now(); }; }
{ const z = () => { if (G.on) G.persist(); }; addEventListener('pagehide', z); document.addEventListener('visibilitychange', () => { if (document.hidden) z(); }); setInterval(() => { if (G.on && !document.hidden && performance.now() - TRWA.last > 29000) z(); }, 5000); }
