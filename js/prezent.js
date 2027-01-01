/* Prezenty: dajesz każdemu, do kogo podejdziesz (gracz, uczeń, bot), widać je w ręce. Plecak noszony na plecach. */
'use strict';
const PREZ = {
  n: 0, seen: new Set(), L: [], M: {},
  lista() { return PLE.l(r => r.g).sort((a, b) => RZ[b].g - RZ[a].g || RZ[b].p - RZ[a].p).slice(0, 4); },
  menu(f) { return this.lista().map(k => ({ t: `Daj: ${RZ[k].n}`, s: `masz ${PLE.s[k]}`, p: 'daj', go: () => { if (!PLE.s[k]) return; PLE.add(k, -1); closePanel(); SND.ding(); f(k); } })); },
  siatka(k) {
    return this.M[k] ||= (() => {
      const kw = (x, z, y, c) => [[tr(new T.CylinderGeometry(.006, .006, .3, 5), x * .5, y - .17, z * .5), '#3f7a44'], [tr(new T.SphereGeometry(.036, 9, 7).scale(1, .85, 1), x, y, z), c], [tr(new T.SphereGeometry(.022, 7, 5), x, y + .018, z), c]];
      if (k === 'roza') return merge(kw(0, 0, .3, '#b81a2e'));
      if (k === 'bukiet') return merge([...[0, 1, 2, 3, 4, 5, 6].flatMap(i => { const a = i * 1.047, r = i === 6 ? 0 : .075; return kw(Math.sin(a) * r, Math.cos(a) * r, .3 + (i === 6 ? .03 : 0), ['#c8283c', '#f2e9e4', '#e58aa5'][i % 3]); }), [tr(new T.CylinderGeometry(.1, .03, .24, 14, 1, true), 0, .13, 0), '#d9c7a8'], [tr(new T.TorusGeometry(.045, .01, 6, 16), 0, .06, 0, Math.PI / 2), '#a8243a']]);
      return merge([[tr(new T.BoxGeometry(.17, .13, .17), 0, .1, 0), '#b3262f'], [tr(new T.BoxGeometry(.175, .135, .03), 0, .1, 0), '#f1e6cf'], [tr(new T.BoxGeometry(.03, .135, .175), 0, .1, 0), '#f1e6cf'], [tr(new T.TorusGeometry(.03, .009, 6, 12), .025, .19, 0), '#f1e6cf'], [tr(new T.TorusGeometry(.03, .009, 6, 12), -.025, .19, 0), '#f1e6cf']]);
    })();
  },
  // prezent w dłoni przez kilka sekund
  reka(p, k, s = 7) {
    if (!p?.mesh) return; this.zdejmij(p); const d = p.md, h = new T.Object3D(); h.matrixAutoUpdate = false; h.off = [13, new T.Vector3().setFromMatrixPosition(d.W[13])]; const m = new T.Mesh(this.siatka(k), this.mat ||= new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: T.DoubleSide })); m.castShadow = true; m.scale.setScalar(.72); h.add(m); p.mesh.add(h); p.prez = h; this.L.push([p, h, G.time + s]);
  },
  zdejmij(p) { if (!p.prez) return; p.prez.parent?.remove(p.prez); this.L = this.L.filter(q => q[1] !== p.prez); p.prez = null; },
  step() { for (const q of [...this.L]) { const p = q[0]; if (G.time > q[2] || p.gone || p.prez !== q[1]) { if (p.prez === q[1]) this.zdejmij(p); else this.L = this.L.filter(o => o !== q); continue; } /* kwiaty zawsze stoją pionowo, niezależnie od ułożenia dłoni */ const o = q[1].children[0]; q[1].updateWorldMatrix(true, false); o.quaternion.setFromRotationMatrix(MAT4A.extractRotation(q[1].matrixWorld)).invert(); } },
  twarza(q) { const p = G.player; q.h = Math.atan2(p.x - q.x, p.z - q.z); p.h = q.h + Math.PI; },
  // uczeń albo bot z ekipy
  npc(q, k) { this.twarza(q); q.stand = 8; q.mily = 1; emote(q, 'brawo', 3); this.reka(q, k); BUB.show(q, k === 'plakat' ? 'Powieszę w widocznym miejscu. Trzymam kciuki.' : rpick(['Dla mnie? Ojej, dziękuję!', 'Jakie ładne! Dzięki!', 'Ale niespodzianka, dziękuję!'])); HUD.toast(`Prezent wręczony: ${RZ[k].n}`); },
  // żywy gracz: rzecz ląduje w jego plecaku
  gracz(r, k) { const id = Object.entries(NET.peers.size ? Object.fromEntries(NET.peers) : {}).find(([, q]) => q === r)?.[0]; if (!id) { PLE.add(k); return HUD.toast('Ta osoba właśnie wyszła. Prezent wrócił do plecaka'); } this.twarza(r.m); this.out = { n: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, k, t: id }; this.outT = G.time + 12; NET.t = 0; this.reka(r.m, k); HUD.toast(`${RZ[k].n}: prezent dla ${r.nick}`); },
  stan() { if (this.out && G.time > this.outT) this.out = null; return this.out || null; },
  hear(r, g) { if (!g || typeof g !== 'object' || typeof g.n !== 'string' || g.n.length > 24 || this.seen.has(g.n) || !Object.hasOwn(RZ, g.k) || !RZ[g.k].g) return; if (this.seen.size > 200) this.seen.clear(); this.seen.add(g.n); if (g.t !== NET.me()) { const q = NET.peers.get(g.t); if (q) this.reka(q.m, g.k); return; } if (!G.on) return; PLE.add(g.k); this.reka(G.player, g.k); emote(G.player, 'brawo', 3); HUD.toast(`${r.nick} daje Ci prezent: ${RZ[g.k].n}`); SND.win?.(); },
  // bot z ekipy stoi obok
  ctx() { const p = G.player; if (p.car || p.ride || !this.lista().length) return null; for (const b of BOTS.l) if (!b.inCar && !b.riding && !b.m.hidden && dist2(b.m, p) < 2.6) return { t: `Daj prezent: ${b.n}`, f: () => panel(b.n, this.menu(k => this.npc(b.m, k))), i: 'hand' }; return null; }
};
const MAT4A = new T.Matrix4();
// plecak dopasowany do pleców konkretnego modelu
const PLECAK = {
  G: new Map(), M: new Map(),
  mat(c) { let m = this.M.get(c); if (!m) this.M.set(c, m = new T.MeshStandardMaterial({ color: c, roughness: .85 })); return m; },
  geo(d) {
    let g = this.G.get(d.id); if (g) return g; const p = d.lod[0].attributes.position, zk = (y0, y1, x0, x1) => { let a = 9, b = -9, t = -9; for (let i = 0; i < p.count; i++) { const x = Math.abs(p.getX(i)), y = p.getY(i), z = p.getZ(i); if (x >= x0 && x <= x1 && y >= y0 && y <= y1) { a = Math.min(a, z); b = Math.max(b, z); t = Math.max(t, y); } } return [a, b, t]; };
    const Y = d.W[4].elements[13], B = Y - .23, [zb, zf] = zk(B - .15, B + .12, 0, .1), ram = zk(Y - .15, Y + .06, .09, .13)[2], C = [], K = [], V = (x, y, z) => new T.Vector3(x, y, z);
    const worek = (w, h, l, y, z, r) => { const s = new T.Shape(), a = w / 2 - r, b = h / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2); const e = new T.ExtrudeGeometry(s, { depth: l, bevelEnabled: true, bevelThickness: .025, bevelSize: .02, bevelSegments: 4, curveSegments: 7 }); return tr(e, 0, y, z); };
    C.push([worek(.25, .37, .09, B - .02, zb - .115, .08), '#ffffff'], [worek(.19, .17, .03, B - .1, zb - .17, .05), '#d9d9d9']); K.push([tr(new T.TorusGeometry(.03, .007, 6, 14, Math.PI), 0, B + .18, zb - .05), '#ffffff'], [tr(new T.BoxGeometry(.17, .008, .012), 0, B - .035, zb - .197), '#ffffff']);
    for (const s of [-1, 1]) { const c = new T.CatmullRomCurve3([V(s * .075, B + .14, zb - .02), V(s * .1, ram + .004, (zb + zf) / 2 - .02), V(s * .105, ram - .07, zf + .004), V(s * .115, B, zf + .008), V(s * .15, B - .14, (zb + zf) / 2 + .03), V(s * .1, B - .17, zb - .02)]), t = new T.TubeGeometry(c, 26, .014, 6); K.push([t, '#ffffff']); }
    g = [merge(C), merge(K)]; this.G.set(d.id, g); return g;
  },
  daj(p, o) { if (!o?.acc?.includes?.('pack')) return; const d = p.md, g = this.geo(d), h = new T.Object3D(); h.matrixAutoUpdate = false; h.off = [3, new T.Vector3(0, 0, 0)]; const a = new T.Mesh(g[0], this.mat(o.pc || '#8a5a2c')), b = new T.Mesh(g[1], this.mat('#22242a')); a.castShadow = true; h.add(a, b); p.mesh.add(h); (p.zima ||= []).push(h); }
};
{ const f = Person.prototype.setOutfit; Person.prototype.setOutfit = function (o) { f.call(this, o); PLECAK.daj(this, o); }; }
