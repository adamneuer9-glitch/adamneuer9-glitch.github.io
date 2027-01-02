/* Życie poza portem: przechodnie i auta na prawdziwych ulicach Garbatki, Pionek, Kozienic, Kielc i wsi. */
'use strict';
const RUCH = {
  S: null, K: new Map(), R: [],
  poza: p => p.x < -285 || p.z < -285 || p.z > 285 || p.x > 620,
  init() {
    this.S = []; for (const k of ['G', 'Z']) { const { ox, oz } = SZK.O[k]; for (const [w, , c] of OKO[k].r) { if (w < 3.5) continue; const P = []; for (let i = 0; i + 1 < c.length; i += 2) { const x = c[i] + ox, z = c[i + 1] + oz, l = P.at(-1); if (!l || Math.hypot(l[0] - x, l[1] - z) > 1.5) P.push([x, z]); } if (P.length < 2) continue; const r = { w, P }; this.R.push(r); for (let i = 0; i + 1 < P.length; i++) { const A = P[i], B = P[i + 1], n = Math.max(1, Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1]) / 30)); for (let j = 0; j < n; j++) { const t = (j + .5) / n, x = lerp(A[0], B[0], t), z = lerp(A[1], B[1], t), q = Math.floor(x / 60) + ',' + Math.floor(z / 60); if (!this.poza({ x, z })) continue; this.K.get(q)?.push([r, i, x, z]) || this.K.set(q, [[r, i, x, z]]); } } } }
  },
  // losowy punkt ulicy w pierścieniu wokół gracza
  punkt(r0, r1, min) { if (!this.S) this.init(); const p = G.player; for (let i = 0; i < 12; i++) { const a = Math.random() * 6.283, r = rnd(r0, r1), L = this.K.get(Math.floor((p.x + Math.sin(a) * r) / 60) + ',' + Math.floor((p.z + Math.cos(a) * r) / 60)); if (!L) continue; const q = rpick(L), d = Math.hypot(q[2] - p.x, q[3] - p.z); if (q[0].w < min || d < r0 || d > r1 + 15) continue; return q; } return null; },
  // punkt na drodze przesunięty w prawo od osi
  bok(r, i, dir, off) { const P = r.P, A = P[clamp(i - dir, 0, P.length - 1)], B = P[i], C = P[clamp(i + dir, 0, P.length - 1)]; let x = C[0] - A[0], z = C[1] - A[1]; const l = Math.hypot(x, z) || 1; return { x: B[0] - z / l * off, z: B[1] + x / l * off }; },
  // koniec ulicy: najbliższa inna ulica przy tym punkcie
  dalej(r, e, min) { const c = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const q of this.K.get((Math.floor(e[0] / 60) + i) + ',' + (Math.floor(e[1] / 60) + j)) || []) { if (q[0] === r || q[0].w < min || c.some(o => o[0] === q[0])) continue; const P = q[0].P; for (let k = 0; k + 1 < P.length; k++) { const dx = P[k + 1][0] - P[k][0], dz = P[k + 1][1] - P[k][1], t = clamp(((e[0] - P[k][0]) * dx + (e[1] - P[k][1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); if (Math.hypot(P[k][0] + dx * t - e[0], P[k][1] + dz * t - e[1]) < 5) { const o = []; if (k + 1 < P.length && t < .9) o.push([q[0], k + 1, 1]); if (t > .1) o.push([q[0], k, -1]); if (o.length) c.push(rpick(o)); break; } } } return c.length ? rpick(c) : null; },
  ludzie(pd) {
    if (pd.length >= Math.min(CFG.peds, touch ? G.poscig ? 3 : EKO.v > 1 ? 5 : 8 : 13)) return; const q = this.punkt(G.fresh ? 9 : 38, G.fresh ? 60 : 78, 3.5); if (!q) return; const [r, i, x, z] = q, s = Math.random() < .5 ? 1 : -1, dir = Math.random() < .5 ? 1 : -1, A = r.P[i], B = r.P[i + 1], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, off = (r.w / 2 + 1.1) * s * dir, o = { x: x - (B[1] - A[1]) / l * off * dir, z: z + (B[0] - A[0]) / l * off * dir };
    if (!G.fresh && dist2(o, G.player) < 62 && inView(o) || insideSolid(o.x, o.z, .5)) return; const p = new Person('ped', rpick(pedPool), o.x, o.z); p.sp = rnd(1.1, 1.6); p.bl = [0, 0]; p.side = 0; p.dirn = 1; p.off = 22; p.ul = { r, i: dir > 0 ? i + 1 : i, dir, off: (r.w / 2 + 1.1) * s };
  },
  krok(p, dt) {
    const u = p.ul, t = this.bok(u.r, u.i, u.dir, u.off), dx = t.x - p.x, dz = t.z - p.z, l = Math.hypot(dx, dz);
    if (l < 1.1) { const n = u.i + u.dir; if (n >= 0 && n < u.r.P.length) u.i = n; else { const d = this.dalej(u.r, u.r.P[u.i], 3.5); if (d) { p.ul = { r: d[0], i: d[1], dir: d[2], off: (d[0].w / 2 + 1.1) * Math.sign(u.off) }; } else this.zawroc(u); } if (Math.random() < .12) p.stand = rnd(1, 4); return; }
    p.move(dx / l, dz / l, p.sp, dt); p.stk = p.v < .3 ? (p.stk || 0) + dt : 0; if (p.stk > 1.2) { p.stk = 0; this.zawroc(u); }
  },
  zawroc(u) { const n = u.i - u.dir; u.dir *= -1; u.off *= -1; if (n >= 0 && n < u.r.P.length) u.i = n; },
  auta(tr) {
    if (tr.length >= Math.min(CFG.traffic, touch ? G.poscig ? 2 : EKO.v > 1 ? NET.peers.size && (SET.lv > 4 || !SET.q) ? 2 : 3 : 5 : 9)) return; const q = this.punkt(G.fresh ? 30 : 90, 150, 5); if (!q) return; const [r, i, x, z] = q, dir = Math.random() < .5 ? 1 : -1, A = r.P[dir > 0 ? i : i + 1], B = r.P[dir > 0 ? i + 1 : i], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, ux = (B[0] - A[0]) / l, uz = (B[1] - A[1]) / l, off = Math.min(1.9, r.w / 4), o = { x: x - uz * off, z: z + ux * off };
    if (dist2(o, G.player) < 110 && inView(o) && !G.fresh || insideSolid(o.x, o.z, 1.1) || G.cars.some(c => dist2(c, o) < 13)) return; const t = randType(), c = new Car(t, paintFor(t), o.x, o.z, Math.atan2(ux, uz)); new UliDriver(c, r, dir > 0 ? i + 1 : i, dir); c.vx = ux * 7; c.vz = uz * 7;
  }
};
class UliDriver extends Driver {
  constructor(c, r, i, dir) { super(c, 0, 0, 0, { cruise: rnd(7.5, 10.5) }); this.r = r; this.i = i; this.dir = dir; }
  plan() { this.wp = [{ x: 0, z: 0 }, { x: 0, z: 0 }]; this.k = 1; this.nd = this.d; }
  advance() { }
  step(dt) {
    const c = this.car, off = Math.min(1.9, this.r.w / 4); let t = RUCH.bok(this.r, this.i, this.dir, off), l = Math.hypot(t.x - c.x, t.z - c.z), s = Math.sin(c.h), k = Math.cos(c.h);
    if (l < 4 + c.speed * .35 || (t.x - c.x) * s + (t.z - c.z) * k < 0 && l < 14) { const n = this.i + this.dir; if (n >= 0 && n < this.r.P.length) this.i = n; else { const d = RUCH.dalej(this.r, this.r.P[this.i], 5); if (d) [this.r, this.i, this.dir] = d; else this.kon = true; } t = RUCH.bok(this.r, this.i, this.dir, off); }
    if (this.kon) { this.steerTo(c.x + s * 9, c.z + k * 9, 0, dt); if (dist2(c, G.player) > 45 && !inView(c)) c.remove(); return; }
    const e = Math.abs(angDiff(Math.atan2(t.x - c.x, t.z - c.z), c.h)); let v = Math.min(this.cruise, e > .9 ? 3.2 : e > .4 ? 5 : 99); const n = this.i + this.dir, P = this.r.P, d = Math.hypot(t.x - c.x, t.z - c.z); if (n >= 0 && n < P.length) { const a = Math.abs(angDiff(Math.atan2(P[n][0] - P[this.i][0], P[n][1] - P[this.i][1]), c.h)); if (a > .35) v = Math.min(v, Math.sqrt((a > .9 ? 14 : 36) + 7 * d)); } else v = Math.min(v, Math.sqrt(16 + 7 * d));
    const f = this.ahead(); if (f < 1e3) { v = Math.min(v, Math.sqrt(Math.max(0, 9 * (f - 2.2)))); if (f < 6 && c.speed < 1) { this.block += dt; if (this.block > 9) { this.ghost = 2.5; this.block = 0; } } else this.block = Math.max(0, this.block - dt * 2); }
    if (this.scare > 0) { this.scare -= dt; v = Math.max(v, this.cruise * 1.5); } this.steerTo(t.x, t.z, v, dt); if (v < 3) this.stuck = 0;
  }
}
