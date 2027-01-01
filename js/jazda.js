'use strict';
/* Jazda na telefonie: kierownica, pedały i skrzynia biegów. */
const GB = {
  U: [.15, .3, .48, .68, .9, 1.5], g: 1, r: false, man: false, id: null, at: null, wait: 0,
  X: { R: [0, 0], 1: [1, 0], 2: [1, 1], 3: [2, 0], 4: [2, 1], 5: [3, 0], 6: [3, 1] }, say(t) { HUD.toast(t); },
  reset() { this.r = false; this.g = 1; },
  pick(k) { const c = G.player.car; if (!c) return; const v = c.speed; if (k === 'R') { if (v > 3) return this.say('Najpierw zahamuj, potem wrzuć R'); this.r = true; } else { if (this.r && v < -3) return this.say('Najpierw zahamuj'); const was = this.r; this.r = false; if (this.man) this.g = +k; else if (!was) { this.man = true; this.g = +k; this.say('Zmieniasz biegi ręcznie. A przywraca automat'); } } SND.sw?.(1); navigator.vibrate?.(8); AUTO.on && AUTO.stop(); },
  // pedały na bieg: zwraca gaz -1..1 albo null, gdy steruje klawiatura
  pedal(c, ky) {
    if (!touch || ky) { this.r = c.speed < -.5; return null; } const v = c.speed; if (IN.brk) return Math.abs(v) < .5 ? { t: 0, hb: 1 } : { t: -clamp(v / 2, -1, 1) }; if (!IN.gas) return { t: 0 };
    if (this.r) return { t: v > .6 ? -1 : -.8 }; if (v < -.6) return { t: 1 }; if (!this.man) return { t: 1 }; const q = v / c.c.max, i = this.g - 1; return { t: q > this.U[i] ? -.12 : q < (this.U[i - 2] || 0) ? .4 : 1 };
  },
  ui(dt) {
    const c = G.player.car; if (!c || !touch) return; if (AUTO.on || MIS.auto) this.r = c.speed < -.6; const v = Math.abs(c.speed), q = SND.gear(v, c.c.max), k = this.r ? 'R' : String(this.man ? this.g : Math.min(6, q.g)); if (!this.man) this.g = Math.min(6, q.g);
    if (k !== this.k) { this.k = k; for (const b of $('gate').children) b.classList.toggle('on', b.dataset.g === k); } if (this.id === null) this.move(...this.X[k], true); $('bam').classList.toggle('on', !this.man); $('skrz').classList.toggle('auto', !this.man); const up = this.man && !this.r && c.speed / c.c.max > this.U[this.g - 1] * .93 && this.g < 6; $('skrz').classList.toggle('wyzej', up);
    // stoi przed przeszkodą: podpowiedz wsteczny
    this.wait = IN.gas && !this.r && v < .5 ? this.wait + dt : 0; $('skrz').classList.toggle('cofnij', this.wait > 1.3); if (this.wait > 1.3 && !this.told) { this.told = true; this.say('Zablokowane? Wrzuć R i dodaj gazu'); } if (!this.wait) this.told = false;
    STER.v = STER.id !== null ? STER.a : lerp(STER.v, AUTO.on ? c.in.s * 1.3 : 0, 1 - Math.exp(-11 * dt)); $('kolo').style.transform = `rotate(${(STER.v * 57.3).toFixed(1)}deg)`;
  },
  move(x, y, sm) { const n = $('galka'); n.style.transition = sm ? '' : 'none'; n.style.transform = `translate(${x * 26}px,${y * 44}px)`; },
  init() {
    const gate = $('gate'); for (const k in this.X) { const b = el('i', '', k); b.dataset.g = k; b.style.left = 17 + this.X[k][0] * 26 + 'px'; b.style.top = (this.X[k][1] ? 80 : 4) + 'px'; gate.append(b); }
    const s = $('skrz'), near = e => { const r = gate.getBoundingClientRect(), x = clamp((e.clientX - r.left - 17) / 26, 0, 3), y = clamp((e.clientY - r.top - 26) / 44, 0, 1); let b = 'R', d = 9; for (const k in this.X) { const q = Math.hypot(this.X[k][0] - x, (this.X[k][1] - y) * 1.3); if (q < d) { d = q; b = k; } } return [b, x, y]; };
    s.addEventListener('pointerdown', e => { if (e.target.closest('#bam')) return; e.preventDefault(); s.setPointerCapture(e.pointerId); this.id = e.pointerId; s.classList.add('dn'); }); s.addEventListener('pointermove', e => { if (this.id !== e.pointerId) return; const [, x, y] = near(e), o = Math.abs(y - .5) < .3; this.move(o ? x : Math.round(x), y); });
    s.addEventListener('pointerup', e => { if (this.id !== e.pointerId) return; this.id = null; s.classList.remove('dn'); this.pick(near(e)[0]); }); s.addEventListener('pointercancel', () => { this.id = null; s.classList.remove('dn'); }); $('bam').onclick = () => { this.man = !this.man; this.r = false; SND.ui(); this.say(this.man ? 'Zmieniasz biegi ręcznie' : 'Automat sam zmienia biegi'); };
    const g0 = SND.gear; SND.gear = function (v, m) { if (!GB.man || !G.player?.car || GB.r) return g0.call(this, v, m); const i = GB.g, r = v / m, U = GB.U; return { g: i, rpm: 900 + 4300 * Math.min(1.1, i === 1 ? r / U[0] : .38 + .62 * (r - U[i - 2]) / (U[i - 1] - U[i - 2]) < .16 ? .16 : .38 + .62 * (r - U[i - 2]) / (U[i - 1] - U[i - 2])) }; };
    const e0 = G.enter; G.enter = function (...a) { GB.reset(); STER.v = 0; return e0.apply(this, a); }; STER.init(); if (!touch) { $('cock').prepend($('kl'), $('kh'), $('kr')); }
  }
};
const STER = {
  id: null, a: 0, v: 0, p: 0,
  init() {
    const w = $('whl'), ang = e => { const r = w.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; return { n: Math.atan2(y, x), d: Math.hypot(x, y) / r.width, x: e.clientX }; };
    w.addEventListener('pointerdown', e => { e.preventDefault(); w.setPointerCapture(e.pointerId); const o = ang(e); this.id = e.pointerId; this.p = o.n; this.x = o.x; this.a = this.v; w.classList.add('dn'); });
    w.addEventListener('pointermove', e => { if (this.id !== e.pointerId) return; const o = ang(e), arc = angDiff(o.n, this.p), lin = (o.x - this.x) / w.offsetWidth * 2.6; this.p = o.n; this.x = o.x; this.a = clamp(this.a + (o.d > .2 && Math.abs(arc) < 1 ? arc : lin), -1.75, 1.75); IN.mx = clamp(this.a / 1.45, -1, 1); });
    const up = e => { if (this.id !== e.pointerId) return; this.id = null; this.v = this.a; IN.mx = 0; w.classList.remove('dn'); }; w.addEventListener('pointerup', up); w.addEventListener('pointercancel', up); w.addEventListener('lostpointercapture', up);
  }
};
