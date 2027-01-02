/* Widok kamery i przybliżanie (pieszo i w aucie) oraz licznik płynności. */
'use strict';
const WID = {
  N: ['normalny', 'blisko', 'daleko', 'z góry', 'z oczu'], K: [1, .68, 1.6, 2.1, 0],
  get m() { return SET.cam | 0; },
  // mnożnik odległości: wybrany widok razy szczypnięcie palcami
  k(c) { const m = this.m; return (m === 4 ? 1 : this.K[m] || 1) * (SET.zoom || 1); },
  oczy(c) { return !c && this.m === 4 && !G.room && !G.cine && !GAME.cur; },
  next() { const c = G.player.car || G.player.ride; if (c && G.player.car) { /* w aucie: za autem, kabina, maska, potem dalej i z góry */ if (SET.view) { CAB.view(); if (!SET.view) SET.cam = 0; } else if (!SET.cam) SET.cam = 2; else if (SET.cam === 2) SET.cam = 3; else { SET.cam = 0; CAB.view(); } } else SET.cam = (this.m + 1) % this.N.length; SET.zoom = 1; G.cdd = undefined; G.pitch = .2; if (!SET.view) HUD.toast('Widok: ' + this.N[this.m]); SND.sw(); G.persist(); },
  P: new Map(), d0: 0,
  init() {
    const b = el('button'); b.id = 'bwid'; b.type = 'button'; b.setAttribute('aria-label', 'Zmień widok kamery'); b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.500"/></svg>'; $('hud').append(b); b.addEventListener('pointerdown', e => { e.preventDefault(); this.next(); });
    const cv = $('cv'), P = this.P, ile = () => { const [a, c] = [...P.values()]; return Math.hypot(a.x - c.x, a.y - c.y); };
    cv.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || !G.on) return; P.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now() }); if (P.size === 2) { const [a, c] = [...P.values()]; /* dwa palce naraz to przybliżanie, a nie chodzenie i obracanie */ if (joy && Math.abs(a.t - c.t) > 350) { P.delete(e.pointerId); return; } joy = null; look = null; IN.mx = IN.my = IN.run = 0; $('joy').hidden = true; this.d0 = ile(); this.z0 = SET.zoom || 1; } });
    addEventListener('pointermove', e => { const q = P.get(e.pointerId); if (!q) return; q.x = e.clientX; q.y = e.clientY; if (P.size === 2 && this.d0 > 20) { look = null; joy = null; SET.zoom = clamp(this.z0 * this.d0 / Math.max(20, ile()), .55, 2.2); } });
    const up = e => { if (P.delete(e.pointerId) && P.size < 2 && this.d0) { this.d0 = 0; G.persist(); } }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
    addEventListener('wheel', e => { if (!G.on || panelOpen || e.target !== cv) return; SET.zoom = clamp((SET.zoom || 1) * (e.deltaY > 0 ? 1.1 : .9), .55, 2.2); }, { passive: true });
    LICZ.init();
  }
};
// Co zatrzymuje obraz: każda przerwa ponad 55 ms, przypisana pomiarem do jednego z czterech źródeł.
//  kod: czas w samej klatce gry (ruch, rysowanie, napisy i mapa, szukanie tras)
//  doczytywanie: w tej klatce gra kazała karcie przygotować coś nowego (obraz, siatkę albo program do rysowania). Liczby bierze z silnika
//  tło: wątek gry był zajęty poza klatką: zegary gry, sprzątanie pamięci albo przeglądarka kończąca obraz. Widzi to zegarek, który tyka co 10 ms i spóźnia się o tyle, ile wątek był zajęty
//  karta: wątek gry był wolny, a obraz i tak nie doszedł, czyli karta graficzna albo sam telefon
// Dawniej wszystko poza trzema funkcjami gry trafiało do „telefon”, także doczytywanie i praca gry w tle
const LICZ = {
  e: null, H: [], last: 0, w: {}, n: 0, gra: 0, docz: 0, tlo: 0, poza: 0, ost: '', k: 0, t0: 0, kl: 0, blok: 0, hb: 0, zeg: 0, czas: 0, z0: 0, d1: 0,
  tyk() { const t = performance.now(), d = t - LICZ.hb - 10; LICZ.hb = t; if (d > 4) LICZ.blok += d; },
  init() {
    const mierz = (nazwa, f) => function (...a) { if (!SET.licz) return f.apply(this, a); const s = performance.now(); try { return f.apply(this, a); } finally { LICZ.w[nazwa] = (LICZ.w[nazwa] || 0) + performance.now() - s; } };
    /* chwilowo włączony u wszystkich, żeby zebrać pomiary z telefonów; wyłącza się w ustawieniach */ if (!SET.a7) { SET.a7 = 1; SET.licz = true; }
    { const d = draw; draw = function (...a) { LICZ.k++; return d.apply(this, a); }; }
    world = mierz('ruch', world); draw = mierz('rysowanie', draw); ui = mierz('napisy i mapa', ui); G.persist = mierz('zapis', G.persist); NET.update = mierz('koledzy', NET.update);
    { const f0 = frame; frame = function (t) { if (!SET.licz) return f0(t); const s = performance.now(); try { return f0(t); } finally { LICZ.kl += performance.now() - s; } }; } // cała klatka gry
    const p = this.e = el('div'); p.id = 'licz'; p.hidden = true; $('hud').append(p); document.addEventListener('visibilitychange', () => { this.last = 0; });
    const f = t => { requestAnimationFrame(f); const now = performance.now(), g = this.last ? now - this.last : 0; this.last = now;
      if (!SET.licz || !G.on || document.hidden) { p.hidden = true; this.w = {}; this.t0 = now; this.k = this.kl = this.blok = 0; if (this.zeg) { clearInterval(this.zeg); this.zeg = 0; } return; } p.hidden = false;
      if (!this.zeg) { this.hb = now; this.blok = 0; this.zeg = setInterval(this.tyk, 10); } else this.tyk(); /* po długim postoju przeglądarka woła klatkę przed spóźnionym zegarkiem, więc spóźnienie doliczam tutaj */ if (g < 5000) this.czas += g;
      const I = ren.info, zas = I.programs.length + I.memory.textures + I.memory.geometries, dz = zas - this.z0, nowe = Math.max(dz, this.d1); this.z0 = zas; this.d1 = dz; // nowe rzeczy dla karty w tej i poprzedniej klatce
      if (g > 55 && g < 5000) {
        const W = Object.entries(this.w).filter(q => q[0] !== 'koledzy' && q[0] !== 'zapis').sort((a, b) => b[1] - a[1]), s = Math.max(this.kl, W.reduce((m, q) => m + q[1], 0)), tlo = Math.max(0, Math.min(this.blok, g) - s); this.n++;
        if (s > g * .45 && nowe > 0 && (this.w.rysowanie || 0) > s * .5) { this.docz++; this.ost = `${Math.round(g)} ms: doczytywanie przy rysowaniu, nowych rzeczy dla karty ${nowe}`; } // klatka stała na rysowaniu, a karta dostała w niej coś nowego: to wczytywanie, nie kod gry
        else if (s > g * .45) { this.gra++; this.ost = `${Math.round(g)} ms: kod, ${W[0] ? W[0][0] + ' ' + Math.round(W[0][1]) + ' ms' : 'klatka ' + Math.round(s) + ' ms'}`; }
        else if (nowe > 0) { this.docz++; this.ost = `${Math.round(g)} ms: doczytywanie, nowych rzeczy dla karty ${nowe}`; }
        else if (s + tlo > g * .45) { this.tlo++; this.ost = `${Math.round(g)} ms: tło ${Math.round(tlo)} ms`; }
        else { this.poza++; this.ost = `${Math.round(g)} ms: karta graficzna albo telefon`; }
      }
      this.w = {}; this.kl = this.blok = 0;
      if (now - this.t0 > 1000) { const v = Math.round(this.k * 1000 / (now - this.t0)), m = this.czas / 60000; this.H.push(v); if (this.H.length > 30) this.H.shift(); p.textContent = `${v} FPS · najmniej ${Math.min(...this.H)} · zacięcia ${this.n}${m > .5 ? ' (' + (this.n / m).toFixed(1).replace('.', ',') + '/min)' : ''}: kod ${this.gra}, doczytywanie ${this.docz}, tło ${this.tlo}, karta ${this.poza} · ${$('cv').width}×${$('cv').height}`; this.t0 = now; this.k = 0; } };
    requestAnimationFrame(f);
  }
};
