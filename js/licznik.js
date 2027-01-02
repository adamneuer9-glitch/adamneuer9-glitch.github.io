/* Licznik płynności: klatki na sekundę, najdłuższa klatka i długie klatki w rogu ekranu. Włącza się w Menu, Ustawienia, Pokaż licznik. */
'use strict';
const LICZ = {
  e: null, eb: null, es: null, last: 0, t0: 0, n: 0, mx: 0, dl: 0, fps: 0, naj: 0, dlugie: 0, txt: '',
  // B: zamknięte połówki sekundy z ostatniej minuty, każda to [koniec, klatki, czas, najdłuższa klatka, klatki dłuższe niż 25 ms]
  B: [],
  set() { const on = !!SET.licz; if (on && !this.e) { this.e = el('div'); this.e.id = 'licz'; this.e.setAttribute('aria-hidden', 'true'); this.e.append(this.eb = el('b'), this.es = el('span')); $('hud').append(this.e); } if (this.e) this.e.hidden = !on; this.zeruj(); },
  zeruj() { this.t0 = this.n = this.mx = this.dl = this.fps = this.naj = this.dlugie = 0; this.B = []; this.txt = ''; if (this.e) { this.eb.textContent = 'mierzę płynność'; this.es.textContent = ''; } },
  // wołane przy każdej narysowanej klatce. Otwarte menu (dt równe 0) i przerwa dłuższa niż sekunda to nie są długie klatki
  klatka(dt) {
    if (!SET.licz || !G.on) return; const t = performance.now(), d = t - this.last; this.last = t; if (!dt || d > 1000) { this.t0 = 0; return; } if (!this.t0) { this.t0 = t; this.n = this.mx = this.dl = 0; return; }
    this.n++; if (d > this.mx) this.mx = d; if (d > 25) this.dl++; if (t - this.t0 < 500) return;
    const B = this.B; B.push([t, this.n, t - this.t0, this.mx, this.dl]); this.t0 = t; this.n = this.mx = this.dl = 0; while (B[0][0] < t - 60000) B.shift(); this.pokaz(t);
  },
  // klatki z ostatniej sekundy, najdłuższa z 5 sekund, długie z ostatniej minuty
  pokaz(t) {
    const B = this.B, c = ren.domElement; let n = 0, T = 0, m = 0, d = 0;
    for (let i = B.length - 1; i >= 0; i--) { const b = B[i], w = t - b[0]; if (w < 750 || !T) { n += b[1]; T += b[2]; } if (w < 4750) m = Math.max(m, b[3]); d += b[4]; }
    this.fps = n / T * 1000; this.naj = m; this.dlugie = d;
    const f = Math.round(this.fps), kl = f === 1 ? 'klatka' : f % 10 > 1 && f % 10 < 5 && (f % 100 < 12 || f % 100 > 14) ? 'klatki' : 'klatek';
    const x = `${f} ${kl}/s|najdłuższa ${Math.round(this.naj)} ms · długich ${this.dlugie}/min\n${OBR.n[SET.q]}${touch && SET.q > 0 ? ', stopień ' + (SET.lv | 0) : ''} · ${c.width}×${c.height}`;
    if (x !== this.txt) { this.txt = x; const i = x.indexOf('|'); this.eb.textContent = x.slice(0, i); this.es.textContent = x.slice(i + 1); }
  }
};
{ const d0 = draw; draw = function (dt) { LICZ.klatka(dt); d0(dt); }; LICZ.set(); }
