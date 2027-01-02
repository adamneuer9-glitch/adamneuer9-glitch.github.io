/* Bez zacięć: wszystko, co ciężkie, dzieje się przed wejściem do miasta albo po kawałku. */
'use strict';
// Odbicia nieba bez liczenia w trakcie gry. Kilkadziesiąt małych obrazów nieba (pory dnia na ulicy i godziny wnętrz) powstaje raz, przed wejściem do miasta.
// Materiały przez całą grę widzą ten sam obraz, więc karta nie dostaje nowych buforów ani programów; co kilka sekund jedno tanie rysowanie wlewa do niego mieszankę dwóch sąsiednich pór.
// Dawniej co 17 s w nocy i co 44 s w dzień cały obraz odbić (768×1024) powstawał od zera, a każdy materiał sprawdzał potem swój program: to było zacięcie powtarzane jak w zegarku
const ODB = {
  H: [0, 4.8, 5.5, 5.85, 6.2, 7.1, 8, 9, 12, 15, 16.3, 17.5, 18.6, 19.6, 20.2, 20.8, 21.1, 21.4], K: new Map(), cur: null, klucz: '', todo: null, R: .675, // śnieg w odbiciach: środek zakresu pogody
  start() {
    if (this.cur) return; const ss = T.PMREMGenerator.prototype._setSize, N = touch ? 64 : 128; pmrem._setSize = function () { ss.call(this, N); };
    this.cur = pmrem.fromScene(envScene, .02);
    this.mat = new T.ShaderMaterial({ uniforms: { a: { value: null }, b: { value: null }, t: { value: 0 }, s: { value: new T.Vector2(1 / this.cur.width, 1 / this.cur.height) } }, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform sampler2D a,b;uniform float t;uniform vec2 s;void main(){vec2 u=gl_FragCoord.xy*s;gl_FragColor=mix(texture2D(a,u),texture2D(b,u),t);}', depthTest: false, depthWrite: false, toneMapped: false, fog: false });
    this.sc = new T.Scene(); const q = new T.Mesh(new T.PlaneGeometry(2, 2), this.mat); q.frustumCulled = false; this.sc.add(q); this.kam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.hc = new T.Color();
    this.todo = this.H.map(h => ['o', h]); for (const h of new Set(Object.values(ROOMS).map(r => r.hr))) if (typeof h === 'number') this.todo.push(['i', h]);
  },
  // przepisuje mieszankę dwóch obrazów do trzeciego: jedno rysowanie na małym buforze
  wlej(cel, a, b, t) { const u = this.mat.uniforms, rt = ren.getRenderTarget(), ac = ren.autoClear; u.a.value = a; u.b.value = b; u.t.value = t; cel.viewport.set(0, 0, cel.width, cel.height); cel.scissor.set(0, 0, cel.width, cel.height); ren.autoClear = true; ren.setRenderTarget(cel); ren.render(this.sc, this.kam); ren.setRenderTarget(rt); ren.autoClear = ac; },
  // obraz odbić dla jednej pory: niebo ustawione tak jak w grze ('o' ulica z zimowym powietrzem, 'i' wnętrze), przeliczone i przepisane do małego bufora bez głębi
  gen(f, h) {
    const k = f + h; let o = this.K.get(k); if (o) return o; const wr = WX.r; updateSky(h, sun, hemi, scene); if (f === 'o') { WX.r = this.R; WX.sky(sun, hemi); WX.r = wr; }
    const r = pmrem.fromScene(envScene, .02); o = new T.WebGLRenderTarget(r.width, r.height, { type: T.HalfFloatType, format: T.RGBAFormat, magFilter: T.LinearFilter, minFilter: T.LinearFilter, generateMipmaps: false, depthBuffer: false });
    this.wlej(o, r.texture, r.texture, 0); r.dispose(); this.K.set(k, o); this.klucz = ''; return o;
  },
  // po przeliczeniu innej pory niebo i światła wracają do bieżącej
  zrob(f, h, teraz) { if (this.K.has(f + h)) return this.K.get(f + h); const hi = hemi.intensity; this.hc.copy(hemi.color); const o = this.gen(f, h); updateSky(teraz, sun, hemi, scene); if (!G.room) WX.sky(sun, hemi); hemi.intensity = hi; hemi.color.copy(this.hc); return o; },
  // wszystkie brakujące obrazy naraz albo po jednym: praca na ekran startowy i pod pasek wczytywania
  brak() { return this.todo ? this.todo.length : 1; },
  jeden() { this.start(); const q = this.todo.shift(); if (q) this.zrob(q[0], q[1], G.room ? ROOMS[G.room].hr : dayTime()); },
  ustaw(h) {
    this.start(); if (!G.on && this.todo.length) this.zrob(...this.todo.shift(), h); // ekran startowy: po jednym obrazie na klatkę
    const k = G.room ? 'i' + h : 'o' + Math.round(h * 10);
    if (k !== this.klucz) {
      if (G.room) { const a = this.zrob('i', h, h); this.wlej(this.cur, a.texture, a.texture, 0); }
      else { const H = this.H, n = H.length; let i = n - 1; while (i > 0 && H[i] > h) i--; const a = H[i], b = H[(i + 1) % n], A = this.zrob('o', a, h), B = this.zrob('o', b, h); this.wlej(this.cur, A.texture, B.texture, clamp((h - a) / ((b > a ? b : b + 24) - a), 0, 1)); }
      this.klucz = k;
    }
    if (scene.environment !== this.cur.texture) scene.environment = this.cur.texture;
  }
};
const PLN = {
  // wysyła siatki na kartę graficzną, zanim pierwszy raz pojawią się w kadrze
  mokro(L) { const s = new T.Scene(), m = this.m ||= new T.MeshBasicMaterial(), rt = this.rt ||= new T.WebGLRenderTarget(4, 4), t = ren.getRenderTarget(), sh = ren.shadowMap.autoUpdate; for (const g of L) { if (!g?.attributes?.position) continue; const k = new T.Mesh(g, m); k.frustumCulled = false; s.add(k); } ren.shadowMap.autoUpdate = false; ren.setRenderTarget(rt); ren.render(s, this.k ||= new T.PerspectiveCamera()); ren.setRenderTarget(t); ren.shadowMap.autoUpdate = sh; },
  komp(o) { const t = ren.getRenderTarget(); ren.setRenderTarget(POST.on ? POST.rt : null); try { ren.compile(o, camera, scene); } catch (e) { console.error(e); } finally { ren.setRenderTarget(t); } },
  // obrazy materiałów obiektu trafiają na kartę od razu; zwraca, ile ich wysłał
  obrazy(o, max = 99) { let n = 0; o.traverse(q => { for (const m of [].concat(q.material || [])) for (const k of ['map', 'emissiveMap', 'normalMap', 'roughnessMap', 'alphaMap']) { const x = m && m[k]; if (n < max && x?.isTexture && !x.isRenderTargetTexture && x.image && x.image.complete !== false && x.version > 0 && !ren.properties.get(x).__webglInit) { ren.initTexture(x); n++; } } }); return n; },
  zadania() {
    // każdy rodzaj auta raz przed startem: siatki, programy karty i obrazy (naklejki taxi i policji, kogut, daleka wersja auta). Dawniej część z tego powstawała, gdy pierwsze takie auto wyjechało na ulicę
    const W = [], auta = [...new Set(Object.keys(CARS))]; for (const t of auta) W.push(() => { const o = carMesh(t, '#8f1a16'), L = [], b = CROWD.batch(t); o.traverse(q => q.geometry && L.push(q.geometry)); L.push(b.geometry); if (b.dec) L.push(b.dec.geometry); this.mokro(L); for (const q of b.dec ? [o, b, b.dec] : [o, b]) { this.komp(q); this.obrazy(q); } o.traverse(q => { const m = q.material; if (q.isMesh && m && !Array.isArray(m) && !this.wm.has(m)) { this.wm.add(m); this.wz.push(q); } }); /* po jednej części auta na każdy materiał zostaje jako wzór: przy zmianie jakości w trakcie gry auta mają programy gotowe, zanim wyjadą */ });
    W.push(() => { const c = G.cine; G.cine = c || { t: 0 }; try { SZK.step(0); } finally { G.cine = c; } }); // miejsca spacerów uczniów
    const p = START.put ? G.save.pos || G.player : G.player, B = []; scene.updateMatrixWorld(); const v = new T.Vector3(); scene.traverse(o => { const b = o.isMesh && !o.isSkinnedMesh && o.geometry?.boundingSphere; if (!b) return; v.copy(b.center).applyMatrix4(o.matrixWorld); if (Math.hypot(v.x - p.x, v.z - p.z) - b.radius < (touch ? 258 : 335) + 70 && !this.g8.has(o.geometry)) { this.g8.add(o.geometry); B.push(o.geometry); } }); /* dawniej 170 m; teraz cały zasięg widoku z zapasem, żeby obrót kamery nie ściągał siatek na kartę w trakcie gry */ while (B.length) { const C = B.splice(0, 12); W.push(() => this.mokro(C)); } return W;
  },
  // kliknięcie „Graj”: wszystko, co ciężkie, kończy się za paskiem wczytywania, zanim gracz ruszy. Dawniej po 3,5 s reszta (kilkadziesiąt obrazów, wnętrza, auta) przechodziła do gry i tam co chwilę zatrzymywała obraz
  // po awaryjnym starcie (LITE) zostaje krótko, żeby nie zajmować pamięci; wnętrza powstają wtedy przy wejściu
  trwa: false, async start(f) {
    if (this.raz || G.on) return f(); this.raz = 1; this.trwa = true; const J = WARM.j, Z = this.zadania(), i = J.findIndex(q => q.wn); J.splice(i < 0 ? J.length : i, 0, ...Z); for (const k in PIO.D) if (!ROOMS[k].g && !LITE) J.push(() => PIO.gotowe(k, 1)); { const odb = () => { ODB.jeden(); if (ODB.brak()) J.unshift(odb); }; J.unshift(odb); }
    const n0 = Math.max(J.length, 1), cap = LITE ? 3500 : 30000, go = $('go'), l = $('load'), b = $('bar'), s = l.querySelector('span'); go.hidden = true; l.hidden = false; if (s) s.textContent = 'Otwieram miasto'; if (b) b.style.transform = 'scaleX(0)'; const t0 = performance.now();
    while (J.length && performance.now() - t0 < cap) { const e = performance.now() + 40; while (J.length && performance.now() < e) try { J.shift()(); } catch (x) { console.error(x); } if (b) b.style.transform = `scaleX(${(1 - J.length / n0).toFixed(2)})`; await new Promise(r => requestAnimationFrame(r)); }
    if (LITE) for (let k = J.length; k--;) if (J[k].wn) J.splice(k, 1); this.ms = Math.round(performance.now() - t0); this.zost = J.length; this.trwa = false; l.hidden = true; f();
  },
  // zmiana jakości w trakcie gry: nowe programy karty powstają po kawałku obok starych, przełączenie dopiero, gdy są gotowe
  // karta kończy program dopiero przy pierwszym rysowaniu, więc rysuje jeden piksel, którego nie widać
  piksel(o) {
    for (let u = o; u !== scene; u = u.parent) if (!u || !u.visible) return; // ukryty albo wzór spoza sceny: nie ma czego rysować, program i tak jest już złożony
    const c = this.k31 ||= new T.PerspectiveCamera(60, 1, .5, 900), l = o.layers.mask, f = o.frustumCulled, a = ren.autoClear, sa = ren.shadowMap.autoUpdate, t = ren.getRenderTarget(), W = []; c.position.copy(camera.position); c.quaternion.copy(camera.quaternion); c.layers.set(31); c.updateMatrixWorld();
    scene.traverse(q => { if (q.isLight) { W.push(q); q.layers.enable(31); } }); o.layers.set(31); o.frustumCulled = false; ren.autoClear = false; ren.shadowMap.autoUpdate = false; const g = t || ren, V = this.v4 ||= new T.Vector4(), vp = t ? V.copy(t.viewport) : ren.getViewport(V); g === t ? t.viewport.set(0, 0, 1, 1) : ren.setViewport(0, 0, 1, 1); ren.setRenderTarget(t);
    try { ren.render(scene, c); } finally { o.layers.mask = l; o.frustumCulled = f; for (const q of W) q.layers.disable(31); ren.autoClear = a; ren.shadowMap.autoUpdate = sa; g === t ? t.viewport.copy(vp) : ren.setViewport(vp); ren.setRenderTarget(t); }
  },
  // programy na nowy stopień powstają przy wyłączonych cieniach. Stan świateł zostawał po tym w karcie i następna klatka składała od nowa programy cieni (3–4 naraz). Po każdej porcji światła są liczone jeszcze raz, tak jak w grze
  swiatla() { try { ren.compile(this.nic ||= new T.Object3D(), camera, scene); } catch (x) { console.error(x); } },
  czeka: false, wz: [], wm: new WeakSet(), szykuj(q, lv, f) {
    if (this.czeka) return; this.czeka = true; const l = q > 0 ? EKO.tab(q)[lv] : [3], v = l[0], lek = v > 2 ? 3 : q === 0 || v > 1 ? 2 : v, cien = q > 0 && v < 3, post = POST.on && q > 0, M = new Map(), P = new Set(), S = new Set(ren.info.programs), t0 = performance.now(), R = (touch ? 258 : 335) + 70;
    // dawniej tylko to, co widać bliżej niż 140 m. Reszta kadru (do granicy widoku) i rzeczy chwilowo ukryte dostawały program dopiero w klatce przełączenia i obraz stawał. Teraz cały zasięg widoku z zapasem, także ukryte, oraz wzory aut, które dopiero wyjadą
    const dodaj = o => { let m = o.material; if (!m || Array.isArray(m) || !(o.isMesh || o.isPoints || o.isSprite || o.isLine)) return; m = o.userData.m0 || m; const k = m.uuid + !!o.isInstancedMesh + !!o.instanceColor + !!o.isSkinnedMesh + o.receiveShadow; if (!M.has(k)) M.set(k, [o, m]); };
    scene.traverse(o => { if (!o.material) return; let wid = true; for (let u = o; u; u = u.parent) if (!u.visible) { wid = false; break; } const bs = o.isInstancedMesh ? o.boundingSphere : o.geometry?.boundingSphere, v = this.v3 ||= new T.Vector3(); if (bs && !o.isSkinnedMesh) { v.copy(bs.center).applyMatrix4(o.matrixWorld); if (v.distanceTo(camera.position) - bs.radius > R) return; } else if (!wid && o.parent !== scene) return; /* bez kuli nie wiadomo, jak daleko: ukryte tylko te leżące wprost na scenie (deszcz, ślady, iskry) */ dodaj(o); }); for (const o of this.wz) dodaj(o);
    const L = [...M.values()], koniec = () => { this.czeka = false; if (G.on) f(); this.zmiana = Math.round(performance.now() - t0); };
    const jeden = ([o, m], rys) => {
      if (!o.parent) return; const s = { lv: LEK.lv, m: o.material, ch: o.children, c: sun.castShadow, e: ren.shadowMap.enabled, t: ren.getRenderTarget(), n: m.normalMap }; LEK.lv = lek; const w = (lek > 1 || lek && LEK.grunt(m)) && LEK.tani(m) || m; if (!q && m.nm) m.normalMap = null;
      o.material = w; o.children = []; sun.castShadow = ren.shadowMap.enabled = cien; ren.setRenderTarget(post ? POST.rt : null);
      try { if (rys) { this.piksel(o); return; } ren.compile(o, camera, scene); const p = ren.properties.get(w).currentProgram; if (p && !S.has(p)) { S.add(p); P.add(p); } } finally { o.material = s.m; o.children = s.ch; LEK.lv = s.lv; sun.castShadow = s.c; ren.shadowMap.enabled = s.e; ren.setRenderTarget(s.t); if (!q && m.nm) m.normalMap = s.n; w.needsUpdate = true; }
    };
    // po jednym programie naraz: następny dopiero, gdy karta skończy poprzedni
    const krok = () => { const late = performance.now() - t0 > 20000; for (const p of P) { if (!late && !p.isReady()) return setTimeout(krok, 25); p.getUniforms(); p.getAttributes(); P.delete(p); } if (this.ost) { const o = this.ost; this.ost = null; try { jeden(o, true); } catch (x) { console.error(x); } this.swiatla(); return setTimeout(krok, 30); } const e = performance.now() + 4; try { while (L.length && !P.size && performance.now() < e) { const q = L.pop(), n = S.size; jeden(q); if (S.size > n) this.ost = q; } } catch (x) { console.error(x); L.length = 0; } this.swiatla(); if (L.length || P.size || this.ost) return setTimeout(krok, 16); this.np = ren.info.programs.length; koniec(); };
    krok();
  },
  // materiały z okolicy gotowe, zanim wejdą w kadr: program karty powstaje w tle, najwyżej jeden na 0,12 s
  // to samo z siatkami i obrazami: obiekt, który zaraz wejdzie w zasięg widoku, ma je na karcie zawczasu. Dawniej karta dostawała je w tej samej klatce, w której obiekt pierwszy raz się pokazał
  ok8: new Set(), K8: [], U8: [], g8: new WeakSet(), o8: new WeakSet(), x8: 1e9, z8: 1e9, t8: 0, lv8: '', wokol(dt) {
    if (!G.on || this.czeka || G.room || LITE || (this.t8 -= dt) > 0) return; this.t8 = .12; const p = G.player;
    if (!this.K8.length && !this.U8.length) { const lv = SET.q + '/' + LEK.lv + '/' + ren.shadowMap.enabled + '/'; if (lv === this.lv8 && Math.abs(p.x - this.x8) + Math.abs(p.z - this.z8) < 45) { this.t8 = .6; return; } /* po zmianie jakości okolica jest przygotowywana od razu, a nie dopiero po 45 metrach */ this.lv8 = lv; this.x8 = p.x; this.z8 = p.z; const v = this.v8 ||= new T.Vector3(), zas = touch ? 258 : 335; // zas: najdalej, skąd gra pokazuje duże obiekty (patrz cull)
      for (const o of scene.children) { if (!(o.isMesh || o.isGroup) || o._auto || o.userData.room) continue; const jeden = q => { const m = q.material; if (!q.isMesh || q.isSkinnedMesh || !m || Array.isArray(m)) return; const b = q.isInstancedMesh ? q.boundingSphere : q.geometry?.boundingSphere; if (!b) return; v.copy(b.center); if (!q.isInstancedMesh) v.applyMatrix4(q.matrixWorld); const d = Math.hypot(v.x - p.x, v.z - p.z) - b.radius; if (d > zas + 70) return; if (!this.o8.has(q)) { this.o8.add(q); this.U8.push(q); } const k = lv + m.uuid + !!q.isInstancedMesh + !!q.instanceColor + q.receiveShadow; if (!this.ok8.has(k)) { this.ok8.add(k); this.K8.push(q); } }; jeden(o); if (o.isGroup) for (const q of o.children) jeden(q); } return; }
    if (!this.K8.length) { // siatki: do czterech obiektów albo 1,5 MB na raz, obrazy: jeden na raz
      let bajty = 0; const L = []; while (this.U8.length && bajty < 1.5e6) { const q = this.U8.pop(); if (!q.parent) continue; if (this.obrazy(q, 1)) { this.U8.push(q); break; } const g = q.geometry; if (!g || this.g8.has(g)) continue; this.g8.add(g); L.push(g); if (g.index) bajty += g.index.array.byteLength; for (const a in g.attributes) bajty += g.attributes[a].array?.byteLength || 0; } if (L.length) try { this.mokro(L); } catch (e) { console.error(e); } return; }
    const o = this.K8.pop(); if (!o.parent) return; const ch = o.children, t = ren.getRenderTarget(); o.children = []; try { ren.setRenderTarget(POST.on ? POST.rt : null); ren.compile(o, camera, scene); } catch (e) { console.error(e); } finally { o.children = ch; ren.setRenderTarget(t); }
  },
  // telefon: 60 klatek; gdy mimo mniejszej ostrości nie wyrabia, przechodzi na równe 30 i wraca do ostrego obrazu
  get lim() { return touch && (SET.k30 || this.slabo); }, slabo: false, zle: 0, pop: 0,
  sz: false, zs: 0, r30: 0, pr: 0, ok: 0, nie: 0, ile: 0, plv: 1,
  // 30 klatek to ostateczność: dopiero gdy przy najmniejszym obrazie gra przez 15 sekund nie trzyma nawet 38. Wszystko powyżej zostaje bez ograniczenia
  zwolnij(f) {
    if (!touch || SET.q < 1) return false; if (this.lim) return this.wroc(f); if (this.pr) return this.proba(f); this.rowne60(f);
    if (this.zlv !== SET.lv) { this.zlv = SET.lv; this.zle = 0; } this.zle = f < 38 && (SET.q > 1 || (SET.lv | 0) > 3) ? this.zle + 1 : Math.max(0, this.zle - 2);
    if (this.zle < 15) return false; this.na30(Math.min(SET.lv | 0, 1)); return true;
  },
  na30(lv) { this.slabo = true; this.zle = this.r30 = this.pr = 0; EKO.b = null; EKO.cap = false; EKO.blok = 0; EKO.lo = EKO.hi = 0; EKO.go(lv); PERF.wt = 0; },
  // 30 trzyma się równo: po 30 sekundach próba powrotu do 60. Dwie takie próby, potem co 5 minut. Gdy gracz sam wybrał 30, prób nie ma
  wroc(f) {
    if (SET.k30) return false; this.r30 = f > 28.5 ? this.r30 + 1 : Math.max(0, this.r30 - 2); if (this.r30 < (this.ile > 1 ? 300 : 30)) return false;
    this.r30 = this.ok = this.nie = this.zle = 0; this.pr = 1; this.plv = SET.lv | 0; this.slabo = false; EKO.lo = EKO.hi = 0; EKO.b = null; EKO.cap = false; PERF.wt = 1.2; return true;
  },
  proba(f) {
    if (f < 33) { this.na30(this.plv); return true; } // telefon sam trzyma 30 (oszczędzanie baterii): nic się nie zmienia, następna próba za 30 sekund
    if (f >= 40) { if (++this.ok > 7) { this.pr = 0; this.ile++; } return true; }
    if (SET.q === 1 && SET.lv < 4) { EKO.go(4); return true; } if (++this.nie > 2) { this.ile++; this.na30(this.plv); } return true;
  },
  // ekran 120 Hz: gdy gra nie trzyma 120, rysuje co drugie odświeżenie, czyli równe 60
  rowne60(f) { if (this.sz || PERF.hz < 110 || PERF.hz > 144) return; this.zs = f < PERF.hz * .92 ? this.zs + 1 : Math.max(0, this.zs - 1); if (this.zs < 6) return; this.zs = 0; const t = performance.now(); if (t - EKO.wg < 90000) { EKO.pozniej(t); return EKO.go((SET.lv | 0) + 1); } /* winne jest wyostrzenie sprzed chwili: 120 klatek jest ważniejsze */ this.sz = true; PERF.wt = 1.2; },
  pomin(t) { if (this.trwa) return (this.tf = (this.tf | 0) + 1) % 8 !== 0; /* pasek wczytywania: obraz w tle rysowany co ósmą klatkę, reszta czasu idzie na przygotowanie gry */ const m = this.lim ? 25 : this.sz ? 12.5 : 0; if (!m) return false; if (t - this.pop < m) return true; this.pop = t; return false; }
};
{ const b0 = begin; begin = function () { if (G.on) return b0(); SND.start(); AU.unlock(); if (touch) FULL.on(); PLN.start(b0); }; const e0 = EKO.step; EKO.step = function (f) { if (PLN.czeka) return; return e0.call(this, f); }; const o0 = EKO.go; EKO.go = function (n) { n = clamp(n, this.min(), this.MAX); if (!G.on || !touch || !SET.q || this.tab()[n][0] === this.v) return o0.call(this, n); PLN.szykuj(SET.q, n, () => o0.call(this, n)); }; const s0 = EKO.szybka; EKO.szybka = function (f) { if (PLN.czeka) return; return s0.call(this, f); }; const d0 = PERF.down; PERF.down = function (q, i, f) { if (!G.on || !touch || q >= SET.q) return d0.call(this, q, i, f); PLN.szykuj(q, SET.lv | 0, () => d0.call(this, q, i, f)); }; const f0 = frame; let kt = 0; frame = function (t) { f0(t); if (G.on && !document.hidden) { const n = performance.now(), dl = Math.min(n - (kt || n), 100); kt = n; NAV.praca(clamp(dl * .15, 1.5, 6)); } }; /* długie trasy po kawałku, z każdą klatką: 1,5 ms na ekranie 120 Hz, 2,5 ms przy 60 klatkach, do 6 ms, gdy klatki i tak są długie. Stałe 1,5 ms na wolnym telefonie odsuwało linię trasy na mapie o kilka sekund */ }
