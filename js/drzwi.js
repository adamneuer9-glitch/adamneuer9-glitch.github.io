/* Drzwi: zasięg przycisku na telefonie, powód zamknięcia, podświetlenie wejść, wchodzenie do budynków w czasie pracy. */
'use strict';
const DRZWI = {
  R: 3.5, NAZ: { klub: 'Wejdź do klubu', bank: 'Wejdź do banku', galeria: 'Wejdź do galerii', uroda: 'Wejdź do studia' },
  // najbliższe prawdziwe wejście: wnętrza i sklepy razem
  wejscie(r) {
    const p = G.player; if (p.car || p.ride || G.room) return null; let b = null, d = r;
    for (const k in ROOMS) { const q = POI[k]; if (!q) continue; const e = dist2(q, p); if (e < d) { d = e; b = { x: q.x, z: q.z, t: this.NAZ[k] || ROOMS[k].go || 'Wejdź', f: () => PLACE.enter(k) }; } }
    for (const s of SKLEP) { const e = Math.hypot(s.ox - p.x, s.oz - p.z); if (e < d) { d = e; b = { x: s.ox, z: s.oz, t: `Wejdź: ${SKLEPY.D[s.k][0]}`, f: () => SKLEPY.go(s) }; } }
    if (b) b.d = d; return b;
  },
  przycisk(b) { const w = PLACE.why(); return w ? { t: b.t, off: 1, i: 'door', f: () => { SND.bad(); HUD.toast(w); } } : { t: b.t, i: 'door', f: b.f }; },
  blisko() { const b = this.wejscie(2.6); return b && !PLACE.why() ? this.przycisk(b) : null; },
  // drzwi narysowane na domach z planu: mówią, czemu są zamknięte
  powod([, , n, t]) { return t === 'gr' ? ['Garaż', 'Garaż zamknięty na kłódkę'] : /KOŚCIÓŁ/i.test(n) ? ['Kościół', 'Kościół otwarty w niedzielę'] : t === 'szk' ? ['Szkoła', 'Te drzwi są zamknięte. Wejście główne jest przy przycisku „Wejdź”'] : n ? [n.length > 22 ? 'Zamknięte' : n[0] + n.slice(1).toLowerCase(), 'Dziś nieczynne'] : t === 'sh' ? ['Lokal', 'Lokal nieczynny'] : t === 'ed' ? ['Budynek', 'Drzwi na domofon. Nikt nie otwiera'] : ['Dom', 'Mieszkanie prywatne']; },
  ozdoba(r = 2.6) { const p = G.player; if (p.car || p.ride || G.room) return null; let b = null, d = r; for (const q of DEKO) { if (Math.abs(q[0] - p.x) > d || Math.abs(q[1] - p.z) > d) continue; const e = Math.hypot(q[0] - p.x, q[1] - p.z); if (e < d) { d = e; b = q; } } if (!b) return null; const [t, w] = this.powod(b); return { t: t === 'Zamknięte' ? t : `${t}: zamknięte`, off: 1, i: 'door', f: () => { SND.noise(.08, 260, .12); HUD.toast(w); } }; },
  dalej() { const b = this.wejscie(this.R); return b ? this.przycisk(b) : this.ozdoba(); },
  // w czasie pracy można wejść po zakupy albo do banku; zmiana trwa dalej
  wSali() { const c = MIS.cur; if (!c) return PLACE.point() || NET.ctx(); if (!c.job || c.sala !== G.room) return null; const q = PLACE.point(); return q && (q.t === 'Wyjdź na ulicę' || /^skl|^bank$|^galeria$/.test(G.room)) ? q : null; },
  znak(dt) {
    if (!this.m) { this.m = new T.Mesh(new T.RingGeometry(.62, .8, 28), new T.MeshBasicMaterial({ color: '#ffb52e', transparent: true, opacity: .6, depthWrite: false })); this.m.rotation.x = -Math.PI / 2; this.m.visible = false; scene.add(this.m); }
    const b = this.wejscie(12), m = this.m; m.visible = !!b && !PLACE.why() && !G.cine; if (m.visible) { m.position.set(b.x, groundY(b.x, b.z) + .07, b.z); m.material.opacity = .4 + Math.sin(G.time * 4) * .18; m.updateMatrix(); m.updateMatrixWorld(true); }
  }
};
{ const e = PLACE.enter; PLACE.enter = function (k) { if (MIS.cur?.job && !this.why()) MIS.cur.sala = k; return e.call(this, k); }; }
