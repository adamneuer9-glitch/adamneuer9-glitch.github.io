/* Ekwipunek: siatka plecaka, pasek szybkiego użycia, rzeczy na ziemi, większe plecaki. */
'use strict';
Object.assign(RZ, {
  woda: { n: 'Woda mineralna', p: 3, h: 8, zn: 3 }, baton: { n: 'Baton', p: 4, h: 10, zn: 3 }, konserwa: { n: 'Konserwa', p: 11, h: 30, zn: 2 }, termos: { n: 'Termos z herbatą', p: 35, h: 35, b: 45, zn: 1 }, bandaz: { n: 'Bandaż', p: 20, h: 35, zn: 1.5 }, izot: { n: 'Napój izotoniczny', p: 14, h: 10, b: 120, zn: 1 }, czekolada: { n: 'Czekolada', p: 9, h: 18, zn: 2 }, zapiek: { n: 'Zapiekanka', p: 16, h: 38 }, burger: { n: 'Burger', p: 28, h: 60 }, pizzak: { n: 'Kawałek pizzy', p: 15, h: 32 },
  balon: { n: 'Balonik', p: 8, g: 1, zn: .6 }, mis_d: { n: 'Duży miś', p: 220, g: 3 }, czekbox: { n: 'Bombonierka', p: 55, g: 2 }, moneta: { n: 'Stara moneta', p: 120, l: 1, zn: .35 }, pierscien: { n: 'Pierścionek', p: 520, l: 1, zn: .12 }, sluch: { n: 'Słuchawki vintage', p: 150, l: 1, zn: .3 }
});
const EQ = {
  I: { kebab: '🥙', frytki: '🍟', cola: '🥤', chipsy: '🥔', energ: '⚡', lody: '🍦', apteczka: '🧰', witam: '💊', plaster: '🩹', paczek: '🍩', chleb: '🍞', drozd: '🥐', pierogi: '🥟', kompot: '🍹', zupa: '🥣', schab: '🍽️', nales: '🥞', ryba: '🐟', jablko: '🍎', kiszona: '🥬', gofr: '🧇', roza: '🌹', bukiet: '💐', ksiazka: '📕', plakat: '🗞️', gitara: '🎸', zegarek: '⌚', aparat: '📷', radyjko: '📻', telef: '📱', patyk: '🌿', pilka: '⚽', parasol: '🌂', butelka: '🍾', czapka: '🧢', deska: '🛹', woda: '💧', baton: '🍫', konserwa: '🥫', termos: '🫖', bandaz: '🩹', izot: '🧃', czekolada: '🍫', zapiek: '🥖', burger: '🍔', pizzak: '🍕', balon: '🎈', mis_d: '🧸', czekbox: '🎁', moneta: '🪙', pierscien: '💍', sluch: '🎧', konsola: '🎮', fajer: '🎆', glosnik: '🔊', pizza: '🍕', czeko: '☕', mis: '🧸', perfum: '🌸', balon: '🎈' },
  ico(k) { return this.I[k] || '📦'; },
  PL: [[12, 0, 'Saszetka'], [20, 300, 'Plecak szkolny'], [30, 900, 'Plecak turystyczny'], [45, 2500, 'Plecak wyprawowy']],
  get lv() { return clamp(G.save.plv | 0, 0, 3); }, get max() { return this.PL[this.lv][0]; },
  ile() { return Object.keys(PLE.s).filter(k => RZ[k]).length; },
  miejsce(k) { return PLE.s[k] > 0 || this.ile() < this.max; },
  get szyb() { const s = G.save.szyb ||= [null, null, null, null]; return s; },
  co(k) { const r = RZ[k]; return r.f ? 'włącz' : r.h || r.b ? 'zjedz' : 'do ręki'; },
  uzyj(k) {
    if (!(PLE.s[k] > 0)) return; const r = RZ[k];
    if (r.f) PLE.use(k); else if (r.h || r.b) PLE.use(k); else { G.save.rka = G.save.rka === k ? null : k; G.persist(); HUD.toast(G.save.rka ? `W ręce: ${r.n}` : `Schowane: ${r.n}`); }
    this.pasek(); },
  bar: null, sig: '',
  pasek() {
    const b = this.bar; if (!b) return; const S = this.szyb; if (!G.save.szyb0) { G.save.szyb0 = 1; Object.keys(PLE.s).filter(k => RZ[k]).slice(0, 4).forEach((k, i) => S[i] = k); } for (let i = 0; i < 4; i++) if (S[i] && !(PLE.s[S[i]] > 0)) S[i] = null;
    const sig = S.map(k => k ? k + PLE.s[k] : '-').join() + (G.save.rka || ''); if (sig === this.sig) return; this.sig = sig;
    b.replaceChildren(...S.filter(k => k).map((k, i) => { const c = el('button', 'sl' + (k && G.save.rka === k ? ' on' : '')); c.type = 'button'; c.setAttribute('aria-label', `${RZ[k].n}: ${this.co(k)}`); c.append(el('span', '', this.ico(k)), el('i', '', String(PLE.s[k]))); c.onpointerdown = e => { e.preventDefault(); this.uzyj(k); }; return c; }));
    const t = el('button', 'sl torba'); t.type = 'button'; t.setAttribute('aria-label', 'Otwórz plecak'); t.append(el('span', '', '🎒')); t.onpointerdown = e => { e.preventDefault(); this.open(); }; b.append(t);
  },
  init() { if (this.bar) return; const b = this.bar = el('div'); b.id = 'pasek'; $('hud').append(b); this.pasek(); setInterval(() => { if (G.on) this.pasek(); }, 500); },
  sel: null,
  open(k = this.sel) {
    const E = Object.keys(PLE.s).filter(q => RZ[q] && PLE.s[q] > 0); if (!E.includes(k)) k = E[0] || null; this.sel = k;
    const w = el('div', 'eq'), G_ = el('div', 'eqg'), D = el('div', 'eqd'), n = Math.max(this.max, E.length);
    for (let i = 0; i < n; i++) { const q = E[i], c = el('button', 'sl' + (q && q === k ? ' sel' : '') + (q && G.save.rka === q ? ' on' : '')); c.type = 'button'; if (q) { c.append(el('span', '', this.ico(q)), el('i', '', String(PLE.s[q]))); c.setAttribute('aria-label', `${RZ[q].n}, sztuk: ${PLE.s[q]}`); c.onclick = () => { SND.ui(); this.open(q); }; } else c.disabled = true; G_.append(c); }
    if (k) { const r = RZ[k], btn = (t, f, off) => { const b = el('button', 'act', t); b.type = 'button'; b.disabled = !!off; b.onclick = f; return b; };
      D.append(el('h3', '', `${this.ico(k)} ${r.n}`), el('p', '', r.f ? 'Efekt dla zabawy' : r.h ? `+${r.h} zdrowia${r.b ? ', szybszy bieg' : ''}` : r.g ? 'Prezent: podejdź do kogoś' : r.l ? `W lombardzie warte ok. ${zl(Math.round(r.p * .6))}` : 'Do noszenia w ręce'),
        btn(r.f ? 'Włącz' : r.h || r.b ? 'Zjedz' : G.save.rka === k ? 'Schowaj' : 'Weź do ręki', () => { this.uzyj(k); this.open(k); }),
        btn('Wyrzuć na ziemię', () => { closePanel(); PLE.odlozRzecz(k); }, !!G.room || !!G.player.car));
      const S = this.szyb, row = el('div', 'eqs'); row.append(el('small', '', 'Na pasek:')); S.forEach((q, i) => { const c = el('button', 'sl' + (q === k ? ' on' : '')); c.type = 'button'; c.setAttribute('aria-label', `Miejsce ${i + 1} na pasku`); c.append(el('span', '', q ? this.ico(q) : String(i + 1))); c.onclick = () => { const j = S.indexOf(k); if (j >= 0) S[j] = null; if (j !== i) S[i] = k; G.persist(); this.sig = ''; this.pasek(); this.open(k); }; row.append(c); }); D.append(row);
    } else D.append(el('p', '', 'Plecak jest pusty. Podnieś coś z ziemi albo kup w sklepie.'));
    const nast = this.PL[this.lv + 1], f = el('div', 'eqf'); f.append(el('span', '', `${this.PL[this.lv][2]}: ${E.length} z ${this.max} miejsc`)); if (nast) { const b = el('button', 'act', `${nast[2]} (${nast[0]} miejsc) za ${zl(nast[1])}`); b.type = 'button'; b.onclick = () => buy(nast[1], () => { G.save.plv = this.lv + 1; G.persist(); SND.win(); this.open(k); })(); f.append(b); }
    w.append(G_, D, f); panel('Plecak', [], false, w);
  }
};
PLE.open = () => EQ.open(); PLE.rzecz = k => EQ.open(k);
{ const p = REKA.podnies; REKA.podnies = function (o) { if (!EQ.miejsce(o.k)) return HUD.toast('Plecak pełny. Wyrzuć coś albo kup większy'); const h = G.save.rka; p.call(this, o); G.save.rka = h; /* podniesione trafia do plecaka, a ręka zostaje, jaka była */ if (!EQ.szyb.includes(o.k)) { const i = EQ.szyb.indexOf(null); if (i >= 0) EQ.szyb[i] = o.k; } G.persist(); HUD.toast(`Podniesione: ${RZ[o.k].n}`); EQ.pasek(); }; }
// rzeczy na ziemi: częściej, więcej naraz i z jasnym kółkiem, żeby było je widać
{ const P = REKA.poloz, Z = REKA.zabierz; let gm, mm; REKA.poloz = function (...a) { const q = P.apply(this, a); gm ||= new T.RingGeometry(.28, .36, 20).rotateX(-Math.PI / 2); mm ||= new T.MeshBasicMaterial({ color: '#ffd75a', transparent: true, opacity: .75, depthWrite: false }); q.ring = new T.Mesh(gm, mm); q.ring.position.set(q.x, groundY(q.x, q.z) + .04, q.z); scene.add(q.ring); return q; }; REKA.zabierz = function (o) { if (o.ring) scene.remove(o.ring); Z.call(this, o); };
  const s = REKA.step; let t = 2; REKA.step = function (dt) { s.call(this, dt); const p = G.player; if (!p?.mesh || (t -= dt) > 0) return; t = 5; if (G.room || p.car || MIS.cur || this.Z.filter(o => !o.moje).length > 7) return; const L = Object.keys(RZ).filter(q => RZ[q].zn), sum = L.reduce((u, q) => u + RZ[q].zn, 0); for (let i = 0; i < 10; i++) { const a = p.h + rnd(-1.6, 1.6), d = rnd(8, 24), x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d; if (insideSolid(x, z, .7) || groundY(x, z) < -.3) continue; let v = Math.random() * sum; this.poloz(L.find(q => (v -= RZ[q].zn) <= 0) || 'woda', x, z); return; } }; }
{ const b = begin; begin = function () { b(); EQ.init(); }; }
// trudna zagadka: po pół minuty można ją pominąć i grać dalej
function POMIN(box, f, po = 30000) { setTimeout(() => { if (!box.isConnected) return; const b = el('button', 'pomin', 'Pomiń zagadkę'); b.type = 'button'; b.onclick = () => { b.remove(); SND.ui(); f(); }; box.append(b); }, po); }
