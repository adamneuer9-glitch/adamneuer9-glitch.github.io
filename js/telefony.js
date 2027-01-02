/* Karta misji (kroki, podpowiedź, pasek postępu) i budki telefoniczne ze światłem oraz dzwonkiem słyszanym z odległości. */
'use strict';
const KROKI = {
  L: null, i: 0, el: null, tm: 0,
  start(L, kto = '') { this.L = L; this.p = null; this.gosc = kto; if (!this.el) { const e = this.el = el('div'); e.id = 'karta'; e.append(this.top = el('button', 'kg'), this.ol = el('ol'), this.bar = el('div', 'kp'), this.nt = el('p', 'kn')); this.top.type = 'button'; this.top.onclick = () => this.rozwin(!e.classList.contains('full'), 9); this.bt = el('button', 'kb', 'Podpowiedź'); this.bt.type = 'button'; this.bt.onclick = () => { SND.ui(); this.pokaz(); }; e.append(this.bt); this.bar.append(el('i')); $('hud').append(e); } this.el.hidden = false; this.go(0); },
  go(i) { if (!this.L) return; this.i = i; this.p = null; this.bar.hidden = true; this.nt.textContent = ''; this.od = G.time; this.bt.classList.remove('pulse'); this.top.replaceChildren(el('b', '', `${this.gosc || 'Krok'}${this.gosc ? ':' : ''} ${Math.min(i + 1, this.L.length)} z ${this.L.length}`), ...this.L.map((q, k) => el('i', k < i ? 'ok' : k === i ? 'on' : ''))); this.ol.replaceChildren(...this.L.map((q, k) => el('li', k < i ? 'ok' : k === i ? 'on' : '', q.t))); this.rozwin(true, 7); },
  zmien(i, t) { if (this.L?.[i]) this.L[i].t = t; },
  rozwin(v, s) { this.el.classList.toggle('full', v); this.tm = v ? G.time + s : 0; if (!v) this.nt.textContent = ''; },
  pokaz() { const h = this.L?.[this.i]?.h; if (!h) return; this.bt.classList.remove('pulse'); this.od = G.time; if (this.nt.textContent) return this.rozwin(false); this.rozwin(true, 10); this.nt.textContent = typeof h === 'function' ? h() : h; },
  // ile już zrobione, od 0 do 1
  pasek(v) { const n = Math.round(clamp(v, 0, 1) * 100); if (n === this.p) return; this.p = n; this.bar.hidden = false; this.bar.firstChild.style.transform = `scaleX(${n / 100})`; this.bar.dataset.p = n + '%'; },
  // czerwony pasek: jak bardzo Cię widać
  alarm(v) { const a = v > .02; if (a !== !!this.al) { this.al = a; this.el.classList.toggle('alarm', a); if (!a) { this.p = null; this.bar.hidden = true; } } if (a) { this.pasek(v); this.bar.dataset.p = 'Widzą Cię'; } },
  step() { if (!this.L) return; if (this.tm && G.time > this.tm) this.rozwin(false); if (G.time - this.od > 45) { this.od = G.time; this.bt.classList.add('pulse'); } },
  stop() { this.alarm(0); this.we = ''; this.L = null; this.gosc = ''; if (this.el) this.el.hidden = true; }
};
// dzwonek: im bliżej, tym głośniej i wyraźniej, z tej strony, z której stoi budka
const DZWON = {
  p: null, t: 0, v: 0, na(p) { this.p = p; this.t = 0; }, cicho() { this.p = null; this.v = 0; if (this.g) SND.to(this.g.gain, 0, .05); },
  glosno: d => clamp(1 - d / 240, 0, 1) ** 2 * .95,
  step(dt) {
    const p = this.p; if (!p) return; const pl = G.player, d = dist2(pl, p), v = this.v = this.glosno(d); if (!SND.a) return;
    if (!this.g) { this.g = SND.gain(0, SND.m); this.f = SND.filt('lowpass', 800, .6); this.f.connect(this.g); this.s = SND.a.createStereoPanner?.(); if (this.s) { this.g.disconnect(); this.g.connect(this.s); this.s.connect(SND.m); } }
    SND.to(this.g.gain, v, .12); SND.to(this.f.frequency, 500 + 9000 * clamp(1 - d / 130, 0, 1), .12); if (this.s) SND.to(this.s.pan, clamp(((p.z - pl.z) * Math.sin(G.yaw) - (p.x - pl.x) * Math.cos(G.yaw)) / Math.max(d, 4) * .7, -.7, .7), .12);
    if ((this.t -= dt) > 0) return; this.t = 2.9; if (v < .004) return; const B = SND.smp.tel; if (B) { const s = SND.a.createBufferSource(); s.buffer = B; s.connect(this.f); s.start(0, 0, 2.4); } else for (let i = 0; i < 2; i++) SND.tone(880 + i * 260, .5, .3, 'sine', 0, SND.a.currentTime + i * .55, this.f);
  }
};
const BUDKI = {
  L: [], g: null,
  zrob() {
    const B = (a, b, c, x, y, z) => tr(new T.BoxGeometry(a, b, c), x, y, z), R = '#b3121d', D = '#7d0c15', C = '#20242a', S = '#c9ced4', F = [[B(1.12, .14, 1.12, 0, .07, 0), D], [B(1.16, .1, 1.16, 0, 2.52, 0), D], [B(1.02, .1, 1.02, 0, 2.62, 0), R], [B(.84, .07, .84, 0, 2.7, 0), R], [B(1.2, .05, 1.2, 0, 2.76, 0), '#eef3f7']];
    for (const x of [-.5, .5]) for (const z of [-.5, .5]) F.push([B(.1, 2.4, .1, x, 1.3, z), R]); // słupki, a niżej szprosy szyb
    for (const y of [.3, .75, 1.2, 1.65, 2.1]) F.push([B(.9, .045, .045, 0, y, -.5), R], [B(.045, .045, .9, -.5, y, 0), R], [B(.045, .045, .9, .5, y, 0), R]);
    F.push([B(.035, 1.9, .035, 0, 1.2, -.5), R], [B(.035, 1.9, .035, -.5, 1.2, 0), R], [B(.035, 1.9, .035, .5, 1.2, 0), R], [B(.5, .78, .07, 0, 1.38, -.42), '#39414a'], [B(.36, .5, .14, -.02, 1.4, -.34), C], [B(.16, .12, .02, .03, 1.53, -.262), '#a9d9a6'], [B(.62, .04, .26, 0, .96, -.34), S], [B(.24, .05, .17, .1, 1, -.34), '#f2c230'], [B(.06, .3, .07, -.15, 1.43, -.24), '#0f1114'], [B(.08, .07, .1, -.15, 1.58, -.23), '#0f1114'], [B(.08, .07, .1, -.15, 1.28, -.23), '#0f1114'], [B(.018, .4, .018, -.15, 1.06, -.26), S]);
    for (let i = 0; i < 9; i++) F.push([B(.034, .034, .02, .03 + (i % 3 - 1) * .055, 1.42 - (i / 3 | 0) * .055, -.262), S]);
    const gl = merge([[B(.92, 2.1, .01, 0, 1.25, -.5), '#fff'], [B(.01, 2.1, .92, -.5, 1.25, 0), '#fff'], [B(.01, 2.1, .92, .5, 1.25, 0), '#fff']]), nap = canvasTex(256, 48, (g, w, h) => { g.fillStyle = '#fff3cf'; g.fillRect(0, 0, 256, 48); g.fillStyle = '#8d0e18'; g.font = '800 34px Archivo,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TELEFON', 128, 26); }, false), plama = canvasTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 1, 32, 32, 32); r.addColorStop(0, 'rgba(255,214,140,1)'); r.addColorStop(.35, 'rgba(255,190,105,.42)'); r.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
    PM.m ||= new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .3 });
    const wal = merge([[B(.62, .42, .2, 0, .21, 0), '#6b3f22'], [B(.64, .035, .21, 0, .1, 0), '#3b2212'], [B(.64, .035, .21, 0, .33, 0), '#3b2212'], [B(.2, .04, .05, 0, .47, 0), '#2a1a10'], [B(.03, .07, .05, -.09, .44, 0), '#2a1a10'], [B(.03, .07, .05, .09, .44, 0), '#2a1a10'], [B(.05, .06, .22, -.18, .35, 0), '#d9b65a'], [B(.05, .06, .22, .18, .35, 0), '#d9b65a']]);
    return this.g = { f: merge(F), gl, nb: this.napis(), dy: new T.PlaneGeometry(6, 6).rotateX(-Math.PI / 2), wal, mg: new T.MeshBasicMaterial({ color: '#ffe2a8', transparent: true, opacity: .16, depthWrite: false }), mn: new T.MeshBasicMaterial({ map: nap }), ms: new T.MeshBasicMaterial({ map: plama, transparent: true, opacity: .5, depthWrite: false, blending: T.AdditiveBlending }), mh: new T.SpriteMaterial({ map: plama, transparent: true, depthWrite: false, blending: T.AdditiveBlending }) };
  },
  // szyld z napisem i lampa pod dachem w jednej bryle: mniej poleceń dla karty graficznej
  napis() { const a = new T.BoxGeometry(1.14, .21, 1.14).translate(0, 2.37, 0).toNonIndexed(), b = new T.BoxGeometry(.6, .03, .6).translate(0, 2.24, 0).toNonIndexed(), g = new T.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2]]) { const u = b.attributes[k].array; if (k === 'uv') for (let i = 0; i < u.length; i++) u[i] = .02; const v = new Float32Array(a.attributes[k].array.length + u.length); v.set(a.attributes[k].array); v.set(u, a.attributes[k].array.length); g.setAttribute(k, new T.BufferAttribute(v, n)); } return g; },
  // budka stoi przodem do drogi; kolejne części trafiają do kolejki, która szykuje je dla karty graficznej przed dojazdem
  postaw(q, tu) {
    const A = this.g || this.zrob(), p = tu ? q : zDala(q), r = tu ? p : naDrodze(p) || p, h = tu ? q.h : Math.atan2(r.x - p.x, r.z - p.z), y = groundY(p.x, p.z), g = new T.Group(), add = (a, m, Y = 0) => { const o = new T.Mesh(a, m); o.position.y = Y; g.add(o); return o; }; g.position.set(p.x, y, p.z); g.rotation.y = h;
    add(A.f, PM.m).castShadow = true; add(A.gl, A.mg); add(A.nb, A.mn); add(A.dy, A.ms, .05); const s = new T.Sprite(A.mh.clone()); s.position.y = 1.9; s.scale.setScalar(4.5); g.add(s); scene.add(g); g.updateMatrixWorld(true);
    const b = { k: 0, x: p.x, z: p.z, y, h, g, s, wipe: () => { scene.remove(g); s.material.dispose(); this.L = this.L.filter(k => k !== b); } }; this.L.push(b); if (typeof PLN !== 'undefined' && PLN.K8) for (const o of g.children) if (o.isMesh) PLN.K8.push(o); return tu ? b : keep(b);
  },
  // drzwi na ścianie hali: deski, lampa, zamek na kod; x, z i kierunek leżą na murze
  drzwi(q, gosc) {
    const A = this.g || this.zrob(), B = (a, b, c, x, y, z) => tr(new T.BoxGeometry(a, b, c), x, y, z), F = [[B(.14, 2.3, .16, -.62, 1.15, .06), '#3a2a1c'], [B(.14, 2.3, .16, .62, 1.15, .06), '#3a2a1c'], [B(1.38, .16, .18, 0, 2.34, .06), '#3a2a1c'], [B(1.5, .05, .5, 0, 2.48, .24), '#4a5157'], [B(1.46, .06, .46, 0, 2.53, .24), '#eef3f7'], [B(.24, .36, .07, .92, 1.3, .05), '#20242a'], [B(.17, .07, .02, .92, 1.42, .09), '#8ff0c4'], [B(1.3, .08, .6, 0, .04, .3), '#8b9197'], [B(.1, .12, .2, 0, 2.7, .12), '#20242a']], S = [[B(1.1, 2.2, .07, .55, 1.15, 0), '#2c1d12']];
    for (let i = 0; i < 12; i++) F.push([B(.045, .035, .02, .865 + (i % 3) * .055, 1.34 - (i / 3 | 0) * .05, .088), '#c9ced4']); for (let i = 0; i < 6; i++) S.push([B(.17, 2.16, .05, .1 + i * .18, 1.15, .03), i & 1 ? '#7d5230' : '#8c5e38']); S.push([B(1.04, .12, .03, .55, .5, .065), '#5d3c22'], [B(1.04, .12, .03, .55, 1.85, .065), '#5d3c22'], [B(.05, .2, .09, 1, 1.12, .08), '#c9ced4']);
    for (const [x, y, c] of [[-2.1, .22, '#7b5636'], [-2.55, .22, '#85603e'], [-1.65, .22, '#6f4d30'], [-2.33, .6, '#85603e'], [-1.88, .6, '#7b5636'], [-2.1, .98, '#6f4d30']]) F.push([tr(new T.CylinderGeometry(.21, .21, 1.7, 9), x, y, .95, Math.PI / 2), c], [tr(new T.CylinderGeometry(.18, .18, 1.72, 9), x, y, .95, Math.PI / 2), '#d9b98a']); // kłody przy ścianie
    const g = new T.Group(), y = groundY(q.x, q.z); g.position.set(q.x, y, q.z); g.rotation.y = q.h; const ra = new T.Mesh(this.gr ||= merge(F), PM.m), sk = new T.Mesh(this.gs ||= merge(S), PM.m), ot = new T.Mesh(this.go ||= new T.PlaneGeometry(1.1, 2.2), this.mo ||= new T.MeshBasicMaterial({ color: '#0b0a09' })), s = new T.Sprite(A.mh.clone()), pl = new T.Mesh(A.dy, A.ms); sk.position.set(-.55, 0, .05); ot.position.set(0, 1.15, .015); s.position.set(0, 2.55, .4); s.scale.setScalar(3); pl.position.set(0, .05, 1.3); g.add(ra, sk, ot, s, pl); scene.add(g); g.updateMatrixWorld(true);
    const b = { k: 1, x: q.x, z: q.z, y, h: q.h, g, s, sk, op: 0, wipe: () => { scene.remove(g); s.material.dispose(); this.L = this.L.filter(k => k !== b); } }; this.L.push(b); if (typeof PLN !== 'undefined' && PLN.K8) for (const o of [ra, sk, ot, pl]) PLN.K8.push(o); return gosc ? b : keep(b);
  },
  // skrzynka z lampą i listem
  skrzynka(q, gosc) {
    const A = this.g || this.zrob(), B = (a, b, c, x, y, z) => tr(new T.BoxGeometry(a, b, c), x, y, z), F = [[B(1.1, .62, .72, 0, .36, 0), '#6b4a2e'], [B(1.16, .06, .78, 0, .7, 0), '#8c6540'], [B(.07, .5, .03, -.4, .36, .37), '#3d2a1a'], [B(.07, .5, .03, .4, .36, .37), '#3d2a1a'], [B(1.02, .04, .68, 0, .03, 0), '#3d2a1a'], [B(.2, .04, .2, -.34, .75, -.08), '#23272d'], [B(.2, .05, .2, -.34, 1.07, -.08), '#23272d'], [B(.03, .3, .03, -.42, .91, -.16), '#23272d'], [B(.03, .3, .03, -.26, .91, -.16), '#23272d'], [B(.03, .3, .03, -.42, .91, 0), '#23272d'], [B(.03, .3, .03, -.26, .91, 0), '#23272d']];
    const g = new T.Group(), y = groundY(q.x, q.z); g.position.set(q.x, y, q.z); g.rotation.y = q.h; const a = new T.Mesh(this.gk ||= merge(F), PM.m), k = new T.Mesh(this.gz ||= new T.BoxGeometry(.11, .24, .11), this.mz ||= new T.MeshBasicMaterial({ color: '#ffd98a' })), l = new T.Mesh(this.gl ||= new T.BoxGeometry(.34, .015, .24), this.ml ||= new T.MeshBasicMaterial({ color: '#f3ead2' })), s = new T.Sprite(A.mh.clone()), pl = new T.Mesh(A.dy, A.ms); k.position.set(-.34, .9, -.08); l.position.set(.2, .74, .06); l.rotation.y = .35; s.position.set(-.34, .95, -.08); s.scale.setScalar(2.4); pl.position.y = .05; g.add(a, k, l, s, pl); scene.add(g); g.updateMatrixWorld(true);
    const b = { k: 2, x: q.x, z: q.z, y, h: q.h, g, s, list: l, op: 0, wipe: () => { scene.remove(g); s.material.dispose(); this.L = this.L.filter(o => o !== b); } }; this.L.push(b); if (typeof PLN !== 'undefined' && PLN.K8) for (const o of [a, k, l, pl]) PLN.K8.push(o); return gosc ? b : keep(b);
  },
  zaspa(x, z) { const m = new T.Mesh(this.gp ||= new T.SphereGeometry(.8, 12, 8), this.mp ||= new T.MeshLambertMaterial({ color: '#f2f6fb' })); m.scale.set(1.1, .45, .9); m.position.set(x, groundY(x, z), z); scene.add(m); m.wipe = () => scene.remove(m); return keep(m); },
  walizka(x, z) { const m = new T.Mesh((this.g || this.zrob()).wal, PM.m); m.scale.setScalar(1.25); m.position.set(x, groundY(x, z), z); m.castShadow = true; scene.add(m); m.wipe = () => scene.remove(m); return keep(m); },
  step(dt = .016) { for (const b of this.L) { if (b.k === 2) { b.s.material.opacity = .7 + .08 * Math.sin(G.time * 7); continue; } if (b.k) { const c = b.op ? -1.9 : 0, v = b.sk.rotation.y; if (Math.abs(v - c) > .002) { b.sk.rotation.y = v + (c - v) * (1 - Math.exp(-3.2 * dt)); b.g.updateMatrixWorld(true); } b.s.material.opacity = .75; continue; } const on = DZWON.p === b, k = on ? .55 + .45 * Math.abs(Math.sin(G.time * 5)) : .5; b.s.material.opacity = k * (on ? .9 : .7); b.s.scale.setScalar(on ? 4.2 + k * 1.6 : 4.2); } },
  // krótka scenka w budce: podejście, słuchawka, rozmowa; po niej gracz wraca do auta
  async rozmowa(b, f) {
    const p = G.player, c = p.car, s = Math.sin(b.h), k = Math.cos(b.h); if (c) c.vx = c.vz = 0; if (c || p.ride) G.leaveCar(true); p.x = b.x + s * .78; p.z = b.z + k * .78; p.y = groundY(p.x, p.z); p.vx = p.vz = 0; p.h = b.h + Math.PI; G.freeze = true;
    const at = (a, o, y) => [b.x + k * a + s * o, b.y + y, b.z - s * a + k * o], dal = a => { const q = at(a, 3.4, 0), t = { x: q[0], z: q[2] }; return (c ? dist2(c, t) : 9) - (insideSolid(t.x, t.z, 1) ? 20 : 0); }, e = dal(2.6) > dal(-2.6) ? 1 : -1, W = innerWidth < innerHeight ? 1.25 : 1;
    try { shot(...at(3.4 * e * W, 4.5 * W, 1.85), ...at(0, .2, 1.45), { fov: 38, to: at(2.5 * e * W, 3.9 * W, 1.65), T: 2.2 }); SND.door(); await wait(1.5); DZWON.cicho(); SND.sw(); await f(() => { G.freeze = true; shot(...at(1.75 * e, 1.75, 1.72), ...at(.05 * e, .55, 1.56), { fov: 34, to: at(1.5 * e, 1.9, 1.68), T: 6 }); }); } finally { G.freeze = false; cut(); }
    if (c && !c.gone && !c.dead && !c.net) G.enter(c, true); else G.yaw = p.h;
  },
  // zła odpowiedź nic nie kosztuje: znika z listy i można próbować dalej
  async pytanie(kto, t, L, ok, h) { let l = [...L], q = t; for (;;) { const i = await HUD.choice(q, q === t ? [...l, 'Podpowiedź'] : l); if (q === t && i === l.length) { q = `${t} ${h}`; continue; } if (l[i] === ok || l.length < 2 || l[i] == null) return; G.freeze = true; SND.ui(); l.splice(i, 1); await say(kto, 'Nie. Spróbuj jeszcze raz.'); } }
};
{ const u = MIS.update, e = MIS.end; MIS.update = function () { u.call(this); ZAW.step(); if (KROKI.L || DZWON.p || BUDKI.L.length) { KROKI.step(); DZWON.step(G.dt || .016); BUDKI.step(G.dt); } }; MIS.end = function () { const q = KROKI.gosc; if (!q) { KROKI.stop(); DZWON.cicho(); } return e.call(this); }; }

/* Misja we dwoje: kolega widzi kroki, auta, ludzi i budki z cudzej misji, może pomóc i sam wraca na swoje miejsce w aucie. */
const WEDWOJE = {
  M: new Map(), wr: null,
  /* ---- u gracza, który prowadzi misję ---- */
  blisko() { const p = G.player, me = NET.me(); for (const r of NET.peers.values()) if (r.x !== undefined && (r.ride === me || dist2(r, p) < 220)) return true; return false; },
  stan() {
    if (!MIS.cur || MIS.cur.job || !KROKI.L || KROKI.gosc || !NET.peers.size || !this.blisko()) return null; const p = G.player, z = v => Math.round(v * 100) / 100, a = [], l = [], me = p.car;
    for (const o of MIS.junk) { if (o instanceof Car) { if (o === me || o.gone || !(o.target || o.goon) || a.length > 1 || dist2(o, p) > 200) continue; a.push([o.type, o.color, z(o.x), z(o.y), z(o.z), z(o.h % 6.2832), z(o.vx), z(o.vz), o.smoke ? 1 : 0]); } else if (o instanceof Person) { if (o.gone || o.hidden || l.length > 4 || dist2(o, p) > 90) continue; l.push([o.id, LU.who(o.outfit), o.outfit.t1 || '', z(o.x), z(o.z), z(o.h % 6.2832), o.down ? 1 : 0, o.kind === 'foe' ? 1 : 0, z(o.v), o.str && o.kind === 'npc' ? 1 + (o.cz ? 1 : 0) : 0]); } }
    return { i: KROKI.i, p: KROKI.p, L: KROKI.L.map(q => q.t), h: KROKI.we || '', al: KROKI.al ? 1 : 0, a, l, b: BUDKI.L.filter(b => dist2(b, p) < 200).slice(0, 2).map(b => [b.k, z(b.x), z(b.z), z(b.h), b.k === 2 ? (b.list.visible ? 0 : 1) : b.k ? b.op : DZWON.p === b ? 1 : 0]) };
  },
  // ile aut kolegów trzyma się tuż przy uciekającym
  obok(c) { let n = 0; for (const r of NET.peers.values()) if (r.car && dist2(r.car, c) < 6.5) n++; return n; },
  // cios kolegi trafia strażnika
  pomoc() { for (const r of NET.peers.values()) { if (r.puN === r.pn2) continue; const old = r.pn2; r.pn2 = r.puN; if (old === undefined || !r.puN || r.car || r.ride) continue; let b = null, d = 2.9; for (const o of MIS.junk) if (o instanceof Person && o.kind === 'foe' && !o.down && !o.gone) { const e = dist2(o, r.m); if (e < d) { d = e; b = o; } } if (b) { b.alert = 1; b.hurt(FIST.d, null, { x: (b.x - r.m.x) / (d || 1), z: (b.z - r.m.z) / (d || 1) }); SND.punch(); } } },
  /* ---- u kolegi ---- */
  hear(key, r, s, ts) {
    const S = v => NET.str(v, 60), N = NET.num, X = v => N(v, r.x - 400, r.x + 400, r.x), Z = v => N(v, r.z - 400, r.z + 400, r.z); if (!s || typeof s !== 'object' || !Array.isArray(s.L)) { if (r.mi) { r.mi = null; this.czysc(key); } return; } const A = v => Array.isArray(v) ? v.filter(Array.isArray) : [];
    r.mi = { i: N(s.i, 0, 9) | 0, p: s.p == null ? null : N(s.p, 0, 100), L: s.L.slice(0, 5).map(S), h: NET.str(s.h, 120), al: s.al ? 1 : 0, a: A(s.a).slice(0, 2).filter(q => CARS[q[0]] && /^#[0-9a-f]{6}$/.test(q[1])).map(q => ({ t: q[0], c: q[1], x: X(q[2]), y: N(q[3], -5, 40), z: Z(q[4]), h: N(q[5], -7, 7), vx: N(q[6], -60, 60), vz: N(q[7], -60, 60), s: q[8] ? 1 : 0 })), l: A(s.l).slice(0, 5).map(q => ({ id: N(q[0], 0, 1e9), av: S(q[1]), t1: /^#[0-9a-f]{6}$/.test(q[2]) ? q[2] : undefined, x: X(q[3]), z: Z(q[4]), h: N(q[5], -7, 7), d: q[6] ? 1 : 0, f: q[7] ? 1 : 0, v: N(q[8], 0, 9), st: N(q[9], 0, 2) | 0 })), b: A(s.b).slice(0, 2).map(q => [N(q[0], 0, 2) | 0, X(q[1]), Z(q[2]), N(q[3], -7, 7), q[4] ? 1 : 0]), ts };
    const g = this.M.get(key); if (g) r.mi.a.forEach((q, i) => { const o = g.a[i]; if (o) { Object.assign(o, { x: q.x, y: q.y, z: q.z, h: q.h, vx: q.vx, vz: q.vz }); NET.probka(o, ts); } });
  },
  czysc(key) { const g = this.M.get(key); if (!g) return; this.M.delete(key); g.a.forEach(o => o.car?.remove()); g.l.forEach(o => { o.stz?.wipe(); o.remove(); }); g.b.forEach(o => o.b.wipe()); if (g.dz && DZWON.p === g.dz) DZWON.cicho(); if (KROKI.gosc && KROKI.key === key) KROKI.stop(); },
  step(dt) {
    if (MIS.cur && KROKI.L && !KROKI.gosc && NET.peers.size) this.pomoc(); const pl = G.player; for (const k of this.M.keys()) if (!NET.peers.get(k)?.mi) this.czysc(k);
    for (const [key, r] of NET.peers) {
      const m = r.mi; if (!m) continue; const jade = pl.ride === key, d = dist2(r, pl); if (G.room || MIS.cur || !jade && d > 240) { this.czysc(key); continue; } let g = this.M.get(key); if (!g) this.M.set(key, g = { a: [], l: new Map(), b: [], i: -1, t: '' });
      // karta z krokami kolegi
      if (!KROKI.L) { KROKI.start(m.L.map(t => ({ t, h: () => `Pomagasz: ${r.nick}. ` + (r.mi?.h || 'Jedź razem albo obok. Możesz bić strażników i jechać tuż za czarnym autem.') })), r.nick); KROKI.key = key; g.i = 0; } if (KROKI.key === key && KROKI.gosc) { if (g.t !== m.L.join()) { g.t = m.L.join(); m.L.forEach((t, i) => KROKI.zmien(i, t)); g.i = -1; } if (g.i !== m.i) KROKI.go(g.i = m.i); if (m.p != null && !m.al) KROKI.pasek(m.p / 100); KROKI.step(); }
      const now = performance.now();
      m.a.forEach((q, i) => { let o = g.a[i]; if (o && (o.ty !== q.t || o.co !== q.c)) { o.car.remove(); o = null; } if (!o) { o = g.a[i] = { ty: q.t, co: q.c, x: q.x, y: q.y, z: q.z, h: q.h, vx: q.vx, vz: q.vz, car: new Car(q.t, q.c, q.x, q.z, q.h) }; Object.assign(o.car, { net: true, god: true, duch: true, driver: o }); NET.probka(o, m.ts); } const c = o.car; if (o.B?.length) Object.assign(c, NET.ruch(o, now, dt)); c.smoke = !!q.s; c.spin += c.speed * dt / .34; c.sync(dt); }); while (g.a.length > m.a.length) g.a.pop().car.remove();
      const S = new Set(); for (const q of m.l) { S.add(q.id); let o = g.l.get(q.id); if (!o) { o = new Person('net', { av: q.av, t1: q.t1, skin: SKIN[1], hair: HAIR[1] }, q.x, q.z, q.h); o.god = true; g.l.set(q.id, o); } const e = Math.hypot(q.x - o.x, q.z - o.z), k = e > 12 ? 1 : 1 - Math.exp(-9 * dt); o.x = lerp(o.x, q.x, k); o.z = lerp(o.z, q.z, k); o.y = groundY(o.x, o.z); o.h += angDiff(q.h, o.h) * k; o.v = e > .05 ? q.v : 0; if (q.d && !o.down) o.downT = 0; o.down = !!q.d; if (o.down) o.downT += dt; o.sync(dt); if (q.st) { const c = o.stz ||= STOZEK.zrob(); c.position.set(o.x, o.y + .12, o.z); c.rotation.y = o.h; if (o.cz !== q.st) { o.cz = q.st; c.material.color.set(q.st > 1 ? '#ff4a2e' : '#ffc848'); } } else if (o.stz) { o.stz.wipe(); o.stz = null; } } for (const [id, o] of g.l) if (!S.has(id)) { o.stz?.wipe(); o.remove(); g.l.delete(id); }
      m.b.forEach((q, i) => { let o = g.b[i]; if (o && (o.k !== q[0] || Math.hypot(o.x - q[1], o.z - q[2]) > .5)) { o.b.wipe(); o = null; } if (!o) { const w = { x: q[1], z: q[2], h: q[3] }; o = g.b[i] = { k: q[0], x: q[1], z: q[2], b: q[0] === 2 ? BUDKI.skrzynka(w, 1) : q[0] ? BUDKI.drzwi(w, 1) : BUDKI.postaw(w, 1) }; } if (q[0] === 2) o.b.list.visible = !q[4]; else if (q[0]) o.b.op = q[4]; else if (q[4] && DZWON.p !== o.b) { DZWON.na(o.b); g.dz = o.b; } else if (!q[4] && DZWON.p === o.b) DZWON.cicho(); }); while (g.b.length > m.b.length) { const o = g.b.pop(); if (DZWON.p === o.b) DZWON.cicho(); o.b.wipe(); }
    }
    // kierowca wysiadł na scenkę: gdy wróci do auta, pasażer też wraca
    const w = this.wr; if (w) { const r = NET.peers.get(w.k); if (!r || pl.car || pl.ride || G.room || MIS.cur || G.time - w.t > 150 || dist2(r, pl) > 30) this.wr = null; else if (r.car && dist2(r.car, pl) < 24) { this.wr = null; closePanel(); pl.ride = w.k; pl.sit = true; SND.door(); HUD.toast('Jedziecie dalej'); } }
  }
};
{ const u = G.unride; G.unride = () => { const k = G.player.ride, r = NET.peers.get(k), z = r && !r.car && r.mi; u(); if (z) { WEDWOJE.wr = { k, t: G.time }; HUD.toast(`${r.nick} zaraz wraca. Poczekaj przy aucie`); } }; const n = NET.update; NET.update = function (dt) { n.call(this, dt); if (this.peers.size || WEDWOJE.M.size) WEDWOJE.step(dt); }; const d = NET.drop; NET.drop = function (k) { WEDWOJE.czysc(k); return d.call(this, k); }; }
