/* Dźwięk w całości syntetyzowany: miękkie barwy, pogłos, silnik z pętli harmonicznych */
'use strict';
const SND = {
  on: true, st: -1, vol: 0, in: 0, start() {
    if (this.a) { this.a.resume(); return; } const A = this.a = new (window.AudioContext || window.webkitAudioContext)(), S = A.sampleRate, D = A.destination;
    const gain = (v, to) => { const g = A.createGain(); g.gain.value = v; if (to) g.connect(to); return g; }, filt = (t, f, q, to) => { const l = A.createBiquadFilter(); l.type = t; l.frequency.value = f; l.Q.value = q; if (to) l.connect(to); return l; }; this.gain = gain; this.filt = filt;
    const c = A.createDynamicsCompressor(); c.threshold.value = -20; c.ratio.value = 3.5; c.attack.value = .006; c.release.value = .22; c.connect(D); this.m = gain(this.on ? 1.15 : 0); const sh = filt('highshelf', 5200, .7, c); sh.gain.value = -2; this.m.connect(sh);
    const N = this.nb = A.createBuffer(1, S * 2, S), d = N.getChannelData(0); let b0 = 0, b1 = 0, b2 = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b0 = .997 * b0 + .03 * w; b1 = .963 * b1 + .075 * w; b2 = .57 * b2 + .28 * w; d[i] = (b0 + b1 + b2 + w * .12) * .9; } for (let i = 0; i < 2000; i++) { const q = i / 2000; d[i] = d[i] * q + d[d.length - 2000 + i] * (1 - q); }
    const ir = A.createBuffer(2, S * 1.9, S); for (let k = 0; k < 2; k++) { const q = ir.getChannelData(k); let l = 0; for (let i = 0; i < q.length; i++) { const t = i / q.length; l += (Math.random() * 2 - 1 - l) * (.55 - t * .42); q[i] = l * (1 - t) ** 3.2; } } this.rv = A.createConvolver(); this.rv.buffer = ir; this.rv.connect(gain(.5, this.m));
    // silnik: dwa okresy pracy (luz i obciążenie), odtwarzane szybciej wraz z obrotami
    const eng = (h, rough) => { const b = A.createBuffer(1, S, S), q = b.getChannelData(0); for (const [n, a] of h) { const p = Math.random() * 6.28; for (let i = 0; i < S; i++) q[i] += a * Math.sin(6.28318 * n * 20 * i / S + p); } for (let k = 0; k < 46; k++) { const f = 120 + (Math.random() * 700 | 0), p = Math.random() * 6.28, a = rough * (1 - (f - 120) / 900); for (let i = 0; i < S; i++) q[i] += a * Math.sin(6.28318 * f * i / S + p) * (.6 + .4 * Math.sin(6.28318 * 40 * i / S)); } let m = 0; for (let i = 0; i < S; i++) m = Math.max(m, Math.abs(q[i])); for (let i = 0; i < S; i++) q[i] /= m; const s = A.createBufferSource(); s.buffer = b; s.loop = true; s.start(); return s; };
    this.eg = gain(0, this.m); this.ef = filt('lowpass', 500, .4, this.eg); this.e1 = eng([[1, .22], [2, 1], [3, .16], [4, .5], [6, .22], [8, .1]], .012); this.e2 = eng([[1, .3], [2, 1], [3, .34], [4, .72], [5, .24], [6, .46], [8, .3], [10, .16], [12, .08]], .03); this.g1 = gain(1, this.ef); this.g2 = gain(0, this.ef); this.e1.connect(this.g1); this.e2.connect(this.g2);
    const loop = (t, f, q) => { const s = A.createBufferSource(); s.buffer = N; s.loop = true; s.playbackRate.value = .9 + Math.random() * .2; const g = gain(0, this.m), l = filt(t, f, q, g); s.connect(l); s.start(0, Math.random()); g.l = l; return g; };
    this.sk = loop('bandpass', 820, 1.1); this.sea = loop('lowpass', 420, .3); this.wind = loop('lowpass', 300, .3); this.rain = loop('bandpass', 2400, .35); this.roof = loop('bandpass', 520, .6); this.city = loop('lowpass', 170, .3); this.crowd = loop('bandpass', 430, .9);
    this.sg = gain(0, this.m); this.sf = filt('lowpass', 1100, .5, this.sg); this.so = A.createOscillator(); this.so.type = 'triangle'; this.so.connect(this.sf); this.so.start();
    this.rg = gain(0); this.rl = filt('lowpass', 15000, .3, this.m); this.rg.connect(this.rl); this.rs = gain(.05, this.rv); this.rl.connect(this.rs);
    this.load(); this.chirp = 3; if (this.st >= 0) this.radio(this.st, this.vol);
  },
  // nagrane dźwięki; dopóki się nie wczytają, gra korzysta z syntezowanych
  smp: {}, load() {
    const go = () => { for (const k in window.SFX || {}) { const b = atob(SFX[k]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); this.a.decodeAudioData(u.buffer, B => { this.smp[k] = B; this.ready(k, B); }, () => { }); } }; if (this.smp.krok) return ['silnik', 'wiatr'].forEach(k => this.ready(k, this.smp[k])); if (window.SFX) return go(); const e = document.createElement('script'); e.src = 'js/dzwieki.js'; e.onload = go; document.head.append(e);
  },
  ready(k, B) { const A = this.a, lp = (L, to) => { const s = A.createBufferSource(); s.buffer = B; s.loop = true; s.loopStart = .06; s.loopEnd = .06 + L; s.connect(to); s.start(0, .06); return s; }; if (k === 'wiatr') { this.wi = this.gain(0, this.m); lp(12, this.wi); } if (k === 'silnik') { this.e1.stop(); this.e2.stop(); this.e1 = lp(4, this.g1); this.e2 = lp(4, this.g2); this.real = true; } },
  play1(k, v = 1, r = 1, off = 0, dur) { const B = this.smp[k]; if (!this.a || !B) return false; const s = this.a.createBufferSource(), g = this.gain(v, this.m); s.buffer = B; s.playbackRate.value = r; s.connect(g); s.start(0, off, dur); return true; },
  phone() { this.play1('tel', .8) || this.chord([880, 1175], .12, .4, .1); }, pass() { this.play1('misja', .85) || this.win(); }, fail() { this.play1('porazka', .8) || this.bad(); }, clue() { this.play1('trop', 1) || this.ding(); }, siren() { this.play1('syrena', .75); },
  mute(v) { this.on = !v; if (this.m) this.m.gain.setTargetAtTime(v ? 0 : AU.mic ? .4 : 1.15, /* przy rozmowie głosowej gra jest cichsza, żeby było Cię słychać */ this.a.currentTime, .05); },
  to(p, v, t = .1) { const n = this.a.currentTime; if (p._v !== undefined && Math.abs(p._v - v) <= Math.abs(v) * .004 && p._s === t && n - p._n < .5) return; p._v = v; p._s = t; p._n = n; p.setTargetAtTime(v, n, t); },
  gear(v, max) { const g = [0, .15, .3, .48, .68, .9, 1.5]; const r = v / max; let i = 1; while (r > g[i]) i++; return { g: i, rpm: 900 + 4300 * (i === 1 ? r / g[1] : .38 + .62 * (r - g[i - 1]) / (g[i] - g[i - 1])) }; },
  engine(v, thr, c, o = {}) {
    if (!this.a) return; if (v == null || o.off) { this.to(this.eg.gain, 0, .12); this.to(this.wind.gain, o.off ? clamp(v / 40, 0, 1) ** 1.5 * .2 : 0, .2); return; }
    const q = this.gear(v, c.max), rpm = this.rpm = lerp(this.rpm || 900, Math.max(q.rpm, 850 + thr * 260), .18), size = c.mass > 1.5 ? .74 : c.max > 35 ? 1.12 : .95, r = rpm / 1200 * size, load = .25 + thr * .75, mu = o.cab ? .62 : 1; for (const e of [this.e1, this.e2]) this.to(e.playbackRate, this.real ? clamp(.5 + (r - .7) * .34, .45, 1.9) * (e === this.e2 ? 1.004 : 1) : r, .06);
    this.to(this.g1.gain, 1 - load * .6, .12); this.to(this.g2.gain, load * .8, .12); this.to(this.ef.frequency, (this.real ? 900 + rpm * .5 + thr * 900 : 300 + rpm * .16 + thr * 420) * mu, .1); this.to(this.eg.gain, (this.real ? .2 + thr * .16 + rpm / 30000 : .12 + thr * .07 + rpm / 60000) * (o.cab ? .8 : 1), .12); this.to(this.wind.gain, clamp(v / 40, 0, 1) ** 1.5 * (o.win ? .55 : o.cab ? .2 : .26), .2); this.to(this.wind.l.frequency, 220 + v * (o.win ? 26 : 9), .2);
  },
  loops(sk, sir, sea, o = {}) {
    if (!this.a) return; const t = this.a.currentTime; this.to(this.sk.gain, sk * 2.3, .07); this.to(this.sg.gain, sir * .075, .15); this.so.frequency.setTargetAtTime(620 + 190 * Math.sin(t * 2.6), t, .04); this.to(this.sea.gain, sea * (2.2 + 1.3 * Math.sin(t * .55) + .5 * Math.sin(t * .23)), .4);
    const out = !o.room; if (this.wi) this.to(this.wi.gain, out ? (o.cab ? .12 : .34) : .03, .6); const ft = !!(o.out && o.mus) && this.st < 0 && !this.cl; if (ft !== this.foot) { this.foot = ft; if (this.st < 0 && !this.cl) this.to(this.rg.gain, ft ? .42 : 0, 1.2); this.play(); } this.to(this.city.gain, out ? .18 : 0, .5); this.to(this.rain.gain, out ? (o.rain || 0) * (o.cab ? .1 : .32) : 0, .4); this.to(this.roof.gain, o.cab ? (o.rain || 0) * .5 : 0, .3); this.to(this.crowd.gain, o.room === 'galeria' ? .34 + .1 * Math.sin(t * .9) : o.room === 'bank' ? .1 : o.room === 'klub' ? .16 : 0, .5);
    // ptaki w dzień, świerszcze w nocy
    if (false && (this.chirp -= .016) < 0) { const n = o.night > .5; this.chirp = n ? .9 + Math.random() * 1.2 : 2.5 + Math.random() * 6; if (n) for (let k = 0; k < 3; k++) this.tone(3900, .05, .006, 'sine', 3850, t + k * .075); else { const f = 2100 + Math.random() * 900; for (let k = 0; k < 2 + Math.random() * 3; k++) this.tone(f * (1 + Math.random() * .2), .09, .011, 'sine', f * 1.25, t + k * .13, null, 1); } }
  },
  // pojedyncze dźwięki: miękki początek i filtr na ostrych barwach
  env(g, t, v, d, at = .006) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(Math.max(v * .001, 1e-5), t + Math.max(d, at + .02)); },
  noise(d, f, v, type = 'lowpass', f2, at = 0, out, rv) { if (!this.a) return; const A = this.a, t = at || A.currentTime, s = A.createBufferSource(); s.buffer = this.nb; s.loop = true; const l = this.filt(type, f, .6); l.frequency.setValueAtTime(f, t); if (f2) l.frequency.exponentialRampToValueAtTime(f2, t + d); const g = A.createGain(); this.env(g, t, v * 1.3, d, .003); s.connect(l); l.connect(g); g.connect(out || this.m); if (rv) g.connect(this.rv); s.start(t, Math.random() * 1.5); s.stop(t + d + .05); },
  tone(f, d, v, type = 'sine', f2, at = 0, out, rv) { if (!this.a) return; const A = this.a, t = at || A.currentTime, o = A.createOscillator(), hard = type === 'square' || type === 'sawtooth'; o.type = type === 'square' ? 'triangle' : type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); const g = A.createGain(); this.env(g, t, v * (hard ? .8 : 1), d); if (hard) { const l = this.filt('lowpass', Math.min(2200, f * 4), .4); o.connect(l); l.connect(g); } else o.connect(g); g.connect(out || this.m); if (rv) g.connect(this.rv); o.start(t); o.stop(t + d + .05); },
  chord(l, step, d, v, type = 'sine') { if (!this.a) return; const t = this.a.currentTime; l.forEach((f, i) => { this.tone(f, d, v, type, 0, t + i * step, null, 1); this.tone(f * 2, d * .5, v * .22, 'sine', 0, t + i * step); }); },
  hit(v) { if (this.play1('stluczka', clamp(v, .15, 1) * .9, .9 + Math.random() * .25)) return; this.noise(.28, 700, v * .7, 'lowpass', 120); this.tone(85, .2, v * .45, 'sine', 42); }, shot(v = 1) { this.noise(.16, 1800, .3 * v, 'lowpass', 300); }, boom(v) { this.noise(1.5, 520, v * .9, 'lowpass', 50, 0, null, 1); this.tone(62, .9, v * .6, 'sine', 28); },
  punch() { this.noise(.08, 600, .4); this.tone(120, .09, .28, 'sine', 55); }, door() { if (this.play1('drzwi', .9)) return; this.noise(.05, 900, .18, 'bandpass'); this.tone(88, .16, .32, 'sine', 48); this.noise(.14, 260, .5); },
  step(v = 3) { const w = typeof G !== 'undefined' && G.room; if (!w) { let k; do k = Math.random() * 6 | 0; while (k === this.lk); this.lk = k; if (this.play1('krok', .32 + v * .05, .92 + Math.random() * .16, k * .5, .375)) return; } this.noise(.055, w ? 620 : 330, w ? .1 : .13, 'lowpass', 160); if (w) this.tone(210, .03, .02, 'sine', 120); },
  HORNS: { zwykly: 'Zwykły', dwu: 'Statek', kotek: 'Wlazł kotek' }, horn(k = 'zwykly') { if (!this.a) return; const t = this.a.currentTime, h = (f, d, a) => { this.tone(f, d, .09, 'sawtooth', 0, t + a, null, 1); this.tone(f * 1.26, d, .07, 'sawtooth', 0, t + a); }; if (k === 'dwu') { h(147, 1.1, 0); this.tone(110, 1.2, .16, 'triangle', 0, t, null, 1); } else if (k === 'kotek') [392, 330, 330, 349, 294, 294, 262, 330, 392].forEach((f, i) => h(f, i > 7 ? .5 : .19, i * .17)); else h(349, .42, 0); },
  cash() { this.chord([1047, 1319, 1568], .06, .35, .05); }, ding() { this.chord([784, 1175], .08, .5, .06); }, bad() { this.chord([294, 247, 196], .14, .5, .1, 'triangle'); }, win() { this.chord([523, 659, 784, 1047, 1319], .1, .8, .075); }, ui() { this.tone(1250, .05, .12, 'triangle', 1500); },
  sw(on = 1) { this.noise(.018, 2100, .13, 'bandpass'); this.tone(on ? 340 : 260, .03, .05, 'sine', 180); }, tick(b) { this.noise(.012, b ? 1500 : 1050, .15, 'bandpass'); this.tone(b ? 250 : 190, .022, .05, 'sine', 120); }, starter() { for (let i = 0; i < 4 && this.a; i++) this.noise(.1, 340, .3, 'bandpass', 420, this.a.currentTime + i * .13); }, wipe() { this.noise(.42, 380, .1, 'bandpass', 640); },
  /* ---- radio: nagrane utwory (ElevenLabs), wczytywane dopiero po włączeniu stacji ---- */
  STATIONS: [{ n: 'Radio Fala', b: 84, f: 'fala', T: 68 }, { n: 'Nocny Kurs FM', b: 100, f: 'kurs', L: 28 }, { n: 'Disco Port', b: 118, f: 'port', L: 36 }, { n: 'Kawiarnia', b: 92, f: 'kawa', L: 28 }],
  CLUB: { n: 'Klub Fala', b: 122, f: 'klub', L: 36 }, bufs: {},
  radio(i, vol = .5) { if (i === 'klub') { this.cl = true; i = 4; } else this.cl = false; this.st = i; this.vol = vol; if (!this.a) return; this.to(this.rg.gain, i < 0 ? this.foot ? .42 : 0 : vol * 1.1, .25); this.to(this.rl.frequency, this.cl ? 18000 : 15000, .2); this.play(); },
  // nagrany utwór w pętli; startuje w takcie z zegarem dźwięku, żeby taniec trafiał w rytm
  play() {
    const S = this.now(); if (this.cur?.f === S?.f) return; if (this.cur) { const { s, g } = this.cur; this.to(g.gain, 0, .12); s.stop(this.a.currentTime + .8); this.cur = null; } if (!S) return;
    const B = this.bufs[S.f]; if (!B) { this.fetch(S.f); return; } if (!B.duration) return;
    const A = this.a, s = A.createBufferSource(), g = this.gain(0, this.rg), L = S.T || S.L * 240 / S.b, t = A.currentTime + .06; s.buffer = B; s.loop = true; s.loopStart = .3; s.loopEnd = .3 + L; s.connect(g); s.start(t, .3 + t % L); this.to(g.gain, 1, .15); this.cur = { f: S.f, s, g };
  },
  fetch(f) {
    this.bufs[f] = {}; const el = document.createElement('script'), no = () => { delete this.bufs[f]; }; el.src = 'js/muz_' + f + '.js'; el.onerror = no;
    el.onload = () => { const b = atob(window.MUZ[f]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); delete window.MUZ[f]; el.remove(); this.a.decodeAudioData(u.buffer, B => { const k = Object.keys(this.bufs).filter(q => q !== f && q !== this.now()?.f && q !== this.cur?.f); if (k.length > 1) delete this.bufs[k[0]]; this.bufs[f] = B; if (this.now()?.f === f) this.play(); }, no); }; document.head.append(el);
  },
  NOC: { n: 'Noc', b: 80, f: 'noc', T: 36 }, now() { return this.cl ? this.CLUB : this.STATIONS[this.st] || (this.foot ? this.NOC : undefined); }, get beat() { const S = this.now(); return S && this.a ? (this.a.currentTime * S.b / 60) % 9216 : performance.now() / 500; }
};

/* ---- iPhone: dźwięk mimo trybu cichego, powrót z tła, wykrywanie blokady ---- */
const AU = {
  el: null, t0: -1, bad: 0, live: false, broken: false,
  ios: /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1),
  /* cicha pętla potrzebna tylko starszym iPhone'om. Miała 1 s i każde jej przewinięcie zatrzymywało obraz na ok. 80 ms, dlatego nowsze jej nie używają, a dla starszych trwa 5 minut */
  get petla() { return this.ios && !('audioSession' in navigator); },
  wav() { const n = 2400000, b = new ArrayBuffer(44 + n), v = new DataView(b), s = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0))); s(0, 'RIFF'); v.setUint32(4, 36 + n, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); new Uint8Array(b, 44).fill(128); s(36, 'data'); v.setUint32(40, n, true); return URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); },
  // wołane w trakcie dotknięcia ekranu; cicha pętla przełącza iPhone'a w tryb odtwarzania
  unlock() {
    if (document.hidden) return; try { navigator.audioSession.type = this.mic ? 'play-and-record' : 'playback'; } catch { }
    if (this.petla) { if (!this.el) { const e = this.el = document.createElement('audio'); e.loop = true; e.preload = 'auto'; e.setAttribute('playsinline', ''); e.disableRemotePlayback = true; e.src = this.wav(); document.body.append(e); } if (this.el.paused) this.el.play().catch(e => { this.err = e.name; }); }
    if (this.broken || SND.a?.state === 'closed') { SND.a?.close().catch(() => { }); SND.a = SND.cur = null; SND.foot = undefined; SND.wi = null; SND.real = false; this.broken = false; this.bad = 0; this.t0 = -1; SND.start(); SND.mute(SET.mute); }
    if (SND.a && SND.a.state !== 'running') SND.a.resume().catch(() => { });
  },
  show() { if (!SND.a) return; this.t0 = -1; this.bad = 0; this.unlock(); setTimeout(() => this.unlock(), 350); },
  hide() { this.el?.pause(); SND.a?.suspend().catch(() => { }); },
  check() { const a = SND.a; if (!a || document.hidden) return; this.live = a.state === 'running' && this.t0 >= 0 && a.currentTime > this.t0; this.t0 = a.currentTime; this.bad = this.live ? 0 : this.bad + 1; if (this.bad === 2) a.resume().catch(() => { }); if (this.bad >= 4) this.broken = true; const silent = this.petla && (!this.el || this.el.paused); document.getElementById('sndhint').hidden = SET.mute || (this.bad < 3 && !(this.live && silent)); }
};
for (const t of ['touchend', 'pointerup', 'click', 'keydown']) addEventListener(t, () => { if (SND.a) AU.unlock(); }, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => document.hidden ? AU.hide() : AU.show()); addEventListener('pageshow', () => AU.show()); addEventListener('focus', () => AU.show()); setInterval(() => AU.check(), 1000);
