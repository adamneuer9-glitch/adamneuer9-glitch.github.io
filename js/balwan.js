/* Wspólny bałwan: ekipa toczy trzy kule, a środek i głowę podnosi razem na „hop”.
   Organizator liczy kule. Gość wysyła tylko licznik naciśnięć (pole d), pozycję i tak widać w sieci. */
'use strict';
const BALWAN = {
  C: { x: -4, z: -544 }, R: [.75, .55, .38], Y: [.68, 1.72, 2.5],
  // P: trzy kule [x, z, promień], bity all: które już stoją
  start(o) { o.P = [[-6, -5], [6, -5], [0, 8]].map(([x, z]) => [this.C.x + x, this.C.z + z, .2]); this.siadaj(0); },
  siadaj(i) { const p = G.player, C = this.C; Object.assign(p, { x: C.x + (i ? 3 : -3), z: C.z - 9, vx: 0, vz: 0, h: 0 }); p.y = groundY(p.x, p.z); G.yaw = 0; G.cdd = undefined; G.fresh = 3; },
  kto() { const p = G.player, L = p.car || p.ride ? [] : [p]; for (const [, r] of WSP.mates()) if (!r.car && !r.ride) L.push(r.m); return L; },
  // która kula czeka: pierwsza, która jeszcze nie stoi
  nast: o => [0, 1, 2].find(i => !(o.all >> i & 1)),
  gotowa(o, i) { const q = o.P[i], d = Math.hypot(q[0] - this.C.x, q[1] - this.C.z); return q[2] >= this.R[i] - .01 && d < (i ? 2.6 : 1.1); },
  mesh(o) {
    const M = this.mat ||= { s: new T.MeshStandardMaterial({ color: '#ffffff', map: TEX.snieg, bumpMap: TEX.snieg, bumpScale: 2, roughness: .95 }), c: new T.MeshStandardMaterial({ color: '#20242a', roughness: .7 }), n: new T.MeshStandardMaterial({ color: '#e8722e', roughness: .6 }), r: new T.MeshStandardMaterial({ color: '#c22f35', roughness: .9 }), k: new T.MeshBasicMaterial({ color: '#ffd487', transparent: true, opacity: .8, depthWrite: false }) };
    const g = this.geo ||= { s: new T.SphereGeometry(1, 28, 20), o: new T.SphereGeometry(.045, 8, 6), n: new T.ConeGeometry(.05, .34, 8), h: new T.CylinderGeometry(.24, .26, .3, 18), b: new T.CylinderGeometry(.4, .4, .04, 20), t: new T.TorusGeometry(.33, .07, 8, 20), k: new T.RingGeometry(1, 1.18, 32) };
    for (const m of this.stary || []) scene.remove(m); this.stary = null; const add = (G0, m, par) => { const k = new T.Mesh(G0, m); k.castShadow = m !== M.k; (par || scene).add(k); return k; };
    o.M = o.P.map(() => add(g.s, M.s)); const k = add(g.k, M.k), C = this.C; k.rotation.x = -Math.PI / 2; k.position.set(C.x, groundY(C.x, C.z) + .05, C.z); o.M.push(k);
    const u = new T.Group(); u.visible = false; u.position.set(C.x, groundY(C.x, C.z), C.z); u.rotation.y = Math.PI; scene.add(u); o.M.push(u); const at = (G0, m, x, y, z, rx = 0) => { const e = add(G0, m, u); e.position.set(x, y, z); e.rotation.x = rx; };
    for (const x of [-.13, .13]) at(g.o, M.c, x, 2.6, .34); at(g.n, M.n, 0, 2.5, .5, Math.PI / 2); for (const y of [1.5, 1.72, 1.94]) at(g.o, M.c, 0, y, .53); at(g.b, M.c, 0, 2.82, 0); at(g.h, M.c, 0, 2.97, 0); at(g.t, M.r, 0, 2.2, 0, Math.PI / 2);
  },
  // toczenie: człowiek wypycha kulę, a ona rośnie; dwie osoby przy jednej kuli lepią szybciej
  tocz(o) {
    const C = this.C, L = this.kto(); o.P.forEach((q, i) => {
      if (o.all >> i & 1) return; const by = L.filter(p => Math.hypot(q[0] - p.x, q[1] - p.z) < q[2] + .5); for (const p of by) {
        let dx = q[0] - p.x, dz = q[1] - p.z; const d = Math.hypot(dx, dz) || .01, w = q[2] + .4 - d; if (w <= 0) continue; dx /= d; dz /= d; let x = q[0] + dx * w, z = q[1] + dz * w; const e = Math.hypot(x - C.x, z - C.z); if (e > 13) { x = C.x + (x - C.x) / e * 13; z = C.z + (z - C.z) / e * 13; }
        const s = Math.hypot(x - q[0], z - q[1]); q[0] = x; q[1] = z; q[2] = Math.min(this.R[i], q[2] + Math.min(s, .6) * (by.length > 1 ? .022 : .013));
      }
    });
    const i = this.nast(o); if (i === undefined || !this.gotowa(o, i)) return; if (!i) return this.stoi(o, 0);
    // hop: wszyscy w ekipie muszą nacisnąć w ciągu 1,5 s
    if (G.time - (o.hop ?? -9) < 1.5 && this.mates(o)) this.stoi(o, i);
  },
  mates(o) { let ok = true; for (const [k, r] of WSP.mates()) { const D = o.dm ||= {}; if (r.wp.d !== (D[k] ?? 0)) { D[k] = r.wp.d; r.hopT = G.time; } if (G.time - (r.hopT ?? -9) > 1.5) ok = false; } return ok; },
  stoi(o, i) { o.m |= 1 << i; o.hop = -9; for (const [, r] of WSP.mates()) r.hopT = -9; },
  // przycisk akcji
  ctx() { const o = WSP.on, p = G.player; if (o?.k !== 'balwan' || o.e || o.cd > 0 || p.car || p.ride) return null; const i = this.nast(o); if (!i || !this.gotowa(o, i) || Math.hypot(o.P[i][0] - p.x, o.P[i][1] - p.z) > 2.6) return null; return { t: 'Hop! Podnieś razem', i: 'hand', f: () => { if ((o.hz || 0) > G.time) return; o.hz = G.time + .4; o.hop = G.time; o.got++; if (o.host) o.d++; p.punch = 1; SND.tone(520, .12, .15, 'sine'); if (WSP.mates().length) HUD.toast('Teraz kolega!'); } }; },
  step(o, w, dt) {
    if (w) { w.P.forEach((q, i) => { const a = o.P[i], k = Math.hypot(q[0] - a[0], q[1] - a[1]) > 5 ? 1 : 1 - Math.exp(-12 * dt); a[0] = lerp(a[0], q[0], k); a[1] = lerp(a[1], q[1], k); a[2] = q[2]; }); } else if (!o.host && o.cd <= 0) { this.mates(o); this.tocz(o); }
    const C = this.C, p = G.player, y0 = groundY(C.x, C.z), n = this.nast(o); o.P.forEach((q, i) => { const m = o.M[i], on = o.all >> i & 1, x = on ? C.x : q[0], z = on ? C.z : q[1], y = on ? y0 + this.Y[i] : groundY(x, z) + q[2] * .92, k = on && n !== undefined ? 1 - Math.exp(-7 * dt) : 1, px = m.position.x, pz = m.position.z; m.scale.setScalar(q[2]); m.position.set(lerp(px, x, k), lerp(m.position.y, y, k), lerp(pz, z, k)); if (!on) { const ax = new T.Vector3(z - pz, 0, px - x), l = ax.length(); if (l > .001 && l < 2) m.rotateOnWorldAxis(ax.normalize(), l / q[2]); } });
    if (o.all & 1 && !p.car) { const dx = p.x - C.x, dz = p.z - C.z, d = Math.hypot(dx, dz) || 1; if (d < 1.1) { p.x = C.x + dx / d * 1.1; p.z = C.z + dz / d * 1.1; } }
    if (n === undefined) { o.M[4].visible = true; this.stary = o.M; } else { const q = o.P[n], r = q[2] >= this.R[n] - .01; G.target = r && !this.gotowa(o, n) ? { x: C.x, z: C.z, r: 2 } : { x: q[0], z: q[1], r: 1.5 }; o.op = r ? this.gotowa(o, n) ? 'Razem: hop!' : 'Wtocz kulę do koła' : ['Duża kula', 'Środek', 'Głowa'][n] + ` ${Math.round((q[2] - .2) / (this.R[n] - .2) * 100)}%`; }
  }
};
