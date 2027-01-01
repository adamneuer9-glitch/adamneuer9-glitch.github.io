'use strict';
/* Twarze z bliska: ostre tekstury skóry i oczu, światło w skórze, mruganie, ruch ust, makijaż. */
const HD = {
  L: new T.TextureLoader(), c: {}, nil: null, use: 0,
  one() { return this.nil ||= (() => { const t = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); t.needsUpdate = true; return t; })(); },
  // obraz dekoduje się w tle, a na kartę graficzną trafia najwyżej jedna tekstura na klatkę
  Q: [], tex(k, srgb) { return new Promise(ok => { const t = this.L.load(`img/${k}.webp`, async () => { try { await t.image.decode?.(); } catch { } this.Q.push([t, ok]); }, undefined, () => ok(null)); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = touch ? 4 : 8; }); },
  step() { const q = this.Q.shift(); if (!q) return; try { ren.initTexture(q[0]); } catch { } q[1](q[0]); },
  // tekstury twarzy (i ubrania, gdy body) pobierane dopiero, gdy ktoś stoi blisko; zwalniane, gdy danej postaci nie było widać 10 s
  get(id, body) {
    const now = performance.now(), c = this.c[id] ||= { u: {}, t: [] }; c.at = now; const G1 = (n, k, s) => { if (c[n]) return; c[n] = 1; this.tex(k, s).then(t => { if (!t) return; if (this.c[id] !== c) return t.dispose(); c.u[n] = t; c.t.push(t); }); };
    G1('hF', `hd_${id}_f`, 1); G1('hN', `hd_${id}_n`); G1('hE', `hd_${id}_e`, 1); if (MK.can(id)) { G1('hM', `mk_${id}`); G1('hP', `mp_${id}`); } if (body && !LITE && SET.q > 0) G1('hB', `hd_${id}_b`, 1);
    if (now > (this.cz || 0)) { this.cz = now + 2000; const L = Object.entries(this.c); if (L.length > (touch ? 6 : 9)) { const o = L.filter(q => now - q[1].at > 10000).sort((a, b) => a[1].at - b[1].at)[0]; if (o) { o[1].t.forEach(t => t.dispose()); delete this.c[o[0]]; } } } return c.u;
  }
};
/* makijaż: usta m1, cienie m2, kreska m3 i jej kolor m7, róż m4, wykończenie ust m5, załamanie powieki m6, brwi m8, konturowanie m9, rozświetlacz mh, brokat mg, ozdoby md */
const MK = {
  who: ['lena', 'sonia', 'marta', 'iza', 'ola'], can(id) { return this.who.includes(id); },
  C: {
    get m6() { return this.m2; },
    m1: [['Czerwień', '#a3121f'], ['Karmin', '#c4161c'], ['Wino', '#5e0f22'], ['Wiśnia', '#7d1128'], ['Malina', '#a81650'], ['Fuksja', '#d01a78'], ['Róż', '#c23a63'], ['Cukierkowy róż', '#e8709a'], ['Pudrowy róż', '#c98088'], ['Koral', '#cf4a35'], ['Pomarańcz', '#dd5a1c'], ['Brzoskwinia', '#d98263'], ['Nude', '#a8624f'], ['Karmel', '#8f5136'], ['Kakao', '#5c3022'], ['Śliwka', '#4c1a45'], ['Fiolet', '#6b2f96'], ['Lawenda', '#a07fc4'], ['Błękit', '#2f6fb0'], ['Granat', '#1a2b5c'], ['Morska zieleń', '#1b7a70'], ['Złoto', '#b5852f'], ['Srebro', '#a9b0ba'], ['Czerń', '#1c1114']],
    m2: [['Beż', '#b08a6c'], ['Brąz', '#4a2a1c'], ['Miedź', '#a2542a'], ['Złoto', '#a8782c'], ['Szampan', '#d0b48c'], ['Dymny', '#24262b'], ['Srebro', '#9aa3b0'], ['Biel', '#dfe4ea'], ['Róż', '#b0506a'], ['Cukierkowy róż', '#e07aa8'], ['Bordo', '#6a1c30'], ['Czerwień', '#a3222a'], ['Koral', '#d9674a'], ['Pomarańcz', '#dd7a1f'], ['Słoneczny', '#dcb52c'], ['Limonka', '#8fae2f'], ['Szmaragd', '#17604c'], ['Butelkowa zieleń', '#1d3f2c'], ['Turkus', '#1f9aa0'], ['Błękit', '#5a9fd6'], ['Kobalt', '#1f4fc0'], ['Granat', '#1f3a78'], ['Fiolet', '#57317d'], ['Lawenda', '#9a83cf']],
    m4: [['Brzoskwinia', '#d06a4a'], ['Morela', '#dd8a55'], ['Róż', '#cf4865'], ['Pudrowy', '#d88a92'], ['Malina', '#b32a58'], ['Cegła', '#a84a34'], ['Brąz', '#96543a'], ['Śliwka', '#8a3f66']],
    m7: [['Czerń', '#0c0b0d'], ['Brąz', '#3a2016'], ['Granat', '#16255e'], ['Kobalt', '#1f56d8'], ['Turkus', '#0fa3a8'], ['Zieleń', '#157a43'], ['Fiolet', '#6a2fb0'], ['Neonowy róż', '#f0308a'], ['Czerwień', '#b5121f'], ['Złoto', '#c2913a'], ['Biel', '#eef1f5']],
    mh: [['Szampan', '#f2d9b0'], ['Złoty', '#eebf66'], ['Różowy', '#f5b8c4'], ['Perłowy', '#eef0f6'], ['Lodowy', '#b8dcf5'], ['Fioletowy', '#cdb6f2']]
  },
  L: { m3: ['Brak', 'Delikatna', 'Mocna', 'Kocie oko', 'Kocie oko i dół', 'Tylko dół'], m5: ['Matowe', 'Błyszczące', 'Ombre', 'Z konturówką', 'Metaliczne'], m8: ['Własne', 'Podkreślone', 'Mocne', 'Bardzo ciemne'], m9: ['Brak', 'Lekkie', 'Mocne'], mg: ['Brak', 'Na powiekach', 'Powieki i policzki'], md: ['Brak', 'Piegi', 'Cyrkonie', 'Serduszka', 'Gwiazdki', 'Śnieżynki', 'Motyl', 'Kropki', 'Perełki', 'Listki'] },
  P: {
    Bez: {}, Naturalny: { m1: '#a8624f', m3: 1, m4: '#dd8a55', m8: 1 }, Dzienny: { m1: '#c98088', m2: '#b08a6c', m6: '#4a2a1c', m3: 1, m4: '#d06a4a', m8: 1, mh: '#f2d9b0' }, 'Do szkoły': { m1: '#d98263', m5: 1, m2: '#d0b48c', m3: 1, m4: '#d88a92', m8: 1 }, Wieczorowy: { m1: '#a3121f', m2: '#24262b', m6: '#24262b', m3: 3, m4: '#cf4865', m5: 1, m8: 2, m9: 1 }, Imprezowy: { m1: '#d01a78', m2: '#57317d', m6: '#1f3a78', m3: 3, m4: '#cf4865', m5: 1, m8: 2, mh: '#cdb6f2' }, Zimowy: { m1: '#5e0f22', m2: '#9aa3b0', m6: '#1f3a78', m3: 2, m4: '#d88a92', mh: '#b8dcf5' },
    'Kocie oko': { m1: '#a8624f', m2: '#d0b48c', m3: 3, m4: '#96543a', m8: 2, m9: 1 }, Smokey: { m1: '#8f5136', m2: '#24262b', m6: '#4a2a1c', m3: 4, m8: 2, m9: 2 }, 'Lata 60.': { m1: '#c98088', m2: '#5a9fd6', m6: '#1f3a78', m3: 3, m4: '#d88a92', m8: 1 }, Rockowy: { m1: '#1c1114', m2: '#6a1c30', m6: '#24262b', m3: 4, m8: 3, m9: 2 }, Tropikalny: { m1: '#cf4a35', m5: 1, m2: '#1f9aa0', m6: '#dd7a1f', m3: 3, m7: '#0fa3a8', m4: '#dd8a55', mh: '#eebf66' }, Pastelowy: { m1: '#e8709a', m5: 1, m2: '#9a83cf', m6: '#e07aa8', m3: 1, m4: '#d88a92', mh: '#f5b8c4' }, Jesienny: { m1: '#7d1128', m2: '#a2542a', m6: '#4a2a1c', m3: 2, m4: '#a84a34', m8: 2, mh: '#eebf66' }
  },
  // makijaże robione tylko w salonie: [nazwa, cena, wygląd]
  S: [
    ['Glow', 150, { m1: '#c98088', m5: 1, m2: '#d0b48c', m6: '#b08a6c', m3: 1, m4: '#dd8a55', m8: 1, mh: '#f2d9b0', mg: 1 }], ['Czerwony dywan', 280, { m1: '#c4161c', m5: 3, m2: '#d0b48c', m6: '#4a2a1c', m3: 3, m4: '#cf4865', m8: 2, m9: 2, mh: '#f2d9b0', md: 8 }], ['Studniówka', 320, { m1: '#7d1128', m5: 1, m2: '#a8782c', m6: '#24262b', m3: 3, m4: '#a84a34', m8: 2, m9: 1, mh: '#eebf66', mg: 1 }], ['Królowa zimy', 380, { m1: '#a9b0ba', m5: 4, m2: '#dfe4ea', m6: '#5a9fd6', m3: 3, m7: '#1f56d8', m4: '#d88a92', mh: '#b8dcf5', mg: 2, md: 5 }], ['Festiwal', 260, { m1: '#e8709a', m5: 1, m2: '#1f9aa0', m6: '#57317d', m3: 3, m7: '#f0308a', m4: '#cf4865', mh: '#cdb6f2', mg: 2, md: 2 }], ['Motyl', 450, { m1: '#6b2f96', m5: 2, m2: '#5a9fd6', m6: '#57317d', m3: 3, m4: '#8a3f66', mh: '#cdb6f2', mg: 1, md: 6 }],
    ['Zakochana', 200, { m1: '#d01a78', m5: 1, m2: '#e07aa8', m6: '#b0506a', m3: 3, m4: '#cf4865', m8: 1, mh: '#f5b8c4', md: 3 }], ['Gwiazda estrady', 420, { m1: '#b5852f', m5: 4, m2: '#a8782c', m6: '#6a1c30', m3: 4, m4: '#a84a34', m8: 3, m9: 2, mh: '#eebf66', mg: 2, md: 4 }], ['Syrena', 390, { m1: '#1b7a70', m5: 4, m2: '#1f9aa0', m6: '#1f4fc0', m3: 3, m7: '#0fa3a8', m4: '#8a3f66', mh: '#b8dcf5', mg: 2, md: 8 }], ['Leśna wróżka', 340, { m1: '#a8624f', m5: 2, m2: '#8fae2f', m6: '#1d3f2c', m3: 2, m7: '#157a43', m4: '#dd8a55', mh: '#eebf66', mg: 1, md: 9 }], ['Neon', 300, { m1: '#dd5a1c', m5: 1, m2: '#dcb52c', m6: '#f0308a', m3: 3, m7: '#f0308a', m4: '#b32a58', m8: 2, md: 7 }], ['Nocne niebo', 360, { m1: '#1a2b5c', m5: 2, m2: '#1f3a78', m6: '#0c0b0d', m3: 4, m7: '#eef1f5', mh: '#eef0f6', mg: 2, md: 4 }]
  ],
  K: ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8', 'm9', 'mh', 'mg', 'md'],
  clean(w, o) { for (const k of ['m1', 'm2', 'm4', 'm6', 'm7', 'mh']) if (okCol(w[k])) o[k] = w[k]; for (const k in this.L) if (Number.isInteger(w[k]) && w[k] > 0 && w[k] < this.L[k].length) o[k] = w[k]; return o; },
  // zdobienia rysowane raz, na wspólnej siatce twarzy (oczy w tych samych miejscach)
  D: {}, deco(n) {
    if (!n) return HD.one(); return this.D[n] ||= canvasTex(1024, 1024, g => {
      g.clearRect(0, 0, 1024, 1024); const E = [[374, 361, -1], [652, 361, 1]], at = (s, x, y) => [s < 0 ? E[0][0] - x : E[1][0] + x, 361 + y], star = (x, y, r, c, n = 5, k = .42) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, q = i & 1 ? r * k : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); }, gem = (x, y, r, c) => { const q = g.createRadialGradient(x - r * .3, y - r * .35, 0, x, y, r); q.addColorStop(0, '#ffffff'); q.addColorStop(.35, c); q.addColorStop(1, '#3b4660'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, heart = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 1.6, y - r * .2, x - r * .7, y - r * 1.2, x, y - r * .35); g.bezierCurveTo(x + r * .7, y - r * 1.2, x + r * 1.6, y - r * .2, x, y + r); g.fill(); };
      if (n === 1) { const r = rng(11); for (let i = 0; i < 150; i++) { const s = r() < .5 ? -1 : 1, x = 512 + s * Math.pow(r(), .8) * 215, y = 452 + (r() + r() - 1) * 62 - Math.abs(x - 512) * .05; g.fillStyle = `rgba(120,66,38,${.25 + r() * .4})`; g.beginPath(); g.arc(x, y, 1.6 + r() * 2.4, 0, 7); g.fill(); } return; }
      for (const s of [-1, 1]) {
        if (n === 2) [[-34, 46, 5], [-14, 53, 6], [8, 56, 7], [30, 52, 6], [50, 43, 5], [66, 30, 4]].forEach(([x, y, r], i) => gem(...at(s, x, y), r, ['#bfe6ff', '#ffc3e6'][i & 1])); if (n === 3) [[24, 66, 15], [58, 48, 9], [-4, 88, 8]].forEach(([x, y, r], i) => heart(...at(s, x, y), r, ['#d3174e', '#ff5c8f', '#ff8fb0'][i])); if (n === 4) [[60, 34, 13], [34, 60, 9], [84, 8, 8], [6, 74, 6]].forEach(([x, y, r], i) => star(...at(s, x, y), r, ['#ffd76a', '#fff2c4', '#ffd76a', '#fff2c4'][i]));
        if (n === 5) for (const [x, y, r] of [[56, 42, 17], [22, 70, 11], [84, 6, 10]]) { const [X, Y] = at(s, x, y); g.strokeStyle = '#f3fbff'; g.lineWidth = 2.6; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); for (const q of [-.5, .5]) { g.moveTo(X + Math.cos(a) * r * .6, Y + Math.sin(a) * r * .6); g.lineTo(X + Math.cos(a + q) * r * .92, Y + Math.sin(a + q) * r * .92); } g.stroke(); } }
        if (n === 6) { const W = (a, c) => { g.beginPath(); a.forEach((q, i) => { const p = []; for (let k = 0; k < q.length; k += 2) p.push(...at(s, q[k], q[k + 1])); i ? g.bezierCurveTo(...p) : g.moveTo(...p); }); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = '#140d22'; g.lineWidth = 4; g.stroke(); }; W([[52, -6], [70, -70, 130, -88, 138, -50], [142, -20, 100, 4, 52, -6]], '#6a3fc4cc'); W([[52, 6], [96, 10, 122, 34, 104, 58], [84, 74, 60, 44, 52, 6]], '#3f8fe0cc'); for (const [x, y, r] of [[118, -56, 5], [104, -40, 4], [92, 44, 4]]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(...at(s, x, y), r, 0, 7); g.fill(); } }
        if (n === 7) [-30, -10, 10, 30, 50].forEach((x, i) => { g.fillStyle = ['#f0308a', '#ffd23f', '#19c3d6', '#ffd23f', '#f0308a'][i]; g.beginPath(); g.arc(...at(s, x, 52 - Math.abs(x - 10) * .14), 6.5 - Math.abs(i - 2), 0, 7); g.fill(); }); if (n === 8) for (let i = 0; i < 9; i++) gem(...at(s, 20 + i * 11, 74 - i * i * .95), 6.5 - Math.abs(i - 4) * .7, '#f3e6dc');
        if (n === 9) for (let i = 0; i < 6; i++) { const [X, Y] = at(s, 34 + i * 12, 62 - i * i * 2.6); g.save(); g.translate(X, Y); g.rotate(s * (.4 - i * .28) + (i & 1 ? 1 : -.5)); g.fillStyle = i & 1 ? '#3f7f3a' : '#79b04a'; g.beginPath(); g.ellipse(0, 0, 11, 4.6, 0, 0, 7); g.fill(); g.restore(); }
      }
    }, false);
  }
};
{ const w0 = wearOf; wearOf = w => { const o = w0(w); return w && typeof w === 'object' ? MK.clean(w, o) : o; }; }
{
  const mat0 = LU.mat, model0 = LU.model;
  LU.mat = function (id, tint) {
    const m = mat0.call(this, id, tint), U = m.userData.U, V = (...a) => ({ value: a.length === 4 ? new T.Vector4(...a) : a.length === 3 ? new T.Vector3(...a) : new T.Vector2(...a) }), n = HD.one();
    Object.assign(U, { hB: { value: n }, hF: { value: n }, hN: { value: n }, hE: { value: n }, hM: { value: n }, hP: { value: n }, hD: { value: n }, m6: V(0, 0, 0, 0), m7: V(0, 0, 0, 0), m8: V(0, 0, 0, 0), mh: V(0, 0, 0, 0), hK: V(0, 0, 0, 0), m1: V(0, 0, 0, 0), m2: V(0, 0, 0, 0), m4: V(0, 0, 0, 0), m3: V(0, 0), uF: V(0, 0), uKey: { value: 0 } });
    const b0 = m.onBeforeCompile; m.onBeforeCompile = (s, r) => {
      b0(s, r); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 fm;uniform vec2 uF;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y-=fm.x*uF.x+fm.y*uF.y;transformed.z+=step(.0001,fm.x)*uF.x*.0022-fm.y*uF.y*.3;');
      const nm = T.ShaderChunk.normal_fragment_maps.replace('texture2D( normalMap, vNormalMapUv ).xyz', 'mix(texture2D( normalMap, vNormalMapUv ).xyz,texture2D(hN,fuv).xyz,fw)');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D hB,hF,hN,hE,hM,hP,hD;uniform vec4 hK,m1,m2,m4,m6,m7,m8,mh;uniform vec2 m3;uniform float uKey;
float fw=0.,eyeW=0.,lipW=0.,skinW=0.,gltW=0.,hiW=0.,decW=0.;vec2 fuv=vec2(0.);
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
vec3 lakier(vec3 c,vec3 t,float k){float l=dot(c,vec3(.3,.59,.11));vec3 q=mix(t,c*(t+.12)*1.9,.34);return mix(c,q*clamp(pow(l/.36,.85),.3,1.5),k);}`)
        .replace('#include <map_fragment>', `#include <map_fragment>
vec2 at=vec2(vMapUv.x*1280.,(1.-vMapUv.y)*768.);vec2 hd=(at-vec2(768.,0.))/512.;vec2 fc=(hd-vec2(.24,.10))/.52;fuv=vec2(fc.x,1.-fc.y);vec2 fe=smoothstep(vec2(0.),vec2(.05),fc)*smoothstep(vec2(1.),vec2(.95),fc);float inF=fe.x*fe.y*step(768.,at.x)*step(at.y,512.);fw=inF*hK.y;
if(at.x<768.)diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(hB,vec2(at.x/768.,vMapUv.y)).rgb,hK.x);
vec3 fcol=texture2D(hF,fuv).rgb;diffuseColor.rgb=mix(diffuseColor.rgb,fcol,fw);
vec2 ec=(hd*512.-vec2(100.,444.))/68.;eyeW=smoothstep(31.,28.,distance(at,vec2(902.,478.)))*step(768.,at.x);diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(hE,vec2(ec.x,1.-ec.y)).rgb,eyeW*hK.w);
diffuseColor.rgb*=1.-eyeW*(.12+.34*smoothstep(7.,24.,distance(at,vec2(902.,478.))));
if(hK.z>.5){vec3 mk=texture2D(hM,fuv).rgb*inF;vec2 bp=fc-vec2(fc.x<.5?.325:.675,.452);bp.x*=fc.x<.5?-1.:1.;bp=vec2(bp.x*.90-bp.y*.44,bp.x*.44+bp.y*.90);float bl=exp(-bp.x*bp.x/.0062-bp.y*bp.y/.0024)*inF;
vec3 mp=texture2D(hP,fuv).rgb*inF;float sx=abs(fc.x-.5);
diffuseColor.rgb*=1.-m8.y*.11*inF*(exp(-pow((fc.y-.545+(sx-.17)*1.1)/.026,2.)-pow((sx-.215)/.075,2.))+.55*exp(-pow((sx-.034)/.007,2.)-pow((fc.y-.42)/.05,2.))+.5*exp(-pow((sx-.23)/.08,2.)-pow((fc.y-.20)/.05,2.)));
diffuseColor.rgb=lakier(diffuseColor.rgb,m4.rgb*1.1,bl*m4.w*.30);diffuseColor.rgb=lakier(diffuseColor.rgb,m2.rgb,smoothstep(0.,1.,mk.g)*m2.w*.66);diffuseColor.rgb=lakier(diffuseColor.rgb,m6.rgb,smoothstep(0.,1.,mp.g)*m6.w*.62);
hiW=mh.w*inF*(exp(-pow((fc.y-.412+(sx-.17)*.55)/.014,2.)-pow((sx-.195)/.05,2.))+.7*exp(-pow(sx/.007,2.)-pow((fc.y-.43)/.045,2.))+.6*exp(-pow(sx/.016,2.)-pow((fc.y-.553)/.006,2.)));diffuseColor.rgb=mix(diffuseColor.rgb,mh.rgb,hiW*.20);
float brw=mp.r*step(fc.y,.335);diffuseColor.rgb*=1.-brw*m8.x*.27;
vec2 lq=(fc-vec2(.5,.586))/vec2(.093,.044);float le=length(lq);vec3 lc=m1.rgb;if(m3.y>1.5&&m3.y<2.5)lc=mix(lc*1.55+.03,lc*.55,smoothstep(.25,.95,le));if(m3.y>2.5&&m3.y<3.5)lc*=mix(1.,.38,smoothstep(.66,.88,le));if(m3.y>3.5)lc=lc*1.25+.03;diffuseColor.rgb=lakier(diffuseColor.rgb,lc,smoothstep(.05,.95,mk.r)*m1.w*.80);
float ln=m3.x<.5||m3.x>4.5?0.:m3.x<1.5?pow(mk.b,2.6)*.85:m3.x<2.5?mk.b:max(mk.b,mp.b);if(m3.x>3.5)ln=max(ln,mp.r*step(.355,fc.y));diffuseColor.rgb=mix(diffuseColor.rgb,m7.rgb,ln*.86);
gltW=inF*(step(.5,m8.z)*max(mk.g,mp.g*.8)+step(1.5,m8.z)*.55*exp(-pow((fc.y-.43+(sx-.17)*.5)/.03,2.)-pow((sx-.19)/.06,2.)));
if(m8.w>.5){vec4 dc=texture2D(hD,fuv);decW=dc.a*inF*(1.-eyeW);diffuseColor.rgb=mix(diffuseColor.rgb,dc.rgb,decW);if(m8.w<1.5)decW=0.;}
lipW=mk.r*m1.w;}`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
skinW=(1.-clamp(vKl.x+vKl.y+vKl.z+vKl.w*1.5,0.,1.))*(1.-eyeW);float por=dot(fcol,vec3(.333));roughnessFactor=mix(roughnessFactor,.50+.10*sin(por*90.)*fw,skinW*.8);roughnessFactor=mix(roughnessFactor,m3.y<.5||m3.y>1.5&&m3.y<3.5?.46:m3.y>3.5?.3:.22,lipW);roughnessFactor=mix(roughnessFactor,.28,clamp(hiW*.8+decW,0.,1.));roughnessFactor=mix(roughnessFactor,.07,eyeW);`)
        .replace('#include <normal_fragment_maps>', `vec3 nG=normal;\n${nm}\nnormal=normalize(mix(normal,nG,eyeW));`)
        .replace('#include <alphatest_fragment>', 'float aC=clamp((diffuseColor.a-.42)/max(fwidth(diffuseColor.a),.004)+.5,0.,1.);if(aC<.02)discard;').replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a=aC;')
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
float ndl=dot(nG,directionalLights[0].direction);reflectedLight.directDiffuse+=skinW*diffuseColor.rgb*directionalLights[0].color*vec3(.115,.034,.016)*smoothstep(-.45,.05,ndl)*(1.-smoothstep(.05,.6,ndl));
#endif
vec3 vk=normalize(vViewPosition);reflectedLight.directDiffuse+=diffuseColor.rgb*uKey*(.35+.65*pow(max(dot(normal,normalize(vk+vec3(-.55,.55,0.))),0.),1.3));
reflectedLight.directSpecular+=eyeW*pow(max(dot(nG,normalize(vk+vec3(-.32,.42,0.))),0.),380.)*1.6+lipW*(m3.y>.5&&m3.y<1.5?1.:m3.y>3.5?1.3:0.)*pow(max(dot(normal,normalize(vk+vec3(-.2,.5,0.))),0.),42.)*uKey*.55;
if(gltW>.01){vec2 gp=fuv*360.,gi=floor(gp);float gr=h2(gi),tw=pow(.5+.5*sin(gr*43.+dot(vk.xy,vec2(61.,47.))),6.);float gd=smoothstep(.42,.12,length(fract(gp)-.5));vec3 gc=mix(vec3(1.),.5+.5*cos(6.28*(gr*3.+vec3(0.,.33,.67))),.35);reflectedLight.directSpecular+=gltW*gd*step(.52,h2(gi+7.))*(.10+tw*1.5)*gc*(.25+uKey*1.6);}
reflectedLight.directSpecular+=(hiW*mh.rgb*.32*pow(max(dot(normal,normalize(vk+vec3(-.25,.5,0.))),0.),14.)+decW*.35*pow(max(dot(normal,normalize(vk+vec3(-.2,.4,0.))),0.),60.))*(.2+uKey);
float hw=smoothstep(.5,.9,vKl.w)*step(768.,at.x)*step(512.,at.y);if(hw>.01){vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);vec3 Th=normalize(up-normal*dot(up,normal)+vec3(.0001));float st=vn(vec2(vMapUv.x*900.,vMapUv.y*60.));
vec3 Hh=normalize(vk+normalize(vk+vec3(-.3,1.,.1)));float a1=dot(Th+normal*(.10+st*.16),Hh),a2=dot(Th-normal*(.18+st*.2),Hh);float s1=pow(max(0.,1.-a1*a1),46.),s2=pow(max(0.,1.-a2*a2),14.);float lum=dot(ambientLightColor+hemisphereLights[0].skyColor,vec3(.12))+uKey*.25;
reflectedLight.directSpecular+=hw*lum*(vec3(.13)*s1+(diffuseColor.rgb*2.2+.02)*s2)*(.45+.75*st);}
reflectedLight.indirectDiffuse*=mix(vec3(1.),vec3(1.06,.99,.96),skinW);`);
    }; m.alphaToCoverage = true; m.customProgramCacheKey = () => 'ludzie-hd3'; return m;
  };
  // które punkty siatki to powieka, a które dolna warga i broda
  LU.model = function (id) {
    if (this.geo[id]) return this.geo[id]; const d = model0.call(this, id), g = d.lod[0], P = g.attributes.position, U = g.attributes.uv, n = P.count, F = new Float32Array(n * 2), pt = [];
    for (let i = 0; i < n; i++) { const u = U.getX(i) * 1280, v = (1 - U.getY(i)) * 768; if (u > 960 && u < 1090 && v > 128 && v < 262 && P.getY(i) > 1.2) pt.push([i, u, v, P.getX(i), P.getY(i), P.getZ(i)]); }
    for (const s of [0, 1]) { const E = pt.filter(q => (q[1] > 1024) == s && Math.abs(q[1] - (s ? 1058 : 990)) < 21), lo = E.filter(q => q[2] > 148.5 && q[2] < 154.5 && Math.abs(q[1] - (s ? 1058 : 990)) < 12); if (!lo.length) continue; const y = lo.reduce((a, q) => a + q[4], 0) / lo.length; for (const q of E) if (q[2] < 148.5) { const w = smooth(132, 138.2, q[2]) * smooth(21, 13, Math.abs(q[1] - (s ? 1058 : 990))); F[q[0] * 2] = Math.max(0, (q[4] - y) * w); } }
    for (const q of pt) if (q[2] > 207.4) F[q[0] * 2 + 1] = smooth(206.6, 211, q[2]) * smooth(262, 232, q[2]) * smooth(62, 26, Math.abs(q[1] - 1024));
    g.setAttribute('fm', new T.BufferAttribute(F, 2)); d.lod[1].setAttribute('fm', new T.BufferAttribute(new Float32Array(d.lod[1].attributes.position.count * 2), 2)); d.rq = new T.Quaternion().setFromRotationMatrix(d.W[5]); d.rn = new T.Quaternion().setFromRotationMatrix(d.W[4]); return d;
  };
  const so = Person.prototype.setOutfit, sy = Person.prototype.sync, lin = c => new T.Color(c);
  Person.prototype.setOutfit = function (o) { so.call(this, o); this.paint(o); };
  Person.prototype.paint = function (o) { const U = this.mesh.material.userData.U; for (const k of ['m1', 'm2', 'm4', 'm6', 'mh']) { if (o[k]) { const c = lin(o[k]); U[k].value.set(c.r, c.g, c.b, 1); } else U[k].value.w = 0; } { const c = lin(o.m7 || '#0c0b0d'); U.m7.value.set(c.r, c.g, c.b, 1); } U.m3.value.set(o.m3 || 0, o.m5 || 0); U.m8.value.set(o.m8 || 0, o.m9 || 0, o.mg || 0, o.md || 0); U.hD.value = MK.deco(o.md); this.mk = MK.K.some(k => o[k]); };
  Person.prototype.sync = function (dt) {
    const me = this === (WARD.on && WARD.sub || G.player); this.fc = me && WARD.on ? lerp(this.fc || 0, WARD.zt > 0 ? .94 : .55, .08) : this.kosm ? 1 : 0; sy.call(this, dt); const m = this.mesh; if (!m.visible || this.far) { if (this.hdq && !me) { this.hdq = 0; const U = m.material.userData.U; U.hK.value.set(0, 0, 0, 0); for (const k of ['hB', 'hF', 'hN', 'hE', 'hM', 'hP']) U[k].value = HD.one(); } return; } const U = m.material.userData.U, cd = this.cd0 ?? 99;
    if (me ? !this.near : (this.rk < 5 && cd < (this.name ? 16 : 11))) { const h = HD.get(this.av, this === G.player || this.rk < (touch ? 2 : 5)); for (const k in h) U[k].value = h[k]; U.hK.value.set(h.hB ? 1 : 0, h.hF && h.hN ? 1 : 0, h.hM && h.hP && this.mk ? 1 : 0, h.hE ? 1 : 0); this.hdq = 1; } else if (this.hdq && !me) { this.hdq = 0; U.hK.value.set(0, 0, 0, 0); for (const k of ['hB', 'hF', 'hN', 'hE', 'hM', 'hP']) U[k].value = HD.one(); }
    U.uKey.value = me && WARD.on || this.kosm ? .42 : G.room === 'klub' ? .1 : DYM.cam && cd < 5 ? lerp(.16, .34, ENV.night || 0) : cd < 4 && !G.room ? .16 : 0; if (cd > 9) return; if ((this.bt = (this.bt ?? Math.random() * 3) - dt) < 0) this.bt = Math.random() < .15 ? .22 : 1.8 + Math.random() * 3.6; const b = this.bt < .17 ? Math.sin(clamp(this.bt / .17, 0, 1) * Math.PI) : 0; U.uF.value.x = this.down ? 1 : Math.min(1, b * 1.35);
    const tk = this.talkT > 0 ? Math.max(0, Math.sin(G.time * 17 + this.id) * .55 + Math.sin(G.time * 9.3) * .45 + .15) : 0; U.uF.value.y = lerp(U.uF.value.y, tk * .0085, .5);
  };
}
/* kreator z zakładkami: postać, makijaż, ubrania */
Object.assign(WARD, {
  tab: 'kto', f0: WARD.fill, o0: WARD.open, r0: WARD.rnd, s0: WARD.set, c0: WARD.close,
  open(f) { this.tab = 'kto'; this.o0(f); if (touch && !this.rs0) { const v = Math.min(devicePixelRatio, 1.8); if (v > G.rs) { this.rs0 = G.rs; PERF.rs(v); } } /* twarz z bliska musi być ostra */ }, set(k, v) { if (k === 'av') { const S = G.save, m = {}; for (const q of MK.K) if (S.wear?.[q]) m[q] = S.wear[q]; this.s0(k, v); if (MK.can(v) && Object.keys(m).length) { Object.assign(S.wear, m); dress(); G.persist(); this.fill(); } } else this.s0(k, v); },
  rnd() { if (this.tab === 'mk' && MK.can(LU.who(look0()))) { const c = (k, p = 1) => Math.random() < p ? rpick(MK.C[k])[1] : null, n = (k, a = 0) => a + (Math.random() * (MK.L[k].length - a) | 0), own = S0.salon || []; return this.mk({ m1: c('m1'), m2: c('m2'), m6: c('m6'), m3: n('m3', 1), m7: c('m7', .4), m4: c('m4', .8), m5: n('m5'), m8: n('m8'), m9: n('m9'), mh: c('mh', .5), mg: own.length ? n('mg') : 0, md: own.includes('ozdoby') && Math.random() < .5 ? n('md') : Math.random() < .2 ? 1 : 0 }); } this.r0(); },
  // przymiarka w salonie (tr) nie zapisuje się, dopóki się za nią nie zapłaci
  mk(o, tr) { const S = G.save; if (tr) this.prev ||= { ...(S.wear || {}) }; else { this.prev = null; this.tryN = null; } S.wear = { av: LU.who(look0()), ...S.wear }; for (const k of MK.K) { delete S.wear[k]; if (o[k]) S.wear[k] = o[k]; } this.dab(); if (!tr) G.persist(); this.fill(); },
  dab() { G.player.outfit = look0(); G.player.paint(G.player.outfit); SND.ui?.(); },
  back() { if (!this.prev) return; G.save.wear = this.prev; this.prev = null; this.tryN = null; this.dab(); },
  buy() { const q = MK.S.find(q => q[0] === this.tryN); if (!q || !this.prev) return; if (G.save.money < q[1]) return HUD.toast('Za mało pieniędzy. Możesz dorobić jako makijażystka'); G.pay(-q[1]); (S0.salon ||= []).push(q[0]); this.prev = null; this.tryN = null; SND.cash(); HUD.toast(`Makijaż „${q[0]}” jest Twój na stałe`); G.persist(); this.fill(); },
  salon() { const av = LU.who(look0()); if (!MK.can(av)) return HUD.toast('Makijaż zrobisz jako Lena, Sonia, Marta albo Iza. Postać zmienisz w menu'); const p = G.player, R = ROOMS.uroda; if (G.room === 'uroda') Object.assign(p, { x: R.x + R.chair[0], z: R.z + R.chair[1], h: 0, vx: 0, vz: 0 }); this.shop = true; this.o0(); if (!this.on) { this.shop = false; return; } this.f = p.h; this.tab = 'mk'; this.fill(); },
  close() { this.back(); this.shop = false; if (this.rs0) { PERF.rs(this.rs0); this.rs0 = 0; } this.c0(); },
  fill() {
    if (this.job) return this.jobFill(); this.f0(); const L = $('wl'), av = LU.who(look0()), girl = MK.can(av), w = G.save.wear || {}; if (!girl && this.tab === 'mk') this.tab = 'kto';
    [...L.children].forEach((d, i) => { d.dataset.t = i ? 'ub' : 'kto'; }); const row = n => { const d = el('div', 'wr'), r = el('div', 'wo'); d.dataset.t = 'mk'; d.append(el('b', '', n), r); L.append(d); return r; }, cur = {}; for (const k of MK.K) if (w[k]) cur[k] = w[k]; const put = (k, v) => this.prev ? HUD.toast('To przymiarka. Kup ten makijaż, żeby go zmieniać') : this.mk({ ...cur, [k]: v }), B = (r, t, on, f) => { const b = el('button', on ? 'on' : '', t); b.setAttribute('aria-pressed', !!on); b.onclick = f; r.append(b); };
    if (girl) {
      const own = S0.salon ||= [], same = o => MK.K.every(k => (o[k] || 0) === (cur[k] || 0)); let r;
      if (this.shop) {
        r = row('Makijaże na zamówienie'); r.classList.add('look'); for (const [n, c, o] of MK.S) { const has = own.includes(n), b = el('button', this.tryN === n || same(o) ? 'on' : ''); b.append(el('span', '', n), el('small', '', has ? 'masz' : zl(c))); b.onclick = () => { this.tryN = n; this.mk(o, !has); }; r.append(b); }
        r = row('Zestaw ozdób'); { const has = own.includes('ozdoby'), b = el('button', has ? 'on' : ''); b.append(el('span', '', 'Cyrkonie, serca, śnieżynki i inne'), el('small', '', has ? 'masz' : zl(500))); b.disabled = has; b.onclick = () => { if (G.save.money < 500) return HUD.toast('Za mało pieniędzy'); this.back(); G.pay(-500); own.push('ozdoby'); SND.cash(); HUD.toast('Ozdoby są Twoje na stałe'); G.persist(); this.fill(); }; r.append(b); }
      }
      r = row('Gotowy makijaż'); for (const n in MK.P) B(r, n, same(MK.P[n]), () => this.mk(MK.P[n])); for (const [n, , o] of MK.S) if (own.includes(n) && !this.shop) B(r, n, same(o), () => this.mk(o));
      const sw = (n, k, src = k) => { const r = row(n); B(r, k === 'm7' ? 'Czarny' : 'Brak', !cur[k], () => put(k, null)); for (const [t, c] of MK.C[src]) { const b = el('button', 'sw' + (cur[k] === c ? ' on' : '')); b.style.setProperty('--c', c); b.setAttribute('aria-label', `${n}: ${t}`); b.title = t; b.setAttribute('aria-pressed', cur[k] === c); b.onclick = () => put(k, c); r.append(b); } }, ls = (n, k, f) => { const r = row(n); MK.L[k].forEach((t, i) => { const free = !i || !f || f(i); B(r, free ? t : `${t} (salon)`, (cur[k] || 0) === i, () => free ? put(k, i) : HUD.toast(this.shop ? 'Najpierw kup: jest wyżej na liście' : 'To zrobisz w salonie Blask. Znajdziesz go na mapie')); }); };
      sw('Szminka', 'm1'); ls('Wykończenie ust', 'm5'); sw('Cień na powiekę', 'm2'); sw('Drugi cień, w załamaniu', 'm6'); ls('Kreska i rzęsy', 'm3'); if (cur.m3) sw('Kolor kreski', 'm7'); ls('Brwi', 'm8'); sw('Róż na policzki', 'm4'); ls('Konturowanie', 'm9'); sw('Rozświetlacz', 'mh'); ls('Brokat', 'mg', () => own.length > 0); ls('Ozdoby', 'md', i => i === 1 || own.includes('ozdoby') || cur.md === i);
    }
    let T0 = $('wtab'); if (!T0) { T0 = el('div', ''); T0.id = 'wtab'; L.before(T0); } T0.replaceChildren(); for (const [k, n] of [['kto', 'Postać'], ...(girl ? [['mk', 'Makijaż']] : []), ['ub', 'Ubrania']]) { const b = el('button', this.tab === k ? 'on' : '', n); b.setAttribute('aria-pressed', this.tab === k); b.onclick = () => { this.tab = k; L.scrollTop = 0; SND.ui?.(); this.fill(); }; T0.append(b); }
    T0.hidden = !!this.shop; let Y = $('wbuy'); if (!Y) { Y = el('button', ''); Y.id = 'wbuy'; Y.onclick = () => this.buy(); L.after(Y); } Y.hidden = !this.prev; if (this.prev) Y.textContent = `Kup „${this.tryN}” za ${zl(MK.S.find(q => q[0] === this.tryN)[1])}`;
    for (const d of L.children) d.hidden = d.dataset.t !== this.tab; this.zt = this.tab === 'mk' ? 2 : this.tab === 'kto' ? 1 : 0;
  },
  // praca: klientka mówi, czego chce, a Ty dobierasz kolory na jej twarzy
  jobFill() {
    const J = this.job, L = $('wl'), y = L.scrollTop; L.replaceChildren(); if ($('wtab')) $('wtab').hidden = true; if ($('wbuy')) $('wbuy').hidden = true; L.append(el('p', 'wask', J.msg || J.ask)); if (J.msg) return;
    for (const [k, n] of [['m1', 'Szminka'], ['m2', 'Cienie'], ['m3', 'Kreska'], ['m4', 'Róż'], ['md', 'Ozdoba']]) { if (!J.opt[k]) continue; const d = el('div', 'wr'), r = el('div', 'wo'); d.append(el('b', '', n), r); for (const v of J.opt[k]) { const on = J.cur[k] === v, b = el('button', (MK.L[k] ? '' : 'sw') + (on ? ' on' : ''), MK.L[k] ? MK.L[k][v] : ''); if (!MK.L[k]) { b.style.setProperty('--c', v); b.setAttribute('aria-label', MK.C[k].find(q => q[1] === v)[0]); } b.setAttribute('aria-pressed', on); b.onclick = () => { J.cur[k] = v; J.p.paint({ ...J.cur }); SND.ui(); this.jobFill(); }; r.append(b); } L.append(d); } L.scrollTop = y;
  },
  async work() {
    const wait = ms => new Promise(r => setTimeout(r, ms)), R = ROOMS.uroda, pl = G.player, N = ['Kasia', 'Pani Danuta', 'Nela', 'Patrycja', 'Ania', 'Ewelina'], W = ['Idę na randkę', 'Mam dziś studniówkę', 'Występuję w klubie Fala', 'Robię zdjęcia na molo', 'Idę na wesele kuzynki', 'Chcę zaskoczyć ekipę']; let sum = 0, hit = 0; const pick = (a, n) => { const l = [...a], o = []; while (o.length < n) o.push(l.splice(Math.random() * l.length | 0, 1)[0]); return o; };
    MIS.cur = { t: 'Makijażystka', job: 'salon' }; MIS.why = ''; Object.assign(pl, { x: R.x + R.chair[0] - 2.4, z: R.z + R.chair[1] - .6, vx: 0, vz: 0 }); this.on = true; panelOpen = true; clearInput(); document.body.classList.add('ward', 'wjob'); $('ward').hidden = false; $('wrnd').textContent = 'Zakończ'; const W0 = pick(W, 4), N0 = pick(N, 4), A = pick(MK.who.filter(a => a !== LU.who(look0())), 4);
    for (let i = 0; i < 4 && this.on; i++) {
      const p = new Person('roomie', { ...randOutfit(i * 2 + 1), av: A[i] }, R.x + R.chair[0], R.z + R.chair[1], 0); p.god = true; p.n = { still: 1 }; p.y = p.y0 = 0; PLACE.crew.push(p); this.sub = p; this.f = 0; this.hs = null; this.z = this.zt = 2;
      const opt = { m1: pick(MK.C.m1, 6), m2: pick(MK.C.m2, 6), m3: [1, 2, 3, 4], m4: i > 1 ? pick(MK.C.m4, 4) : null, md: i > 2 ? [2, 3, 4, 5] : null }, want = {}; for (const k in opt) if (opt[k]) { const q = rpick(opt[k]); want[k] = MK.L[k] ? q : q[1]; opt[k] = opt[k].map(v => MK.L[k] ? v : v[1]); }
      const nm = k => MK.L[k] ? MK.L[k][want[k]].toLowerCase() : MK.C[k].find(q => q[1] === want[k])[0].toLowerCase(), ask = `${N0[i]} (${i + 1} z 4): „${W0[i]}! Usta: ${nm('m1')}. Powieki: ${nm('m2')}. Kreska: ${nm('m3')}.${want.m4 ? ` Róż: ${nm('m4')}.` : ''}${want.md ? ` I ${nm('md')}!` : ''}”`;
      const J = this.job = { p, opt, cur: {}, ask }; $('wok').textContent = 'Gotowe'; this.jobFill(); const ok = await new Promise(r => { this.done = r; }); if (ok === 'quit') { p.remove(); break; }
      const ks = Object.keys(want), g = ks.filter(k => J.cur[k] === want[k]).length, a = Math.round((g * 32 + (g === ks.length ? 40 : 0)) * JOBS.rate('salon')); sum += a; hit += g === ks.length; J.msg = g === ks.length ? `„Dokładnie o to mi chodziło!” +${zl(a)} z napiwkiem` : g ? `„Prawie. Pasuje ${g} z ${ks.length}.” +${zl(a)}` : '„To nie to, o co prosiłam…” Bez zapłaty.'; J.msg += g < ks.length ? ` Miało być: ${ks.filter(k => J.cur[k] !== want[k]).map(nm).join(', ')}.` : ''; this.jobFill(); g === ks.length ? SND.cash() : g ? SND.ding() : SND.bad(); const nx = await new Promise(r => { this.done = r; $('wok').textContent = i < 3 ? 'Dalej' : 'Koniec'; }); p.remove(); PLACE.crew = PLACE.crew.filter(q => q !== p); if (nx === 'quit') break;
    }
    this.job = this.sub = this.done = null; $('wrnd').textContent = 'Losuj'; this.on = false; panelOpen = false; $('ward').hidden = true; document.body.classList.remove('ward', 'wjob'); G.cdd = null; G.fov = null; MIS.cur = null; if (sum) { G.pay(sum); JOBS.done('salon'); SND.win(); } HUD.big('KONIEC ZMIANY', sum ? `zarobek ${zl(sum)}, idealnie: ${hit} z 4` : 'Dziś bez zarobku'); G.persist();
  }
});
/* Studio Blask: salon na rynku i stoisko w galerii */
MENU.uroda = () => panel('Studio Blask', [{ t: 'Zrób sobie makijaż', s: 'przymierzasz za darmo, płacisz tylko za to, co bierzesz', p: 'od 150 zł', go() { closePanel(); WARD.salon(); } }, { t: 'Maluj klientki', s: `praca: dobierz makijaż do prośby. Poziom ${JOBS.lvl('salon')}`, p: 'do 700 zł', go() { closePanel(); JOBS.start('salon'); } }], false, el('p', 'note', 'Kupiony makijaż zostaje na stałe w zakładce Makijaż. Pierwszy zakup odblokowuje też brokat.'));
