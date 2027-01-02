/* Karta misji (kroki, podpowiedź, pasek postępu) i budki telefoniczne ze światłem oraz dzwonkiem słyszanym z odległości. */
'use strict';
const KROKI = {
  L: null, i: 0, el: null, tm: 0,
  start(L) { this.L = L; this.p = null; if (!this.el) { const e = this.el = el('div'); e.id = 'karta'; e.append(this.top = el('button', 'kg'), this.ol = el('ol'), this.bar = el('div', 'kp'), this.nt = el('p', 'kn')); this.top.type = 'button'; this.top.onclick = () => this.rozwin(!e.classList.contains('full'), 9); this.bt = el('button', 'kb', 'Podpowiedź'); this.bt.type = 'button'; this.bt.onclick = () => { SND.ui(); this.pokaz(); }; e.append(this.bt); this.bar.append(el('i')); $('hud').append(e); } this.el.hidden = false; this.go(0); },
  go(i) { if (!this.L) return; this.i = i; this.p = null; this.bar.hidden = true; this.nt.textContent = ''; this.od = G.time; this.bt.classList.remove('pulse'); this.top.replaceChildren(el('b', '', `Krok ${Math.min(i + 1, this.L.length)} z ${this.L.length}`), ...this.L.map((q, k) => el('i', k < i ? 'ok' : k === i ? 'on' : ''))); this.ol.replaceChildren(...this.L.map((q, k) => el('li', k < i ? 'ok' : k === i ? 'on' : '', q.t))); this.rozwin(true, 7); },
  rozwin(v, s) { this.el.classList.toggle('full', v); this.tm = v ? G.time + s : 0; if (!v) this.nt.textContent = ''; },
  pokaz() { const h = this.L?.[this.i]?.h; if (!h) return; this.bt.classList.remove('pulse'); this.od = G.time; if (this.nt.textContent) return this.rozwin(false); this.rozwin(true, 10); this.nt.textContent = typeof h === 'function' ? h() : h; },
  // ile już zrobione, od 0 do 1
  pasek(v) { const n = Math.round(clamp(v, 0, 1) * 100); if (n === this.p) return; this.p = n; this.bar.hidden = false; this.bar.firstChild.style.transform = `scaleX(${n / 100})`; this.bar.dataset.p = n + '%'; },
  step() { if (!this.L) return; if (this.tm && G.time > this.tm) this.rozwin(false); if (G.time - this.od > 45) { this.od = G.time; this.bt.classList.add('pulse'); } },
  stop() { this.L = null; if (this.el) this.el.hidden = true; }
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
    const gl = merge([[B(.92, 2.1, .01, 0, 1.25, -.5), '#fff'], [B(.01, 2.1, .92, -.5, 1.25, 0), '#fff'], [B(.01, 2.1, .92, .5, 1.25, 0), '#fff']]), nap = canvasTex(256, 48, (g, w, h) => { g.fillStyle = '#fff3cf'; g.fillRect(0, 0, 256, 48); g.fillStyle = '#8d0e18'; g.font = '800 34px Archivo,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TELEFON', 128, 26); }), plama = canvasTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 1, 32, 32, 32); r.addColorStop(0, 'rgba(255,214,140,1)'); r.addColorStop(.35, 'rgba(255,190,105,.42)'); r.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
    PM.m ||= new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .3 });
    const wal = merge([[B(.62, .42, .2, 0, .21, 0), '#6b3f22'], [B(.64, .035, .21, 0, .1, 0), '#3b2212'], [B(.64, .035, .21, 0, .33, 0), '#3b2212'], [B(.2, .04, .05, 0, .47, 0), '#2a1a10'], [B(.03, .07, .05, -.09, .44, 0), '#2a1a10'], [B(.03, .07, .05, .09, .44, 0), '#2a1a10'], [B(.05, .06, .22, -.18, .35, 0), '#d9b65a'], [B(.05, .06, .22, .18, .35, 0), '#d9b65a']]);
    return this.g = { f: merge(F), gl, nb: new T.BoxGeometry(1.14, .21, 1.14), lb: new T.BoxGeometry(.6, .03, .6), dy: new T.PlaneGeometry(6, 6).rotateX(-Math.PI / 2), wal, mg: new T.MeshBasicMaterial({ color: '#ffe2a8', transparent: true, opacity: .16, depthWrite: false }), mn: new T.MeshBasicMaterial({ map: nap }), ml: new T.MeshBasicMaterial({ color: '#fff0c4' }), ms: new T.MeshBasicMaterial({ map: plama, transparent: true, opacity: .5, depthWrite: false, blending: T.AdditiveBlending }), mh: new T.SpriteMaterial({ map: plama, transparent: true, depthWrite: false, blending: T.AdditiveBlending }) };
  },
  // budka stoi przodem do drogi; kolejne części trafiają do kolejki, która szykuje je dla karty graficznej przed dojazdem
  postaw(q) {
    const A = this.g || this.zrob(), p = zDala(q), r = naDrodze(p) || p, h = Math.atan2(r.x - p.x, r.z - p.z), y = groundY(p.x, p.z), g = new T.Group(), add = (a, m, Y = 0) => { const o = new T.Mesh(a, m); o.position.y = Y; g.add(o); return o; }; g.position.set(p.x, y, p.z); g.rotation.y = h;
    add(A.f, PM.m).castShadow = true; add(A.gl, A.mg); add(A.nb, A.mn, 2.37); add(A.lb, A.ml, 2.24); add(A.dy, A.ms, .05); const s = new T.Sprite(A.mh.clone()); s.position.y = 1.9; s.scale.setScalar(4.5); g.add(s); scene.add(g); g.updateMatrixWorld(true);
    const b = { x: p.x, z: p.z, y, h, g, s, wipe: () => { scene.remove(g); s.material.dispose(); this.L = this.L.filter(k => k !== b); } }; this.L.push(b); if (typeof PLN !== 'undefined' && PLN.K8) for (const o of g.children) if (o.isMesh) PLN.K8.push(o); return keep(b);
  },
  walizka(x, z) { const m = new T.Mesh((this.g || this.zrob()).wal, PM.m); m.scale.setScalar(1.25); m.position.set(x, groundY(x, z), z); m.castShadow = true; scene.add(m); m.wipe = () => scene.remove(m); return keep(m); },
  step() { for (const b of this.L) { const on = DZWON.p === b, k = on ? .55 + .45 * Math.abs(Math.sin(G.time * 5)) : .5; b.s.material.opacity = k * (on ? .9 : .7); b.s.scale.setScalar(on ? 4.2 + k * 1.6 : 4.2); } },
  // krótka scenka w budce: podejście, słuchawka, rozmowa; po niej gracz wraca do auta
  async rozmowa(b, f) {
    const p = G.player, c = p.car, s = Math.sin(b.h), k = Math.cos(b.h); if (c) c.vx = c.vz = 0; if (c || p.ride) G.leaveCar(true); p.x = b.x + s * .78; p.z = b.z + k * .78; p.y = groundY(p.x, p.z); p.vx = p.vz = 0; p.h = b.h + Math.PI; G.freeze = true;
    const at = (a, o, y) => [b.x + k * a + s * o, b.y + y, b.z - s * a + k * o], dal = a => { const q = at(a, 3.4, 0), t = { x: q[0], z: q[2] }; return (c ? dist2(c, t) : 9) - (insideSolid(t.x, t.z, 1) ? 20 : 0); }, e = dal(2.6) > dal(-2.6) ? 1 : -1, W = innerWidth < innerHeight ? 1.25 : 1;
    try { shot(...at(3.6 * e * W, 4.8 * W, 1.9), ...at(0, .2, 1.45), { fov: 38, to: at(2.5 * e * W, 3.9 * W, 1.65), T: 2.2 }); SND.door(); await wait(1.5); DZWON.cicho(); SND.sw(); await f(() => { G.freeze = true; shot(...at(1.75 * e, 1.75, 1.72), ...at(.05 * e, .55, 1.56), { fov: 34, to: at(1.5 * e, 1.9, 1.68), T: 6 }); }); } finally { G.freeze = false; cut(); }
    if (c && !c.gone && !c.dead && !c.net) G.enter(c, true); else G.yaw = p.h;
  },
  // zła odpowiedź nic nie kosztuje: znika z listy i można próbować dalej
  async pytanie(kto, t, L, ok, h) { let l = [...L], q = t; for (;;) { const i = await HUD.choice(q, q === t ? [...l, 'Podpowiedź'] : l); if (q === t && i === l.length) { q = `${t} ${h}`; continue; } if (l[i] === ok || l.length < 2 || l[i] == null) return; G.freeze = true; SND.ui(); l.splice(i, 1); await say(kto, 'Nie. Spróbuj jeszcze raz.'); } }
};
{ const u = MIS.update, e = MIS.end; MIS.update = function () { u.call(this); if (KROKI.L || DZWON.p || BUDKI.L.length) { KROKI.step(); DZWON.step(G.dt || .016); BUDKI.step(); } }; MIS.end = function () { KROKI.stop(); DZWON.cicho(); return e.call(this); }; }
