/* Ruch uliczny, przechodnie, policja, walka */
'use strict';
const CFG = { traffic: 13, peds: 16 };
const near = G.near = (o, r) => G.player && dist2(o, G.player) < r;
const rightOf = d => [-DIRS[d][1], DIRS[d][0]];
const dirH = d => Math.atan2(DIRS[d][0], DIRS[d][1]);
const nodeOk = (a, b) => a >= 0 && b >= 0 && a <= NB && b <= NB;
const nearNode = p => [clamp(Math.round((p.x + HALF) / P), 0, NB), clamp(Math.round((p.z + HALF) / P), 0, NB)];

/* kierowca: jedzie prawym pasem od skrzyżowania do skrzyżowania */
class Driver {
  constructor(car, a, b, d, o = {}) { this.car = car; this.a = a; this.b = b; this.d = d; this.cruise = o.cruise || rnd(9, 13); this.wild = o.wild; this.route = o.route || null; this.stuck = 0; this.rev = 0; this.block = 0; car.driver = this; this.plan(); }
  // odcinek kończy się przed skrzyżowaniem (a,b)
  plan() {
    const opts = [0, 1, 2, 3].filter(k => k !== (this.d + 2) % 4 && nodeOk(this.a + DIRS[k][0], this.b + DIRS[k][1])); let n;
    if (this.route) { while (this.route.length && this.route[0][0] === this.a && this.route[0][1] === this.b) this.route.shift(); const t = this.route[0]; if (t) { const dx = t[0] - this.a, dz = t[1] - this.b; const want = [dx > 0 ? 1 : dx < 0 ? 3 : -1, dz > 0 ? 2 : dz < 0 ? 0 : -1].filter(q => q >= 0); n = want.includes(this.d) ? this.d : want.find(q => opts.includes(q)); } }
    if (this.goal) { let bd = 1e9; for (const k of opts) { const p = nodeP(this.a + DIRS[k][0], this.b + DIRS[k][1]), q = Math.abs(p.x - this.goal.x) + Math.abs(p.z - this.goal.z); if (q < bd) { bd = q; n = k; } } }
    this.nd = n ?? (opts.includes(this.d) && Math.random() < .55 ? this.d : rpick(opts));
    const p = nodeP(this.a, this.b), f = DIRS[this.d], r = rightOf(this.d), g = DIRS[this.nd], s = rightOf(this.nd), O = 8.6;
    const q = nodeP(this.a - f[0], this.b - f[1]);
    this.wp = [{ x: q.x + f[0] * O + r[0] * LANE, z: q.z + f[1] * O + r[1] * LANE }, { x: p.x - f[0] * O + r[0] * LANE, z: p.z - f[1] * O + r[1] * LANE }, { x: p.x + g[0] * O + s[0] * LANE, z: p.z + g[1] * O + s[1] * LANE }]; this.k = 1;
  }
  advance() { if (this.k === 1) this.k = 2; else { this.a += DIRS[this.nd][0]; this.b += DIRS[this.nd][1]; this.d = this.nd; this.plan(); } }
  steerTo(x, z, v, dt) {
    const c = this.car, dx = x - c.x, dz = z - c.z, e = angDiff(Math.atan2(dx, dz), c.h), sp = c.speed; c.in.s = clamp(-e * 2.2, -1, 1);
    if (this.rev > 0) { this.rev -= dt; c.in.t = -1; c.in.s = clamp(e * 2, -1, 1); return; }
    c.in.t = sp > v + 1 ? clamp((v - sp) * .25, -1, 0) : sp < v ? clamp((v - sp) * .5, .15, 1) : 0; if (v < .3) c.in.t = sp > .4 ? -1 : 0;
    if (v > 3 && Math.abs(sp) < .8) { this.stuck += dt; if (this.stuck > 1.6) { this.stuck = 0; this.rev = 1.3; } } else this.stuck = Math.max(0, this.stuck - dt);
  }
  step(dt) {
    const c = this.car, A = this.wp[this.k - 1], B = this.wp[this.k], lx = B.x - A.x, lz = B.z - A.z, L = Math.hypot(lx, lz), ux = lx / L, uz = lz / L, t = (c.x - A.x) * ux + (c.z - A.z) * uz; if (t > L - .6) return this.advance();
    const look = 4.5 + c.speed * .32, q = t + look; let tx, tz; if (q < L) { tx = A.x + ux * q; tz = A.z + uz * q; } else if (this.k === 1) { const D = this.wp[2], m = Math.hypot(D.x - B.x, D.z - B.z), e = Math.min(1, (q - L) / m); tx = lerp(B.x, D.x, e); tz = lerp(B.z, D.z, e); } else { const g = DIRS[this.nd]; tx = B.x + g[0] * (q - L); tz = B.z + g[1] * (q - L); }
    if (this.lat) { tx -= uz * this.lat; tz += ux * this.lat; } let v = this.cruise, left = L - t; const turn = this.nd !== this.d;
    if (turn) v = Math.min(v, this.k === 2 ? (this.wild ? 9 : 5.5) : Math.sqrt((this.wild ? 80 : 32) + 2 * (this.wild ? 11 : 5) * Math.max(0, left)));
    if (!this.wild && this.k === 1 && left < 30 && nodeInner(this.a, this.b)) { const s = lightState(this.d % 2); if (s === 0 || s === 1 && left > 9) v = Math.min(v, Math.sqrt(Math.max(0, 2 * 5 * (left - 1.5)))); }
    if (!this.wild || this.brakeFor) { const f = this.ahead(); if (f < 1e3) { v = Math.min(v, Math.sqrt(Math.max(0, 9 * (f - 2.2)))); if (f < 6 && c.speed < 1) { this.block += dt; if (this.block > 5 && this.hornT !== 1) { this.hornT = 1; if (near(c, 40) && Math.random() < .4) SND.horn(); } if (this.block > 11) { this.ghost = 2.5; this.block = 0; this.hornT = 0; } } else this.block = Math.max(0, this.block - dt * 2); } }
    if (!this.wild || this.bot) c.blink = turn && (this.k === 2 || left < 30) ? (this.nd === (this.d + 1) % 4 ? 1 : -1) : 0;
    if (this.scare > 0) { this.scare -= dt; v = Math.max(v, this.cruise * 1.7); } this.steerTo(tx, tz, v, dt); if (v < 3) this.stuck = 0;
  }
  ahead() {
    const c = this.car, s = Math.sin(c.h), k = Math.cos(c.h), R = 7 + c.speed * 1.25; let m = 1e4; const gh = this.ghost > 0; if (gh) this.ghost -= G.dt;
    let bo = null; const t = (x, z, w, l, o) => { const dx = x - c.x, dz = z - c.z, f = dx * s + dz * k; if (f < 0 || f > R + l) return; if (Math.abs(dx * k - dz * s) < c.c.W / 2 + w && f - c.c.L / 2 - l < m) { m = f - c.c.L / 2 - l; bo = o; } };
    if (!gh) for (const o of G.cars) if (o !== c && o !== this.skip && Math.abs(o.x - c.x) < 32 && Math.abs(o.z - c.z) < 32) { const al = Math.abs(Math.cos(o.h - c.h)); t(o.x, o.z, lerp(o.c.L / 2 * .8, o.c.W / 2, al) - .1, lerp(o.c.W / 2, o.c.L / 2, al), o); }
    for (const p of G.people) if (!p.hidden && !p.down && Math.abs(p.x - c.x) < 24 && Math.abs(p.z - c.z) < 24) t(p.x, p.z, .5, .3, p); this.bo = bo; return m;
  }
}
const nodeInner = (a, b) => a > 0 && b > 0 && a < NB && b < NB;

/* ---- zaludnianie okolicy gracza ---- */
let popT = 0;
function randEdge(r0, r1) { // odcinek ulicy w pierścieniu wokół gracza
  for (let i = 0; i < 14; i++) { const a = Math.random() * 6.283, r = rnd(r0, r1), x = G.player.x + Math.sin(a) * r, z = G.player.z + Math.cos(a) * r, [na, nb] = nearNode({ x, z }), d = Math.random() * 4 | 0; if (!nodeOk(na - DIRS[d][0], nb - DIRS[d][1])) continue; const t = rnd(12, 42), p = nodeP(na - DIRS[d][0], nb - DIRS[d][1]), q = rightOf(d), pt = { x: p.x + DIRS[d][0] * t + q[0] * LANE, z: p.z + DIRS[d][1] * t + q[1] * LANE }, e = dist2(pt, G.player); if (e < r0 || e > r1 + 40) continue; if (G.cars.some(c => dist2(c, pt) < 9)) continue; return { ...pt, a: na, b: nb, d, h: dirH(d) }; }
}
const randType = () => { const r = Math.random(); return r < .28 ? 'kompakt' : r < .58 ? 'sedan' : r < .74 ? 'suv' : r < .85 ? 'taxi' : r < .95 ? 'van' : 'sport'; };
const paintFor = t => CARS[t]?.kol ? CARS[t].kol : t === 'taxi' ? '#eeb01c' : t === 'policja' ? '#e9edf0' : t === 'van' ? rpick(['#e8e4da', '#8b9499', '#2f6f94']) : rpick(PAINT);
// miejsce parkingowe wpadające w ścianę lub płot pomijamy
const spotOk = s => ![-1.7, 0, 1.7].some(o => pushCircle({ x: s.x + Math.sin(s.h) * o, z: s.z + Math.cos(s.h) * o }, .95, groundY(s.x, s.z)));
function populate(dt) {
  if (G.room || (popT -= dt) > 0) return; popT = .22; const pl = G.player, tr = G.cars.filter(c => c.driver instanceof Driver && !c.cop && !c.mission);
  for (const c of [...G.cars]) { if (c === pl.car || c.net || c.mission || c.mine) continue; const d = dist2(c, pl); if (d > (touch ? c.parked ? 112 : 150 : c.parked ? 165 : 175) || c.dead && c.deadT > 14 && d > 30 || c.dead && c.deadT > 40) c.remove(); }
  const wies = RUCH.poza(pl); if (wies) RUCH.auta(tr); else if (tr.length < (RACE.on ? 3 : touch && NET.peers.size && (SET.lv > 4 || !SET.q) ? 5 : CFG.traffic)) { const e = randEdge(G.fresh ? 25 : 85, 150); if (e) { const t = randType(), c = new Car(t, paintFor(t), e.x, e.z, e.h); new Driver(c, e.a, e.b, e.d); c.vx = Math.sin(e.h) * 8; c.vz = Math.cos(e.h) * 8; } }
  let np = touch ? G.cars.reduce((n, c) => n + !!c.parked, 0) : 0; /* telefon: najwyżej kilkanaście aut na parkingach naraz */ for (const s of parking) { const d = dist2(s, pl); if (s.car && s.car.gone) s.car = null; if (d < (touch ? 92 : 120) && (d > 55 || G.fresh) && !s.car && np < (NET.peers.size ? 10 : 13) && !(s.t > G.time) && (s.ok ??= DRZWI.miejsce(s) && spotOk(s))) { if (G.cars.some(c => dist2(c, s) < 5)) continue; const t = s.hotel ? 'sport' : randType(); s.car = new Car(t, s.hotel ? '#d9a02b' : paintFor(t), s.x, s.z, s.h); s.car.parked = true; s.t = G.time + 90; break; } }
  const pd = G.people.filter(p => p.kind === 'ped'); for (const p of [...pd]) if (dist2(p, pl) > 105 || p.down && p.downT > 16) p.remove();
  if (wies) RUCH.ludzie(pd); else if (pd.length < CFG.peds) { const a = Math.random() * 6.283, r = G.fresh ? rnd(8, 70) : rnd(48, 85), i = clamp(Math.floor((pl.x + Math.sin(a) * r + HALF) / P), 0, NB - 1), j = clamp(Math.floor((pl.z + Math.cos(a) * r + HALF) / P), 0, NB - 1), s = Math.random() * 4 | 0, q = spot(i, j, s, rnd(-20, 20), rnd(21.8, 23.6)); if (dist2(q, pl) < 100 && (dist2(q, pl) > (G.fresh ? 6 : 42) || !inView(q))) { const p = new Person('ped', rpick(pedPool), q.x, q.z); p.bl = [i, j]; p.side = s; p.dirn = Math.random() < .5 ? 1 : -1; p.sp = rnd(1.15, 1.7); p.off = rnd(21.8, 23.6); } }
}
function inView(q) { const a = Math.atan2(q.x - G.cam.x, q.z - G.cam.z); return Math.abs(angDiff(a, G.yaw)) < .9; }
function pedStep(p, dt) {
  if (p.down) { p.downT += dt; p.vx *= Math.exp(-4 * dt); p.vz *= Math.exp(-4 * dt); p.phys(dt); if (p.hp > 0 && p.downT > 3.5) p.down = false; return; }
  if (p.flee > 0) { p.flee -= dt; const dx = p.x - p.from.x, dz = p.z - p.from.z, d = Math.hypot(dx, dz) || 1; p.move(dx / d, dz / d, 5.6, dt); if (p.flee <= 0) { p.fear = 0; const c = [clamp(Math.floor((p.x + HALF) / P), 0, 7), clamp(Math.floor((p.z + HALF) / P), 0, 7)]; p.bl = c; } return; }
  if (p.task) return p.task(p, dt); if (p.stand > 0) { p.stand -= dt; p.move(0, 0, 0, dt); return; } if (p.ul) return RUCH.krok(p, dt);
  // obchód chodnikiem dookoła kwartału
  const nx = (p.side + p.dirn + 4) % 4, d = DIRS[p.side], e = DIRS[nx], c = blockC(...p.bl), t = { x: c.x + (d[0] + e[0]) * p.off, z: c.z + (d[1] + e[1]) * p.off }, dx = t.x - p.x, dz = t.z - p.z, l = Math.hypot(dx, dz);
  if (l < .8) { if (Math.random() < .35 && !p.cross) { const i = p.bl[0] + e[0], j = p.bl[1] + e[1]; if (i >= 0 && j >= 0 && i < NB && j < NB) { p.bl = [i, j]; p.dirn *= -1; p.side = (nx + 2) % 4; p.cross = 1; p.side = (p.side - p.dirn + 4) % 4; return; } } p.cross = 0; p.side = nx; if (Math.random() < .2) p.stand = rnd(1, 4); return; }
  p.move(dx / l, dz / l, p.sp, dt); p.stk = p.v < .3 ? (p.stk || 0) + dt : 0; if (p.stk > 1.5) { p.stk = 0; p.dirn *= -1; p.side = (nx + 2) % 4; p.side = nx; }
}
function panic(x, z, r) { for (const p of G.people) if (p.kind === 'ped' && !p.down && Math.hypot(p.x - x, p.z - z) < r && !p.task) { p.flee = rnd(4, 8); p.from = { x, z }; p.fear = Math.random() < .5; } for (const c of G.cars) if (c.driver instanceof Driver && !c.cop && !c.mission && Math.hypot(c.x - x, c.z - z) < r) c.driver.scare = 4; }

/* ---- pięści i wybuchy ---- */
const FIST = { d: 26, r: 2.1, t: .38 };
function findTarget(from, yaw, range, cone) {
  let best = null, bs = 1e9; for (const p of G.people) { if (p === G.player || p.down || p.hidden || p.god || p.kind === 'net') continue; const d = dist2(p, from); if (d > range || d < .1) continue; const a = Math.abs(angDiff(Math.atan2(p.x - from.x, p.z - from.z), yaw)); if (a > cone && d > 1.4) continue; const s = d * (1 + a * 2.5) * (p.kind === 'foe' || p.kind === 'cop' ? .35 : 1.3); if (s < bs) { bs = s; best = p; } } return best;
}
G.blast = c => { for (const p of [...G.people]) { const d = dist2(p, c); if (d < 8 && !p.sit) p.hurt((8 - d) * 26, c.lastBy, { x: (p.x - c.x) / (d || 1) * 2, z: (p.z - c.z) / (d || 1) * 2 }); } for (const o of [...G.cars]) if (o !== c && !o.net) { const d = dist2(o, c); if (d < 9) { o.damage((9 - d) * 14, c.lastBy); o.vx += (o.x - c.x) / d * (9 - d); o.vz += (o.z - c.z) / d * (9 - d); } } panic(c.x, c.z, 55); if (c === G.player.car) { G.leaveCar(true); G.player.hurt(200, null); } if (c.lastBy === G.player) crime(1.2, c); c.driver = c.net ? c.driver : null; c.onBoom?.(); };

/* ---- policja ---- */
const LAW = { heat: 0, stars: 0, seen: 0, t: 0, bust: 0 };
function crime(n, at) { if (G.noLaw) return; const w = n >= 1 || G.people.some(p => (p.kind === 'ped' || p.kind === 'cop') && !p.down && dist2(p, at || G.player) < 32) || G.cars.some(c => c.cop && dist2(c, G.player) < 60); if (!w) return; LAW.heat = Math.min(5.4, LAW.heat + n * (LAW.heat > 3 ? .35 : 1)); if (LAW.heat >= 1) LAW.seen = G.time; }
function setStars(n) { LAW.heat = n; LAW.seen = G.time; }
function lawStep(dt) {
  const pl = G.player, was = LAW.stars; LAW.stars = Math.floor(LAW.heat); if (LAW.stars > was) SND.ding(); const cops = G.cars.filter(c => c.cop && !c.dead);
  if (!LAW.stars) { LAW.heat = Math.max(0, LAW.heat - dt * .06); for (const c of cops) { c.siren = false; if (dist2(c, pl) > 90 || c.driver?.foot) { if (c.driver?.foot) c.driver.foot.remove(); c.remove(); } else if (c.driver instanceof Cop) { const [a, b] = nearNode(c); const d = rpick([0, 1, 2, 3].filter(d => nodeOk(a - DIRS[d][0], b - DIRS[d][1]))); new Driver(c, a, b, d); } } LAW.bust = 0; return; }
  if (cops.some(c => dist2(c, pl) < 65 && clearLine(c.x, c.z, pl.x, pl.z, 2)) || G.people.some(p => p.kind === 'cop' && !p.down && dist2(p, pl) < 45)) LAW.seen = G.time; LAW.hide = clamp((G.time - LAW.seen) / (8 + LAW.stars * 3), 0, 1); if (LAW.hide >= 1) { LAW.heat = 0; LAW.stars = 0; HUD.toast('Zgubiłeś policję'); G.emit('clean'); return; }
  if ((LAW.t -= dt) < 0 && cops.length < Math.min(1 + LAW.stars, 5)) { LAW.t = 2.6; const e = randEdge(70, 120); if (e) { const c = new Car('policja', paintFor('policja'), e.x, e.z, e.h); c.cop = c.siren = true; new Cop(c, e); c.vx = Math.sin(e.h) * 12; c.vz = Math.cos(e.h) * 12; } }
  const sp = pl.car ? Math.abs(pl.car.speed) : pl.v; if (G.people.some(p => p.kind === 'cop' && !p.down && dist2(p, pl) < (pl.car ? 3.4 : 1.9)) && sp < 2.2 && !pl.down) { LAW.bust += dt; if (LAW.bust > (MIS.cur ? SET.easy ? 4.5 : 3 : 1.7)) G.busted(); } else LAW.bust = Math.max(0, LAW.bust - dt);
}
class Cop extends Driver {
  constructor(c, e) { super(c, e.a, e.b, e.d, { cruise: 26, wild: true }); }
  step(dt) {
    const c = this.car, pl = G.player, d = dist2(c, pl), los = d < 60 && clearLine(c.x, c.z, pl.x, pl.z, 1.6); this.goal = pl; this.cruise = 17 + LAW.stars * 2.4;
    if (this.foot) { c.in.t = c.speed > .4 ? -1 : 0; c.in.s = 0; const f = this.foot; if (f.down || f.gone) { this.dead = true; c.siren = true; if (f.down && f.downT > 12) { f.remove(); } return; } if (dist2(f, pl) > 30 || pl.car && Math.abs(pl.car.speed) > 9 && dist2(f, pl) > 9) { if (dist2(f, c) < 40) { f.remove(); this.foot = null; } } return; }
    if (this.dead) { c.in.t = 0; return; }
    const ps = pl.car ? Math.abs(pl.car.speed) : 0;
    if (d < 15 && ps < 3 && los) { if (Math.abs(c.speed) < 3.5) { const s = Math.sin(c.h), k = Math.cos(c.h); const f = this.foot = new Person('cop', { skin: SKIN[0], hair: HAIR[0], top: '#24486e', top2: '#24486e', legs: '#1b2430', shoe: '#111', cap: '#1b2c44' }, c.x + k * 1.7, c.z - s * 1.7, c.h); f.hp = 90; f.cd = 1; f.onHurt = () => crime(.9); f.onDown = () => crime(.8); } else this.steerTo(pl.x, pl.z, 0, dt); return; }
    if (los && d < 46) { const L = clamp(d / 30, 0, .7), tx = pl.x + (pl.car?.vx || 0) * L, tz = pl.z + (pl.car?.vz || 0) * L; this.steerTo(tx, tz, pl.car ? this.cruise : clamp(d * .8 - 6, 0, 16), dt); this.off = true; return; }
    if (this.off) this.regrid();
    super.step(dt);
  }
  regrid() { const c = this.car; this.off = false; const [a, b] = nearNode(c); let bd = 9, bk = 0; for (let k = 0; k < 4; k++) { if (!nodeOk(a - DIRS[k][0], b - DIRS[k][1])) continue; const e = Math.abs(angDiff(dirH(k), c.h)); if (e < bd) { bd = e; bk = k; } } this.a = a; this.b = b; this.d = bk; this.plan(); }
}
// pościg cywilnym autem: ludzie Prezesa taranują gracza
class Goon extends Cop { step(dt) { const c = this.car; this.goal = G.player; this.cruise = this.fast || 20; const d = dist2(c, G.player); if (d < 46 && clearLine(c.x, c.z, G.player.x, G.player.z, 1.6)) { this.off = true; const L = clamp(d / 30, 0, .6), v = G.player.car; return this.steerTo(G.player.x + (v?.vx || 0) * L, G.player.z + (v?.vz || 0) * L, v ? this.cruise : clamp(d * .7 - 4, 0, 12), dt); } if (this.off) this.regrid(); Driver.prototype.step.call(this, dt); } }
// policjant pieszo i osiłek: dobiega i łapie albo bije
function fighterStep(p, dt) {
  if (p.down) { p.downT += dt; p.vx *= Math.exp(-4 * dt); p.vz *= Math.exp(-4 * dt); p.phys(dt); return; }
  const pl = G.player, d = dist2(p, pl), cop = p.kind === 'cop'; if (!cop && !p.alert) { if (d < (p.sight || 12) && clearLine(p.x, p.z, pl.x, pl.z)) { p.alert = 1; p.onAlert?.(); } p.move(0, 0, 0, dt); return; }
  const los = d < 50 && clearLine(p.x, p.z, pl.x, pl.z), a = Math.atan2(pl.x - p.x, pl.z - p.z); let dx = Math.sin(a), dz = Math.cos(a);
  if (!los) { p.wk = (p.wk || 0) + dt; if (p.v < .8 && p.wk > .6) { p.side2 = Math.random() < .5 ? 1.3 : -1.3; p.wk = 0; } const b = a + (p.side2 || 0); dx = Math.sin(b); dz = Math.cos(b); if (Math.random() < dt * .7) p.side2 = 0; } else p.side2 = 0;
  if (d > 1.3) { const e = aroundCars(p, dx, dz, pl); p.move(e[0], e[1], cop ? 5.3 : p.fast || 5, dt); } else { p.move(0, 0, 0, dt); p.h = a; }
  if ((p.cd -= dt) < 0) { if (d < 1.7 && !pl.car && !cop) { p.punch = 1; p.pside = !p.pside; pl.hurt(6, p, { x: dx, z: dz }); SND.punch(); p.cd = rnd(.8, 1.4); } else p.cd = .2; }
}
// auto i człowiek: bok karoserii tylko odsuwa, przód potrąca raz, nikt nie zostaje w środku
function carsVsPeople(dt) {
  for (const c of G.cars) { const v = Math.hypot(c.vx, c.vz); if (v < 1.2) continue; const s = Math.sin(c.h), k = Math.cos(c.h), A = c.c.W / 2 + .28, B = c.c.L / 2 + .28; for (const p of G.people) { if (p.sit || p.hidden || p.kind === 'net' || p.down && p.downT > .1 || Math.abs(p.x - c.x) > 5 || Math.abs(p.z - c.z) > 5 || p.y > c.y + 1.4) continue; const dx = p.x - c.x, dz = p.z - c.z, f = dx * s + dz * k, q = dx * k - dz * s; if (Math.abs(f) >= B || Math.abs(q) >= A) continue;
    const mine = c === G.player.car, sd = q < 0 ? -1 : 1, fd = f < 0 ? -1 : 1, side = A - Math.abs(q) < B - Math.abs(f), nx = side ? k * sd : s * fd, nz = side ? -s * sd : k * fd, vn = c.vx * nx + c.vz * nz, F = side ? f : fd * B, Q = side ? sd * A : q + sd * 2.6 * dt;
    p.x = c.x + F * s + Q * k; p.z = c.z + F * k - Q * s; pushCircle(p, .34, p.y); if (vn < 3.5 || p.god || p.autoT > G.time) continue; p.autoT = G.time + 1.2;
    p.vx = c.vx * .75 + k * sd * 3; p.vz = c.vz * .75 - s * sd * 3; p.vy = clamp(v * .22, 1, 5); p.y += .05; p.hurt(vn * (p === G.player ? 3 : 6.5), mine ? G.player : null); if (!p.down && p !== G.player) { p.down = true; p.downT = 0; } c.vx *= .93; c.vz *= .93; SND.hit(.4); if (p === G.player) FX.shake = .3; if (mine && p !== G.player) { FX.shake = .15; crime(p.kind === 'cop' ? 1.2 : .7, p); panic(p.x, p.z, 26); } } }
}
// ludzie się nie przenikają: gracz delikatnie odsuwa przechodnia, a mijający się schodzą sobie z drogi
const PSEP = .5;
function peopleApart() {
  if (G.room || GAME.cur) return; const L = G.people.filter(p => !p.sit && !p.hidden && !p.down && !p.ride && !p.car && p.kind !== 'net' && dist2(p, G.player) < 60), fix = p => p.kind === 'npc' || p.god && p !== G.player || p.stand > 0;
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const a = L[i], b = L[j]; let dx = b.x - a.x, dz = b.z - a.z; if (Math.abs(dx) > PSEP || Math.abs(dz) > PSEP || Math.abs(a.y - b.y) > 1) continue; let d = Math.hypot(dx, dz); if (d >= PSEP) continue; if (d < .01) { dx = Math.sin(a.id); dz = Math.cos(a.id); d = 1; }
    const w = fix(a) === fix(b) ? .5 : fix(a) ? 0 : 1, m = PSEP - Math.min(d, PSEP) + .001, t = .35 * m; dx /= d; dz /= d; a.x -= (dx * m - dz * t) * w; a.z -= (dz * m + dx * t) * w; b.x += (dx * m - dz * t) * (1 - w); b.z += (dz * m + dx * t) * (1 - w); if (w) pushCircle(a, .34, a.y); if (w < 1) pushCircle(b, .34, b.y);
  }
}
