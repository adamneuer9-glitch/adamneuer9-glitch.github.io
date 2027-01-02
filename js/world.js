/* Port Wilczy: generowanie miasta, nieba, wody i kolizji */
'use strict';
const T = THREE;
const P = 64, RW = 14, NB = 8, HALF = 256, BH = 25;           // skok siatki, szerokość ulicy, liczba kwartałów
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const angDiff = (a, b) => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
// Math.hypot w przeglądarce przy każdym wywołaniu zajmuje kawałek pamięci, a gra liczy odległości tysiące razy na klatkę; pamięć po nich trzeba potem sprzątać, co zatrzymuje obraz
{ const h = Math.hypot; Math.hypot = function (a, b, c, d) { switch (arguments.length) { case 2: return Math.sqrt(a * a + b * b); case 3: return Math.sqrt(a * a + b * b + c * c); case 4: return Math.sqrt(a * a + b * b + c * c + d * d); default: return h.apply(Math, arguments); } }; }
const dist2 = (a, b) => { const x = a.x - b.x, z = a.z - b.z; return Math.sqrt(x * x + z * z); };
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = rng(77), rr = (a, b) => a + R() * (b - a), pick = a => a[R() * a.length | 0];
const rnd = (a, b) => a + Math.random() * (b - a), rpick = a => a[Math.random() * a.length | 0];
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];             // N E S W (z- to północ)

const LAYOUT = ['HHHPMMMM', 'HHMMMDDO', 'HHMDDDMM', 'HMPDSDDM', 'MMMDDPMM', 'IMMMMMMM', 'IIWMMMIC', 'IIIPIICC'];
const PIER_Z = -32, PIER_X = 392;
const blockC = (i, j) => ({ x: (i - 3.5) * P, z: (j - 3.5) * P });
const nodeP = (a, b) => ({ x: a * P - HALF, z: b * P - HALF });
// punkt na chodniku kwartału, side: 0 N, 1 E, 2 S, 3 W
function spot(i, j, side, along = 0, out = 23) { const c = blockC(i, j), d = DIRS[side]; return { x: c.x + d[0] * out + (d[0] ? 0 : along), z: c.z + d[1] * out + (d[1] ? 0 : along) }; }

const SALX = -2000; // na zachód od tej linii stoją tylko wnętrza budynków
const ZN = -1852, ZS = 1650, ZL = 352, ZK = 592, XKW = -512, XKE = 548, XW = -1262, WZ = [-1832, 410], XE = 880, ZM = -290; // XE: wschodni skraj lądu za Garbatką, ZM: dalej na północ nie ma morza
const wsch = (x, z) => z > ZL ? XKE : z < ZM ? XE : Math.abs(z - PIER_Z) < 10 ? PIER_X - 1 : 326;
// // północny, południowy i zachodni skraj świata; WZ: pas wsi na zachodzie
function bound(o) { // trzyma w granicach świata, zwraca 1 (x) lub 2 (z), gdy trzeba było cofnąć
  let h = 0; if (o.z < ZM + 14 && o.x > 290) { if (o.x > XE) { o.x = XE; h = 1; } if (o.z > ZM) { o.z = ZM; h = 2; } } if (o.z > ZL - 14 && o.x > 290) { if (o.x > XKE) { o.x = XKE; h = 1; } if (o.z < ZL) { o.z = ZL; h = 2; } } if (o.x < -312) { if (o.z > ZK) { if (o.x < XKW) { o.x = XKW; h = 1; } } else if (o.z > WZ[0] && o.z < WZ[1]) { if (o.x < XW) { o.x = XW; h = 1; } } else if (o.x < -322) { o.z = o.z > (WZ[1] + ZK) / 2 ? ZK + .1 : clamp(o.z, WZ[0] + .1, WZ[1] - .1); h = 2; } else { o.x = -312; h = 1; } } if (o.z < ZN || o.z > ZS) { o.z = clamp(o.z, ZN, ZS); h = 2; } return h;
}
const RAMPS = [
  { x: 268.5, z: -170, h: 0, len: 11, w: 5, ht: 2.4 }, { x: 268.5, z: 120, h: Math.PI, len: 11, w: 5, ht: 2.4 },
  { x: -276, z: 60, h: 0, len: 14, w: 6, ht: 3.4 }, { x: -276, z: -120, h: Math.PI, len: 14, w: 6, ht: 3.4 }];
function groundY(x, z) {
  if (z > 263 && x > SALX) { const s = SZK.gy(x, z); if (s !== null) return s; }
  if (x < SALX) return Math.abs(z + 8.25) < 1.75 && Math.abs(x + 3001) < 6 ? .5 : 0;
  if (x > 262 && x < PIER_X && Math.abs(z - PIER_Z) < 10) return lerp(.15, .7, clamp((x - 262) / 12, 0, 1));
  let y;
  if (z < ZM) { if (SZK.per) for (const q of SZK.per) if (x > q[1] && x < q[2] && z > q[3] && z < q[4] && wRz(q[0], x, z)) return .5; return 0; }
  if (z > ZL) return 0;
  if (x > 276) y = .15 - 1.75 * clamp((x - 276) / 54, 0, 1.3) * clamp((z - ZM) / 40, 0, 1) * clamp((ZL - z) / 40, 0, 1);
  else if (x > 263) y = .15;
  else if (Math.abs(x) < 263 && Math.abs(z) < 263) {
    const u = ((x + HALF) % P + P) % P, v = ((z + HALF) % P + P) % P;
    y = u > 7 && u < P - 7 && v > 7 && v < P - 7 ? .15 : 0;
  } else y = 0;
  if (x < -284 || x > 277 || (x > -269 && x < 261)) return y;
  for (const r of RAMPS) {
    const dx = x - r.x, dz = z - r.z; if (dx * dx + dz * dz > 120) continue;
    const s = Math.sin(r.h), c = Math.cos(r.h), f = dx * s + dz * c, q = dx * c - dz * s;
    if (Math.abs(q) < r.w / 2 && Math.abs(f) < r.len / 2) y = Math.max(y, y + r.ht * (f / r.len + .5));
  }
  return y;
}

/* ---- kolizje ---- */
const CELL = 16, grid = new Map(), key = (a, b) => a * 1000 + b;
function solid(x, z, sx, sz, h) {
  const b = { x0: x - sx / 2, x1: x + sx / 2, z0: z - sz / 2, z1: z + sz / 2, h };
  for (let a = Math.floor(b.x0 / CELL); a <= Math.floor(b.x1 / CELL); a++) for (let c = Math.floor(b.z0 / CELL); c <= Math.floor(b.z1 / CELL); c++) {
    const k = key(a, c); (grid.get(k) || grid.set(k, []).get(k)).push(b);
  }
}
function bezPnia(x, z) { for (const d of [-1, 1]) for (const e of [-1, 1]) { const l = grid.get(key(Math.floor((x + d * .3) / CELL), Math.floor((z + e * .3) / CELL))); if (l) for (let i = l.length; i--;) { const b = l[i]; if (b.x1 - b.x0 < .7 && b.z1 - b.z0 < .7 && Math.abs(b.x0 + b.x1 - 2 * x) < .02 && Math.abs(b.z0 + b.z1 - 2 * z) < .02) l.splice(i, 1); } } }
// buduje coś prosto, a potem obraca o kąt a wokół (px, pz) i stawia w (tx, tz): bryły, światła, drzewa i kolizje
function obrocone(px, pz, a, tx, tz, fn) {
  const c = Math.cos(a), s = Math.sin(a), R = (x, z) => [(x - px) * c - (z - pz) * s + tx, (x - px) * s + (z - pz) * c + tz], był = new Map(), K = [], s0 = solid, L = [trees, lamps, bushes, parking, DEKO], n = L.map(q => q.length); for (const [k, b] of chunks) był.set(k, b.p.length);
  solid = (...q) => { K.push(q); }; try { fn(); } finally { solid = s0; }
  for (const [k, b] of chunks) for (let i = był.get(k) || 0; i < b.p.length; i += 3) { const q = R(b.p[i], b.p[i + 2]), u = b.n[i], v = b.n[i + 2]; b.p[i] = q[0]; b.p[i + 2] = q[1]; b.n[i] = u * c - v * s; b.n[i + 2] = u * s + v * c; }
  L.forEach((A, j) => { for (let i = n[j]; i < A.length; i++) { const e = A[i]; if (Array.isArray(e)) [e[0], e[1]] = R(e[0], e[1]); else { [e.x, e.z] = R(e.x, e.z); e.h -= a; } } });
  for (const [x, z, sx, sz, h] of K) { if (Math.max(sx, sz) < 1.3) { const q = R(x, z); solid(q[0], q[1], sx, sz, h); continue; } const P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => R(x + u * sx / 2, z + v * sz / 2)); pasy(P, h); }
}
// kolizja z dowolnego wielokąta: pasy co 1,5 m
function pasy(P, h) { let z0 = 1e9, z1 = -1e9; for (const p of P) { z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); } const n = Math.max(1, Math.ceil((z1 - z0) / 1.5)), s = (z1 - z0) / n; for (let i = 0; i < n; i++) { const z = z0 + (i + .5) * s, X = []; for (let k = 0; k < P.length; k++) { const a = P[k], b = P[(k + 1) % P.length]; if (a[1] > z !== b[1] > z) X.push(a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1])); } X.sort((a, b) => a - b); for (let k = 0; k + 1 < X.length; k += 2) solid((X[k] + X[k + 1]) / 2, z, Math.max(.3, X[k + 1] - X[k]), s, h); } }
// zmyślone miejsca stoją w Porcie Wilczym, przy ulicy Nowe Miasto: [x, z i zwrot w projekcie, x, z i zwrot na miejscu]
const NM = { tea: [-34, 616.3, 2, -340, 78, 2], kino: [78, 615.6, 2, -393, 78, 2], plan: [22, 616.3, 2, -492, 78, 2], szp: [-92, 615, 2, -556, 78, 2], schr: [-672, -1120.4, 2, -618, 78, 2], hut: [-640, -689.8, 2, -672, 78, 2], zag: [-790, -699.8, 2, -726, 78, 2], zeg: [-630, -466.8, 2, -778, 78, 2], kreg: [-587, -946.3, 0, -376, 50, 0], mel: [-790, -1092.2, 0, -500, 50, 0], lod: [-730.2, -1496, 1, -680, 50, 0], plm: [-679.6, -1486, 3, -585, 50, 0] };
let NMT = [0, 0];
function naNM(k, fn) { const q = NM[k]; NMT = [q[3] - q[0], q[4] - q[1]]; try { obrocone(q[0], q[1], (q[2] - q[5]) * Math.PI / 2, q[3], q[4], fn); } finally { NMT = [0, 0]; } }
// miejsce do rozmowy przed drzwiami, także skośnymi
const PRZ_ = {}, PRZED = (k, d = 3.8, u = 3.6) => { if (PRZ_[k]) return { ...PRZ_[k] }; const [x, z, h] = MIEJ[k], s = Math.sin(h), c = Math.cos(h), q = wolne({ x: x + s * d + c * u, z: z + c * d - s * u }, .7, 0); if (grid.size) PRZ_[k] = q; return { ...q }; };
function eachSolid(x, z, r, fn) {
  const a0 = Math.floor((x - r) / CELL), a1 = Math.floor((x + r) / CELL), c0 = Math.floor((z - r) / CELL), c1 = Math.floor((z + r) / CELL);
  for (let a = a0; a <= a1; a++) for (let c = c0; c <= c1; c++) { const l = grid.get(key(a, c)); if (l) for (const b of l) fn(b); }
}
// wypycha koło z brył; zwraca normalną ostatniego kontaktu albo null
function pushCircle(p, r, y = 0) {
  let hit = null;
  eachSolid(p.x, p.z, r, b => {
    if (y > b.h) return;
    const nx = clamp(p.x, b.x0, b.x1), nz = clamp(p.z, b.z0, b.z1); let dx = p.x - nx, dz = p.z - nz, d = dx * dx + dz * dz;
    if (d >= r * r) return;
    if (d > 1e-6) { d = Math.sqrt(d); dx /= d; dz /= d; p.x = nx + dx * r; p.z = nz + dz * r; }
    else {
      const l = p.x - b.x0, rt = b.x1 - p.x, t = p.z - b.z0, bt = b.z1 - p.z, m = Math.min(l, rt, t, bt); dx = dz = 0;
      if (m === l) { dx = -1; p.x = b.x0 - r; } else if (m === rt) { dx = 1; p.x = b.x1 + r; } else if (m === t) { dz = -1; p.z = b.z0 - r; } else { dz = 1; p.z = b.z1 + r; }
    }
    hit = { x: dx, z: dz };
  });
  return hit;
}
// postać nie wchodzi w auto: obrys nadwozia jako obrócony prostokąt
function pushCars(p, r) {
  for (const c of G.cars) {
    const dx = p.x - c.x, dz = p.z - c.z; if (Math.abs(dx) > 5 || Math.abs(dz) > 5 || c.gone || Math.abs(c.speed) > 3 || p.y > c.y + 1.1 || p.y < c.y - 1.5) continue;
    const s = Math.sin(c.h), k = Math.cos(c.h), a = (c.c.W || 1.8) / 2 + r, b = c.c.L / 2 + r, f = dx * s + dz * k, q = dx * k - dz * s; if (Math.abs(f) >= b || Math.abs(q) >= a) continue;
    let F = f, Q = q; if (a - Math.abs(q) < b - Math.abs(f)) Q = q < 0 ? -a : a; else F = f < 0 ? -b : b; p.x = c.x + F * s + Q * k; p.z = c.z + F * k - Q * s;
    const g = Q !== q ? Math.sign(Q) : Math.sign(F), nx = Q !== q ? k * g : s * g, nz = Q !== q ? -s * g : k * g, v = p.vx * nx + p.vz * nz; if (v < 0) { p.vx -= v * nx; p.vz -= v * nz; }
  }
}
// kierunek marszu omijający stojące auto na drodze: idź do narożnika, z którego jest bliżej do celu
function aroundCars(p, dx, dz, t) {
  for (const c of G.cars) {
    const X = p.x - c.x, Z = p.z - c.z; if (Math.abs(X) > 5 || Math.abs(Z) > 5 || c.gone || Math.abs(c.speed) > 3) continue;
    const s = Math.sin(c.h), k = Math.cos(c.h), a = c.c.W / 2 + .3, b = c.c.L / 2 + .3, f = X * s + Z * k, q = X * k - Z * s, df = dx * s + dz * k, dq = dx * k - dz * s, m = Math.min(1.4, Math.hypot(t.x - p.x, t.z - p.z)); let hit = 0; for (let u = .1; u <= m; u += .15) if (Math.abs(f + df * u) < b && Math.abs(q + dq * u) < a) { hit = 1; break; } if (!hit) continue;
    let best = null, bd = 1e9; for (const i of [-1, 1]) for (const j of [-1, 1]) { if (Math.abs(q) >= a - .1 ? j * q < 0 : i * f < 0) continue; const F = i * (b + .25), Q = j * (a + .25), x = c.x + F * s + Q * k, z = c.z + F * k - Q * s; if (insideSolid(x, z) || G.cars.some(o => o !== c && Math.abs(o.speed) < 3 && inCar(o, x, z, .25))) continue; const e = Math.hypot(x - p.x, z - p.z) + Math.hypot(t.x - x, t.z - z); if (e < bd) { bd = e; best = [x - p.x, z - p.z]; } }
    if (best) { const l = Math.hypot(...best) || 1; return [best[0] / l, best[1] / l]; }
  }
  return [dx, dz];
}
const inCar = (c, x, z, r) => { const s = Math.sin(c.h), k = Math.cos(c.h), X = x - c.x, Z = z - c.z; return Math.abs(X * s + Z * k) < c.c.L / 2 + r && Math.abs(X * k - Z * s) < c.c.W / 2 + r; };
// odcisk buta: podeszwa i obcas, czubek w stronę -y
function bootGeo(s = 1) { const h = new T.Shape(), H = [[-.030, .02], [-.045, -.04], [-.050, -.10], [-.038, -.155], [0, -.172], [.034, -.155], [.046, -.10], [.040, -.04], [.028, .02]]; h.moveTo(...H[0]); h.splineThru(H.slice(1).map(q => new T.Vector2(...q))); h.closePath(); const o = new T.Shape(); o.moveTo(-.031, .045); o.lineTo(.031, .045); o.lineTo(.033, .085); o.absarc(0, .085, .033, 0, Math.PI, false); o.closePath(); const g = new T.ShapeGeometry([h, o], 5); g.translate(0, .035, 0); g.scale(s, s, 1); return g; }
function insideSolid(x, z, y = 1) { let h = false; eachSolid(x, z, .1, b => { if (y < b.h && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) h = true; }); return h; }
function clearLine(ax, az, bx, bz, y = 1.2) {
  const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / 1.2);
  for (let i = 1; i < n; i++) if (insideSolid(lerp(ax, bx, i / n), lerp(az, bz, i / n), y)) return false;
  return true;
}

/* ---- tekstury z płótna ---- */
function canvasTex(w, h, draw, repeat = true, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping; if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
/* ---- sklejanie geometrii w kawałki ---- */
let LOTK = ''; const chunks = new Map(), C = new T.Color();
// kolory przygaszone do takich, jakie widać na zdjęciach zimowego miasta
const col = h => { C.set(h); const l = C.r * .3 + C.g * .59 + C.b * .11; return [C.r, C.g, C.b].map(v => (l + (v - l) * .62) * .90); };
// materiały z garścią trójkątów idą jedną siatką na całe miasto: mniej wywołań rysowania
const WHOLE = new Set(['road', 'mark', 'ao', 'pave', 'art', 'sign', 'shop', 'plaster', 'brick', 'glass', 'panel', 'roof']);
function bucket(mat, x, z) { const k = LOTK ? mat + LOTK : WHOLE.has(mat) ? mat : mat + '|' + Math.floor(x / 128) + '|' + Math.floor(z / 128); return chunks.get(k) || chunks.set(k, { mat, p: [], n: [], u: [], c: [] }).get(k); }
function quad(b, v, n, uv, c) { for (const i of [0, 1, 2, 0, 2, 3]) { b.p.push(...v[i]); b.n.push(...n); b.u.push(...uv[i]); b.c.push(...c); } }
// pudło; uv w metrach podzielone przez su,sv
function box(mat, x, y, z, sx, sy, sz, color, o = {}) {
  const b = bucket(mat, x, z), c = col(color), x0 = x - sx / 2, x1 = x + sx / 2, z0 = z - sz / 2, z1 = z + sz / 2, y1 = y + sy, su = o.su || 12, sv = o.sv || 12.8, ou = o.ou || 0, ov = o.ov || 0;
  const U = (w, h) => [[ou, ov], [ou + w / su, ov], [ou + w / su, ov + h / sv], [ou, ov + h / sv]];
  quad(b, [[x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1], U(sx, sy), c);
  quad(b, [[x1, y, z0], [x0, y, z0], [x0, y1, z0], [x1, y1, z0]], [0, 0, -1], U(sx, sy), c);
  quad(b, [[x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1]], [1, 0, 0], U(sz, sy), c);
  quad(b, [[x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0], U(sz, sy), c);
  if (mat === 'conc' && y > 2) quad(b, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], [0, -1, 0], U(sx, sz), c);
  if (!o.noTop) { const t = o.top ? bucket('conc', x, z) : b, tc = o.top ? col(o.top) : c; quad(t, [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], [0, 1, 0], o.top ? [[0, 0], [sx / 6, 0], [sx / 6, sz / 6], [0, sz / 6]] : U(sx, sz), tc); }
}
function flat(mat, x, y, z, sx, sz, color, s = 4) { const b = bucket(mat, x, z), a = sx / 2, d = sz / 2; quad(b, [[x - a, y, z + d], [x + a, y, z + d], [x + a, y, z - d], [x - a, y, z - d]], [0, 1, 0], [[(x - a) / s, (z + d) / s], [(x + a) / s, (z + d) / s], [(x + a) / s, (z - d) / s], [(x - a) / s, (z - d) / s]], col(color)); }
function geo(mat, g, x, y, z, color, ry = 0, s = 1) {
  g = g.index ? g.toNonIndexed() : g; const b = bucket(mat, x, z), c = col(color), p = g.attributes.position, n = g.attributes.normal, cs = Math.cos(ry), sn = Math.sin(ry);
  for (let i = 0; i < p.count; i++) { const a = p.getX(i) * s, d = p.getZ(i) * s; b.p.push(a * cs + d * sn + x, p.getY(i) * s + y, -a * sn + d * cs + z); const e = n.getX(i), f = n.getZ(i); b.n.push(e * cs + f * sn, n.getY(i), -e * sn + f * cs); const uv = mat === 'metal' && g.attributes.uv; uv ? b.u.push(uv.getX(i) * 9, uv.getY(i) * 4) : b.u.push(b.p[b.p.length - 3] / 4, b.p[b.p.length - 1] / 4); b.c.push(...c); }
}
function gable(x, y, z, sx, sz, h, color, wall) { // kalenica wzdłuż x
  const b = bucket('roof', x, z), e = bucket('conc', x, z), c = col(color), w = col(wall), a = sx / 2 + .45, d = sz / 2 + .55, l = Math.hypot(h, d), y0 = y - .55 * h / d * .8, uv = [[0, 0], [a * 2 / 3.2, 0], [a * 2 / 3.2, l / 3.2], [0, l / 3.2]];
  quad(b, [[x - a, y0, z + d], [x + a, y0, z + d], [x + a, y + h, z], [x - a, y + h, z]], [0, d / l, h / l], uv, c);
  quad(b, [[x + a, y0, z - d], [x - a, y0, z - d], [x - a, y + h, z], [x + a, y + h, z]], [0, d / l, -h / l], uv, c);
  for (const s of [-1, 1]) { box('flat', x, y0 - .16, z + s * d, a * 2, .16, .16, '#e6e1d6'); box('flat', x + s * (a - .05), y0 - .1, z, .1, .12, d * 2, '#e6e1d6'); }
  box('flat', x, y + h - .06, z, a * 2, .16, .3, color);
  for (const s of [1, -1]) { const X = x + s * (a - .45); const v = s > 0 ? [[X, y, z + d - .5], [X, y, z - d + .5], [X, y + h - .1, z]] : [[X, y, z - d + .5], [X, y, z + d - .5], [X, y + h - .1, z]]; for (const q of v) { e.p.push(...q); e.n.push(s, 0, 0); e.u.push(q[2] / 5, q[1] / 5); e.c.push(...w); } }
}
// miękki cień przy podstawie bryły
function ao(x, z, sx, sz, y = .215, w = 1.7) {
  const b = bucket('ao', x, z), a = sx / 2, d = sz / 2, k = [1, 1, 1], n = [0, 1, 0], uv = [[0, 0], [1, 0], [1, 1], [0, 1]];
  quad(b, [[x - a - w, y, z + d + w], [x + a + w, y, z + d + w], [x + a, y, z + d], [x - a, y, z + d]], n, uv, k); quad(b, [[x + a + w, y, z - d - w], [x - a - w, y, z - d - w], [x - a, y, z - d], [x + a, y, z - d]], n, uv, k);
  quad(b, [[x + a + w, y, z + d + w], [x + a + w, y, z - d - w], [x + a, y, z - d], [x + a, y, z + d]], n, uv, k); quad(b, [[x - a - w, y, z - d - w], [x - a - w, y, z + d + w], [x - a, y, z + d], [x - a, y, z - d]], n, uv, k);
}
// pionowa ścianka z teksturą, np. barierka
function wall(mat, x, y, z, w, h, side, color, su = 1) { const b = bucket(mat, x, z), d = DIRS[side], rx = d[1], rz = -d[0], a = w / 2; quad(b, [[x - rx * a, y, z - rz * a], [x + rx * a, y, z + rz * a], [x + rx * a, y + h, z + rz * a], [x - rx * a, y + h, z - rz * a]], [d[0], 0, d[1]], [[0, 0], [w / su, 0], [w / su, 1], [0, 1]], col(color)); }
const AW = []; // markizy, żeby kamera w nie nie wchodziła
function awning(x, y, z, w, side, c) { // markiza w paski
  { const d = DIRS[side], p = [x, z, x + d[0] * 1.35, z + d[1] * 1.35], a = Math.abs(d[1]) * w / 2, e = Math.abs(d[0]) * w / 2; AW.push([Math.min(p[0], p[2]) - a - .2, Math.max(p[0], p[2]) + a + .2, Math.min(p[1], p[3]) - e - .2, Math.max(p[1], p[3]) + e + .2, y - .95, y + .15]); }
  const d = DIRS[side], rx = d[1], rz = -d[0], b = bucket('flat', x, z), n = Math.round(w / .42), st = w / n; for (let i = 0; i < n; i++) { const a = -w / 2 + i * st, e = a + st, k = col(i % 2 ? c : '#efe9db'), P = (q, o, yy) => [x + rx * q + d[0] * o, yy, z + rz * q + d[1] * o]; quad(b, [P(a, 1.25, y - .5), P(e, 1.25, y - .5), P(e, .02, y), P(a, .02, y)], [d[0] * .4, .91, d[1] * .4], [[0, 0], [0, 0], [0, 0], [0, 0]], k); quad(b, [P(a, 1.25, y - .72), P(e, 1.25, y - .72), P(e, 1.25, y - .5), P(a, 1.25, y - .5)], [d[0], 0, d[1]], [[0, 0], [0, 0], [0, 0], [0, 0]], k); quad(b, [P(e, 1.24, y - .5), P(a, 1.24, y - .5), P(a, .02, y - .02), P(e, .02, y - .02)], [0, -1, 0], [[0, 0], [0, 0], [0, 0], [0, 0]], k); }
}
// szyld na ścianie zwróconej w stronę side
function sign(idx, x, y, z, side, w = 6, h = 1.5) {
  const b = bucket('sign', x, z), d = DIRS[side], u0 = (idx % 3) * 682 / 2048, u1 = u0 + 682 / 2048, v1 = 1 - (idx / 3 | 0) / 8, v0 = v1 - 1 / 8;
  const rx = d[1], rz = -d[0], a = w / 2; // oś "w prawo" patrząc na ścianę
  const cx = x + d[0] * .1, cz = z + d[1] * .1; box('flat', cx, y - .06, cz, d[0] ? .22 : w + .12, h + .12, d[0] ? w + .12 : .22, '#1b1d20'); const q = (s, yy) => [x + rx * a * s + d[0] * .22, yy, z + rz * a * s + d[1] * .22];
  quad(b, [q(-1, y), q(1, y), q(1, y + h), q(-1, y + h)], [d[0], 0, d[1]], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], [1, 1, 1]);
}

const DEKO = []; // drzwi bez wnętrza: [x, z, nazwa, rodzaj]
const SKLEP = []; // wejścia do sklepów pod szyldami
// czy punkt stoi w przejściu od jezdni do drzwi sklepu (w: połowa szerokości przejścia)
const uDrzwi = (x, z, w) => SKLEP.find(s => { const d = DIRS[s.side], a = x - s.x, b = z - s.z, f = a * d[0] + b * d[1]; return f > .2 && f < 8 && Math.abs(a * d[1] - b * d[0]) < w; });
// przed narysowaniem: drzewa i auta znikają sprzed drzwi, latarnia przesuwa się w bok
// drzewa z planu, które trafiły na jezdnię, znikają razem ze swoją kolizją
function odslonDrogi() {
  const B = 40, M = new Map(), R = []; for (const k of ['G', 'Z']) { const { ox, oz } = SZK[k]; for (const [w, , c] of OKO[k].r) for (let i = 0; i + 3 < c.length; i += 2) { const q = [c[i] + ox, c[i + 1] + oz, c[i + 2] + ox, c[i + 3] + oz, w / 2 + .7], n = R.push(q) - 1; for (let X = Math.floor((Math.min(q[0], q[2]) - 8) / B); X <= Math.floor((Math.max(q[0], q[2]) + 8) / B); X++) for (let Z = Math.floor((Math.min(q[1], q[3]) - 8) / B); Z <= Math.floor((Math.max(q[1], q[3]) + 8) / B); Z++) { const h = X + '|' + Z; (M.get(h) || M.set(h, []).get(h)).push(n); } } }
  const zle = []; for (let i = trees.length; i--;) { const [x, z] = trees[i]; if (!SZK.inLot(x, z)) continue; const L = M.get(Math.floor(x / B) + '|' + Math.floor(z / B)); if (L?.some(n => { const q = R[n], dx = q[2] - q[0], dz = q[3] - q[1], t = clamp(((x - q[0]) * dx + (z - q[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(x - q[0] - dx * t, z - q[1] - dz * t) < q[4]; })) zle.push(trees.splice(i, 1)[0]); }
  if (zle.length) for (const l of grid.values()) for (let k = l.length; k--;) { const b = l[k]; if (b.x1 - b.x0 > .8 || b.z1 - b.z0 > .8 || b.h < 3) continue; const x = (b.x0 + b.x1) / 2, z = (b.z0 + b.z1) / 2; if (zle.some(t => Math.abs(t[0] - x) < .02 && Math.abs(t[1] - z) < .02)) l.splice(k, 1); }
  return zle.length;
}
function odslonDrzwi() {
  odslonDrogi();
  for (let i = trees.length; i--;) { const [x, z] = trees[i]; if (!uDrzwi(x, z, 1.9)) continue; trees.splice(i, 1); for (const l of grid.values()) for (let k = l.length; k--;) { const b = l[k]; if (b.h === 3 && b.x1 - b.x0 < .6 && Math.abs((b.x0 + b.x1) / 2 - x) < .01 && Math.abs((b.z0 + b.z1) / 2 - z) < .01) l.splice(k, 1); } }
  for (let i = parking.length; i--;) if (uDrzwi(parking[i].x, parking[i].z, 3.2) || DOORS.some(([a, b, k]) => { const p = spot(a, b, k, 0, 26.3); return Math.hypot(p.x - parking[i].x, p.z - parking[i].z) < 6; })) parking.splice(i, 1);
  for (const l of lamps) { const s = uDrzwi(l.x, l.z, 1.9); if (!s) continue; const d = DIRS[s.side], q = (l.x - s.x) * d[1] - (l.z - s.z) * d[0], k = (q < 0 ? -2.1 : 2.1) - q; l.x += d[1] * k; l.z -= d[0] * k; }
}
const trees = [], palms = [], lamps = [], lights = [], parking = [], POI = {};
const DOORS = [[7, 3, 1], [3, 2, 2], [5, 3, 3], [4, 2, 2]];
const tree = (x, z, s = 1) => { if (DOORS.some(([i, j, k]) => { const p = spot(i, j, k, 0, 23.4); return Math.hypot(p.x - x, p.z - z) < 8; })) return; trees.push([x, z, s]); solid(x, z, .5, .5, 3); };

function rooftop(x, y, z, sx, sz) {
  const n = 1 + R() * 3 | 0; for (let i = 0; i < n; i++) box('metal', x + rr(-.3, .3) * sx, y, z + rr(-.3, .3) * sz, rr(1.2, 3), rr(.8, 2), rr(1.2, 3), pick(['#a5a8a6', '#b9b6ad', '#83898a']), { su: 2, sv: 2 });
  for (const [dx, dz, a, b] of [[0, sz / 2 - .15, sx, .3], [0, -sz / 2 + .15, sx, .3], [sx / 2 - .15, 0, .3, sz], [-sx / 2 + .15, 0, .3, sz]]) box('conc', x + dx, y, z + dz, a, .7, b, '#cfc9bd', { su: 5, sv: 5 });
  const q = hash2(x, z); if (q < .5) { box('flat', x + sx * .28, y, z - sz * .25, .07, 3.6, .07, '#8d9293'); for (let k = 0; k < 4; k++) box('flat', x + sx * .28, y + 2.2 + k * .35, z - sz * .25, 1 - k * .15, .04, .04, '#8d9293'); } if (q > .4) { box('conc', x - sx * .25, y, z + sz * .2, 2.6, 2.4, 3, '#c4bdb0', { su: 5, sv: 5 }); box('flat', x - sx * .25 + 1.32, y, z + sz * .2, .05, 1.9, .9, '#4c5254'); }
}
// balkony trafiają dokładnie w osie okien (3 m) i pięter (3,2 m)
function balconies(style, x, z, sx, sz, y, h, side, f0 = 0) {
  const d = DIRS[side], w = d[0] ? sz : sx, dp = (d[0] ? sx : sz) / 2, rx = d[1], rz = -d[0], c0 = hash2(x + side, z), rail = ['#23282b', '#3a4145', '#5a6266'][c0 * 3 | 0]; for (let c = 0; c < Math.floor(w / 3 + .02); c++) { if (hash2(x + c * 7, z + side) > (style === 'panel' ? .62 : .42)) continue; const a = -w / 2 + c * 3 + 1.5, px = x + d[0] * (dp + .55) + rx * a, pz = z + d[1] * (dp + .55) + rz * a; for (let f = style === 'panel' ? 1 : f0; f < Math.round(h / 3.2); f++) { const yy = y + f * 3.2 + .1; box('conc', px, yy, pz, d[0] ? 1.1 : 2.3, .16, d[0] ? 2.3 : 1.1, '#d9d4c9', { su: 5, sv: 5 }); const ex = d[0] * .53, ez = d[1] * .53; if (style === 'panel') box('metal', px + ex, yy + .16, pz + ez, d[0] ? .06 : 2.3, .95, d[0] ? 2.3 : .06, ['#c8d2cf', '#d9b98a', '#a9bccb'][c0 * 3 | 0], { su: 2, sv: 2 }); else wall('rail', px + ex, yy + .16, pz + ez, 2.3, 1, side, rail, .9); for (const s of [-1, 1]) style === 'panel' ? box('conc', px + rx * s * 1.12, yy + .16, pz + rz * s * 1.12, d[0] ? 1.1 : .06, .95, d[0] ? .06 : 1.1, '#d9d4c9') : wall('rail', px + rx * s * 1.13, yy + .16, pz + rz * s * 1.13, 1.1, 1, (side + 1) % 4, rail, .9); } }
}
function building(style, x, z, sx, sz, h, color, side, signIdx) {
  h = Math.round(h / 3.2) * 3.2; const o = { ou: (R() * 4 | 0) / 4, ov: (R() * 4 | 0) / 4 }, d = DIRS[side], w = d[0] ? sz : sx, dp = (d[0] ? sx : sz) / 2; if (style === 'brick') color = ['#ffffff', '#f3ddcd', '#d9c9c0', '#fff0dc', '#c4b2a8'][hash2(x, z + 3) * 5 | 0];
  box('shop', x, .15, z, sx, 3.6, sz, '#ffffff', { su: 16, sv: 7.2, ou: (hash2(z, x + 2) * 4 | 0) / 4, ov: hash2(x + 1, z) < .5 ? 0 : .5, noTop: true }); ao(x, z, sx, sz);
  box('conc', x, 3.75, z, sx + .5, .3, sz + .5, '#dcd6c9', { su: 6, sv: 6 }); box('conc', x, .15, z, sx + .1, .34, sz + .1, '#8f8b83', { su: 6, sv: 6, noTop: true });
  box(style, x, 4.05, z, sx, h, sz, color, { ...o, top: '#8f8b84' });
  if (style !== 'glass') { box('conc', x, 4.05 + h - .25, z, sx + .55, .3, sz + .55, '#e2dccf', { su: 6, sv: 6 }); box('conc', x, 4.05 + h - .5, z, sx + .25, .25, sz + .25, '#d5cfc2', { su: 6, sv: 6, noTop: true }); balconies(style, x, z, sx, sz, 4.05, h, side, signIdx != null ? 1 : 0); }
  rooftop(x, 4.05 + h, z, sx, sz); solid(x, z, sx, sz, h + 4);
  const aw = ['#a5342a', '#1f5b50', '#c68d2a', '#2b4674'][hash2(z, x) * 4 | 0], fx = x + d[0] * dp, fz = z + d[1] * dp; for (let k = 0; k < Math.floor(w / 4); k++) { const a = -w / 2 + k * 4 + 2; if (hash2(x + k, z - k) < .22 && !(signIdx != null && signIdx < 16 && Math.abs(a) < 3.4)) awning(fx + d[1] * a, 3.28, fz - d[0] * a, 3.7, side, aw); }
  if (style !== 'glass') chimney(x + (hash2(x, z + 9) - .5) * sx * .5, 4.05 + h, z + (hash2(z, x + 5) - .5) * sz * .5);
  if (signIdx != null && signIdx < 16) { // witryna przy drzwiach pokazuje towar tego sklepu
    SKLEP.push({ k: signIdx, x: fx, z: fz, side }); const c = [5, 6, 1, 0, 5, 7, 4, 0, 6, 5, 3, 6, 5, 5, 3, 0][signIdx], L = w / 2 - 1.36, n = clamp(Math.round(L / 2.9), 1, 2), W = Math.min(3.1, L / n), u = (c % 4) / 4, v = c < 4 ? .5 : 0, left = c % 2 === 0, u0 = u + (left ? .076 : .002), u1 = u + (left ? .248 : .174), rx = d[1], rz = -d[0], b = bucket('shop', x, z);
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const a0 = s > 0 ? 1.36 + i * W : -1.36 - (i + 1) * W, P = (a, y) => [fx + rx * a + d[0] * .04, y, fz + rz * a + d[1] * .04], [p, q] = i ? [u1, u0] : [u0, u1]; quad(b, [P(a0, .15), P(a0 + W, .15), P(a0 + W, 3.75), P(a0, 3.75)], [d[0], 0, d[1]], [[p, v + .002], [q, v + .002], [q, v + .498], [p, v + .498]], col('#ffffff')); }
  }
  if (signIdx != null) sign(signIdx, x + d[0] * (sx / 2 + .1), 4.15, z + d[1] * (sz / 2 + .1), side, Math.min(7, w - 1), 1.35);
}
function buildBlock(t, i, j) {
  const c = blockC(i, j), pastel = ['#e9c9a1', '#d9a48a', '#c7d3c0', '#e8dcc0', '#b7c7d1', '#e2b46f', '#cf8f77', '#f0e6d4'];
  box('pave', c.x, -.1, c.z, 50, .25, 50, '#cfcac0', { su: 4, sv: 4 }); for (const [dx, dz, a, b] of [[0, 24.8, 50.04, .4], [0, -24.8, 50.04, .4], [24.8, 0, .4, 49.2], [-24.8, 0, .4, 49.2]]) box('conc', c.x + dx, -.1, c.z + dz, a, .27, b, '#d8d4ca', { su: 6, sv: 6 });
  const lot = (col, m = 'flat', s = 41.6) => flat(m, c.x, .18, c.z, s, s, col);
  for (let s = 0; s < 4; s++) for (const a of [-15, 15]) { const p = spot(i, j, s, a, 24.2); lamps.push({ x: p.x, z: p.z, h: Math.atan2(DIRS[s][0], DIRS[s][1]) }); }
  if (t !== 'P' && t !== 'S') for (let s = 0; s < 4; s++) if (R() < .75) for (const a of [-8, 6]) if (R() < .6) { const p = spot(i, j, s, a + rr(-1, 1), 24); tree(p.x, p.z, rr(.7, .95)); }
  for (let s = 0; s < 4; s++) if (R() < .7) { const p = spot(i, j, s, rr(-16, 16), 26.3); parking.push({ x: p.x, z: p.z, h: s % 2 ? (s === 1 ? Math.PI : 0) : (s === 0 ? Math.PI / 2 : -Math.PI / 2) }); }
  if (t === 'D') {
    lot('#a9a6a0', 'pave');
    if (R() < .55) {
      const h = rr(45, 85), col = pick(['#bcd6de', '#d7e3e4', '#a9c4bd', '#e5d3b8']); building('glass', c.x, c.z, 34, 34, 8, '#d8d4cb', 2, R() * 16 | 0);
      box('glass', c.x, 12, c.z, 24, h, 24, col, { top: '#6d6f70' }); box('glass', c.x, 12 + h, c.z, 16, 9.6, 16, col, { top: '#6d6f70' }); ao(c.x, c.z, 24, 24, 12.05); box('flat', c.x, 21.6 + h, c.z, .5, 12, .5, '#d2d2d2'); rooftop(c.x, 12 + h, c.z, 24, 24);
    } else for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) building(pick(['glass', 'glass', 'plaster', 'brick']), c.x + a * 10.5, c.z + b * 10.5, 18, 18, rr(16, 48), pick(pastel), b < 0 ? 0 : 2, R() * 16 | 0);
  } else if (t === 'M' || t === 'O' || t === 'W') {
    lot('#a5a19a', 'road');
    if (t === 'O') { building('plaster', c.x, c.z + 4, 38, 24, 26, '#f3e3c6', 1, null); sign(21, c.x + 19.2, 22, c.z + 4, 1, 16, 4); for (let k = -1; k < 2; k++) parking.push({ x: c.x + k * 6, z: c.z - 15, h: 0, hotel: k === 0 }); }
    else if (t === 'W') { box('metal', c.x, .15, c.z - 7, 34, 7, 20, '#c96f4a', { su: 3, sv: 3, top: '#8a8378' }); solid(c.x, c.z - 7, 34, 20, 7); ao(c.x, c.z - 7, 34, 20); box('flat', c.x - 7, .2, c.z + 3.05, 7, 4.4, .2, '#3a4a4d'); box('flat', c.x + 5, .2, c.z + 3.05, 7, 4.4, .2, '#3a4a4d'); hala(c.x, c.z + 3, 34, 7, [[c.x - 7, 7, 4.4], [c.x + 5, 7, 4.4]]); sign(22, c.x, 5.05, c.z + 3.2, 2, 9, 1.8); }
    else if (R() < .3) { // bloki z wielkiej płyty
      for (const s of [-1, 1]) { const h = pick([16, 32, 35.2]), k = pick(['#f3c36b', '#9cc5b2', '#e79a7c', '#a9bfda']); box('panel', c.x, .15, c.z + s * 13, 38, h, 11, '#eee9dd', { top: '#77736b' }); box('panel', c.x - 12, .16, c.z + s * 13, 6.1, h, 11.2, k, { noTop: true }); box('panel', c.x + 9, .16, c.z + s * 13, 6.1, h, 11.2, k, { noTop: true }); rooftop(c.x, h + .15, c.z + s * 13, 38, 11); solid(c.x, c.z + s * 13, 38, 11, h); ao(c.x, c.z + s * 13, 38, 11); balconies('panel', c.x, c.z + s * 13, 38, 11, .15, h, s < 0 ? 0 : 2); }
      flat('grass', c.x, .2, c.z, 38, 12, '#fff'); tuft(c.x, c.z, 38, 12, 60); for (let k = 0; k < 4; k++) tree(c.x - 15 + k * 10, c.z + rr(-3, 3), rr(.9, 1.3));
    } else {
      const spec = { '3,5': [16, 1], '4,5': [17, 1], '6,1': [19, 1], '1,5': [23, 1], '6,4': [23, 1] }[i + ',' + j]; let n = 0;
      for (const s of [0, 2]) { let x = -21; while (x < 20) { const w = Math.min(pick([12, 14, 15]), 21 - x); if (w < 8) break; const main = spec && s === 2 && n++ === 1; building(pick(['plaster', 'plaster', 'brick']), c.x + x + w / 2, c.z + (s ? 14 : -14), w - .1, 13, rr(6, 17), pick(pastel), s, main ? spec[0] : R() < .8 ? R() * 16 | 0 : null); x += w; } }
      for (let k = 0; k < 2; k++) parking.push({ x: c.x + rr(-14, 14), z: c.z + (k ? 3 : -3), h: Math.PI / 2 }); YARDS.push(c);
    }
  } else if (t === 'H') {
    lot('#fff', 'grass'); tuft(c.x, c.z, 41, 41, 130);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const x = c.x + a * 10.5, z = c.z + b * 10, w = rr(9, 11), d = rr(8, 9.5), wall = pick(pastel), side = b < 0 ? 0 : 2;
      box('plaster', x, .15, z, w, 6.4, d, wall, { ov: .25, noTop: true }); gable(x, 6.55, z, w, d, rr(2.6, 3.8), pick(['#a5482f', '#7d3a2b', '#5a5f63', '#b8613a']), wall); box('flat', x + 2.5, 7.5, z + 1, .9, 3, .9, '#8d5a46'); solid(x, z, w, d, 9); ao(x, z, w, d); CHIM.push([x + 2.5, 10.7, z + 1, .8]);
      box('wood', x - 2, .18, z + b * (d / 2 + .05), 1.3, 2.3, .15, '#8a5a3c', { su: 2, sv: 2 }); box('conc', x - 2, 2.55, z + b * (d / 2 + .6), 2.2, .14, 1.3, '#e2ddd2'); for (const q of [-.95, .95]) box('flat', x - 2 + q, .18, z + b * (d / 2 + 1.1), .12, 2.4, .12, '#ece7dc'); box('conc', x - 2, .15, z + b * (d / 2 + .6), 2.2, .12, 1.3, '#cfc9bd'); flat('pave', x - 2, .2, z + b * (d / 2 + 3), 1.8, 6, '#d5cdbd');
      for (const s of [-1, 1]) hedge(x + s * 5 + (s > 0 ? 0 : -2), c.z + b * 20.6, 7); tree(x + a * 8, z - b * 2, rr(.8, 1.2)); if (R() < .6) tree(x + rr(-3, 3), c.z + b * 2.5, rr(.8, 1.1));
    }
  } else if (t === 'P') {
    lot('#fff', 'grass'); tuft(c.x, c.z, 41, 41, 260); flat('pave', c.x, .21, c.z, 4, 41.6, '#e0d3b6'); flat('pave', c.x, .21, c.z, 41.6, 4, '#e0d3b6');
    geo('pave', new T.CylinderGeometry(7, 7, .1, 28), c.x, .2, c.z, '#e0d3b6'); geo('flat', new T.CylinderGeometry(4, 4.2, .8, 24), c.x, .2, c.z, '#bdb6a8'); geo('flat', new T.CylinderGeometry(3.6, 3.6, .1, 24), c.x, .96, c.z, '#4a9aa6'); geo('flat', new T.CylinderGeometry(.4, .6, 2.6, 8), c.x, .2, c.z, '#cfc8b8'); solid(c.x, c.z, 7, 7, 1);
    for (let k = 0; k < 26; k++) { const x = rr(-19, 19), z = rr(-19, 19); if (Math.abs(x) > 4 && Math.abs(z) > 4) tree(c.x + x, c.z + z, rr(.8, 1.5)); }
    for (const [a, b] of [[6, 3], [-6, 3], [6, -3], [-6, -3]]) bench(c.x + a * 1.5, c.z + b);
  } else if (t === 'S') {
    lot('#e6dac2', 'pave'); // pomnik: trzy stopnie, granitowy cokół z tablicami, słupki z łańcuchem i znicze
    { const G1 = { su: 3, sv: 3 }, X = c.x, Z = c.z; [[6.4, .15, .22], [5.2, .37, .22], [4, .59, .22]].forEach(([w, y, h], i) => box('conc', X, y, Z, w, h, w, ['#8f8b84', '#9b978f', '#a7a299'][i], G1)); box('conc', X, .81, Z, 2.9, .5, 2.9, '#5f5c59', G1); box('conc', X, 1.31, Z, 2.3, 2.5, 2.3, '#77726c', G1); box('conc', X, 3.81, Z, 2.7, .22, 2.7, '#5f5c59', G1); box('conc', X, 4.03, Z, 2.4, .47, 2.4, '#8f8a82', G1);
      for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const w = a ? .06 : 1.7, d = a ? 1.7 : .06; box('flat', X + a * 1.17, 1.85, Z + b * 1.17, w, 1.15, d, '#6e5330'); box('flat', X + a * 1.2, 1.93, Z + b * 1.2, a ? .05 : 1.54, .99, a ? 1.54 : .05, '#3a2f22'); for (let i = 0; i < 4; i++) box('flat', X + a * 1.23, 2.68 - i * .2, Z + b * 1.23, a ? .03 : 1.2 - (i % 3) * .24, .06, a ? 1.2 - (i % 3) * .24 : .03, '#c9a24e'); }
      for (const a of [-1, 1]) for (const b of [-1, 1]) { geo('flat', new T.CylinderGeometry(.07, .1, .95, 10), X + a * 2.95, .84, Z + b * 2.95, '#2b2e31'); geo('flat', new T.SphereGeometry(.12, 10, 8), X + a * 2.95, 1.38, Z + b * 2.95, '#2b2e31'); } for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const u = -2.7 + i * .49, y = .82 + (u / 2.95) ** 2 * .36; box('flat', X + u, y, Z + s * 2.95, .4, .05, .05, '#2b2e31'); if (Math.abs(u) > 1.1) box('flat', X + s * 2.95, y, Z + u, .05, .05, .4, '#2b2e31'); }
      [-.8, -.45, -.1, .3, .7].forEach((u, i) => { geo('flat', new T.CylinderGeometry(.08, .07, .24, 10), X + u, .93, Z + 1.72, i & 1 ? '#e0a030' : '#b3202c'); geo('flat', new T.CylinderGeometry(.085, .085, .05, 10), X + u, 1.07, Z + 1.72, '#c9a24e'); }); } { const q = (g, y, z, x = 0) => geo('flat', g.translate(x, y, z), c.x, 4.5, c.z, '#55685f', 0, 2); // wilk z brązu
      q(new T.CapsuleGeometry(.23, .62, 6, 16).rotateX(Math.PI / 2 - .12), .78, 0); q(new T.SphereGeometry(.27, 18, 12).scale(.95, 1.1, 1), .84, .32); q(new T.CapsuleGeometry(.15, .26, 5, 14).rotateX(.75), 1.04, .52); q(new T.SphereGeometry(.19, 16, 12).scale(.95, .95, 1.1), 1.2, .68); q(new T.CylinderGeometry(.055, .115, .3, 12).rotateX(Math.PI / 2), 1.14, .9); q(new T.SphereGeometry(.05, 8, 6), 1.16, 1.05); q(new T.CapsuleGeometry(.075, .5, 5, 10).rotateX(.75), .66, -.72);
      for (const s of [-1, 1]) { q(new T.ConeGeometry(.065, .2, 8), 1.42, .62, s * .11); for (const [z, r] of [[-.36, .1], [.36, .085]]) { q(new T.CapsuleGeometry(r, .22, 4, 10), .56, z, s * .14); q(new T.CylinderGeometry(.05, .045, .46, 10), .25, z, s * .14); q(new T.SphereGeometry(.07, 8, 6).scale(1, .6, 1.4), .04, z + .03, s * .14); } } } solid(c.x, c.z, 5.5, 5.5, 6);
    building('plaster', c.x, c.z - 15, 38, 11, 12.8, '#e8b98a', 2, 18);
    for (const [a, b] of [[-13, 3], [13, 3], [-13, 12], [13, 12]]) { const k = pick(['#c43d2e', '#2d7a68', '#e0a526']); box('flat', c.x + a, .15, c.z + b, 4, 1.1, 2.4, '#8a6a48'); box('flat', c.x + a, 2.6, c.z + b, 4.8, .25, 3.4, k); for (const s of [-2.1, 2.1]) box('flat', c.x + a + s, .15, c.z + b, .12, 2.6, .12, '#ddd'); solid(c.x + a, c.z + b, 4, 2.4, 2.5); }
    for (const a of [-7, 7]) bench(c.x + a, c.z + 8);
  } else if (t === 'I') {
    lot('#b0a89c', 'road'); const k = pick(['#8fa3a6', '#b98463', '#7f9a86', '#c3b494']);
    if (R() < .3) { for (let q = 0; q < 4; q++) { const x = c.x - 13 + q * 8.6; geo('metal', new T.CylinderGeometry(3.6, 3.6, 14, 18), x, 7, c.z - 8, '#d4d0c6'); geo('flat', new T.ConeGeometry(3.8, 2, 18), x, 15, c.z - 8, '#a7a49c'); solid(x, c.z - 8, 6.6, 6.6, 15); } }
    else { const hh = rr(8, 12); box('metal', c.x, .15, c.z - 7, 38, hh, 22, k, { su: 3, sv: 3, top: '#7b776f' }); solid(c.x, c.z - 7, 38, 22, 12); ao(c.x, c.z - 7, 38, 22); for (const a of [-11, 0, 11]) box('flat', c.x + a, .2, c.z + 4.05, 5, 4.6, .2, '#4a5254'); hala(c.x, c.z + 4, 38, hh, [-11, 0, 11].map(a => [c.x + a, 5, 4.6])); for (let q = 0; q < 6; q++) geo('flat', new T.CylinderGeometry(1.15 - q * .07, 1.22 - q * .07, 4.6, 14), c.x + 13, 2.4 + q * 4.6, c.z - 12, q & 1 ? '#e9e4da' : '#a8412f'); CHIM.push([c.x + 13, 28, c.z - 12, 2.2]); }
    for (let q = 0; q < 5; q++) { const x = c.x + rr(-18, 18), z = c.z + rr(12, 19); box('flat', x, .15, z, 1.4, 1.3, 1.4, '#9a7448'); solid(x, z, 1.4, 1.4, 1.4); }
    parking.push({ x: c.x + 5, z: c.z + 8, h: Math.PI / 2 });
  } else if (t === 'C') {
    lot('#b5b2ac', 'road'); const k = ['#e2593f', '#4a9cc4', '#f2b640', '#6db078', '#c9ced0'];
    for (const z of [-14, -4, 8, 17]) for (const x of [-13, 0, 13]) if (R() < .72) { const n = 1 + R() * 3 | 0; for (let q = 0; q < n; q++) kontener(c.x + x, .15 + q * 2.6, c.z + z, pick(k)); solid(c.x + x, c.z + z, 12, 2.5, n * 2.6); }
  }
}
// kontener: słupki, belki i drzwi z ryglami na końcu +x
function kontener(x, y, z, c) {
  box('metal', x, y, z, 12, 2.55, 2.5, c, { su: 1.6, sv: 2.6 }); const f = '#' + new T.Color(c).multiplyScalar(.5).getHexString();
  for (const a of [-5.93, 5.93]) for (const b of [-1.19, 1.19]) box('flat', x + a, y, z + b, .2, 2.55, .2, f);
  for (const b of [-1.22, 1.22]) for (const h of [0, 2.41]) box('flat', x, y + h, z + b, 11.8, .14, .12, f);
  box('flat', x + 6.0, y + .15, z, .05, 2.25, 2.2, c); box('flat', x + 6.03, y + .15, z, .03, 2.25, .05, '#1c1e20'); for (const b of [-.85, -.35, .35, .85]) box('flat', x + 6.06, y + .12, z + b, .05, 2.3, .05, '#c9cdce');
}
// front hali: cokół, rynny, pas okien i listwy na bramach; zf: płaszczyzna ściany, B: [środek, szerokość, wysokość]
function hala(x, zf, w, h, B) {
  box('conc', x, .15, zf + .05, w + .1, .7, .14, '#a8a49b', { su: 5, sv: 5 }); box('flat', x, h - .1, zf + .1, w + .3, .3, .3, '#3a4145'); for (const s of [-1, 1]) box('flat', x + s * (w / 2 - .4), .15, zf + .12, .14, h - .2, .14, '#3a4145');
  const n = Math.floor((w - 3) / 3); for (let i = 0; i < n; i++) { const a = x + (i - (n - 1) / 2) * 3; if (h > 7.5) { box('flat', a, h - 1.75, zf + .03, 2.5, 1.1, .1, '#d5d8d6'); box('flat', a, h - 1.65, zf + .06, 2.3, .9, .1, '#2c3a44'); box('flat', a, h - 1.65, zf + .1, .07, .9, .08, '#d5d8d6'); } }
  for (const [a, bw, bh] of B) { for (const s of [-1, 1]) box('flat', a + s * (bw / 2 + .1), .15, zf + .14, .2, bh + .2, .24, '#c9a23a'); box('flat', a, bh + .2, zf + .14, bw + .4, .22, .24, '#c9a23a'); for (let y = .75; y < bh; y += .55) box('flat', a, y, zf + .16, bw, .06, .06, '#767f82'); box('flat', a, 1.95, zf + .16, bw * .7, .42, .05, '#9fb2bb'); }
}
const tufts = [], bushes = [], RG = rng(5);
function tuft(x, z, w, d, n) { for (let k = 0; k < n; k++) { const a = x + (RG() - .5) * w, b = z + (RG() - .5) * d; if (!insideSolid(a, b, .5)) tufts.push([a, b, .5 + RG() * .6]); } }
function hedge(x, z, w) { solid(x, z, w, .5, 1); box('grass', x, .1, z, w - .5, .5, .16, '#3a3a2e', { su: 2, sv: 2 }); for (let k = -w / 2 + .35; k < w / 2 - .1; k += .42) bushes.push([x + k, z + (RG() - .5) * .12, .47 + RG() * .1, .26 + RG() * .06]); }
function bench(x, z) { for (const q of [-.18, 0, .18]) box('wood', x, .5, z + q, 2, .06, .15, '#a8704a', { su: 2, sv: 2 }); for (const q of [.7, .92]) box('wood', x, q, z + .29, 2, .15, .05, '#a8704a', { su: 2, sv: 2 }); for (const s of [-.8, .8]) box('flat', x + s, .15, z, .1, .4, .45, '#333'); solid(x, z, 2, .6, .9); }
function wolf(x, y, z) { const c = '#6f7f78'; box('flat', x, y + .9, z, .9, .9, 2.2, c); box('flat', x, y + 1.6, z + 1.2, .7, .75, .9, c); box('flat', x, y + 1.65, z + 1.8, .36, .35, .6, c); for (const a of [-.22, .22]) box('flat', x + a, y + 2.3, z + 1, .16, .35, .12, c); for (const a of [-.3, .3]) for (const b of [-.85, .85]) box('flat', x + a, y, z + b, .22, 1, .24, c); box('flat', x, y + 1.2, z - 1.5, .2, .22, .9, c); }

/* ---- drobiazgi ulicy: wszystko dokleja się do istniejących kawałków, więc prawie nie kosztuje wywołań ---- */
const CHIM = [], YARDS = [], BULBS = [], RP = rng(909), rp = (a, b) => a + RP() * (b - a), rq = a => a[RP() * a.length | 0];
function deco(k, x, y, z, w, h, side) {
  const [a, b, c, e] = DECO[k], u0 = (a + 2) / 1024, u1 = (a + c - 2) / 1024, v1 = 1 - (b + 2) / 1024, v0 = 1 - (b + e - 2) / 1024, d = DIRS[side], rx = d[1] * w / 2, rz = -d[0] * w / 2;
  quad(bucket('art', x, z), [[x - rx, y, z - rz], [x + rx, y, z + rz], [x + rx, y + h, z + rz], [x - rx, y + h, z - rz]], [d[0], 0, d[1]], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], [1, 1, 1]);
}
function chimney(x, y, z) { const h = 1.7; box('flat', x, y, z, .95, h, .75, '#94543e', { noTop: true }); box('conc', x, y + h, z, 1.15, .16, .95, '#bdb6a8', { su: 5, sv: 5 }); for (const s of [-.22, .22]) box('flat', x + s, y + h + .16, z, .2, .34, .2, '#5b3b2e'); if (hash2(x, z) < .6) CHIM.push([x, y + h + .5, z, .75]); }
// budka: deski w pasy, otwarte okno z ciepłym wnętrzem, lada, daszek, stolik
function pierStall(x, z, side, w, dp, c, goods, name) {
  const f = side === 2 ? 1 : -1, y = .7, H = 3.2, zf = z + f * dp / 2, cr = '#efe6d4', back = dp - 1.15, wc = '#' + C.set(c).lerp(new T.Color('#e8d6bb'), .62).getHexString(), zb = z - f * (dp - back) / 2;
  box('flat', x, y, z, w + .1, .14, dp + .1, '#4a3526'); box('wood', x, y + .1, z, w - .04, .98, dp - .04, wc, { su: 1.6, sv: 1.6 }); box('wood', x, y + 1.08, zb, w - .04, H - 1.08, back, wc, { su: 1.6, sv: 1.6 }); for (const s of [-1, 1]) box('wood', x + s * (w / 2 - .14), y + 1.08, zf - f * .6, .24, H - 1.08, 1.16, wc, { su: 1.6, sv: 1.6 });
  const n = Math.round(w / .5), st = w / n; for (let i = 0; i < n; i += 2) {  } const m = Math.round(dp / .5), sd = dp / m; for (const s of [-1, 1]) ;
  const wz = zf - f * 1.13; deco(goods, x, y + 1.12, wz, w - .54, 1.95, side); box('wood', x, y + 1.06, zf + f * .12, w + .1, .09, .62, '#b07a4a', { su: 2, sv: 2 });
  for (let i = 0; i < 5; i++) geo('flat', new T.CylinderGeometry(.09, .08, rp(.18, .3), 8), x - w * .4 + i * .3 + rp(-.05, .05), y + 1.27, zf - f * .02, rq(['#c8443a', '#f2c063', '#e9e2d0', '#6a8f5a'])); geo('flat', new T.CylinderGeometry(.2, .2, .16, 12), x + w * .3, y + 1.23, zf - f * .02, '#c9ced2');
  box('flat', x, y + H, z + f * .15, w + .9, .22, dp + 1, '#efe9dc'); awning(x, y + H - .02, zf + f * .3, w - .1, side, c); for (let i = 0; i < 16; i++) { const L = rp(.1, .38), g = new T.ConeGeometry(.035, L, 4); g.rotateX(Math.PI); geo('flat', g, x + (i / 15 - .5) * (w + .7), y + H - L / 2, z - f * (dp / 2 + .33), '#d9ecf7'); }
  if (typeof name === 'number') sign(name, x, y + H + .24, zf - f * .1, side, w - 1, 1.5); else { box('flat', x, y + H + .22, zf - f * .02, w - .9, 1.32, .16, '#1b1d20'); deco(name, x, y + H + .28, zf + f * .075, w - 1.05, 1.2, side); }
  for (let i = 0; i <= 12; i++) BULBS.push([x + (i / 12 - .5) * (w + .8), y + H - .06 - Math.sin(i * Math.PI / 3) ** 2 * .12, zf + f * 1.62, i % 2 ? '#ffd9a0' : '#ffb84a']);
  solid(x, z, w, dp, 4); ao(x, z, w, dp, y + .015, 1.4);
  for (const s of [-1, 1]) { const tx = x + s * w * .3, tz = zf + f * 2.5; geo('flat', new T.CylinderGeometry(.05, .05, 1.05, 6), tx, y + .52, tz, '#3a3f44'); geo('flat', new T.CylinderGeometry(.24, .28, .06, 10), tx, y + .03, tz, '#3a3f44'); geo('flat', new T.CylinderGeometry(.42, .42, .05, 14), tx, y + 1.07, tz, '#8a5a34'); geo('flat', new T.CylinderGeometry(.05, .04, .12, 7), tx + .14, y + 1.15, tz + .05, '#c8443a'); solid(tx, tz, .4, .4, 1.8); }
  { const bx = x - w / 2 - .7, bz = zf + f * .2; box('wood', bx, y, bz, .72, 1.05, .08, '#7a4c2a', { su: 2, sv: 2 }); deco('menu', bx, y + .16, bz + f * .05, .62, .84, side); }
  for (let i = 0; i < 2; i++) box('wood', x + w / 2 + .55, y + i * .5, z + f * .5 + i * .06, .8, .48, .8, '#a8784a', { su: 1.2, sv: 1.2 }); solid(x + w / 2 + .55, z + f * .5, .8, .8, 1.7);
}
function pierBits() {
  for (const x of [300, 310, 338, 376]) for (const s of [-1, 1]) if (!(s < 0 && x === 310) && !(s > 0 && x === 338)) { const z = PIER_Z + s * 8.7; for (const q of [-.18, 0, .18]) box('wood', x, 1.12, z + q, 2, .06, .15, '#a8704a', { su: 2, sv: 2 }); for (const q of [1.3, 1.52]) box('wood', x, q, z + s * .29, 2, .15, .05, '#a8704a', { su: 2, sv: 2 }); for (const q of [-.8, .8]) box('flat', x + q, .7, z, .1, .45, .45, '#333'); solid(x, z, 2, .6, 1.6); }
  for (const [x, s] of [[305, -1], [336, 1], [354, -1]]) { const z = PIER_Z + s * 8.6; for (let i = 0; i < 3; i++) { geo('flat', new T.CylinderGeometry(.3, .27, .85, 12), x + (i % 2) * .7, 1.12 + (i === 2 ? .85 : 0), z - s * (i === 2 ? .1 : 0), '#7a4c2a'); for (const q of [-.24, .24]) geo('flat', new T.CylinderGeometry(.312, .312, .06, 12), x + (i % 2) * .7, 1.12 + q + (i === 2 ? .85 : 0), z - s * (i === 2 ? .1 : 0), '#3a3f44'); } solid(x + .3, z, 1.4, .7, 2); }
  for (const x of [320, 380]) for (const s of [-1]) { const z = PIER_Z + s * -9.2; geo('flat', new T.CylinderGeometry(.06, .09, 1.1, 8), x, 1.25, z, '#2f6f8a'); const g = new T.CylinderGeometry(.13, .1, .6, 10); g.rotateX(Math.PI / 2 - .15); geo('flat', g, x, 1.95, z + .05, '#2f6f8a'); } // lunety na morze
}
// zaspa odgarnięta przy krawężniku; along to środek, L długość
function snowBank(x, z, L, alongX, w = .95, h = .42) {
  // miękka zaspa: gładki profil, normalne liczone z wysokości, brudny śnieg przy ziemi
  const b = bucket('bank', x, z), n = Math.max(4, Math.round(L / .7)), K = 6, P = [], A = (i, k) => P[clamp(i, 0, n)][clamp(k, 0, K)];
  for (let i = 0; i <= n; i++) { const t = i / n, a = (t - .5) * L, m = alongX ? x + a : z - a, e = Math.max(0, Math.sin(Math.PI * t)) ** .6, hh = h * e * (.62 + .7 * vnoise(m * .8, x + z)), ww = w * (.3 + .7 * e) * (.8 + .4 * vnoise(m * .5 + 9, z - x)), R = []; for (let k = 0; k <= K; k++) { const u = k / K * 2 - 1, y = hh * Math.cos(u * Math.PI / 2) ** 1.25 * (.86 + .3 * vnoise(m * 1.7, u * 2 + 5)) - .03 - (k === K ? .1 : 0), o = u * ww / 2; R.push(alongX ? [x + a, .15 + y, z + o] : [x + o, .15 + y, z - a]); } P.push(R); }
  const N = (i, k) => { const a = A(i + 1, k), c = A(i - 1, k), d = A(i, k + 1), e = A(i, k - 1), u = [a[0] - c[0], a[1] - c[1], a[2] - c[2]], v = [d[0] - e[0], d[1] - e[1], d[2] - e[2]]; let q = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = (Math.hypot(...q) || 1) * (q[1] < 0 ? -1 : 1); return q.map(o => o / l); }, c = col('#ffffff');
  for (let i = 0; i < n; i++) for (let k = 0; k < K; k++) { let q = [[i, k], [i, k + 1], [i + 1, k + 1], [i + 1, k]]; const p = q.map(o => A(...o)), up = (p[1][2] - p[0][2]) * (p[3][0] - p[0][0]) - (p[1][0] - p[0][0]) * (p[3][2] - p[0][2]); if (up < 0) q.reverse(); const p0 = b.n.length; quad(b, q.map(o => A(...o)), [0, 1, 0], q.map(o => { const v = A(...o); return [v[0] / 2.3, v[2] / 2.3]; }), c); [0, 1, 2, 0, 2, 3].forEach((r, m) => { const v = N(...q[r]); for (let d = 0; d < 3; d++) b.n[p0 + m * 3 + d] = v[d]; }); }
}
function adPole(x, z) {
  geo('flat', new T.CylinderGeometry(.58, .62, .3, 16), x, .3, z, '#2f3a38'); geo('flat', new T.CylinderGeometry(.5, .5, 2.5, 16), x, 1.7, z, '#cfc6b4'); geo('flat', new T.CylinderGeometry(.66, .6, .2, 16), x, 2.98, z, '#23443e'); geo('flat', new T.ConeGeometry(.6, .5, 16), x, 3.33, z, '#23443e'); geo('flat', new T.SphereGeometry(.1, 8, 6), x, 3.6, z, '#c9a24a');
  const b = bucket('art', x, z), o = RP() * 6.28; ['p0', 'p1', 'p2', 'p3'].forEach((k, q) => { const [a, c, w, e] = DECO[k]; for (let i = 0; i < 4; i++) { const t0 = o + q * Math.PI / 2 + i * .37, t1 = t0 + .37, R = .515, U = s => (a + 2 + (w - 4) * s / 4) / 1024, y0 = .75 + (q % 2) * .12, y1 = y0 + 1.75, n = [Math.sin(t0 + .18), 0, Math.cos(t0 + .18)]; quad(b, [[x + Math.sin(t0) * R, y0, z + Math.cos(t0) * R], [x + Math.sin(t1) * R, y0, z + Math.cos(t1) * R], [x + Math.sin(t1) * R, y1, z + Math.cos(t1) * R], [x + Math.sin(t0) * R, y1, z + Math.cos(t0) * R]], n, [[U(i), 1 - (c + e - 2) / 1024], [U(i + 1), 1 - (c + e - 2) / 1024], [U(i + 1), 1 - (c + 2) / 1024], [U(i), 1 - (c + 2) / 1024]], [1, 1, 1]); } });
  solid(x, z, 1, 1, 3.4);
}
function busStop(i, j, s, a) { // wiata przystankowa tyłem do budynków
  const d = DIRS[s], X = (al, out) => spot(i, j, s, al, out), B = (al, out, y, w, h, dp, c) => { const p = X(al, out); box('flat', p.x, y, p.z, d[0] ? dp : w, h, d[0] ? w : dp, c); }, k = '#2b3a40';
  for (const q of [-1.6, 1.6]) for (const o of [23.72, 24.75]) B(a + q, o, .15, .07, 2.35, .07, k); B(a, 24.25, 2.5, 3.5, .1, 1.4, k); for (const y of [.45, 1.35, 2.3]) B(a, 23.72, y, 3.2, .06, .05, k); for (let q = -1; q <= 1; q++) B(a + q * .8, 23.72, .45, .04, 1.9, .04, k); B(a - .4, 23.98, .58, 2, .07, .36, '#a8704a'); for (const q of [-1.2, .4]) B(a + q, 23.98, .15, .08, .44, .3, k);
  B(a + 1.6, 24.23, .4, .12, 1.95, 1.0, '#1b1f22'); const n = (s + 1) % 4; for (const [e, sd] of [[1, 1], [-1, 3]]) { const p = X(a + 1.6 + e * .07, 24.23); deco(e > 0 ? 'p0' : 'p2', p.x, .55, p.z, .86, 1.65, d[0] ? (e > 0 ? 2 : 0) : (e > 0 ? 1 : 3)); }
  B(a - 2.3, 24.6, .15, .07, 2.7, .07, '#c9ced2'); B(a - 2.3, 24.6, 2.45, .5, .5, .05, '#1f4fa0'); { const p = X(a - 2.3, 24.6); deco('jazda', p.x + d[0] * -.06, 1.25, p.z + d[1] * -.06, .42, .6, (s + 2) % 4); } { const p = X(a, 23.74); solid(p.x, p.z, d[0] ? .16 : 3.3, d[0] ? 3.3 : .16, 2.4); }
}
function snowman(x, z, s = 1) { const w = '#eef3f8', y = .18; geo('flat', new T.SphereGeometry(.5 * s, 14, 10), x, y + .4 * s, z, w); geo('flat', new T.SphereGeometry(.36 * s, 12, 9), x, y + 1.08 * s, z, w); geo('flat', new T.SphereGeometry(.25 * s, 12, 9), x, y + 1.58 * s, z, w); const g = new T.ConeGeometry(.04 * s, .26 * s, 6); g.rotateX(Math.PI / 2); geo('flat', g, x, y + 1.58 * s, z + .34 * s, '#e8762c'); for (const q of [-.09, .09]) geo('flat', new T.SphereGeometry(.03 * s, 6, 5), x + q * s, y + 1.66 * s, z + .22 * s, '#15171a'); for (const q of [1, 1.18]) geo('flat', new T.SphereGeometry(.035 * s, 6, 5), x, y + q * s, z + .35 * s, '#15171a'); geo('flat', new T.CylinderGeometry(.2 * s, .22 * s, .26 * s, 12), x, y + 1.9 * s, z, '#a5342a'); for (const q of [-1, 1]) { const a = new T.CylinderGeometry(.015, .022, .7 * s, 5); a.rotateZ(q * -1.05); geo('flat', a, x + q * .58 * s, y + 1.2 * s, z, '#4d3b2c'); } }
function streetBits() {
  const busy = (x, z, r) => parking.some(p => Math.hypot(p.x - x, p.z - z) < r) || DOORS.some(([i, j, k]) => { const p = spot(i, j, k, 0, 23.4); return Math.hypot(p.x - x, p.z - z) < 9; }) || RAMPS.some(p => Math.hypot(p.x - x, p.z - z) < 14);
  for (let j = 0; j < NB; j++) for (let i = 0; i < NB; i++) {
    const t = LAYOUT[j][i], ind = t === 'I' || t === 'C';
    for (let s = 0; s < 4; s++) {
      const ax = !DIRS[s][0], u = RP(), free = a => { const p = spot(i, j, s, a, 24.2); return !trees.some(q => Math.hypot(q[0] - p.x, q[1] - p.z) < 1.9); }, stop = !ind && u < .2 && free(10.6), pole = !ind && !stop && u < .52 && free(-11.6); for (const [a, L] of [[-11.6, 4.6], [-6.5, 3.4], [6.6, 4.4], [11.6, 3.6]]) { const A = a + rp(-.6, .6), p = spot(i, j, s, A, 24.72); if (RP() < .86 && !(stop && a > 9) && !(pole && a < -9) && !busy(p.x, p.z, 3.4) && !uDrzwi(p.x, p.z, L / 2 + .9)) snowBank(p.x, p.z, L * rp(.75, 1.1), ax, rp(.8, 1.05), rp(.3, .52)); }
      for (const a of [-20, 20]) { const p = spot(i, j, s, a + rp(-.5, .5), 25.5); if (RP() < .4) snowBank(p.x, p.z, rp(1.2, 2.4), ax, 1, rp(.35, .6)); }
      if (ind) continue; if (stop) { const p = spot(i, j, s, 10.8, 24.2); if (!uDrzwi(p.x, p.z, 3.4)) busStop(i, j, s, 10.8); } else if (pole) { const p = spot(i, j, s, -11.6, 24.1); if (!uDrzwi(p.x, p.z, 2)) adPole(p.x, p.z); }
      { const a = RP() < .5 ? -13.8 : 13.8, p = spot(i, j, s, a, 24.25); if (!uDrzwi(p.x, p.z, 1.5)) geo('flat', new T.CylinderGeometry(.24, .2, .78, 10), p.x, .54, p.z, '#33423d'), geo('flat', new T.CylinderGeometry(.27, .27, .07, 10), p.x, .95, p.z, '#1f2926'); }
      if (RP() < .3) { const p = spot(i, j, s, -5, 24.2), h = '#b3261e'; box('flat', p.x, .15, p.z, .3, .55, .3, '#2b2d30'); box('flat', p.x, .7, p.z, .46, .75, .46, h); box('flat', p.x, 1.45, p.z, .54, .08, .54, '#8f1c16'); for (const q of [0, 1, 2, 3]) wall('flat', p.x + DIRS[q][0] * .235, 1.18, p.z + DIRS[q][1] * .235, .3, .05, q, '#1a1010'); }
      if (RP() < .4) { const p = spot(i, j, s, 4.6, 24.35), c = '#c4392c'; geo('flat', new T.CylinderGeometry(.11, .14, .62, 9), p.x, .46, p.z, c); geo('flat', new T.SphereGeometry(.125, 9, 6), p.x, .78, p.z, c); for (const q of [-1, 1]) { const g = new T.CylinderGeometry(.06, .06, .12, 7); g.rotateZ(Math.PI / 2); geo('flat', g, p.x + q * .15, .58, p.z, '#8d938f'); } }
    }
    if (t === 'H') { const c = blockC(i, j); for (const [a, b] of [[1, 1], [-1, -1]]) if (RP() < .6) snowman(c.x + a * 3, c.z + b * rp(16.5, 18.5), rp(.75, 1)); }
  }
  // podwórka kamienic: śmietnik, trzepak, sterta śniegu, skrzynki
  for (const c of YARDS) {
    const free = (x, z, r) => !busy(x, z, r) && !insideSolid(x, z, .5), put = (f, r) => { for (let k = 0; k < 7; k++) { const x = c.x + rp(-18, 18), z = c.z + rq([-5.4, 5.4, -4.6, 4.8]); if (free(x, z, r) && free(x + 1.6, z, r) && free(x - 1.6, z, r)) return f(x, z); } };
    put((x, z) => { const k = rq(['#2f6f4a', '#3a5f8a', '#59636a']); for (const q of [-1, 1]) { box('flat', x + q * .85, .35, z, 1.4, 1, 1, k); box('flat', x + q * .85, 1.35, z, 1.46, .12, 1.08, '#23292c'); for (const e of [-.5, .5]) box('flat', x + q * .85 + e, .18, z, .12, .18, .6, '#15171a'); } solid(x, z, 3.2, 1.1, 1.6); }, 4.2);
    put((x, z) => { for (const q of [-1.2, 1.2]) box('flat', x + q, .15, z, .07, 1.75, .07, '#7d3a2b'); for (const y of [1.05, 1.85]) box('flat', x, y, z, 2.46, .07, .07, '#7d3a2b'); box('flat', x + .3, .95, z, 1.2, .95, .1, '#8c3b46'); for (const q of [-.25, .1, .45, .8]) box('flat', x + q - .1, .96, z, .1, .93, .115, '#e0c27a'); solid(x, z, 2.5, .2, 1.9); }, 4.2);
    put((x, z) => { for (let q = 0; q < 3; q++) snowBank(x + rp(-.6, .6), z + rp(-.4, .4), rp(2, 3.2), true, rp(1.6, 2.4), rp(.7, 1.15)); }, 4); put((x, z) => snowman(x, z, .85), 4);
  }
  // kramy na rynku dostają towar
  for (let j = 0; j < NB; j++) for (let i = 0; i < NB; i++) if (LAYOUT[j][i] === 'S') { const c = blockC(i, j); for (const [a, b] of [[-13, 3], [13, 3], [-13, 12], [13, 12]]) { deco('kram', c.x + a, .3, c.z + b + 1.21, 3.9, .92, 2); deco('kram', c.x + a, .3, c.z + b - 1.21, 3.9, .92, 0); for (let q = 0; q < 6; q++) geo('flat', new T.SphereGeometry(.2, 7, 5), c.x + a - 1.5 + q * .6, 1.34, c.z + b + rp(-.6, .6), rq(['#c43d2e', '#e0a526', '#5a8f4a', '#d9793a'])); for (let q = 0; q <= 8; q++) BULBS.push([c.x + a - 2.3 + q * .575, 2.52, c.z + b + 1.68, q % 2 ? '#ffd9a0' : '#ffb84a']); } }
}
// dym z kominów i para ze studzienek: jedno wywołanie, ruch liczy karta graficzna
function smokes(scene) {
  const p = [], e = []; for (const [x, y, z, s] of CHIM) for (let k = 0; k < 9; k++) { p.push(x, y, z); e.push(k / 9 + hash2(x, z), s, hash2(x + k, z), 1); }
  for (let a = 1; a < NB; a++) for (let b = 0; b < NB; b++) if (hash2(a * 7, b * 3) < .4) { const x = a * P - HALF - 3.2, z = (b + .5) * P - HALF + (hash2(a * 3, b * 5) - .5) * 30; for (let k = 0; k < 6; k++) { p.push(x, .1, z); e.push(k / 6, .42, hash2(x + k, z), 0); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('e', new T.Float32BufferAttribute(e, 4));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: TIME, n: NIGHT, h: { value: 400 } }, vertexShader: 'attribute vec4 e;uniform float t,h;varying float a;varying float s;void main(){float u=fract(e.x+t*(e.w>.5?.055:.16)),r=e.y;vec3 q=position;q.y+=u*(e.w>.5?9.:2.6)*(.6+r*.5);q.x+=u*u*(e.w>.5?7.:1.2)*r+sin(u*9.+e.z*6.+t*.4)*.35*u*r;q.z+=u*u*(e.w>.5?2.8:.5)*r+cos(u*7.+e.z*9.)*.3*u*r;vec4 v=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*v;float z=max(.5,-v.z);gl_PointSize=min((.55+u*3.4)*r*projectionMatrix[1][1]*h*.5/z,300.);a=smoothstep(0.,.08,u)*pow(1.-u,1.4)*(e.w>.5?.5:.26)*(1.-smoothstep(110.,230.,z))*smoothstep(1.5,5.,z);s=e.z;}', fragmentShader: 'uniform float n;varying float a;varying float s;void main(){vec2 q=gl_PointCoord-.5;float d=length(q)*(1.+.22*sin(atan(q.y,q.x)*3.+s*20.));float k=smoothstep(.5,.05,d)*a;if(k<.008)discard;gl_FragColor=vec4(mix(mix(vec3(.62,.65,.70),vec3(.86,.88,.92),s),vec3(.20,.24,.36),n*.85),k);}' });
  const o = new T.Points(g, m); o.frustumCulled = false; o.onBeforeRender = r => { m.uniforms.h.value = r.getRenderTarget()?.height || r.domElement.height; m.uniformsNeedUpdate = true; }; scene.add(o); o.userData.pkt = p; (G.strefy ||= []).push(o);
}
// mewy krążące nad molo i nabrzeżem
function gulls(scene) {
  const g = new T.BufferGeometry(), v = [], w = [], c = [], tri = (a, k) => { for (const q of a) { v.push(...q); w.push(Math.abs(q[0])); c.push(...col(k)); } }; for (const s of [-1, 1]) { tri([[0, 0, .16], [s * .5, .03, .1], [0, 0, -.12]], '#dfe5ea'); tri([[s * .5, .03, .1], [s * .5, .03, -.1], [0, 0, -.12]], '#cfd6dc'); tri([[s * .5, .03, .1], [s * 1.02, 0, -.12], [s * .5, .03, -.1]], '#8e979f'); } tri([[-.07, 0, .1], [.07, 0, .1], [0, -.02, .42]], '#ffffff'); tri([[-.07, 0, .1], [0, 0, -.42], [.07, 0, .1]], '#e6ebef'); tri([[-.02, 0, .4], [.02, 0, .4], [0, -.03, .52]], '#e8a02c');
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('w', new T.Float32BufferAttribute(w, 1)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); const n = 26, A = new Float32Array(n * 4), I = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const o = [[300, PIER_Z], [345, PIER_Z], [285, 70], [290, -140]][i % 4]; A.set([o[0] + rp(-14, 14), rp(7, 19), o[1] + rp(-14, 14), rp(9, 26)], i * 4); I.set([RP() * 6.28, rp(.18, .34) * (i % 3 ? 1 : -1)], i * 2); }
  const m = new T.ShaderMaterial({ side: T.DoubleSide, vertexColors: true, uniforms: { t: TIME, n: NIGHT }, vertexShader: 'attribute vec4 A;attribute vec2 B;attribute float w;uniform float t;varying vec3 k;varying float f;void main(){float a=B.x+t*B.y,s=sign(B.y);vec3 q=position;float gl=smoothstep(-.2,.5,sin(t*.5+B.x*3.));q.y+=w*(sin(t*8.+B.x*9.)*.5*gl+.12);float b=.35*s;q.xy=vec2(q.x*cos(b)-q.y*sin(b),q.x*sin(b)+q.y*cos(b));vec2 d=vec2(cos(a),-sin(a))*s;q=vec3(q.x*d.y+q.z*d.x,q.y,-q.x*d.x+q.z*d.y);q+=vec3(A.x+sin(a)*A.w,A.y+sin(a*2.+B.x)*1.4,A.z+cos(a)*A.w);vec4 v=viewMatrix*vec4(q,1.);k=color;f=smoothstep(60.,260.,-v.z);gl_Position=projectionMatrix*v;}', fragmentShader: 'uniform float n;varying vec3 k;varying float f;void main(){gl_FragColor=vec4(mix(k*mix(.85,.20,n),mix(vec3(.45,.52,.60),vec3(.05,.07,.15),n),f),1.);}' });
  const ig = new T.InstancedBufferGeometry(); for (const k of ['position', 'w', 'color']) ig.setAttribute(k, g.attributes[k]); ig.setAttribute('A', new T.InstancedBufferAttribute(A, 4)); ig.setAttribute('B', new T.InstancedBufferAttribute(I, 2)); ig.instanceCount = n; const o = new T.Mesh(ig, m); o.frustumCulled = false; scene.add(o); o.userData.pkt = [300, 0, PIER_Z, 345, 0, PIER_Z, 285, 0, 70, 290, 0, -140]; (G.strefy ||= []).push(o);
}

let wheelGroup, waterMesh;
function buildWorld(scene) {
  makeMaterials();
  for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) flat('road', (a - 1.5) * 128, 0, (b - 1.5) * 128, 128, 128, '#7c7b79', 9);
  for (const s of [-1, 1]) for (let a = 0; a < 4; a++) { flat('road', s * 259.5, 0, (a - 1.5) * 128, 7, 128, '#7c7b79', 9); flat('road', (a - 1.5) * 128, 0, s * 259.5, 128, 7, '#7c7b79', 9); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) flat('road', a * 259.5, 0, b * 259.5, 7, 7, '#7c7b79', 9);
  // oznaczenia jezdni
  for (let a = 0; a <= NB; a++) for (let b = 0; b < NB; b++) {
    const l = a * P - HALF, m = (b + .5) * P - HALF;
    for (let k = -18; k <= 18; k += 6) { flat('mark', l, .025, m + k, .16, 3, '#d9d6cc'); flat('mark', m + k, .025, l, 3, .16, '#d9d6cc'); }
    for (const e of [-1, 1]) { flat('mark', l + 6.6 * e, .025, m, .12, 46, '#a9a69d'); flat('mark', m, .025, l + 6.6 * e, 46, .12, '#a9a69d'); for (let k = -5.4; k <= 5.5; k += 1.8) { flat('mark', l + k, .025, m + e * 22.6, .9, 2.6, '#e6e3da'); flat('mark', m + e * 22.6, .025, l + k, 2.6, .9, '#e6e3da'); } }
  }
  for (let a = 0; a <= NB; a++) for (let b = 0; b < NB; b++) { const l = a * P - HALF, m = (b + .5) * P - HALF, q = hash2(a * 3, b * 5); if (q < .6) flat('road', l + (q - .3) * 12, .018, m + (hash2(b, a) - .5) * 34, 2.2 + q * 2, 3 + q * 5, '#5e5d5c', 9); geo('flat', new T.CylinderGeometry(.42, .42, .02, 16), l - 3.2, .02, m + (q - .5) * 30, '#4c4d4f'); geo('flat', new T.CylinderGeometry(.42, .42, .02, 16), m + (q - .5) * 26, .02, l + 3, '#4c4d4f'); }
  for (let j = 0; j < NB; j++) for (let i = 0; i < NB; i++) buildBlock(LAYOUT[j][i], i, j);
  // promenada, plaża, molo
  for (let k = -5; k < 5; k++) { flat('pave', 269.5, .15, k * 64 + 32, 13, 64, '#e8dabd', 3); }
  box('pave', 263.2, -.05, 0, .4, .2, 640, '#bdb6a8');
  for (let z = -250; z <= 250; z += 14) if (Math.abs(z - PIER_Z) > 14) { trees.push([274.5, z, rr(.85, 1.2)]); solid(274.5, z, .5, .5, 6); if (R() < .4) bench(272.5, z + 6); }
  for (let k = 0; k < 0; k++) { const x = rr(283, 300), z = rr(-240, 240) , pit = Math.abs(z - 100) < 19; if (Math.abs(z - PIER_Z) < 14) continue; const y = groundY(x, z), c = pick(['#e4572e', '#f4b942', '#2a9d8f', '#fff3e0', '#d64c7f']); if (pit) { pick(['#fff', '#e4572e', '#3b8ea5']); continue; } geo('flat', new T.CylinderGeometry(.05, .05, 2.4, 5), x, y + 1.2, z, '#eee'); geo('flat', new T.ConeGeometry(1.7, .7, 10), x, y + 2.5, z, c); const bb = bucket('flat', x, z); flat('flat', x + 1.6, y + .1, z + .4, 1, 2, pick(['#fff', '#e4572e', '#3b8ea5'])); }
  const pl = PIER_X - 262; for (let k = 0; k < 5; k++) { box('wood', 274 + (k + .5) * (pl - 12) / 5, .3, PIER_Z, (pl - 12) / 5, .4, 20, '#c9a27a', { su: 3, sv: 3 }); }
  { const b = bucket('wood', 268, PIER_Z); quad(b, [[262, .16, PIER_Z + 10], [274, .7, PIER_Z + 10], [274, .7, PIER_Z - 10], [262, .16, PIER_Z - 10]], [0, 1, 0], [[0, 0], [4, 0], [4, 7], [0, 7]], col('#c9a27a')); }
  for (let x = 280; x < PIER_X; x += 9) for (const s of [-1, 1]) { box('flat', x, -5, PIER_Z + s * 9, .6, 5.4, .6, '#6b4e30'); box('flat', x, .7, PIER_Z + s * 9.8, .12, 1.1, .12, '#f3efe4'); lamps.push({ x, z: PIER_Z + s * 9.2, h: s > 0 ? Math.PI : 0, y: .7 }); }
  for (const s of [-1, 1]) { box('flat', (274 + PIER_X) / 2, 1.7, PIER_Z + s * 9.8, PIER_X - 274, .1, .14, '#f3efe4'); solid((276 + PIER_X) / 2, PIER_Z + s * 9.9, PIER_X - 276, .3, 2); }
  pierStall(292, PIER_Z - 7, 2, 8, 4, '#d9657c', 'gofry', 15); pierStall(318, PIER_Z - 7, 2, 8, 4, '#3f8f8c', 'ryby', 12); pierStall(329.5, PIER_Z + 6.7, 0, 7, 3.6, '#c8892b', 'pamiatki', 'n_pam'); pierStall(347.5, PIER_Z - 6.7, 2, 7, 3.6, '#a63a32', 'grzaniec', 'n_grz'); pierBits();
  // diabelski młyn
  wheelGroup = new T.Group(); wheelGroup.position.set(364, 21, PIER_Z); scene.add(wheelGroup);
  { const m = new T.MeshStandardMaterial({ color: 0xf6efe2, roughness: .5 }), wl = MAT.lamp; for (const z of [-1.6, 1.6]) { const t = new T.Mesh(new T.TorusGeometry(17, .22, 5, 40), m); t.position.z = z; wheelGroup.add(t); const t2 = new T.Mesh(new T.TorusGeometry(16.4, .1, 4, 40), wl); t2.position.z = z; wheelGroup.add(t2); }
    const sp = new T.InstancedMesh(new T.BoxGeometry(34, .14, .14), m, 12), mt = new T.Matrix4(); for (let k = 0; k < 12; k++) { mt.makeRotationZ((k % 6) * Math.PI / 6); mt.setPosition(0, 0, k < 6 ? -1.6 : 1.6); sp.setMatrixAt(k, mt); } wheelGroup.add(sp);
    wheelGroup.cabins = []; const cg = new T.CylinderGeometry(1.2, 1, 1.9, 8); for (let k = 0; k < 12; k++) { const q = new T.Mesh(cg, new T.MeshStandardMaterial({ roughness: .4, color: ['#e4572e', '#f4b942', '#2a9d8f', '#fff3e0'][k % 4] })); wheelGroup.cabins.push(q); scene.add(q); } }
  for (const s of [-1, 1]) for (const a of [-1, 1]) { const g = new T.BoxGeometry(.6, 23, .6); g.rotateZ(a * .3); geo('flat', g, 364 + a * 3.5, 11, PIER_Z + s * 2.8, '#e9e1d2'); } solid(364, PIER_Z, 14, 6, 4);
  // dźwig portowy
  { const x = 236, z = 240, Y = '#d8a02c', D = '#8f6a1e', belka = (a, b, w, c) => { const A = new T.Vector3(...a), V = new T.Vector3(...b).sub(A), g = new T.BoxGeometry(w, V.length(), w); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), V.clone().normalize())); const m = A.addScaledVector(V, .5); geo('flat', g, m.x, m.y, m.z, c); };
    for (const a of [-6, 6]) for (const b of [-5, 5]) { box('flat', x + a, .9, z + b, .8, 25.2, .8, Y); box('flat', x + a, 0, z + b, 2.4, .9, 1.1, '#33383a'); }
    for (const b of [-5, 5]) for (const y of [2, 10, 18]) { box('flat', x, y, z + b, 12, .45, .45, Y); belka([x - 6, y, z + b], [x + 6, y + 8, z + b], .28, D); belka([x + 6, y, z + b], [x - 6, y + 8, z + b], .28, D); }
    for (const a of [-6, 6]) for (const y of [10, 18]) box('flat', x + a, y, z, .45, .45, 10, Y);
    for (const b of [-1.3, 1.3]) { box('flat', x + 14, 26, z + b, 60, .4, .4, Y); box('flat', x + 14, 28, z + b, 60, .3, .3, Y); for (let k = 0; k < 20; k++) belka([x - 16 + k * 3, 26.2 + (k % 2) * 1.9, z + b], [x - 13 + k * 3, 28.1 - (k % 2) * 1.9, z + b], .16, D); }
    box('flat', x, 28.3, z, 6, 3.4, 5, '#e8e2d2'); box('flat', x + 3.02, 29.4, z, .06, 1.3, 4.2, '#2c3a44'); box('flat', x - 13, 24.6, z, 5, 3.2, 3.4, '#6d7376'); belka([x, 38, z], [x + 42, 28.2, z], .12, '#333333'); belka([x, 38, z], [x - 15, 28.2, z], .12, '#333333'); for (const b of [-1.3, 1.3]) belka([x, 31.5, z + b], [x, 38, z], .4, Y);
    box('flat', x + 30, 25.2, z, 2.4, .8, 2.8, '#33383a'); for (const a of [-.8, .8]) box('flat', x + 30 + a, 12, z, .07, 13.4, .07, '#333'); box('flat', x + 30, 11.6, z, 3.4, .4, 2.2, Y); }
  for (const r of RAMPS) { const g = new T.BufferGeometry(), a = r.w / 2, l = r.len / 2, y = r.ht, v = [[-a, 0, -l], [a, 0, -l], [a, y, l], [-a, y, l], [-a, 0, l], [a, 0, l]], f = [[0, 3, 2], [0, 2, 1], [3, 4, 5], [3, 5, 2], [0, 4, 3], [1, 2, 5]]; g.setAttribute('position', new T.Float32BufferAttribute(f.flatMap(t => t.flatMap(i => v[i])), 3)); g.computeVertexNormals(); geo('flat', g, r.x, groundY(r.x + 9, r.z), r.z, '#e07a3f', r.h); }
  streetBits();
  // teren poza miastem i plaża
  terrain(scene);
  for (let k = 0; k < 420; k++) { const s = R() * 3 | 0, a = rr(-330, 262), d = rr(276, 345); const x = s === 0 ? -d - 10 : a, z = s === 1 ? -d : s === 2 ? d : rr(-330, 330); if (s === 0 && RAMPS.some(r => Math.abs(z - r.z) < 34) && x > -290) continue; { const q = rr(1, 2.1); if (SZK.inLot(x, z)) continue; trees.push([x, z, q]); } if (Math.abs(x) < 312 && Math.abs(z) < 312) solid(x, z, .6, .6, 4); }
  SZK.build(scene);
  // rampy sygnalizacji
  for (let a = 1; a < NB; a++) for (let b = 1; b < NB; b++) for (let d = 0; d < 4; d++) { const n = nodeP(a, b), f = DIRS[d], r = [-f[1], f[0]]; lights.push({ x: n.x + f[0] * -8 + r[0] * 8, z: n.z + f[1] * -8 + r[1] * 8, d }); }
  // drobne kafle łączą się w większe pola: jedno polecenie zamiast kilku
  for (const [k, b] of [...chunks]) if (k.includes('|') && b.p.length && b.p.length < 4050) { const q = b.mat + '|W' + Math.floor(b.p[0] / 380) + '|' + Math.floor(b.p[2] / 380), t = chunks.get(q) || chunks.set(q, { mat: b.mat, p: [], n: [], u: [], c: [] }).get(q); for (const i of ['p', 'n', 'u', 'c']) for (const v of b[i]) t[i].push(v); chunks.delete(k); }
  { const W = new Map(); for (const [k, b] of [...chunks]) { const q = /^(.*)\|(O?)(-?\d+)\|(-?\d+)$/.exec(k); if (!q || b.p.length > (/^(tree|lamp|flat|mark|szpave|szroad|leaf)$/.test(q[1]) ? 21000 : 5400)) continue; const s = `${q[1]}|S${q[2]}${q[3] >> 1}|${q[4] >> 1}`, o = W.get(s); if (!o) { W.set(s, b); continue; } for (const u of ['p', 'n', 'u', 'c']) for (const v of b[u]) o[u].push(v); chunks.delete(k); } }
  for (const [k, b] of chunks) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(b.c, 3)); const m = new T.Mesh(g, MAT[b.mat]); m.castShadow = !['bank', 'road', 'mark', 'ao', 'grass', 'art', 'pave', 'sign', 'szpave', 'szroad', 'siatka', 'okt'].includes(b.mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.userData.kaf = 1; scene.add(m); }
  chunks.clear();
  odslonDrzwi(); instances(scene); water(scene); smokes(scene); gulls(scene);
  Object.assign(POI, {
    dom: spot(1, 2, 2, 0), warsztat: { x: blockC(2, 6).x, z: blockC(2, 6).z + 14 }, tuning: spot(3, 5, 2, 0), lakiernia: spot(4, 5, 2, 0, 29.5), ciuchy: { x: blockC(4, 3).x, z: blockC(4, 3).z - 7.5 }, salon: spot(6, 1, 2, 0),
    zapiekanki1: spot(1, 5, 2, 0), zapiekanki2: spot(6, 4, 2, 0), kantor: spot(3, 3, 2, 0), hotel: spot(7, 1, 0, 0, 15), port: { x: blockC(7, 7).x, z: blockC(7, 7).z + 1.8 }, wyscig: { x: 267, z: 112 }, molo: { x: 345, z: PIER_Z + 4 }
  });
}
const hash2 = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5; return s - Math.floor(s); };
function vnoise(x, z) { const a = Math.floor(x), b = Math.floor(z), u = smooth(0, 1, x - a), v = smooth(0, 1, z - b); return lerp(lerp(hash2(a, b), hash2(a + 1, b), u), lerp(hash2(a, b + 1), hash2(a + 1, b + 1), u), v); }
function terrain(scene) { teren(scene, 136, -1780, 276, -2340, 1250); teren(scene, 64, 276, 1420, -2340, ZM); teren(scene, 64, -1780, 276, 1250, 2240); teren(scene, 56, 276, 1420, ZL, 2240); }
function teren(scene, n, x0, x1, z0, z1) {
  const p = [], c = [], id = [], RD = (x, z, a) => Math.hypot(Math.max(a[0] - x, x - a[1], 0), Math.max(a[2] - z, z - a[3], 0)), U = [], A = new T.Color('#fbfaf2'), B = new T.Color('#6c8456'), D = new T.Color('#c9b9a4'), Q = new T.Color();
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), z = lerp(z0, z1, j / n), e = 430 + Math.min(RD(x, z, [z > 500 ? -560 : -430, z > ZL ? 590 : 276, -1880, 1690]), RD(x, z, [-1306, x > -290 ? 940 : -290, -1880, z > -20 ? 450 : -10])), h = smooth(440, 720, e) * (z < -1880 || x > 940 || z > ZL ? 1 : smooth(330, 60, x)) * (10 + 44 * vnoise(x / 130 + 9, z / 130) + 12 * vnoise(x / 40, z / 40)); p.push(x, h - .06, z); U.push(x / 5, z / 5); Q.copy(A).lerp(B, clamp(h / 40 + vnoise(x / 20, z / 20) * .5, 0, 1)).lerp(D, smooth(70, 120, h)); c.push(Q.r, Q.g, Q.b); }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; id.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(id); g.computeVertexNormals();
  // teren w kawałkach ze wspólnymi wierzchołkami: liczy się tylko to, co przed kamerą
  const K = touch ? 32 : 16, PA = g.attributes.position; for (let b = 0; b < n; b += K) for (let a = 0; a < n; a += K) { const I = [], B = new T.Box3(), v = new T.Vector3(), a1 = Math.min(n, a + K), b1 = Math.min(n, b + K); for (let j = b; j <= b1; j++) for (let i = a; i <= a1; i++) { const q = j * (n + 1) + i; B.expandByPoint(v.fromBufferAttribute(PA, q)); if (i < a1 && j < b1) I.push(q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2); } const k = new T.BufferGeometry(); for (const w in g.attributes) k.setAttribute(w, g.attributes[w]); k.setIndex(I); k.boundingBox = B; k.boundingSphere = B.getBoundingSphere(new T.Sphere()); const m = new T.Mesh(k, MAT.grass); m.receiveShadow = true; m.matrixAutoUpdate = false; m.userData.ter = 1; scene.add(m); }
  if (x0 === 276 || z0 > 0) return;
  const s = new T.PlaneGeometry(75, 1700, 40, 85); s.rotateX(-Math.PI / 2); s.translate(313, 0, ZM + 850); const sp = s.attributes.position; for (let i = 0; i < sp.count; i++) sp.setY(i, .15 - 1.75 * clamp((sp.getX(i) - 276) / 54, 0, 1.3) * clamp((sp.getZ(i) - ZM) / 40, 0, 1) * clamp((ZL - sp.getZ(i)) / 40, 0, 1) - (sp.getZ(i) < ZM + 1 || sp.getZ(i) > ZL - 1 ? .3 : 0)); s.computeVertexNormals(); { const u = s.attributes.uv, c = []; for (let i = 0; i < sp.count; i++) { u.setXY(i, sp.getX(i) / 4, sp.getZ(i) / 4); const w = smooth(303, 311, sp.getX(i)); c.push(...col('#f0dcb4').map(q => q * (1 - w * .45))); } s.setAttribute('color', new T.Float32BufferAttribute(c, 3)); }
  const sand = new T.Mesh(s, MAT.sand); sand.receiveShadow = true; scene.add(sand);
}
let lightInst = [];
function merge(list) { const p = [], n = [], c = []; for (let [g, colr] of list) { g = g.index ? g.toNonIndexed() : g; p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); const k = col(colr); for (let i = 0; i < g.attributes.position.count; i++) c.push(...k); } const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(p, 3)); o.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); o.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return o; }
const tr = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); return g.translate(x, y, z); };
function inst(scene, g, m, n, cast = true) { const k = new T.InstancedMesh(g, m, n); k.castShadow = cast; k.receiveShadow = false; k.frustumCulled = false; k.matrixAutoUpdate = false; scene.add(k); return k; }
const DUM = new T.Object3D();
function setInst(k, i, x, y, z, ry = 0, s = 1, rx = 0) { DUM.position.set(x, y, z); DUM.rotation.set(rx, ry, 0, 'YXZ'); DUM.scale.setScalar(s); DUM.updateMatrix(); k.setMatrixAt(i, DUM.matrix); }
// telefon: większe grupy drzew, traw i latarni to mniej osobnych poleceń rysowania
const GR = matchMedia('(pointer:coarse)').matches ? { d: 420, t: 150, l: 700 } : { d: 130, t: 64, l: 128 };
function instances(scene) {
  tufts.length = 0; palms.length = 0;
  for (let i = tufts.length; i--;) if (insideSolid(tufts[i][0], tufts[i][1], .5)) tufts.splice(i, 1);
  // korony z kart liści; normalne od środka korony dają miękkie światło
  const cards = (n, rx, ry, cy, sz, seed) => { const q = rng(seed), p = [], nn = [], u = [], c = []; for (let i = 0; i < n; i++) { const a = i * 2.39996, v = 1 - 2 * (i + .5) / n, h = Math.sqrt(1 - v * v), f = .52 + q() * .36, o = [Math.cos(a) * h * rx * f, cy + v * ry * f, Math.sin(a) * h * rx * f], e = new T.Euler(q() * 6.28, q() * 6.28, q() * 6.28), s = sz * (.75 + q() * .5), X = new T.Vector3(s, 0, 0).applyEuler(e), Y = new T.Vector3(0, s, 0).applyEuler(e), V = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (const k of [0, 1, 2, 0, 2, 3]) { const [g, w] = V[k], P = [o[0] + X.x * g + Y.x * w, o[1] + X.y * g + Y.y * w, o[2] + X.z * g + Y.z * w], l = [P[0], (P[1] - cy) * rx / ry + rx * .25, P[2]], m = Math.hypot(...l) || 1, d = Math.min(1, m / rx), z = .5 + .5 * d * clamp((P[1] - cy + ry) / (ry * 1.6), .25, 1); p.push(...P); nn.push(l[0] / m, l[1] / m, l[2] / m); u.push((g + 1) / 2, (w + 1) / 2); c.push(z, z, z); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return g; };
  const tq = new T.PlaneGeometry(1, 1); tq.translate(.5, .5, 0);
  const cells = new Map(); for (const t of trees) { const k = Math.floor(t[0] / GR.d) + '|' + Math.floor(t[1] / GR.d); (cells.get(k) || cells.set(k, []).get(k)).push(t); }
  for (const l of cells.values()) { const g = tq.clone(), a = new Float32Array(l.length * 2), k = inst(scene, g, MAT.tree, l.length); l.forEach((t, i) => { const h = hash2(t[0], t[1]), out = Math.abs(t[0]) > 262 || Math.abs(t[1]) > 262, f = t[3] ?? h < (out && t[0] < 270 ? .75 : .3), v = (f ? 2 : 0) + (hash2(t[1], t[0]) < .5 ? 0 : 1); a[i * 2] = v; a[i * 2 + 1] = t[2] * (f ? 7.6 : 9.4); setInst(k, i, t[0], groundY(t[0], t[1]) - .05, t[1]); }); g.setAttribute('tv', new T.InstancedBufferAttribute(a, 2)); k.customDepthMaterial = MAT.tree.dep; k.computeBoundingSphere(); k.boundingSphere.radius += 18; k.frustumCulled = true; }
  // krzaki i kępy trawy, rysowane tylko blisko kamery
  G.near3 = []; const cellsOf = (l, s) => { const m = new Map(); for (const t of l) { const k = Math.floor(t[0] / s) + '|' + Math.floor(t[1] / s); (m.get(k) || m.set(k, []).get(k)).push(t); } return m.values(); };
  const bg = cards(5, 1, .8, 0, .95, 9); for (const l of cellsOf(bushes, 64)) { const k = inst(scene, bg, MAT.leaf, l.length, false); l.forEach((t, i) => { setInst(k, i, t[0], .15 + t[3], t[1], t[0] * 9, t[2]); k.setColorAt(i, C.setRGB(.44, .27, .20)); }); k.receiveShadow = true; k.computeBoundingSphere(); k.boundingSphere.radius += 1; k.frustumCulled = true; G.near3.push({ k, x: l[0][0], z: l[0][1], r: 190 }); }
  const cr = new T.BufferGeometry(); { const p = [], u = [], n = [], c = []; for (const a of [0, 1.05, 2.1]) { const X = Math.cos(a) * .55, Z = Math.sin(a) * .55; for (const [s, y] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) { p.push(X * s, y * .5, Z * s); u.push((s + 1) / 2, y); n.push(0, 1, 0); const q = .62 + y * .38; c.push(q, q, q); } } cr.setAttribute('position', new T.Float32BufferAttribute(p, 3)); cr.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); cr.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); cr.setAttribute('color', new T.Float32BufferAttribute(c, 3)); }
  for (const l of cellsOf(tufts, GR.t)) { const k = inst(scene, cr, MAT.tuft, l.length, false); l.forEach((t, i) => { setInst(k, i, t[0], .16, t[1], t[0] * 9, t[2]); k.setColorAt(i, C.setHSL(.2, .15, .66 + hash2(t[0], t[1]) * .2)); }); k.receiveShadow = true; { k.computeBoundingSphere(); const b = k.boundingSphere; G.near3.push(GR.t > 64 ? { k, x: b.center.x, z: b.center.z, r: b.radius + 40, tuft: 1 } : { k, x: l[0][0], z: l[0][1], r: 80, tuft: 1 }); } }
  // palmy
  const fr = []; for (let a = 0; a < 15; a++) { const g = new T.PlaneGeometry(1.15, 3.4, 2, 7), p = g.attributes.position, lean = a % 3; for (let i = 0; i < p.count; i++) { const l = p.getY(i) + 1.7, x = p.getX(i); p.setXYZ(i, x, [.55, .25, .95][lean] * l - l * l * [.21, .22, .19][lean] - Math.abs(x) * .32, l * .92); } g.computeVertexNormals(); g.rotateY(a * 2.4); g.translate(.5, 7.1, 0); fr.push(g); }
  const pf = new T.BufferGeometry(); { const p = [], n = [], u = [], c = []; for (let g of fr) { g = g.toNonIndexed(); const a = g.attributes; p.push(...a.position.array); u.push(...a.uv.array); for (let i = 0; i < a.position.count; i++) { const v = new T.Vector3(a.position.getX(i) - .5, a.position.getY(i) - 5.9, a.position.getZ(i)).normalize(); n.push(v.x, v.y, v.z); const q = .72 + .28 * clamp(a.uv.getY(i) * 1.6, 0, 1); c.push(q, q, q); } } pf.setAttribute('position', new T.Float32BufferAttribute(p, 3)); pf.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); pf.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); pf.setAttribute('color', new T.Float32BufferAttribute(c, 3)); }
  const seg = []; for (let k = 0; k < 14; k++) { const y = k * .51, x = .5 * (y / 7.1) ** 1.6; seg.push([tr(new T.CylinderGeometry(.145 - k * .003, .115 - k * .003 + (k ? 0 : .07), .53, 9), x, y + .26, 0, 0, 0, -.08 * y / 7), k % 2 ? '#8f7558' : '#a0866a']); } seg.push([tr(new T.SphereGeometry(.2, 8, 6), .5, 7.05, 0), '#7d8a4c']); const pg = merge(seg);
  if (palms.length) { const pk = inst(scene, pg, MAT.flat, palms.length), pl = inst(scene, pf, MAT.palm, palms.length); palms.forEach((t, i) => { for (const q of [pk, pl]) setInst(q, i, t[0], .15, t[1], i * 2.4, t[2]); }); }
  // lampki świąteczne rozwieszone między latarniami
  { const bl = [], K = ['#ffb84a', '#ff5a4a', '#5ad1ff', '#7be07b', '#ffd9a0']; for (let i = 0; i < lamps.length && bl.length < 900; i++) { const a = lamps[i], b = lamps.find((q, j) => j > i && (q.y || 0) === (a.y || 0) && Math.abs(q.h - a.h) < .01 && Math.hypot(q.x - a.x, q.z - a.z) < 23 && (Math.abs(q.x - a.x) < .5 || Math.abs(q.z - a.z) < .5)); if (!b || !(a.x > 262 || Math.abs(a.x) < 140 && Math.abs(a.z) < 120)) continue; const n = Math.round(Math.hypot(b.x - a.x, b.z - a.z) / 1.1); for (let k = 0; k <= n; k++) { const u = k / n; bl.push([lerp(a.x, b.x, u), (a.y || .15) + 5.5 - Math.sin(u * Math.PI) * 1.1, lerp(a.z, b.z, u), K[k % 5]]); } } bl.push(...BULBS); const k = inst(scene, new T.OctahedronGeometry(.075), new T.MeshBasicMaterial({ color: '#ffffff' }), bl.length, false); bl.forEach((q, i) => { setInst(k, i, q[0], q[1], q[2]); k.setColorAt(i, C.set(q[3]).multiplyScalar(2.6)); }); G.bulbs = bl.length; G.far3 = [k]; }
  // latarnie w kawałkach po 128 m: poza kadrem karta graficzna ich nie liczy
  const LG = [[merge([[tr(new T.CylinderGeometry(.07, .11, 6, 6), 0, 3, 0), '#3f4a4c'], [tr(new T.BoxGeometry(.09, .09, 1.9), 0, 6, .9), '#3f4a4c'], [tr(new T.CylinderGeometry(.18, .22, .5, 6), 0, .25, 0), '#333c3e']]), MAT.flat, true], [tr(new T.BoxGeometry(.3, .1, .8), 0, 5.93, 1.6), MAT.lamp, false]];
  const gt = canvasTex(128, 128, (g, w) => { // pełne piksele bez przezroczystości: przy małej alfie iPhone gubił kolor i robił zielone plamki
    const im = g.createImageData(w, w), L = v => (v / 255) ** 2.2, S = v => 255 * v ** (1 / 2.2), K = [[255, 214, 150, .8], [255, 190, 110, .25], [255, 180, 90, 0]]; for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const d = Math.min(1, Math.hypot(x - 63.5, y - 63.5) / 62) * 2, a = K[Math.min(1, d | 0)], b = K[Math.min(2, (d | 0) + 1)], u = Math.min(1, d - Math.min(1, d | 0)), al = lerp(a[3], b[3], u), i = (y * w + x) * 4; for (let c = 0; c < 3; c++) im.data[i + c] = S(L(lerp(a[c], b[c], u)) * al); im.data[i + 3] = 255; } g.putImageData(im, 0, 0); }, false);
  MAT.glow = new T.MeshBasicMaterial({ map: gt, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  LG.push([tr(new T.PlaneGeometry(13, 13), 0, .07, 1.8, -Math.PI / 2), MAT.glow, false]); const lc = new Map(); lamps.forEach((l, i) => { l.i = i; l.y ??= .15; const k = Math.floor(l.x / GR.l) + '|' + Math.floor(l.z / GR.l); (lc.get(k) || lc.set(k, []).get(k)).push(l); });
  for (const L of lc.values()) { const K = LG.map(([g, m, c]) => { const k = inst(scene, g, m, L.length, c); L.forEach((l, i) => setInst(k, i, l.x, l.y, l.z, l.h)); k.computeBoundingSphere(); k.frustumCulled = true; return k; }); L.forEach((l, i) => { l.k = K; l.ki = i; }); }
  const lp = inst(scene, merge([[tr(new T.CylinderGeometry(.07, .09, 3.4, 6), 0, 1.7, 0), '#3b4244'], [tr(new T.BoxGeometry(.36, 1, .3), 0, 3.5, 0), '#20282a']]), MAT.flat, lights.length); lights.forEach((l, i) => setInst(lp, i, l.x, .1, l.z, Math.atan2(-DIRS[l.d][0], -DIRS[l.d][1]))); G.far3.push(lp);
  for (const ax of [0, 1]) { const ls = lights.filter(l => l.d % 2 === ax), set = []; ['#ff3b2e', '#ffb52e', '#39e07a'].forEach((c, k) => { const m = new T.MeshBasicMaterial({ color: c }), g = tr(new T.CircleGeometry(.13, 10), 0, 3.82 - k * .31, .16), q = inst(scene, g, m, ls.length, false); ls.forEach((l, i) => setInst(q, i, l.x, .1, l.z, Math.atan2(-DIRS[l.d][0], -DIRS[l.d][1]))); G.far3.push(q); set.push({ m, on: new T.Color(c), off: new T.Color(c).multiplyScalar(.12) }); }); lightInst.push(set); }
}
// 0 czerwone, 1 żółte, 2 zielone dla osi (0: N-S, 1: E-W)
function lightState(axis) { const t = (Date.now() / 1000 + (axis ? 9 : 0)) % 18; return t < 7.5 ? 2 : t < 9 ? 1 : 0; }
function dropLamp(l, h) { l.down = true; if (!l.k) return; const [a, b, c] = l.k; for (const k of [a, b]) { setInst(k, l.ki, l.x, l.y + .1, l.z, h, 1, Math.PI / 2 - .04); k.instanceMatrix.needsUpdate = true; } setInst(c, l.ki, 0, -50, 0); c.instanceMatrix.needsUpdate = true; }

/* ---- woda i niebo ---- */
function water(scene) {
  const nt = canvasTex(256, 256, (g, w, h) => { const H = (x, y) => { let s = 0; for (const [a, b, p, q] of [[1, 2, 0, 1], [3, 1, 2, .6], [2, -4, 1, .5], [5, 4, 4, .3], [-6, 3, 3, .25], [9, 7, 2, .15]]) s += q * Math.sin((a * x + b * y) * Math.PI * 2 / w + p); return s; }, im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; im.data[i] = 128 + (H(x - 1, y) - H(x + 1, y)) * 260; im.data[i + 1] = 128 + (H(x, y - 1) - H(x, y + 1)) * 260; im.data[i + 2] = 230; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); }, true, false); nt.repeat.set(90, 140);
  const wm = new T.MeshStandardMaterial({ color: '#131f25', roughness: .1, metalness: 0, normalMap: nt, normalScale: new T.Vector2(.5, .5), transparent: true, opacity: .95, envMapIntensity: 1.25 });
  wm.onBeforeCompile = s => { s.uniforms.uT = TIME; s.uniforms.uN = NIGHT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT,uN;varying vec3 vWp;\n' + VN).replace('#include <normal_fragment_maps>', 'vec2 wq=vWp.xz;vec3 mapN=texture2D(normalMap,wq*.085+vec2(uT*.012,uT*.021)).xyz+texture2D(normalMap,wq.yx*.19-vec2(uT*.024,uT*.016)).xyz+texture2D(normalMap,wq*.021+vec2(-uT*.004,uT*.005)).xyz*1.3-1.65;mapN=normalize(mapN);mapN.xy*=normalScale*(1.-.72*smoothstep(30.,420.,length(vViewPosition)));normal=normalize((viewMatrix*vec4(mapN.x,mapN.z,mapN.y,0.)).xyz);')
    .replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight/(1.+(1.15+6.*uN)*outgoingLight)*vec3(.80,.94,1.),min(outgoingLight,vec3(.95)),fm);\n#include <opaque_fragment>').replace('#include <color_fragment>', '#include <color_fragment>\nfloat dp=smoothstep(309.,372.,vWp.x);diffuseColor.rgb=mix(vec3(.085,.135,.14),diffuseColor.rgb,dp);diffuseColor.a=mix(.55,.97,smoothstep(309.,334.,vWp.x));float sw=vWp.x-310.3-sin(uT*.55+vWp.z*.05)*1.1-vn(vWp.xz*.35)*2.2;float fm=smoothstep(1.1,0.,abs(sw))*.9+smoothstep(.7,0.,abs(sw-5.-sin(uT*.4+vWp.z*.03)*1.5))*.45;fm*=.35+.65*smoothstep(.3,.62,vn(vWp.xz*2.2+uT*.3));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93),fm);diffuseColor.a=max(diffuseColor.a,fm);'); };
  waterMesh = new T.Mesh(new T.PlaneGeometry(1400, 3800), wm); waterMesh.rotation.x = -Math.PI / 2; waterMesh.position.set(1000, -.95, -400); waterMesh.receiveShadow = true; scene.add(waterMesh);
}
const SKY = { u: { top: { value: new T.Color() }, hor: { value: new T.Color() }, sunC: { value: new T.Color() }, sun: { value: new T.Vector3() }, night: { value: 0 }, t: { value: 0 }, dusk: { value: 0 } } };
function makeSky(scene, ds = 0) {
  const m = new T.ShaderMaterial({
    uniforms: { ...SKY.u, ds: { value: ds }, tD: { value: TEX.niebo_d }, tW: { value: TEX.niebo_w } }, side: T.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);gl_Position=p.xyww;}',
    fragmentShader: `varying vec3 d;uniform vec3 top,hor,sunC,sun;uniform float night,t,ds;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
uniform sampler2D tD,tW;uniform float dusk;
vec3 eq(sampler2D m,vec3 v,float r){vec2 u=vec2(fract(atan(v.z,v.x)*.1591549+r),clamp(asin(clamp(v.y,0.,1.))*.6366198,.004,.996));vec3 c=textureLod(m,u,0.).rgb;return c*c*4.;}
void main(){vec3 v=normalize(d);vec3 w=normalize(vec3(v.x,max(v.y,0.)*.92+.03,v.z));float az=atan(sun.z,sun.x)*.1591549;vec3 D=eq(tD,w,t*.00012);vec3 W=min(eq(tW,w,.671-az),vec3(6.));{float dl=dot(D,vec3(.333));D=mix(vec3(dl),D,.6)*vec3(1.16,1.22,1.32);float cl=smoothstep(.20,.62,dl*(.75+.5*n(w.xz/(w.y+.35)*1.7+t*.004)));D=mix(top*(.75+.55*(1.-w.y)),D*1.12,.25+.75*cl);}
float s=max(dot(v,sun),0.);D+=sunC*(pow(s,60.)*.25+pow(s,6.)*.10);vec3 c=mix(D,W*.62,dusk);c*=mix(vec3(1.),vec3(.062,.082,.150),night);c=mix(hor,c,smoothstep(-.02,.30,v.y));
c=mix(c,vec3(dot(c,vec3(.3,.55,.15)))*vec3(1.03,1.,.97),ds);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
  const s = new T.Mesh(new T.SphereGeometry(10, 32, 16), m); s.frustumCulled = false; s.renderOrder = -1; scene.add(s); return s;
}
// pora dnia wspólna dla wszystkich graczy: doba trwa 16 minut
const DAY = 960000; let timeShift = null;
const dayTime = () => { if (timeShift !== null) return timeShift; const f = (Date.now() / DAY) % 1; return f < .76 ? 6.6 + f / .76 * 13.4 : (20 + (f - .76) / .24 * 10.6) % 24; }; // noc jest krótsza niż dzień
const KEYS = [ // godzina, zenit, horyzont, słońce, moc słońca, światło otoczenia, noc
  [0, '#0c1c38', '#2a4468', '#9db8ff', .9, 1.5, 1], [4.8, '#0f2040', '#3a4a68', '#9db8ff', .8, 1.45, .9], [6.2, '#3a6a9c', '#ffb27a', '#ffb070', 1.7, .9, .25], [9, '#1f6fc4', '#b4d6f2', '#ffd9a0', 5.4, .95, 0], [15, '#1b68bd', '#b8d9f2', '#ffdca8', 5.5, .95, 0], [18.6, '#2c62a6', '#ffbe7c', '#ffa552', 4.7, .85, 0], [20.2, '#3a3f7a', '#ff8258', '#ff7a45', 1.5, .85, .45], [21.4, '#101d3d', '#4a3f63', '#9db8ff', .8, 1.45, .95], [24, '#0c1c38', '#2a4468', '#9db8ff', .9, 1.5, 1]];
const ENV = { night: 0 };
function updateSky(h, sun, hemi, scene) {
  let i = 0; while (KEYS[i + 1][0] < h) i++; const a = KEYS[i], b = KEYS[i + 1], t = (h - a[0]) / (b[0] - a[0]), mix = (o, k) => o.set(a[k]).lerp(C.set(b[k]), t), u = SKY.u;
  mix(u.top.value, 1); mix(u.hor.value, 2); mix(sun.color, 3); u.sunC.value.copy(sun.color).multiplyScalar(lerp(1, .15, lerp(a[6], b[6], t)));
  const n = ENV.night = lerp(a[6], b[6], t), day = h > 5.6 && h < 20.8, f = day ? (h - 5.6) / 15.2 : ((h + 24 - 20.8) % 24) / 8.8, an = f * Math.PI;
  u.dusk.value = Math.max(1 - Math.abs(h - 6.4) / 1.7, 1 - Math.abs(h - 19.6) / 2.1, 0) ** .8; sun.intensity = lerp(a[4], b[4], t); u.sun.value.set(-Math.cos(an), Math.max(.16, Math.sin(an) * .85), .45).normalize(); u.night.value = n; u.t.value = performance.now() / 1000;
  hemi.intensity = lerp(a[5], b[5], t) * .42; hemi.color.copy(u.top.value).lerp(C.set('#ffffff'), .45); hemi.groundColor.copy(u.hor.value).lerp(C.set('#aebdd0'), .6);
  scene.fog.color.copy(u.hor.value).lerp(u.top.value, .22);
  NIGHT.value = n; TIME.value = u.t.value; MAT.sign.emissiveIntensity = .10 + n * 1.5; MAT.lamp.emissiveIntensity = n * 7; MAT.art.emissiveIntensity = .28 + n * .95; MAT.glow.opacity = n * .7; MAT.glow.visible = n > .01;
  for (const ax of [0, 1]) { const s = lightState(ax); lightInst[ax].forEach((l, k) => l.m.color.copy(k === s ? l.on : l.off)); }
}
