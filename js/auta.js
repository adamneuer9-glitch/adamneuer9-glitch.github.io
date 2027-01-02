/* ---- realistyczne auta: nadwozia z modeli, lakier i światła sterowane maskami ---- */
const WOZ = {
  of: { taxi: 'lux', policja: 'sedan', gti: 'kompakt', rajd: 'sedan', zubrp: 'suv', baron: 'lux', osar: 'sport', szer: 'sport' }, m: {}, mats: {},
  // z: szyba tylna dół/góra, przednia góra/dół; h: maska, b: linia okien
  dim: { kompakt: { L: 3.97, W: 1.74, H: 1.5, hood: .98, trunk: 1.0, cab: [-1.78, -1.5, .06, .72] }, sedan: { L: 4.7, W: 1.8, H: 1.42, hood: .98, trunk: 1.06, cab: [-1.85, -1.12, .4, 1.1] }, lux: { L: 4.7, W: 1.78, H: 1.42, hood: .98, trunk: 1.05, cab: [-1.82, -1.18, .37, 1.06] }, sport: { L: 4.5, W: 1.92, H: 1.2, hood: .84, trunk: .95, cab: [-1.76, -.88, .2, .86] }, suv: { L: 4.62, W: 2.0, H: 1.82, hood: 1.33, trunk: 1.34, cab: [-2.1, -1.85, .56, 1.05] }, van: { L: 5.12, W: 1.96, H: 2.22, hood: 1.24, trunk: 1.2, cab: [-2.55, -2.4, 1.06, 1.78] } },
  model(type) {
    const k = this.of[type] || type; if (this.m[k]) return this.m[k]; const D = AUTA_D.t[k], bin = (s, A) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new A(u.buffer); };
    this.bin = bin; const half = (g, ns) => { // druga połowa auta to odbicie pierwszej
      const p = bin(g.p, Int16Array), n = bin(g.n, Int8Array), u = bin(g.u, Uint16Array), I = bin(g.i, Uint16Array), N = p.length / 3, P = new Float32Array(N * 6), M = new Float32Array(N * 6), U = new Float32Array(N * 4), J = new Uint16Array(I.length * 2);
      for (let i = 0; i < N; i++) for (const s of [0, 1]) { const j = i + s * N, f = s ? -1 : 1; for (let e = 0; e < 3; e++) { P[j * 3 + e] = p[i * 3 + e] / 8192 * (e ? 1 : f); M[j * 3 + e] = n[i * 3 + e] / 127 * (e ? 1 : f); } U[j * 2] = u[i * 2] / 65535; U[j * 2 + 1] = 1 - u[i * 2 + 1] / 65535; } J.set(I); for (let i = 0; i < I.length; i += 3) { J[I.length + i] = I[i] + N; J[I.length + i + 1] = I[i + 2] + N; J[I.length + i + 2] = I[i + 1] + N; }
      return { P, M, U, J, ns: ns * 3, half: I.length };
    };
    const A = half(D.a, D.ns), B = half(D.b, D.ns1), ex = this.extras(k, D), geo = (a, x) => { const g = new T.BufferGeometry(), n = a.P.length / 3, cat = (u, v) => { const r = new Float32Array(u.length + v.length); r.set(u); r.set(v, u.length); return r; }, J = new Uint16Array(a.J.length + x.J.length); J.set(a.J); x.J.forEach((i, j) => J[a.J.length + j] = i + n); g.setAttribute('position', new T.BufferAttribute(cat(a.P, x.P), 3)); g.setAttribute('normal', new T.BufferAttribute(cat(a.M, x.M), 3)); g.setAttribute('uv', new T.BufferAttribute(cat(a.U, x.U), 2)); g.setIndex(new T.BufferAttribute(J, 1)); return g; };
    const wh = this.wheel(k, D.wr); return this.m[k] = { k, D, body: geo(A, ex), low: geo(B, this.extras(k, D, 1)), A, B, ...wh, ax: D.ax };
  },
  // lusterka i tablice dołożone do tej samej siatki
  extras(k, D, lo) {
    const P = [], M = [], U = [], J = [], sw = i => [(8 + i * 20) / 1024, 8 / 1024], add = (g, uv) => { g = g.index ? g : g; const n = P.length / 3, p = g.attributes.position, q = g.attributes.normal, t = g.attributes.uv; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); M.push(q.getX(i), q.getY(i), q.getZ(i)); const w = uv ? uv : [t.getX(i), t.getY(i)]; U.push(...w); } for (const i of g.index.array) J.push(i + n); };
    const [mx, mz, my] = D.ex.m, big = k === 'van' ? 1.5 : k === 'suv' ? 1.18 : 1;
    for (const s of [-1, 1]) { const g = new T.SphereGeometry(1, lo ? 6 : 14, lo ? 5 : 10), p = g.attributes.position, q = (v, e) => Math.sign(v) * Math.abs(v) ** e; for (let i = 0; i < p.count; i++) { const x = q(p.getX(i), .7), y = q(p.getY(i), .7), z = p.getZ(i); p.setXYZ(i, x * .105, y * .066 * (big > 1.3 ? 1.5 : 1), (z < 0 ? Math.max(z, -.28) : z) * .085); } g.scale(big, big, 1); g.computeVertexNormals(); g.rotateY(-s * .16); g.translate(s * (mx + .075 + .06 * big), my + .035, mz); add(g, sw(1)); const f = new T.CircleGeometry(1, lo ? 6 : 18), fp = f.attributes.position; for (let i = 0; i < fp.count; i++) fp.setXY(i, q(fp.getX(i), .7) * .088 * big, q(fp.getY(i), .7) * .052 * big * (big > 1.3 ? 1.5 : 1)); f.rotateY(Math.PI - s * .16); f.translate(s * (mx + .075 + .06 * big), my + .035, mz - .0265); add(f, sw(3)); const a = new T.BoxGeometry(.13, .035, .05); a.rotateZ(s * .25); a.translate(s * (mx + .02), my, mz + .02); add(a, sw(0)); }
    for (const e of ['f', 'b']) { const [y, z0, z1] = D.ex[e], s = e === 'f' ? 1 : -1, g = new T.PlaneGeometry(.52, .114), p = g.attributes.position, t = g.attributes.uv; for (let i = 0; i < 4; i++) { const up = p.getY(i) > 0; p.setXYZ(i, p.getX(i) * s, y + p.getY(i), (up ? z1 : z0) * s); t.setXY(i, (140.5 + t.getX(i) * 141) / 1024, (4 + 32 * t.getY(i)) / 1024); } g.computeVertexNormals(); add(g); }
    if (k === 'lux' || k === 'sedan') { /* antena-płetwa */ const g = new T.ConeGeometry(.03, .06, 8, 1); g.scale(.5, 1, 2.2); g.translate(0, D.H + .015, -.95); add(g, sw(1)); }
    return { P, M, U, J };
  },
  // opona z profilu, felga z modelu, tarcza hamulcowa
  wheel(k, wr) {
    const w = { suv: .25, van: .225, sport: .25 }[k] || .215, rr = { sport: .75, lux: .74, sedan: .70, kompakt: .67, suv: .66, van: .62 }[k], h = w / 2, P = [], N = [], K = [], tri = (g, c) => { g = g.index ? g.toNonIndexed() : g; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) K.push(...(typeof c === 'function' ? c(g.attributes.position, i) : c)); };
    const pr = [[rr - .02, -h * .72], [rr + .01, -h * .93], [rr + .10, -h * 1.02], [.90, -h], [.965, -h * .88], [.99, -h * .72], [1, -h * .35], [1, h * .35], [.99, h * .72], [.965, h * .88], [.90, h], [rr + .10, h * 1.02], [rr + .01, h * .93], [rr - .02, h * .72]].map(([r, y]) => new T.Vector2(r * wr, y));
    tri(new T.LatheGeometry(pr, 32).rotateZ(-Math.PI / 2), (p, i) => { const r = Math.hypot(p.getY(i), p.getZ(i)) / wr, a = r > .985 ? .016 : r > .93 ? .026 : .021; return [a, a, a * 1.05]; });
    const R = AUTA_D.rim, bp = this.bin(R.p, Int16Array), bn = this.bin(R.n, Int8Array), bc = this.bin(R.c, Uint8Array), I = this.bin(R.i, Uint16Array), dark = k === 'sport' ? .13 : k === 'van' ? .45 : k === 'suv' ? .5 : 1, s = wr * (rr + .015), sx = Math.min(s, h / .46);
    for (const i of I) { P.push(bp[i * 3] / 8192 * sx + .004, bp[i * 3 + 1] / 8192 * s, bp[i * 3 + 2] / 8192 * s); N.push(bn[i * 3] / 127, bn[i * 3 + 1] / 127, bn[i * 3 + 2] / 127); for (let e = 0; e < 3; e++) K.push((bc[i * 3 + e] / 255) ** 2.2 * dark); }
    tri(new T.CylinderGeometry(wr * rr * .80, wr * rr * .80, .02, 24).rotateZ(Math.PI / 2).translate(-h * .15, 0, 0), [.20, .20, .205]); tri(new T.CylinderGeometry(wr * rr * .98, wr * rr * .98, .01, 24).rotateZ(Math.PI / 2).translate(-h * .5, 0, 0), [.006, .006, .007]);
    const mk = (parts) => { const n = P.length, a = new Float32Array(n * parts.length), b = new Float32Array(n * parts.length), c = new Float32Array(n * parts.length); parts.forEach(([s, x], q) => { const o = q * n; for (let i = 0; i < n; i += 9) for (let v = 0; v < 3; v++) { const f = i + (s < 0 ? 2 - v : v) * 3, t = o + i + v * 3; a[t] = P[f] * s + x; a[t + 1] = P[f + 1]; a[t + 2] = P[f + 2]; b[t] = N[f] * s; b[t + 1] = N[f + 1]; b[t + 2] = N[f + 2]; c[t] = K[f]; c[t + 1] = K[f + 1]; c[t + 2] = K[f + 2]; } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); g.setAttribute('normal', new T.BufferAttribute(b, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; }, D = AUTA_D.t[k];
    const off = [1, 0].map(i => D.ax[i][2] - h - .012); return { wheel: mk([[1, 0]]), wR: mk([[-1, 0]]), rear: mk([[1, off[0]], [-1, -off[0]]]), wx: off[1], wr };
  },
  /* materiał: baza + maski (R lakier, G szkło, B światło) */
  shade(m, far) {
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, m.userData.U, { uSnow: SNOW, uNt: NIGHT }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCp=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vCp;uniform float uSnow,uNt,uPl,uCab,uDirt,uHot;uniform vec3 uPaint;uniform vec4 uL;uniform vec2 uB;uniform sampler2D uM;vec3 mk;float snC=0.,drt=0.;\n` + VN)
        .replace('#include <color_fragment>', `vec2 cuv=vMapUv;if(cuv.y<.0372&&cuv.x>.13)cuv.x+=uPl*.142578;mk=texture2D(uM,vMapUv).rgb;vec3 tx=texture2D(map,cuv).rgb;
if(uCab>.5&&mk.g>.7)discard;
#if defined(USE_INSTANCING_COLOR)
vec3 pc=vColor;
#else
vec3 pc=uPaint;
#endif
pc*=min(1.,.74/max(max(pc.r,max(pc.g,pc.b)),.01));
float fl=h21(floor(vCp.xz*900.)+floor(vCp.y*900.));diffuseColor.rgb=max(tx-mk.r*(1.-pc*(.95+.1*fl))*min(vec3(1.),tx/max(mk.r,.01)),0.);
float dn=vn(vCp.zy*vec2(3.,5.))*.6+vn(vCp.zy*17.)*.4;drt=uDirt*clamp(smoothstep(.78,.12,vCp.y+(dn-.5)*.5)*.75+smoothstep(-1.4,-2.3,vCp.z)*.18*dn,0.,.8)*(1.-mk.b*.7);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.29,.275,.25),drt*(.45+.55*dn));
if(uCab>.5&&!gl_FrontFacing){diffuseColor.rgb=mix(vec3(.03,.031,.034),vec3(.22,.22,.215),smoothstep(-.4,-.8,dot(normalize(vNormal),normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz)))*0.+step(.75,normalize(cross(dFdx(vCp),dFdy(vCp))).y*normalize(cross(dFdx(vCp),dFdy(vCp))).y)*.9*step(1.05,vCp.y));mk=vec3(0.);drt=1.;}`)
        .replace('#include <roughnessmap_fragment>', `float lm=dot(diffuseColor.rgb,vec3(.333));float chr=(1.-mk.r)*(1.-mk.g)*(1.-mk.b)*smoothstep(.42,.6,lm)*(1.-drt)*step(.04,vMapUv.y+step(vMapUv.x,.13));float roughnessFactor=mix(mix(mix(.62,.16,chr),.42,mk.r),.035,mk.g);roughnessFactor=mix(roughnessFactor,.9,drt);`)
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=max(chr*.95,max(mk.r*.28,smoothstep(.7,1.,mk.g)*.25))*(1.-drt);')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
float sU=dot(nonPerturbedNormal,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz)),sN=vn(vCp.xz*4.)*.55+vn(vCp.xz*13.)*.3+vn(vCp.zy*37.)*.15;
snC=uSnow*(1.-uHot)*step(.55,mk.r)*smoothstep(.78,.95,sU+(sN-.5)*.22)*smoothstep(.26,.62,sN+(vCp.y-1.05)*.55-smoothstep(.7,1.4,vCp.z)*.12);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.84,.90)*(.93+.1*sN),snC);roughnessFactor=mix(roughnessFactor,.85,snC);metalnessFactor*=1.-snC;normal=normalize(normal+snC*.22*(vec3(vn(vCp.xz*21.),vn(vCp.zx*19.),.5)-.5));`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{float amb=step(.30,tx.g)*step(tx.b,.25)*step(.6,tx.r),sd=vCp.x>0.?uB.x:uB.y;if(sd>.5&&mk.b>.3&&(vCp.z<0.?amb>.5:mk.b<.85))diffuseColor.rgb*=vec3(1.,.35,.03);if(vCp.z>0.){vec3 lc=mix(tx,vec3(1.,.42,.03),sd*step(mk.b,.85));totalEmissiveRadiance+=lc*smoothstep(.3,.7,mk.b)*mix(uL.x*mix(.55,1.,step(.85,mk.b)),2.6,sd*step(mk.b,.85));}else totalEmissiveRadiance+=mix(vec3(1.,.03,.02)*tx.r*(smoothstep(.3,.9,mk.b)*(uL.y+uL.z*3.2)+mk.b*uL.z*.5),vec3(1.,.36,.02)*sd*2.6,amb)*mk.b;}`)
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=max(mk.r,smoothstep(.2,.6,mk.g))*(1.-snC)*(1.-drt*.85);\n#endif');
    }; m.customProgramCacheKey = () => 'auto' + (far ? 'F' : ''); return m;
  },
  uni(color) { return { uPaint: { value: new T.Color(color) }, uL: { value: new T.Vector4(.9, .12, 0, 0) }, uB: { value: new T.Vector2() }, uPl: { value: 0 }, uCab: { value: 0 }, uDirt: { value: .8 }, uHot: { value: 0 }, uM: { value: null } }; },
  body(k, color, seed) { const m = new T.MeshPhysicalMaterial({ map: TEX['auto_' + k], clearcoat: 1, clearcoatRoughness: .035, envMapIntensity: 1.15 }), U = m.userData.U = this.uni(color); U.uM.value = TEX['auto_' + k + '_o']; U.uPl.value = seed % 6; U.uDirt.value = .45 + (seed * 7 % 5) * .11; return this.shade(m); },
  // trzy siatki kół w jednej, dla aut stojących i dalszych
  komplet(M) { const p = [], n = [], c = [], I = []; for (const [g, x, a] of [[M.wR, -M.wx, 0], [M.wheel, M.wx, 0], [M.rear, 0, 1]]) { const P = g.attributes.position, K = g.attributes.color, N = g.attributes.normal, b = p.length / 3, z = M.ax[a][0]; for (let i = 0; i < P.count; i++) { p.push(P.getX(i) + x, P.getY(i) + M.wr, P.getZ(i) + z); n.push(N.getX(i), N.getY(i), N.getZ(i)); c.push(K.getX(i), K.getY(i), K.getZ(i)); } if (g.index) for (const i of g.index.array) I.push(i + b); else for (let i = 0; i < P.count; i++) I.push(i + b); } const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(p, 3)); o.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); o.setAttribute('color', new T.Float32BufferAttribute(c, 3)); o.setIndex(I); return o; },
  kola(k, m, d) { if (!m.kpl) return; const v = Math.abs(k.speed), j = Math.abs(k.steer) < .06 && (v < .25 || d > (m.kpl.visible ? 21 : 23)) && !k.dead; if (j !== m.kpl.visible) { m.kpl.visible = j; for (const w of m.wheels) w.visible = !j; } },
  wmat() { if (this.wm) return this.wm; const m = this.wm = new T.MeshStandardMaterial({ vertexColors: true, envMapIntensity: 1.25 }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCp=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCp;\n' + VN).replace('#include <roughnessmap_fragment>', 'float lw=max(vColor.r,vColor.b),mt=smoothstep(.035,.09,lw),nw=vn(vCp.yz*22.);float roughnessFactor=mix(.88,.27,mt);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.225,.205),(1.-mt)*.22*nw+mt*.10*nw);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mt*.85;'); }; m.customProgramCacheKey = () => 'kolo'; return m; },
  /* oznakowanie na drzwiach: te same trójkąty boku, własna mapa */
  decal(type, low) {
    const D = this.dec ||= {}, id = type + (low ? 1 : 0); if (D[id]) return D[id]; const M = this.model(type), a = low ? M.B : M.A, P = [], N = [], U = [], y0 = .28, y1 = type === 'taxi' ? .96 : .98, z0 = -2.4, z1 = 2.4;
    for (const s of [0, a.half]) for (let i = 0; i < a.ns; i++) { if (!(i % 3) && Math.min(a.P[a.J[s + i] * 3 + 1], a.P[a.J[s + i + 1] * 3 + 1], a.P[a.J[s + i + 2] * 3 + 1]) > y1 - .01) { i += 2; continue; } const v = a.J[s + i], e = low ? .012 : .005, x = a.P[v * 3] + a.M[v * 3] * e, y = a.P[v * 3 + 1] + a.M[v * 3 + 1] * e, z = a.P[v * 3 + 2] + a.M[v * 3 + 2] * e; P.push(x, y, z); N.push(a.M[v * 3], a.M[v * 3 + 1], a.M[v * 3 + 2]); const u = (z - z0) / (z1 - z0); U.push(s ? u : 1 - u, (y - y0) / (y1 - y0)); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); return D[id] = g;
  },
  decMat(type) {
    const D = this.dm ||= {}; if (D[type]) return D[type]; const X = z => (2.4 - z) / 4.8 * 2048, S = 2048 / 4.8, t = canvasTex(2048, 300, (g, w, h) => { const Y = y => h - (y - .28) / ((type === 'taxi' ? .96 : .98) - .28) * h; g.clearRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle';
      if (type === 'policja') { const a = X(1.66), b = X(-1.98); g.fillStyle = '#123f9c'; g.fillRect(a, Y(.80), b - a, Y(.60) - Y(.80)); g.fillStyle = '#e8ecef'; g.fillRect(a, Y(.595), b - a, 7); g.fillRect(a, Y(.815), b - a, 5); g.font = '800 78px Archivo,Arial,sans-serif'; g.fillText('P O L I C J A', X(.0), Y(.70) + 3); g.font = '700 40px Archivo,Arial,sans-serif'; g.fillStyle = '#123f9c'; g.fillText('112', X(-1.75), Y(.885)); }
      else { const q = S * .055; for (let r = 0; r < 2; r++) for (let i = 0; i < 34; i++) if ((i + r) % 2 === 0) { g.fillStyle = '#15161a'; g.fillRect(X(.88) + i * q, Y(.74) + r * q, q + .5, q + .5); } g.fillStyle = '#15161a'; g.font = '800 88px Archivo,Arial,sans-serif'; g.fillText('TAXI', X(.40), Y(.52)); g.font = '600 38px Archivo,Arial,sans-serif'; g.fillText('PORT WILCZY  ·  nr 118', X(-.52), Y(.52)); } }, false);
    const m = new T.MeshStandardMaterial({ map: t, transparent: true, alphaTest: .35, roughness: .38, metalness: .05, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }); return D[type] = m;
  }
};
for (const k in WOZ.dim) TEX_LIST.push('auto_' + k, 'auto_' + k + '_o');
for (const k in CARS) { const d = WOZ.dim[WOZ.of[k] || k]; Object.assign(CARS[k], d, { cab: d.cab.slice(), wr: AUTA_D.t[WOZ.of[k] || k].wr }); }
// stonowane lakiery jak na prawdziwej ulicy
PAINT.splice(0, PAINT.length, '#8f1a16', '#e4e6e6', '#121418', '#1f4476', '#a8741a', '#1f4f4a', '#747b82', '#3b4046', '#571a26', '#b9bec2', '#1b2433', '#46523a');
carGeometry = type => { const M = WOZ.model(type); return { wheel: M.wheel, wr: M.wr, ax: [M.ax[1][0], M.ax[0][0]] }; };
carMesh = (type, color) => {
  const M = WOZ.model(type), c = CARS[type], o = new T.Group(), tilt = new T.Group(), nil = () => { const k = new T.Object3D(); k.geometry = null; return k; }; o.rotation.order = 'YXZ'; o.add(tilt); o.tilt = tilt; const mt = WOZ.body(M.k, color, ids + (color.charCodeAt?.(2) || 0)); o.U = mt.userData.U; o.paint = mt;
  o.body = new T.Mesh(M.body, mt); o.body.castShadow = o.body.receiveShadow = true; tilt.add(o.body); o.glass = nil(); o.det = nil(); o.head = nil(); o.tail = nil(); o.wheels = [];
  for (const [g, x, a] of [[M.wR, -M.wx, 0], [M.wheel, M.wx, 0], [M.rear, 0, 1]]) { const w = new T.Mesh(g, WOZ.wmat()); w.castShadow = true; w.position.set(x, M.wr, M.ax[a][0]); w.rotation.order = 'YXZ'; o.add(w); o.wheels.push(w); }
  { const w = new T.Mesh(M.kpl ||= WOZ.komplet(M), WOZ.wmat()); w.castShadow = true; w.visible = false; o.add(w); o.kpl = w; }
  if (type === 'taxi' || type === 'policja') { const d = new T.Mesh(WOZ.decal(type), WOZ.decMat(type)); tilt.add(d); }
  if (type === 'taxi') { const G0 = WOZ.sign ||= (() => { const g = new T.BoxGeometry(.56, .15, .19, 1, 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setXYZ(i, p.getX(i) * .88, p.getY(i), p.getZ(i) * .5); g.computeVertexNormals(); return g; })(), t = WOZ.signT ||= canvasTex(256, 72, g => { g.fillStyle = '#f7f1da'; g.fillRect(0, 0, 256, 72); g.fillStyle = '#17181b'; g.font = '800 56px Archivo,Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TAXI', 128, 39); }), m = WOZ.signM ||= [0, 1, 2, 3, 4, 5].map(i => new T.MeshStandardMaterial(i > 3 ? { map: t, emissive: '#ffd98a', emissiveMap: t, emissiveIntensity: .7, roughness: .4 } : { color: '#efe7c8', emissive: '#ffd98a', emissiveIntensity: .35, roughness: .4 })), k = new T.Mesh(G0, m); k.position.set(0, M.D.H + .07, -.1); tilt.add(k); }
  if (type === 'policja') {
    const y = M.D.H + .055, base = new T.Mesh(WOZ.barG ||= merge([[tr(new T.BoxGeometry(1.12, .035, .26), 0, -.045, 0), '#17181b'], [tr(new T.BoxGeometry(.1, .1, .25), 0, .02, 0), '#17181b'], [tr(new T.BoxGeometry(.05, .05, .2), -.5, -.07, 0), '#17181b'], [tr(new T.BoxGeometry(.05, .05, .2), .5, -.07, 0), '#17181b']]), CM.det); base.position.set(0, y, -.2); tilt.add(base);
    CM.blueOff ||= new T.MeshStandardMaterial({ color: '#12307a', roughness: .12, metalness: .1 }); CM.blueOn ||= new T.MeshBasicMaterial({ color: new T.Color('#2f6bff').multiplyScalar(3.2) }); const lens = WOZ.lensG ||= (() => { const g = new T.CapsuleGeometry(.062, .38, 5, 12); g.rotateZ(Math.PI / 2); g.scale(1, .85, 1.9); return g; })();
    for (const s of [-1, 1]) { const k = new T.Mesh(lens, CM.blueOff); k.position.set(s * .295, y + .012, -.2); tilt.add(k); } o.lens = tilt.children.slice(-2);
  }
  o.beam = new T.Mesh(CM.beamG, CM.beam); o.beam.position.set(0, .02, c.L / 2 + 6.6); o.add(o.beam); const s = new T.Mesh(CM.shadeG, CM.shade); s.scale.set(c.W + .9, 1, c.L + .9); o.add(s); o.shade = s; return o;
};
/* dalekie auta: ta sama tekstura, siatka ok. 1100 trójkątów */
CROWD.batch = function (type) {
  if (this.far[type]) return this.far[type]; const M = WOZ.model(type), D = M.D, m = WOZ.farM ||= {}, mt = m[M.k] ||= (() => { const q = new T.MeshStandardMaterial({ map: TEX['auto_' + M.k], envMapIntensity: 1.25 }), U = q.userData.U = WOZ.uni('#fff'); U.uM.value = TEX['auto_' + M.k + '_o']; WOZ.farU ||= []; WOZ.farU.push(U); return WOZ.shade(q, 1); })();
  const g = M.low, P = [...g.attributes.position.array], N = [...g.attributes.normal.array], U = [...g.attributes.uv.array], J = [...g.index.array], add = (q, uv) => { const n = P.length / 3; P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); for (let i = 0; i < q.attributes.position.count; i++) U.push(...uv); for (const i of q.index.array) J.push(i + n); }, w = .22, dk = [8 / 1024, 8 / 1024], ch = [68 / 1024, 8 / 1024];
  M.ax.forEach(([z, y, x]) => { for (const s of [-1, 1]) { add(new T.CylinderGeometry(M.wr, M.wr, w, 14).rotateZ(Math.PI / 2).translate(s * (x - w / 2 - .012), M.wr, z), dk); const r = M.wr * .66, G0 = []; for (let i = 0; i < 5; i++) { const b = new T.PlaneGeometry(r * .42, r * .92); b.translate(0, r * .5, 0); b.rotateZ(i * Math.PI * .4); b.rotateY(s * Math.PI / 2); b.translate(s * (x - .008), M.wr, z); add(b, M.k === 'sport' ? dk : ch); } } });
  if (type === 'policja' || type === 'taxi') { const b = new T.BoxGeometry(type === 'taxi' ? .54 : 1.1, .13, .2); b.translate(0, D.H + .07, -.15); add(b, type === 'taxi' ? ch : dk); }
  const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); q.setIndex(J); const k = inst(scene, q, mt, 48); k.setColorAt(0, C.set('#fff')); k.count = k.k = 0;
  if (type === 'policja' || type === 'taxi') { const d = inst(scene, WOZ.decal(type, 1), WOZ.decMat(type), 48, false); d.instanceMatrix = k.instanceMatrix; d.count = 0; d.onBeforeRender = () => { }; k.dec = d; (WOZ.decs ||= []).push([k, d]); }
  return this.far[type] = k;
};
{ const f = CROWD.flush; CROWD.flush = function () { f.call(this); const n = ENV.night > .2 || WX.r > .3; for (const u of WOZ.farU || []) u.uL.value.set(n ? 4.2 : 1.1, n ? 1.7 : .15, 0, 0); for (const [k, d] of WOZ.decs || []) { d.count = k.count; d.visible = k.count > 0; } }; }
