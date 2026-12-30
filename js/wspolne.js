/* Wspólne akcje dla ekipy: kulig, paczki, pościg. Do tego zapisy gry i lista zmian.
   Każdy wysyła tylko swój wkład, a organizator prowadzi czas i złodzieja. */
'use strict';
const WSP = {
  on: null, inv: null, L: {
    kulig: { n: 'Kulig', s: 'ciągnij sanie i zbieraj prezenty', t: 130, w: 'prezentów', pr: 60, bon: 700 },
    paczki: { n: 'Wielka dostawa', s: 'rozwieź paczki przed czasem', t: 240, w: 'paczek', pr: 110, bon: 900 },
    zlodziej: { n: 'Pościg za busem', s: 'uderzaj w busa, aż stanie', t: 150, w: '', pr: 0, bon: 1400 },
    balwan: { n: 'Wielki bałwan', s: 'toczcie kule i podnieście je razem', t: 180, w: 'kul', pr: 100, bon: 900 }
  },
  road(x, z) { return naDrodze(GP(x, z)); },
  bits: m => { let n = 0; for (; m; m &= m - 1) n++; return n; },
  mates() { const o = this.on; return o ? [...NET.peers.entries()].filter(([, r]) => r.wp?.id === o.id) : []; },
  // miejsce startu na Partyzantów; q: który w kolejce
  auto(q, typ, kol) {
    const s = START.P?.G ? this.road(-70, -243) : naDrodze(G.player); let at = null; for (let i = q; i < q + 14 && !at; i++) { const x = s.x - Math.sin(s.h) * i * 7.5, z = s.z - Math.cos(s.h) * i * 7.5; if (!insideSolid(x, z, 1) && !G.cars.some(c => (c.net || c.driver === G.player) && Math.hypot(c.x - x, c.z - z) < 6)) at = { x, z }; } at ||= s;
    for (const c of [...G.cars]) if (!c.net && !c.mine && c !== G.player.car && Math.hypot(c.x - at.x, c.z - at.z) < 7) c.remove(); const c = new Car(typ, kol, at.x, at.z, s.h); c.mission = true; c.y = groundY(c.x, c.z); return c;
  },
  prep() { closePanel(); if (G.room) PLACE.leave(true); G.leaveCar(true); AUTO.stop(); G.way = null; G.noLaw = true; setStars(0); G.fresh = 3; },
  start(k) {
    if (this.inv?.k === k && !busy()) return this.join(); if (busy()) return HUD.toast('Najpierw skończ to, co robisz'); this.prep(); const d = this.L[k], id = Math.random().toString(36).slice(2, 10), o = this.on = { k, id, host: null, t: d.t, cd: 3.4, P: [], m: 0, all: 0, d: 0, hp: 100, hp0: 100, got: 0, e: 0, ln: 0 }; this.rev = null;
    if (k === 'balwan') { G.cdd = undefined; BALWAN.start(o); HUD.big('WIELKI BAŁWAN', 'Tocz kule po śniegu, aż urosną'); SND.ding(); return; } const c = o.car = this.auto(0, k === 'kulig' ? 'suv' : k === 'paczki' ? 'van' : 'sport', k === 'kulig' ? '#1f6b4a' : k === 'paczki' ? '#d8a21f' : '#2f6bff'); G.enter(c, true); G.yaw = c.h; G.cdd = undefined;
    if (k === 'kulig') this.trasa(o); if (k === 'paczki') this.domy(o); if (k === 'zlodziej') { o.hp0 = o.hp = 90 + 70 * NET.peers.size; const f = this.road(-40, -236), v = o.v = new Car('van', '#c4202e', c.x + Math.sin(c.h) * 34, c.z + Math.cos(c.h) * 34, c.h); Object.assign(v, { mission: true, god: true, wsp: 1 }); }
    if (k === 'kulig' && !NET.peers.size) this.bot(o); HUD.big(d.n.toUpperCase(), NET.peers.size ? 'Koledzy dostali przycisk „Dołącz”' : k === 'zlodziej' ? 'Uderzaj w czerwonego busa' : k === 'kulig' ? 'Prowadź tak, żeby sanie łapały prezenty' : 'Zatrzymaj się przy domu ze światłem'); SND.ding();
  },
  trasa(o) {
    const c = o.car, st = [[-200, -270], [-209, -30], [-262, 60], [-268, -103], [-150, -250], [100, -230]].map(([x, z]) => this.road(x, z)); let a = c, run = -14, n = 0; for (const b of st) { const L = NAV.path(a, b, 1.7) || []; for (let i = 1; i < L.length && n < 24; i++) { const p = L[i - 1], q = L[i], l = dist2(p, q) || 1; for (run += l; run > 0 && n < 24; run -= 30) { const t = 1 - run / l; if (t < 0) break; const s = [0, 2.3, -2.3, 2.7, -2.7][n * 7 % 5], x = lerp(p.x, q.x, t) + (q.z - p.z) / l * s, z = lerp(p.z, q.z, t) - (q.x - p.x) / l * s; if (!insideSolid(x, z, .8)) { o.P.push([Math.round(x * 10) / 10, Math.round(z * 10) / 10]); n++; } } } a = b; }
  },
  domy(o) {
    const s = G.player, L = OKO.G.b.filter(b => b[0] === 0 && !b[2] && b[5] > 60 && b[4][0] > -420 && b[4][1] > -480).map(b => { const p = GP(b[4][0], b[4][1]), r = naDrodze(p), l = dist2(p, r) || 1, k = Math.min(1, 3.4 / l); return { x: lerp(r.x, p.x, k), z: lerp(r.z, p.z, k), l }; }).filter(p => p.l < 70 && dist2(p, s) > 40 && dist2(p, s) < 420 && !insideSolid(p.x, p.z, .8));
    while (o.P.length < 8 && L.length) { const i = Math.random() * L.length | 0, p = L.splice(i, 1)[0]; if (o.P.every(q => Math.hypot(q[0] - p.x, q[1] - p.z) > 34)) o.P.push([Math.round(p.x * 10) / 10, Math.round(p.z * 10) / 10]); }
  },
  bot(o) { const b = BOTS.l[0]; if (!b) return; if (b.inCar || b.riding) b.out(); b.auto?.remove(); b.auto = null; b.game = 'kulig'; o.b = b; },
  join() {
    const v = this.inv; this.inv = null; const r = v && NET.peers.get(v.key), w = r?.wp; if (!w?.host) return HUD.toast('Ta zabawa już się skończyła'); if (busy()) return HUD.toast('Najpierw skończ to, co robisz'); this.prep(); const o = this.on = { k: w.k, id: w.id, host: v.key, t: w.t, cd: w.cd, P: w.P, m: 0, all: w.m, d: this.od?.[0] === w.id ? this.od[1] : 0, hp: w.hp, hp0: w.hp0, got: 0, e: 0, ln: 0, lost: 0 };
    if (w.k === 'balwan') { o.P = w.P.map(p => [...p]); BALWAN.siadaj(1); HUD.big('WIELKI BAŁWAN', `lepisz z: ${r.nick}`); return SND.ding(); } const taken = [...NET.peers.values()].some(q => q.ride === v.key); if (w.k !== 'zlodziej' && !taken && r.car) { Object.assign(G.player, { x: r.x, z: r.z }); G.player.ride = v.key; G.player.sit = true; o.jazda = 1; } else { const c = o.car = this.auto(2 + (NET.peers.size > 1 ? Math.random() * 3 | 0 : 0), w.k === 'paczki' ? 'van' : 'sport', '#e8722e'); G.enter(c, true); G.yaw = c.h; } G.cdd = undefined; o.jazda ? HUD.big(w.k === 'kulig' ? 'PRZECHYLAJ SIĘ' : 'RZUCAJ PACZKI', w.k === 'kulig' ? 'gałka w lewo i w prawo, łap prezenty saniami' : 'przycisk pojawi się przy domu') : HUD.big(this.L[w.k].n.toUpperCase(), `grasz z: ${r.nick}`); SND.ding();
  },
  // dane kolegi: wszystko z limitami
  hear(key, r, s) {
    const N = NET.num; if (!s || typeof s !== 'object' || typeof s.k !== 'string' || !Object.hasOwn(this.L, s.k)) { r.wp = null; return; } const host = s.h === 1, T = Array.isArray(s.tg) ? s.tg : [];
    r.wp = { k: s.k, id: NET.str(s.id, 12), host, t: N(s.t, 0, 400), m: N(s.m, 0, 0xffffff) | 0, d: N(s.d, 0, 2000), hp: N(s.hp, 0, 2000), hp0: N(s.hp0, 1, 2000, 100), e: N(s.e, 0, 2) | 0, cd: N(s.cd, 0, 4), ln: N(s.ln, -1, 1), P: host && Array.isArray(s.P) ? s.P.slice(0, 24).filter(Array.isArray).map(p => [N(p[0], -900, 400), N(p[1], -1560, 600), N(p[2], .1, 1, .2)]) : [], tg: [N(T[0], -900, 400), N(T[1], -1560, 600), N(T[2], -1e4, 1e4), N(T[3], -40, 40)] };
    if (host && this.on && !this.on.host && this.on.cd > 0 && r.wp.cd > 0 && !r.wp.e && key < NET.me()) { const c = this.on.car; this.stop('', 1); G.leaveCar(true); c?.remove(); this.inv = { key, id: r.wp.id, who: r.nick, k: s.k, t: G.time }; HUD.toast(`Gracie razem: ${r.nick}`); return this.join(); }
    if (host && !this.on && !r.wp.e && r.wp.t > 12 && r.wp.id !== this.old) { if (this.inv?.id !== r.wp.id) { HUD.toast(`${r.nick} zaprasza: ${this.L[s.k].n}`); SND.ding(); } this.inv = { key, id: r.wp.id, who: r.nick, k: s.k, t: G.time }; }
  },
  state() {
    const o = this.on; if (!o) return null; const q = v => Math.round(v * 100) / 100; if (o.host) return { k: o.k, id: o.id, m: o.m, d: q(o.d), ln: q(o.ln) };
    return { h: 1, d: q(o.d), cd: q(Math.max(0, o.cd)), k: o.k, id: o.id, t: q(o.t), m: o.all, P: o.k === 'balwan' ? o.P.map(p => p.map(q)) : o.P, hp: q(o.hp), hp0: o.hp0, e: o.e, ln: q(o.ln), tg: o.v ? [q(o.v.x), q(o.v.z), q(o.v.h % 6.2832), q(o.v.speed)] : null };
  },
  ram(c, f) { const o = this.on; if (!o || !c.wsp || o.e || (o.rt || 0) > G.time) return; o.rt = G.time + .35; const kl = this.mates().some(([, r]) => G.time - (r.hitT ?? -9) < 2.5), q = clamp(f * 2.1, 3, 24) * (kl ? 2 : 1); o.d += q; HUD.toast(kl ? 'W kleszcze! Podwójny cios' : q > 14 ? 'Mocne uderzenie!' : 'Trafiony!'); },
  stop(t, again) {
    const o = this.on; if (!o) return; this.on = null; this.old = again ? null : o.id; if (o.e && !o.host) this.rev = { k: o.k, t: G.time + 14 }; this.od = [o.id, o.d]; this.inv = null; G.noLaw = false; G.target = null; HUD.obj(null); for (const m of o.M || []) if (o.M !== BALWAN.stary) scene.remove(m); if (o.b) { o.b.game = null; Object.assign(o.b.m, { sit: false, hidden: false }); o.b.m.x = G.player.x + 2; o.b.m.z = G.player.z + 1; } if (G.freeze && !panelOpen) G.freeze = false; if (o.v) { o.v.mission = false; o.v.remove(); } if (G.player.ride && G.player.ride === o.host && !o.e) G.unride(); if (o.car) { o.car.mission = false; this.odepnij(o.car); } $('wpas').hidden = true; if (t) HUD.toast(t);
  },
  koniec(win) {
    const o = this.on; if (o.e) return; o.e = win ? 1 : 2; o.te = 4; const d = this.L[o.k], n = this.bits(o.all), a = o.k === 'zlodziej' ? win ? d.bon : 150 : n * d.pr + (win ? d.bon : 0); if (a) G.pay(a); win ? SND.win() : SND.bad(); HUD.big(win ? 'BRAWO, EKIPA!' : 'KONIEC CZASU', `${o.k === 'zlodziej' ? win ? 'Bus zatrzymany' : 'Bus uciekł' : `${n} z ${o.P.length} ${d.w}`}, każdy dostaje ${a} zł`); if (win) KOM.salut(G.player.x, G.player.z); if (o.v) o.v.driver = null, o.v.in = { t: 0, s: 0, hb: 1 };
  },
  /* ---- sanie ---- */
  przypnij(c) {
    if (c.sanie) return c.sanie; const g = new T.Group(), M = WSP.mat ||= { d: new T.MeshStandardMaterial({ color: '#8a5a34', roughness: .8 }), m: new T.MeshStandardMaterial({ color: '#3a3f45', roughness: .45, metalness: .7 }), k: new T.MeshStandardMaterial({ color: '#a32a2a', roughness: .95 }) }, B = (m, w, h, l, x, y, z, rx = 0) => { const k = new T.Mesh(new T.BoxGeometry(w, h, l), m); k.position.set(x, y, z); k.rotation.x = rx; k.castShadow = true; g.add(k); };
    for (let i = -2; i < 3; i++) B(M.d, .13, .035, 1.5, i * .15, .36, 0); for (const s of [-.33, .33]) { B(M.m, .045, .05, 1.7, s, .05, -.05); B(M.m, .045, .05, .42, s, .17, .95, -.65); for (const z of [-.5, .45]) B(M.d, .05, .3, .05, s, .2, z); } for (const z of [-.5, .45]) B(M.d, .72, .05, .07, 0, .32, z); B(M.k, .62, .05, .95, 0, .4, -.1);
    const li = new T.Mesh(new T.CylinderGeometry(.018, .018, 1, 5), M.m); scene.add(g, li); const s = Math.sin(c.h), k = Math.cos(c.h); return c.sanie = { g, li, x: c.x - s * (c.c.L / 2 + 4), z: c.z - k * (c.c.L / 2 + 4), h: c.h, ln: 0, X: c.x, Z: c.z };
  },
  odepnij(c) { const q = c?.sanie; if (!q) return; for (const o of [q.g, q.li]) scene.remove(o); q.g.traverse(o => o.geometry?.dispose()); q.li.geometry.dispose(); c.sanie = null; },
  ciagnij(c, ln, dt) {
    const q = this.przypnij(c), s = Math.sin(c.h), k = Math.cos(c.h), hx = c.x - s * c.c.L * .48, hz = c.z - k * c.c.L * .48; let dx = hx - q.x, dz = hz - q.z, d = Math.hypot(dx, dz) || 1; if (d > 25) { q.x = hx - s * 3.6; q.z = hz - k * 3.6; dx = s * 3.6; dz = k * 3.6; d = 3.6; } if (d > 3.6) { q.x += dx / d * (d - 3.6); q.z += dz / d * (d - 3.6); } else if (d < 2.6) { q.x -= dx / d * (2.6 - d); q.z -= dz / d * (2.6 - d); }
    q.h += angDiff(Math.atan2(dx, dz), q.h) * (1 - Math.exp(-9 * dt)); q.ln = lerp(q.ln, ln, 1 - Math.exp(-3.2 * dt)); const X = q.x - Math.cos(q.h) * q.ln * 1.7, Z = q.z + Math.sin(q.h) * q.ln * 1.7; q.v = Math.hypot(X - q.X, Z - q.Z) / (dt || 1); q.X = X; q.Z = Z; q.Y = groundY(X, Z); q.g.position.set(X, q.Y, Z); q.g.rotation.set(0, q.h - q.ln * .22, q.ln * .16);
    const fx = X + Math.sin(q.h) * 1.05, fz = Z + Math.cos(q.h) * 1.05, a = new T.Vector3(fx, q.Y + .3, fz), b = new T.Vector3(hx, c.y + .5, hz), v = b.clone().sub(a); q.li.position.copy(a).addScaledVector(v, .5); q.li.scale.y = v.length(); q.li.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
    if (q.v > 4 && Math.random() < dt * 22) for (const e of [-.33, .33]) FX.smoke(X - Math.sin(q.h) + Math.cos(q.h) * e, q.Y + .1, Z - Math.cos(q.h) - Math.sin(q.h) * e, '#eef3f8', .35);
  },
  usiadz(m, c) { const q = c.sanie; m.x = q.X; m.z = q.Z; m.y = q.Y + .02; m.h = q.h - q.ln * .22; m.vx = c.vx; m.vz = c.vz; m.sit = true; m.hidden = false; },
  /* ---- znaczniki ---- */
  rzeczy(o) {
    if (o.k === 'balwan') return BALWAN.mesh(o);
    const G1 = this.geo ||= { b: new T.BoxGeometry(.62, .5, .62), w: new T.BoxGeometry(.64, .52, .12), w2: new T.BoxGeometry(.12, .52, .64), s: new T.CylinderGeometry(.16, .3, 8, 12, 1, true) }, C = ['#c22f35', '#2456a8', '#1f7a4a', '#c98a1c']; this.mt ||= { C: C.map(c => new T.MeshStandardMaterial({ color: c, roughness: .55 })), z: new T.MeshStandardMaterial({ color: '#f3e2b0', roughness: .4 }), k: new T.MeshStandardMaterial({ color: '#b98a58', roughness: .9 }), l: new T.MeshBasicMaterial({ color: '#ffd487', alphaMap: canvasTex(4, 64, (g, w, h) => { const q = g.createLinearGradient(0, h, 0, 0); q.addColorStop(0, '#fff'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, w, h); }, false), transparent: true, opacity: .5, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }) };
    o.M = o.P.map((p, i) => { const g = new T.Group(), pk = o.k === 'paczki', a = new T.Mesh(G1.b, pk ? this.mt.k : this.mt.C[i & 3]); a.castShadow = true; a.position.y = .55; g.add(a); for (const w of pk ? [G1.w] : [G1.w, G1.w2]) { const b = new T.Mesh(w, this.mt.z); b.position.y = .55; g.add(b); } const l = new T.Mesh(G1.s, this.mt.l); l.position.y = 4; g.add(l); g.position.set(p[0], groundY(p[0], p[1]), p[1]); if (pk) g.scale.setScalar(1.35); scene.add(g); return g; });
  },
  step(dt) {
    if (this.inv && G.time - this.inv.t > 2) this.inv = null; if (this.inv && G.player.ride === this.inv.key && !busy()) this.join(); const o = this.on; const H = new Set(); if (o?.k === 'kulig' && !o.host && G.player.car && G.player.car !== o.car) { o.car.mission = false; o.car = G.player.car; o.car.mission = true; }
    for (const [, r] of NET.peers) if (r.wp?.k === 'kulig' && r.wp.host && r.car) { const rider = G.player.ride && NET.peers.get(G.player.ride) === r ? o?.ln : [...NET.peers.values()].find(q => q.ride && NET.peers.get(q.ride) === r)?.wp?.ln; this.ciagnij(r.car, rider || 0, dt); H.add(r.car); }
    if (o?.k === 'kulig' && !o.host && o.car && !o.car.gone) { const me = NET.me(), q = [...NET.peers.values()].find(r => r.ride && r.ride === me); this.ciagnij(o.car, q ? q.wp?.ln || 0 : o.bl || 0, dt); H.add(o.car); if (o.b) { this.usiadz(o.b.m, o.car); if (q) { o.b.game = null; Object.assign(o.b.m, { sit: false }); o.b = null; } } }
    for (const c of this.H || []) if (!H.has(c)) this.odepnij(c); this.H = H; if (!o) return; const p = G.player;
    if (MIS.cur || G.room || p.down || G.caught) return this.stop('Zabawa przerwana', 1); const h = o.host && NET.peers.get(o.host), w = h?.wp?.id === o.id ? h.wp : null; if (o.host && !w && !o.e) { if ((o.lost += h ? dt * 8 : dt) > 10) return this.stop('Organizator skończył zabawę', 1); } else o.lost = 0; if (o.host && o.k !== 'zlodziej') { if (p.ride === o.host && [...NET.peers].some(([k, q]) => k < NET.me() && q.ride === o.host && q.wp?.id === o.id)) { G.unride(); o.sl = 0; G.enter(o.car = this.auto(3, 'sport', '#e8722e'), true); } else if (p.ride === o.host) o.sl = 1; else if (o.sl && !p.ride && !p.car && h?.car) { p.ride = o.host; p.sit = true; } }
    if (o.e) { if ((o.te -= dt) < 0) this.stop(); return; } if (!o.M) this.rzeczy(o);
    if (o.cd > 0) { const a = Math.ceil(o.cd); o.cd -= dt; G.freeze = true; if (Math.ceil(o.cd) !== a && o.cd < 3) { HUD.big(Math.ceil(o.cd) || 'START'); SND.tone(o.cd > 0 ? 440 : 880, .25, .12, 'sine'); } if (o.cd <= 0) { G.freeze = false; if (o.v && !o.host) new Kurs(o.v, [[-209, -60], [-262, 62], [-260, -103], [-200, -280], [40, -238], [113, -290], [-60, -246]].map(([x, z]) => this.road(x, z)), 13, { loop: true }); } }
    else if (w && w.t !== o.wt) { o.t = o.wt = w.t; o.ws = 0; } else { o.t -= dt; if (o.host && (o.ws = (o.ws || 0) + dt) > 15) return this.koniec(false); }
    // wkład ekipy
    let all = o.all | o.m; for (const [, r] of this.mates()) all |= r.wp.m; all &= (1 << o.P.length) - 1; if (all !== o.all) { if (o.k !== 'zlodziej') SND.ding(); o.all = all; o.M?.forEach((M, i) => { if (o.k !== 'balwan' && all >> i & 1 && M.visible) M.visible = false; }); } const n = this.bits(all), d = this.L[o.k];
    const S = p.ride || o.k === 'kulig' && !(o.host && o.car && p.car === o.car) ? [] : [p.car || p]; const sn = o.host ? h?.car?.sanie : o.car?.sanie; if (sn && (p.ride === o.host || !o.host)) S.push({ x: sn.X, z: sn.Z }); let best = null, bd = 1e9; if (o.k === 'balwan') BALWAN.step(o, w, dt);
    else if (o.k !== 'zlodziej') o.P.forEach((q, i) => { const M = o.M[i], has = all >> i & 1; M.visible = !has; if (has) return; M.rotation.y += dt * 1.4; const e = Math.hypot(q[0] - p.x, q[1] - p.z), R = o.k === 'kulig' ? 1.35 : Math.hypot(S[0]?.vx, S[0]?.vz) < 4 ? 5 : 0; if (o.k === 'kulig' ? best === null || i < best : e < bd) { best = i; bd = e; } if (S.some(s => Math.hypot(q[0] - s.x, q[1] - s.z) < R) && o.cd <= 0) { o.m |= 1 << i; o.got++; FX.sparks(q[0], groundY(q[0], q[1]) + 1, q[1], 8); } });
    if (best !== null) { const q = o.P[best]; G.target = { x: q[0], z: q[1], r: 3, mark: o.k === 'paczki' }; if (sn && !o.host) { let L = 0, m = 13; for (let i = 0; i < o.P.length; i++) if (!(all >> i & 1)) { const x = o.P[i][0] - sn.x, z = o.P[i][1] - sn.z, f = x * Math.sin(sn.h) + z * Math.cos(sn.h); if (f > -1 && f < m) { m = f; L = clamp((-x * Math.cos(sn.h) + z * Math.sin(sn.h)) / 1.7, -1, 1); } } o.bl = L; } }
    if (p.ride) { const kx = (KEY.KeyD || KEY.ArrowRight ? 1 : 0) - (KEY.KeyA || KEY.ArrowLeft ? 1 : 0); o.ln = clamp(IN.mx + kx, -1, 1); }
    if (o.k === 'zlodziej') {
      if (o.host) { if (w) { const [x, z, a, v] = w.tg; o.hp = Math.max(0, w.hp); for (const [k, r] of this.mates()) { const D = o.hd ||= {}; if (r.wp.d > (D[k] ?? r.wp.d)) r.hitT = G.time; D[k] = r.wp.d; } if (!o.v) { o.v = new Car('van', '#c4202e', x, z, a); Object.assign(o.v, { net: true, god: true, wsp: 1, mission: true, driver: {} }); } const c = o.v, X = x + Math.sin(a) * v * .09, Z = z + Math.cos(a) * v * .09, k = Math.hypot(X - c.x, Z - c.z) > 25 ? 1 : 1 - Math.exp(-9 * dt); c.x = lerp(c.x, X, k); c.z = lerp(c.z, Z, k); c.h += angDiff(a, c.h) * k; c.y = groundY(c.x, c.z); c.vx = Math.sin(a) * v; c.vz = Math.cos(a) * v; c.sync(dt); } }
      else { let s = o.d; for (const [k, r] of this.mates()) { const D = o.dm ||= {}; if (r.wp.d > (D[k] || 0)) { D[k] = r.wp.d; r.hitT = G.time; } } for (const k in o.dm) s += o.dm[k]; o.hp = Math.max(0, o.hp0 - s); if (o.v.driver) o.v.driver.cruise = o.hp < o.hp0 * .4 ? 10 : 13; if (o.hp < o.hp0 * .5 && Math.random() < dt * 9) FX.smoke(o.v.x, o.v.y + 1.4, o.v.z, '#6b6560', .9); }
      if (o.v) G.target = o.v;
    }
    const s = Math.max(0, Math.ceil(o.t)), z = `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`, k = 1 + this.mates().length; HUD.obj(o.k === 'zlodziej' ? `Zatrzymaj busa · ${z}` : `${o.op || d.n} · ${z}`); const b = $('wpas'); b.hidden = false; b.firstChild.style.width = 100 * (o.k === 'zlodziej' ? o.hp / o.hp0 : n / (o.P.length || 1)) + '%'; b.lastChild.textContent = (o.k === 'zlodziej' ? 'Bus' : `Ty: ${o.got}`) + (k > 1 ? ` · ekipa: ${k}` : ''); b.classList.toggle('zl', o.k === 'zlodziej');
    if (o.host) { if (w?.e) this.koniec(w.e === 1); } else if (o.cd <= 0) { if (o.k === 'zlodziej' ? o.hp <= 0 : n === o.P.length) this.koniec(true); else if (o.t <= 0) this.koniec(o.k === 'kulig' && n >= o.P.length * .8); }
  },
  // pasażer w dostawie rzuca paczkę pod dom, bez zatrzymywania auta
  rzut() { const o = this.on, p = G.player; if (o?.k !== 'paczki' || !p.ride || o.e || o.cd > 0 || (o.rz || 0) > G.time) return null; let b = -1, d = 15; o.P.forEach((q, i) => { const e = Math.hypot(q[0] - p.x, q[1] - p.z); if (!(o.all >> i & 1) && e < d) { d = e; b = i; } }); return b < 0 ? null : { t: 'Rzuć paczkę', i: 'hand', f: () => { o.rz = G.time + 1; o.m |= 1 << b; o.got++; const q = o.P[b], m = new T.Mesh(this.geo.b, this.mt.k), x = p.x, z = p.z, y = p.y + 1.4, t0 = performance.now(), Y = groundY(q[0], q[1]) + .3; scene.add(m); SND.noise(.1, 900, .12); const k = () => { const t = Math.min(1, (performance.now() - t0) / 650); m.position.set(lerp(x, q[0], t), lerp(y, Y, t) + Math.sin(t * 3.14) * 2, lerp(z, q[1], t)); m.rotation.set(t * 5, t * 3, 0); t < 1 ? requestAnimationFrame(k) : setTimeout(() => scene.remove(m), 5000); }; k(); } }; },
  menu: () => Object.entries(WSP.L).map(([k, d]) => ({ t: d.n, s: d.s, p: 'graj', off: !!busy(), go: () => WSP.start(k) }))
};
G.onRam = (c, f) => WSP.ram(c, f);
{ const e = el('div'); e.id = 'wpas'; e.hidden = true; e.append(el('i'), el('span')); $('hud').append(e); }
for (const [k, d] of Object.entries(WSP.L)) FUN[k] = { n: d.n, s: d.s, ask: { kulig: 'Kulig? Ja siadam na sanie!', paczki: 'Kurier utknął. Rozwieziemy mu paczki?', zlodziej: 'Ukradli busa! Gonimy?', balwan: 'Ulepimy bałwana? Sam nie podniosę głowy!' }[k], go: () => WSP.start(k) };

/* ---- trzy zapisy gry: nowy zapis nie kasuje starego ---- */
const ZAPIS = {
  get n() { return clamp(+localStorage.fer_slot || 1, 1, 3); }, read(i) { try { return JSON.parse(localStorage.getItem(i === this.n ? 'ferajna' : 'ferajna_z' + i)); } catch { return null; } },
  opis(s) { return s ? `${s.nick || 'Bez ksywki'} · ${zl(s.money || 0)} · misje: ${s.mis || 0}` : 'pusty, zaczniesz od nowa'; },
  go(i) { if (i === this.n) return HUD.toast('Grasz teraz na tym zapisie'); const P0 = G.persist; P0(); try { localStorage.setItem('ferajna_z' + this.n, localStorage.getItem('ferajna') || '{}'); const q = localStorage.getItem('ferajna_z' + i), set = JSON.stringify({ set: SET, nick: G.nick }); G.persist = () => { }; localStorage.setItem('ferajna', q || set); localStorage.setItem('fer_slot', i); } catch { G.persist = P0; return HUD.toast('Telefon nie pozwala zapisać gry'); } location.reload(); },
  open() { panel('Zapisy gry', [1, 2, 3].map(i => { const s = this.read(i); return { t: `Zapis ${i}`, s: this.opis(s), p: i === this.n ? 'grasz' : s ? 'wczytaj' : 'nowy', off: !!MIS.cur && i !== this.n, go: () => this.go(i) }; }).concat({ t: 'Wróć do menu', go: openMenu }), false, el('p', 'note', 'Nowy zapis nie kasuje starego. Możesz wracać do każdego z trzech.')); }
};
{ const P = G.persist, n = ZAPIS.n; G.persist = () => { if (ZAPIS.n === n) P(); }; }
/* ---- co nowego ---- */
const NOWE = {
  w: 3, l: [['Aktualizacja 3', ['Nowa zabawa: Wielki bałwan, lepicie go razem', 'Przechodnie w czapkach i szalikach, w różnych ubraniach', 'Prawdziwe żywopłoty, pasy na jezdni, morze i plaża', 'Port: kontenery, dźwig i hale z detalami', 'Pionki: biblioteka, przedszkole, apteka i inne miejsca', 'Mniej pracy dla telefonu w miasteczkach', 'Sześć poprawek w grze we dwoje']], ['Aktualizacja 2', ['Kulig: tylko sanie łapią prezenty, więc pasażer naprawdę pomaga', 'Dostawa: kolega jedzie obok i rzuca paczki', 'Pościg: dwa szybkie ciosy razem liczą się podwójnie', 'Przycisk „Jeszcze raz” po każdej zabawie', 'Zapisy gry nie nadpisują się w dwóch kartach', 'Jaśniejsze ściany w cieniu, ładniejsze noce i światła aut', 'Krótsze menu, poprawiona Garbatka i Kielce']], ['Aktualizacja 1', ['Kulig, wielka dostawa i pościg za busem dla całej ekipy', 'Trzy zapisy gry, nowy nie kasuje starego', 'Śnieg bez żółtych pasów, szklane wiaty na przystankach', 'Więcej drzew i krzaków na pustych polach', 'Garbatka: sklepy, wille i pomnik według planu OpenStreetMap']]],
  open() { const d = el('div', 'nowe'); for (const [n, L] of this.l) { d.append(el('h3', '', n)); const u = el('ul'); for (const t of L) u.append(el('li', '', t)); d.append(u); } panel('Co nowego', [{ t: 'Gramy', go: closePanel }], false, d); G.save.wer = this.w; G.persist(); },
  step() { if (this.ok || !G.on) return; this.t0 ??= G.time; if (G.time - this.t0 < 5) return; this.ok = 1; if (!G.save.mis && !G.save.wear) { G.save.wer = this.w; return; } if (G.save.wer !== this.w && !busy() && !panelOpen && !G.room) this.open(); }
};
{ const m0 = openMenu; openMenu = function () { m0(); MENUX($('pl')); }; }
function MENUX(l) { const last = [...l.querySelectorAll('button')].find(b => /Zacznij od nowa/.test(b.textContent)); if (!last) return; const mk = (t, s, p, f) => { const b = last.cloneNode(true); b.onclick = f; const w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), T = []; while (w.nextNode()) T.push(w.currentNode); T.forEach((n, i) => { n.textContent = [t, s, p][i] ?? ''; }); last.before(b); }; mk('Zapisy gry', 'nowy zapis bez kasowania starego', '', () => ZAPIS.open()); mk('Co nowego', 'lista ostatnich zmian', '', () => NOWE.open()); }
