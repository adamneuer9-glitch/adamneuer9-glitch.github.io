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
    // raz dla każdego: że widok można zmienić, także w aucie
    if (!SET.kamN) { const t = setInterval(() => { if (!G.on || G.cine || G.freeze || !$('panel').hidden || !$('say').hidden || document.body.classList.contains('chatting')) { this.pt = 0; return; } if ((this.pt = (this.pt || 0) + 1) < 5) return; clearInterval(t); SET.kamN = 1; G.persist(); this.nowosc(); }, 1000); }
  },
  nowosc() {
    const k = el('div'), b = $('bwid'), zn = () => { k.remove(); b.classList.remove('pulse'); }; k.id = 'kamn';
    k.append(el('b', '', '📷 Nowość: zmień widok'), el('p', '', 'Świecący przycisk z aparatem: z bliska, z daleka, z góry albo z oczu. W aucie zobaczysz z kabiny, jak kierujesz. Dwoma palcami przybliżasz.'));
    const r = el('div'), a = el('button', 'act', 'Pokaż'), o = el('button', '', 'OK'); a.type = o.type = 'button'; a.onclick = () => this.next(); o.onclick = zn; r.append(a, o); k.append(r); $('hud').append(k); b.classList.add('pulse'); setTimeout(zn, 25000);
  }
};
// co zatrzymuje obraz: każda przerwa ponad 55 ms i to, ile z niej zajęła sama gra
const LICZ = {
  e: null, H: [], last: 0, w: {}, n: 0, gra: 0, poza: 0, ost: '', k: 0, t0: 0,
  init() {
    const mierz = (nazwa, f) => function (...a) { if (!SET.licz) return f.apply(this, a); const s = performance.now(); try { return f.apply(this, a); } finally { LICZ.w[nazwa] = (LICZ.w[nazwa] || 0) + performance.now() - s; } };
    /* chwilowo włączony u wszystkich, żeby zebrać pomiary z telefonów; wyłącza się w ustawieniach */ if (!SET.a7) { SET.a7 = 1; SET.licz = true; }
    { const d = draw; draw = function (...a) { LICZ.k++; return d.apply(this, a); }; }
    world = mierz('ruch', world); draw = mierz('rysowanie', draw); ui = mierz('napisy i mapa', ui); G.persist = mierz('zapis', G.persist); NET.update = mierz('koledzy', NET.update);
    const p = this.e = el('div'); p.id = 'licz'; p.hidden = true; $('hud').append(p);
    const f = t => { requestAnimationFrame(f); const now = performance.now(), g = now - this.last; this.last = now; if (!SET.licz || !G.on || document.hidden) { p.hidden = true; this.w = {}; this.t0 = now; this.k = 0; return; } p.hidden = false;
      if (g > 55 && g < 5000) { const W = Object.entries(this.w).sort((a, b) => b[1] - a[1]), s = W.reduce((m, q) => q[0] === 'koledzy' || q[0] === 'zapis' ? m : m + q[1], 0); this.n++; if (s > g * .45) this.gra++; else this.poza++; this.ost = `ostatnie ${Math.round(g)} ms: ${s > g * .45 ? W[0][0] + ' ' + Math.round(W[0][1]) + ' ms' : 'poza grą (telefon lub przeglądarka)'}`; }
      this.w = {}; if (now - this.t0 > 1000) { const v = Math.round(this.k * 1000 / (now - this.t0)); this.H.push(v); if (this.H.length > 30) this.H.shift(); p.textContent = `${v} FPS · najmniej ${Math.min(...this.H)} · zacięcia ${this.n} (gra ${this.gra}, telefon ${this.poza}) · ${$('cv').width}×${$('cv').height}`; this.t0 = now; this.k = 0; } };
    requestAnimationFrame(f);
  }
};
