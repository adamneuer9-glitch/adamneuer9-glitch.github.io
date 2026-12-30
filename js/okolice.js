/* Dalsza okolica obu szkół: prawdziwe ulice i obrysy domów z planu, tablice z nazwami miejscowości i ulic,
   drogowskazy, przystanki. Dane: okolice_dane.js, © OpenStreetMap contributors (ODbL). */
'use strict';
function buildOkolice(scene) {
  const K = SZK.kit, { Q, uvr, way, glass, planks, plast, bricks, txt } = K;
  /* ---- płótno: przęsła fasad (okna półprzezroczyste świecą w nocy) ---- */
  const D = { h1: [0, 0, 252, 252], h2: [256, 0, 252, 252], h3: [512, 0, 252, 252], h4: [768, 0, 252, 252], b1: [1024, 0, 252, 252], b2: [1280, 0, 252, 252], b3: [1536, 0, 252, 252], sh: [1792, 0, 252, 252], dr: [0, 256, 252, 252], gr: [256, 256, 252, 252], wl: [512, 256, 252, 252], wd: [768, 256, 252, 252], br: [1024, 256, 252, 252], cg: [1280, 256, 252, 252], dk: [1536, 256, 252, 252], ed: [1792, 256, 252, 252], r1: [0, 512, 252, 252], r2: [256, 512, 252, 252], rf: [512, 512, 252, 252], ch: [768, 512, 252, 380], sm: [1024, 512, 252, 252], hd: [1280, 512, 252, 252] };
  const atlas = g => {
    g.clearRect(0, 0, 2048, 1024); const win = (r, X, Y, W, H, c, n = 2, t = 0) => { const x = r[0] + X, y = r[1] + Y; g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x - 6, y - 3, W + 14, H + 14); g.fillStyle = c; g.fillRect(x - 7, y - 7, W + 14, H + 14); for (let i = 0; i < n; i++) { const w = (W - (n - 1) * 7) / n, a = x + i * (w + 7); if (t) { glass(g, a, y, w, t, 1); glass(g, a, y + t + 7, w, H - t - 7, 1); } else glass(g, a, y, w, H, 1); } g.fillStyle = '#cfcac0'; g.fillRect(x - 12, y + H + 7, W + 24, 8); };
    const P = (r, c, d) => plast(g, ...r, c, d);
    P(D.h1, '#ece8df', .05); win(D.h1, 62, 62, 128, 122, '#f6f6f3'); g.fillStyle = '#d9d2c4'; for (const X of [0, 252 - 5]) g.fillRect(D.h1[0] + X, D.h1[1], 0, 252);
    P(D.h2, '#ece8df', .05); win(D.h2, 72, 56, 108, 132, '#7a4a2a', 2, 34); { const [x, y] = D.h2; g.strokeStyle = '#c3b9a6'; g.lineWidth = 9; g.strokeRect(x + 56, y + 40, 140, 164); }
    planks(g, ...D.h3, 14, '#a9743f'); win(D.h3, 72, 56, 108, 128, '#f2efe6', 2, 36); { const [x, y] = D.h3; g.strokeStyle = '#efe8d8'; g.lineWidth = 8; g.strokeRect(x + 58, y + 42, 136, 158); g.fillStyle = '#efe8d8'; g.beginPath(); g.moveTo(x + 50, y + 42); g.lineTo(x + 126, y + 16); g.lineTo(x + 202, y + 42); g.fill(); }
    bricks(g, ...D.h4, 32, 11); win(D.h4, 66, 60, 120, 124, '#f2f2ee');
    P(D.b1, '#e6e2d8', .06); win(D.b1, 26, 64, 200, 118, '#f1f2f0', 3); { const [x, y, w, h] = D.b1; g.fillStyle = 'rgba(60,55,48,.35)'; g.fillRect(x, y, w, 3); g.fillRect(x, y, 3, h); }
    P(D.b2, '#dedbd2', .05); win(D.b2, 6, 70, 240, 112, '#3a3f45', 4); P(D.b3, '#ece6da', .05); win(D.b3, 78, 40, 96, 160, '#f5f3ec', 2, 44); { const [x, y, w] = D.b3; g.fillStyle = '#d6cdbb'; g.fillRect(x + 58, y + 14, 136, 13); g.fillRect(x, y, w, 7); }
    P(D.sh, '#8e8a83', .05); win(D.sh, 14, 50, 224, 182, '#2a2d31', 2); { const [x, y, w] = D.sh; g.fillStyle = '#33373c'; g.fillRect(x, y, w, 34); }
    P(D.dr, '#ece8df', .05); { const [x, y] = D.dr; g.fillStyle = '#d6cdbb'; g.fillRect(x + 62, y + 40, 128, 212); planks(g, x + 74, y + 52, 104, 200, 6, '#6d4526', 1); glass(g, x + 92, y + 70, 68, 60, 1); g.fillStyle = '#d8b45a'; g.fillRect(x + 84, y + 158, 6, 22); g.fillStyle = '#9a958a'; g.fillRect(x + 50, y + 240, 152, 12); }
    P(D.gr, '#ddd8cd', .06); { const [x, y] = D.gr; g.fillStyle = '#8f9599'; g.fillRect(x + 18, y + 50, 216, 202); for (let i = 0; i < 9; i++) { g.fillStyle = i & 1 ? '#7d8387' : '#9ba1a5'; g.fillRect(x + 18, y + 50 + i * 22.5, 216, 20); } }
    P(D.wl, '#ece8df', .05); planks(g, ...D.wd, 16, '#a9743f'); bricks(g, ...D.br, 32, 11);
    { const [x, y, w, h] = D.cg; g.fillStyle = '#2b3138'; g.fillRect(x, y, w, h); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) glass(g, x + 4 + i * 84, y + 4 + j * 84, 77, 77, 1); }
    g.fillStyle = '#34373b'; g.fillRect(...D.dk); P(D.ed, '#ece8df', .05); { const [x, y] = D.ed; g.fillStyle = '#3a3f45'; g.fillRect(x + 22, y + 44, 208, 208); for (let i = 0; i < 2; i++) { glass(g, x + 30 + i * 100, y + 52, 92, 34, 1); glass(g, x + 30 + i * 100, y + 94, 92, 150, 1); } }
    { const [x, y, w, h] = D.r1; g.fillStyle = '#8c4030'; g.fillRect(x, y, w, h); for (let j = 0; j < 14; j++) for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(${(i * 7 + j * 5) % 3 ? '40,10,5' : '230,140,110'},.16)`; g.fillRect(x + i * 18, y + j * 18, 17, 17); g.fillStyle = 'rgba(30,8,4,.45)'; g.fillRect(x + i * 18, y + j * 18 + 15, 18, 3); } }
    { const [x, y, w, h] = D.r2; g.fillStyle = '#4b4f54'; g.fillRect(x, y, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = '#6d7378'; g.fillRect(x + i * 32, y, 4, h); g.fillStyle = '#33363a'; g.fillRect(x + i * 32 + 4, y, 4, h); } } P(D.rf, '#6a6965', .08);
    P(D.ch, '#e9e0cc', .05); { const [x, y, w, h] = D.ch; g.fillStyle = '#cfc2a6'; g.fillRect(x + 4, y, 24, h); g.fillRect(x + w - 28, y, 24, h); g.save(); g.beginPath(); g.moveTo(x + 84, y + 300); g.lineTo(x + 84, y + 130); g.arc(x + 126, y + 130, 42, Math.PI, 0); g.lineTo(x + 168, y + 300); g.closePath(); g.fillStyle = '#7d6b4c'; g.fill(); g.clip(); for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) glass(g, x + 90 + i * 25, y + 92 + j * 35, 21, 31, 1); g.restore(); g.clearRect(0, 0, 0, 0); }
    { const [x, y, w, h] = D.sm; g.fillStyle = '#a7acae'; g.fillRect(x, y, w, h); for (let i = 0; i < 16; i++) { g.fillStyle = i & 1 ? '#8f9597' : '#b9bdbf'; g.fillRect(x + i * 16, y, 12, h); } } P(D.hd, '#c9bfae', .06);
  };
  MAT.oko = K.atlasMat(atlas);
  /* ---- płótno z napisami ---- */
  const TX = [], reg = {}; // [klucz, rodzaj, tekst, km]
  const add = (k, kind, t, km) => { if (!reg[k]) { const i = TX.length; reg[k] = [(i % 4) * 512, (i / 4 | 0) * 102, 510, 100]; TX.push([k, kind, t, km]); } return k; };
  const jobs = []; const board = (kind, t, x, z, h, o = {}) => jobs.push([add(kind + t + (o.km || ''), kind, t, o.km), x, z, h, o]);

  const E2 = Math.PI / 2, M = SZK.O = { G: { ox: SZK.G.ox, oz: SZK.G.oz }, Z: { ox: SZK.Z.ox, oz: SZK.Z.oz } }, RN = rng(303);
  let smk = 0; const NOT = { G: [[238, -182, 24], [92, -262, 15], [-185, 7, 8], [100, 60, 6]], Z: [[105, 364, 36], [178, -14, 30], [64, 106, 5], [46, 172, 5]] }; const TINT = { G: [[1, .97, .9], [1, .9, .72], [.95, .95, .95], [.88, .95, .84], [1, .86, .76]], Z: [[1, .96, .86], [.98, .88, .72], [.88, .93, 1], [1, .84, .74], [.92, .92, .9]] };
  const tile = (x, z) => { LOTK = '|O' + Math.floor(x / 170) + '|' + Math.floor(z / 170); };

  // bryły kolizji z dowolnego obrysu: pasy po 2 m
  function solidPoly(P, h, ox, oz) {
    let z0 = 1e9, z1 = -1e9; for (const p of P) { z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); } const n = Math.max(1, Math.ceil((z1 - z0) / 2)), s = (z1 - z0) / n; let act = [];
    const flush = a => solid((a[0] + a[1]) / 2 + ox, (a[2] + a[3]) / 2 + oz, a[1] - a[0], a[3] - a[2], h);
    for (let i = 0; i < n; i++) { const z = z0 + (i + .5) * s, X = []; for (let k = 0; k < P.length; k++) { const a = P[k], b = P[(k + 1) % P.length]; if (a[1] > z !== b[1] > z) X.push(a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1])); } X.sort((a, b) => a - b); const nx = []; for (let k = 0; k + 1 < X.length; k += 2) { const o = act.find(a => Math.abs(a[0] - X[k]) < .7 && Math.abs(a[1] - X[k + 1]) < .7 && !nx.includes(a)); if (o) { o[3] = z0 + (i + 1) * s; nx.push(o); } else nx.push([X[k], X[k + 1], z0 + i * s, z0 + (i + 1) * s]); } act.forEach(a => nx.includes(a) || flush(a)); act = nx; } act.forEach(flush);
  }
  // ściana od a do b, n: normalna na zewnątrz
  const face = (r, a, b, y, h, n, c, u) => Q(r, [[a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + h, b[1]], [a[0], y + h, a[1]]], [n[0], 0, n[1]], u ? uvr(r, 0, 0, ...u) : null, c);
  function house(P, o, c, near) {
    let A = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; A += a[0] * b[1] - b[0] * a[1]; } const sg = A > 0 ? 1 : -1, H = o.fl * o.fh + (o.pl || .35), E = []; let best = 0, bs = -1e9;
    for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .15) continue; const n = [(b[1] - a[1]) / l * sg, -(b[0] - a[0]) / l * sg], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = Math.min(l, 9) * 1.4 - near([m[0] + n[0] * 3, m[1] + n[1] * 3]); if (l > 3 && s > bs) { bs = s; best = E.length; } E.push([a, b, l, n]); }
    E.forEach(([a, b, l, n], i) => { const L = (t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], pl = o.pl || .35; face('hd', a, b, 0, pl, n, null, [Math.min(1, l / 6), .15]); if (l < 1.8) { for (let k = 0; k < o.fl; k++) face(o.w, a, b, pl + k * o.fh, o.fh, n, c, [Math.min(1, l / 3), 1]); return; } const m = Math.max(1, Math.round(l / o.bay)), dq = i === best ? m >> 1 : -1; for (let k = 0; k < o.fl; k++) for (let q = 0; q < m; q++) { const s = RN(); let r = k === 0 && q === dq ? o.d : k === 0 && o.g ? o.g : o.r; if (!o.big && r === o.r && s < .2) r = o.w; face(r, L(q / m), L((q + 1) / m), pl + k * o.fh, o.fh, n, c); } if (o.flat) face(o.w, a, b, H, .55, n, c, [Math.min(1, l / 8), .2]); });
    if (o.flat) { const V = P.map(p => new T.Vector2(p[0], p[1])); for (const t of T.ShapeUtils.triangulateShape(sg > 0 ? V : V.slice().reverse(), [])) { const W = sg > 0 ? V : V.slice().reverse(), v = t.map(j => [W[j].x, H + .02, W[j].y]); Q('rf', [v[0], v[1], v[2], v[2]], [0, 1, 0], uvr('rf')); } } 
    return { H, e: E[best] };
  }
  // dach dwuspadowy na obróconym prostokącie [cx, cz, długość, szerokość, kąt]
  function gableR([cx, cz, L, W, a], y, k, rr, w, c, ov = .6) {
    if (W > L) { [L, W] = [W, L]; a += Math.PI / 2; } const ca = Math.cos(a), sa = Math.sin(a), P = (u, v, yy) => [cx + u * ca - v * sa, yy, cz + u * sa + v * ca], hl = L / 2 + ov, hw = W / 2, h = hw * k, e = ov * k, l = Math.hypot(hw, h), n = Math.max(1, Math.round(hl * 2 / 5));
    for (const s of [-1, 1]) { const N = [-s * sa * h / l, hw / l, s * ca * h / l]; for (let i = 0; i < n; i++) { const u0 = -hl + i * 2 * hl / n, u1 = u0 + 2 * hl / n; Q(rr, [P(u0, s * (hw + ov), y - e), P(u1, s * (hw + ov), y - e), P(u1, 0, y + h), P(u0, 0, y + h)], N); } Q('dk', [P(-hl, s * (hw + ov), y - e - .16), P(hl, s * (hw + ov), y - e - .16), P(hl, s * (hw + ov), y - e), P(-hl, s * (hw + ov), y - e)], [-s * sa, 0, s * ca]); Q('wd', [P(-hl, s * (hw + ov), y - e - .02), P(hl, s * (hw + ov), y - e - .02), P(hl, s * (hw - .1), y - .05), P(-hl, s * (hw - .1), y - .05)], [0, -1, 0]); }
    for (const s of [-1, 1]) { const u = s * L / 2; Q(w, [P(u, -hw, y - .02), P(u, hw, y - .02), P(u, 0, y + h), P(u, 0, y + h)], [s * ca, 0, s * sa], null, c); } return P(L * .22, W * .12, y + h);
  }

  for (const k of ['G', 'Z']) {
    const d = OKO[k], { ox, oz } = M[k]; K.at(ox, oz, 'oko', D); const seg = []; for (const r of d.r) for (let i = 0; i + 3 < r[2].length; i += 2) seg.push([r[2][i], r[2][i + 1], r[2][i + 2], r[2][i + 3], r[0]]);
    const dist = p => { let m = 60; for (const [a, b, c, e] of seg) { const dx = c - a, dz = e - b, l = dx * dx + dz * dz || 1, t = clamp(((p[0] - a) * dx + (p[1] - b) * dz) / l, 0, 1); m = Math.min(m, Math.hypot(p[0] - a - dx * t, p[1] - b - dz * t)); } return m; };
    /* ulice, chodniki, latarnie, pasy */
    const named = {}; for (const [w, name, c] of d.r) {
      const pts = []; for (let i = 0; i < c.length; i += 2) pts.push([c[i], c[i + 1]]); tile(pts[0][0] + ox, pts[0][1] + oz); way('szroad', pts, w, w > 6.5 ? '#6a696a' : '#737170', w > 6.5 ? .034 : w > 4 ? .028 : .02, 9); if (name) (named[name] ||= []).push(pts);
      if (w < 5) continue; if (k === 'G' || w <= 6) for (const s of [-1, 1]) for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * s * (w / 2 + 1.4), nz = (b[0] - a[0]) / l * s * (w / 2 + 1.4); way('szpave', [[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz]], 1.9, '#a09a90', .008); }
      let run = 9; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l; for (let t = 0; t < l; t += 7) if (w > 5 && l - t > 3) way('mark', [[a[0] + ux * t, a[1] + uz * t], [a[0] + ux * (t + 3), a[1] + uz * (t + 3)]], .14, '#d9d6cc', .052); for (; run < l; run += 36) { const X = a[0] + ux * run - uz * (w / 2 + .7), Z = a[1] + uz * run + ux * (w / 2 + .7); if (dist([X, Z]) > w / 2 + .3) lamps.push({ x: X + ox, z: Z + oz, h: Math.atan2(uz, -ux), y: 0 }); } run -= l; }
    }
    /* domy */
    const TT = TINT[k]; const top = []; d.b.forEach(([cls, lv, name, p, r, A], i) => {
      const P = []; for (let q = 0; q < p.length; q += 2) P.push([p[q], p[q + 1]]); const s = RN(), c = TT[RN() * TT.length | 0].map(v => v * (.9 + RN() * .1)); tile(r[0] + ox, r[1] + oz); let o;
      if (name === '!W') return; const full = A / (r[2] * r[3]);
      if (cls === 2 || A < 34) o = { fl: 1, fh: A > 200 ? 4.4 : 2.7, r: A > 120 ? 'sm' : 'wl', w: A > 120 ? 'sm' : 'wl', d: 'gr', bay: 3.4, flat: A > 60 || full < .8, big: 1 };
      else if (cls === 1) { const f = lv || (name === 'INTERNAT' ? 5 : name === 'MARKET' ? 1 : name === 'RADIO KIELCE' ? 3 : A > 2500 ? 2 : k === 'G' ? 1 : [3, 4, 2][i % 3]); o = { fl: f, fh: f < 2 ? 4.2 : 3.2, r: name === 'INTERNAT' ? 'b1' : f < 2 ? k === 'G' ? 'h1' : 'cg' : ['b2', 'b1', 'cg'][i % 3], w: 'wl', d: 'ed', g: k === 'Z' && f > 1 && s < .3 ? 'sh' : 0, bay: 3.7, flat: k === 'Z' || full < .7, big: 1, pl: .4 }; }
      else { const wood = k === 'G' && (s < .3 || /Willa/.test(name)), f = lv || (k === 'G' ? 1 + (A > 90 && s > .5 || wood) : 2 + (s > .6)); o = { fl: clamp(f, 1, 4), fh: 2.95, r: wood ? 'h3' : s < .5 ? 'h2' : s < .9 ? 'h1' : 'h4', w: wood ? 'wd' : s >= .9 ? 'br' : 'wl', d: 'dr', bay: 3, flat: k === 'Z' && A > 220 || full < .55, pl: .5 }; if (wood || s >= .9) c[0] = c[1] = c[2] = .97; }
      const q = house(P, o, c, dist); if (!o.flat) { const t = gableR(r, q.H, A > 300 ? .42 : .72, s < .5 ? 'r1' : 'r2', o.w, c); if (cls < 2) { box('flat', t[0] + ox, t[1] - 1.5, t[2] + oz, .6, 2, .6, '#8b6a58'); if (k === 'G' && smk < 8 && s < .35 && ++smk) CHIM.push([t[0] + ox, t[1] + .6, t[2] + oz, .8]); } } solidPoly(P, q.H + 1, ox, oz); top.push([P, name]);
      if (name && name[0] !== '!') { const [a, b, l, n] = q.e, w = Math.min(l * .9, name.length * .5 + 1.4, 13); board('l', name, (a[0] + b[0]) / 2 + n[0] * .12, (a[1] + b[1]) / 2 + n[1] * .12, Math.atan2(n[0], n[1]), { y: o.fl > 1 ? o.fh + .15 : o.fh - .45, w, wall: 1, k }); }
      // auto przy domu
      if (q.e && s > .55 && parking.length < 400) { const [a, b, , n] = q.e, X = (a[0] + b[0]) / 2 + n[0] * 4.4 - n[1] * 2.6, Z = (a[1] + b[1]) / 2 + n[1] * 4.4 + n[0] * 2.6; if (dist([X, Z]) > 5 && !insideSolid(X + ox, Z + oz)) parking.push({ x: X + ox, z: Z + oz, h: Math.atan2(n[0], n[1]) }); }
    }); M[k].top = top; M[k].road = d.r;
    for (const [x, z, w] of d.t) { if (NOT[k].some(q => Math.hypot(x - q[0], z - q[1]) < q[2]) || insideSolid(x + ox, z + oz)) continue; trees.push([x + ox, z + oz, w ? 1.1 + RN() * 1 : .8 + RN() * .5, w ? RN() < .8 ? 0 : 1 : RN() < .5 ? 0 : 1]); solid(x + ox, z + oz, .6, .6, 4); }
    /* tabliczki z nazwami ulic: na początku każdej nazwanej ulicy */
    for (const n in named) { const L = named[n].sort((a, b) => b.length - a.length); let last = null, c = 0; for (const pts of L) { const a = pts[0], b = pts[1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, t = Math.min(9, l / 2), p = [a[0] + ux * t + uz * 5.2, a[1] + uz * t - ux * 5.2]; if (c > 2 || last && Math.hypot(last[0] - p[0], last[1] - p[1]) < 110 || insideSolid(p[0] + ox, p[1] + oz) || dist(p) < 3.6) continue; last = p; c++; board('u', n, p[0], p[1], Math.atan2(uz, -ux), { y: 2.35, w: 2.3, two: 1, k }); } }
  }

  /* ---- miejsca szczególne, których plan nie oddaje samym obrysem ---- */
  const BX = (r, x, y, z, w, h, t, c, nx = 1, ny = 1) => { const x0 = x - w / 2, x1 = x + w / 2, z0 = z - t / 2, z1 = z + t / 2, f = (a, b, n, m) => { for (let i = 0; i < m; i++) for (let j = 0; j < ny; j++) face(r, [lerp(a[0], b[0], i / m), lerp(a[1], b[1], i / m)], [lerp(a[0], b[0], (i + 1) / m), lerp(a[1], b[1], (i + 1) / m)], y + j * h / ny, h / ny, n, c); }, mz = Math.max(1, Math.round(nx * t / w)); f([x0, z1], [x1, z1], [0, 1], nx); f([x1, z0], [x0, z0], [0, -1], nx); f([x1, z1], [x1, z0], [1, 0], mz); f([x0, z0], [x0, z1], [-1, 0], mz); Q('rf', [[x0, y + h, z1], [x1, y + h, z1], [x1, y + h, z0], [x0, y + h, z0]], [0, 1, 0], null); };
  const cone = (g, x, y, z, c, ry = 0) => geo('flat', g, x, y, z, c, ry);
  { // Garbatka
    const { ox, oz } = M.G; K.at(ox, oz, 'oko', D);
    // kościół: nawa, wieża z hełmem, krzyż
    tile(238 + ox, -183 + oz); BX('ch', 238, 0, -186, 17, 10, 26, [1, .97, .9], 3, 1); gableR([238, -186, 26, 17, Math.PI / 2], 10, .85, 'r2', 'wl', [1, .97, .9]); BX('wl', 238, 0, -170, 7, 19, 7, [1, .97, .9]); BX('ch', 238, 11, -170, 7.2, 6.5, 7.2, [1, .97, .9]); cone(new T.ConeGeometry(5.3, 9, 4).rotateY(Math.PI / 4), 238 + ox, 23.5, -170 + oz, '#4c6a60'); box('flat', 238 + ox, 28, -170 + oz, .16, 2.4, .16, '#d8b45a'); box('flat', 238 + ox, 29.3, -170 + oz, 1.2, .16, .16, '#d8b45a'); face('dr', [236, -166.4], [240, -166.4], 0, 4.6, [0, 1]); solid(238 + ox, -186 + oz, 17, 26, 12); solid(238 + ox, -170 + oz, 7, 7, 20); board('l', 'KOŚCIÓŁ NAWIEDZENIA NMP', 229.5, -160, 0, { y: 1.5, w: 3.6, k: 'G' }); M.G.top.push([[[229.5, -199], [246.5, -199], [246.5, -173], [229.5, -173]], '!K']);
    // wieża przeciwpożarowa w lesie
    { const x = -185, z = 7; tile(x + ox, z + oz); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { K.bar([x + a * 2.6, 0, z + b * 2.6], [x + a * 1.1, 26, z + b * 1.1], .26); } for (let i = 0; i < 6; i++) { const q = i * 4.4, s = lerp(2.6, 1.1, q / 26), t = lerp(2.6, 1.1, (q + 4.4) / 26); for (const [a, b, c, e] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) { K.bar([x + a * s, q, z + b * s], [x + c * t, q + 4.4, z + e * t], .12); K.bar([x + a * t, q + 4.4, z + b * t], [x + c * t, q + 4.4, z + e * t], .14); } } BX('h3', x, 26, z, 4, 2.8, 4, [1, 1, 1]); cone(new T.ConeGeometry(3.6, 1.7, 4).rotateY(Math.PI / 4), x + ox, 29.6, z + oz, '#4b4f54'); solid(x + ox, z + oz, 5, 5, 26); board('l', 'Dostrzegalnia przeciwpożarowa', x + 4.4, z + 4, 1.571, { y: 1.3, w: 3, k: 'G' }); }
    // remiza: podpis na budynku z planu
    { let b = null, bd = 30; for (const q of OKO.G.b) { const e = Math.hypot(q[4][0] - 235, q[4][1] + 88); if (e < bd) { bd = e; b = q; } } if (b) board('l', 'OCHOTNICZA STRAŻ POŻARNA', b[4][0], b[4][1] + 9.5, 0, { y: 1.6, w: 4.4, k: 'G' }); }
    // tory dalej na północ
    for (let z = -88; z > -1212; z -= 1.8) { if (z % 1 === 0 || 1) { tile(136 + ox, z + oz); box('flat', 136 + ox, .02, z + oz, 2.6, .12, .26, '#4a3b30'); } } for (const s of [-.72, .72]) for (let i = 0; i < 14; i++) { tile(136 + ox, -127 - i * 78 + oz); box('metal', 136 + s + ox, .12, -127 - i * 78 + oz, .08, .16, 78.4, '#7d7f82'); }
    // stacja Bąkowiec: budynek i perony przy torach
    tile(116 + ox, -1022 + oz); BX('h4', 116, 0, -1022, 9, 5.4, 18, [1, 1, 1], 2, 1); gableR([116, -1022, 18, 9, E2], 5.4, .7, 'r1', 'br', [1, 1, 1]); face('dr', [120.52, -1020.6], [120.52, -1023.6], 0, 3, [1, 0]); solid(116 + ox, -1022 + oz, 9, 18, 7); for (const x of [130, 142]) K.fl('szpave', x, .03, -1010, 4.6, 90, '#a7a39a'); for (const z of [-1046, -1010, -976]) { board('l', 'BĄKOWIEC', 128.4, z, E2, { y: 2.2, w: 2.6, k: 'G', two: 1 }); if (z !== -1010) { bench(129 + ox, z + 8 + oz); lamps.push({ x: 128.2 + ox, z: z - 9 + oz, h: E2, y: 0 }); } } board('l', 'STACJA BĄKOWIEC', 120.7, -1016, E2, { y: 3.6, w: 4.2, wall: 1, k: 'G' }); M.G.top.push([[[111.5, -1031], [120.5, -1031], [120.5, -1013], [111.5, -1013]], 'STACJA']);
    // przejazd kolejowy w ciągu Partyzantów
    tile(136 + ox, -219 + oz); way('szroad', [[113.9, -219.2], [159, -217]], 6, '#737170', .17, 9); for (const [x, s] of [[130.5, 1], [141.5, -1]]) { const z = -218 + s * 4.6; for (let i = 0; i < 6; i++) box('flat', x + ox, 1 + 0, z - s * (i * 1.4 + .7) + oz, .1, .12, 1.4, i & 1 ? '#f0ede6' : '#c4202e'); box('flat', x + ox, 0, z + oz, .3, 1.3, .3, '#e8e4da'); const c = new T.BoxGeometry(1.5, .2, .05); for (const a of [.7, -.7]) geo('flat', c.clone().rotateZ(a), x + ox, 2.7, z + s * .9 + oz, '#f0ede6', 1.571); box('flat', x + ox, 0, z + s * .9 + oz, .1, 2.8, .1, '#8d9196'); }
    // plac zabaw obok skweru
    { const x = 92, z = -262; tile(x + ox, z + oz); K.fl('szpave', x, .015, z, 24, 18, '#b7a98c'); for (const s of [-1, 1]) { K.bar([x - 7 + s * 2, 0, z - 1.4], [x - 7 + s * 2, 2.7, z], .14); K.bar([x - 7 + s * 2, 0, z + 1.4], [x - 7 + s * 2, 2.7, z], .14); } K.bar([x - 9.2, 2.7, z], [x - 4.8, 2.7, z], .14); for (const s of [-1, 1]) { box('flat', x - 7 + s * .9 + ox, .5, z + oz, .5, .06, .24, '#c4202e'); for (const q of [-.22, .22]) box('flat', x - 7 + s * .9 + q + ox, .55, z + oz, .02, 2.1, .02, '#777'); } BX('wd', x + 4, 0, z - 3, 2.2, 1.7, 2.2, [1, 1, 1]); cone(new T.ConeGeometry(2, 1.4, 4).rotateY(Math.PI / 4), x + 4 + ox, 3.6, z - 3 + oz, '#d8a02c'); for (const s of [-1, 1]) for (const t of [-1, 1]) K.bar([x + 4 + s, 1.6, z - 3 + t], [x + 4 + s, 3, z - 3 + t], .1); K.bar([x + 4, 1.7, z - 1.8], [x + 4, .15, z + 2], .8, .08); solid(x + 4 + ox, z - 3 + oz, 2.4, 2.4, 2); solid(x - 9 + ox, z + oz, .5, 2.8, 2); solid(x - 5 + ox, z + oz, .5, 2.8, 2); for (const q of [-8, 8]) bench(x + q + ox, z + 7.5 + oz); board('l', 'PLAC ZABAW', x, z + 9.4, 0, { y: 1.3, w: 2.2, k: 'G' }); }
  }
  { // Kielce
    const { ox, oz } = M.Z; K.at(ox, oz, 'oko', D);
    // Galeria Korona: południowy róg
    tile(178 + ox, -28 + oz); BX('cg', 178, 0, -28, 44, 13, 32, [1, 1, 1], 11, 4); BX('wl', 178, 13, -28, 45, 1.4, 33, [.75, .2, .2], 6, 1); BX('ed', 178, 0, -11.4, 12, 4.4, 1.4, [1, 1, 1], 3, 1); solid(178 + ox, -28 + oz, 44, 32, 14); solid(178 + ox, -11.4 + oz, 12, 1.4, 5); board('l', 'GALERIA KORONA', 178, -11.8, 0, { y: 8, w: 15, wall: 1, k: 'Z' }); M.Z.top.push([[[156, -44], [200, -44], [200, -12], [156, -12]], 'GALERIA KORONA']);
    // rektorat i biblioteka politechniki: okrągły gmach
    { const x = 105, z = 364, n = 28, r = 25; tile(x + ox, z + oz); const P = (i, q = r) => [x + Math.cos(i / n * 6.2832) * q, z + Math.sin(i / n * 6.2832) * q]; for (let i = 0; i < n; i++) { const a = (i + .5) / n * 6.2832, N = [Math.cos(a), Math.sin(a)]; for (let f = 0; f < 4; f++) face(f ? 'b2' : 'cg', P(i), P(i + 1), f * 3.6, 3.6, N, [.96, .94, .9]); face('wl', P(i, r + .3), P(i + 1, r + .3), 14.4, 1.2, N, [.6, .3, .25], [1, .3]); const a0 = P(i, r + .3), a1 = P(i + 1, r + .3); Q('rf', [[a0[0], 15.4, a0[1]], [a1[0], 15.4, a1[1]], [x, 16.4, z], [x, 16.4, z]], [0, 1, 0]); } solidPoly(Array.from({ length: 16 }, (_, i) => [x + Math.cos(i * .3927) * r, z + Math.sin(i * .3927) * r]), 15, ox, oz); BX('ed', x, 0, z - r - 1, 9, 4, 5, [1, 1, 1], 2, 1); solid(x + ox, z - r - 1 + oz, 9, 5, 4); board('l', 'POLITECHNIKA ŚWIĘTOKRZYSKA', x, z - r - 3.7, Math.PI, { y: 4.1, w: 11, k: 'Z', bare: 1 }); M.Z.top.push([Array.from({ length: 20 }, (_, i) => P(i * 1.4)), 'POLITECHNIKA']); }
    board('l', 'IV LICEUM OGÓLNOKSZTAŁCĄCE', 46, 172, -1.571, { y: 1.5, w: 4.6, k: 'Z' }); board('l', 'ZESPÓŁ SZKÓŁ PLASTYCZNYCH', 64, 106, -1.571, { y: 1.5, w: 4.4, k: 'Z' });
  }

  /* ---- tablice miejscowości i drogowskazy ---- */
  // m: początek miejscowości, k: koniec; h: kierunek, w który patrzy przód
  const E = Math.PI / 2, tab = (k, x, z, h, end, next) => { board(end ? 'k' : 'm', k === 'G' ? 'Garbatka-Letnisko' : 'Kielce', x, z, h, { y: 1.9, w: 3.2, k, big: 1 }); if (next) { const f = [Math.sin(h), Math.cos(h)]; board('m', next, x - f[0] * 13, z - f[1] * 13, h, { y: 1.9, w: 3.2, k, big: 1 }); } };
  // Garbatka: wyjazdy na skraju planu i wjazdy od miasta
  tab('G', -296, -96, E, 1); tab('G', -296, 73 - 9, E, 1); tab('G', -296, -276, E, 1); tab('G', 108, -380, 0, 1); tab('G', 167, -380, 0, 1);
  for (const [n, x0, z0, x1, z1] of OKO.G.v) { const W = Math.abs(x1 - x0) > 99, B = (e, x, z, h) => board(e ? 'k' : 'm', n, x, z, h, { y: 1.9, w: 3.2, k: 'G', big: 1 }); if (W) { B(0, x1 - 3, z1 - 7, E); B(1, x0 + 14, z0 - 7, E); B(1, x1 - 5, z1 + 7, -E); } else { B(0, x1 + 7, z1 - 3, 0); B(1, x0 + 7, z0 + 6, 0); B(0, x0 - 7, z0 + 4, Math.PI); B(1, x1 - 7, z1 - 6, Math.PI); } } tab('G', -229, -380, 0, 1, 'Sieciechów');
  tab('G', -198.5, 60, 0, 0); tab('G', 166.5, 62, 0, 0); tab('G', -3.6, 70, 0, 0);
  tab('Z', -116, -40, Math.PI, 0); tab('Z', 131.5, -42, Math.PI, 0); tab('Z', -272, 268, E, 1, 'Domaszowice'); tab('Z', 252, 302, -E, 1, 'Kostomłoty Drugie'); tab('Z', 153, 380, Math.PI, 1, 'Wiśniówka');
  // drogowskazy: [miejscowość, km w linii prostej, strona strzałki]
  const post = (k, x, z, h, L) => { L.forEach(([t, km, s], i) => board(s > 0 ? 'e' : 'w', t, x, z, h, { km, y: 1.75 + (L.length - 1 - i) * .62, w: 3, k, big: 1, np: i, ht: .59 })); };
  post('G', 3, 66.5, 0, [['Kozienice', 11, -1], ['Ponikwa', 3, -1], ['Bąkowiec', 4, 1], ['Puławy', 25, 1]]);
  post('G', 105.5, -210, 0, [['Molendy', 2, -1], ['Kozienice', 11, -1], ['Garbatka-Dziewiątka', 4, 1], ['Garbatka-Zbyczyn', 3, 1]]);
  post('G', -208, -92, E, [['Ponikwa', 3, -1], ['Pionki', 13, -1], ['Kozienice', 11, 1]]);
  post('G', 166.5, -205, -E, [['Bąkowiec', 4, -1], ['Garbatka-Dziewiątka', 4, -1], ['Policzna', 5, 1], ['Zwoleń', 16, 1]]);
  post('Z', 18, -41.8, Math.PI, [['Chęciny', 15, -1], ['Morawica', 14, 1], ['Cedzyna', 6, 1], ['Daleszyce', 14, 1]]);
  post('Z', 131.5, 262, Math.PI, [['Masłów Pierwszy', 7, 1], ['Cedzyna', 6, 1], ['Piekoszów', 12, -1], ['Kostomłoty Drugie', 7, -1]]);
  post('Z', -117.5, 262, Math.PI, [['Domaszowice', 3, 1], ['Bodzentyn', 24, 1], ['Wiśniówka', 7, -1], ['Skarżysko-Kamienna', 31, -1]]);
  post('G', -441, -160, E, [['Ponikwa', 3, -1], ['Kozienice', 11, 1]]); post('G', 100, -452, 0, [['Garbatka-Dziewiątka', 4, -1], ['Bąkowiec', 4, -1], ['Puławy', 25, -1]]);
  board('l', 'KOZIENICKI PARK KRAJOBRAZOWY', -229, -262, 0, { y: 1.3, w: 3.6, k: 'G' });
  // zabytkowy drogowskaz przy stacji: ramiona wskazują prawdziwe kierunki
  { const { ox, oz } = M.G, x = 100, z = 60, rot = -48 * Math.PI / 180; [['Kozienice', 330], ['Pionki', 258], ['Radom', 252], ['Zwoleń', 191], ['Puławy', 110]].forEach(([t, az], i) => { const a = az * Math.PI / 180, X = Math.sin(a), Y = -Math.cos(a), dx = X * Math.cos(rot) - Y * Math.sin(rot), dz = X * Math.sin(rot) + Y * Math.cos(rot); board('p', t, x + dx * 1.05, z + dz * 1.05, Math.atan2(-dz, dx), { y: 2 + i * .42, w: 1.9, ht: .37, k: 'G', two: 1, np: 1, z2: 1 }); }); tile(x + ox, z + oz); box('flat', x + ox, 0, z + oz, .22, 4.4, .22, '#6b4a2c'); cone(new T.ConeGeometry(.3, .4, 4), x + ox, 4.6, z + oz, '#4a3220'); solid(x + ox, z + oz, .5, .5, 4); }

  /* ---- malowanie i ustawianie tablic ---- */
  const HT = Math.ceil(TX.length / 4) * 102, H2 = HT <= 1024 ? 1024 : 2048; MAT.okt = new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, map: canvasTex(2048, H2, g => {
    g.fillStyle = '#777'; g.fillRect(0, 0, 2048, H2); const fit = (t, X, Y, W, f, c, wt = 700, al = 'center') => { g.fillStyle = c; g.textAlign = al; g.textBaseline = 'middle'; do { g.font = `${wt} ${f}px Archivo,"Arial Narrow",sans-serif`; f *= .95; } while (g.measureText(t).width > W); g.fillText(t, X, Y); };
    for (const [k, kind, t, km] of TX) { const [x, y, w, h] = reg[k], gr = '#0b6b45', rim = c => { g.strokeStyle = c; g.lineWidth = 5; g.beginPath(); g.roundRect(x + 7, y + 7, w - 14, h - 14, 12); g.stroke(); };
      if (kind === 'm' || kind === 'k') { g.fillStyle = gr; g.fillRect(x, y, w, h); rim('#fff'); fit(t, x + w / 2, y + h / 2 + 3, w - 50, 60, '#fff'); if (kind === 'k') { g.strokeStyle = '#d3202f'; g.lineWidth = 9; g.beginPath(); g.moveTo(x + 14, y + h - 12); g.lineTo(x + w - 14, y + 12); g.stroke(); } }
      else if (kind === 'e' || kind === 'w') { const s = kind === 'e'; g.fillStyle = gr; g.fillRect(x, y, w, h); rim('#fff'); const ax = s ? x + w - 46 : x + 46, d = s ? 1 : -1; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(ax + d * 26, y + h / 2); g.lineTo(ax - d * 4, y + 22); g.lineTo(ax - d * 4, y + 40); g.lineTo(ax - d * 26, y + 40); g.lineTo(ax - d * 26, y + h - 40); g.lineTo(ax - d * 4, y + h - 40); g.lineTo(ax - d * 4, y + h - 22); g.fill(); const L = s ? x + 24 : x + 88; fit(t, L, y + h / 2 + 3, w - 200, 52, '#fff', 700, 'left'); fit(String(km), s ? x + w - 88 : x + w - 24, y + h / 2 + 3, 80, 52, '#fff', 700, 'right'); }
      else if (kind === 'u') { g.fillStyle = '#123f8c'; g.fillRect(x, y, w, h); rim('#fff'); fit('ul. ' + t, x + w / 2, y + h / 2 + 3, w - 40, 54, '#fff'); }
      else if (kind === 'p') { planks(g, x, y, w, h, 3, '#8a5e34'); fit(t, x + w / 2, y + h / 2 + 3, w - 60, 62, '#f3ead6', 700); }
      else { g.fillStyle = '#f1ede3'; g.fillRect(x, y, w, h); g.fillStyle = '#7d2f3c'; g.fillRect(x, y + h - 9, w, 9); fit(t, x + w / 2, y + h / 2, w - 30, 58, '#1c2430', 800); } }
  }, false) }); MAT.okt.map.anisotropy = 8; MAT.okt.emissive = new T.Color('#ffffff'); MAT.okt.emissiveMap = MAT.okt.map; MAT.okt.emissiveIntensity = .13;
  for (const [key, x, z, h, o] of jobs) {
    const { ox, oz } = M[o.k], [rx, ry, rw, rh] = reg[key], wd = o.w, ht = o.ht || wd * .196, f = [Math.sin(h), Math.cos(h)], r = [f[1], -f[0]], X = x + ox, Z = z + oz; tile(X, Z); const b = bucket('okt', 0, 0), u0 = (rx + 1) / 2048, u1 = (rx + rw - 1) / 2048, v1 = 1 - (ry + 1) / H2, v0 = 1 - (ry + rh - 1) / H2, fc = (s, off) => { const p = (t, y) => [X + r[0] * t * s * wd / 2 + f[0] * off, y, Z + r[1] * t * s * wd / 2 + f[1] * off]; quad(b, [p(-1, o.y), p(1, o.y), p(1, o.y + ht), p(-1, o.y + ht)], [f[0] * s, 0, f[1] * s], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], [1, 1, 1]); };
    fc(1, .045); if (o.two) fc(-1, -.045); else if (!o.wall) { const p = (t, y) => [X + r[0] * t * wd / 2 - f[0] * .02, y, Z + r[1] * t * wd / 2 - f[1] * .02]; quad(bucket('flat', X, Z), [p(1, o.y), p(-1, o.y), p(-1, o.y + ht), p(1, o.y + ht)], [-f[0], 0, -f[1]], [[0, 0], [0, 0], [0, 0], [0, 0]], col('#8a8f94')); }
    if (!o.wall && !o.np && !o.bare) for (const t of o.w > 2.9 ? [-1, 1] : [0]) { const px = X + r[0] * t * wd * .38 - f[0] * .06, pz = Z + r[1] * t * wd * .38 - f[1] * .06; box('flat', px, 0, pz, .08, o.y + ht + (o.np === 0 ? 0 : .05), .08, '#8d9196'); solid(px, pz, .3, .3, 2.6); }
  }

  /* ---- przystanki: autobus wozi między miastem, Garbatką i Kielcami ---- */
  { const [g, z] = [M.G, M.Z]; ['molendy', 'ponikwa', 'dziewiatka', 'bakowiec'].forEach((n, i) => { const [, a, b, c, d] = OKO.G.v[i]; POI[n] = { x: (a + c) / 2 + g.ox, z: (b + d) / 2 + g.oz, r: 8 }; }); POI.kosciol = { x: 238 + g.ox, z: -160 + g.oz }; POI.plac = { x: 92 + g.ox, z: -254 + g.oz }; POI.korona = { x: 178 + z.ox, z: -7 + z.oz }; POI.poli = { x: 105 + z.ox, z: 331 + z.oz }; }
  LOTK = ''; const c = spot(4, 4, 0, -14, 23.6); SZK.bus = [{ n: 'Port Wilczy, centrum', x: c.x, z: c.z, h: Math.PI }, { n: 'Garbatka-Letnisko, szkoła', x: -22 + M.G.ox, z: 66.5 + M.G.oz, h: Math.PI }, { n: 'Kielce, elektryk', x: -8 + M.Z.ox, z: -42.5 + M.Z.oz, h: 0 }];
  // przystanki we wsiach: pierwsze wolne miejsce obok drogi
  [['molendy', 'Molendy'], ['ponikwa', 'Ponikwa'], ['dziewiatka', 'Garbatka-Dziewiątka'], ['bakowiec', 'Bąkowiec']].forEach(([k, n], i) => { const p = POI[k], W = i < 2; for (let q = 0; q < 60; q++) { const s = (q & 1 ? 1 : -1) * (q >> 1) * 4, x = p.x + (W ? s : 8.5), z = p.z + (W ? 5.6 : s); let ok = 1; for (let a = -4; a < 5; a++) for (let b = -2; b < 5; b++) if (insideSolid(x + a, z + b)) ok = 0; if (ok) { SZK.bus.push({ n, x, z, h: Math.PI }); break; } } });
  SZK.bus.forEach((b, i) => { const y = groundY(b.x, b.z), s = Math.cos(b.h); LOTK = '|O' + Math.floor(b.x / 170) + '|' + Math.floor(b.z / 170); const z = b.z - s * 1.9; if (i) { box('flat', b.x, y, z, 4, 2.4, .08, '#6f8790'); box('flat', b.x, y + 2.4, z + s * .7, 4.4, .12, 1.8, '#2f3a40'); for (const q of [-2, 2]) box('flat', b.x + q, y, z + s * .7, .1, 2.4, .1, '#2f3a40'); box('flat', b.x, y + .45, z + s * .45, 3, .08, .42, '#9a6a3c'); solid(b.x, z, 4.2, .4, 2.4); } box('flat', b.x + 2.9, y, b.z, .08, 2.7, .08, '#8d9196'); box('flat', b.x + 2.9, y + 2.2, b.z, .55, .55, .06, '#1d56a8'); }); LOTK = '';
}

/* ---- mapa okolic: ulice, domy i nazwy ---- */
SZK.map2 = (g, nap) => {
  for (const k of ['G', 'Z']) {
    const { ox, oz, top, road } = SZK.O[k]; if (!nap) { g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#ffffff'; for (const [w, , c] of road) { g.lineWidth = w; g.beginPath(); for (let i = 0; i < c.length; i += 2) g[i ? 'lineTo' : 'moveTo'](c[i] + ox, c[i + 1] + oz); g.stroke(); }
    g.fillStyle = '#a9b4c1'; for (const [P] of top) { g.beginPath(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0] + ox, p[1] + oz)); g.fill(); } g.fillStyle = '#b9d6b0'; for (const t of OKO[k].t) if (t[2]) { g.beginPath(); g.arc(t[0] + ox, t[1] + oz, 3.6, 0, 7); g.fill(); }
    if (k === 'G') { g.fillStyle = '#8b9095'; g.fillRect(134.5 + ox, -1212 + oz, 3, 1128); } continue; }
    const L = (t, x, z, f, a = 0, c = '#4a5563') => { g.save(); g.translate(x + ox, z + oz); g.rotate(a); g.font = `700 ${f}px Archivo,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = f * .28; g.strokeStyle = '#ffffffd9'; g.strokeText(t, 0, 0); g.fillStyle = c; g.fillText(t, 0, 0); g.restore(); }, V = -Math.PI / 2;
    if (k === 'G') { L('GARBATKA-LETNISKO', -60, -330, 24, 0, '#1f6b4a'); L('Partyzantów', -70, -244, 9, .24); L('Kolejowa', 113, -290, 9, V); L('Krasickiego', -209, -30, 9, V); L('Grabowa', -268, -103, 9); L('Lewandowicz', 158, -120, 9, V); L('Dębowa', -231, -340, 9, V); [[-670, -190], [-670, 105], [-120, -640], [-150, -1010]].forEach(([x, z], i) => L(OKO.G.v[i][0].toUpperCase(), x, z, 24, 0, '#1f6b4a')); L('stacja', 116, -1040, 10); L('Słowackiego', -262, 67, 9); }
    else { L('KIELCE', 20, 330, 26, 0, '#1f6b4a'); L('Kościuszki', -130, 170, 9, V); L('Radiowa', 147, 180, 9, V); L('al. Tysiąclecia', -40, 283, 9); L('Politechnika', 105, 364, 9); L('Internaty', -68, 215, 9); L('Korona', 178, -28, 9); }
  }
};
