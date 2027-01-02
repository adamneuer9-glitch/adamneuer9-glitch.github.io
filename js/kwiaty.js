/* Kurier z kwiatami: cztery kroki, sam albo z kolegą. We dwoje kolega ma kartkę z zamówieniem, zagaduje przy furtce i wie, jak wygląda solenizantka. */
'use strict';
const KWIATY = {
  // kolory w bukiecie oraz kurtki i czapki w ostatnim zadaniu
  K: [['czerwone', '#cf2338'], ['białe', '#f6f0e6'], ['różowe', '#ee82a8'], ['żółte', '#f3c02e']],
  KU: [['czerwona', '#b3202c'], ['niebieska', '#2b58a8'], ['zielona', '#2f6b3f'], ['żółta', '#d9a520']], SZ: [['żółta', '#f0b91c'], ['czerwona', '#c41f2e'], ['biała', '#f4f1ea']],
  kl: 0, kz: null,
  /* ---- kolega, który pomaga: widzi kartę tej zmiany i jest w pobliżu ---- */
  // krótka przerwa (skok, słabszy zasięg) nie kończy współpracy
  kolega() { const me = NET.me(); for (const [k, r] of NET.peers) if (r.pom && r.pom[0] === me && r.x !== undefined && (r.ride === me || dist2(r, G.player) < 230)) return this.ost = { k, r, t: G.time }; const o = this.ost; return o && G.time - o.t < 6 && NET.peers.get(o.k) === o.r ? o : null; },
  // zadanie dla kolegi: [x, z, promień, tekst, przycisk]; licznik mówi, czy już je zrobił
  zadaj(z) { this.kz = z; this.nr = (this.nr || 0) + 1; }, zrobil() { const q = this.kolega(); return !!q && q.r.pom?.[1] === this.nr; },
  // kartka, którą widzi tylko kolega: [tytuł, treść, przycisk, co wpisać na czacie]
  nt: null,
  async zapros(ty = 'Kurier z kwiatami') {
    if (!NET.peers.size || this.blisko()) return; const i = await HUD.choice(ty, ['Zaproś kolegę i poczekaj', 'Jadę sam']); if (i) return; NET.call(); const t0 = G.time; let ok = false; HUD.obj('Czekasz na kolegę'); G.pick = this.tu('Jedź bez czekania', () => { ok = true; }); let t1 = t0, nr = 0; await until(() => { if (G.time - t1 > 10 && nr < 3) { t1 = G.time; nr++; NET.call(); } return ok || this.blisko() || G.time - t0 > 60; }); // kto dołączył w złe miejsce, znowu dostaje przycisk
    G.pick = null;
  },
  blisko() { for (const r of NET.peers.values()) if (r.x !== undefined && !r.car && dist2(r, G.player) < 40) return true; return false; },
  // przycisk, który działa w każdym miejscu
  tu: (t, f) => ({ get x() { return G.player.x; }, get z() { return G.player.z; }, t, f }),
  async przycisk(p, obj, t, r = 2) { let ok = false; HUD.obj(obj); G.target = { ...p, r, mark: true, foot: true }; G.pick = { ...p, t, f() { ok = true; } }; await until(() => ok); G.pick = null; G.target = null; },
  /* ---- układanie bukietu ---- */
  zamow() { const k = [0, 1, 2, 3].sort(() => Math.random() - .5).slice(0, SET.easy ? 2 : 3), q = [0, 0, 0, 0]; k.forEach((i, n) => { q[i] = [3, 2, 1][n]; }); return q; },
  opis(q) { return q.map((n, i) => n ? `${this.K[i][0]} ${n}` : '').filter(Boolean).join(', '); },
  rys(q) {
    const N = 'http://www.w3.org/2000/svg', s = document.createElementNS(N, 'svg'), d = (t, a) => { const e = document.createElementNS(N, t); for (const k in a) e.setAttribute(k, a[k]); s.append(e); }; s.setAttribute('viewBox', '0 0 120 112'); const L = q.flatMap((n, i) => Array(n).fill(i)), n = L.length, P = L.map((c, i) => { const r = n < 2 ? 0 : 7 + Math.sqrt(i) * 11, a = i * 2.4 + .5; return [60 + Math.sin(a) * r, 36 - Math.cos(a) * r * .72, c]; });
    for (const [x, y] of P) d('path', { d: `M${x} ${y}Q${60 + (x - 60) * .3} 68 60 94`, stroke: '#4f8a4d', 'stroke-width': 2.4, fill: 'none' }); d('path', { d: 'M32 58Q60 74 88 58L68 106Q60 110 52 106Z', fill: '#d9c19a' }); d('path', { d: 'M60 68L88 58L68 106Q64 109 60 109Z', fill: '#c4a97d' }); d('path', { d: 'M49 88Q60 93 71 88L70 93Q60 98 50 93Z', fill: '#a8243a' });
    for (const [x, y, c] of P) { const k = this.K[c][1]; for (let i = 0; i < 5; i++) { const a = i * 1.257; d('circle', { cx: x + Math.sin(a) * 6.5, cy: y - Math.cos(a) * 6.5, r: 6.4, fill: k, stroke: '#0003', 'stroke-width': .7 }); } d('circle', { cx: x, cy: y, r: 4.4, fill: c === 3 ? '#8a5a1c' : '#ffd25a' }); } if (!n) d('path', { d: 'M60 20v26M47 33h26', stroke: '#ffffff66', 'stroke-width': 4, 'stroke-linecap': 'round' }); return s;
  },
  async bukiet(cel) {
    const w = el('div'), q = [0, 0, 0, 0], t0 = G.time, h = el('div', 'kwr'), t = el('p', 'kwt'), b = el('div', 'kwb'), d = el('div', 'kwd'); w.id = 'bukiet'; w.append(h, t, b, d); let ok = false, jawne = false; const ile = this.K.map(([n, c], i) => { const g = el('button'), o = el('i'), e = el('em', '', '0'); g.type = 'button'; o.style.background = c; g.append(o, el('span', '', n), e); g.onclick = () => { if (q.reduce((a, v) => a + v, 0) > 8) return; q[i]++; SND.tone(480 + i * 90, .09, .06, 'triangle'); rys(); }; b.append(g); return e; });
    const G1 = (n, c, f) => { const g = el('button', c, n); g.type = 'button'; g.onclick = f; d.append(g); return g; }, po = G1('Pokaż kartkę', '', () => { jawne = true; SND.ui(); op(); }); G1('Od nowa', '', () => { q.fill(0); SND.ui(); rys(); }); G1('Gotowe', 'ok', () => { const z = q.findIndex((n, i) => n !== cel[i]); if (z < 0) { ok = true; return; } SND.bad(); t.textContent = `${this.K[z][0][0].toUpperCase() + this.K[z][0].slice(1)}: ${q[z] > cel[z] ? 'za dużo' : 'za mało'}. Popraw i spróbuj jeszcze raz.`; });
    const rys = () => { h.replaceChildren(this.rys(q)); ile.forEach((e, i) => { e.textContent = q[i]; }); }, op = () => { const r = this.kolega()?.r; t.textContent = !r || jawne ? `Zamówienie: ${this.opis(cel)}` : `Kartkę ma ${r.nick}. Niech powie, jakie kwiaty dodać.`; po.hidden = !r || jawne || G.time - t0 < 12; };
    rys(); $('hud').append(w); G.freeze = true; this.nt = ['Zamówienie', this.opis(cel), 'Powiedz koledze', `Dodaj: ${this.opis(cel)}`]; let m = ''; try { op(); await until(() => { const s = `${!!this.kolega()}${G.time - t0 > 12}`; if (s !== m) { m = s; op(); } return ok; }); } finally { w.remove(); G.freeze = false; this.nt = null; }
  },
  /* ---- adresy: prawdziwe domy przy nazwanych ulicach Garbatki ---- */
  adresy() {
    if (this.A) return this.A; const R = OKO.G.r.filter(r => r[1] && r[0] >= 5), L = []; for (const [x, z, n, t] of DEKO) {
      if (n || t !== 'dr' || x < -400 || x > 380 || z > -400 || z < -1060 || insideSolid(x, z, .5)) continue; let b = null, m = 1e9; const P = { x: x - SZK.G.ox, z: z - SZK.G.oz }; for (const [, u, c] of R) for (let i = 0; i + 3 < c.length; i += 2) { const d = segD(P, { x: c[i], z: c[i + 1] }, { x: c[i + 2], z: c[i + 3] }); if (d < m) { m = d; b = u; } } if (m < 11 || m > 27) continue;
      const r = naDrodze({ x, z }), l = dist2(r, { x, z }); if (l > 29) continue; const k = 4.6 / l, f = { x: lerp(r.x, x, k), z: lerp(r.z, z, k) }; if (dist2(f, { x, z }) < 8 || insideSolid(f.x, f.z, .6) || !NAV.line(f, { x, z }, .45)) continue; L.push({ x, z, ul: b, r, f, h: Math.atan2(f.x - x, f.z - z) });
    } return this.A = L;
  },
  wez(od, a, b, nie = []) { const L = this.adresy(), d = q => dist2(q, od), o = L.filter(q => nie.every(k => dist2(k, q) > 60)); const w = o.filter(q => d(q) > a && d(q) < b); return w.length ? rpick(w) : o.sort((p, q) => Math.abs(d(p) - (a + b) / 2) - Math.abs(d(q) - (a + b) / 2))[0]; },
  pasek(v) { KROKI.pasek(v / 100); KROKI.el.classList.add('kwi'); KROKI.bar.dataset.p = `Kwiaty ${Math.round(v)}%`; },
  kwiat(x, z) { const m = new T.Mesh(PREZ.siatka('bukiet'), PREZ.mat ||= new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: T.DoubleSide })); m.scale.setScalar(1.5); m.position.set(x, groundY(x, z) + .03, z); m.castShadow = true; scene.add(m); m.wipe = () => scene.remove(m); return keep(m); },
  // gdy coś ją zatrzyma (krzak, auto, gracz), po chwili przechodzi bokiem
  idz(p, q, v) { if (p.cg !== q) { p.cg = q; p.cx = null; } if (!p.cx || Math.hypot(p.x - p.cx[0], p.z - p.cx[1]) > .5) p.cx = [p.x, p.z, G.time]; else if (G.time - p.cx[2] > 1.2) { const d = dist2(p, q) || 1, m = Math.min(d, 1.4); p.x += (q.x - p.x) / d * m; p.z += (q.z - p.z) / d * m; p.cx = null; } const h = Math.atan2(q.x - p.x, q.z - p.z); p.h += clamp(angDiff(h, p.h), -5 * G.dt, 5 * G.dt); p.move(Math.sin(h), Math.cos(h), v, G.dt); },
  /* ---- cała zmiana ---- */
  async graj(pay) {
    const o = { v: 100, hp: 0, we: 0 }; this.nt = this.kz = this.ost = null; this.nr = 1000 + (Math.random() * 1e6 | 0); this.nies = 0; let suma = 0; const plac = a => { suma += Math.round(a * JOBS.rate('kwiaty')); pay(a); }; G.noLaw = true; hour(11);
    const S = SKLEP.filter(s => s.k === 6).sort((a, b) => a.z - b.z)[0], D = DIRS[S.side], at = (a, b) => ({ x: S.ox + D[0] * a - D[1] * b, z: S.oz + D[1] * a + D[0] * b }), P = at(2.6, 0), F = at(.5, .2); Object.assign(G.player, { x: P.x, z: P.z, vx: 0, vz: 0, h: Math.atan2(F.x - P.x, F.z - P.z) }); G.player.y = groundY(P.x, P.z); G.yaw = G.player.h; G.fresh = 3;
    const s = JOBS.road(at(9, 9)), c = mcar('kompakt', '#e58aa5', s.x, s.z, s.h, { vital: true }), kw = actor({ av: 'halina', t1: '#4d7a4a', skin: SKIN[1], hair: HAIR[4], top: '#4d7a4a', top2: '#eee', legs: '#2b2d33', shoe: '#222', long: 1 }, F.x, F.z, Math.atan2(D[0], D[1]));
    await this.zapros(); const A1 = this.wez(c, 330, 620), A2 = this.wez(A1, 90, 330, [A1]), cel = this.zamow(), sk = zDala(GP(18, -482), 1.4), dwoje = () => this.kolega()?.r;
    KROKI.start([{ t: 'Ułóż bukiet z zamówienia', h: () => dwoje() ? 'Kolega widzi kartkę. Dotykaj kolorów, które Ci poda. Pomyłka nic nie kosztuje.' : 'Liczba przy kolorze mówi, ile kwiatów dodać. Pomyłka nic nie kosztuje.' }, { t: 'Dowieź kwiaty całe', h: () => dwoje() ? 'Stłuczki niszczą kwiaty. Gdy kolega siedzi obok i je trzyma, psują się o połowę mniej.' : 'Stłuczki niszczą kwiaty. Jedź spokojnie, czasu nikt nie liczy.' }, { t: 'Zrób niespodziankę', h: () => dwoje() ? 'Kolega dzwoni przy furtce i zagaduje panią. Ty w tym czasie kładziesz kwiaty pod drzwiami.' : 'Zadzwoń przy furtce. Gdy pani do niej podejdzie, pobiegnij pod drzwi i połóż kwiaty.' }, { t: 'Znajdź solenizantkę', h: () => `Szukaj: ${this.kto || 'osoby z kartki'}.` }]); KROKI.we = 'Masz kartkę albo zadanie na ekranie. Siądź obok kierowcy i trzymaj kwiaty.';
    try {
      await say('Kwiaciarka', 'Mamy trzy dostawy do Garbatki. Zacznijmy od bukietu.'); await this.bukiet(cel); SND.win(); PREZ.reka(G.player, 'bukiet', 9); plac(120); await say('Kwiaciarka', 'Piękny! Uważaj na niego na zakrętach.');
      // krok 2: droga i pierwsze drzwi
      KROKI.go(1); o.hp = c.hp; until(() => { if (o.hp - c.hp > .5) { const d = Math.min(25, (o.hp - c.hp) * .9) * ([...NET.peers.values()].some(r => r.ride === NET.me()) ? .5 : 1); o.v = Math.max(20, o.v - d); HUD.toast(`Ostrożnie! Kwiaty: ${Math.round(o.v)}%`); } o.hp = c.hp; if (KROKI.L && KROKI.i === 1) this.pasek(o.v); return false; }).catch(() => { });
      await this.dojazd(c, A1, 'Wsiądź do różowego auta'); await goTo(A1, 'Zanieś bukiet pod drzwi', { r: 2, foot: true }); await this.wrecz(A1, { av: 'stefan', t1: '#4a5568', skin: SKIN[1], hair: HAIR[4], top: '#4a5568', top2: '#eee', legs: '#2b2d33', shoe: '#222' }, 'Pan Henryk', o.v > 70 ? 'Dla żony na rocznicę. I wszystkie całe!' : 'Trochę się pogniotły, ale żona się ucieszy.'); plac(130 + o.v);
      // krok 3: niespodzianka pod drzwiami
      KROKI.go(2); await this.dojazd(c, A2, 'Wracaj do auta'); await this.niespodzianka(A2); plac(this.nies ? 300 : 230); if (this.nies) HUD.toast('Świetna współpraca: premia 70 zł');
      // krok 4: solenizantka w grupie
      KROKI.go(3); await this.dojazd(c, { r: naDrodze(sk), ul: 'Skwer Szymanowskiego' }, 'Wracaj do auta', () => this.grupa(sk)); await this.szukaj(sk); plac(this.raz ? 250 : 200);
    } finally { this.nt = this.kz = null; PREZ.zdejmij(G.player); KROKI.el?.classList.remove('kwi'); }
    const r = this.kolega()?.r; if (r && suma) { NET.share(suma); HUD.toast(`${r.nick} dostaje tyle samo`); }
  },
  async dojazd(c, a, t, f) { if (G.player.car !== c) await getIn(c, t); f?.(); const me = NET.me(), jest = () => NET.peers.get(this.ost?.k);
    // kolega, który jechał obok, ma chwilę, żeby wsiąść
    { const r = jest(), t0 = G.time; if (r && r.ride !== me && !r.car && dist2(r, c) < 45) { HUD.obj(`Poczekaj, wsiada: ${r.nick}`); await until(() => r.ride === me || r.car || NET.peers.get(this.ost.k) !== r || dist2(r, c) > 45 || G.time - t0 > 10); } }
    await goTo(a.r, `Jedź: ${a.ul}`, { car: c, slow: true, r: 8 }); { const r = jest(); if (r && r.ride !== me && dist2(r, c) > 90) NET.call(); } },
  async wrecz(a, o, kto, t) { SND.ding(); const p = actor(o, a.x, a.z, a.h), g = G.player; g.x = a.x + Math.sin(a.h) * 2; g.z = a.z + Math.cos(a.h) * 2; await talk(p, [[kto, t]]); PREZ.zdejmij(G.player); PREZ.reka(p, 'bukiet', 12); emote(p, 'brawo', 3); SND.cash(); return p; },
  async niespodzianka(a) {
    const u = { x: Math.sin(a.h), z: Math.cos(a.h) }, d = { x: a.x + u.x * .9, z: a.z + u.z * .9 }, f = a.f, p = actor({ av: 'marta', t1: '#7a4a6a', skin: SKIN[0], hair: HAIR[1], top: '#7a4a6a', top2: '#eee', legs: '#2b2d33', shoe: '#222', long: 1 }, a.x, a.z, a.h); p.hidden = true; p.lockH = true; let st = 0, t = 0, zad = 0, ok = false, bylo = 0, sam = 0; const DF = Math.min(10, dist2(f, a)); const L = ['Kto tam?', 'Dzień dobry, słucham?'];
    PREZ.reka(G.player, 'bukiet', 9); const dzwon = k => { if (st) return; st = 1; t = 1.4; bylo = k; for (let i = 0; i < 2; i++) setTimeout(() => SND.chord([784, 622], .22, .5, .08), i * 620); if (k) HUD.toast('Kolega zadzwonił'); };
    const krok = async () => {
      await until(() => {
        const r = this.kolega()?.r, dt = G.dt; t -= dt; if (r && !zad) { zad = 1; this.zadaj([f.x, f.z, 2, 'Stań przy furtce i zadzwoń', 'Zadzwoń']); } if (!r) { this.kz = null; zad = 0; } if (zad === 1 && this.zrobil()) { zad = 2; dzwon(1); this.zadaj([f.x, f.z, 3.4, 'Zagaduj panią. Nie odchodź od furtki!', '']); }
        if (st === 1 && t < 0) { st = 2; p.hidden = false; SND.door(); } if (st === 2) { if (dist2(p, f) > 1.3) this.idz(p, f, 1.9); else { st = 3; t = SET.easy ? 20 : 15; BUB.show(p, L[bylo]); sam = G.time; } }
        if (st === 3) { p.move(0, 0, 0, dt); const z = r && !r.car && !r.ride && dist2(r.m, p) < 4.5, q = z ? r.m : G.player; p.h += clamp(angDiff(Math.atan2(q.x - p.x, q.z - p.z), p.h), -3 * dt, 3 * dt); if (z && G.time - sam < 70) { t = Math.max(t, 5); if (G.time > (p.gt || 0)) { p.gt = G.time + 5; BUB.show(p, rpick(['Ale dziś ślisko, prawda?', 'Czy to z poczty?', 'Chyba zaraz spadnie śnieg.', 'Ładny mamy śnieg w tym roku.'])); } } if (t < 0) { st = 4; BUB.show(p, 'Nikogo nie ma. Wracam.'); } }
        if (st === 4) { if (dist2(p, a) > 1) this.idz(p, a, 1.5); else { st = 0; p.hidden = true; SND.door(); zad = r ? 1 : 0; if (r) this.zadaj([f.x, f.z, 2, 'Zadzwoń jeszcze raz', 'Zadzwoń']); } }
        p.y = groundY(p.x, p.z); const moz = st > 1 && dist2(p, a) > (st === 4 ? DF * .6 : DF * .5); // pani jest daleko od drzwi: można kłaść
        const T1 = moz ? 'd' : st ? 'c' : r ? 'k' : 'f'; if (T1 !== this.tr) { this.tr = T1; G.pick = null; if (T1 === 'd') { HUD.obj('Teraz! Połóż kwiaty pod drzwiami'); G.target = { ...d, r: 1.7, mark: true, foot: true }; G.pick = { ...d, t: 'Połóż kwiaty', f() { ok = true; } }; } else if (T1 === 'c') { HUD.obj(st === 4 ? 'Pani wraca. Poczekaj' : 'Pani idzie do furtki. Przygotuj się'); G.target = { ...d, r: 1.7, mark: true, foot: true }; } else if (T1 === 'k') { HUD.obj(`Stań obok domu. Dzwoni ${r.nick}`); const b = { x: d.x + u.z * 4 + u.x, z: d.z - u.x * 4 + u.z }; G.target = { ...(insideSolid(b.x, b.z, .4) ? { x: d.x - u.z * 4 + u.x, z: d.z + u.x * 4 + u.z } : b), r: 2, mark: true, foot: true }; G.pick = { ...f, t: 'Zadzwoń', f: () => dzwon(0) }; } else { HUD.obj('Zadzwoń przy furtce'); G.target = { ...f, r: 2, mark: true, foot: true }; G.pick = { ...f, t: 'Zadzwoń', f: () => dzwon(0) }; } } return ok;
      });
    };
    this.tr = ''; try { await krok(); } finally { G.pick = null; G.target = null; this.kz = null; this.tr = ''; } this.nies = bylo; PREZ.zdejmij(G.player); const k = this.kwiat(d.x - u.x * .35, d.z - u.z * .35); SND.clue();
    // scenka: pani wraca i znajduje kwiaty
    const W = innerWidth < innerHeight ? 1.3 : 1, g = G.player; g.x = d.x + u.z * 3.6 + u.x * 1.5; g.z = d.z - u.x * 3.6 + u.z * 1.5; if (insideSolid(g.x, g.z, .4)) { g.x = d.x - u.z * 3.6 + u.x * 1.5; g.z = d.z + u.x * 3.6 + u.z * 1.5; } g.vx = g.vz = 0; g.h = Math.atan2(d.x - g.x, d.z - g.z); const q = { x: d.x + u.x * 4.2, z: d.z + u.z * 4.2 }; p.x = q.x; p.z = q.z; p.h = a.h + Math.PI; const e = { x: d.x + u.x * 1.25, z: d.z + u.z * 1.25 }; G.freeze = true;
    try { shot(d.x + (u.x * 5.2 - u.z * 2.6) * W, p.y + 1.9, d.z + (u.z * 5.2 + u.x * 2.6) * W, d.x, p.y + .9, d.z, { fov: 42, to: [d.x + (u.x * 4.3 - u.z * 2.2) * W, p.y + 1.7, d.z + (u.z * 4.3 + u.x * 2.2) * W], T: 5 }); const t1 = G.time; await until(() => { if (dist2(p, e) < .35 || G.time - t1 > 6) return true; this.idz(p, e, 1.6); p.y = groundY(p.x, p.z); return false; }); p.move(0, 0, 0, G.dt); scene.remove(k); PREZ.reka(p, 'bukiet', 9); SND.win(); await say('Pani Zofia', 'Kwiaty? Dla mnie? Od kogo?'); emote(p, 'brawo', 3); } finally { G.freeze = false; cut(); }
  },
  // pięć osób na skwerze; tylko jedna ma i taką kurtkę, i taką czapkę
  grupa(sk) {
    for (const q of [...MIS.junk]) if (q instanceof Person) { q.remove(); MIS.junk.splice(MIS.junk.indexOf(q), 1); }
    const Z = [[0, 0], [0, 1], [1, 0], [2, 1], [1, 2], [3, 1]].sort(() => Math.random() - .5).slice(0, SET.easy ? 4 : 5), av = ['marta', 'lena', 'sonia', 'iza', 'ola'], n = Z.length; this.cel = Math.random() * n | 0; const t = Z[this.cel]; this.kto = `${this.KU[t[0]][0]} kurtka, ${this.SZ[t[1]][0]} czapka`;
    this.L = Z.map(([k, s], i) => { const a = i / n * 6.283, q = wolne({ x: sk.x + Math.sin(a) * 4.4, z: sk.z + Math.cos(a) * 4.4 }, .6), c = this.KU[k][1], p = actor({ av: av[i], t1: c, skin: SKIN[i % 3], hair: HAIR[(i * 2 + 1) % 5], top: c, top2: '#eee', legs: '#2b2d33', shoe: '#222', long: 1 }, q.x, q.z, a); p.lockH = true; this.czapka(p, this.SZ[s][1]); return p; });
  },
  czapka(p, c) { p.zima?.forEach(h => h.parent?.remove(h)); p.zima = []; const d = p.md, f = CZAPKI.fit(d), h = new T.Object3D(); h.matrixAutoUpdate = false; h.off = [5, new T.Vector3(f.x, f.top - .088, f.z - .002)]; const k = new T.Mesh(CZAPKI.geo().p, (this.cm ||= {})[c] ||= new T.MeshStandardMaterial({ color: c, roughness: 1, side: T.DoubleSide, bumpMap: CZAPKI.splot(), bumpScale: 2.2 })); k.scale.set(f.w + .007, .112, f.l + .009); k.rotation.x = -.2; h.add(k); p.mesh.add(h); p.zima.push(h); p.cza = c; },
  async szukaj() {
    let ok = false; this.raz = 1; const t0 = G.time, L = this.L, cel = this.cel; PREZ.reka(G.player, 'bukiet', 9); this.nt = ['Solenizantka Ania', this.kto, 'Powiedz koledze', `Ania: ${this.kto}`]; this.zadaj(null); let m = '', u = '';
    try {
      await until(() => {
        const r = this.kolega()?.r, s = r && G.time - t0 < 25 ? `Kartkę ma ${r.nick}. Zapytaj, kim jest Ania` : `Ania: ${this.kto}`; if (s !== m) HUD.obj(m = s); let b = null, d = 3; for (const p of L) { p.move(0, 0, 0, G.dt); if (p.nie) continue; const e = dist2(p, G.player); if (e < d) { d = e; b = p; } } const k = b ? String(b.id) : ''; if (k !== u) { u = k; G.pick = b && { x: b.x, z: b.z, t: 'Daj kwiaty', f: () => { if (L[cel] === b) { ok = true; return; } b.nie = 1; this.raz = 0; u = ''; G.pick = null; SND.bad(); BUB.show(b, 'To nie ja. Ania stoi tam!'); b.h = Math.atan2(L[cel].x - b.x, L[cel].z - b.z); } }; } return ok;
      });
    } finally { G.pick = null; G.target = null; this.nt = null; }
    const p = L[cel], r = this.kolega()?.r; PREZ.zdejmij(G.player); let bum = false; if (r) this.zadaj([p.x, p.z, 14, 'Odpal fajerwerki dla Ani', 'Odpal fajerwerki']); await talk(p, [['Ania', 'To dla mnie? Najlepsze urodziny!']]); PREZ.reka(p, 'bukiet', 20); for (const q of L) { q.h = Math.atan2(p.x - q.x, p.z - q.z); emote(q, 'brawo', 5); } emote(p, 'taniec', 6); SND.win();
    if (r) { HUD.obj(`${r.nick} odpala fajerwerki`); const t = G.time; await until(() => { bum = this.zrobil(); return bum || G.time - t > 14; }); } this.kz = null; KOM.salut(p.x, p.z, 1); HUD.obj('Sto lat!'); await wait(3.2);
  },
  /* ---- dane do kolegi i jego ekran ---- */
  stan() { return { n: this.nt, z: this.kz && [...this.kz.slice(0, 2).map(v => Math.round(v * 10) / 10), ...this.kz.slice(2)], nr: this.nr | 0, kw: G.player.prez ? 1 : 0, ...(SLAD.on ? { tx: SLAD.tx, sl: SLAD.paczka() } : 0) }; },
  hear(s) { if (!s || typeof s !== 'object') return null; const S = (v, n) => NET.str(v, n), Z = Array.isArray(s.z) ? s.z : null, N = Array.isArray(s.n) ? s.n : null; return { n: N && [S(N[0], 24), S(N[1], 60), S(N[2], 20), S(N[3], 70)], z: Z && [NET.num(Z[0], -1290, 900), NET.num(Z[1], -1880, 1900), NET.num(Z[2], 1, 20, 2), S(Z[3], 50), S(Z[4], 20)], nr: NET.num(s.nr, 0, 2e6) | 0, kw: s.kw ? 1 : 0, tx: s.tx ? S(s.tx, 60) : '', sl: SLAD.hear(s.sl) }; },
  kartka(n) { const k = n ? n.join('|') : ''; if (k === this.kk) return; this.kk = k; this.ke?.remove(); this.ke = null; if (!n) return; const e = this.ke = el('div'), b = el('button', '', n[2]); e.id = 'kartka'; b.type = 'button'; b.onclick = () => { NET.say(n[3]); SND.ui(); b.textContent = 'Wysłane'; b.disabled = true; setTimeout(() => { b.textContent = n[2]; b.disabled = false; }, 2500); }; e.append(el('b', '', n[0]), el('p', '', n[1].replace(/ (\d)/g, '\u00a0$1')), b); $('hud').append(e); SND.ding(); },
  // u kolegi: kartka, znacznik i przycisk
  tx: '', gosc(key, r, k) {
    this.kartka(k?.n); SLAD.rys(k?.sl); if (!k) { this.tx = ''; return; } const T0 = k.z ? k.z[3] : k.tx || ['Przeczytaj koledze zamówienie z kartki', r.ride || r.car && G.player.ride !== key ? 'Wsiądź obok i trzymaj kwiaty' : 'Trzymasz kwiaty. Jedziecie pod adres', 'Jedź z kolegą na następny adres', k.n ? 'Powiedz, jak wygląda Ania' : 'Jedźcie na skwer Szymanowskiego'][KROKI.i] || ''; if (T0 !== this.tx && !(this.pk && this.pk[1] === k.nr && k.z)) this.tx = T0; if (k?.kw && !r.car && !r.ride && !r.m.prez) PREZ.reka(r.m, 'bukiet', 2); const z = k?.z, s = z ? `${k.nr}` : ''; if (s === this.gs) { if (this.gt && z) { this.gt.x = z[0]; this.gt.z = z[1]; } return; } this.gs = s; this.posprz(); if (!z) return; const nr = k.nr; this.gt = G.target = { x: z[0], z: z[1], r: z[2], mark: true, foot: true }; if (z[4]) this.gp = G.pick = z[2] > 5 ? this.tu(z[4], () => this.klik(key, nr)) : { x: z[0], z: z[1], t: z[4], f: () => this.klik(key, nr) };
  },
  klik(key, nr) { this.pk = [key, nr]; NET.t = 0; SND.ding(); if (this.gt && /śnieżk/.test(this.gp?.t || '')) KLAMCA.rzut(G.player, this.gt); if (this.gp && G.pick === this.gp) G.pick = null; this.gp = null; this.tx = 'Gotowe!'; },
  posprz() { if (this.gt) { if (G.target === this.gt) G.target = null; this.gt = null; } if (this.gp) { if (G.pick === this.gp) G.pick = null; this.gp = null; } },
  koniecGosc() { this.tx = ''; SLAD.rys(null); this.kartka(null); this.posprz(); this.gs = ''; this.pk = null; },
  // kolega mówi, komu pomaga i które zadanie właśnie zrobił
  pomaga() { return KROKI.gosc && KROKI.key ? [KROKI.key, this.pk && this.pk[0] === KROKI.key ? this.pk[1] : 0] : null; }, pomHear(v) { return Array.isArray(v) ? [NET.str(v[0], 80), NET.num(v[1], 0, 2e6) | 0] : null; }
};
// u pomagającego zadanie z cudzej zmiany jest ważniejsze niż jego własna następna misja
{ const o = HUD.obj, n = nextM; HUD.obj = function (t) { o.call(this, KWIATY.tx && !MIS.cur ? KWIATY.tx : t); }; nextM = () => KWIATY.tx ? null : n(); }
JOBS.kwiaty = pay => KWIATY.graj(pay);
JOBS.list = { kwiaty: { n: 'Kurier z kwiatami', s: 'sam albo z kolegą, 4 zadania bez limitu czasu', pay: 'do 900 zł' }, ...JOBS.list };
