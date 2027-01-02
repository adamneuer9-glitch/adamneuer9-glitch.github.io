/* Majątek: domy, auta do zbierania, biznesy z wypłatą na konto oraz rzeczy, które można podnieść, nosić i odłożyć. */
'use strict';
/* ---- domy: prawdziwe budynki z planu, kupuje się drzwi ---- */
const DOMY = {
  L: {
    paw: ['Kawalerka w Pionkach', 'blisko dworca', 15000, 'ed', -655, -940], koz: ['Mieszkanie w Kozienicach', 'centrum, trzecie piętro', 35000, 'ed', -713, -1352], gar: ['Dom w Garbatce', 'spokojna ulica niedaleko stacji', 60000, 'dr', 143, -724],
    zse: ['Mieszkanie w Kielcach', 'koło elektryka', 95000, 'ed', 36, 1027], bak: ['Dom w Bąkowcu', 'obok stacji, z widokiem na las', 140000, 'dr', 703, -1642], wil: ['Duży dom w Garbatce', 'z ogrodem i miejscem na auta', 250000, 'dr', 46, -867]
  },
  P: {}, ma: k => (G.save.domy || []).includes(k),
  // drzwi wybrane raz, zawsze w tej samej kolejności
  gdzie(k) { const P = this.P; if (!P[k]) for (const j in this.L) { const [, , , t, x, z] = this.L[j], U = Object.values(P); let m = null, d = 1e9; for (const q of DEKO) { const e = Math.hypot(q[0] - x, q[1] - z); if (e < d && !q[2] && q[3] === t && !U.includes(q)) { d = e; m = q; } } P[j] = m; } return P[k]; },
  blisko(q) { for (const k in this.L) if (this.gdzie(k) === q) return k; return null; },
  // miejsce przed drzwiami, na którym da się stanąć
  przed(k) { const q = this.gdzie(k); for (let r = .9; r < 5; r += .3) for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, x = q[0] + Math.sin(a) * r, z = q[1] + Math.cos(a) * r; if (!insideSolid(x, z, .5)) return { x, z, h: a }; } return { x: q[0], z: q[1], h: 0 }; },
  jedz(k) { const w = START.why(); if (w) return HUD.toast(w); closePanel(); SND.door(); $('fade').classList.add('on'); G.freeze = true; setTimeout(() => { G.freeze = false; if (G.room) PLACE.leave(true); G.leaveCar(true); AUTO.stop(); START.put(null, this.przed(k)); G.way = null; $('fade').classList.remove('on'); HUD.big(this.L[k][0].toUpperCase(), this.ma(k) ? 'Twój dom. Podejdź do drzwi' : 'Na sprzedaż. Podejdź do drzwi'); }, 450); },
  kup(k, po) { buy(this.L[k][2], () => { (G.save.domy ||= []).push(k); G.persist(); HUD.big('TWÓJ DOM', this.L[k][0]); SND.win(); po?.(); })(); },
  menu(re) { return Object.entries(this.L).sort((a, b) => a[1][2] - b[1][2]).map(([k, [n, o, c]]) => { const m = this.ma(k); return { t: n, s: m ? `${o}. Twój dom` : o, p: m ? 'idź do domu' : zl(c), go: () => m ? this.jedz(k) : this.kup(k, re) }; }); },
  drzwi(k) { const [n, o, c] = this.L[k]; if (!this.ma(k)) return panel(n, [{ t: 'Kup ten dom', s: o, p: zl(c), go: () => this.kup(k, () => this.drzwi(k)) }]);
    panel(n, [{ t: 'Odpocznij', s: 'pełne zdrowie, policja odpuszcza', go() { G.player.hp = 100; if (LAW.stars < 2) LAW.heat = 0; closePanel(); HUD.toast('Wypoczęty. Gra zapisana'); } }, { t: 'Przebierz się', s: 'ubrania, fryzura, makijaż', off: !!busy(), go() { closePanel(); WARD.open(false); } }, ...G.save.cars.map(a => ({ t: `Garaż: ${CARS[a].n}`, p: 'wyprowadź', off: !!MIS.cur, go() { giveCar(a, KOM.gdzie()); closePanel(); HUD.toast(`${CARS[a].n} czeka na ulicy obok`); } }))]); }
};
{ const f = DRZWI.ozdoba; DRZWI.ozdoba = function (r = 2.6) { const p = G.player; if (!p.car && !p.ride && !G.room) for (const k in DOMY.L) { const q = DOMY.gdzie(k), d = Math.hypot(q[0] - p.x, q[1] - p.z); if (d < 3) return { d, t: DOMY.ma(k) ? 'Wejdź do domu' : `Na sprzedaż: ${zl(DOMY.L[k][2])}`, i: 'door', f: () => DOMY.drzwi(k) }; } return f.call(this, r); }; }

/* ---- biznesy: pieniądze same wpadają na konto ---- */
const KASA = {
  MAX: 480, t: 0, // gdy nie grasz, skarbiec zapełnia się 8 godzin i mieści godzinę pracy
  minuta() { const l = G.save.biz?.l || []; return KOM.BIZ.reduce((s, q) => s + (l.includes(q[0]) ? q[3] : 0), 0); },
  // zysk sprzed tej zmiany i z czasu, gdy gra była wyłączona
  start() { const b = G.save.biz; if (!b?.l?.length) return; const m = (Date.now() - b.t) / 6e4, v = Math.floor(this.minuta() * (b.au ? clamp(m, 0, this.MAX) / 8 : clamp(m, 0, 60))); b.au = 1; b.t = Date.now(); if (v > 0) { G.pay(v); setTimeout(() => HUD.toast(`Biznesy zarobiły ${zl(v)}, gdy Cię nie było`), 2500); } G.persist(); },
  wyplac() { const b = G.save.biz, n = Date.now(); if (!b?.l?.length) return 0; const v = Math.floor(this.minuta() * clamp((n - b.t) / 6e4, 0, 60)); b.au = 1; if (v > 0) { b.t = n; G.save.money += v; HUD.money(v); TRWA.soon(); } return v; },
  step(dt) { if (!this.on) { this.on = 1; this.start(); } if ((this.t += dt) < 60) return; this.t = 0; this.wyplac(); }
};

/* ---- rzeczy do podnoszenia i noszenia ---- */
Object.assign(RZ, { patyk: { n: 'Patyk', p: 1, o: 'psy za nim szaleją', zn: 5 }, pilka: { n: 'Piłka', p: 60, l: 1, zn: 2 }, parasol: { n: 'Parasol', p: 45, l: 1, zn: 2 }, butelka: { n: 'Butelka zwrotna', p: 3, l: 1, zn: 5 }, czapka: { n: 'Zgubiona czapka', p: 20, l: 1, zn: 2 } });
Object.assign(RZ.telef, { zn: 1 }); Object.assign(RZ.zegarek, { zn: .4 }); Object.assign(RZ.radyjko, { zn: .5 });
const REKA = {
  Z: [], t: 4, seen: new Set(),
  B: (a, b, c, x, y, z) => tr(new T.BoxGeometry(a, b, c), x, y, z), W: (r, R, h, x, y, z, q = 0) => tr(new T.CylinderGeometry(r, R, h, 14), x, y, z, q),
  bryla(k) {
    const { B, W } = this, r = RZ[k]; switch (k) {
      case 'patyk': return merge([[W(.014, .02, .62, 0, .1, 0, .12), '#6b4a2e'], [W(.008, .011, .2, .05, .28, 0, -.7), '#7a5636']]);
      case 'pilka': return merge([[tr(new T.IcosahedronGeometry(.115, 3), 0, .1, 0), '#eeeeea'], ...[[0, 1, 0], [.89, .45, 0], [-.89, -.45, 0], [.28, .45, .85], [.28, .45, -.85], [-.72, .45, .53], [-.72, .45, -.53]].map(([x, y, z]) => [tr(new T.SphereGeometry(.036, 8, 6), x * .088, .1 + y * .088, z * .088), '#17191c'])]);
      case 'parasol': return merge([[W(.008, .008, .72, 0, .12, 0), '#2a2c30'], [W(.035, .012, .46, 0, .2, 0), '#274b7a'], [tr(new T.TorusGeometry(.035, .009, 6, 12, Math.PI), .035, -.24, 0, Math.PI), '#6b4a2e']]);
      case 'butelka': return merge([[W(.034, .036, .18, 0, .06, 0), '#3f7a4c'], [W(.013, .03, .06, 0, .18, 0), '#3f7a4c'], [W(.013, .013, .05, 0, .23, 0), '#3f7a4c'], [W(.037, .037, .07, 0, .06, 0), '#e9e4d2']]);
      case 'czapka': return merge([[tr(new T.SphereGeometry(.11, 14, 9, 0, 6.3, 0, 1.6), 0, .03, 0), '#a8332c'], [W(.113, .113, .05, 0, .03, 0), '#e8e2d2'], [tr(new T.SphereGeometry(.035, 9, 7), 0, .15, 0), '#e8e2d2']]);
      case 'gitara': return merge([[tr(new T.SphereGeometry(.17, 16, 12).scale(1, 1, .3), 0, -.12, 0), '#b0702f'], [tr(new T.SphereGeometry(.13, 16, 12).scale(1, 1, .36), 0, .1, 0), '#b0702f'], [B(.045, .5, .03, 0, .42, .01), '#4a2f1d'], [W(.045, .045, .012, 0, .02, .052, Math.PI / 2), '#1b1512']]);
      case 'radyjko': return merge([[B(.3, .19, .1, 0, .08, 0), '#8a5a34'], [B(.16, .14, .01, -.055, .08, .052), '#d9c9a0'], [W(.028, .028, .02, .09, .1, .055, Math.PI / 2), '#2a2421'], [W(.004, .004, .26, .12, .28, 0), '#c9cdd0']]);
      case 'zegarek': return merge([[tr(new T.TorusGeometry(.036, .009, 6, 18), 0, 0, 0), '#6b4128'], [W(.03, .03, .012, 0, 0, .036, Math.PI / 2), '#d8b25a'], [W(.025, .025, .014, 0, 0, .037, Math.PI / 2), '#f3efe2']]);
      case 'telef': return merge([[B(.055, .1, .016, 0, .03, 0), '#31353c'], [B(.055, .1, .012, 0, .125, -.02), '#31353c'], [B(.04, .05, .004, 0, .13, -.012), '#9fc4d8']]);
      case 'aparat': return merge([[B(.17, .1, .06, 0, .05, 0), '#22252a'], [W(.04, .04, .06, 0, .05, .05, Math.PI / 2), '#3a3e44'], [B(.17, .025, .062, 0, .1, 0), '#b9bec2']]);
      case 'deska': return merge([[B(.2, .02, .78, 0, .05, 0), '#c8603a'], ...[-1, 1].flatMap(s => [-1, 1].map(q => [tr(new T.CylinderGeometry(.028, .028, .03, 10).rotateZ(Math.PI / 2), q * .075, .01, s * .27), '#e9e4d2']))]);
      case 'ksiazka': case 'plakat': return merge([[B(.13, .19, .03, 0, .06, 0), '#7a2430'], [B(.122, .182, .032, .006, .06, 0), '#efe7d2'], [B(.13, .19, .004, 0, .06, .016), '#7a2430']]);
      case 'cola': case 'energ': case 'kompot': return merge([[W(.032, .032, .13, 0, .03, 0), k === 'energ' ? '#2c7fb8' : '#b3261f'], [W(.028, .032, .008, 0, .1, 0), '#c9cdd0']]);
    } return r.g ? null : r.h ? merge([[B(.15, .1, .13, 0, .03, 0), '#c8a06a'], [B(.152, .03, .132, 0, .05, 0), '#a8342c']]) : merge([[B(.22, .16, .16, 0, .06, 0), '#b98a52'], [B(.222, .02, .05, 0, .142, 0), '#d9c08a']]);
  },
  // w dłoni: ta sama rzecz aż do odłożenia, także u kolegów
  trzyma(p, k) { if (p.rkk === k && (p.prez || !k)) return; if (p.prez && p.prez.rk) PREZ.zdejmij(p); p.rkk = k; if (k && !p.prez) { PREZ.reka(p, k, 1e9); if (p.prez) p.prez.rk = 1; } },
  step(dt) {
    const p = G.player; if (!p?.mesh) return; const k = G.save.rka; if (k && !(PLE.s[k] > 0)) G.save.rka = null; this.trzyma(p, G.save.rka && !p.carry && !p.car ? G.save.rka : null);
    for (const r of NET.peers.values()) if (r.m?.mesh) this.trzyma(r.m, typeof r.rk === 'string' && Object.hasOwn(RZ, r.rk) ? r.rk : null);
    for (const o of [...this.Z]) if (dist2(o, p) > (o.moje ? 400 : 95)) this.zabierz(o);
    if ((this.t -= dt) > 0) return; this.t = 14; if (G.room || p.car || MIS.cur || this.Z.filter(o => !o.moje).length > 3) return;
    for (let i = 0; i < 14; i++) { const a = Math.random() * 6.283, d = rnd(9, 26), x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d; if (insideSolid(x, z, .7) || groundY(x, z) < -.3) continue; const L = Object.keys(RZ).filter(q => RZ[q].zn); let s = Math.random() * L.reduce((u, q) => u + RZ[q].zn, 0); this.poloz(L.find(q => (s -= RZ[q].zn) <= 0) || 'patyk', x, z); return; }
  },
  poloz(k, x, z, o = {}) { const m = new T.Mesh(PREZ.siatka(k), PREZ.mat ||= new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: T.DoubleSide })), lez = /patyk|parasol|gitara|butelka|bukiet|roza|plakat|ksiazka/.test(k); m.scale.setScalar(1.15); m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox; m.rotation.set(lez ? Math.PI / 2 : 0, 0, lez ? Math.random() * 6 : 0); m.position.set(x, groundY(x, z) + (lez ? -b.min.z * 1.15 : -b.min.y * 1.15) + .02, z); m.castShadow = true; scene.add(m); const q = { k, x, z, m, ...o }; this.Z.push(q); return q; },
  zabierz(o) { scene.remove(o.m); this.Z = this.Z.filter(q => q !== o); },
  blisko() { const p = G.player; if (!G.on || p.car || p.ride || p.down || p.carry || G.room || G.freeze || G.cine || GAME.cur) return null; let b = null, d = 1.9; for (const o of this.Z) { const e = dist2(o, p); if (e < d) { d = e; b = o; } } return b && { d, t: `Podnieś: ${RZ[b.k].n}`, i: 'hand', f: () => this.podnies(b) }; },
  podnies(o) { if (!this.Z.includes(o)) return; this.zabierz(o); PLE.add(o.k); G.save.rka = o.k; G.persist(); SND.ding(); HUD.toast(`W ręce: ${RZ[o.k].n}. Schowasz w plecaku`); if (o.n) this.nadaj({ n: o.n, w: 1 }); },
  odloz(k) { if (!(PLE.s[k] > 0) || G.room) return HUD.toast('Odłożyć możesz tylko na dworze'); const p = G.player; let x = p.x + Math.sin(p.h) * .8, z = p.z + Math.cos(p.h) * .8; if (insideSolid(x, z, .3)) { x = p.x; z = p.z; } PLE.add(k, -1); if (G.save.rka === k) G.save.rka = null; const n = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); this.poloz(k, x, z, { moje: 1, n }); this.nadaj({ n, k, x: +x.toFixed(2), z: +z.toFixed(2) }); G.persist(); SND.noise(.06, 300, .1); },
  nadaj(o) { this.out = o; this.outT = G.time + 6; NET.t = 0; }, stan() { if (this.out && G.time > this.outT) this.out = null; return this.out || null; },
  hear(o) { if (!o || typeof o !== 'object' || typeof o.n !== 'string' || o.n.length > 24) return; const id = o.n + (o.w ? 'w' : ''); if (this.seen.has(id)) return; if (this.seen.size > 300) this.seen.clear(); this.seen.add(id); if (o.w) { const q = this.Z.find(z => z.n === o.n); if (q) this.zabierz(q); return; } if (!Object.hasOwn(RZ, o.k) || !Number.isFinite(o.x) || !Number.isFinite(o.z) || this.Z.length > 24) return; this.poloz(o.k, o.x, o.z, { moje: 1, n: o.n }); }
};
{ const s = PREZ.siatka; PREZ.siatka = function (k) { if (!this.M[k]) { const g = REKA.bryla(k); if (g) this.M[k] = g; } return s.call(this, k); }; }
PLE.open = function () {
  const E = Object.keys(this.s).filter(k => RZ[k]), w = G.save.rka;
  panel('Plecak', E.map(k => { const r = RZ[k]; return { t: `${r.n} × ${this.s[k]}`, s: w === k ? 'trzymasz w ręce' : r.o || (r.b ? 'biegasz szybciej przez minutę' : r.h ? `+${r.h} zdrowia` : r.l ? 'sprzedasz w lombardzie' : 'na prezent'), p: 'wybierz', go: () => this.rzecz(k) }; }), false, el('p', 'note', E.length ? 'Wybierz rzecz, żeby jej użyć, wziąć do ręki albo położyć na ziemi.' : 'Pusto. Podnieś coś z ziemi albo kup w sklepie.'));
};
PLE.rzecz = function (k) {
  const r = RZ[k], w = G.save.rka === k, po = () => this.s[k] > 0 ? this.rzecz(k) : this.open();
  panel(r.n, [...(r.h || r.f ? [{ t: r.h ? 'Użyj' : 'Włącz', s: r.h ? `+${r.h} zdrowia` : '', go: () => { this.use(k); if (!r.f) po(); } }] : []), { t: w ? 'Schowaj do plecaka' : 'Weź do ręki', s: w ? '' : 'koledzy też to widzą', go: () => { G.save.rka = w ? null : k; G.persist(); closePanel(); } }, { t: 'Połóż na ziemi', s: 'każdy może to podnieść', off: !!G.room || !!G.player.car, go: () => { closePanel(); this.odlozRzecz(k); } }, { t: 'Wróć do plecaka', go: () => this.open() }]);
};
PLE.odlozRzecz = k => REKA.odloz(k);
// przycisk akcji: rzecz na ziemi wygrywa z ozdobnymi drzwiami i dalszym autem
{ const f = context; context = function () { const q = f(), b = REKA.blisko(); if (!b) return q; const c = q && q.i === 'car' ? nearCar() : null; return !q || q.off || c && b.d < 1.5 && c !== G.target?.want ? b : q; }; }
{ const s = WAT.step; WAT.step = function () { s.apply(this, arguments); if (!G.on) return; const n = performance.now(), dt = clamp((n - (this.mjt || n)) / 1000, 0, 1); this.mjt = n; KASA.step(dt); REKA.step(dt); }; }
