/* „Ktoś kłamie”: druga część „Córki prezesa”, sam albo z kolegą. Trzech świadków, trzy ślady, jedna decyzja i pościg na śnieżki. */
'use strict';
const KLAMCA = {
  /* ---- kto co mówi i co to potwierdza ---- */
  DANE: [
    { o: 'kolej', n: 'Stefan', li: [['Stefan', 'Czekała na pociąg do Radomia. Odjechał o 18:47. Bez niej.']], m: 'pociąg był o 18:47', s: { k: 'rozklad', n: 'Sprawdź rozkład jazdy', z: 'rozkład pokazuje 18:47', b: 'Sprawdź rozkład', t: 'Ostatni pociąg do Radomia: 18:47. Stefan mówi prawdę.', m: 'rozkład: 18:47' } },
    { o: 'krysia', n: 'Krysia', li: [['Pani Krysia', 'Czerwony bus stał tu godzinę. Z włączonym silnikiem!']], m: 'bus stał tu godzinę', s: { k: 'olej', n: 'Sprawdź plamę na drodze', z: 'duża plama oleju', b: 'Obejrzyj plamę', t: 'Duża plama oleju. Bus naprawdę stał tu długo.', m: 'plama: bus stał długo' } },
    { o: 'darek', n: 'Darek', li: [['Darek', 'Nie znam żadnej Liwii. I nigdy nie jeździłem busem.']], m: 'nigdy nie jeździł busem', s: { k: 'przepustka', n: 'Zobacz, co leży w śniegu', z: 'przepustka na busa', b: 'Podnieś', t: 'Przepustka kierowcy: Darek, czerwony bus. Skłamał!', m: 'przepustka: Darek, bus' } }
  ],
  // śnieżka leci tam, gdzie stoi cel
  rzut(o, c) { const d = Math.max(1, dist2(o, c)), u = d / 15; o.h = Math.atan2(c.x - o.x, c.z - o.z); SCHOOL.throw(o, c.x - o.x, c.z - o.z, clamp(4.9 * u - .35 / u, -1.5, 5.5)); SND.noise(.05, 700, .1); return u; },
  /* ---- zbieranie: każdy ma swój znacznik, kolega bierze jedną rzecz ---- */
  async zbierz(Q, ile, obj) {
    const K = KWIATY; let jego = null, dal = false, cel = null, m = '';
    try {
      for (;;) {
        const e = await until(() => {
          const r = K.kolega()?.r, L = Q.filter(q => !q.ok), g = G.player; if (!L.length) return { koniec: 1 }; if (jego && !r) { jego = null; K.kz = null; } if (jego && K.zrobil()) { const q = jego; jego = null; K.kz = null; return { q, r }; }
          if (r && !dal && L.length > 1) { jego = L.filter(q => q !== cel).sort((a, b) => dist2(a, r.m) - dist2(b, r.m))[0]; dal = true; K.zadaj([jego.x, jego.z, 2.2, jego.kt, jego.b]); }
          const moje = L.filter(q => q !== jego); if (!moje.length) { const s = `czeka${r?.nick}`; if (s !== m) { m = s; HUD.obj(`Poczekaj, pomaga: ${r?.nick || 'kolega'}`); G.pick = null; G.target = null; } return false; }
          if (!cel || cel.ok || cel === jego) cel = moje.sort((a, b) => dist2(a, g) - dist2(b, g))[0]; const s = `${cel.k}${L.length}`; if (s !== m) { m = s; HUD.obj(`${obj(cel)} (${ile - L.length + 1} z ${ile})`); G.target = { x: cel.x, z: cel.z, r: 2.2, mark: true, foot: true }; const q = cel; G.pick = { x: q.x, z: q.z, t: q.b, f: () => { G.pick = null; this.klik = q; } }; }
          if (this.klik) { const q = this.klik; this.klik = null; return { q }; } return false;
        });
        if (e.koniec) break; G.pick = null; G.target = null; m = ''; e.q.ok = 1; if (e.r) { e.q.wie = e.r.nick; this.nota.push(e.q.m); K.nt = ['Twoje notatki', this.nota.join('; '), 'Powiedz koledze', this.nota.join('; ')]; HUD.toast(`${e.r.nick} zapisuje w notatkach`); SND.clue(); e.q.u?.(); } else await e.q.f(); KROKI.pasek(Q.filter(q => q.ok).length / ile);
      }
    } finally { G.pick = null; G.target = null; K.kz = null; this.klik = null; }
  },
  /* ---- notatki i wybór ---- */
  async wskaz(S, L) {
    const w = SLAD.okno('pod swi'), t = el('p', 'kwt'), b = el('div', 'kwb'), d = el('div', 'kwd'), po = el('button', '', 'Pokaż notatki'), t0 = G.time; let ok = false, jawne = false, m = ''; po.type = 'button'; po.onclick = () => { jawne = true; SND.ui(); }; d.append(po); w.append(t, b, d);
    const P = S.map((q, i) => { const g = el('button'), f = twarzEl(q.p.outfit), x = el('small'), y = el('small'); g.type = 'button'; g.dataset.k = i; f.classList.add('tw'); if (f.classList.contains('lit')) f.textContent = q.n[0]; g.append(f, el('span', '', q.n), x, y); g.onclick = () => { if (i === 2) { ok = true; return; } g.disabled = true; SND.bad(); HUD.toast(`${q.n}: to się zgadza. Szukaj dalej`); }; b.append(g); return [x, y]; });
    try { await until(() => { const r = KWIATY.kolega()?.r, u = r && !jawne, s = `${u}${r?.nick}`; if (s !== m) { m = s; t.textContent = u && [...S, ...L].some(q => q.wie) ? `Kto kłamie? Część notatek ma ${r.nick}.` : 'Kto kłamie? Porównaj, co mówią, z tym, co widać.'; S.forEach((q, i) => { P[i][0].textContent = u && q.wie ? `Mówi: wie ${r.nick}` : `Mówi: ${q.mo}`; P[i][1].textContent = u && L[i].wie ? `Ślad: wie ${r.nick}` : `Ślad: ${L[i].mo}`; }); } d.hidden = !u || G.time - t0 < 12 || ![...S, ...L].some(q => q.wie); return ok; }); } finally { w.remove(); G.freeze = false; }
  },
  /* ---- cała misja ---- */
  miejsce(B) {
    const wolno = (x, z, r) => { for (let i = 0; i < 8; i++) if (insideSolid(x + Math.sin(i * .785) * r, z + Math.cos(i * .785) * r)) return false; return !insideSolid(x, z) && !OKR(x - SZK.G.ox, z - SZK.G.oz, .8); };
    const lat = lamps.filter(o => dist2(o, B) < 70); for (let i = 0; i < 300; i++) { const a = i * 2.4, r = 7 + Math.sqrt(i) * 1.6, c = { x: B.x + Math.sin(a) * r, z: B.z + Math.cos(a) * r }; if (!wolno(c.x, c.z, 1.2)) continue; for (let k = 0; k < 12; k++) { const h = k * .524, u = { x: Math.sin(h), z: Math.cos(h) }, q = { x: c.x + u.x * 11, z: c.z + u.z * 11 }, l = { x: c.x + u.z * 2.7, z: c.z - u.x * 2.7 }, p = { x: c.x - u.z * 2.7, z: c.z + u.x * 2.7 }; if (wolno(l.x, l.z, .9) && wolno(p.x, p.z, .9) && [l, c, p].every(v => NAV.line(q, v, .9)) && !lat.some(o => segD(o, { x: q.x + u.x * 3, z: q.z + u.z * 3 }, c) < 3.4)) return { c, u }; } } const c = wolne(B, 2); return { c, u: { x: 0, z: 1 } };
  },
  async graj() {
    const K = KWIATY, D = SLAD, B = WAT.p2, dwoje = () => K.kolega()?.r, W = innerWidth < innerHeight ? 1.3 : 1; K.nt = K.kz = K.ost = null; K.nr = 1000 + (Math.random() * 1e6 | 0); D.R = []; D.T = []; D.tx = 'Rozejrzyj się z kolegą'; D.on = true; this.nota = []; this.klik = null; G.noLaw = true; keep({ wipe: () => { D.on = false; D.rys(null); K.nt = K.kz = null; this.klik = null; } }); until(() => { D.rys(D, true); return false; }).catch(() => { });
    if (G.player.car) { const c = G.player.car; c.vx = c.vz = 0; G.leaveCar(true); } await K.zapros('Ktoś kłamie'); dwoje();
    KROKI.start([{ t: 'Wypytaj świadków', h: () => dwoje() ? 'Podzielcie się. Kolega wypyta jedną osobę i zapisze to w notatkach.' : 'Podejdź do każdej osoby z żółtym znacznikiem. Gra sama robi notatki.' }, { t: 'Sprawdź ślady', h: 'Trzy rzeczy pokażą, kto mówił prawdę. Idź do żółtych znaczników.' }, { t: 'Wskaż kłamcę', h: 'Jedna osoba mówi co innego, niż pokazuje jej ślad. Pomyłka nic nie kosztuje.' }, { t: 'Złap kłamcę', h: () => dwoje() ? 'Rzucajcie śnieżkami, każde trafienie go spowalnia. Złapać może każde z Was.' : 'Rzucaj śnieżkami. Każde trafienie go spowalnia.' }]); KROKI.we = 'Masz swoje zadanie na ekranie, obok żółtego znacznika.';
    // otwarte miejsce i strona, z której widać całą trójkę
    const M0 = this.miejsce(B), u = M0.u, c = M0.c, S = this.DANE.map((q, i) => { const k = (i - 1) * 2.7, p = { x: c.x + u.z * k, z: c.z - u.x * k }, a = actor(i ? LOOKC[q.o] : { ...LOOKC[q.o], av: 'oskar' }, p.x, p.z, Math.atan2(u.x, u.z) - (i - 1) * .25); a.lockH = true; return { k: q.o, n: q.n, p: a, x: a.x, z: a.z, b: `Zapytaj: ${q.n}`, kt: `Wypytaj: ${q.n}`, mo: q.m, m: `${q.n}: ${q.m}`, f: () => talk(a, q.li), u: () => BUB.show(a, q.li[0][1]) }; }), d = S[2].p, stoj = until(() => { if (this.bieg) return true; for (const q of S) q.p.move(0, 0, 0, G.dt); return false; }); this.bieg = false; stoj.catch(() => { });
    // scenka: trzy osoby przy drodze
    G.freeze = true; try { const y = groundY(c.x, c.z); Object.assign(G.player, { x: c.x + u.x * 3.6 + u.z * 5, z: c.z + u.z * 3.6 - u.x * 5, h: Math.atan2(-u.x, -u.z) }); shot(c.x + u.x * 9.5 * W, y + 2.3, c.z + u.z * 9.5 * W, c.x, y + 1.1, c.z, { fov: 44, to: [c.x + u.x * 7.4 * W, y + 1.9, c.z + u.z * 7.4 * W], T: 5 }); await say(G.nick, 'Troje ludzi było tu tamtego wieczoru.'); await say(G.nick, 'Jedna osoba na pewno nie powie prawdy.'); } finally { G.freeze = false; cut(); }
    D.tx = 'Ktoś z nich kłamie'; await this.zbierz(S, 3, q => q.b);
    // krok 2: ślady
    KROKI.go(1); D.tx = 'Poszukajcie śladów'; const r0 = naDrodze(B), bok = { x: Math.cos(r0.h), z: -Math.sin(r0.h) }, M = D.wokol(B, 9, 8, 20, 1).filter(q => S.every(s => dist2(s, q) > 3.5)), wz = [M[0], { x: r0.x + Math.sin(r0.h) * 7 + bok.x * 1.6, z: r0.z + Math.cos(r0.h) * 7 + bok.z * 1.6 }, M.slice(1).sort((a, b) => dist2(b, M[0]) - dist2(a, M[0]))[0]];
    const L = this.DANE.map((q, i) => ({ k: q.s.k, x: wz[i].x, z: wz[i].z, b: q.s.b, kt: q.s.n, mo: q.s.z, m: q.s.m, f: () => this.ogladaj(q.s, wz[i], W), u: () => { if (i === 2) D.R = D.R.filter(r => r[0] !== 'przepustka'); } })); D.obr = Math.atan2(B.x - wz[0].x, B.z - wz[0].z); D.R = L.map(q => [q.k, q.x, q.z, 0]); await this.zbierz(L, 3, q => q.kt);
    // krok 3: decyzja
    KROKI.go(2); D.tx = K.nt ? 'Przeczytaj koledze swoje notatki' : 'Naradźcie się, kto kłamie'; HUD.obj('Wskaż, kto kłamie'); await this.wskaz(S, L); K.nt = null; SND.win();
    // krok 4: pościg
    KROKI.go(3); await talk(d, [['Ty', 'To Twoja przepustka. Jeździsz tym busem.'], ['Darek', 'Eee… na razie!']]); this.bieg = true; await this.goni(d);
    await talk(d, [['Darek', 'Dobra, dobra! Zawiozłem ją tylko do Pionek!'], ['Ty', 'Komu?'], ['Darek', 'Nie wiem! Bus stoi tam pod blokami. Ja tylko prowadziłem.']]); D.tx = '';
  },
  async ogladaj(s, p, W) {
    const g = G.player, e = dist2(g, p) || 1, y = groundY(p.x, p.z), h = s.k === 'rozklad' ? 1.45 : s.k === 'olej' ? .1 : .9; let u = { x: (g.x - p.x) / e, z: (g.z - p.z) / e }; if (s.k === 'rozklad') u = { x: Math.sin(SLAD.obr), z: Math.cos(SLAD.obr) }; g.x = p.x + u.x * 1.7 + u.z * .9; g.z = p.z + u.z * 1.7 - u.x * .9; g.vx = g.vz = 0; g.h = Math.atan2(p.x - g.x, p.z - g.z); G.freeze = true;
    try { shot(p.x + u.x * 2.5 * W - u.z * .7, y + h + .5, p.z + u.z * 2.5 * W + u.x * .7, p.x, y + h, p.z, { fov: 40, to: [p.x + u.x * 2.1 * W - u.z * .5, y + h + .4, p.z + u.z * 2.1 * W + u.x * .5], T: 4 }); SND.clue(); await say(G.nick, s.t); } finally { G.freeze = false; cut(); } if (s.k === 'przepustka') SLAD.R = SLAD.R.filter(r => r[0] !== s.k);
  },
  async goni(d) {
    const K = KWIATY, cel = wolne(GP(400, -770)), L = NAV.path(d, cel, .55) || [d, cel], T0 = G.time, T = []; let i = 1, cd = 0, zad = 0, kto = '', wolno = 0, pick = null; d.god = true; d.lockH = false; SLAD.tx = 'Goń Darka!'; HUD.obj('Złap Darka! Rzucaj śnieżkami');
    const traf = (o, u) => { if (dist2(o, d) < 22) T.push(G.time + u); };
    try {
      await until(() => {
        const g = G.player, r = K.kolega()?.r, dt = G.dt; cd -= dt; G.target = G.target?.d ? Object.assign(G.target, { x: d.x, z: d.z }) : { d: 1, x: d.x, z: d.z, r: 0, arrow: true, y: 2.3, foot: true };
        if (!r) { zad = 0; K.kz = null; } else { if (zad && K.zrobil()) { zad = 0; traf(r.m, .5); } if (!zad && cd < 0) { zad = 1; K.zadaj([d.x, d.z, 6, 'Goń Darka i rzucaj śnieżkami', 'Rzuć śnieżką']); } if (K.kz) { K.kz[0] = d.x; K.kz[1] = d.z; } }
        pick ||= K.tu('Rzuć śnieżką', () => { if (cd > 0 || g.car) return; cd = 1; traf(g, this.rzut(g, d)); }); G.pick = pick;
        for (let k = T.length; k--;) if (G.time > T[k]) { T.splice(k, 1); wolno = G.time + 2; BUB.show(d, rpick(['Ej!', 'Zimne!', 'Za kołnierz?!'])); SND.noise(.12, 900, .25); for (let q = 0; q < 10; q++) FX.add(d.x, d.y + 1.3, d.z, rnd(-2, 2), rnd(.5, 2), rnd(-2, 2), rnd(.3, .8), .16, .05, '#f4f8ff', .9, 7); }
        const n = L[Math.min(i, L.length - 1)]; if (dist2(d, n) < 1 && i < L.length - 1) i++; const e = dist2(d, n) || 1, far = Math.min(dist2(d, g), r ? dist2(d, r.m) : 1e9); d.move((n.x - d.x) / e, (n.z - d.z) / e, i >= L.length - 1 && e < 1.2 ? 0 : G.time - T0 < 2.2 ? 6.6 : G.time < wolno ? 1.5 : clamp(5.3 - (G.time - T0) * .05 - (far > 22 ? 1.6 : 0), 2.6, 5.3), dt); KROKI.pasek(clamp(1 - (far - 2) / 24, 0, 1));
        if (G.time - T0 < 2.2) return false; if (dist2(d, g) < 2.1 && !g.car) kto = G.nick; else if (r && !r.car && !r.ride && dist2(d, r.m) < 2.2) kto = r.nick; return !!kto;
      });
    } finally { G.target = null; G.pick = null; K.kz = null; } d.move(0, 0, 0, G.dt); SND.win(); if (kto !== G.nick) HUD.toast(`Darka łapie ${kto}!`); SLAD.tx = 'Mamy go!';
  }
};
{ const M = () => SLAD.geo().m, B = (a, b, c, x, y, z) => tr(new T.BoxGeometry(a, b, c), x, y, z), G1 = {}, m = (k, f) => { SLAD.X[k] = () => { const o = new T.Mesh(G1[k] ||= f(), M()); o.rotation.y = SLAD.obr || 0; return o; }; };
  // tablica z rozkładem, plama oleju i przepustka
  m('rozklad', () => { const L = [[B(.08, 2.1, .08, -.5, 1.05, 0), '#4a525b'], [B(.08, 2.1, .08, .5, 1.05, 0), '#4a525b'], [B(1.2, .95, .06, 0, 1.5, 0), '#f4f1e6'], [B(1.2, .2, .07, 0, 1.9, 0), '#1f4f9a'], [B(.42, .07, .075, 0, 1.9, 0), '#ffffff']]; for (let i = 0; i < 5; i++) L.push([B(.24, .05, .07, -.4, 1.7 - i * .13, 0), '#c4202e'], [B(.6, .03, .07, .15, 1.7 - i * .13, 0), '#4a525b']); return merge(L); });
  SLAD.X.olej = () => { G1.o ||= new T.PlaneGeometry(2.6, 2.1).rotateX(-Math.PI / 2).translate(0, .06, 0); G1.om ||= new T.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: .18, metalness: .1, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, map: canvasTex(256, 208, g => { const k = (x, y, r, c, a) => { const q = g.createRadialGradient(x, y, r * .35, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(.8, `rgba(${c},${a * .8})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }; for (const [x, y, r] of [[122, 104, 72], [72, 118, 42], [180, 92, 46], [150, 148, 38], [96, 62, 34], [206, 132, 15], [40, 78, 13], [226, 70, 9], [118, 186, 12]]) k(x, y, r, '14,15,18', .9); k(112, 92, 40, '70,58,104', .35); k(150, 110, 30, '44,92,96', .3); }) }); const o = new T.Mesh(G1.o, G1.om); o.rotation.y = SLAD.obr || 0; return o; };
  const P = () => merge([[B(.5, .34, .03, 0, 0, 0), '#f4f1e6'], [B(.5, .08, .035, 0, .13, 0), '#c4202e'], [B(.13, .16, .035, -.15, -.04, 0), '#3f5c3a'], [B(.2, .025, .035, .1, 0, 0), '#4a525b'], [B(.2, .025, .035, .1, -.07, 0), '#4a525b'], [tr(new T.TorusGeometry(.14, .012, 6, 18), 0, .3, 0), '#1f4f9a']]);
  SLAD.X.przepustka = () => { const o = new T.Mesh(G1.p ||= P(), M()); o.scale.setScalar(1.3); o.lat = 1; return o; }; }
Object.assign(CORKA[1], { hour: 15, wsp: 1, op: 'Trzy osoby widziały Liwię. Jedna z nich kłamie. Sprawdź ślady.', co: ['Wypytaj świadków', 'Sprawdź ślady', 'Wskaż kłamcę', 'Złap kłamcę'], run: () => KLAMCA.graj() });
