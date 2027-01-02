'use strict';
/* Realistyczne postacie: siatki i ruch z Microsoft Rocketbox (MIT), skórowanie na karcie graficznej. */
const AVS = { kuba: 'Kuba', oskar: 'Oskar', marek: 'Marek', jin: 'Jin', adam: 'Adam', cien: 'Czarek', lena: 'Lena', sonia: 'Sonia', marta: 'Marta', iza: 'Iza' }, AV_HAIR = ['kuba', 'jin', 'adam', 'lena', 'sonia', 'marta', 'iza', 'ola'];
for (const k in LUDZIE_D.p) TEX_LIST.push('os_' + k, 'os_' + k + '_n');
// zimowe dodatki: czapka dopasowana do głowy modelu i szalik, wspólne siatki i materiały
const CZAPKI = {
  K: ['#5e2422', '#1f2f45', '#6b6459', '#2f392e', '#1d1f23', '#6e5331', '#484d55', '#3d2c3a'], M: [], F: new Map(),
  // splot dzianiny: rzędy oczek w kształcie litery V
  splot() { return this.sp ||= (() => { const t = canvasTex(64, 64, g => { g.fillStyle = '#555'; g.fillRect(0, 0, 64, 64); g.lineCap = 'round'; for (const [c, w] of [['#999', 13], ['#fff', 7]]) { g.strokeStyle = c; g.lineWidth = w; for (let y = -32; y < 96; y += 32) { g.beginPath(); g.moveTo(6, y); g.lineTo(32, y + 26); g.lineTo(58, y); g.stroke(); } } }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(46, 15); t.colorSpace = T.NoColorSpace; return t; })(); },
  mat(i) { return this.M[i] ||= new T.MeshStandardMaterial({ color: this.K[i], roughness: 1, side: T.DoubleSide, bumpMap: this.splot(), bumpScale: 2.2, aoMap: null }); },
  geo() {
    if (this.g) return this.g; const L = [], R = (g, k) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), f = 1 + k * Math.cos(a * 22); p.setX(i, x * f); p.setZ(i, z * f); } g.computeVertexNormals(); return g; }; const c = R(new T.SphereGeometry(1, 44, 14, 0, 6.2832, 0, 1.62), .01), b = new T.LatheGeometry([[1, -.24], [1.055, -.25], [1.085, -.19], [1.09, -.02], [1.065, .05], [1, .06]].map(q => new T.Vector2(...q)), 44); { const p = c.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), t = Math.max(0, y); p.setY(i, y * 1.12); p.setZ(i, p.getZ(i) - t * t * .16); p.setX(i, p.getX(i) * (1 + .05 * Math.sin(t * 3.1))); } } c.computeVertexNormals(); L.push(c, b);
    const join = l => { const o = new T.BufferGeometry(), P = [], N = []; for (const g0 of l) { const g = g0.toNonIndexed(); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); } o.setAttribute('position', new T.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); const U = []; for (let i = 0; i < P.length; i += 9) { let a0 = null; for (let k = 0; k < 9; k += 3) { let a = Math.atan2(P[i + k + 2], P[i + k]) / 6.2832; if (a0 == null) a0 = a; else if (a - a0 > .5) a--; else if (a - a0 < -.5) a++; U.push(a, P[i + k + 1]); } } o.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); return o; };
    const pm = new T.IcosahedronGeometry(.24, 2); pm.translate(0, 1.1, 0); const t = new T.TorusGeometry(.082, .034, 7, 22); t.rotateX(Math.PI / 2 + .22); t.scale(1, 1.15, 1); const e = new T.BoxGeometry(.075, .27, .026, 1, 4, 1); e.rotateX(-.10); e.translate(.035, -.13, .118); return this.g = { c: join(L), p: join([...L, pm]), s: join([t, e]) };
  },
  // obwód głowy z siatki modelu
  fit(d) {
    let f = this.F.get(d.id); if (f) return f; const p = d.lod[0].attributes.position, top = Math.max(...Array.from({ length: p.count }, (_, i) => p.getY(i))); let x0 = 9, x1 = -9, z0 = 9, z1 = -9; for (let i = 0; i < p.count; i++) if (p.getY(i) > top - .12) { const x = p.getX(i), z = p.getZ(i); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const w = (x1 - x0) / 2, l = Math.min((z1 - z0) / 2, w * 1.24); f = { top, x: (x0 + x1) / 2, z: z1 - l, w, l }; this.F.set(d.id, f); return f;
  },
  daj(p, d) {
    const G1 = this.geo(), f = this.fit(d), i = p.id * 7 % 8, add = (b, v, g, m) => { const h = new T.Object3D(); h.matrixAutoUpdate = false; h.off = [b, v]; const k = new T.Mesh(g, m); h.add(k); p.mesh.add(h); (p.zima ||= []).push(h); return k; };
    if (p.id % 4 && f.w < .125 && !/cien|policja|oskar/.test(d.id)) { const k = add(5, new T.Vector3(f.x, f.top - .088, f.z - .002), p.id % 3 ? G1.c : G1.p, this.mat(i)); k.scale.set(f.w + .005, .106, f.l + .007); k.rotation.x = -.2; }
    if (p.id % 2) { const n = d.W[4].elements; add(4, new T.Vector3(n[12], n[13] + .035, n[14] + .012), G1.s, this.mat((i + 3) % 8)); }
  }
};
const LU = {
  N: 22, P: [-1, 0, 1, 2, 3, 4, 4, 6, 7, 8, 4, 10, 11, 12, 1, 14, 15, 16, 1, 18, 19, 20], geo: {}, bin(s, C) { const a = atob(s), u = new Uint8Array(a.length); for (let i = 0; i < a.length; i++) u[i] = a.charCodeAt(i); return C ? new C(u.buffer) : u; },
  // kto to jest: jawne o.av, a dla starych zapisów i strojów stały wybór z cech
  who(o) {
    if (o.av && LUDZIE_D.p[o.av]) return o.av; if (o.cap === '#1b2c44') return 'policja'; const s = JSON.stringify([o.skin, o.hair, o.top, o.legs, o.hs]); let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    const F = o.long || ['long', 'bob', 'bun', 'pony', 'beaniel'].includes(o.hs), dark = o.skin === SKIN[3] || o.skin === SKIN[4], L = F ? ['lena', 'sonia', 'marta', 'iza'] : dark ? ['marek', 'oskar', 'cien'] : ['kuba', 'jin', 'adam']; return L[h % L.length];
  },
  model(id) {
    if (this.geo[id]) return this.geo[id]; const d = LUDZIE_D.p[id], b = this.bin(d.b, Float32Array), N = this.N, inv = new Float32Array(N * 12), loc = new Float32Array(N * 3), q = new T.Matrix4(), W = [];
    for (let i = 0; i < N; i++) { const m = new T.Matrix4().set(...b.subarray(i * 12, i * 12 + 12), 0, 0, 0, 1), p = this.P[i], v = new T.Vector3().setFromMatrixPosition(m); W.push(m); const e = q.copy(m).invert().elements; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) inv[i * 12 + r * 4 + c] = e[c * 4 + r]; if (p >= 0) { v.applyMatrix4(q.copy(W[p]).invert()); v.toArray(loc, i * 3); } }
    const lod = d.l.map(([n, t, v, ix]) => {
      const u = this.bin(v), at = (r, k) => { const a = new Uint8Array(n * k); for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) a[i * k + j] = u[(r + j) * n + i]; return a; }, g = new T.BufferGeometry(), p = new Int16Array(at(0, 6).buffer), P = new Float32Array(n * 3), uv = new Uint16Array(at(6, 4).buffer), nr = new Int8Array(at(10, 3).buffer), Nn = new Int8Array(n * 4), cl = at(21, 2), K = new Uint8Array(n * 4);
      for (let i = 0; i < n * 3; i++) P[i] = p[i] / 15000; for (let i = 0; i < n; i++) { uv[i * 2 + 1] = 65535 - uv[i * 2 + 1]; for (let j = 0; j < 3; j++) Nn[i * 4 + j] = nr[i * 3 + j]; if (cl[i * 2]) K[i * 4 + cl[i * 2] - 1] = 255; K[i * 4 + 3] = cl[i * 2 + 1]; }
      g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Nn, 4, true)); g.setAttribute('uv', new T.BufferAttribute(uv, 2, true)); g.setAttribute('skinIndex', new T.BufferAttribute(at(13, 4), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(at(17, 4), 4, true)); g.setAttribute('kl', new T.BufferAttribute(K, 4, true)); g.setIndex(new T.BufferAttribute(this.bin(ix, Uint16Array), 1)); g.boundingSphere = new T.Sphere(new T.Vector3(0, .9, 0), 1.5); g.boundingBox = new T.Box3(new T.Vector3(-1, 0, -1), new T.Vector3(1, 1.9, 1)); return g;
    });
    return this.geo[id] = { lod, inv, loc, f: d.f, hip: W[0].elements[13], c: d.c, W, id };
  },
  mat(id, tint) {
    const m = new T.MeshStandardMaterial({ map: TEX['os_' + id], normalMap: TEX['os_' + id + '_n'], normalScale: new T.Vector2(.9, .9), roughness: .86, metalness: 0, envMapIntensity: .75, alphaTest: .42 }), U = { lB: { value: [] }, lT: { value: [] } };
    for (let i = 0; i < 4; i++) { const c = LUDZIE_D.p[id].c[i], t = tint?.[i]; U.lB.value.push(new T.Vector3(...new T.Color().setRGB(...c, T.SRGBColorSpace).toArray())); const q = t ? new T.Color(t) : null; U.lT.value.push(q ? new T.Vector4(q.r, q.g, q.b, 1) : new T.Vector4(0, 0, 0, 0)); }
    m.userData.U = U; m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 kl;varying vec4 vKl;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvKl=kl;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vKl;uniform vec3 lB[4];uniform vec4 lT[4];
vec3 lTint(vec3 c,vec3 b,vec4 t,float k,float tol,float ex){if(t.w*k<.01)return c;vec3 L=vec3(.3,.59,.11);float l=dot(c,L)/max(dot(b,L),.002);vec3 a=sqrt(c),d=sqrt(b);float e=distance(a/(a.r+a.g+a.b+.08),d/(d.r+d.g+d.b+.08));float w=1.-smoothstep(tol*.6,tol,e);w*=1.-smoothstep(5.,9.,l);return mix(c,t.rgb*min(pow(l,ex),2.6),w*k);}`).replace('#include <map_fragment>', `#include <map_fragment>
diffuseColor.rgb=lTint(diffuseColor.rgb,lB[0],lT[0],vKl.x,.13,.85);diffuseColor.rgb=lTint(diffuseColor.rgb,lB[1],lT[1],vKl.y,.2,.85);diffuseColor.rgb=lTint(diffuseColor.rgb,lB[2],lT[2],vKl.z,.2,.85);diffuseColor.rgb=lTint(diffuseColor.rgb,lB[3],lT[3],smoothstep(.15,.7,vKl.w),.3,.6);`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(.56,roughnessFactor,clamp(vKl.x+vKl.y+vKl.w,0.,1.));');
    }; m.customProgramCacheKey = () => 'ludzie'; return m;
  },
  q: null, clip(k, f) { const a = LUDZIE_D.a[k]; return a[f ? 'f' : 'm'] || a.m; },
  // dodaj klip do pozy z wagą; u = faza 0..1
  add(o, c, u, w, first) {
    const Q = this.q ||= this.bin(LUDZIE_D.q, Int16Array), n = c[1], N = this.N, x = (u - Math.floor(u)) * n, i = Math.floor(x) % n, j = (i + 1) % n, f = x - Math.floor(x), A = c[0] + i * N * 4, B = c[0] + j * N * 4, k0 = (1 - f) * w / 32767, k1 = f * w / 32767, R = c[0] + n * N * 4;
    for (let b = 0; b < N * 4; b += 4) { let a0 = Q[A + b], a1 = Q[A + b + 1], a2 = Q[A + b + 2], a3 = Q[A + b + 3], b0 = Q[B + b], b1 = Q[B + b + 1], b2 = Q[B + b + 2], b3 = Q[B + b + 3], s = a0 * b0 + a1 * b1 + a2 * b2 + a3 * b3 < 0 ? -k1 : k1; a0 = a0 * k0 + b0 * s; a1 = a1 * k0 + b1 * s; a2 = a2 * k0 + b2 * s; a3 = a3 * k0 + b3 * s; if (first) { o[b] = a0; o[b + 1] = a1; o[b + 2] = a2; o[b + 3] = a3; } else { const g = o[b] * a0 + o[b + 1] * a1 + o[b + 2] * a2 + o[b + 3] * a3 < 0 ? -1 : 1; o[b] += a0 * g; o[b + 1] += a1 * g; o[b + 2] += a2 * g; o[b + 3] += a3 * g; } }
    for (let r = 0; r < 3; r++) { const v = (Q[R + i * 3 + r] * (1 - f) + Q[R + j * 3 + r] * f) / 8000 * w; o[88 + r] = first ? v : o[88 + r] + v; }
  },
  rank() { if (this.rt === G.time && this.rn === G.people.length) return; this.rt = G.time; this.rn = G.people.length; const L = G.people.filter(p => !p.hidden && !p.hid0); for (const p of L) p.cd0 = p === G.player ? 0 : dist2(p, G.cam) * (CROWD.seen(p.x, p.z, 3) ? 1 : 3) * (p.n?.go ? .45 : 1); L.sort((a, b) => a.cd0 - b.cd0).forEach((p, i) => { p.rk = i; }); }
};
class LSkel extends T.Skeleton {
  constructor() { const b = [], v = []; for (let i = 0; i < LU.N; i++) { b.push(LSkel.B); v.push(LSkel.I); } super(b, v); this.dirty = true; }
  update() { if (this.dirty && this.boneTexture) { this.boneTexture.needsUpdate = true; this.dirty = false; } }
}
LSkel.B = new T.Bone(); LSkel.I = new T.Matrix4();
{
  const N = LU.N, WQ = new Float32Array(N * 4), WP = new Float32Array(N * 3), OV = new Array(N).fill(null), AIM = new Array(N).fill(null), q1 = new T.Quaternion(), q2 = new T.Quaternion(), v1 = new T.Vector3(), v2 = new T.Vector3(), M = new T.Matrix4(), pose = new Float32Array(91), X = new T.Vector3(1, 0, 0), eu = new T.Euler();
  const PQ = Array.from({ length: N }, () => new T.Quaternion()), PA = Array.from({ length: N }, () => [0, 0, 0, 1]); // te same obiekty w każdej klatce, zamiast nowych
  const turn = (b, x, y, z) => { (OV[b] ||= PQ[b].identity()).multiply(q2.setFromEuler(eu.set(x, y, z))); }, aim = (b, x, y, z, w = 1) => { const a = AIM[b] = PA[b]; a[0] = x; a[1] = y; a[2] = z; a[3] = w; };
  const S1 = 2, S2 = 3, HD = 5, LA = 7, LF = 8, RA = 11, RF = 12, LT = 14, LC = 15, RT = 18, RC = 19;
  Person.prototype.setOutfit = function (o) {
    if (this.mesh) { scene.remove(this.mesh); this.mesh.skeleton.dispose(); this.mesh.material.dispose(); } if (/^(ped|uczen|dziecko)$/.test(this.kind) && !this.md && G.player && G.player !== this && LU.who(o) === G.player.av) { const A = ['marek', 'kuba', 'jin', 'oskar', 'adam', 'lena', 'sonia', 'marta'].filter(k => k !== G.player.av); o = { ...o, av: A[(performance.now() | 0) % A.length] }; } /* przechodzień nie może być klonem gracza */ this.outfit = o; const id = this.av = LU.who(o), d = this.md = LU.model(id), own = o.n && o.price > 0, tint = [o.t1 || own && o.top, o.t2 || own && o.legs, o.t3 || own && o.shoe, o.t4].map(c => /^#[0-9a-f]{6}$/i.test(c || '') ? c : null);
    const m = this.mesh = new T.SkinnedMesh(d.lod[0], LU.mat(id, tint)); m.bindMode = 'detached'; m.bind(new LSkel(), new T.Matrix4()); m.castShadow = true; m.receiveShadow = true; m.rotation.order = 'YXZ'; m.boundingSphere = d.lod[0].boundingSphere; m.frustumCulled = true; this.b = {}; for (const [n] of BONES) { const h = this.b[n] = new T.Object3D(); m.add(h); } const h = this.b.spine; h.matrixAutoUpdate = false; h.off = [S2, new T.Vector3(0, 1.1, 0)]; this.b.fR.matrixAutoUpdate = false; this.b.fR.off = [13, new T.Vector3().setFromMatrixPosition(d.W[13])]; this.tel = null; this.cl = null; this.ct = this.fa = this.acc = 0; this.k0 = new Float32Array(91); this.k1 = new Float32Array(91); this.age = 9; this.zima = null; if (/^(ped|uczen|dziecko)$/.test(this.kind) || o.czapka) CZAPKI.daj(this, d); scene.add(m);
  };
  Person.prototype.remove = function () { scene.remove(this.mesh); this.mesh.skeleton.dispose(); this.mesh.material.dispose(); const i = G.people.indexOf(this); if (i >= 0) G.people.splice(i, 1); this.gone = true; };
  Person.prototype.pick = function (air) {
    const v = this.v, i = (this.pose ?? this.id) % 5, e = this.emo; if (this.sit) return 'sit'; if (this.down) return 'idle'; if (air) return 'air'; if (e) return e.k === 'taniec' ? ['dance', 'dance2', 'dance3'][this.id % 3] : e.k === 'fala' ? 'cheer' : e.k === 'brawo' ? 'clap' : 'wave'; if (v > .35) return 'loco'; if (this.fear || this.carry || this.punch > 0 || this.kick > 0) return 'idle'; if (this.wave > 0) return 'wave'; if (this.mad > 0) return 'angry'; if (this.talkT > 0) return this.id & 1 ? 'talk' : 'talk2'; if (this.kind === 'foe' && this.alert) return 'idle2';
    if (this.kind === 'player') return this.stT > 9 && this.stT % 26 > 21.3 && !G.cine ? 'look' : 'idle'; return i === 1 ? 'text' : i === 2 ? 'idle2' : i === 3 ? 'idle' : i === 4 ? (this.kind === 'ped' && !(this.id % 2) ? 'phone' : 'idle2') : 'idle';
  };
  const przypnij = (h, O) => { if (h.children.length) { h.matrix.fromArray(O, h.off[0] * 16).multiply(M.makeTranslation(h.off[1])); h.matrixWorldNeedsUpdate = true; } };
  Person.prototype.sync = function (dt) {
    if (!LU.said && typeof HUD !== 'undefined') { LU.said = 1; const s = HUD.say, t = p => { if (p) p.talkT = 4; }; HUD.say = function (w, x) { t(G.people.find(p => p.name === w) || (w === 'Ty' || w === G.nick ? G.player : null)); return s.apply(this, arguments); }; const b = BUB.show; BUB.show = function (p) { t(p); return b.apply(this, arguments); }; }
    LU.rank(); const m = this.mesh, me = this === G.player, cd = dist2(this, G.cam), was = m.visible; m.visible = !this.hidden && !this.hid0 && !this.near && cd < (touch ? G.cine || G.poscig ? 45 : 85 : 115) && (me || cd > 1.25 || !!G.room) && ((this.rk ?? 0) < (touch ? 11 : 24) || cd < (touch ? 7 : 14)) && (!touch || me || cd < 4 || CROWD.kadr(this.x, this.z, 1.6));
    if (this.emo && ((this.emo.t -= dt) < 0 || this.v > 1.4)) this.emo = null; if (this.wave > 0) this.wave -= dt; if (this.hitT > 0) this.hitT -= dt; if (this.talkT > 0) this.talkT -= dt; if (this.punch > 0) this.punch -= dt * 3.4; if (this.kick > 0) this.kick -= dt * 3; this.stT = this.v < .35 ? (this.stT || 0) + dt : 0;
    const lod = G.room === 'lod' && LOD.naLodzie(this), v = this.v, r1 = lod ? .62 : smooth(1.75, 3.1, v), r2 = lod ? 0 : smooth(3.4, 6, v), d = this.md, f = d.f; const wk = LU.clip(!f && this.id % 3 === 1 ? 'walk2' : 'walk', f), rn = LU.clip('run', f), sp = LU.clip('sprint', f), ww = (1 - r1), wr = r1 * (1 - r2), ws = r1 * r2, st = (wk[3] * ww + rn[3] * wr + sp[3] * ws) * d.hip / .9 * (lod ? 2.3 : 1); if (v > .2) this.phase += dt * 6.2832 * v / st; this.acc += dt; this.age++;
    if (!m.visible) return; const far = this.far = cd > (this.far ? 13 : 15) && !(camera.fov < 30 && cd < 26), g = d.lod[+far]; if (m.geometry !== g) m.geometry = g; m.castShadow = cd < (me ? 40 : touch ? 11 : 20); this.gy = groundY(this.x, this.z); m.position.set(this.x, this.y, this.z); m.rotation.set(0, this.h, 0);
    if (!this.sit && cd < 60) { const a = clamp(1 - (this.y - this.gy) * .5, .3, 1), t = this.down ? smooth(0, .45, this.downT) : 0; if (t) CROWD.shade(this.x - Math.sin(this.h) * .8 * t, this.gy + .04, this.z - Math.cos(this.h) * .8 * t, this.h, 1, 2); else CROWD.shade(this.x, this.gy + .04, this.z, this.h, .8 * a, .7 * a); }
    if (G.room === 'bas') BAS.woda(this, m); else if (this.lina && G.room === 'sil') m.rotation.x = -.24 - (this.ciag || 0) * .2; if (lod) { m.position.y += .055; m.rotation.z = v > .35 ? Math.sin(this.phase) * .13 : 0; } const td = this.down ? smooth(0, .5, this.downT) : 0; if (td) { m.rotation.x = -1.5 * td; m.position.y += .13 * td; }
    const ev = me ? 1 : cd > 7 && !G.cine && !CROWD.seen(this.x, this.z, 3) ? 8 : touch ? cd < 6.5 ? 1 : cd < 14 ? 2 : cd < 28 ? 3 : 5 : cd < 11 ? 1 : cd < 26 ? 2 : cd < 50 ? 3 : 5; if (was && this.age < ev && this.cl) return; this.age = 0; const step = Math.min(this.acc, .3); this.acc = 0;
    const air = !this.sit && !this.down && this.y > this.gy + .16 && this.vy !== 0, k = this.pick(air); if (k !== this.cl) { if (this.cl) { this.k0.set(this.k1); this.fa = 1; } this.cl = k; this.ct = k === 'wave' || k === 'look' || !this.id0 && (this.id0 = 1, 0) ? 0 : k === 'loco' ? 0 : (this.id * .377) % 1 * 5; } if (!this.still) this.ct += step;
    if (k === 'loco') { const u = this.phase / 6.2832; let one = true; if (ww > .01) { LU.add(pose, wk, u, ww, one); one = false; } if (wr > .01) { LU.add(pose, rn, u, wr, one); one = false; } if (ws > .01) LU.add(pose, sp, u, ws, one); } else if (k === 'air') LU.add(pose, sp, .12, 1, true); else { const c = LU.clip(k, f); LU.add(pose, c, this.ct / c[2] * (k === 'idle' ? .9 + this.id % 7 * .03 : 1), 1, true); }
    if (this.fa > 0) { this.fa = Math.max(0, this.fa - step / (k === 'loco' || this.cl === 'idle' ? .2 : .3)); const a = this.fa * this.fa * (3 - 2 * this.fa), K = this.k0; for (let b = 0; b < 88; b += 4) { const s = K[b] * pose[b] + K[b + 1] * pose[b + 1] + K[b + 2] * pose[b + 2] + K[b + 3] * pose[b + 3] < 0 ? -a : a; for (let j = 0; j < 4; j++) pose[b + j] = pose[b + j] * (1 - a) + K[b + j] * s; } for (let j = 88; j < 91; j++) pose[j] = pose[j] * (1 - a) + K[j] * a; }
    for (let b = 0; b < 88; b += 4) { const l = 1 / Math.hypot(pose[b], pose[b + 1], pose[b + 2], pose[b + 3]); pose[b] *= l; pose[b + 1] *= l; pose[b + 2] *= l; pose[b + 3] *= l; } this.k1.set(pose);
    // nakładki: patrzenie, noszenie, ciosy
    OV.fill(null); AIM.fill(null); if (this.kind === 'ped') CROWD.react(this, this.b, step); if (Math.abs(this.lk || 0) > .02) { turn(S2, 0, this.lk * .25, 0); turn(HD, 0, this.lk * .6, 0); } if (this.hitT > 0) turn(S1, .35, 0, 0); if (lod && v > .35) { turn(S1, .32, 0, Math.sin(this.phase) * .1); turn(HD, -.22, 0, 0); }
    if (this.ply && G.room === 'bas') BAS.rece(this, aim, turn, { LA, RA, LF, RF, HD });
    if (this.lina && G.room === 'sil') { const k = this.ciag || 0; aim(LA, .1, -.3 - k * .1, .95); aim(RA, -.2, -.3, .9); aim(LF, -.12, .06 + k * .2, 1 - k * .3); aim(RF, .1, .04 + k * .2, 1 - k * .3); }
    if (this.maluje) KOSM.rece(this, aim, { LA, RA, LF, RF, d });
    if (this.carry) { aim(LA, .1, -.8, .5); aim(RA, -.1, -.8, .5); aim(LF, -.05, .02, 1); aim(RF, .05, .02, 1); }
    if (this.fear) { const w = Math.sin(G.time * 9 + this.id) * .05; aim(LA, .75, .45 + w, .35); aim(RA, -.75, .45 - w, .35); aim(LF, -.1, 1, .1); aim(RF, .1, 1, .1); turn(S2, .15, 0, 0); }
    if (this.jump > 0) { turn(S1, .3, 0, 0); aim(LA, .8, .1, .4, .8); aim(RA, -.8, .1, .4, .8); } if (this.mad > 0) { aim(RA, -.45, .2, .8); aim(RF, .1, 1, .5 + Math.sin(G.time * 13) * .45); }
    if (this.punch > 0) { const q = Math.sin(clamp(this.punch, 0, 1) * Math.PI), s = this.pside ? 1 : -1, A = s > 0 ? LA : RA, F = s > 0 ? LF : RF, A2 = s > 0 ? RA : LA, F2 = s > 0 ? RF : LF; turn(S1, .12, -s * q * .55, 0); aim(A2, -s * .2, -.85, .35, .9); aim(F2, s * .25, .75, .6, .9); aim(A, s * .15 * (1 - q), lerp(-.8, -.05, q), lerp(.3, 1, q)); aim(F, -s * .2, lerp(.8, .05, q), lerp(.6, 1, q)); }
    if (this.kick > 0) { const q = Math.sin(clamp(this.kick, 0, 1) * Math.PI); aim(RT, -.05, lerp(-1, -.3, q), q, q); aim(RC, -.05, lerp(-1, -.35, q), q, q); turn(S1, -.12 * q, 0, 0); }
    if (td) { aim(LA, .9, -.45, .1, td); aim(RA, -.8, .1, .1, td); aim(LF, .7, -.2, .3, td); aim(RF, -.5, .8, .1, td); aim(LT, .2, -.95, .25, td); aim(LC, .1, -1, -.25, td); aim(RT, -.15, -1, .05, td); turn(HD, 0, .5 * td, 0); }
    // kinematyka i macierze skóry
    const P = LU.P, L = d.loc, I = d.inv, O = m.skeleton.boneMatrices, hr = d.hip / (f ? .92 : .9);
    for (let b = 0; b < N; b++) {
      const p = P[b], i = b * 4; if (p < 0) { q1.set(pose[0], pose[1], pose[2], pose[3]); WP[0] = pose[88] * hr; WP[1] = pose[89] * hr; WP[2] = pose[90] * hr; } else { const pi = p * 4; q1.set(WQ[pi], WQ[pi + 1], WQ[pi + 2], WQ[pi + 3]); v1.set(L[b * 3], L[b * 3 + 1], L[b * 3 + 2]).applyQuaternion(q1); WP[b * 3] = WP[p * 3] + v1.x; WP[b * 3 + 1] = WP[p * 3 + 1] + v1.y; WP[b * 3 + 2] = WP[p * 3 + 2] + v1.z; q1.multiply(q2.set(pose[i], pose[i + 1], pose[i + 2], pose[i + 3])); }
      if (OV[b]) q1.premultiply(OV[b]); if (this.fc && (b === HD || b === 4)) q1.normalize().slerp(b === HD ? d.rq : d.rn, this.fc * (b === HD ? 1 : .7)); const a = AIM[b]; if (a) { v1.copy(X).applyQuaternion(q1); v2.set(a[0], a[1], a[2]).normalize(); q2.setFromUnitVectors(v1, v2); if (a[3] < 1) q2.slerp(LSkel.Q, 1 - a[3]); q1.premultiply(q2); } q1.normalize(); WQ[i] = q1.x; WQ[i + 1] = q1.y; WQ[i + 2] = q1.z; WQ[i + 3] = q1.w;
      const x = q1.x, y = q1.y, z = q1.z, w = q1.w, r0 = 1 - 2 * (y * y + z * z), r1 = 2 * (x * y - z * w), r2 = 2 * (x * z + y * w), r3 = 2 * (x * y + z * w), r4 = 1 - 2 * (x * x + z * z), r5 = 2 * (y * z - x * w), r6 = 2 * (x * z - y * w), r7 = 2 * (y * z + x * w), r8 = 1 - 2 * (x * x + y * y), n = b * 12, o = b * 16;
      for (let c = 0; c < 4; c++) { const A = I[n + c], B = I[n + 4 + c], C = I[n + 8 + c], t = c === 3 ? 1 : 0; O[o + c * 4] = r0 * A + r1 * B + r2 * C + t * WP[b * 3]; O[o + c * 4 + 1] = r3 * A + r4 * B + r5 * C + t * WP[b * 3 + 1]; O[o + c * 4 + 2] = r6 * A + r7 * B + r8 * C + t * WP[b * 3 + 2]; O[o + c * 4 + 3] = t; }
    }
    if (this.fc) { const c = Math.cos(this.h), s = Math.sin(this.h), hx = WP[HD * 3], hz = WP[HD * 3 + 2]; (this.hp3 ||= new T.Vector3()).set(this.x + hx * c + hz * s, this.y + WP[HD * 3 + 1], this.z - hx * s + hz * c); } else this.hp3 = null; m.skeleton.dirty = true; const tl = (k === 'text' || k === 'phone') && !this.fa; if (tl && !this.tel) { const t = this.tel = new T.Mesh(Person.telG ||= new T.BoxGeometry(.07, .145, .009), Person.telM ||= new T.MeshStandardMaterial({ color: '#0c0d10', roughness: .22 })); this.b.fR.add(t); } if (this.tel) { this.tel.visible = tl; if (tl) LU.telAt(this, k); }
    if (lod || this.pz?.visible) RAD.plozy(this, O); if (this.zima) for (const h of this.zima) h.visible = cd < (touch ? 17 : 34); przypnij(this.b.spine, O); przypnij(this.b.fR, O); if (this.zima) for (const h of this.zima) przypnij(h, O); if (this.prez) przypnij(this.prez, O);
  };
  LSkel.Q = new T.Quaternion();
  // telefon leży w dłoni: oś kości dłoni wskazuje palce
  LU.telAt = (p, k) => { const W = p.md.W[13], t = p.tel; if (t.av === p.av + k) return; t.av = p.av + k; const e = W.elements; t.quaternion.setFromRotationMatrix(M.extractRotation(W)); const ax = i => v1.set(e[i * 4], e[i * 4 + 1], e[i * 4 + 2]); t.position.copy(ax(0)).multiplyScalar(.09); t.position.add(ax(1).multiplyScalar(LU.ty ?? -.03)); t.quaternion.multiply(q1.setFromEuler(eu.set(LU.r?.[0] ?? 0, LU.r?.[1] ?? 0, LU.r?.[2] ?? 1.57))); };
}
// przechodnie: stonowane, zimowe kolory
{ const C1 = ['#6b2a22', '#8a5a2c', '#3f5c3a', '#2f5560', '#2f4470', '#4a3c55', '#b9b1a0', '#5c6066', '#24262b', '#7c6a4c', '#39454f'], C2 = ['#23272e', '#33425a', '#4a4436', '#5b4a38', '#6f7a88', '#1b1d21', '#4b5a78'], A = ['marek', 'lena', 'jin', 'sonia', 'adam', 'marta', 'stefan', 'iza', 'kuba', 'cien', 'lena', 'oskar', 'marta', 'adam', 'sonia']; pedPool.forEach((o, i) => { o.av = A[i % A.length]; if (i % 7) o.t1 = C1[(i * 5 + (i / 15 | 0) * 3) % C1.length]; if (i % 4) o.t2 = C2[(i * 3 + (i / 15 | 0)) % C2.length]; }); }
