/* Dopasowanie do sprzętu: rozpoznanie karty graficznej, tryb lekki z prostymi materiałami, podpowiedź o akceleracji. */
'use strict';
const GPU = (() => { let name = ''; try { const c = document.createElement('canvas'), g = c.getContext('webgl2') || c.getContext('webgl'), x = g.getExtension('WEBGL_debug_renderer_info'); name = String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)); g.getExtension('WEBGL_lose_context')?.loseContext(); } catch { }
  const soft = /swiftshader|llvmpipe|softpipe|basic render|software/i.test(name), strong = /rtx|gtx 1[06-9]|gtx 9[78]|radeon.{0,8}(rx|pro) ?\d|apple m\d|arc.{0,6}[ab]\d{3}/i.test(name) && !/vega|rx ?5[0-6]0/i.test(name), m = name.match(/ANGLE \([^,]*, ([^,(]+(?:\([RTM]+\)[^,(]*)*)/); return { name, soft, strong, kr: soft ? 'brak, liczy procesor' : (m ? m[1] : name).replace(/\((R|TM)\)/g, '').replace(/ Direct3D.*| \(0x.*/, '').trim() || 'nieznana' }; })();
const LEK = {
  on: false, C: new Map(), U: { uD: { value: null } },
  // tani odpowiednik materiału: światło liczone prosto, śnieg z jednej tekstury zamiast szumów
  tani(m) {
    if (this.C.has(m)) return this.C.get(m); const key = Object.keys(MAT).find(k => MAT[k] === m), kol = m === this.kol; let l = null;
    if ((key || kol) && m.isMeshStandardMaterial && key !== 'glow') {
      l = new T.MeshLambertMaterial({ map: m.map, vertexColors: m.vertexColors, side: m.side, alphaTest: m.alphaTest, transparent: m.transparent, opacity: m.opacity, depthWrite: m.depthWrite, polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits, emissiveMap: m.emissiveMap });
      l.color = m.color; l.emissive = m.emissive; Object.defineProperty(l, 'emissiveIntensity', { get: () => m.emissiveIntensity, set() { } }); l.userData.tani = 1;
      const fac = /^(glass|plaster|brick|panel|shop)$/.test(key), T0 = /^(tree|leaf|palm|tuft)$/.test(key);
      if (T0) { l.onBeforeCompile = m.onBeforeCompile; if (key !== 'tree') l.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.67,.74),.27);'); }; }
      else l.onBeforeCompile = s => {
        s.uniforms.uSn = { value: TEX.snieg }; s.uniforms.uAs = { value: TEX.asphalt }; s.uniforms.uNight = NIGHT; s.uniforms.uO = { value: fac ? m.roughnessMap : null };
        s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vQ;varying float vUp;${kol ? 'attribute vec3 rd;varying vec3 vR;' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvec4 q4=vec4(transformed,1.);vec3 qn=normal;\n#ifdef USE_INSTANCING\nq4=instanceMatrix*q4;qn=mat3(instanceMatrix)*qn;\n#endif\nvQ=(modelMatrix*q4).xyz;vUp=normalize(mat3(modelMatrix)*qn).y;${kol ? 'vR=rd;' : ''}`);
        const rut = 'float g2=texture2D(uSn,vQ.zx*.05).b,tr=smoothstep(1.15,.1,abs(ln-.78+(g2-.6)*.9));float bt=smoothstep(.12,.85,tr-(g-.6)*1.5-(g2-.6)*1.2)*.88;', sn = 'vec3(.52,.565,.62)*(.42+g*1.05)';
        const F = fac ? 'diffuseColor.rgb*=mix(vec3(1.),vColor,texture2D(uO,vMapUv).r);' : '#include <color_fragment>';
        const S = kol ? `float hw=vR.z,x=abs(vR.x),ln=hw>2.4?abs(x-hw*.5):x;if(x+(g-.6)*.7>hw)discard;${rut}diffuseColor.rgb=mix(${sn},vec3(.10,.105,.115)+texture2D(uAs,vQ.xz*.17).rgb*.45,bt);`
          : key === 'road' ? `vec2 ru=abs(mod(vQ.xz+288.,64.)-32.);float ln=abs(min(ru.x,ru.y)-2.9);${rut}bt*=step(min(ru.x,ru.y),7.);float zb=smoothstep(1.9,1.2,abs(max(ru.x,ru.y)-9.4))*smoothstep(6.6,5.6,min(ru.x,ru.y));bt=max(bt,zb*smoothstep(.95,.45,g));diffuseColor.rgb=mix(${sn},vec3(.10,.105,.115)+diffuseColor.rgb*.5,max(bt,.35*step(max(ru.x,ru.y),9.)));`
            : key === 'mark' ? `vec2 ru=abs(mod(vQ.xz+288.,64.)-32.);float ln=abs(min(ru.x,ru.y)-2.9);${rut}float zb=smoothstep(1.9,1.2,abs(max(ru.x,ru.y)-9.4))*smoothstep(6.6,5.6,min(ru.x,ru.y));bt=max(bt,zb*smoothstep(.95,.45,g));diffuseColor.rgb*=.5;diffuseColor.a*=.06+.94*bt;` : key === 'pave' ? `diffuseColor.rgb=mix(diffuseColor.rgb*.9,${sn},smoothstep(.42,.66,g)*.8);` : key === 'grass' ? `float g3=texture2D(uSn,vQ.xz*.016).b,g4=texture2D(uSn,vQ.zx*.037).b;float gr=smoothstep(.54,.66,g3*.5+g4*.5+(g-.6)*.35);diffuseColor.rgb=mix(${sn},mix(vec3(.135,.115,.062),vec3(.088,.118,.046),smoothstep(.5,.7,g4))*(.5+dot(diffuseColor.rgb,vec3(.5))),gr*.93*smoothstep(.5,.75,vUp));` : key === 'sand' ? `float br=vQ.x+(g-.5)*6.;diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.55*smoothstep(299.,306.,br)),${sn},smoothstep(.5,.75,vUp)*(1.-smoothstep(300.5,303.,br)*step(262.,vQ.x)));` : /^(okt|sign|art|siatka|rail|lamp)$/.test(key) ? '' : key === 'plask' ? `diffuseColor.rgb=mix(diffuseColor.rgb*.8,${sn},smoothstep(.52,.74,g)*.7);` : `diffuseColor.rgb=mix(diffuseColor.rgb,${sn},smoothstep(.5,.75,vUp));`;
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ;varying float vUp;uniform sampler2D uSn,uAs,uO;uniform float uNight;' + (kol ? 'varying vec3 vR;' : '')).replace('#include <color_fragment>', `${F}\ndiffuseColor.rgb*=1.35;${/^(okt|sign|art|siatka|rail|lamp)$/.test(key) ? 'float g=0.;' : fac || /^sz[gz]$/.test(key) ? 'float g=vUp>.45?texture2D(uSn,vQ.xz*.23).b:0.;' : key === 'grass' ? 'float g=texture2D(uSn,vQ.xz*.2).b;' : 'float g=mix(texture2D(uSn,vQ.xz*.23).b,texture2D(uSn,mat2(.788,.616,-.616,.788)*vQ.xz*.171).b,.5+.5*sin(vQ.x*.11+sin(vQ.z*.09)*2.));'}${S}`);
        if (fac) s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', key === 'shop' ? 'totalEmissiveRadiance=texture2D(emissiveMap,vMapUv).rgb*(.5+uNight*1.3);' : 'vec2 cw=floor(vMapUv*4.);float lt=fract(sin(dot(cw+floor(vColor.rg*91.),vec2(12.99,78.23)))*4375.85);totalEmissiveRadiance=texture2D(emissiveMap,vMapUv).rgb*step(.66,lt)*uNight;');
      };
      const f0 = l.onBeforeCompile; l.onBeforeCompile = (s, r) => { f0.call(l, s, r); s.uniforms.uNg = NIGHT; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNg;').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse+=diffuseColor.rgb*mix(vec3(.29,.35,.45),vec3(.05,.07,.13),uNg);'); }; // światło nieba w cieniu
      l.customProgramCacheKey = () => 'tani7' + (kol ? 'kol' : fac ? key === 'shop' ? 'shop' : 'fac' : key);
    }
    this.C.set(m, l); return l;
  },
  // 0: pełne materiały, 1: tylko ziemia i drogi uproszczone (zajmują pół ekranu), 2: wszystko uproszczone
  grunt(m) { return m === this.kol || (this.gm ||= new Set(['grass', 'flat', 'sand', 'szpave', 'szroad', 'road', 'pave', 'bank', 'plask'].map(k => MAT[k]))).has(m); },
  lv: 0, set(v) {
    v = +v; if (v === this.lv) return; this.lv = v; this.on = v > 1; G.lek = this.on;
    scene.traverse(o => { if (!o.isMesh || Array.isArray(o.material) || !o.material) return; const m = o.userData.m0 || o.material, w = v > 1 || v && this.grunt(m), l = w && this.tani(m); if (l) { o.userData.m0 = m; o.material = l; } else if (o.userData.m0) { o.material = m; o.userData.m0 = null; } });
  },
  // kolejność rysowania: najpierw bliskie, ziemia na końcu, bo i tak zasłaniają ją domy i drogi
  f: 0, rz(r) { const o = r.object; if (o._kf === this.f) return o._kz; o._kf = this.f; const m = o.userData.m0 || o.material, n = m === MAT.grass ? 3e6 : m !== this.kol && this.grunt(m) ? 2e6 : m === this.kol ? 1e6 : 0, b = !o.isSkinnedMesh && o.geometry.boundingSphere; let d = r.z; if (b && !o.isInstancedMesh) { const e = o.matrixWorld.elements, c = b.center, p = camera.position; d = Math.hypot(c.x + e[12] - p.x, c.z + e[14] - p.z) - b.radius; } return o._kz = n + d; },
  sort() { ren.setOpaqueSort((a, b) => a.renderOrder - b.renderOrder || LEK.rz(a) - LEK.rz(b) || a.id - b.id); const r = scene.onBeforeRender; scene.onBeforeRender = function () { LEK.f++; r?.apply(this, arguments); }; },
  // przeglądarka bez akceleracji: żadne ustawienie gry tego nie naprawi, trzeba to włączyć
  info() {
    if (!GPU.soft || this.pok || window.BEZ_AKC) return; this.pok = 1; const e = el('div'); e.id = 'akc'; const b = el('button', '', 'Rozumiem'), ol = el('ol'); for (const t of ['Otwórz ustawienia przeglądarki i wpisz w ich wyszukiwarce „akceleracja”.', 'Włącz „Użyj akceleracji grafiki, gdy jest dostępna”.', 'Zamknij całą przeglądarkę i otwórz grę jeszcze raz.']) ol.append(el('li', '', t)); b.onclick = () => e.remove(); const x = el('div'); x.append(el('h2', '', 'Gra nie używa karty graficznej'), el('p', '', 'Obraz liczy procesor, dlatego gra się tnie. Włączysz kartę w trzech krokach:'), ol, b); e.append(x); document.body.append(e);
  }
};
