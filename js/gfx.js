/* Tekstury, materiały i końcowa obróbka obrazu.
   Zdjęcia nawierzchni: Poly Haven (CC0). Reszta map powstała na potrzeby gry. */
'use strict';
const TEX = {}, TIME = { value: 0 }, NIGHT = { value: 0 }, NMAPS = [];
const TEX_LIST = 'asphalt asphalt_n grass grass_n sand sand_n pave pave_n roof roof_n metal metal_n conc conc_n wood wood_n f_plaster f_plaster_n f_plaster_o f_plaster_e f_brick f_brick_n f_brick_o f_brick_e f_panel f_panel_n f_panel_o f_panel_e f_glass f_glass_n f_glass_o f_glass_e shop shop_n shop_o shop_e leaf wood_x snieg chodnik drzewa niebo_d niebo_w wnetrza'.replace('wood_x ', '').split(' ');
// po nagłym zamknięciu strony przez telefon (brak pamięci) następny start bierze mniejsze obrazy
const ANI = matchMedia('(pointer:coarse)').matches ? 4 : 8; let LITE = false; try { LITE = localStorage.fer_run === '1'; localStorage.fer_run = '1'; const off = () => { localStorage.fer_run = '0'; }; addEventListener('pagehide', off); document.addEventListener('visibilitychange', () => { localStorage.fer_run = document.hidden ? '0' : '1'; }); } catch { }
function half(t) { const m = t.image; if (!m || m.width * m.height < 5e5) return; const c = document.createElement('canvas'); c.width = m.width >> 1; c.height = m.height >> 1; c.getContext('2d').drawImage(m, 0, 0, c.width, c.height); t.image = c; t.needsUpdate = true; }
function loadTex(on) {
  let n = 0; const L = new T.TextureLoader();
  return Promise.all(TEX_LIST.map(k => new Promise(ok => { const fin = () => { on(++n / TEX_LIST.length); ok(); }; const t = TEX[k] = L.load(`img/${k}.webp`, () => { if ((LITE || SET.q === 0 || touch && /_(n|o|e)$/.test(k)) && !/niebo|drzewa|twarze|wnetrza/.test(k)) half(t); fin(); }, undefined, () => { console.error('brak tekstury ' + k); fin(); }); t.wrapS = t.wrapT = ['leaf', 'drzewa'].includes(k) ? T.ClampToEdgeWrapping : T.RepeatWrapping; if (!/_(n|o)$|snieg|niebo/.test(k)) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ANI; if (/niebo/.test(k)) { t.generateMipmaps = false; t.minFilter = T.LinearFilter; } })));
}
const VN = 'float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}\n';
// duże plamy jasności, żeby powtarzalna tekstura nie wyglądała jak tapeta
function macro(m, amt, sc = .07) {
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;\n' + VN).replace('#include <color_fragment>', `#include <color_fragment>\nfloat mv=vn(vWp.xz*${sc.toFixed(3)})*.6+vn(vWp.xz*${(sc * 4.3).toFixed(3)}+7.)*.4;diffuseColor.rgb*=1.+(mv-.5)*${amt.toFixed(2)};`); };
  m.customProgramCacheKey = () => 'macro' + amt + sc; return m;
}
const rep = (t, x, y = x) => { t = t.clone(); t.repeat.set(x, y); t.needsUpdate = true; return t; };
function std(map, nor, o = {}, ns = 1, r = 1) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .92, metalness: 0, ...o }); if (map) m.map = r === 1 ? TEX[map] : rep(TEX[map], r); if (nor) { m.normalMap = r === 1 ? TEX[nor] : rep(TEX[nor], r); m.normalScale.set(ns, ns); m.nm = m.normalMap; NMAPS.push(m); } return m;
}
// elewacje: kolor budynku barwi tylko mur, okna świecą losowo
function facadeMat(k, shop) {
  const p = shop ? 'shop' : 'f_' + k, m = std(p, p + '_n', { roughness: 1, metalness: 0, roughnessMap: TEX[p + '_o'], metalnessMap: TEX[p + '_o'], emissiveMap: TEX[p + '_e'], emissive: 0xffffff, emissiveIntensity: 1, envMapIntensity: 1.15 }, 1);
  m.onBeforeCompile = s => {
    s.uniforms.uNight = NIGHT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vWy;').replace('#include <project_vertex>', '#include <project_vertex>\nvWy=transformed.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;varying float vWy;\n' + VN).replace('#include <color_fragment>', 'diffuseColor.rgb*=mix(vec3(1.),vColor,texture2D(roughnessMap,vRoughnessMapUv).r);diffuseColor.rgb*=.80+.20*smoothstep(0.,2.4,vWy);diffuseColor.rgb*=.90+.20*vn(vec2(vWy*.11+vColor.r*40.,vMapUv.x*1.3));')
      .replace('#include <emissivemap_fragment>', shop ? 'vec3 emT=texture2D(emissiveMap,vEmissiveMapUv).rgb;totalEmissiveRadiance=emT*(.62+uNight*1.5);' : 'vec2 cw=floor(vEmissiveMapUv*4.);float lt=h21(cw+floor(vColor.rg*91.)+3.);vec3 emT=texture2D(emissiveMap,vEmissiveMapUv).rgb;totalEmissiveRadiance=emT*max(step(.66,lt)*uNight,step(.93,lt)*.22)*(.55+1.3*fract(lt*17.));');
  }; m.customProgramCacheKey = () => 'fac' + !!shop; return m;
}

// śnieg osiada na wszystkim, co patrzy w górę; m: 'road' koleiny, 'soft' cienka warstwa
const SNT = { value: null }, CHT = { value: null };
function snow(m, amt = 1, mode = '') {
  const old = m.onBeforeCompile, key = m.customProgramCacheKey?.() ?? '';
  m.onBeforeCompile = (s, r) => {
    old?.call(m, s, r); SNT.value = TEX.snieg; CHT.value = TEX.chodnik; s.uniforms.uSn = SNT; s.uniforms.uCh = CHT;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSnP;varying float vSnY;').replace('#include <project_vertex>', `#include <project_vertex>
vec4 sp=vec4(transformed,1.);vec3 snN=normal;
#ifdef USE_INSTANCING
sp=instanceMatrix*sp;snN=mat3(instanceMatrix)*snN;
#endif
vSnP=(modelMatrix*sp).xyz;vSnY=normalize(mat3(modelMatrix)*snN).y;`);
    const road = `vec2 ru=abs(mod(vSnP.xz+288.,64.)-32.);vec2 rn2=abs(ru-2.9);float wob=(vn(vSnP.xz*.09)-.5)*1.1;float brk=.45+.55*smoothstep(.25,.6,vn(vSnP.xz*vec2(.6)+9.));vec2 tq=abs(rn2-.80+wob*.45);vec2 tr2=(smoothstep(.62,.26,tq)*.85+.45*smoothstep(1.5,.3,tq))*(.55+.45*brk)*step(ru,vec2(7.));float crs=smoothstep(10.5,5.5,ru.x)*smoothstep(10.5,5.5,ru.y);float arc=abs(abs(length(ru-vec2(9.4))-6.2+wob*.5)-.8);arc=(smoothstep(.6,.2,arc)*.8+.4*smoothstep(1.4,.2,arc))*brk;float trk=max(max(tr2.x,tr2.y)*(1.-.25*crs),max(arc*.8,.55*smoothstep(.2,.9,vn(vSnP.xz*.33)*.6+vn(vSnP.xz*1.7)*.4))*crs);float far=1.-smoothstep(7.,8.,min(ru.x,ru.y));float zb=smoothstep(1.9,1.2,abs(max(ru.x,ru.y)-9.4))*smoothstep(6.6,5.6,min(ru.x,ru.y));trk=max(trk,zb*(.42+.5*vn(vSnP.xz*.8)));trk=min(trk,1.);vec3 dS=texture2D(uSn,vSnP.xz*.31).rgb;float bt=smoothstep(.12,.62,trk+(dS.b-.62)*-1.9+(snv-.5)*.5);sn*=1.-bt*far*.97;float ed=1.-smoothstep(5.2,6.9,min(ru.x,ru.y)+(snv-.5));sn=mix(sn,sn*(.60+.40*smoothstep(.30,.62,vn(vSnP.xz*.23)*.6+snv*.4)),ed);slu=ed*(.35+.65*smoothstep(.0,.5,trk));wet=far;`;
    // wydeptana ścieżka: chodnik wokół kwartału i promenada
    const path = `vec2 lq=abs(mod(vSnP.xz+256.,64.)-32.);float lm=max(lq.x,lq.y),pwb=(vn(vSnP.xz*.16)-.5)*1.5;float pw=vSnP.x>262.?smoothstep(2.6,.9,abs(vSnP.x-268.6+pwb)):smoothstep(1.75,.55,abs(lm-22.7+pwb*.55))*step(lm,25.1);float stp=smoothstep(.36,.66,vn(vSnP.xz*2.7)*.6+vn(vSnP.xz*6.1)*.4);vec3 chd=texture2D(uCh,vSnP.xz*.31).rgb;chd*=.80+.35*vn(vSnP.xz*.21);float pe=smoothstep(.18,.62,pw+(dot(chd,vec3(.333))-.42)*-.7);diffuseColor.rgb=mix(diffuseColor.rgb,chd*.92,pe);sn*=1.-pe*(.80+.2*stp);`;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSnP;varying float vSnY;uniform sampler2D uSn,uCh;\n' + (s.fragmentShader.includes('float h21(') ? '' : VN)).replace('#include <roughnessmap_fragment>', `float slu=0.,wet=0.;float snv=vn(vSnP.xz*.9)*.6+vn(vSnP.xz*3.7)*.4;float sn=smoothstep(${mode === 'soft' ? '.30,.85' : '.50,.82'},vSnY+(snv-.5)*.28)*${amt.toFixed(2)};${mode === 'sand' ? 'if(vSnP.x>262.){float br=vSnP.x+(vn(vSnP.xz*.12)-.5)*7.+(vn(vSnP.xz*.9)-.5)*1.6;float mk=smoothstep(299.,306.,br);sn*=1.-smoothstep(300.5,303.,br);diffuseColor.rgb*=1.-.55*mk;}' : mode === 'laka' ? 'float zd=vn(vSnP.xz*.055)*.36+vn(vSnP.xz*.19+5.)*.38+vn(vSnP.xz*.8)*.26,dz=vn(vSnP.xz*7.3)*.5+vn(vSnP.zx*17.7+3.1)*.5;vec3 tr=mix(texture2D(map,vSnP.xz*.57).rgb,texture2D(map,mat2(.788,.616,-.616,.788)*vSnP.xz*.39+.4).rgb,smoothstep(.35,.65,vn(vSnP.xz*.31)));float tl=dot(tr,vec3(.333));float gr=smoothstep(.40,.56,zd+(dz-.5)*.16+(tl-.3)*.1);diffuseColor.rgb=mix(vec3(.135,.115,.062),vec3(.088,.118,.046),smoothstep(.3,.7,vn(vSnP.xz*.07+40.)))*(.45+tl*1.9);sn*=1.-gr*.93;' : mode === 'road' ? road : mode === 'pave' ? path : mode === 'plank' ? 'float seam=1.-smoothstep(.02,.16,dot(texture2D(map,vMapUv).rgb,vec3(.333)));sn*=1.-seam*.55;float pw=smoothstep(7.5,2.,abs(vSnP.z+32.))*step(262.,vSnP.x)*step(vSnP.y,1.);float dp=vn(vSnP.xz*vec2(.30,.9))*.6+vn(vSnP.xz*2.9)*.2+(texture2D(uSn,vSnP.xz*.37).b-.52)*1.1;sn*=1.-pw*.92*smoothstep(.40,.54,dp);' : ''}
vec2 rP=mat2(.788,.616,-.616,.788)*vSnP.xz;vec3 sA=mix(texture2D(uSn,vSnP.xz*.23).rgb,texture2D(uSn,rP*.171+.37).rgb,smoothstep(.35,.65,vn(vSnP.xz*.13+7.))),sB=texture2D(uSn,rP.yx*.047).rgb;float sl=(sA.b*.55+sB.b*.45)/.62;vec3 sC=vec3(.505,.54,.59)*mix(.35,1.65,clamp(sl*.5,0.,1.));{float dr=vn(vSnP.xz*.045)*.6+vn(vSnP.xz*.16)*.4;sC*=.80+.34*dr;sC=mix(sC*vec3(.93,.97,1.06),sC,dr);}sC=mix(sC,vec3(.27,.255,.24)*sl,slu*.80);diffuseColor.rgb=mix(diffuseColor.rgb,sC,sn);
#include <roughnessmap_fragment>
roughnessFactor=mix(mix(roughnessFactor,.16+.42*smoothstep(.35,.62,vn(vSnP.xz*.55)*.55+snv*.45),wet*.9),.86-.25*slu,sn);`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
if(vSnY>.5){vec2 nq=((sA.xy-.5)*1.7+(sB.xy-.5).yx*1.5)*sn*(1.-.6*smoothstep(20.,90.,length(vViewPosition)))+(vec2(vn(rP*.075+5.),vn(rP*.075+31.))-.5)*.34*sn;normal=normalize(normal+(viewMatrix*vec4(nq.x,0.,-nq.y,0.)).xyz);}`).replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=1.-sn;');
  };
  if (mode === 'road') { const o2 = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { o2.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', m.transparent ? '#include <opaque_fragment>\ngl_FragColor.a=diffuseColor.a*(1.-.94*smoothstep(.08,.40,sn));' : '#include <opaque_fragment>\ngl_FragColor.a=1.-clamp((1.-sn*1.15)*wet,0.,1.)*mix(.35,.95,smoothstep(.60,.34,vn(vSnP.xz*.55)*.55+snv*.45));'); }; }
  m.customProgramCacheKey = () => key + 'snow9' + amt + mode + !!m.transparent; return m;
}
const SNOW = { value: 1 };
function snowTop(m, amt = 1, rim = 0) {
  const old = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => { old.call(m, s, r); s.uniforms.uSnow = SNOW; s.uniforms.uNt = NIGHT;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp;uniform float uSnow,uNt;\n' + VN)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
float sUp=dot(nonPerturbedNormal,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz));
float sNo=vn(vLp.xz*5.)*.6+vn(vLp.xy*17.)*.4;
float sn=uSnow*${amt.toFixed(2)}*smoothstep(.55,.82,sUp+(sNo-.5)*.35);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.79,.88),sn);roughnessFactor=mix(roughnessFactor,.9,sn);metalnessFactor*=1.-sn;normal=normalize(mix(normal,nonPerturbedNormal,sn*.8));`)
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
#ifdef USE_CLEARCOAT
material.clearcoat*=1.-sn;
#endif`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
float rm=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.);totalEmissiveRadiance+=${rim.toFixed(2)}*rm*(.35+.65*saturate(sUp+.3))*mix(vec3(.10,.12,.15),vec3(.16,.22,.38),uNt);`); };
  m.customProgramCacheKey = () => key + 'top' + amt + rim; return m;
}
function leafMat(t, sway) {
  const m = new T.MeshStandardMaterial({ map: TEX[t], alphaTest: .42, side: T.DoubleSide, roughness: .95, vertexColors: true, envMapIntensity: 1.1 });
  m.onBeforeCompile = s => { s.uniforms.uT = TIME; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', `#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3].x*.7+instanceMatrix[3].z*.5;transformed.xz+=vec2(sin(uT*1.3+ph+position.y),cos(uT*1.1+ph+position.x))*${sway.toFixed(3)}*max(position.y,0.);\n#endif`); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.a*=1.+max(0.,fwidth(vMapUv.x)*160.-1.)*.12;'); };
  m.customProgramCacheKey = () => 'leaf' + sway; return m;
}
// drzewo ze zdjęcia: płaszczyzna zawsze przodem do kamery, w cieniu przodem do słońca. tv: wariant 0-3, wysokość
const SUND = { value: null }, FOK = { value: new T.Vector2(1e5, 1e5) }; // FOK: gdzie stoi gracz, drzewo między nim a kamerą znika
function treeMat() {
  const V = '#include <common>\nattribute vec2 tv;varying vec2 vTu;varying float vTd;uniform vec3 uSd;uniform vec2 uFok;\n', P = d => `#include <begin_vertex>
{vec3 bp=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;vec2 di=normalize(${d});float v=tv.x,c=mod(v,2.),r=floor(v*.5+.01);float cx=v<.5?.475:v<1.5?.480:v<2.5?.445:.498;
float by=v<.5?.050:v<1.5?.051:v<2.5?.033:.035;float fl=fract(bp.x*.37+bp.z*.73)<.5?-1.:1.;vec2 k=vec2((position.x-cx)*.8889*fl,position.y-by);transformed=vec3(di.y*k.x,k.y,-di.x*k.x)*tv.y;vTu=vec2((c+position.x)*.5,(1.-r+position.y)*.5);vTd=distance(bp.xz,cameraPosition.xz);vec2 kp=uFok-cameraPosition.xz;float kl=length(kp);if(kl<14.&&kl>.8){kp/=kl;vec2 kb=bp.xz-cameraPosition.xz;float kt=dot(kb,kp);if(kt>0.&&kt<kl-.25)vTd=min(vTd,1.6+abs(kb.x*kp.y-kb.y*kp.x)*1.3);}}`;
  const m = new T.MeshStandardMaterial({ map: TEX.drzewa, alphaTest: .45, side: T.DoubleSide, roughness: 1, envMapIntensity: .8 });
  const hook = (d, dep) => s => { s.uniforms.uSd = SKY.u.sun; s.uniforms.uFok = FOK; s.vertexShader = s.vertexShader.replace('#include <common>', V).replace('#include <begin_vertex>', P(d)); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vTu;varying float vTd;').replace('#include <map_fragment>', `vec4 tx=texture2D(map,vTu);diffuseColor.rgb*=tx.rgb;diffuseColor.a*=tx.a*(1.+max(0.,fwidth(vTu.x)*1280.-1.)*.07);${dep ? '' : 'if(smoothstep(1.8,3.2,vTd)<fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))+.004)discard;'}`); if (!dep) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize((viewMatrix*vec4(0.,.8,0.,0.)).xyz+vec3(0.,0.,.7));vec3 nonPerturbedNormal=normal;'); };
  m.onBeforeCompile = hook('cameraPosition.xz-bp.xz+vec2(.001,0.)'); m.customProgramCacheKey = () => 'drzewo';
  m.dep = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: TEX.drzewa, alphaTest: .4, side: T.DoubleSide }); m.dep.onBeforeCompile = hook('uSd.xz', 1); m.dep.customProgramCacheKey = () => 'drzewoC'; return m;
}
const SIGNS = ['KEBAB U ZDZICHA', 'LOMBARD', 'APTEKA', 'PIEKARNIA', 'MONOPOLOWY 24H', 'FRYZJER', 'KWIACIARNIA', 'PIEROGARNIA', 'SZEWC', 'BAR MLECZNY', 'KSERO', 'OPTYK', 'RYBY I FRYTKI', 'WARZYWA', 'KSIĘGARNIA', 'GOFRY',
  'TUNING', 'LAKIERNIA', 'CIUCHY', 'SALON AUT', 'KANTOR', 'HOTEL WILK', 'WARSZTAT', 'ZAPIEKANKI'];
// wspólny atlas: wnętrza budek, plakaty, szyldy na molo, rozkład jazdy. [x, y, szer., wys.] w pikselach
const DECO = { gofry: [0, 0, 512, 256], grzaniec: [512, 0, 512, 256], pamiatki: [0, 256, 512, 256], ryby: [512, 256, 512, 256], p0: [0, 512, 256, 256], p1: [256, 512, 256, 256], p2: [512, 512, 256, 256], p3: [768, 512, 256, 256], n_grz: [0, 768, 512, 128], n_pam: [512, 768, 512, 128], menu: [0, 896, 128, 128], jazda: [128, 896, 128, 128], kram: [256, 896, 512, 128] };
function decoAtlas(g) {
  const q = rng(41), F = (s, w = 800) => `${w} ${s}px Archivo,"Arial Narrow",sans-serif`, tx = (t, x, y, s, c, w) => { g.font = F(s, w); g.fillStyle = c; g.fillText(t, x, y); }, r = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, dot = (c, x, y, a, b = a) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); };
  g.textAlign = 'center'; g.textBaseline = 'middle'; r('#222', 0, 0, 1024, 1024);
  const room = (k, wall, items) => { // ciepłe wnętrze: ściana z desek, półki, tablica z cenami
    const [x, y] = DECO[k]; r(wall, x, y, 512, 256); for (let i = 0; i < 512; i += 32) r('rgba(60,25,5,.16)', x + i, y, 2, 256); const s = g.createRadialGradient(x + 256, y + 40, 10, x + 256, y + 90, 290); s.addColorStop(0, 'rgba(255,236,180,.75)'); s.addColorStop(1, 'rgba(50,18,4,.55)'); g.fillStyle = s; g.fillRect(x, y, 512, 256);
    for (const h of [74, 138]) { r('#4a2a16', x + 14, y + h, 300, 7); for (let i = 0; i < 13; i++) { const X = x + 28 + i * 22, c = items[q() * items.length | 0]; if (q() < .5) { r(c, X - 7, y + h - 30, 14, 30); r('#f3e6cc', X - 6, y + h - 22, 12, 9); } else { dot(c, X, y + h - 11, 10, 11); r('#3a2416', X - 5, y + h - 25, 10, 5); } } }
    r('#1d2420', x + 338, y + 24, 152, 128); r('#7a4c26', x + 338, y + 20, 152, 5); tx('CENNIK', x + 414, y + 42, 19, '#f6efdc'); for (let i = 0; i < 5; i++) { r('#dcd6c4', x + 350, y + 62 + i * 17, 60 + q() * 30, 5); r('#ffcf6a', x + 456, y + 62 + i * 17, 22, 5); } r('#5a341c', x, y + 206, 512, 50); r('#8a5a34', x, y + 204, 512, 7); };
  const foto = (k, i) => { const [x, y, w, h] = DECO[k]; g.drawImage(TEX.wnetrza.image, i % 2 * 512, (i >> 1) * 256, 512, 256, x, y, w, h); };
  room('gofry', '#d9a066', ['#f2c063', '#c8443a', '#f7e9c8', '#7a3f22']); room('grzaniec', '#b5713f', ['#8c1f28', '#c9572e', '#e0a43a', '#51301c']); room('pamiatki', '#c79a6a', ['#3f86a8', '#e8c45a', '#d3574a', '#efe7d6', '#5a8f6a']); room('ryby', '#9fb3ac', ['#dfe7e6', '#4f8d99', '#e9b44c', '#c9d5d2']);
  { const [x, y] = DECO.gofry; for (let i = 0; i < 6; i++) { const X = x + 40 + i * 46; r('#e3a24a', X, y + 168, 34, 34); g.fillStyle = '#b06f26'; for (let a = 1; a < 4; a++) { g.fillRect(X + a * 8.5 - 1, y + 168, 2, 34); g.fillRect(X, y + 167 + a * 8.5, 34, 2); } dot('#fff6e8', X + 17, y + 170, 12, 7); dot('#c5302f', X + 17, y + 165, 4); } r('#3b3f45', x + 352, y + 166, 60, 38); r('#8d949b', x + 352, y + 164, 60, 5); }
  { const [x, y] = DECO.grzaniec; for (const X of [70, 170, 380]) { r('#7d848b', x + X, y + 158, 64, 48); r('#aeb5bb', x + X - 4, y + 154, 72, 7); g.fillStyle = 'rgba(255,255,255,.22)'; for (let i = 0; i < 4; i++) dot('rgba(255,250,240,.18)', x + X + 32 + (q() - .5) * 26, y + 140 - i * 20, 14 + i * 4, 12); } }
  { const [x, y] = DECO.ryby; for (let i = 0; i < 7; i++) { const X = x + 50 + i * 40; dot('#a9bcc4', X, y + 190, 17, 7); g.fillStyle = '#8fa5ae'; g.beginPath(); g.moveTo(X + 14, y + 190); g.lineTo(X + 25, y + 182); g.lineTo(X + 25, y + 198); g.fill(); dot('#1a1d20', X - 11, y + 188, 1.8); } }
  { const [x, y] = DECO.pamiatki; for (let i = 0; i < 6; i++) { const X = x + 44 + i * 48; dot(['#e8c45a', '#d3574a', '#3f86a8'][i % 3], X, y + 184, 16, 19); dot('#fff', X - 5, y + 178, 4, 5); } }
  foto('gofry', 0); foto('grzaniec', 2); foto('pamiatki', 2); foto('ryby', 1);
  // plakaty (rysowane na kwadracie, na słupie wychodzą pionowe)
  let [x, y] = DECO.p0; r('#efe9dc', x, y, 256, 256); r('#b3211f', x, y, 256, 54); tx('ZAGINĘŁA', x + 128, y + 30, 45, '#fff'); r('#c9c2b3', x + 46, y + 66, 164, 118); dot('#6b4a38', x + 128, y + 116, 42, 44); dot('#e8c3a6', x + 128, y + 122, 27, 31); dot('#6b4a38', x + 128, y + 96, 31, 14); dot('#3b4a5c', x + 128, y + 186, 62, 30); r('#efe9dc', x, y + 184, 256, 72); tx('IGA', x + 128, y + 207, 40, '#1b1b1d'); tx('Ktokolwiek widział?', x + 128, y + 238, 20, '#1b1b1d', 600);
  [x, y] = DECO.p1; { const s = g.createLinearGradient(0, y, 0, y + 256); s.addColorStop(0, '#120b2a'); s.addColorStop(1, '#8b1c6b'); g.fillStyle = s; g.fillRect(x, y, 256, 256); for (let i = 0; i < 5; i++) { g.strokeStyle = ['#ff2a9d', '#38d6ff'][i & 1]; g.lineWidth = 5; g.beginPath(); for (let a = 0; a <= 256; a += 8) g.lineTo(x + a, y + 128 + i * 16 + Math.sin(a * .035 + i) * 15); g.stroke(); } tx('FALA', x + 128, y + 58, 74, '#fff'); tx('CO NOC DO RANA', x + 128, y + 232, 24, '#ffd1ec'); }
  [x, y] = DECO.p2; r('#f2b431', x, y, 256, 256); dot('#e4572e', x + 128, y + 130, 74); dot('#fff3d8', x + 128, y + 130, 50); g.strokeStyle = '#1d3a44'; g.lineWidth = 6; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(x + 128 - Math.cos(a) * 72, y + 130 - Math.sin(a) * 72); g.lineTo(x + 128 + Math.cos(a) * 72, y + 130 + Math.sin(a) * 72); g.stroke(); } tx('ZIMA NA MOLO', x + 128, y + 30, 33, '#1d3a44'); tx('gofry, młyn, morze', x + 128, y + 232, 25, '#1d3a44', 700);
  [x, y] = DECO.p3; r('#1f5a63', x, y, 256, 256); r('#e8e2d2', x + 18, y + 90, 220, 84); tx('MOTO GIEŁDA', x + 128, y + 48, 34, '#ffe08a'); r('#c6402f', x + 44, y + 128, 168, 26); r('#c6402f', x + 82, y + 104, 86, 26); r('#cfe3e8', x + 90, y + 109, 32, 18); r('#cfe3e8', x + 128, y + 109, 32, 18); dot('#17191c', x + 78, y + 156, 14); dot('#17191c', x + 178, y + 156, 14); tx('niedziela od 6:00', x + 128, y + 210, 26, '#fff', 700);
  for (const [k, t, b, c] of [['n_grz', 'GRZANIEC', '#4a1518', '#ffcf7a'], ['n_pam', 'PAMIĄTKI', '#173844', '#ffe6b0']]) { [x, y] = DECO[k]; r(b, x, y, 512, 128); g.strokeStyle = c; g.lineWidth = 4; g.strokeRect(x + 9, y + 9, 494, 110); tx(t, x + 256, y + 69, 82, c); }
  [x, y] = DECO.menu; r('#6b4122', x, y, 128, 128); r('#1b211e', x + 8, y + 8, 112, 112); tx('DZIŚ', x + 64, y + 27, 24, '#fff'); for (let i = 0; i < 5; i++) { r('#e8e2d0', x + 20, y + 48 + i * 14, 36 + q() * 22, 4); r('#ffc65a', x + 90, y + 48 + i * 14, 18, 4); }
  [x, y] = DECO.jazda; r('#f2f0ea', x, y, 128, 128); r('#1f4fa0', x, y, 128, 26); tx('ROZKŁAD', x + 64, y + 14, 19, '#fff'); for (let i = 0; i < 9; i++) for (let k = 0; k < 6; k++) if (q() < .8) r('#44484e', x + 8 + k * 20, y + 36 + i * 10, 12, 4);
  foto('kram', 3);
}
const MAT = {};
function makeMaterials() {
  for (const s of ['glass', 'plaster', 'brick', 'panel']) MAT[s] = facadeMat(s);
  MAT.shop = facadeMat('', true);
  MAT.flat = macro(std(null, null, { roughness: .78 }), .30, .9);
  MAT.plask = macro(std(null, null, { roughness: .9 }), .30, .9); // płaskie i odśnieżone: podkłady, perony, boiska
  MAT.mark = std(null, null, { roughness: .75, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, transparent: true, opacity: .9 });
  MAT.mark.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMk;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMk=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMk;' + VN).replace('#include <color_fragment>', '#include <color_fragment>\n{float w=vn(vMk.xz*.7)*.45+vn(vMk.xz*3.7)*.35+vn(vMk.xz*17.)*.2;diffuseColor.rgb*=.50+.38*w;diffuseColor.a*=smoothstep(.22,.62,w);}'); };
  MAT.bank = snow(std(null, null, { roughness: 1, color: '#85827e' }), .96, 'soft');
  MAT.road = macro(std('asphalt', 'asphalt_n', { roughness: .84 }, .7, 2), .34, .06);
  MAT.pave = macro(std('pave', 'pave_n', { roughness: .8 }, 1.1, 1.5), .22);
  MAT.grass = macro(std('grass', 'grass_n', { roughness: 1, envMapIntensity: .8 }, .9), .55, .05);
  MAT.sand = macro(std('sand', 'sand_n', { roughness: 1 }, 1), .16);
  MAT.conc = macro(std('conc', 'conc_n', { roughness: .9 }, .8), .15);
  MAT.wood = std('wood', 'wood_n', { roughness: 1, envMapIntensity: .8 });
  MAT.roof = std('roof', 'roof_n', { roughness: .85 }, 1);
  MAT.metal = std('metal', 'metal_n', { roughness: .5, metalness: .35 }, 1);
  MAT.fir = snow(std(null, null, { roughness: .95, side: T.DoubleSide }), .95, 'soft'); MAT.leaf = leafMat('leaf', .012); MAT.palm = MAT.leaf; MAT.tuft = MAT.leaf; MAT.tree = treeMat();
  const rl = canvasTex(64, 64, g => { g.clearRect(0, 0, 64, 64); g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 6); g.fillRect(0, 56, 64, 5); for (let x = 3; x < 64; x += 16) g.fillRect(x, 0, 4, 64); });
  MAT.rail = new T.MeshStandardMaterial({ map: rl, alphaTest: .4, side: T.DoubleSide, vertexColors: true, roughness: .5, metalness: .5 });
  MAT.ao = new T.MeshBasicMaterial({ color: 0, transparent: true, depthWrite: false, opacity: .5, map: canvasTex(4, 64, (g, w, h) => { const q = g.createLinearGradient(0, h, 0, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.6, 'rgba(255,255,255,.3)'); q.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = q; g.fillRect(0, 0, w, h); }, false), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const ST = [['#16181c', '#ffd27a'], ['#8f1f1b', '#fff3df'], ['#f0ebdf', '#1c3a34'], ['#123c46', '#bff3ee'], ['#1b1a22', '#ff7d66'], ['#e3a92c', '#1c1710'], ['#20304f', '#f4f1e8'], ['#1a1d1b', '#8ff0a4']];
  const POD = ['NA OSTRO I ŁAGODNIE', 'SKUP · SPRZEDAŻ · ZŁOTO', 'LEKI · WITAMINY', 'PIECZYWO PROSTO Z PIECA', 'NAPOJE · PRZEKĄSKI', 'DAMSKI I MĘSKI', 'KWIATY · BUKIETY', 'LEPIONE RĘCZNIE', 'NAPRAWA OBUWIA', 'DOMOWE OBIADY', 'WYDRUKI · SKANY', 'BADANIE WZROKU', 'ŚWIEŻO Z KUTRA', 'PROSTO Z POLA', 'NOWOŚCI I LEKTURY', 'Z BITĄ ŚMIETANĄ'], KOL = ['#b3341f', '#d9a11f', '#1c8f63', '#b9702c', '#2a5fb4', '#8f2440', '#4f8a3c', '#c0632a', '#6b4a35', '#2c7f94', '#4a5a70', '#2a78a8', '#1f6f8c', '#5f8f2c', '#5a4680', '#c9762c'];
  const st = canvasTex(2048, 1024, g => { SIGNS.forEach((s, i) => { const x = (i % 3) * 682, y = (i / 3 | 0) * 128, k = i < 16, [b0, f0] = ST[(i * 5 + (i / 3 | 0)) % 8], bg = k ? '#15181d' : b0, fg = k ? '#fff8ea' : f0; g.fillStyle = bg; g.fillRect(x, y, 682, 128); const q = g.createLinearGradient(0, y, 0, y + 128); q.addColorStop(0, 'rgba(255,255,255,.14)'); q.addColorStop(.5, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(0,0,0,.28)'); g.fillStyle = q; g.fillRect(x, y, 682, 128); if (k) { g.fillStyle = KOL[i]; g.fillRect(x, y, 682, 12); g.fillRect(x, y + 94, 682, 34); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x, y + 12, 682, 2); } let f = k ? 74 : 84; do { g.font = `${k ? 900 : 800} ${f}px Archivo,"Arial Narrow",sans-serif`; f -= 3; } while (g.measureText(s).width > 610); g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = k ? KOL[i] : fg; g.shadowBlur = k ? 22 : i % 2 ? 0 : 14; g.fillStyle = fg; g.fillText(s, x + 341, y + (k ? 56 : 69)); g.shadowBlur = 0; if (k) { g.font = '700 23px Archivo,sans-serif'; g.fillStyle = '#fff'; g.fillText(POD[i], x + 341, y + 112); } }); }, false);
  MAT.sign = new T.MeshStandardMaterial({ map: st, emissiveMap: st, emissive: 0xffffff, emissiveIntensity: .15, vertexColors: true, roughness: .5 });
  for (const k of ['glass', 'plaster', 'brick', 'panel', 'shop', 'conc', 'roof', 'metal', 'grass', 'pave', 'flat']) snow(MAT[k], k === 'pave' ? .86 : .96, k === 'pave' ? 'pave' : k === 'grass' ? 'laka' : '');
  snow(MAT.wood, .97, 'plank'); snow(MAT.sand, .8, 'sand'); snow(MAT.road, .88, 'road'); snow(MAT.mark, .55, 'road'); for (const k of ['leaf']) snow(MAT[k], .92, 'soft');
  { const a = canvasTex(1024, 1024, decoAtlas, false); MAT.art = new T.MeshStandardMaterial({ map: a, emissiveMap: a, emissive: 0xffffff, emissiveIntensity: .3, vertexColors: true, roughness: .7 }); }
  MAT.lamp = new T.MeshStandardMaterial({ color: 0xfff1cf, emissive: 0xffc98a, emissiveIntensity: 0 });
}

/* kolory zapisane tekstem ('#aebccb') rozszyfrowane raz, a nie w każdej klatce */
{ const f = T.Color.prototype.setStyle, M = new Map(); T.Color.prototype.setStyle = function (s, c) { if (c !== undefined && c !== T.SRGBColorSpace || s.length !== 7) return f.call(this, s, c); const q = M.get(s); if (q) { this.r = q[0]; this.g = q[1]; this.b = q[2]; return this; } f.call(this, s, c); if (M.size < 800) M.set(s, [this.r, this.g, this.b]); return this; }; }
/* ---- obraz końcowy: poświata, tonacja, winieta ---- */
const POST = {
  on: false, ok: null,
  init(r) {
    this.r = r; this.ok = r.capabilities.isWebGL2 && (r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float'));
    this.cam = new T.Camera(); this.sc = new T.Scene(); if (touch && r.capabilities.isWebGL2) { const g = r.getContext(), b = g.blitFramebuffer; g.blitFramebuffer = function (...a) { b.apply(g, a); if (POST.eko) g.invalidateFramebuffer(g.READ_FRAMEBUFFER, [g.COLOR_ATTACHMENT0]); }; } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2)); this.tri = new T.Mesh(g); this.tri.frustumCulled = false; this.sc.add(this.tri);
    const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', mk = (fs, un) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: 'varying vec2 u;uniform sampler2D a;uniform vec2 px;' + fs, uniforms: { a: { value: null }, px: { value: new T.Vector2() }, ...un }, depthTest: false, depthWrite: false, toneMapped: false });
    const box = 'vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,mod(float(i),2.)<.5?-1.:1.);s+=min(max(texture2D(a,u+o*px).rgb,0.),vec3(24.));}s*=.25;';
    this.br = mk('void main(){' + box + 'float l=max(s.r,max(s.g,s.b));gl_FragColor=vec4(s*smoothstep(.95,2.4,l),1.);}'); this.dn = mk('void main(){' + box + 'gl_FragColor=vec4(s,1.);}');
    this.up = mk('void main(){vec3 s=texture2D(a,u).rgb*4.;s+=(texture2D(a,u+vec2(px.x,0.)).rgb+texture2D(a,u-vec2(px.x,0.)).rgb+texture2D(a,u+vec2(0.,px.y)).rgb+texture2D(a,u-vec2(0.,px.y)).rgb)*2.;s+=texture2D(a,u+px).rgb+texture2D(a,u-px).rgb+texture2D(a,u+vec2(px.x,-px.y)).rgb+texture2D(a,u+vec2(-px.x,px.y)).rgb;gl_FragColor=vec4(s/16.,1.);}'); this.up.blending = T.AdditiveBlending; this.up.transparent = true;
    OBR.init(mk); const FIN = `uniform sampler2D b,o,d;uniform float ex,nt,t,nr,fr,dn;uniform vec3 sc,sd;uniform mat4 iv;uniform vec2 pr;uniform vec3 cp;uniform float sr;
float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}float lz(vec2 q){float z=texture2D(d,q).r;return nr*fr/(fr-z*(fr-nr));}
vec3 rrt(vec3 v){vec3 a=v*(v+.0245786)-.000090537;vec3 c=v*(.983729*v+.4329510)+.238081;return a/c;}
vec3 aces(vec3 c){const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777);const mat3 B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);return clamp(B*rrt(A*c*ex/.6),0.,1.);}
void main(){vec4 a0=texture2D(a,u);vec3 c=max(a0.rgb,0.);
if(sr>0.&&a0.a<.97){float z=lz(u);if(z<110.){vec3 P=vec3((u*2.-1.)/pr*z,-z),w=(iv*vec4(P,1.)).xyz;vec2 tl=(vec2(n2(w.xz*3.1),n2(w.xz*3.1+31.))-.5)*.05+(vec2(n2(w.xz*11.),n2(w.xz*11.+17.))-.5)*.035;vec3 N=normalize((vec4(normalize(vec3(tl.x,1.,tl.y)),0.)*iv).xyz),V=normalize(P),R=reflect(V,N);float st=.25+z*.02,j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))),hit=0.;vec3 Q=P+R*st*j;vec2 q=u;
for(int i=0;i<20;i++){if(float(i)>=sr)break;Q+=R*st;st*=sr<15.?1.42:1.24;if(Q.z>-.3)break;q=Q.xy*pr/-Q.z*.5+.5;if(q.x<0.||q.x>1.||q.y>1.||q.y<0.)break;float e=-Q.z-lz(q);if(e>0.){if(e<st*1.6+.4){hit=1.;break;}}}
float F=.05+.95*pow(1.-max(dot(-V,N),0.),4.);vec2 eg=smoothstep(vec2(0.),vec2(.08),q)*smoothstep(vec2(1.),vec2(.92),q);vec3 rc=min(texture2D(a,q).rgb*.5+texture2D(a,q+vec2(0.,px.y*3.)).rgb*.25+texture2D(a,q-vec2(0.,px.y*3.)).rgb*.25,vec3(6.));c=mix(c,rc,hit*eg.x*eg.y*(1.-a0.a)*min(F*1.2+.07,.72)*smoothstep(110.,60.,z));}}
{const vec3 W=vec3(.2126,.7152,.0722);float l0=dot(c,W),la=(dot(min(texture2D(a,u+vec2(px.x,0.)).rgb,vec3(20.)),W)+dot(min(texture2D(a,u-vec2(px.x,0.)).rgb,vec3(20.)),W)+dot(min(texture2D(a,u+vec2(0.,px.y)).rgb,vec3(20.)),W)+dot(min(texture2D(a,u-vec2(0.,px.y)).rgb,vec3(20.)),W))*.25;c*=clamp(1.+${touch ? '1.35' : '.9'}*(l0-la)/(l0+la+.04),.76,1.3);
vec2 oo=texture2D(o,u).rg;c*=mix(vec3(oo.r),vec3(1.),smoothstep(1.2,3.,l0))*vec3(1.)+(1.-oo.r)*vec3(.03,.05,.085)*(1.-nt)*l0;float z=texture2D(d,u).r;z=nr*fr/(fr-z*(fr-nr));vec3 rd=normalize((iv*vec4((u*2.-1.)/pr,-1.,0.)).xyz);float sf=max(dot(rd,sd),0.);float hz=(1.-exp(-max(z-12.,0.)*.0032))*dn;c+=sc*(pow(sf,5.)*.42+.03)*hz+sc*oo.g*dn*.55;}c+=texture2D(b,u).rgb*mix(.10,.20,nt);c=aces(c);float l=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(l),c,mix(1.26,.92,nt)),0.);c=mix(c,c*c*(3.-2.*c),mix(.38,.2,nt));c+=mix(vec3(.0,.002,.005),vec3(.012,.005,-.010),smoothstep(.1,.8,l))*(1.-nt*.4);
vec2 q=u-.5;c*=1.-dot(q,q)*.42;c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy+t,vec2(12.9898,78.233)))*43758.5453)-.5)*.014;gl_FragColor=vec4(c,1.);}`, UN = { sr: { value: 1 }, cp: { value: new T.Vector3() }, o: { value: null }, d: { value: null }, nr: { value: .35 }, fr: { value: 900 }, dn: { value: 1 }, sc: { value: new T.Color() }, sd: { value: new T.Vector3() }, iv: { value: new T.Matrix4() }, pr: { value: new T.Vector2() }, b: { value: null }, ex: { value: 1 }, nt: { value: 0 }, t: { value: 0 } }; this.fin = mk(FIN, UN);
    { const a = FIN.indexOf('if(sr>0.'), b = FIN.indexOf('{const vec3 W='), w = (t, x, y) => { if (!t.includes(x)) throw new Error('obraz: ' + x); return t.replace(x, y); }; let q = FIN.slice(0, a) + FIN.slice(b); q = w(q, 'vec2 oo=texture2D(o,u).rg;', 'vec2 oo=vec2(1.,0.);'); q = w(q, 'float z=texture2D(d,u).r;z=nr*fr/(fr-z*(fr-nr));', ''); q = w(q, 'float hz=(1.-exp(-max(z-12.,0.)*.0032))*dn;', 'float hz=.1*dn;'); this.lek = mk(q, UN); }
  },
  size(w, h, q) {
    this.free(); this.kl = 0; this.eko = touch && EKO.v > 0; this.on = this.ok && q > 0; if (!this.on) return; const o = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false };
    const lite = touch && q < 2; this.rt = new T.WebGLRenderTarget(w, h, { ...o, depthBuffer: true, samples: touch && SET.lv > 4 ? 0 : q > 2 || touch ? 2 : 4 }); if (this.eko) { /* telefon: głębi nikt później nie czyta, więc karta nie musi jej zapisywać, a kolor zajmuje połowę miejsca */ this.r.properties.get(this.rt).__ignoreDepthValues = true; if (this.maly()) { for (const k of [this.rt]) { k.texture.internalFormat = 'R11F_G11F_B10F'; k.texture.format = 'RGB'; } } } else { this.rt.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType); this.rt.depthTexture.minFilter = this.rt.depthTexture.magFilter = T.NearestFilter; } OBR.size(w, h, q); this.lv = []; let a = w >> (lite ? 2 : 1), b = h >> (lite ? 2 : 1); for (let i = 0; i < (lite ? 3 : 5) && a > 8 && b > 8; i++, a >>= 1, b >>= 1) this.lv.push(new T.WebGLRenderTarget(a, b, o));
  },
  // czy karta umie rysować do koloru zapisanego na 32 bitach (zamiast 64); sprawdzane raz, na małej próbce z wygładzaniem
  ma: null, maly() {
    if (this.ma !== null) return this.ma; const g = this.r.getContext(); let ok = false; try { while (g.getError()); const f = g.createFramebuffer(), b = g.createRenderbuffer(), t = g.createTexture(); g.bindRenderbuffer(g.RENDERBUFFER, b); g.renderbufferStorageMultisample(g.RENDERBUFFER, 2, g.R11F_G11F_B10F, 8, 8); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.RENDERBUFFER, b); ok = g.checkFramebufferStatus(g.FRAMEBUFFER) === g.FRAMEBUFFER_COMPLETE;
      g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.R11F_G11F_B10F, 8, 8, 0, g.RGB, g.HALF_FLOAT, null); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.RENDERBUFFER, null); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); ok = ok && g.checkFramebufferStatus(g.FRAMEBUFFER) === g.FRAMEBUFFER_COMPLETE && g.getError() === g.NO_ERROR; g.bindFramebuffer(g.FRAMEBUFFER, null); g.deleteFramebuffer(f); g.deleteRenderbuffer(b); g.deleteTexture(t); } catch { ok = false; } this.r.resetState(); return this.ma = ok;
  },
  free() { OBR.free(); this.rt?.depthTexture?.dispose(); this.rt?.dispose(); this.lv?.forEach(l => l.dispose()); this.rt = null; this.lv = []; },
  pass(m, src, dst, clear = true) { m.uniforms.a.value = src.texture; m.uniforms.px.value.set(1 / src.width, 1 / src.height); this.tri.material = m; this.r.setRenderTarget(dst); this.r.autoClear = clear; this.r.render(this.sc, this.cam); this.r.autoClear = true; },
  render(sc, cam) {
    const r = this.r, eko = this.eko || EKO.v > 0; if (!this.on) { r.setRenderTarget(null); r.render(sc, cam); return; }
    r.setRenderTarget(this.rt); r.render(sc, cam); const L = this.lv, sh = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; // na słabszym telefonie poświata liczy się co drugą klatkę
    if (!(EKO.v > 0 && this.kl++ % (touch ? 4 : 2))) { this.pass(this.br, this.rt, L[0]); for (let i = 1; i < L.length; i++) this.pass(this.dn, L[i - 1], L[i]); for (let i = L.length - 1; i > 0; i--) this.pass(this.up, L[i], L[i - 1], false); }
    if (!eko) OBR.run(this, cam); const f = this.fin.uniforms; f.o.value = eko ? (this.w1 ||= (() => { const t = new T.DataTexture(new Uint8Array([255, 0, 0, 255]), 1, 1); t.needsUpdate = true; return t; })()) : OBR.A.texture; f.d.value = this.rt.depthTexture; f.nr.value = cam.near; f.fr.value = cam.far; f.sr.value = G.room || SET.q < 1 || eko ? 0 : touch && SET.q < 2 ? 12 : 20; f.dn.value = G.room ? 0 : 1 - NIGHT.value * .8; f.sc.value.copy(SKY.u.sunC.value); f.sd.value.copy(SKY.u.sun.value); f.iv.value.copy(cam.matrixWorld); f.pr.value.set(cam.projectionMatrix.elements[0], cam.projectionMatrix.elements[5]); f.b.value = L[0].texture; f.ex.value = r.toneMappingExposure * (touch ? 1.16 : 1); f.nt.value = NIGHT.value; f.t.value = (performance.now() % 1000) | 0; this.pass(this.eko ? this.lek : this.fin, this.rt, null); r.shadowMap.autoUpdate = sh;
  }
};
