/* Pieski graczy: Perełka (shih tzu) i Pimpek (pekińczyk), każdy czeka na jedną osobę. Widzą je też koledzy. */
'use strict';
FUT[4] = ['#d8c3a0', '#efe6d8', '#4f4644']; FUT[5] = ['#d6a468', '#f1e3cf', '#2a201c'];
const PSY = {
  N: { 4: 'Perełka', 5: 'Pimpek' },
  // włos: wąski, zwężony kosmyk od punktu a w stronę d, lekko opadający
  kosmyk(P, C, a, d, l, w, c0, c1) {
    const s = new T.Vector3().crossVectors(d, Math.abs(d.y) > .9 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0)).normalize().multiplyScalar(w), m = a.clone().addScaledVector(d, l * .55), e = a.clone().addScaledVector(d, l); m.y -= l * .06; e.y -= l * .22;
    const v = (p, c) => { P.push(p.x, p.y, p.z); C.push(c.r, c.g, c.b); }, mc = c0.clone().lerp(c1, .5), a0 = a.clone().sub(s), a1 = a.clone().add(s), m0 = m.clone().addScaledVector(s, -.75), m1 = m.clone().addScaledVector(s, .75);
    v(a0, c0); v(a1, c0); v(m1, mc); v(a0, c0); v(m1, mc); v(m0, mc); v(m0, mc); v(m1, mc); v(e, c1);
  },
  // części: [promień, środek, skala, kolor(punkt), kosmyki: ile, długość, kierunek]
  bryla(L, seed) {
    const P = [], C = [], N = [], q = rng(seed), c = new T.Color(), c1 = new T.Color(), v = new T.Vector3(), n = new T.Vector3(), d = new T.Vector3();
    for (const [r, o, s, kol, ile = 0, dl = .05, dir = [0, -.5, -.3], gl = 0] of L) {
      const g = new T.IcosahedronGeometry(r, 3), a = g.attributes.position, S = new T.Vector3(...s), O = new T.Vector3(...o), f = typeof kol === 'function' ? kol : () => kol;
      for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); n.copy(v).normalize(); const sz = gl ? 1 : .97 + .05 * Math.sin(n.x * 23 + n.y * 17) * Math.sin(n.z * 21 + n.y * 9); v.multiply(S).multiplyScalar(sz).add(O); c.set(f(n.x, n.y, n.z)); if (!gl) c.multiplyScalar(.93 + .1 * Math.sin(n.x * 31 + n.z * 27) * Math.sin(n.y * 29)); P.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b); n.divide(S).normalize(); N.push(n.x, n.y, n.z); }
      const P0 = P.length; for (let i = 0; i < ile; i++) { const y = 1 - 2 * (i + .5) / ile, t = i * 2.39996, k = Math.sqrt(1 - y * y); n.set(Math.cos(t) * k, y, Math.sin(t) * k); v.copy(n).multiply(S).multiplyScalar(r * .96).add(O); d.copy(n).multiplyScalar(.55).add(new T.Vector3(...dir)).add(new T.Vector3((q() - .5) * .35, (q() - .5) * .25, (q() - .5) * .35)).normalize(); c.set(f(n.x, n.y, n.z)).multiplyScalar(.84 + q() * .26); c1.copy(c).multiplyScalar(1.1); this.kosmyk(P, C, v, d, dl * (.7 + q() * .6), .008 + dl * .1, c, c1); const e = n.clone().divide(S).normalize(); for (let k = 0; k < 9; k++) N.push(e.x, e.y, e.z); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return g;
  },
  geo: {},
  czesci(k) {
    if (this.geo[k]) return this.geo[k]; const E = '#120d0b', W = '#ffffff', oczy = (x, y, z, r) => [-1, 1].flatMap(s => [[r, [s * x, y, z], [1, 1, .75], E, 0, 0, 0, 1], [r * .26, [s * x - r * .3, y + r * .38, z + r * .66], [1, 1, .6], W, 0, 0, 0, 1]]);
    let o; if (k === 4) { // Perełka: krótko strzyżony kremowy tułów, szarobiała głowa, długie ciemne uszy, puchate łapy
      const TU = '#d3bd98', KR = '#eadfce', GL = '#cfc8c0', CI = '#4b4341', glowa = (x, y, z) => y > .55 && Math.abs(x) < .2 ? '#f0ebe4' : z > .45 && y > .05 && Math.abs(Math.abs(x) - .42) < .2 ? '#8d8078' : z > .3 && y < 0 ? '#e9e0d5' : GL;
      o = { b: [[.15, [0, .3, -.02], [.95, .95, 1.75], (x, y) => y < -.35 ? KR : TU, 260, .03, [0, -.35, -.6]], [.135, [0, .31, .19], [1, 1.1, .9], (x, y, z) => z > .2 ? KR : GL, 150, .055, [0, -.8, .1]], [.14, [0, .3, -.24], [1, 1, .9], TU, 130, .04, [0, -.4, -.5]]],
        h: [[.09, [0, 0, -.03], [1, 1.2, 1], GL, 60, .05, [0, -.8, 0]], [.135, [0, .14, .05], [1.02, .98, .95], glowa, 240, .032, [0, -.1, -.35]], [.066, [0, .085, .165], [1.15, .78, .8], (x, y) => y < -.3 ? '#b5a89c' : '#eee6db', 90, .05, [0, -.9, .25]], [.03, [0, .125, .222], [1.05, .75, .65], E, 0, 0, 0, 1], [.022, [0, .052, .212], [1.5, .3, .5], '#3a2826', 0, 0, 0, 1], ...oczy(.056, .158, .158, .0235),
          ...[-1, 1].flatMap(s => [[.07, [s * .135, .1, .01], [.42, 1.5, .85], (x, y) => y > .5 ? '#8a7f78' : CI, 150, .1, [s * .12, -1.3, .02]]])],
        t: [[.05, [0, .1, -.05], [.8, 1.7, .9], '#6b5f58', 110, .12, [0, -.1, -.9]]], l: [[.045, [0, -.08, 0], [1, 2, 1], TU, 50, .035, [0, -.9, 0]], [.052, [0, -.17, .01], [1.1, 1, 1.15], KR, 100, .05, [0, -.85, .1]]] };
    } else { // Pimpek: złocisty, czarna maska, biała plamka na brodzie, wielka jasna grzywa, duże oczy
      const ZL = '#cf9c62', JA = '#ead9c2', BI = '#f6ece0', MA = '#241b19', glowa = (x, y, z) => y > .35 && z > .2 && Math.abs(x) < .35 ? '#c98d55' : z > .6 && y > .12 && y < .5 && Math.abs(Math.abs(x) - .3) < .12 ? '#efe3d3' : z > .2 && y < -.1 ? '#e6c9a0' : '#d7aa72';
      o = { b: [[.16, [0, .31, -.03], [1, .98, 1.55], (x, y) => y < -.3 ? JA : ZL, 260, .085, [0, -.75, -.5]], [.155, [0, .33, .18], [1.12, 1.15, .95], (x, y, z) => z > -.1 ? y > .45 ? JA : BI : '#dcb585', 330, .11, [0, -.95, .15]], [.15, [0, .31, -.24], [1.02, 1, .9], (x, y) => y < -.2 ? JA : ZL, 170, .1, [0, -.7, -.5]]],
        h: [[.1, [0, -.02, -.03], [1.15, 1.2, 1], JA, 120, .09, [0, -.9, 0]], [.138, [0, .13, .04], [1.14, .92, .9], glowa, 230, .035, [0, .15, -.45]], [.088, [0, .083, .125], [1.12, .88, .62], (x, y, z) => y < -.52 && x > -.25 && x < .32 ? '#cfc4bb' : MA, 70, .018, [0, -.6, .2]], [.034, [0, .135, .183], [1.25, .72, .5], '#0b0807', 0, 0, 0, 1], [.03, [0, .075, .183], [1.5, .2, .35], '#0d0808', 0, 0, 0, 1], [.022, [.006, .035, .176], [1.1, .7, .5], '#e9dfd6', 14, .016, [0, -.8, .3]], ...[-1, 1].map(s => [.039, [s * .078, .152, .134], [1, .95, .55], '#1d1513', 0, 0, 0, 1]), ...oczy(.078, .152, .146, .031),
          ...[-1, 1].flatMap(s => [[.07, [s * .158, .115, -.01], [.45, 1.4, .8], (x, y, z) => x * s < 0 || z > .3 ? '#4a3a33' : '#c9a983', 190, .115, [s * .45, -1.1, -.02]], [.04, [s * .12, .215, .01], [1.1, .7, .8], '#dcb98a', 60, .06, [s * .7, .75, -.1]]])],
        t: [[.06, [0, .11, -.03], [.9, 1.6, 1], '#e3c699', 190, .15, [0, .15, -.8]]], l: [[.05, [0, -.08, 0], [1, 2, 1], ZL, 60, .05, [0, -.9, 0]], [.05, [0, -.175, .015], [1.05, .85, 1.2], JA, 70, .045, [0, -.8, .2]]] };
    }
    return this.geo[k] = { b: this.bryla(o.b, 5 + k), h: this.bryla(o.h, 9 + k), t: this.bryla(o.t, 13 + k), l: this.bryla(o.l, 17 + k) };
  },
  buduj(p, k) {
    const G0 = this.czesci(k), M = p.mt = this.mat ||= new T.MeshStandardMaterial({ vertexColors: true, roughness: .92, side: T.DoubleSide }), g = p.g = new T.Group(); g.userData.room = true; p.b = new T.Mesh(G0.b, M); p.b.castShadow = true; p.hd = new T.Group(); p.hd.position.set(0, .4, .24); p.hd.add(new T.Mesh(G0.h, M)); p.tl = new T.Mesh(G0.t, M); p.tl.position.set(0, .38, -.3);
    p.lg = [[-.085, .15], [.085, .15], [-.085, -.2], [.085, -.2]].map(([x, z]) => { const m = new T.Mesh(G0.l, M); m.position.set(x, .215, z); g.add(m); return m; }); g.add(p.b, p.hd, p.tl); g.scale.setScalar(1.15); scene.add(g);
  },
  /* ---- odbiór: po nicku, raz na gracza ---- */
  dla() { const S = G.save.pso ||= [], n = G.nick.toLowerCase(), w = /^wilk$/.test(n.trim()) || /^wilku$/.test(n.trim()) && G.save.money > 15000 /* „Wilku” to nick domyślny */; if (w) return S.includes(5) ? 0 : 5; if (S.includes(4)) return 0; return /^(kapi|kacper)$/.test(n.trim()) || n.trim() !== 'wilku' && [...NET.peers.values()].some(r => /^wilku?$/i.test(r.nick)) ? 4 : 0; },
  bierz(k) { const s = G.save; if (s.pies && !(s.psf > 3)) s.psd = { pies: 1, psf: s.psf | 0, psn: s.psn || '' }; if (!(s.pso ||= []).includes(k)) s.pso.push(k); Object.assign(s, { pies: 1, psf: k, psn: this.N[k] }); PIES.nowy(); G.persist(); },
  wroc() { Object.assign(G.save, G.save.psd); PIES.nowy(); G.persist(); HUD.toast(`${PIES.imie} wraca do Ciebie`); },
  t: 0, step() {
    if (!G.on || G.time < this.t) return; this.t = G.time + 2; if (this.raz || panelOpen || busy() || G.player.car || G.room || G.time < 6) return; const k = this.dla(); if (!k) return; this.raz = 1; const n = this.N[k];
    panel(`${n} czeka na Ciebie`, [{ t: `Odbierz: ${n}`, s: 'będzie chodzić za Tobą, koledzy też go zobaczą', p: 'za darmo', go: () => { closePanel(); this.bierz(k); PIES.hau(); SND.win(); HUD.big(n.toUpperCase(), 'Idzie z Tobą'); } }, { t: 'Później', s: 'zapytam przy następnym wejściu do gry', go: closePanel }], false, el('p', 'note', k === 4 ? 'Mała, kremowa, z długimi ciemnymi uszami. Lubi koce i spacery.' : 'Złocisty, z czarnym pyszczkiem i białą plamką na brodzie.'));
  }
};
{ const b = PIES.buduj, s = PIES.step; PIES.buduj = function (K) { const k = FUT.indexOf(K || this.K || FUT[G.save.psf | 0]); k > 3 ? PSY.buduj(this, k) : b.call(this, K); }; PIES.step = function (dt) { s.call(this, dt); if (this === PIES) PSY.step(); }; }
