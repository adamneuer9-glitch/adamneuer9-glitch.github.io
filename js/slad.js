/* „Trzy dni ciszy”: pierwsza część „Córki prezesa”, sam albo z kolegą. Auto na plac zabaw, bałwan z dziećmi, ślady butów i telefon dzwoniący spod śniegu. */
'use strict';
const SLAD = {
  on: false, R: [], T: [], tx: '', W: ['serca', 'gwiazdki', 'fale'],
  X: {}, // rzeczy z kolejnych misji: nazwa i funkcja, która robi bryłę
  /* ---- podeszwa z wzorem ---- */
  podeszwa(k) {
    const N = 'http://www.w3.org/2000/svg', s = document.createElementNS(N, 'svg'), d = (t, a) => { const e = document.createElementNS(N, t); for (const q in a) e.setAttribute(q, a[q]); s.append(e); }; s.setAttribute('viewBox', '0 0 64 104'); const B = '#dfe8f2', C = '#2c3948';
    d('path', { d: 'M32 3C48 3 55 17 54 34C53 47 48 54 48 62H16C16 54 11 47 10 34C9 17 16 3 32 3Z', fill: B }); d('path', { d: 'M16 68H48C50 84 46 101 32 101C18 101 14 84 16 68Z', fill: B });
    const P = [[22, 20], [42, 20], [32, 33], [22, 46], [42, 46], [32, 78], [32, 92]]; if (k === 2) { for (const y of [14, 24, 34, 44, 54, 76, 86]) { const a = y > 60 ? 20 : y < 20 ? 20 : 15, b = 64 - a, w = (b - a) / 4; d('path', { d: `M${a} ${y}q${w / 2} -7 ${w} 0t${w} 0t${w} 0t${w} 0`, stroke: C, 'stroke-width': 3.4, fill: 'none', 'stroke-linecap': 'round' }); } return s; }
    for (const [x, y] of P) if (k) { let p = ''; for (let i = 0; i < 10; i++) { const r = i % 2 ? 2.9 : 6.8, a = i * Math.PI / 5; p += `${i ? 'L' : 'M'}${(x + Math.sin(a) * r).toFixed(1)} ${(y - Math.cos(a) * r).toFixed(1)}`; } d('path', { d: p + 'Z', fill: C }); } else d('path', { d: `M${x} ${y + 6}C${x - 11} ${y - 1} ${x - 6} ${y - 8} ${x} ${y - 3}C${x + 6} ${y - 8} ${x + 11} ${y - 1} ${x} ${y + 6}Z`, fill: '#c3283c' }); return s;
  },
  okno(c) { const w = el('div', c); w.id = 'bukiet'; $('hud').append(w); G.freeze = true; return w; },
  async wybierz(cel) {
    const w = this.okno('pod'), t = el('p', 'kwt'), b = el('div', 'kwb'), d = el('div', 'kwd'), po = el('button', '', 'Pokaż sekret'), t0 = G.time; let ok = false, jawne = false, m = ''; po.type = 'button'; po.onclick = () => { jawne = true; SND.ui(); }; d.append(po); w.append(t, b, d);
    [0, 1, 2].sort(() => Math.random() - .5).forEach(k => { const g = el('button'); g.type = 'button'; g.dataset.k = k; g.append(this.podeszwa(k), el('span', '', this.W[k])); g.onclick = () => { if (k === cel) { ok = true; return; } g.disabled = true; SND.bad(); HUD.toast('To ślad kogoś innego'); }; b.append(g); });
    try { await until(() => { const r = KWIATY.kolega()?.r, s = !r || jawne ? `Który ślad jest Liwii? Ma na podeszwie ${this.W[cel]}.` : `Który ślad jest Liwii? Wzór zna ${r.nick}.`; if (s !== m) t.textContent = m = s; d.hidden = !r || jawne || G.time - t0 < 12; return ok; }); } finally { w.remove(); G.freeze = false; }
  },
  async zdjecie() {
    const w = this.okno('pod foto'), d = el('div', 'kwd'), b = el('button', 'ok', 'Schowaj telefon'), f = el('div', 'kadr'); b.type = 'button'; let ok = false; b.onclick = () => { ok = true; SND.ui(); }; d.append(b);
    f.innerHTML = '<svg viewBox="0 0 240 120"><rect width="240" height="120" fill="#9fb4c8"/><path d="M0 66q30-22 62-8t70-6 60 4 48-8v72H0z" fill="#5f7482"/><path d="M0 78h240v42H0z" fill="#e6edf3"/><path d="M0 97h240v14H0z" fill="#59626c"/><g stroke="#8a939c" stroke-width="2"><path d="M0 84h240M0 89h240"/></g><g fill="#c4202e"><path d="M62 52h84q12 0 17 12l6 15v20H62z"/></g><path d="M68 57h24v16H68zM97 57h24v16H97zM127 57h18q9 0 13 10l3 6h-34z" fill="#24303b"/><g fill="#15191d"><circle cx="84" cy="99" r="9"/><circle cx="146" cy="99" r="9"/></g><g fill="#b9c2ca"><circle cx="84" cy="99" r="4"/><circle cx="146" cy="99" r="4"/></g><path d="M165 84h5v6h-5z" fill="#ffe9a8"/><path d="M200 40h4v58h-4z" fill="#dfe5ea"/><g stroke="#c4202e" stroke-width="5"><path d="M188 32l28 20M216 32l-28 20"/></g></svg>'; w.append(el('p', 'kwt', 'Ostatnie zdjęcie: czerwony bus przy przejeździe kolejowym.'), f, d);
    try { await until(() => ok); } finally { w.remove(); G.freeze = false; }
  },
  /* ---- rzeczy i ślady: tak samo rysuje je prowadzący i kolega ---- */
  geo() {
    if (this.g) return this.g; const S = (r, x, y, z) => tr(new T.SphereGeometry(r, 20, 14), x, y, z), b = '#eef2f7', c = '#20242a', C = (a, e, h, x, y, z, rx = 0) => tr(new T.CylinderGeometry(a, e, h, 14), x, y, z, rx), cialo = [[S(.62, 0, .52, 0), b], [S(.45, 0, 1.34, 0), b], [S(.045, 0, 1.2, .44), c], [S(.045, 0, 1.38, .45), c]];
    PM.marchewka ||= merge([[tr(new T.ConeGeometry(.07, .42, 10), 0, 0, 0, Math.PI), '#e8722e'], [C(.02, .045, .14, 0, .27, 0), '#4f8a3d']]); PM.garnek ||= merge([[C(.24, .21, .28, 0, 0, 0), '#2f4a7d'], [C(.26, .26, .03, 0, .15, 0), '#dfe5ea'], [tr(new T.BoxGeometry(.66, .05, .07), 0, .07, 0), '#20242a']]); PM.wegle ||= merge([[S(.09, -.12, 0, 0), c], [S(.1, .08, .02, .06), '#2c3138'], [S(.08, .02, 0, -.12), c]]);
    Object.assign(RZECZ, { marchewka: ['Marchewka', 'Będzie z niej nos.'], garnek: ['Stary garnek', 'Bałwan bez kapelusza marznie.'], wegle: ['Węgielki', 'Akurat na oczy.'] });
    return this.g = { b0: merge([...cialo, [S(.31, .95, .28, .5), b]]), b1: merge([...cialo, [S(.31, 0, 1.94, 0), b], [S(.04, -.1, 2.03, .28), c], [S(.04, .1, 2.03, .28), c], [tr(new T.ConeGeometry(.05, .34, 10), 0, 1.93, .43, Math.PI / 2), '#e8722e'], [C(.24, .21, .26, 0, 2.32, 0), '#2f4a7d'], [C(.26, .26, .03, 0, 2.19, 0), '#dfe5ea'], [tr(new T.TorusGeometry(.3, .065, 8, 20), 0, 1.68, 0, Math.PI / 2), '#c22f35']]), m: new T.MeshStandardMaterial({ vertexColors: true, roughness: .92 }) };
  },
  rzecz([k, x, z, e]) {
    const g = this.geo(), w = this.X[k]; let m; if (w) { m = w(e); m.castShadow = true; } else if (k === 'b') { m = new T.Mesh(e ? g.b1 : g.b0, g.m); m.rotation.y = this.obr || 0; m.castShadow = true; } else if (k === 'z') { m = new T.Mesh(BUDKI.gp ||= new T.SphereGeometry(.8, 12, 8), BUDKI.mp ||= new T.MeshLambertMaterial({ color: '#f2f6fb' })); m.scale.set(e ? 1.4 : 1.15, e ? .08 : .55, e ? 1.2 : 1); } else { m = new T.Mesh(PM[k] || prop1(k), PM.m ||= new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .3 })); m.scale.setScalar(1.6); m.lat = 1; m.castShadow = true; }
    m.position.set(x, groundY(x, z) + (m.lat ? 1 : 0), z); scene.add(m); return m;
  },
  slad(P) { const k = slady(P.map(([x, z]) => ({ x, z }))), i = MIS.junk.indexOf(k); if (i >= 0) MIS.junk.splice(i, 1); return k; },
  rys(s, wlasne) {
    const O = this.O ||= new Map(), n = new Set(), D = (k, f) => { n.add(k); if (!O.has(k)) O.set(k, f()); }; if (s) { this.obr = s.o ?? this.obr; for (const r of s.R) { if (wlasne && (r[0] === 'szalik' || r[0] === 'telefon')) continue; D(r.join(), () => this.rzecz(r)); } for (const t of s.T) D('t' + t.join(), () => this.slad(t)); }
    for (const [k, m] of O) if (!n.has(k)) { scene.remove(m); if (m.isInstancedMesh) { m.dispose(); m.geometry.dispose(); m.material.dispose(); } O.delete(k); } else if (m.lat) m.rotation.y += G.dt * 1.4;
  },
  paczka() { const z = v => Math.round(v * 10) / 10; return { o: z(this.obr || 0), R: this.R.map(r => [r[0], z(r[1]), z(r[2]), r[3] | 0]), T: this.T.map(t => t.map(q => q.map(z))) }; },
  hear(s) { if (!s || typeof s !== 'object') return null; const A = v => Array.isArray(v) ? v.filter(Array.isArray) : [], X = v => NET.num(v, -1290, 900), Z = v => NET.num(v, -1880, 1900), K = ['b', 'z', 'marchewka', 'garnek', 'wegle', 'szalik', 'telefon', ...Object.keys(this.X)]; return { o: NET.num(s.o, -7, 7), R: A(s.R).slice(0, 9).filter(r => K.includes(r[0])).map(r => [r[0], X(r[1]), Z(r[2]), r[3] ? 1 : 0]), T: A(s.T).slice(0, 4).map(t => t.slice(0, 16).filter(Array.isArray).map(q => [X(q[0]), Z(q[1])])).filter(t => t.length > 1 && t.every((q, i) => !i || Math.hypot(q[0] - t[i - 1][0], q[1] - t[i - 1][1]) < 120)) }; },
  /* ---- miejsca ---- */
  // punkt na trasie w danej odległości od początku
  na(L, d) { for (let i = 1; i < L.length; i++) { const l = dist2(L[i - 1], L[i]); if (d <= l) return { x: lerp(L[i - 1].x, L[i].x, d / l), z: lerp(L[i - 1].z, L[i].z, d / l), i }; d -= l; } return { ...L.at(-1), i: L.length - 1 }; },
  kawalek(L, a, b) { const p = this.na(L, a), q = this.na(L, b); return [p, ...L.slice(p.i, q.i), q].map(v => [v.x, v.z]).filter((v, i, A) => !i || Math.hypot(v[0] - A[i - 1][0], v[1] - A[i - 1][1]) > .4); },
  // wolne miejsca wokół punktu, do których da się dojść
  wokol(c, n, a, b, od = 0) { const W = []; for (let i = 0; i < 60 && W.length < n; i++) { const k = od + i * 2.4, r = lerp(a, b, (i * .37) % 1), q = wolne({ x: c.x + Math.sin(k) * r, z: c.z + Math.cos(k) * r }, .9), d = dist2(q, c); if (d < a * .7 || d > b * 1.3 || W.some(v => dist2(v, q) < 5)) continue; const P = NAV.path(c, q, .55); if (!P || dist2(P.at(-1), q) > 1.5) continue; W.push({ x: q.x, z: q.z }); } return W; },
  async graj() {
    const K = KWIATY, dwoje = () => K.kolega()?.r, W = innerWidth < innerHeight ? 1.3 : 1, cel = Math.random() * 3 | 0; K.nt = K.kz = K.ost = null; K.nr = 1000 + (Math.random() * 1e6 | 0); this.R = []; this.T = []; this.tx = 'Posłuchajcie prezesa'; this.on = true; G.noLaw = true; keep({ wipe: () => { this.on = false; this.rys(null); DZWON.cicho(); K.nt = K.kz = null; } });
    until(() => { this.rys(this, true); return false; }).catch(() => { });
    await K.zapros('Trzy dni ciszy'); dwoje();
    KROKI.start([{ t: 'Jedź na plac zabaw', h: 'Wsiądź do srebrnego auta. Przycisk „Jedź za mnie” dowiezie Cię sam.' }, { t: 'Pomóż dzieciom z bałwanem', h: () => dwoje() ? 'Podzielcie się: każde z Was ma swój znacznik. Głowę podnosicie razem.' : 'Rzeczy dla bałwana leżą przy żółtych znacznikach. Potem podnieś głowę razem z Frankiem.' }, { t: 'Znajdź ślady Liwii', h: () => `Liwia ma na podeszwie ${this.W[cel]}. Pomyłka nic nie kosztuje.` }, { t: 'Znajdź jej telefon', h: () => dwoje() ? 'Kolega dzwoni, a Ty idziesz za dzwonkiem. Im głośniej, tym bliżej.' : 'Zadzwoń i idź za dzwonkiem. Im głośniej, tym bliżej. Pasek pokazuje, czy jest ciepło.' }]); KROKI.we = 'Masz swoje zadanie na ekranie, obok żółtego znacznika.';
    const r0 = naDrodze(POI.prezes), c = mcar('sedan', '#b4bcc6', r0.x, r0.z, r0.h, { god: true }), plac = POI.plac;
    await talk(WAT.pre, [['Prezes Zaręba', 'Liwia, moja córka. Trzy dni bez jednego słowa.'], ['Prezes Zaręba', 'Ostatni raz widziano ją na placu zabaw. Weź srebrne auto.'], ['Ty', 'Znajdę ją.']]);
    this.tx = 'Wsiądź obok do srebrnego auta'; const jt = until(() => { if (KROKI.i) return true; const r = dwoje(); this.tx = r?.ride === NET.me() ? 'Jedziecie na plac zabaw' : 'Wsiądź obok do srebrnego auta'; return false; }); jt.catch(() => { });
    await K.dojazd(c, { r: naDrodze(plac), ul: 'plac zabaw' }, 'Wsiądź do srebrnego auta');
    // krok 2: bałwan
    KROKI.go(1); this.tx = 'Dzieci potrzebują pomocy'; const s = wolne({ x: plac.x, z: plac.z + 12 }), dz = naDrodze(plac); this.obr = Math.atan2(dz.x - s.x, dz.z - s.z); const bal = ['b', s.x, s.z, 0]; this.R = [bal]; const H = this.obr, loc = (f, b) => ({ x: s.x + Math.sin(H) * f + Math.cos(H) * b, z: s.z + Math.cos(H) * f - Math.sin(H) * b }), dziecko = (o, f, b) => { const q = loc(f, b), p = actor(o, q.x, q.z, Math.atan2(s.x - q.x, s.z - q.z)); p.mesh.scale.setScalar(.76); p.mal = .76; p.lockH = true; return p; };
    const fr = dziecko(LOOKC.franek, 1.6, -1.3), zo = dziecko({ ...LOOKC.liwia, av: 'sonia', t1: '#8a4a7a', top: '#8a4a7a', long: 0 }, -.3, 1.9), an = dziecko({ ...LOOKC.franek, av: 'tomek', t1: '#2b58a8', top: '#2b58a8' }, -1, -1.9), dzieci = [fr, zo, an], stoj = dt => dzieci.forEach(p => p.move(0, 0, 0, dt)); until(() => { stoj(G.dt); return false; }).catch(() => { });
    const Q = this.wokol(s, 3, 9, 17, H).map((p, i) => ({ ...p, k: ['marchewka', 'garnek', 'wegle'][i] })); await goTo(loc(2.9, -1.7), 'Podejdź do dzieci', { r: 2.4, foot: true }); await talk(fr, [['Franek', 'Liwia? Lepiła z nami bałwana. Ale głowa mu spadła.'], ['Franek', 'Zgubiliśmy nos, oczy i kapelusz. Pomożesz?']]);
    this.R = [bal, ...Q.map(q => [q.k, q.x, q.z, 0])]; await this.zbierz(Q, bal);
    await this.glowa(loc(.4, 1.4), loc(1.2, -.9), fr); bal[3] = 1; SND.win(); this.tx = 'Bałwan gotowy!';
    Object.assign(G.player, { ...loc(1.9, 2.1), vx: 0, vz: 0, h: H + Math.PI }); G.freeze = true; try { const y = groundY(s.x, s.z), p = loc(6 * W, .8), q = loc(4.8 * W, .2); shot(p.x, y + 1.7, p.z, s.x, y + 1.25, s.z, { fov: 44, to: [q.x, y + 1.6, q.z], T: 4 }); dzieci.forEach(k => emote(k, 'brawo', 4)); await say('Zosia', 'Jaki piękny! I ma nos!'); } finally { G.freeze = false; cut(); }
    const we = dwoje(), sek = `Liwia ma na podeszwie ${this.W[cel]}`; await talk(fr, [['Franek', 'Liwia płakała. Poszła tam, za drzewa. Ktoś szedł za nią.'], ['Franek', we ? 'Jakie miała buty, powiedziałem tylko Twojemu koledze.' : `Ma fajne buty. Na podeszwie są ${this.W[cel]}!`]]);
    // krok 3: ślady
    KROKI.go(2); K.nt = ['Sekret Franka', `Buty Liwii: ${this.W[cel]}`, 'Powiedz koledze', `Buty Liwii mają na podeszwie ${this.W[cel]}`]; this.tx = 'Powiedz koledze, jakie buty ma Liwia'; const e = wolne(GP(497, -806)), L = NAV.path(loc(-2.5, 0), e, .55) || [s, e], F = this.na(L, 42), P0 = this.kawalek(L, 0, 42), z1 = this.na(L, 52), h1 = Math.atan2(z1.x - F.x, z1.z - F.z), bok = a => [0, 4.5, 9].map(d => [F.x + Math.sin(h1 + a) * d, F.z + Math.cos(h1 + a) * d]); this.T = [P0, bok(-.75), bok(0), bok(.75)];
    await goTo(F, 'Idź po śladach w śniegu', { r: 3, foot: true }); G.player.h = h1; HUD.obj('Rozpoznaj ślad Liwii'); await this.wybierz(cel); K.nt = null; SND.clue(); this.tx = 'Idźcie po śladach Liwii'; const sz = this.na(L, 92); { const w = wolne(sz, .6); sz.x = w.x; sz.z = w.z; } this.T = [P0, [...this.kawalek(L, 42, 90).slice(0, 13), [sz.x, sz.z]]]; const rs = ['szalik', sz.x, sz.z, 0]; this.R = [bal, rs]; await pickup('szalik', sz.x, sz.z, 'Idź dalej po śladach', 'Podnieś szalik'); this.R = [bal]; await say(G.nick, 'Szalik. Na metce jest imię: Liwia.');
    // krok 4: telefon pod śniegiem
    KROKI.go(3); await this.telefon(sz, bal); await this.zdjecie(); await this.opony(W);
    this.tx = ''; K.kz = null;
  },
  async zbierz(Q, bal) {
    const K = KWIATY, ma = (q, kto) => { q.ok = 1; this.R = this.R.filter(r => r[0] !== q.k); SND.clue(); HUD.toast(`${RZECZ[q.k][0]}: ${kto}`); G.pick = null; cel = null; }; let cel = null, jego = null, m = '';
    try {
      await until(() => {
        const r = K.kolega()?.r, L = Q.filter(q => !q.ok), g = G.player; if (!L.length) return true; if (jego && (jego.ok || !r)) { jego = null; K.kz = null; } if (jego && K.zrobil()) { const q = jego; jego = null; K.kz = null; ma(q, r.nick); return false; }
        if (r && !jego && L.length > 1) { jego = L.filter(q => q !== cel).sort((a, b) => dist2(a, r.m) - dist2(b, r.m))[0]; if (jego) K.zadaj([jego.x, jego.z, 1.7, `Przynieś: ${RZECZ[jego.k][0].toLowerCase()}`, 'Podnieś']); }
        // cudze zadanie też można zrobić, gdy nic innego nie zostało
        const moje = L.filter(q => q !== jego), b = (moje.length ? moje : L).sort((a, c) => dist2(a, g) - dist2(c, g))[0]; if (!cel || cel.ok || cel === jego && moje.length) cel = b;
        const s = `${cel.k}${3 - L.length}`; if (s !== m || !G.pick) { m = s; HUD.obj(`Znajdź: ${RZECZ[cel.k][0].toLowerCase()} (${3 - L.length} z 3)`); G.target = { x: cel.x, z: cel.z, r: 1.6, mark: true, foot: true }; const q = cel; G.pick = { x: q.x, z: q.z, t: 'Podnieś', f: () => { if (!q.ok) ma(q, 'mamy!'); } }; } KROKI.pasek((3 - L.length) / 3); return false;
      });
    } finally { G.pick = null; G.target = null; K.kz = null; }
  },
  // głowa bałwana: dwie osoby podnoszą razem, sam robisz to z Frankiem
  async glowa(a, b, fr) {
    const K = KWIATY; let ja = false, on = false, zad = 0, t0 = 0, m = ''; this.tx = 'Pomóż podnieść głowę';
    try {
      await until(() => {
        const r = K.kolega()?.r; if (r && !zad) { zad = 1; K.zadaj([b.x, b.z, 1.9, 'Złap głowę bałwana z drugiej strony', 'Podnieś']); } if (!r) { zad = 0; K.kz = null; } if (zad && !on && K.zrobil()) { on = true; K.kz = null; }
        const s = `${ja}${on}${!!r}`; if (s !== m) { m = s; if (!ja) { HUD.obj(on ? `${r?.nick || 'Kolega'} już trzyma. Teraz Ty!` : 'Podnieś głowę bałwana'); G.target = { ...a, r: 1.7, mark: true, foot: true }; G.pick = { ...a, t: r ? 'Podnieś razem' : 'Podnieś z Frankiem', f() { ja = true; t0 = G.time; SND.tone(520, .12, .15, 'sine'); } }; } else { G.pick = null; G.target = null; HUD.obj(r && !on ? `Trzymaj! Jeszcze ${r.nick}` : 'Hop!'); } }
        return ja && (!r || on || G.time - t0 > 25);
      });
    } finally { G.pick = null; G.target = null; K.kz = null; } emote(fr, 'brawo', 2); G.player.punch = 1;
  },
  async telefon(s, bal) {
    const K = KWIATY, Z = this.wokol(s, 5, 9, 19, Math.random() * 6).map(q => ({ ...q })), c = Z[Math.random() * Z.length | 0], g = G.player, t0 = G.time; let dz = 0, zad = 0, ok = false, m = '', od = G.time; const X = this.R = [bal, ...Z.map(q => q.r = ['z', q.x, q.z, 0])]; this.tx = 'Zadzwoń na telefon Liwii';
    // dzwonek spod śniegu: słychać wyraźnie, czy jest bliżej
    const p = { get x() { return g.x + (c.x - g.x) * 6; }, get z() { return g.z + (c.z - g.z) * 6; } }, dzwon = () => { dz = G.time + 14; DZWON.na(p); };
    await say(G.nick, 'Ślady się kończą. Zadzwonię do niej, może coś usłyszę.');
    try {
      await until(() => {
        const r = K.kolega()?.r, gra = G.time < dz, d = dist2(g, c); if (!gra && DZWON.p === p) { DZWON.cicho(); od = G.time; } if (!r) { zad = 0; K.kz = null; } if (r && !gra && !zad) { zad = 1; od = G.time; K.zadaj([s.x, s.z, 14, 'Dzwoń na telefon Liwii', 'Zadzwoń do Liwii']); } if (zad && K.zrobil()) { zad = 0; K.kz = null; this.tx = 'Dzwoni! Powiedz, czy słychać'; dzwon(); }
        if (gra) { const v = clamp(1 - (d - 1.5) / 24, .04, 1); KROKI.pasek(v); KROKI.el.classList.add('kwi'); KROKI.bar.dataset.p = v > .9 ? 'Gorąco!' : v > .6 ? 'Ciepło' : 'Zimno'; }
        let b = null, e = 2.3; for (const q of Z) if (!q.r[3]) { const f = dist2(q, g); if (f < e) { e = f; b = q; } } const sam = !r || !gra && G.time - od > 12, pom = G.time - t0 > 50, k = `${gra}${b ? Z.indexOf(b) : ''}${sam}${pom}${r?.nick || ''}`;
        if (k !== m) { m = k; HUD.obj(gra ? 'Idź za dzwonkiem i odkop telefon' : sam ? 'Zadzwoń do Liwii' : `Teraz dzwoni ${r.nick}`); G.target = pom ? { x: c.x, z: c.z, r: 1.7, mark: true, foot: true } : null; G.pick = b ? { x: b.x, z: b.z, t: 'Odkop śnieg', f: () => { b.r[3] = 1; G.player.punch = 1; SND.noise(.2, 900, .3); for (let i = 0; i < 12; i++) FX.add(b.x, groundY(b.x, b.z) + .4, b.z, rnd(-2, 2), rnd(.5, 3), rnd(-2, 2), rnd(.4, .9), .2, .05, '#f4f8ff', .9, 7); m = ''; if (b === c) ok = true; else BUB.show(G.player, 'Tu jest tylko śnieg.'); } } : !gra && sam ? K.tu('Zadzwoń do Liwii', dzwon) : null; }
        return ok;
      });
    } finally { DZWON.cicho(); G.pick = null; G.target = null; K.kz = null; KROKI.bar.dataset.p = ''; KROKI.el.classList.remove('kwi'); KROKI.bar.hidden = true; }
    SND.win(); const t9 = G.time; this.c = c; const q = prop('telefon', c.x, c.z); HUD.obj('Zobacz ostatnie zdjęcie'); this.tx = 'Mamy jej telefon!'; this.R = [bal, ...Z.map(q => q.r), ['telefon', c.x, c.z, 0]]; await until(() => { q.rotation.y += G.dt * 2; return G.time - t9 > 1.1; }); q.wipe();
  },
  // scenka: dwie smugi opon prowadzą do drogi
  async opony(W) {
    const c = this.c, r = naDrodze(c) || c, l = dist2(c, r) || 1, u = { x: (r.x - c.x) / l, z: (r.z - c.z) / l }, n = Math.min(60, Math.max(8, l / .5 | 0)), k = new T.InstancedMesh(new T.PlaneGeometry(.26, .56).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#3a4049', transparent: true, opacity: .55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), n * 2), h = Math.atan2(u.x, u.z); for (let i = 0; i < n; i++) for (const b of [0, 1]) { const d = 2.2 + i * .5, o = b ? .8 : -.8, x = c.x + u.x * d + u.z * o, z = c.z + u.z * d - u.x * o; setInst(k, i * 2 + b, x, groundY(x, z) + .07, z, h); } k.frustumCulled = false; scene.add(k); k.wipe = () => { scene.remove(k); k.geometry.dispose(); k.material.dispose(); }; keep(k);
    const g = G.player, y = groundY(c.x, c.z); Object.assign(g, { x: c.x + u.z * .9, z: c.z - u.x * .9, vx: 0, vz: 0, h }); G.freeze = true;
    try { shot(c.x - u.x * 4.4 * W + u.z * 2.2, y + 2.3, c.z - u.z * 4.4 * W - u.x * 2.2, c.x + u.x * 5, y + .4, c.z + u.z * 5, { fov: 48, to: [c.x - u.x * 3 * W + u.z * 1.8, y + 2.1, c.z - u.z * 3 * W - u.x * 1.8], T: 6 }); await say(G.nick, 'Dwie osoby i ślady opon. Dalej pojechali autem.'); await say(G.nick, 'Czerwony bus przy przejeździe. Tam ktoś musiał go widzieć.'); } finally { G.freeze = false; cut(); }
  }
};
// zwykły rekwizyt jako sama bryła, bez stawiania go w świecie
const prop1 = k => { const m = prop(k, 0, 0), i = MIS.junk.indexOf(m); if (i >= 0) MIS.junk.splice(i, 1); scene.remove(m); return PM[k]; };
Object.assign(CORKA[0], { hour: 14, wsp: 1, op: 'Córka prezesa tartaków zniknęła trzy dni temu. Ostatnie widziały ją dzieci.', co: ['Jedź na plac zabaw', 'Pomóż dzieciom z bałwanem', 'Znajdź ślady Liwii', 'Znajdź jej telefon'], run: () => SLAD.graj() });
