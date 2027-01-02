/* Bez zacięć: wszystko, co ciężkie, dzieje się przed wejściem do miasta albo po kawałku. */
'use strict';
const PLN = {
  // wysyła siatki na kartę graficzną, zanim pierwszy raz pojawią się w kadrze
  mokro(L) { const s = new T.Scene(), m = this.m ||= new T.MeshBasicMaterial(), rt = this.rt ||= new T.WebGLRenderTarget(4, 4), t = ren.getRenderTarget(), sh = ren.shadowMap.autoUpdate; for (const g of L) { if (!g?.attributes?.position) continue; const k = new T.Mesh(g, m); k.frustumCulled = false; s.add(k); } ren.shadowMap.autoUpdate = false; ren.setRenderTarget(rt); ren.render(s, this.k ||= new T.PerspectiveCamera()); ren.setRenderTarget(t); ren.shadowMap.autoUpdate = sh; },
  zadania() {
    const W = [], auta = [...new Set(Object.keys(CARS))]; for (const t of auta) W.push(() => { const o = carMesh(t, '#8f1a16'), L = []; o.traverse(q => q.geometry && L.push(q.geometry)); this.mokro(L); });
    W.push(() => { const c = G.cine; G.cine = c || { t: 0 }; try { SZK.step(0); } finally { G.cine = c; } }); // miejsca spacerów uczniów
    const p = START.put ? G.save.pos || G.player : G.player, B = []; scene.updateMatrixWorld(); const v = new T.Vector3(); scene.traverse(o => { const b = o.isMesh && !o.isSkinnedMesh && o.geometry?.boundingSphere; if (!b) return; v.copy(b.center).applyMatrix4(o.matrixWorld); if (Math.hypot(v.x - p.x, v.z - p.z) - b.radius < 170) B.push(o.geometry); }); while (B.length) { const C = B.splice(0, 12); W.push(() => this.mokro(C)); } return W;
  },
  // kliknięcie „Graj”: najwyżej 3,5 s przygotowań za ekranem tytułowym
  async start(f) {
    if (this.raz || G.on) return f(); this.raz = 1; const J = WARM.j; J.unshift(...this.zadania()); const n0 = J.length, go = $('go'), l = $('load'), b = $('bar'), s = l.querySelector('span'); go.hidden = true; l.hidden = false; if (s) s.textContent = 'Otwieram miasto'; if (b) b.style.transform = 'scaleX(0)'; const t0 = performance.now();
    while (J.length && performance.now() - t0 < 3500) { const e = performance.now() + 40; while (J.length && performance.now() < e) try { J.shift()(); } catch (x) { console.error(x); } if (b) b.style.transform = `scaleX(${Math.max(1 - J.length / n0, (performance.now() - t0) / 3500).toFixed(2)})`; await new Promise(r => requestAnimationFrame(r)); }
    this.ms = Math.round(performance.now() - t0); this.zost = J.length; l.hidden = true; f();
  },
  // zmiana jakości w trakcie gry: nowe programy karty powstają po kawałku obok starych, przełączenie dopiero, gdy są gotowe
  // karta kończy program dopiero przy pierwszym rysowaniu, więc rysuje jeden piksel, którego nie widać
  piksel(o) {
    const c = this.k31 ||= new T.PerspectiveCamera(60, 1, .5, 900), l = o.layers.mask, f = o.frustumCulled, a = ren.autoClear, sa = ren.shadowMap.autoUpdate, t = ren.getRenderTarget(), W = []; c.position.copy(camera.position); c.quaternion.copy(camera.quaternion); c.layers.set(31); c.updateMatrixWorld();
    scene.traverse(q => { if (q.isLight) { W.push(q); q.layers.enable(31); } }); o.layers.set(31); o.frustumCulled = false; ren.autoClear = false; ren.shadowMap.autoUpdate = false; const g = t || ren, V = this.v4 ||= new T.Vector4(), vp = t ? V.copy(t.viewport) : ren.getViewport(V); g === t ? t.viewport.set(0, 0, 1, 1) : ren.setViewport(0, 0, 1, 1); ren.setRenderTarget(t);
    try { ren.render(scene, c); } finally { o.layers.mask = l; o.frustumCulled = f; for (const q of W) q.layers.disable(31); ren.autoClear = a; ren.shadowMap.autoUpdate = sa; g === t ? t.viewport.copy(vp) : ren.setViewport(vp); ren.setRenderTarget(t); }
  },
  czeka: false, szykuj(q, lv, f) {
    if (this.czeka) return; this.czeka = true; const l = q > 0 ? EKO.tab(q)[lv] : [3], v = l[0], lek = v > 2 ? 3 : q === 0 || v > 1 ? 2 : v, cien = q > 0 && v < 3, post = POST.on && q > 0, M = new Map(), P = new Set(), S = new Set(ren.info.programs), t0 = performance.now();
    scene.traverse(o => { let m = o.material; if (!m || Array.isArray(m) || !(o.isMesh || o.isPoints || o.isSprite || o.isLine)) return; for (let u = o; u; u = u.parent) if (!u.visible) return; const bs = o.geometry?.boundingSphere, v = this.v3 ||= new T.Vector3(); if (bs && !o.isInstancedMesh && !o.isSkinnedMesh) { v.copy(bs.center).applyMatrix4(o.matrixWorld); if (v.distanceTo(camera.position) - bs.radius > 140) return; } m = o.userData.m0 || m; const k = m.uuid + !!o.isInstancedMesh + !!o.instanceColor + !!o.isSkinnedMesh + o.receiveShadow; if (!M.has(k)) M.set(k, [o, m]); });
    const L = [...M.values()], koniec = () => { this.czeka = false; if (G.on) f(); this.zmiana = Math.round(performance.now() - t0); };
    const jeden = ([o, m], rys) => {
      if (!o.parent) return; const s = { lv: LEK.lv, m: o.material, ch: o.children, c: sun.castShadow, e: ren.shadowMap.enabled, t: ren.getRenderTarget(), n: m.normalMap }; LEK.lv = lek; const w = (lek > 1 || lek && LEK.grunt(m)) && LEK.tani(m) || m; if (!q && m.nm) m.normalMap = null;
      o.material = w; o.children = []; sun.castShadow = ren.shadowMap.enabled = cien; ren.setRenderTarget(post ? POST.rt : null);
      try { if (rys) { this.piksel(o); return; } ren.compile(o, camera, scene); const p = ren.properties.get(w).currentProgram; if (p && !S.has(p)) { S.add(p); P.add(p); } } finally { o.material = s.m; o.children = s.ch; LEK.lv = s.lv; sun.castShadow = s.c; ren.shadowMap.enabled = s.e; ren.setRenderTarget(s.t); if (!q && m.nm) m.normalMap = s.n; w.needsUpdate = true; }
    };
    // po jednym programie naraz: następny dopiero, gdy karta skończy poprzedni
    const krok = () => { const late = performance.now() - t0 > 20000; for (const p of P) { if (!late && !p.isReady()) return setTimeout(krok, 25); p.getUniforms(); p.getAttributes(); P.delete(p); } if (this.ost) { const o = this.ost; this.ost = null; try { jeden(o, true); } catch (x) { console.error(x); } return setTimeout(krok, 30); } const e = performance.now() + 4; try { while (L.length && !P.size && performance.now() < e) { const q = L.pop(), n = S.size; jeden(q); if (S.size > n) this.ost = q; } } catch (x) { console.error(x); L.length = 0; } if (L.length || P.size || this.ost) return setTimeout(krok, 16); this.np = ren.info.programs.length; koniec(); };
    krok();
  },
  // materiały z okolicy gotowe, zanim wejdą w kadr: program karty powstaje w tle, najwyżej jeden na 0,12 s
  ok8: new Set(), K8: [], x8: 1e9, z8: 1e9, t8: 0, wokol(dt) {
    if (!G.on || this.czeka || G.room || LITE || (this.t8 -= dt) > 0) return; this.t8 = .12; const p = G.player;
    if (!this.K8.length) { if (Math.abs(p.x - this.x8) + Math.abs(p.z - this.z8) < 45) { this.t8 = .6; return; } this.x8 = p.x; this.z8 = p.z; const v = this.v8 ||= new T.Vector3(), lv = SET.q + '/' + LEK.lv + '/' + ren.shadowMap.enabled + '/';
      for (const o of scene.children) { if (!(o.isMesh || o.isGroup) || o._auto || o.userData.room) continue; const jeden = q => { const m = q.material; if (!q.isMesh || q.isSkinnedMesh || !m || Array.isArray(m)) return; const b = q.isInstancedMesh ? q.boundingSphere : q.geometry?.boundingSphere; if (!b) return; v.copy(b.center); if (!q.isInstancedMesh) v.applyMatrix4(q.matrixWorld); if (Math.hypot(v.x - p.x, v.z - p.z) - b.radius > 190) return; const k = lv + m.uuid + !!q.isInstancedMesh + !!q.instanceColor + q.receiveShadow; if (!this.ok8.has(k)) { this.ok8.add(k); this.K8.push(q); } }; jeden(o); if (o.isGroup) for (const q of o.children) jeden(q); } return; }
    const o = this.K8.pop(); if (!o.parent) return; const ch = o.children, t = ren.getRenderTarget(); o.children = []; try { ren.setRenderTarget(POST.on ? POST.rt : null); ren.compile(o, camera, scene); } catch (e) { console.error(e); } finally { o.children = ch; ren.setRenderTarget(t); }
  },
  // telefon: 60 klatek; gdy mimo mniejszej ostrości nie wyrabia, przechodzi na równe 30 i wraca do ostrego obrazu
  get lim() { return touch && (SET.k30 || this.slabo); }, slabo: false, zle: 0, pop: 0,
  sz: false, zs: 0, r30: 0, pr: 0, ok: 0, nie: 0, ile: 0, plv: 1,
  // 30 klatek to ostateczność: dopiero gdy przy najmniejszym obrazie gra przez 15 sekund nie trzyma nawet 38. Wszystko powyżej zostaje bez ograniczenia
  zwolnij(f) {
    if (!touch || SET.q < 1) return false; if (this.lim) { this.lz = SET.q === 1 && SET.lv >= EKO.MAX && f < 26 ? this.lz + 1 : 0; if (this.lz > (this.andr ? 4 : 15)) return this.lekka(); return this.wroc(f); } if (this.pr) return this.proba(f); this.rowne60(f);
    if (this.zlv !== SET.lv) { this.zlv = SET.lv; this.zle = 0; } this.zle = f < (this.andr ? 50 : 38) && (this.andr /* Android bywa przyklejony do 30 klatek i mniejszy obraz nic nie daje: liczy się każdy stopień */ || SET.q > 1 || (SET.lv | 0) > 3) ? this.zle + 1 : Math.max(0, this.zle - 2);
    if (this.zle < 15) return false; if (SET.q === 1 && this.andr) return this.lekka(); /* Android: 60 klatek z lekkim obrazem jest ważniejsze niż 30 z ładnym */ this.na30(Math.min(SET.lv | 0, 1)); return true;
  },
  // „średnia” nie daje rady nawet przy najmniejszym obrazie: lekki obraz. Android zapamiętuje to na następny start, iPhone nie (tam to zwykle chwilowe przegrzanie) i dopiero po 16 sekundach poniżej 26 klatek
  andr: /Android/i.test(navigator.userAgent), lz: 0, lekka() { this.lz = this.zle = this.r30 = this.pr = 0; this.szykuj(0, 1, () => { this.slabo = false; EKO.zeruj(); EKO.sk = this.andr ? 1.25 : 1.6; SET.q = 0; if (this.andr) SET.slb = 1; quality(); G.persist(); HUD.toast('Włączam lżejszy obraz, żeby gra szła płynnie. Zmienisz to w Menu'); }); return true; },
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
  pomin(t) { const m = this.lim ? 28 /* równo 33 ms także na ekranie 90 i 120 Hz */ : this.sz ? 12.5 : 0; if (!m) return false; if (t - this.pop < m) return true; this.pop = t; return false; }
};
{ const b0 = begin; begin = function () { if (G.on) return b0(); SND.start(); AU.unlock(); if (touch) FULL.on(); PLN.start(b0); }; const e0 = EKO.step; EKO.step = function (f) { if (PLN.czeka) return; return e0.call(this, f); }; const o0 = EKO.go; EKO.go = function (n) { n = clamp(n, this.min(), this.MAX); if (!G.on || !touch || !SET.q || this.tab()[n][0] === this.v) return o0.call(this, n); PLN.szykuj(SET.q, n, () => o0.call(this, n)); }; const s0 = EKO.szybka; EKO.szybka = function (f) { if (PLN.czeka) return; return s0.call(this, f); }; const d0 = PERF.down; PERF.down = function (q, i, f) { if (!G.on || !touch || q >= SET.q) return d0.call(this, q, i, f); PLN.szykuj(q, SET.lv | 0, () => d0.call(this, q, i, f)); }; const g0 = GDZIE.step; GDZIE.step = function () { TRASA.step(); g0.call(this); }; }
