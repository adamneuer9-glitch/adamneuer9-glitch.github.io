/* Łatwe granie: prowadzenie do celu, stuknij i idź, czytelna mapa, wygląd postaci. */
'use strict';
SET.easy ??= true;

/* ---- wyszukiwanie drogi po siatce 2 m ---- */
const NAV = {
  C: 2, X: -886, Z: -1560, W: 644, H: 1140, ok: {},
  free(i, j, r) {
    if (i < 0 || j < 0 || i >= this.W || j >= this.H) return false; const m = this.ok[r] ||= new Int8Array(this.W * this.H), k = j * this.W + i; if (m[k]) return m[k] > 0;
    const x = this.X + i * 2, z = this.Z + j * 2; let f = groundY(x, z) > -.7 && z > ZN && z < ZS && x > XW && (x > -311 || z > WZ[0] && z < WZ[1]); if (f) eachSolid(x, z, Math.max(r, .8), b => { if (b.h < .45) return; const R = r < .8 && b.x1 - b.x0 < 1 && b.z1 - b.z0 < 1 ? .8 : r; const dx = x - clamp(x, b.x0, b.x1), dz = z - clamp(z, b.z0, b.z1); if (dx * dx + dz * dz < R * R) f = false; }); m[k] = f ? 1 : -1; return f;
  },
  cell(p, r) { const a = Math.round((p.x - this.X) / 2), b = Math.round((p.z - this.Z) / 2); for (let d = 0; d < 9; d++) { let best = null, bd = 1e9; for (let j = -d; j <= d; j++) for (let i = -d; i <= d; i++) if (Math.max(Math.abs(i), Math.abs(j)) === d && this.free(a + i, b + j, r)) { const q = Math.hypot(this.X + (a + i) * 2 - p.x, this.Z + (b + j) * 2 - p.z); if (q < bd) { bd = q; best = [a + i, b + j]; } } if (best) return best; } return null; },
  line(p, q, r) { const d = Math.hypot(q.x - p.x, q.z - p.z), n = Math.ceil(d / .9); for (let i = 1; i < n; i++) { const t = i / n; if (!this.free(Math.round((p.x + (q.x - p.x) * t - this.X) / 2), Math.round((p.z + (q.z - p.z) * t - this.Z) / 2), r)) return false; } return true; },
  // najpierw w oknie wokół obu punktów (szybko), dopiero potem w całym świecie
  path(p, t, r) { const a = this.cell(p, r), b = this.cell(t, r); if (!a || !b) return null; const m = 70, x0 = Math.max(0, Math.min(a[0], b[0]) - m), y0 = Math.max(0, Math.min(a[1], b[1]) - m), w = Math.min(this.W, Math.max(a[0], b[0]) + m) - x0, h = Math.min(this.H, Math.max(a[1], b[1]) + m) - y0, o = this.find(p, t, r, a, b, x0, y0, w, h); return o.hit || w * h > 3e5 ? o : this.find(p, t, r, a, b, 0, 0, this.W, this.H); },
  find(p, t, r, a, b, x0, y0, W, HH) {
    a = [a[0] - x0, a[1] - y0]; b = [b[0] - x0, b[1] - y0]; const N = W * HH, X = this.X + x0 * 2, Z = this.Z + y0 * 2, fr = (i, j) => i >= 0 && j >= 0 && i < W && j < HH && this.free(i + x0, j + y0, r), g = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), done = new Uint8Array(N), H = [], S = a[1] * W + a[0], E = b[1] * W + b[0];
    const push = (f, k) => { let i = H.length; H.push([f, k]); while (i) { const u = i - 1 >> 1; if (H[u][0] <= f) break; H[i] = H[u]; i = u; } H[i] = [f, k]; }, pop = () => { const o = H[0], e = H.pop(); if (H.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= e[0]) break; H[i] = H[c]; i = c; } H[i] = e; } return o; };
    const h = k => { const dx = Math.abs(k % W - b[0]), dy = Math.abs((k / W | 0) - b[1]); return 1.15 * (Math.max(dx, dy) + .414 * Math.min(dx, dy)); }; g[S] = 0; push(h(S), S); let near = S, nh = h(S);
    for (let n = 0; H.length && n < 400000; n++) { const k = pop()[1]; if (done[k]) continue; done[k] = 1; if (h(k) < nh) { nh = h(k); near = k; } if (k === E) break; const x = k % W, y = k / W | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy || !fr(x + dx, y + dy) || dx && dy && (!fr(x + dx, y) || !fr(x, y + dy))) continue; const q = k + dy * W + dx, c = g[k] + (dx && dy ? 1.414 : 1); if (c < g[q] - 1e-4) { g[q] = c; from[q] = k; push(c + h(q), q); } } }
    const L = []; for (let k = done[E] ? E : near; k >= 0; k = from[k]) L.push({ x: X + k % W * 2, z: Z + (k / W | 0) * 2 }); L.reverse(); if (done[E] && this.line(L[L.length - 1], t, r)) L.push({ x: t.x, z: t.z });
    const o = [{ x: p.x, z: p.z }]; let i = 0; while (i < L.length - 1) { let j = Math.min(L.length - 1, i + 24); while (j > i + 1 && !this.line(L[i], L[j], r)) j--; o.push(L[j]); i = j; } o.hit = !!done[E]; return o;
  }
};

/* ---- prowadzenie do celu ---- */
class AutoDrv extends Driver {
  constructor(c, g, h = c.h) { const old = c.driver, [a, b] = nearNode(c); let bk = 0, bd = 9; for (let k = 0; k < 4; k++) { if (!nodeOk(a - DIRS[k][0], b - DIRS[k][1])) continue; const e = Math.abs(angDiff(dirH(k), h)); if (e < bd) { bd = e; bk = k; } } super(c, a, b, bk, { cruise: 17, wild: true }); c.driver = old; this.brakeFor = true; this.goal = g; this.plan(); }
}
const onRoad = p => { const f = v => Math.abs(v - Math.round(v / P) * P); return Math.abs(p.x) < 264 && Math.abs(p.z) < 264 && Math.min(f(p.x), f(p.z)) < 8; };
const AUTO = {
  on: false, dest: null, idle: 0, told: 0,
  goal() { return this.dest || (G.on ? goal() || this.run() : null); },
  // ucieczka: najdalszy od ścigających róg miasta
  run() { const l = (Array.isArray(G.flee) ? G.flee.filter(o => !o.down && !o.gone && !o.dead) : LAW.stars && MIS.cur ? G.cars.filter(c => c.cop) : []); if (!l.length) { this.fl = null; return null; } if (!this.fl || dist2(this.fl, G.player) < 45) { const v = o => Math.min(...l.map(q => dist2(q, o))); this.fl = [[-192, -192], [192, -192], [-192, 192], [192, 192], [0, 0]].map(([x, z]) => ({ x, z, r: 6, run: true })).filter(o => dist2(o, G.player) > 70).sort((a, b) => v(b) - v(a))[0]; } return this.fl; },
  can() { const g = this.goal(); return !!g && G.on && !G.room && !G.cine && !G.freeze && !G.caught && !RACE.on && !GAME.cur && !G.player.ride && !G.player.down && $('tut').hidden && dist2(g, G.player) > Math.max(3, (g.r || 0) * .8); },
  start(d) { this.dest = d || null; if (!this.goal()) return; this.on = true; this.way = d ? null : G.way; this.path = this.drv = null; this.re = this.stuck = this.side = this.still = 0; this.idle = 0; if (!d) SND.ui(); },
  stop() { this.on = false; G.player.god = false; this.dest = null; this.path = this.drv = null; const c = G.player.car; if (c) c.blink = 0; G.tapM && (G.tapM.visible = false); },
  toggle() { this.on ? this.stop() : this.start(); },
  near(g, d) { if (d) { const c = d.car; this.stop(); if (c && !c.gone && nearCar() === c) G.enter(c); return true; } return false; },
  // zwraca kierunek marszu albo null; w aucie ustawia pedały i kierownicę
  step(dt, mx, my) {
    const p = G.player, c = p.car; if (!this.on) return null; if (Math.hypot(mx, my) > .3 || IN.gas || IN.brk || IN.hb) { this.stop(); return null; } if (G.freeze || G.cine || p.down || p.ride || RACE.on || GAME.cur || G.room) { if (this.dest || GAME.cur || RACE.on || G.room) this.stop(); return null; }
    if (this.way && G.way !== this.way) { if (c) c.in = { t: 0, s: 0, hb: 1 }; this.stop(); HUD.toast('Jesteś na miejscu'); return null; } p.god = !c && !LAW.stars && !G.people.some(q => q.kind === 'foe' && !q.down && dist2(q, p) < 20); const g = this.goal(); if (!g) { if ((this.still += dt) > 1.5) this.stop(); if (c) c.in = { t: 0, s: 0, hb: Math.abs(c.speed) < 2 ? 1 : 0 }; return null; }
    const d = dist2(p, g), r = g.r === undefined ? 4 : g.r; if (this.g0 && Math.hypot(this.g0.x - g.x, this.g0.z - g.z) > 4) this.path = null;
    if (this.md !== c) { this.md = c; this.path = this.drv = null; this.re = this.still = this.stuck = 0; } return c ? this.car(dt, c, g, d, r) : this.walk(dt, p, g, d, r);
  },
  walk(dt, p, g, d, r) {
    const stop = this.dest ? this.dest.car ? 2.2 : .8 : Math.max(1.6, Math.min(r * .6, 3)); if (d < stop || this.dest?.car && nearCar() === this.dest.car) { if (!this.near(g, this.dest) && (this.still += dt) > 1) this.stop(); return { x: 0, z: 0, v: 0 }; } this.still = 0;
    if (!this.path && (this.re -= dt) <= 0) { this.path = NAV.path(p, g, .55); this.k = 1; this.g0 = { x: g.x, z: g.z }; this.re = .6; } const L = this.path; if (!L) return null;
    while (this.k < L.length && dist2(p, L[this.k]) < 1.1) this.k++; const t = L[this.k] || g; let dx = t.x - p.x, dz = t.z - p.z; const m = Math.hypot(dx, dz) || 1; dx /= m; dz /= m;
    const rv = this.lp ? Math.hypot(p.x - this.lp[0], p.z - this.lp[1]) / Math.max(dt, .001) : 9; this.lp = [p.x, p.z]; this.rv = lerp(this.rv ?? 5, Math.min(rv, 9), 1 - Math.exp(-6 * dt));
    if (this.rv < .8) { if ((this.stuck += dt) > .5) { this.stuck = 0; this.side = .6; this.sg = Math.random() < .5 ? 1 : -1; if (++this.tries > 3) { this.tries = 0; this.path = null; } } } else { this.stuck = 0; if (this.rv > 3 && this.side <= 0) this.tries = 0; } if (this.side > 0) { this.side -= dt; const q = dx; dx = dx * .3 - dz * this.sg; dz = dz * .3 + q * this.sg; }
    if (!look && IN.lookT > .8) G.yaw += angDiff(Math.atan2(dx, dz), G.yaw) * (1 - Math.exp(-2.2 * dt)); return { x: dx, z: dz, v: d > 9 ? 5.6 : 3.4 };
  },
  car(dt, c, g, d, r) { c.in.hb = 0;
    const chase = r === 0 && !g.foot, ga = Math.atan2(g.x - c.x, g.z - c.z); this.ut = (this.ut || 0) - dt; if (chase && this.drv && this.ut < 0 && d > 22 && onRoad(c) && Math.abs(angDiff(ga, c.h)) > 2.1) { this.ut = 5; this.drv = new AutoDrv(c, g, ga); } const D = this.drv ||= new AutoDrv(c, g); if (D.car !== c) { this.drv = null; return null; } D.goal = g;
    if (this.dest) { this.stop(); return null; } const halt = () => { c.in = { t: c.speed > .4 ? -1 : 0, s: 0, hb: Math.abs(c.speed) < 2 ? 1 : 0 }; };
    if (chase && !g.tail && !g.foot && d < 45 && NAV.line(c, g, .8)) { D.steerTo(g.x, g.z, 32, dt); return null; } D.cruise = chase ? 27 : G.timer != null || g.run ? 23 : 18;
    if (!chase && d < Math.max(g.foot ? 9 : 3.2, r * .75)) { halt(); if (Math.abs(c.speed) < .6 && (this.still += dt) > 2.2) { this.still = 0; if (!c.mission || g.foot) { G.leaveCar(); this.path = null; } else this.stop(); } return null; } this.still = 0;
    // długa trasa ulicami, końcówka i place po siatce
    if (g.tail) { const v = Math.abs(g.tail.speed), q = clamp(v + (d - 34) * .35, 0, 20); if (d < 22) { D.steerTo(c.x + Math.sin(c.h) * 9, c.z + Math.cos(c.h) * 9, 0, dt); return null; } D.cruise = q; } const gr = dist2(c, { x: clamp(g.x, -256, 256), z: clamp(g.z, -256, 256) }); if (!this.path && onRoad(c) && gr > (chase ? 0 : 46)) { D.step(dt); return null; }
    if (!this.path || (this.re -= dt) <= 0) { this.path = NAV.path(c, g, 1.7); this.k = 1; this.g0 = { x: g.x, z: g.z }; this.re = 5; } const L = this.path; if (!L) return null; while (this.k < L.length && dist2(c, L[this.k]) < 4.2) this.k++;
    if (this.k >= L.length) { halt(); if (Math.abs(c.speed) < .6) { if (chase) this.path = null; else { G.leaveCar(); this.path = null; } } return null; }
    const A = L[this.k - 1], B = L[this.k], l = Math.hypot(B.x - A.x, B.z - A.z) || 1, u = clamp(((c.x - A.x) * (B.x - A.x) + (c.z - A.z) * (B.z - A.z)) / l + 5, 0, l), e = Math.abs(angDiff(Math.atan2(B.x - c.x, B.z - c.z), c.h)); D.steerTo(A.x + (B.x - A.x) / l * u, A.z + (B.z - A.z) / l * u, Math.min(11, e > .6 ? 4 : 5 + dist2(c, B) * .22), dt); if (l > 40 && onRoad(c) && gr > 70) this.path = null; return null;
  },
  ui(dt) {
    const b = $('bauto'), can = this.can(), show = this.on && !G.cine && !G.freeze || can; b.hidden = !show; document.body.classList.toggle('auto', this.on); document.body.classList.toggle('easy', SET.easy); if (show) { const t = this.on ? 'Stop' : G.player.car ? 'Jedź za mnie' : 'Zaprowadź mnie'; if ($('bautot').textContent !== t) $('bautot').textContent = t; }
    const busy = IN.mx || IN.my || IN.gas || IN.brk || look || this.on || panelOpen || !$('say').hidden || G.cine; this.idle = busy ? 0 : this.idle + dt; const nud = SET.easy && this.idle > 7; b.classList.toggle('pulse', nud && can && !ctx); $('bact').classList.toggle('pulse', SET.easy && !!ctx && this.idle > 3 || !!(ctx && G.pick)); if (nud && can && !ctx && this.told < 3 && !this.said) { this.said = true; this.told++; HUD.toast('Dotknij żółtego przycisku, a gra zaprowadzi Cię do celu'); } if (!nud) this.said = false;
  }
};
// stuknięcie w ziemię: idź tam; stuknięcie w auto: podejdź i wsiądź
function bindTap() {
  const cv = $('cv'); let s = null; cv.addEventListener('pointerdown', e => { s = e.pointerType === 'mouse' ? null : { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }; });
  cv.addEventListener('pointerup', e => {
    if (!s || s.id !== e.pointerId || performance.now() - s.t > 260 || Math.hypot(e.clientX - s.x, e.clientY - s.y) > 9 || !SET.easy || !G.on || panelOpen || G.cine || G.freeze || G.room || GAME.cur || RACE.on || G.player.car || G.player.ride || G.player.down || !$('tut').hidden) return;
    const v = new T.Vector3(), near = G.cars.filter(c => !c.dead && Math.abs(c.speed) < 2 && dist2(c, G.player) < 40).map(c => { v.set(c.x, c.y + .7, c.z).project(camera); return [v.z > 1 ? 1e9 : Math.hypot((v.x + 1) / 2 * innerWidth - e.clientX, (1 - v.y) / 2 * innerHeight - e.clientY), c]; }).sort((a, b) => a[0] - b[0])[0];
    if (near && near[0] < 44) return AUTO.start({ x: near[1].x, z: near[1].z, r: 2, car: near[1] });
    const R = new T.Raycaster(); R.setFromCamera(new T.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camera); const q = R.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -G.player.y), v); if (!q || dist2(q, G.player) > 60 || dist2(q, G.player) < 1.2 || groundY(q.x, q.z) < -.9) return;
    if (!G.tapM) { G.tapM = new T.Mesh(new T.RingGeometry(.34, .5, 30).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffb62e', transparent: true, opacity: .95, depthWrite: false, fog: false })); scene.add(G.tapM); } G.tapM.position.set(q.x, groundY(q.x, q.z) + .06, q.z); G.tapM.visible = true; AUTO.start({ x: q.x, z: q.z, r: .8 });
  });
}

/* ---- mapa: jasny plan miasta z ikonami ---- */
const PINS = {
  dom: ['Dom', '#1f8a86', 'M4 11.500L12 4l8 7.500M6.500 10v9.500h11V10'], uroda: ['Studio Blask', '#c04a86', 'M9 21h6v-8H9zM10 13V7l4-3v9M7 21h10'], garbatka: ['Szkoła Garbatka', '#a85a22', 'M3 20h18M5 20v-8l7-6 7 6v8M10 20v-5h4v5M12 6V3'], zse: ['Elektryk ZSE', '#c79a12', 'M13 3L6 13h5l-1 8 8-11h-5z'], warsztat: ['Warsztat Młodego', '#8a5a34', 'M15 4a5 5 0 00-4.500 7L4 17.500 6.500 20l6.500-6.500A5 5 0 0020 9l-3 2-2.500-2.500L16.500 5z'], ciuchy: ['Ciuchy', '#a94f6d', 'M8 4L3 8l2.500 3L7 10v10h10V10l1.500 1L21 8l-5-4c-1 2-7 2-8 0z'], salon: ['Salon aut', '#24313a', 'M3 16v-4l3-1 2-4h8l2 4 3 1v4zM7 16v2M17 16v2'],
  tuning: ['Tuning', '#7b2f3f', 'M12 8.500a3.500 3.500 0 100 7 3.500 3.500 0 000-7zM12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2'], lakiernia: ['Lakiernia', '#2f6f94', 'M12 3.500c4 5 6 7.500 6 10.500a6 6 0 01-12 0c0-3 2-5.500 6-10.500z'], zapiekanki1: ['Zapiekanki', '#b86a1e', 'M4 14c0-6 16-6 16 0zM4 17.500h16'], zapiekanki2: ['Zapiekanki', '#b86a1e', 'M4 14c0-6 16-6 16 0zM4 17.500h16'],
  klub: ['Klub Fala', '#c2257d', 'M9 18V6l10-2v12M9 18a2.500 2.500 0 11-5 0 2.500 2.500 0 015 0zM19 16a2.500 2.500 0 11-5 0 2.500 2.500 0 015 0z'], bank: ['Bank', '#2f6b52', 'M4 9.500L12 4l8 5.500zM6.500 10v7M12 10v7M17.500 10v7M4 20h16'], galeria: ['Galeria Wilk', '#2f6bff', 'M5 8h14l-1 12H6zM9 8a3 3 0 016 0'], wyscig: ['Wyścig', '#16181c', 'M6 21V4h13l-3 4 3 4H6'],
  plac: ['Plac zabaw', '#d8742c', 'M5 20L9 5h6l4 15M9 5v9M15 5v9M8 14h8'], kosciol: ['Kościół', '#6b7f4a', 'M12 3v18M7.500 8h9'], korona: ['Galeria Korona', '#b23a3a', 'M4 18V8l4 4 4-6 4 6 4-4v10z'], molendy: ['Molendy', '#5b7d3a', 'M4 11.500L12 4l8 7.500M6.500 10v9.500h11V10'], ponikwa: ['Ponikwa', '#5b7d3a', 'M4 11.500L12 4l8 7.500M6.500 10v9.500h11V10'], dziewiatka: ['Garbatka-Dziewiątka', '#5b7d3a', 'M4 11.500L12 4l8 7.500M6.500 10v9.500h11V10'], bakowiec: ['Bąkowiec', '#5b7d3a', 'M4 11.500L12 4l8 7.500M6.500 10v9.500h11V10'], poli: ['Politechnika', '#3f6fb0', 'M3 9l9-4 9 4-9 4zM7 11v5c3 2 7 2 10 0v-5']
};
for (const k in PINS) PINS[k].p = new Path2D(PINS[k][2]);
function drawBase() {
  mapC = document.createElement('canvas'); mapC.width = 1932; mapC.height = 3435; const g = mapC.getContext('2d'); g.scale(1.5, 1.5); g.translate(890, 1568); const R = (c, x, z, w, h) => { g.fillStyle = c; g.fillRect(x, z, w, h); };
  R('#dfe5ea', -890, -1568, 1288, 2290); R('#eadfc4', 276, -1568, 40, 2290); R('#7fb4d6', 308, -1568, 100, 2290); R('#cfc6b3', 263, -325, 13, 650); SZK.map(R); SZK.map2(g); R('#b08a5e', 270, PIER_Z - 10, PIER_X - 270, 20); R('#ffffff', -263, -263, 526, 526);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const c = blockC(i, j); g.fillStyle = { P: '#bfdcb8', H: '#dfe3d6', S: '#e6dfd0', I: '#d3d9de', C: '#dce1e8' }[LAYOUT[j][i]] || '#dce1e8'; g.beginPath(); g.roundRect(c.x - 26, c.z - 26, 52, 52, 4); g.fill(); }
  const s = new Set(); for (const l of grid.values()) for (const b of l) if (!s.has(b) && b.x1 - b.x0 > 3 && b.z1 - b.z0 > 3 && b.x0 < 262) { s.add(b); R('#a9b4c1', b.x0, b.z0, b.x1 - b.x0, b.z1 - b.z0); }
  SZK.map2(g, 1);
}
function pinAt(g, x, y, r, c, path, label) { g.save(); g.setTransform(1, 0, 0, 1, x, y); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = r * .16; g.strokeStyle = '#fff'; g.stroke(); if (path) { const k = r * 1.25 / 24; g.scale(k, k); g.translate(-12, -12); g.lineWidth = 2.4; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.stroke(path); } g.restore(); if (label) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.font = `700 ${r * .95}px Archivo,sans-serif`; g.textAlign = 'center'; g.lineWidth = r * .3; g.lineJoin = 'round'; g.strokeStyle = '#ffffffe6'; g.fillStyle = '#1a2028'; g.strokeText(label, x, y + r * 2.05); g.fillText(label, x, y + r * 2.05); g.restore(); } }
const BANG = new Path2D('M12 4.500v9M12 18.500v.500');
function route(g, k, w) { const t = goal(); if (!t) return; const L = gps(t); for (const [c, q] of [['#ffffff', 1.55], ['#ff7a1a', 1]]) { g.strokeStyle = c; g.lineWidth = w * q / k; g.lineJoin = g.lineCap = 'round'; g.beginPath(); L.forEach((p, i) => i ? g.lineTo(p.x, p.z) : g.moveTo(p.x, p.z)); g.stroke(); } }
function meAt(g, x, y, r, a) { g.save(); g.setTransform(1, 0, 0, 1, x, y); g.rotate(a); g.beginPath(); g.moveTo(0, -r); g.lineTo(r * .72, r * .78); g.lineTo(0, r * .42); g.lineTo(-r * .72, r * .78); g.closePath(); g.fillStyle = '#0f6bff'; g.strokeStyle = '#fff'; g.lineWidth = r * .24; g.lineJoin = 'round'; g.stroke(); g.fill(); g.restore(); }
function blips(g, X, r, full) {
  const D = (p, c, q, i, l) => pinAt(g, ...X(p), q, c, i, l), me = PLACE.P(), m = STORY[G.save.mis], t = goal();
  if (G.save.mis > 0) for (const k in PINS) { if (!full && (MIS.cur || dist2(POI[k], me) > 60)) continue; if (G.way?.k === k) continue; if (m && !MIS.cur && dist2(POI[k], m.at()) < 14) continue; D(POI[k], PINS[k][1], r * .82, PINS[k].p, full > 1 && PINS[k][0]); }
  for (const c of G.cars) if (c.cop) D(c, Math.floor(G.time * 4) % 2 ? '#2a6bff' : '#ff2a2a', r * .5); for (const p of G.people) if (p.kind === 'foe' && !p.down) D(p, '#d3202f', r * .5); for (const q of NET.peers.values()) if (q.x !== undefined) D(q.m, '#12a374', r * .7, null, full && q.nick);
  if (m && !MIS.cur) D(m.at(), '#ff7a1a', r * 1.1, BANG, full && 'Misja'); if (t && (MIS.cur || G.way)) D(t, '#ff7a1a', r * .95, BANG, full && (G.way?.k ? PINS[G.way.k][0] : 'Cel'));
}
function minimap() {
  const c = $('mm'), W = c.width, g = c.getContext('2d'), p = PLACE.P(), z = p.car ? 1.05 : 1.7, a = G.yaw + Math.PI; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#dfe5ea'; g.fillRect(0, 0, W, W); g.translate(W / 2, W * .6); g.scale(z, z); g.rotate(a); g.translate(-p.x, -p.z); g.drawImage(mapC, -890, -1568, 1288, 2290); route(g, z, 15);
  const s = Math.sin(a), k = Math.cos(a), R0 = W / 2 - 34; blips(g, o => { const x = (o.x - p.x) * z, y = (o.z - p.z) * z; let X = x * k - y * s, Y = x * s + y * k + W * .1; const d = Math.hypot(X, Y); if (d > R0) { X *= R0 / d; Y *= R0 / d; } return [X + W / 2, Y + W / 2]; }, 30, 0); meAt(g, W / 2, W * .6, 27, -(p.car ? p.car.h : p.h) + G.yaw);
}
const MAPV = { z: 1.5 };
function openMap() {
  if (!G.on) return; G.mapN = (G.mapN | 0) + 1; const w = el('div', 'mapw'), c = el('canvas'), zb = el('div', 'mapz'), li = el('div', 'mlist'); w.append(c, zb); const V = MAPV, me = PLACE.P(); V.x = clamp(me.x, -870, 270); V.z0 = me.z; let S = 1;
  const draw = () => { const r = c.getBoundingClientRect(), k = Math.min(devicePixelRatio, 3); c.width = Math.max(50, r.width * k); c.height = Math.max(50, r.height * k); const g = c.getContext('2d'); S = Math.max(V.z, Math.min(r.width / 1288, r.height / 2290)) * k; V.k = k; g.fillStyle = '#7fb4d6'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#dfe5ea'; g.fillRect(0, 0, c.width / 2 + (300 - V.x) * S, c.height); g.setTransform(S, 0, 0, S, c.width / 2 - V.x * S, c.height / 2 - V.z0 * S); g.drawImage(mapC, -890, -1568, 1288, 2290); route(g, S, 6 * k); const X = p => [(p.x - V.x) * S + c.width / 2, (p.z - V.z0) * S + c.height / 2]; blips(g, X, 13 * k, V.z > 1.2 ? 2 : 1); const q = PLACE.P(); meAt(g, ...X(q), 15 * k, Math.PI - (q.car ? q.car.h : q.h)); };
  const zoom = f => { V.z = clamp(V.z * f, .16, 4); draw(); }; for (const [t, l, f] of [['+', 'Przybliż', () => zoom(1.5)], ['−', 'Oddal', () => zoom(1 / 1.5)], ['Ja', 'Pokaż, gdzie jestem', () => { const q = PLACE.P(); V.x = q.x; V.z0 = q.z; V.z = Math.max(V.z, 1.9); draw(); }]]) { const b = el('button', '', t); b.setAttribute('aria-label', l); b.onclick = f; zb.append(b); }
  const fill = () => {
    li.replaceChildren(); const row = (n, col, path, p, on, f) => { const b = el('button', on ? 'on' : ''), i = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), q = document.createElementNS('http://www.w3.org/2000/svg', 'path'); i.setAttribute('viewBox', '0 0 24 24'); q.setAttribute('d', path); i.append(q); const s = el('i'); s.style.background = col; s.append(i); b.append(s, el('span', '', n), el('small', '', `${Math.round(dist2(p, PLACE.P()))} m`)); b.onclick = f; li.append(b); }, m = STORY[G.save.mis], t = MIS.cur ? G.target : null;
    if (t?.x !== undefined) row('Cel misji', '#ff7a1a', 'M12 4.500v9M12 18.500v.500', t, !0, () => see(t)); else if (m && !MIS.cur) row(`Misja: ${m.place}`, '#ff7a1a', 'M12 4.500v9M12 18.500v.500', m.at(), !G.way, () => { G.way = null; see(m.at()); });
    if (G.save.mis > 0 && !MIS.cur) for (const k in PINS) if (k !== 'zapiekanki2') { const o = POI[k], on = G.way?.k === k; row(PINS[k][0], PINS[k][1], PINS[k][2], o, on, () => { G.way = on ? null : { x: o.x, z: o.z, k }; see(o); }); }
    if (AUTO.goal() && !G.room && dist2(AUTO.goal(), PLACE.P()) > 8) { const b = el('button', 'go', G.player.car ? 'Zawieź mnie tam' : 'Zaprowadź mnie tam'); b.onclick = () => { closePanel(); AUTO.start(); }; li.prepend(b); }
  }, see = p => { V.x = (p.x + PLACE.P().x) / 2; V.z0 = (p.z + PLACE.P().z) / 2; const r = c.getBoundingClientRect(); V.z = clamp(Math.min(r.width / (Math.abs(p.x - PLACE.P().x) + 90), r.height / (Math.abs(p.z - PLACE.P().z) + 90)), .16, 2.2); draw(); fill(); li.scrollTop = 0; };
  const pt = new Map(); let mv = 0; c.onpointerdown = e => { c.setPointerCapture(e.pointerId); pt.set(e.pointerId, [e.clientX, e.clientY]); if (pt.size === 1) mv = 0; }; c.onpointermove = e => { const o = pt.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1]; mv += Math.hypot(dx, dy); if (pt.size === 2) { const q = [...pt].find(q => q[0] !== e.pointerId)[1]; V.z = clamp(V.z * Math.hypot(e.clientX - q[0], e.clientY - q[1]) / (Math.hypot(o[0] - q[0], o[1] - q[1]) || 1), .16, 4); } else { V.x = clamp(V.x - dx * V.k / S, -880, 390); V.z0 = clamp(V.z0 - dy * V.k / S, -1560, 708); } pt.set(e.pointerId, [e.clientX, e.clientY]); draw(); };
  c.onpointercancel = e => pt.delete(e.pointerId); c.onpointerup = e => { pt.delete(e.pointerId); if (mv > 9 || pt.size || MIS.cur || G.save.mis < 1) return; const r = c.getBoundingClientRect(), x = V.x + (e.clientX - r.left - r.width / 2) * V.k / S, z = V.z0 + (e.clientY - r.top - r.height / 2) * V.k / S; const h = Object.keys(PINS).find(k => Math.hypot(POI[k].x - x, POI[k].z - z) < 20 * V.k / S); G.way = h ? { x: POI[h].x, z: POI[h].z, k: h } : { x, z }; draw(); fill(); };
  panel('Mapa', [], false, w); $('panel').classList.add('full'); $('pl').append(li); fill(); draw(); const t = goal(); if (t) see(t); MAPV.draw = draw;
}
addEventListener('resize', () => { if ($('panel').classList.contains('full') && !$('panel').hidden) MAPV.draw?.(); });

/* ---- wygląd postaci ---- */
const COL = { t1: ['#8c2f22', '#b5602a', '#c08a2c', '#3f5c3a', '#2f5e68', '#2f4a7d', '#54406b', '#b88a94', '#cfc8b8', '#6b6f74', '#24262b'], t2: ['#1d232e', '#33496e', '#6d86a8', '#4a4a3a', '#7a6248', '#5a2a34', '#b9b3a4', '#17181c'], t3: ['#5b3a26', '#17181c', '#e6e4de', '#8c2f22', '#2f4a7d', '#b58a35'], t4: ['#1b1614', '#4a2c1a', '#7a4a26', '#8a3518', '#b98a4a'] };
const okCol = c => /^#[0-9a-f]{6}$/.test(c);
// tylko znane wartości, bo tak samo czytamy wygląd innych graczy
function wearOf(w) { const o = {}; if (!w || typeof w !== 'object') return o; for (const k of ['t1', 't2', 't3', 't4']) if (okCol(w[k])) o[k] = w[k]; if (AVS[w.av]) o.av = w.av; else { if (okCol(w.top)) o.top = w.top; if (okCol(w.legs)) o.legs = w.legs; } return o; }
const WARD = {
  on: false, z: 0, a: 0,
  open(first) {
    const p = G.player; if (p.car || p.ride) return HUD.toast('Najpierw wysiądź z auta'); if (MIS.cur && !MIS.cur.job) return HUD.toast('Przebierzesz się po misji'); if (GAME.cur || RACE.on || G.room && !this.shop) return HUD.toast('Przebierz się na zewnątrz'); if (panelOpen) closePanel(); AUTO.stop(); this.on = true; this.first = first; panelOpen = true; clearInput(); this.h0 = p.h; this.z = this.zt = 0; this.hs = null; this.f = p.h; if (G.on) { let bd = -1; for (let i = 0; i < 12; i++) { const a = p.h + i * .5236, s = Math.sin(a), k = Math.cos(a); let n = 0; while (n < 7 && !insideSolid(p.x + s * n, p.z + k * n, 1.2)) n += .5; if (n > bd + .6) { bd = n; this.f = a; } } } p.h = this.f; document.body.classList.add('ward'); $('ward').hidden = false; $('wok').textContent = first ? 'Zaczynamy' : 'Gotowe'; $('wnick').value = $('nick').value || G.nick || ''; this.fill();
  },
  close() { if (!this.on) return; this.on = false; panelOpen = false; $('ward').hidden = true; document.body.classList.remove('ward'); G.nick = $('wnick').value.trim().slice(0, 14) || G.nick; $('nick').value = G.nick || ''; G.cdd = null; G.fov = null; G.yaw = G.player.h; G.persist(); if (this.first) { this.first = false; begin(); } },
set(k, v) { const S = G.save; S.wear = k === 'av' ? { av: v } : { av: LU.who(look0()), ...S.wear, [k]: v }; if (!v) delete S.wear[k]; if (k === 'av') S.outfit = 'start'; dress(); SND.ui?.(); G.persist(); this.fill(); },
  rnd() { const S = G.save, r = rpick, av = r(Object.keys(AVS).filter(k => k !== LU.who(look0()))), q = (k, p) => Math.random() < p ? { [k]: r(COL[k]) } : {}; S.outfit = 'start'; S.wear = { av, ...q('t1', .6), ...q('t2', .5), ...q('t3', .3) }; dress(); G.persist(); this.fill(); },
  fill() {
    const o = look0(), S = G.save, L = $('wl'), y = L.scrollTop, av = LU.who(o); L.replaceChildren(); const row = (n, z) => { const d = el('div', 'wr'), r = el('div', 'wo'); d.append(el('b', '', n), r); d.addEventListener('pointerdown', () => { this.zt = z; }); L.append(d); return r; }, cols = (n, k, z = 0) => { const r = row(n, z), b = el('button', 'org' + (o[k] ? '' : ' on'), 'Bez zmian'); b.setAttribute('aria-pressed', !o[k]); b.onclick = () => this.set(k, null); r.append(b); COL[k].forEach((c, i) => { const b = el('button', 'sw' + (o[k] === c ? ' on' : '')); b.style.setProperty('--c', c); b.setAttribute('aria-label', `${n} ${i + 1}`); b.setAttribute('aria-pressed', o[k] === c); b.onclick = () => this.set(k, c); r.append(b); }); };
    let r = row('Kim grasz', 0); r.classList.add('kto'); Object.entries(AVS).forEach(([k, n], i) => { const b = el('button', k === av ? 'on' : ''), f = el('i'); f.style.backgroundPosition = `${i / (Object.keys(AVS).length - 1) * 100}% 0`; b.append(f, el('span', '', n)); b.setAttribute('aria-pressed', k === av); b.onclick = () => this.set('av', k); r.append(b); });
    if (S.outfits.length > 1) { r = row('Kupione stroje', 0); for (const k of S.outfits) { const on = S.outfit === k && !S.wear?.t1, b = el('button', on ? 'on' : '', OUTFITS[k].n); b.setAttribute('aria-pressed', on); b.onclick = () => { S.outfit = k; S.wear = { av }; dress(); G.persist(); this.fill(); }; r.append(b); } }
    cols('Kurtka lub bluza', 't1'); cols('Spodnie', 't2'); cols('Buty', 't3'); if (AV_HAIR.includes(av)) cols('Włosy', 't4', 1); L.scrollTop = y;
  },
  cam(dt) {
    for (const q of [...G.people]) if (q.kind === 'ped' && dist2(q, G.player) < 7) q.remove();
    const p = this.sub || G.player, W = innerWidth < innerHeight, e = 1 - Math.exp(-6 * (dt || .016)), zz = this.z = lerp(this.z, this.zt, e), z = Math.min(zz, 1), z2 = Math.max(0, zz - 1), H = p.hp3 || { x: p.x, y: p.y + 1.6, z: p.z }, q = this.hs ||= new T.Vector3().copy(H); q.lerp(H, Math.min(1, e * 2)); const d = lerp(lerp(W ? 4.4 : 3.7, W ? 1.7 : 1.25, z), W ? .92 : .66, z2), y = lerp(lerp(W ? .55 : .92, q.y - p.y + (W ? -.12 : -.02), z), q.y - p.y + (W ? -.03 : .065), z2), s = Math.sin(this.f), k = Math.cos(this.f), cx = lerp(p.x, q.x, z), cz = lerp(p.z, q.z, z), F = lerp(40, 30, z2), off = W ? 0 : lerp(lerp(.95, .33, z), .135, z2) * clamp(innerWidth / innerHeight / 2.3, .5, 1.15); if (Math.abs(camera.fov - F) > .01) { camera.fov = F; camera.updateProjectionMatrix(); } const ox = k * off, oz = -s * off; camera.position.set(cx + s * d + ox, p.y + y + .25 * (1 - z) + .02, cz + k * d + oz); camera.lookAt(cx + ox, p.y + y, cz + oz); G.cam.copy(camera.position); G.yaw = this.f + Math.PI;
  },
  init() { GB.init(); $('wok').onclick = () => this.job ? this.done?.(1) : this.close(); $('wrnd').onclick = () => this.job ? this.done?.('quit') : this.rnd(); let x = null; const c = $('wspin'); c.onpointerdown = e => { x = e.clientX; c.setPointerCapture(e.pointerId); }; c.onpointermove = e => { if (x != null) { (this.sub || G.player).h += (e.clientX - x) * .012; x = e.clientX; } }; c.onpointerup = c.onpointercancel = () => { x = null; }; MENU.fryzjer = () => { closePanel(); if (G.room) HUD.toast('Fryzurę zmienisz w menu: Postać i ubrania'); else this.open(); }; }
};
