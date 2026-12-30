/* Ekipa botów, dymki, czat, gesty i rozrywki. Boty są podpisane „bot” i ustępują miejsca prawdziwym graczom. */
'use strict';
const EMO = { taniec: 'Tańcz', fala: 'Fala', brawo: 'Brawo', hej: 'Machaj' };
const emote = (p, k, t = 5) => { p.emo = { k, t }; };

/* ---- dymki nad głową ---- */
const BUB = {
  l: new Map(), show(o, text) {
    this.kill(o); const c = document.createElement('canvas'), g = c.getContext('2d'), F = '600 30px Archivo,sans-serif'; c.width = 512; c.height = 160; g.font = F; const L = ['']; for (const w of text.split(' ')) { const q = (L.at(-1) + ' ' + w).trim(); if (g.measureText(q).width > 440 && L.at(-1)) { if (L.length === 3) { L[2] += '…'; break; } L.push(w); } else L[L.length - 1] = q; }
    const w = Math.min(500, Math.max(...L.map(q => g.measureText(q).width)) + 48), h = L.length * 36 + 24, y = 144 - h; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(256 - w / 2, y, w, h, 22); g.fill(); g.beginPath(); g.moveTo(240, 143); g.lineTo(256, 159); g.lineTo(272, 143); g.fill(); g.fillStyle = '#14181d'; g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((q, i) => g.fillText(q, 256, y + 31 + i * 36, 470));
    const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: x, depthTest: false, transparent: true, fog: false, toneMapped: false })); s.center.set(.5, 0); s.renderOrder = 11; scene.add(s); this.l.set(o, { s, t: 3 + text.length * .05 });
  },
  kill(o) { const b = this.l.get(o); if (b) { scene.remove(b.s); b.s.material.map.dispose(); b.s.material.dispose(); this.l.delete(o); } },
  update(dt) { for (const [o, b] of this.l) { if ((b.t -= dt) < 0 || o.gone) { this.kill(o); continue; } const d = Math.hypot(o.x - G.cam.x, o.z - G.cam.z), k = clamp(d * .165, .62, 8), up = o.sit ? (o === G.player ? .1 : o.bot?.riding ? .1 + k * 1.02 * this.l.has(G.player) : .3) : 0; b.s.position.set(o.x, o.y + (o.sit ? 2.1 : 2.02) + up, o.z); b.s.scale.set(3.2 * k, k, 1); b.s.visible = d < 60 && d > 1.6; } }
};

/* ---- czat ---- */
const CHAT = {
  log: [], add(w, t, bot) { this.log.push([w, t, bot]); if (this.log.length > 40) this.log.shift(); const e = el('p', bot ? 'bot' : w === 'Ty' ? 'me' : ''); e.append(el('b', '', w), el('span', '', t)); $('clog').append(e); while ($('clog').children.length > 40) $('clog').firstChild.remove(); $('clog').scrollTop = 1e6; if ($('chat').hidden) { $('bchat').classList.add('new'); } },
  open() { if (!G.on || panelOpen) return; const c = $('chat'); if (!c.hidden) return this.close(); c.hidden = false; document.body.classList.add('chatting'); $('bchat').classList.remove('new'); clearInput(); if (document.pointerLockElement) document.exitPointerLock(); if (!touch) $('ctext').focus(); $('clog').scrollTop = 1e6; },
  close() { $('chat').hidden = true; document.body.classList.remove('chatting'); $('ctext').blur(); },
  send(t) { t = t.trim().slice(0, 80); if (!t) return; NET.say(t); BOTS.hear(t); },
  init() {
    $('cform').onsubmit = e => { e.preventDefault(); this.send($('ctext').value); $('ctext').value = ''; }; $('cx').onclick = () => this.close(); $('ctext').onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') this.close(); };
    for (const t of ['Chodźcie za mną', 'Wsiadaj!', 'Kto na mecz?', 'Ścigamy się?', 'Opowiedz żart']) { const b = el('button', '', t); b.type = 'button'; b.onclick = () => this.send(t); $('chips').append(b); }
    for (const k in EMO) { const b = el('button', 'em', EMO[k]); b.type = 'button'; b.onclick = () => this.emo(k); $('chips').append(b); }
  },
  emo(k) { const p = G.player; if (!G.on || p.car || p.ride || p.down) return; emote(p, k); NET.emN = (NET.emN || 0) + 1; NET.emK = k; BOTS.see(k); }
};

/* ---- boty ---- */
const CREW = [
  { n: 'Bolo', car: 'suv', c: '#6fd13e', mode: 'follow', o: { av: 'adam', t1: '#5d6b2c', skin: SKIN[1], hair: HAIR[1], top: '#5d6b2c', top2: '#c9bda6', legs: '#26304a', shoe: '#1d1f26', fit: 'puff', hs: 'beanie', acc: 'scarf', sc: '#26304a', glove: '#1b1f27' } },
  { n: 'Kasia', car: 'sport', c: '#ff5c9e', mode: 'follow', o: { av: 'sonia', skin: SKIN[0], hair: HAIR[5], top: '#1d1f26', top2: '#ff5c9e', legs: '#7fa4cf', shoe: '#ffffff', long: 1, fit: 'bomber', hs: 'pony', acc: 'shades' } },
  { n: 'Nela', car: 'kompakt', c: '#ffc21f', mode: 'free', o: { av: 'marta', t1: '#7a6a9c', skin: SKIN[3], hair: HAIR[0], top: '#b79cff', top2: '#fff1dc', legs: '#e6d7bd', shoe: '#ff5c9e', long: 1, fit: 'hood', hs: 'curly', acc: 'phones' } },
  { n: 'Szybki', car: 'sport', c: '#2f6bff', mode: 'free', o: { av: 'oskar', skin: SKIN[4], hair: HAIR[2], top: '#ffffff', top2: '#2f6bff', legs: '#1c1d22', shoe: '#ffffff', fit: 'puff', hs: 'messy', acc: 'scarf', sc: '#2f6bff' } }
];
class BotDrv extends Driver {
  constructor(c, e, b) { super(c, e.a, e.b, e.d, { cruise: 13, wild: true }); this.brakeFor = true; this.bot = b; }
  step(dt) {
    const c = this.car, b = this.bot, g = b.goal; this.goal = g || null; if (!g) { this.cruise = 12; return super.step(dt); }
    const d = dist2(c, g), tv = g === G.player && G.player.car ? Math.abs(G.player.car.speed) : 0, near = tv > 3 ? 13 : (b.lift > G.time ? 17 : g.r || 24) + Math.max(0, Math.abs(g.x) - 245);
    if (d < near && tv < 3) { this.pull = (this.pull || 0) + dt; const s = Math.sin(c.h), k = Math.cos(c.h); if (this.pull < 1.4 && Math.abs(c.speed) > 1.5) this.steerTo(c.x + s * 9 - k * 2.4, c.z + k * 9 + s * 2.4, 5, dt); else { this.steerTo(c.x + s * 9, c.z + k * 9, 0, dt); if (Math.abs(c.speed) < .8) b.arrive(); } return; }
    this.pull = 0; this.cruise = g === G.player ? clamp(tv + (d - 18) * .45, tv > 3 ? 3 : 10, 27) : 17; super.step(dt);
  }
}
class Bot {
  constructor(d) { Object.assign(this, d); const a = Math.random() * 6; this.m = new Person('bot', d.o, G.player.x + Math.sin(a) * 4, G.player.z + 3, a); this.m.god = true; this.m.bot = this; this.key = 'bot:' + d.n; this.label = label(d.n + ' · bot'); scene.add(this.label); this.auto = null; this.inCar = false; this.t = rnd(12, 25); this.vt = rnd(3, 9); this.stk = 0; this.setPed(); }
  setPed() { const m = this.m; m.bl = [clamp(Math.floor((m.x + HALF) / P), 0, NB - 1), clamp(Math.floor((m.z + HALF) / P), 0, NB - 1)]; m.side = Math.random() * 4 | 0; m.dirn = 1; m.sp = 1.7; m.off = 22.6; }
  say(t, wait = 0) { if (MIS.cur === STORY[0]) return; BOTS.q.push({ t: G.time + wait, b: this, s: t }); }
  spawnCar(e) { if (this.auto && !this.auto.gone) this.auto.remove(); const c = this.auto = new Car(this.car, this.c, e.x, e.z, e.h); c.mission = c.god = true; c.bot = this; c.vx = Math.sin(e.h) * 9; c.vz = Math.cos(e.h) * 9; new BotDrv(c, e, this); this.inCar = true; this.m.sit = true; return c; }
  drive(r0 = 45, r1 = 110) { const e = randEdge(r0, r1); if (e) this.spawnCar(e); return !!e; }
  out() { const m = this.m, c = this.riding ? this.riding : this.inCar ? this.auto : null; this.riding = null; if (this.inCar && this.auto) { this.auto.driver = null; } this.inCar = false; m.sit = m.hidden = false; if (c && !c.gone) { const s = Math.sin(c.h), k = Math.cos(c.h); for (const [a, b] of [[-1.7, 0], [1.7, 0], [0, -3.4]]) { const q = { x: c.x + k * a + s * b, z: c.z - s * a + k * b }; if (!insideSolid(q.x, q.z)) { m.x = q.x; m.z = q.z; break; } } m.y = groundY(m.x, m.z); } m.vx = m.vz = 0; this.setPed(); }
  arrive() { if (BOTS.rider === this) { if (this.goal !== G.player) { this.goal = null; this.say(rpick(['Jesteśmy na miejscu!', 'I jak, szybko było?', 'Dowiezione. Bilet zapłacisz później.'])); this.goal = { x: this.auto.x, z: this.auto.z, r: 60 }; } return; } if (this.lift > G.time || G.player.car && this.mode === 'follow') return; this.out(); this.t = rnd(15, 30); }
  go(x, z, run, dt, stop = .5) { const m = this.m, dx = x - m.x, dz = z - m.z, d = Math.hypot(dx, dz); if (d < stop) { m.move(0, 0, 0, dt); return d; } let a = Math.atan2(dx, dz); if (this.dodge > 0) { this.dodge -= dt; a += this.ds; } m.move(Math.sin(a), Math.cos(a), run, dt); if (m.v < run * .3) { if ((this.stk += dt) > .45) { this.stk = 0; this.dodge = .8; this.ds = Math.random() < .5 ? 1.35 : -1.35; } } else this.stk = 0; return d; }
  face(o, dt) { const m = this.m; m.h += angDiff(Math.atan2(o.x - m.x, o.z - m.z), m.h) * (1 - Math.exp(-4 * dt)); }
  step(dt) {
    const m = this.m, pl = G.player, pc = pl.car, d = dist2(m, pl); this.t -= dt; if (this.game) return; if (G.room && !this.room) { m.v = 0; return; } if (this.auto?.gone) { this.auto = null; if (this.inCar) this.out(); }
    if (this.auto && !this.inCar && dist2(this.auto, pl) > 70 && !inView(this.auto)) { this.auto.remove(); this.auto = null; }
    const riv = RACE.on && RACE.riv.find(r => r.n === this.n); if (riv) { if (this.inCar || this.riding) this.out(); m.sit = true; seat(m, riv.c, 0); this.raced = riv.c; return; } if (this.raced) { this.raced = null; m.sit = m.hidden = false; this.setPed(); }
    if (this.riding) { if (pc !== this.riding) return this.out(); seat(m, pc, 1); this.comment(pc, dt); return; }
    if (this.inCar) { seat(m, this.auto, 0); const me = BOTS.rider === this; if (me) { if (G.way) this.goal = Object.assign(G.way, { r: 24 }); } else if (this.mode === 'follow') this.goal = pl; else if (this.t < 0) { this.t = rnd(25, 45); this.goal = this.goal ? null : pl; } if (!me && d > 210) { this.drive(75, 135); } return; }
    if (d > 150 || d > 60 && !inView(m)) { if (this.mode === 'follow' || d > 150 || this.t < 0) { this.goal = pl; if (this.drive(60, 125)) this.t = rnd(30, 50); return; } }
    if (this.lift > G.time && !this.auto) { this.goal = pl; if (this.drive(35, 90)) return; }
    if (this.mode === 'follow') {
      if (pc && !pc.dead) { const sp = Math.abs(pc.speed); if (sp < 2.5 && !BOTS.l.some(b => b.riding) && d < 22) { const s = Math.sin(pc.h), k = Math.cos(pc.h); if (this.go(pc.x - k * 1.9, pc.z + s * 1.9, 5.4, dt, .2) < 1.7 || dist2(m, pc) < 1.8) { this.riding = pc; m.sit = true; SND.door(); this.say(rpick(['Dobra, jedziemy!', 'Zapinam pasy. Na wszelki wypadek.', 'Tylko daj gazu!', 'Wybieram muzykę!']), .5); } return; } if (d > 26 && !inView(m)) { this.goal = pl; this.drive(40, 90); return; } this.go(pc.x, pc.z, 5.2, dt, 9); return; }
      const i = BOTS.l.indexOf(this), a = pl.h + (i % 2 ? -1 : 1) * (1.5 + (i >> 1) * .5), tx = pl.x + Math.sin(a) * 2.8, tz = pl.z + Math.cos(a) * 2.8, e = Math.hypot(tx - m.x, tz - m.z); if (e > 2.6 || this.mv && e > .7) { this.mv = true; this.go(tx, tz, e > 9 ? 7.4 : e > 3.5 ? 4.9 : 1.9, dt, .6); m.emo = null; } else { this.mv = false; m.move(0, 0, 0, dt); this.face(pl, dt); } return;
    }
    if (d < 7 && !m.emo) { m.move(0, 0, 0, dt); this.face(pl, dt); if (!this.met) { this.met = 40; emote(m, 'hej', 2.5); } } else if (m.emo) m.move(0, 0, 0, dt); else pedStep(m, dt); if (this.met > 0) this.met -= dt; else this.met = 0;
  }
  comment(c, dt) { this.vt -= dt; if (this.vt > 0 || MIS.cur && HUD.sayDone) return; const v = Math.abs(c.speed); let s; if (c.hitF > 7) s = ['Ej! Lakier!', 'To był słup czy ty?', 'Mam kawę na kolanach!']; else if (c.y > groundY(c.x, c.z) + 1.1) s = ['LECIMYYY!', 'Mamooo!']; else if (c.slip > 5) s = ['Ale bokiem!', 'Drift jak z filmu!', 'Jeszcze raz!']; else if (LAW.stars > 0) s = ['Gliny! Skręcaj!', 'Ja cię nie znam, jakby co.']; else if (v > 29) s = ['Szybciej się nie da?', 'Czuję wiatr we włosach!']; if (s) { this.say(rpick(s)); this.vt = 28; } }
  sync(dt) { const m = this.m, d = dist2(m, G.cam), k = clamp(d * .042, .22, 4); this.label.visible = !!GAME.cur && d < 110 && d > 3.2 && !this.riding && !(BOTS.rider === this) && !BUB.l.has(m) && !m.gone; this.label.position.set(m.x, m.y + (m.sit ? 2.5 : 2.2), m.z); this.label.scale.set(4 * k, k, 1); }
  remove() { if (this.riding || this.inCar) this.out(); this.auto?.remove(); BUB.kill(this.m); this.m.remove(); scene.remove(this.label); if (BOTS.rider === this) G.unride(); }
}
const BOTS = {
  l: [], q: [], inv: null, talkT: 18, invT: 40,
  get rider() { const r = G.player.ride; return typeof r === 'string' && r.startsWith('bot:') ? this.l.find(b => b.key === r) : null; },
  get(k) { return this.l.find(b => b.n === k); }, wake() { const w = Math.max(0, (SET.bots === false ? 0 : 1) - NET.peers.size); if (GAME.cur || RACE.on) return; if (this.l.length > w) { const b = this.l.at(-1); if (this.rider !== b && ((this.ex = (this.ex || 0) + G.dt) > 9 || !inView(b.m) || dist2(b.m, G.player) > 40)) { this.ex = 0; this.l.pop().remove(); } } else this.ex = 0; if (this.l.length < w) { const d = CREW.find(c => !this.get(c.n)); { const b = new Bot(d); b.room = !!G.room; if (b.room) b.mode = 'follow'; this.l.push(b); } } },
  // do gier dochodzą boty na brakujące miejsca, po grze same znikają
  fill() { while (this.l.length < 4 - NET.peers.size) { const d = CREW.find(c => !this.get(c.n)); if (!d) break; const b = new Bot(d); b.room = !!G.room; this.l.push(b); } },
  step(dt) {
    this.wake(); for (const b of this.l) b.step(dt); for (const m of [...this.q]) if (G.time >= m.t) { this.q.splice(this.q.indexOf(m), 1); if (!m.b.m.gone) { BUB.show(m.b.m, m.s); CHAT.add(m.b.n, m.s, true); SND.tone(620, .07, .05, 'triangle', 760); } }
    if (this.inv && G.time > this.inv.t) this.inv = null;
  },
  invite(b, k) { if (!b) return; this.inv = { k, who: b.n, t: G.time + 25 }; b.say(FUN[k].ask); },
  see(k) { for (const b of this.l) if (!b.m.sit && !b.game && dist2(b.m, G.player) < 16) setTimeout(() => { if (!b.m.gone) emote(b.m, k === 'hej' ? 'hej' : k, 4.5); }, 300 + Math.random() * 900); },
  hear(t) {
    if (!this.l.length) return; this.talkT = Math.max(this.talkT, 30); this.invT = Math.max(this.invT, 45); const s = t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l'), has = (...a) => a.some(q => s.includes(q)), by = this.l.find(b => s.includes(b.n.toLowerCase().slice(0, 4))), nr = [...this.l].sort((a, b) => dist2(a.m, G.player) - dist2(b.m, G.player)), b = by || nr[0], w = () => rnd(.7, 1.4), all = by ? [by] : this.l;
    if (has('zostan', 'nie chodz', 'odejdz', 'spadaj', 'idz sobie')) { all.forEach(q => { q.mode = 'free'; q.setPed(); }); return b.say('Spoko, pokręcę się po mieście.', w()); }
    if (has('wsiadaj', 'jedziemy', 'wskakuj')) { (by ? [by] : nr.slice(0, 2)).forEach(q => { q.mode = 'follow'; }); return b.say(G.player.car ? 'Już lecę, nie odjeżdżaj!' : 'A gdzie auto? Bierz coś i jedziemy.', w()); }
    if (has('podwie', 'podrzuc', 'zawiez')) { const q = by || nr[0]; q.lift = G.time + 70; if (!q.inCar) { if (q.riding) q.out(); q.drive(35, 80); } q.goal = G.player; q.mode = 'follow'; return q.say('Podjeżdżam. Wsiądź i zaznacz cel na mapie.', w()); }
    if (has('chodz', 'za mna', 'do mnie', 'tutaj', 'przyjedz', 'dawajcie', 'idziemy', 'idziecie')) { all.forEach(q => { q.mode = 'follow'; q.goal = G.player; }); b.say(rpick(['Idziemy!', 'Lecę do ciebie.', 'Prowadź, szefie.']), w()); return nr[1] && !by && nr[1].say(rpick(['Ja też!', 'Już biegnę.']), 2); }
    if (has('mecz', 'pilk', 'gol')) return this.invite(b, 'mecz'); if (has('berek', 'berk', 'gon', 'chowan')) return this.invite(b, 'berek'); if (has('disco', 'dysko', 'impre', 'potanc')) return this.invite(b, 'disco'); if (has('drift')) return this.invite(b, 'drift'); if (has('wyscig', 'sciga')) return this.invite(b, 'wyscig');
    if (has('tancz', 'taniec')) { all.forEach(q => q.m.sit || emote(q.m, 'taniec', 7)); return b.say('No to jedziemy z tym!', w()); }
    if (has('zart', 'kawal', 'dowcip')) { const j = rpick(JOKES); b.say(j[0], w()); return b.say(j[1], 4.2); }
    if (has('gdzie')) return b.say(b.inCar ? 'Jadę autem, zaraz będę.' : dist2(b.m, G.player) < 30 ? 'No tu, obok ciebie!' : 'Na mapie mam zieloną kropkę.', w());
    if (has('nudz', 'co robimy', 'co robic', 'w co gramy')) return this.invite(b, rpick(Object.keys(FUN))); if (has('glin', 'polic')) return b.say('Skręcaj w boczną i zgub ich z oczu!', w()); if (has('dziek', 'dzieki', 'dzieku')) return b.say('Luz, od tego jest ekipa.', w()); if (has('bot')) return b.say('Tak, jestem botem. Ale w piłkę i tak cię ogram.', w());
    if (has('hej', 'siema', 'czesc', 'elo', 'witaj', 'halo')) { if (!b.m.sit) emote(b.m, 'hej', 3); return b.say(rpick(['Siema!', 'No hej!', 'Elo, co robimy?']), w()); } if (has('dobra robota', 'brawo', 'super', 'fajn')) { if (!b.m.sit) emote(b.m, 'brawo', 3); return b.say('Wiadomo, najlepsza ekipa!', w()); }
    b.say(rpick(['Nie wszystko łapię. Napisz „mecz”, „wyścig” albo „chodźcie”.', 'Hm? Powiedz „co robimy?”, to coś wymyślę.']), w());
  },
  ride(b) { const p = G.player; b.lift = 0; p.ride = b.key; p.sit = true; SND.door(); SND.radio(G.st ?? 0); b.goal = G.way || { x: b.auto.x, z: b.auto.z, r: 60 }; b.say(G.way ? 'Widzę trasę na mapie. Trzymaj się!' : 'Dokąd? Zaznacz miejsce na mapie.', .6); }
};
const JOKES = [['Dlaczego Pchła stoi pod warsztatem?', 'Bo do warsztatu już nie dojechała.'], ['Co robi mewa z frytką?', 'To, czego ty już nie zrobisz.'], ['Jak poznać, że Bolo prowadzi?', 'Lampy same schodzą z drogi.']];

/* ---- rozrywki ---- */
const FUN = {
  mecz: { n: 'Mecz na plaży', s: 'dwóch na dwóch, 90 sekund', ask: 'Mecz na plaży? Brakuje jednego!', go: () => GAME.start('mecz') },
  berek: { n: 'Berek na rynku', s: 'uciekaj i nie bądź berkiem na końcu', ask: 'Berek na rynku! Kto się boi?', go: () => GAME.start('berek') },
  disco: { n: 'Disco na molo', s: 'trafiaj w rytm strzałkami', ask: 'Na molo grają. Idziemy tańczyć?', go: () => GAME.start('disco') },
  drift: { n: 'Konkurs driftu', s: '45 sekund bokiem, pobij rekordy ekipy', ask: 'Założę się, że nie pobijesz mnie w drifcie.', go: () => GAME.start('drift') },
  wyscig: { n: 'Wyścig uliczny', s: '9 punktów, 4 auta', ask: 'Ścigamy się od promenady?', go: () => { PLACE.leave(true); Object.assign(G.player, { x: POI.wyscig.x, z: POI.wyscig.z }); G.fresh = 3; RACE.start(); } }
};
const busy = () => MIS.cur || RACE.on || TAXI.on || GAME.cur || LAW.stars > 0 || G.caught || G.player.down;
function openFun() { if (!G.on) return; const no = busy(); panel('Rozrywki', [...(GAME.cur ? [{ t: 'Zakończ: ' + FUN[GAME.cur].n, go() { closePanel(); GAME.stop('Koniec zabawy'); } }] : []), ...Object.values(FUN).map(f => ({ t: f.n, s: f.s, p: 'graj', off: !!no, go() { closePanel(); f.go(); } }))], false, el('p', 'note', no && !GAME.cur ? 'Najpierw skończ to, co teraz robisz.' : 'Przenosimy Cię od razu na miejsce. Gdy brakuje graczy, grają boty z ekipy.')); }

const PIT = { x: 287, z: 100, w: 8, l: 14 }, DANCE = { x: 305, z: PIER_Z + 3 };
let ball, ringG, tiles = [];
function buildFun() {
  const g = [], y = (x, z) => groundY(x, z) + .03, ln = (x, z, a, b) => g.push([new T.BoxGeometry(a, .03, b).translate(x, y(x, z), z), '#ffffff']), { x, z, w, l } = PIT;
  for (let q = -w; q < w; q += 2) { ln(x + q + 1, z - l, 2, .12); ln(x + q + 1, z + l, 2, .12); ln(x + q + 1, z, 2, .1); } for (const s of [-1, 1]) for (let q = -l; q < l; q += 2) ln(x + s * w, z + q + 1, .12, 2);
  for (const s of [-1, 1]) { const Z = z + s * l, by = y(x, Z); for (const q of [-1, 1]) g.push([new T.CylinderGeometry(.07, .07, 2.2, 10).translate(x + q * 2.5, by + 1.1, Z), '#ffffff'], [new T.CylinderGeometry(.04, .04, 2.4, 8).rotateX(s * .5).translate(x + q * 2.5, by + 1.1, Z + s * .62), '#ffffff']); g.push([new T.CylinderGeometry(.07, .07, 5.1, 10).rotateZ(Math.PI / 2).translate(x, by + 2.2, Z), '#ffffff']); for (let k = -6; k <= 6; k++) g.push([new T.BoxGeometry(.015, 2.3, .015).rotateX(s * .5).translate(x + k * .4, by + 1.1, Z + s * .62), '#dfe6ea']); for (let k = 1; k < 6; k++) g.push([new T.BoxGeometry(5, .015, .015).translate(x, by + k * .4, Z + s * (1.2 - k * .2)), '#dfe6ea']); for (const q of [-1, 1]) g.push([new T.BoxGeometry(.05, .7, 3).translate(x + q * (w - 1.6), by + .35, Z + s * .5).rotateY(0), s > 0 ? '#ff7a4d' : '#2f6bff']); }
  const D = DANCE, dy = .72, g2 = []; for (const s of [-1, 1]) { g2.push([new T.BoxGeometry(1, 2, .9).translate(D.x + s * 6.4, dy + 1, D.z - 3.6), '#17191f']); for (const [h, r] of [[.6, .36], [1.4, .26]]) g2.push([new T.CylinderGeometry(r, r, .08, 18).rotateX(Math.PI / 2).translate(D.x + s * 6.4, dy + h, D.z - 3.13), '#4a4f59']); g2.push([new T.CylinderGeometry(.06, .06, 4.6, 8).translate(D.x + s * 5.4, dy + 2.3, D.z + 4.2), '#d3d7db']); }
  const m = new T.Mesh(merge(g), new T.MeshStandardMaterial({ vertexColors: true, roughness: .6 })); m.castShadow = m.receiveShadow = true; scene.add(m);
  const C = ['#ff2a9d', '#1fd6ff', '#ffc21f', '#9a55ff']; for (let k = 0; k < 4; k++) { const t = []; for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) if ((i + j * 2) % 4 === k) t.push([new T.BoxGeometry(1.14, .05, 1.14).translate(D.x - 4.8 + i * 1.2, dy + .02, D.z - 3.4 + j * 1.2), '#ffffff']); const q = new T.Mesh(merge(t), new T.MeshBasicMaterial({ color: C[k] })); q.c0 = new T.Color(C[k]); scene.add(q); tiles.push(q); } { const q = new T.Mesh(merge(g2), m.material); q.castShadow = true; scene.add(q); G.discoM = q; }
  const bg = new T.IcosahedronGeometry(.24, 4), n = bg.attributes.position.count, cl = new Float32Array(n * 3), V = new T.IcosahedronGeometry(1, 0).attributes.position, v = new T.Vector3(), u = new T.Vector3(); for (let i = 0; i < n; i++) { v.fromBufferAttribute(bg.attributes.position, i).normalize(); let mx = 0; for (let k = 0; k < V.count; k++) mx = Math.max(mx, v.dot(u.fromBufferAttribute(V, k).normalize())); cl.fill(mx > .93 ? .03 : 1, i * 3, i * 3 + 3); } bg.setAttribute('color', new T.BufferAttribute(cl, 3)); ball = new T.Mesh(bg, new T.MeshStandardMaterial({ vertexColors: true, roughness: .45 })); ball.castShadow = true; ball.position.set(PIT.x, groundY(PIT.x, PIT.z) + .24, PIT.z); scene.add(ball);
  ringG = new T.RingGeometry(.52, .68, 28).rotateX(-Math.PI / 2);
}
const TEAM = ['#ff7a4d', '#2f8bff'];
const GAME = {
  cur: null, ls: [], id: null, host: null, kickN: 0,
  ring(p, c) { p.ringM = new T.Mesh(ringG, new T.MeshBasicMaterial({ color: c, depthWrite: false, transparent: true, opacity: .95, fog: false })); scene.add(p.ringM); },
  part(o, t) { const p = { o, t, cd: 0, it: 0 }; if (o.bot) { const b = o.bot; if (b.inCar || b.riding) b.out(); b.game = this.cur; b.auto?.remove(); b.auto = null; } this.ls.push(p); this.ring(p, TEAM[t] || '#fff'); return p; },
  put(o, x, z, h) { o.x = x; o.z = z; o.y = groundY(x, z); o.vx = o.vz = o.vy = 0; o.h = h; o.emo = null; },
  start(k, o = {}) {
    if (this.cur || busy()) return; if (G.room && !o.at) PLACE.leave(true); this.o = o; const D = this.D = o.at || DANCE; BOTS.inv = null; if (k !== 'drift' && !o.job) BOTS.fill(); G.leaveCar(true); LAW.heat = LAW.stars = 0; G.noLaw = true; this.cur = k; this.ls = []; this.host = null; this.sc = [0, 0]; this.id = Math.random().toString(36).slice(2, 9); this.cd = 3.2; this.pause = 0; HUD.obj(null); G.target = null; G.fresh = 3; const pl = G.player, bs = BOTS.l.map(b => b.m); G.yaw = Math.PI;
    if (k === 'mecz') { this.t = 90; this.part(pl, 0); bs.slice(0, 3).forEach((m, i) => this.part(m, i ? 1 : 0)); this.kickoff(); G.yaw = 0; }
    if (k === 'berek') { this.t = 60; const c = blockC(4, 3); this.c = c; [pl, ...bs.slice(0, 3)].forEach((o, i) => { this.part(o, 2); const a = i * 1.57 + .6; this.put(o, c.x + Math.sin(a) * 8, c.z + Math.cos(a) * 8, a + Math.PI); }); this.it = this.ls[this.ls.length - 1]; this.tagT = 2; G.yaw = .6 + Math.PI; }
    if (k === 'disco') { this.t = 42; this.beat = 0; this.pt = 0; this.combo = 0; this.best = 0; this.hits = 0; this.n = 0; SND.radio('klub', .62); this.b0 = null; this.put(pl, D.x, D.z, o.job ? 0 : Math.PI); this.part(pl, 2); if (!o.job) bs.filter(m => !G.room || m.bot.room).forEach((m, i) => { const p = this.part(m, 2); this.put(m, D.x + [-2.2, 2.2, -4.3, 4.3][i], D.z + [.4, .4, 1, 1][i], Math.PI); }); G.yaw = o.job ? Math.PI : 0; G.pitch = o.job ? .2 : .16; if (!G.room) pMat.envMapIntensity = 3; }
    if (k === 'drift') { this.t = 45; this.pt = 0; this.run = 0; const nd = nodeP(4, 6), s = { x: nd.x + LANE, z: nd.z + 30, h: Math.PI }; for (const c of [...G.cars]) if (!c.net && dist2(c, s) < 14) c.remove(); this.car = new Car('sport', '#9a55ff', s.x, s.z, s.h); this.car.mission = true; G.enter(this.car, true); this.goals = [['Nela', 900], ['Bolo', 1800], ['Kasia', 3000]]; G.yaw = s.h; }
    document.body.dataset.fun = k; HUD.big(o.job ? 'ZA KONSOLĄ' : o.at ? 'NA PARKIECIE' : FUN[k].n.toUpperCase(), { mecz: 'Strzelaj na bramkę przed Tobą', berek: 'Czerwone kółko to berek', disco: 'Naciskaj strzałkę, gdy kółka się zejdą', drift: 'Ręczny, zakręt i gaz' }[k]);
  },
  join(k, r) { if (this.cur || busy()) return; const g = r.gm; G.leaveCar(true); G.noLaw = true; this.cur = 'mecz'; this.host = k; this.id = g.id; this.ls = []; this.sc = [0, 0]; this.t = g.t; this.cd = 0; G.fresh = 3; this.put(G.player, PIT.x + rnd(-3, 3), PIT.z - 6, 0); this.part(G.player, 0); BOTS.l.forEach(b => { if (b.inCar || b.riding) b.out(); b.game = 'mecz'; b.m.hidden = true; }); G.yaw = 0; document.body.dataset.fun = 'mecz'; HUD.big('MECZ NA PLAŻY', `Gra ${r.nick}`); },
  kickoff() { const c = [0, 0]; this.b = { x: PIT.x, z: PIT.z, y: groundY(PIT.x, PIT.z) + .24, vx: 0, vy: 0, vz: 0 }; for (const p of this.ls) { const s = p.t ? 1 : -1, i = c[p.t]++; if (!p.net) this.put(p.o, PIT.x + (i ? 3.4 : -.4) * (p.t ? -1 : 1), PIT.z + s * (i ? 8 : 4.5), p.t ? Math.PI : 0); } this.last = null; },
  kick(p, pow, dx, dz) { const b = this.b; if (Math.hypot(b.x - p.o.x, b.z - p.o.z) > 1.7 || b.y - p.o.y > 1.6) return false; const l = Math.hypot(dx, dz) || 1; b.vx = dx / l * pow; b.vz = dz / l * pow; b.vy = 1.6 + pow * .13; p.cd = .45; this.last = p; p.o.punch = 0; p.o.kick = 1; if (near(p.o, 40)) { SND.tone(170, .1, .4, 'sine', 70); SND.noise(.06, 900, .25); } return true; },
  // przycisk ciosu w meczu to strzał
  fire() { if (this.cur === 'mecz' && !this.cd && !this.pause) { const p = this.ls[0], o = p.o, a = o.v > .8 ? o.h : G.yaw, gz = PIT.z + PIT.l, b = this.host ? null : this.b; let dx = Math.sin(a), dz = Math.cos(a); if (dz > .35 && b) { const ex = (PIT.x + clamp((b.x - PIT.x) * -.2, -1.5, 1.5) - b.x), ez = gz - b.z, l = Math.hypot(ex, ez) || 1; dx = lerp(dx, ex / l, .55); dz = lerp(dz, ez / l, .55); } o.kick = 1; if (this.host) this.kickN++, this.kd = [dx, dz]; else this.kick(p, 15.5, dx, dz); } },
  step(dt) {
    if (!this.cur) return; const pl = G.player; if (pl.down || G.caught) return this.stop('Koniec zabawy'); if (this.host) return this.guest(dt);
    if (this.cd > 0) { const o = Math.ceil(this.cd); this.cd = Math.max(0, this.cd - dt); G.freeze = true; for (const p of this.ls) if (p.o !== pl && !p.net) p.o.move(0, 0, 0, dt); if (Math.ceil(this.cd) !== o && !this.cd) { G.freeze = false; HUD.big('START'); SND.tone(880, .3, .2, 'square'); } return; }
    this.t -= dt; this[this.cur](dt); if (this.cur && this.t <= 0) this.end();
  },
  /* mecz: gospodarz liczy piłkę i boty, goście tylko oglądają stan i strzelają */
  mecz(dt) {
    const b = this.b, { x: X, z: Z, w, l } = PIT, pl = G.player; if (dist2(pl, PIT) > 34) return this.stop('Zszedłeś z boiska');
    for (const [k, r] of NET.peers) { if (r.gj === this.id && !this.ls.some(p => p.key === k)) { const i = this.ls.findIndex(p => p.o.bot && p.t === (this.ls.filter(q => q.net).length & 1 ? 0 : 1)); if (i > 0) { const p = this.ls[i]; p.o.bot.game = null; p.key = k; p.net = r; p.o = r.m; p.kn = r.gk?.n; HUD.toast(`${r.nick} wchodzi na boisko`); } } } for (const p of [...this.ls]) if (p.net && (!NET.peers.has(p.key) || p.net.gj !== this.id)) { scene.remove(p.ringM); this.ls.splice(this.ls.indexOf(p), 1); }
    if (this.pause > 0) { this.pause -= dt; for (const p of this.ls) if (p.o.bot) p.o.move(0, 0, 0, dt); if (this.pause <= 0) this.kickoff(); } else {
      for (const t of [0, 1]) { const T0 = this.ls.filter(p => p.t === t), gs = t ? -1 : 1, G1 = { x: X, z: Z + gs * l }, own = { x: X, z: Z - gs * l }, ch = T0.reduce((a, p) => !a || dist2(p.o, b) < dist2(a.o, b) ? p : a, null); for (const p of T0) { if (!p.o.bot) continue; const B = p.o.bot, d = dist2(p.o, b); if (p === ch || T0.length > 1 && ch.o === pl && d < 3.5) { const gx = G1.x + Math.sin(p.o.id + this.t * .7) * 1.9 - b.x, gz = G1.z - b.z, gl = Math.hypot(gx, gz) || 1, bh = (p.o.z - b.z) * gs > .1; const tx = b.x - gx / gl * .45 + (bh ? (p.o.x > b.x ? 1.2 : -1.2) : 0), tz = b.z - gz / gl * (bh ? 1.5 : .45); B.go(tx, tz, t ? 4.9 : 5.3, dt, .05); if (!bh && d < 1.15 && p.cd <= 0 && (gl < 11 || Math.random() < dt * 1.2)) this.kick(p, clamp(8 + gl * .4, 9, 13.5), gx + rnd(-1.5, 1.5) * gl / 9, gz); } else { const u = .5, sx = clamp((b.x > X ? -1 : 1) * 3.2 + X, X - w + 1, X + w - 1); B.go(lerp(sx, own.x, .4), lerp(b.z, own.z, u), 4.2, dt, .7); } } }
      for (const p of this.ls) { p.cd -= dt; if (p.net) { const k = p.net.gk; if (k && k.n !== p.kn) { p.kn = k.n; this.kick(p, 15.5, k.x, k.z); } } const o = p.o, dx = b.x - o.x, dz = b.z - o.z, d = Math.hypot(dx, dz), v = Math.hypot(o.vx || 0, o.vz || 0) || o.v || 0; if (p.cd <= 0 && d < .62 && b.y - o.y < 1) { const h = o.h, s = v * 1.18 + .8, m = Math.min(1, dt * 22); b.vx = lerp(b.vx, (Math.sin(h) + dx / (d || 1) * .35) * s, m); b.vz = lerp(b.vz, (Math.cos(h) + dz / (d || 1) * .35) * s, m); this.last = p; } }
    }
    b.vy -= 15 * dt; const f = Math.exp(-(b.y < groundY(b.x, b.z) + .3 ? 1.15 : .15) * dt); b.vx *= f; b.vz *= f; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const gy = groundY(b.x, b.z) + .24; if (b.y < gy) { b.y = gy; b.vy = b.vy < -1.5 ? -b.vy * .5 : 0; }
    if (Math.abs(b.x - X) > w - .25) { b.x = X + Math.sign(b.x - X) * (w - .25); b.vx *= -.75; } const ez = b.z - Z; if (Math.abs(ez) > l - .1) { if (!this.pause && Math.abs(b.x - X) < 2.45 && b.y < groundY(b.x, b.z) + 2.2) this.goal(ez > 0 ? 0 : 1); else if (this.pause <= 0) { b.z = Z + Math.sign(ez) * (l - .12); b.vz *= -.75; } } if (this.pause > 0) { if (Math.abs(b.z - Z) > l + .9) { b.z = Z + Math.sign(b.z - Z) * (l + .9); b.vz = 0; } b.vx *= .94; }
    this.ballMesh(dt); if (IN.lookT > 1 && !pl.down) G.yaw += angDiff(Math.atan2(b.x * .6 + X * .4 - pl.x, Math.max(b.z + 6, pl.z + 5) - pl.z), G.yaw) * (1 - Math.exp(-1.8 * dt)); HUD.obj(`Mecz ${this.sc[0]} : ${this.sc[1]}  ·  ${Math.max(0, Math.ceil(this.t))} s`);
  },
  ballMesh(dt) { const b = this.b; ball.position.set(b.x, b.y, b.z); const v = Math.hypot(b.vx, b.vz); if (v > .05) ball.rotateOnWorldAxis(new T.Vector3(b.vz / v, 0, -b.vx / v), v * dt / .24); },
  goal(t) { this.sc[t]++; this.pause = 2.6; const p = this.last; HUD.big('GOOOL!', `${this.sc[0]} : ${this.sc[1]}`); SND.win(); for (const q of this.ls) if (q.t === t) emote(q.o, 'fala', 2.4); const b = this.ls.find(q => q.o.bot && q.t === t) || this.ls.find(q => q.o.bot); b?.o.bot.say(t === 0 ? p?.o === G.player ? rpick(['Ale strzał!', 'Co za bramka!', 'No i pięknie!']) : 'Mamy to!' : rpick(['Za wolno!', 'I kto tu rządzi?', 'Jeden dla nas!'])); },
  guest(dt) {
    const r = NET.peers.get(this.host), g = r?.gm; if (!g || g.id !== this.id) return this.stop('Mecz się skończył'); this.t = g.t; const q = 1 - Math.exp(-12 * dt), b = this.b ||= { x: g.b[0], y: g.b[1], z: g.b[2] }; const ox = b.x, oz = b.z; b.x = lerp(b.x, g.b[0], q); b.y = lerp(b.y, g.b[1], q); b.z = lerp(b.z, g.b[2], q); b.vx = (b.x - ox) / dt; b.vz = (b.z - oz) / dt; this.ballMesh(dt); if (g.s[0] + g.s[1] !== this.sc[0] + this.sc[1]) { HUD.big('GOOOL!', `${g.s[0]} : ${g.s[1]}`); SND.win(); } this.sc = g.s;
    for (const B of BOTS.l) { const u = g.q.find(k => k[0] === B.n), m = B.m; m.hidden = !u; if (u) { const e = Math.hypot(u[1] - m.x, u[2] - m.z); m.x = lerp(m.x, u[1], e > 6 ? 1 : q); m.z = lerp(m.z, u[2], e > 6 ? 1 : q); m.y = groundY(m.x, m.z); m.h += angDiff(u[3], m.h) * q; m.v = u[4]; } } const mt = g.q.find(k => k[0] === NET.me()); if (mt) { this.ls[0].t = mt[5]; this.ls[0].ringM.material.color.set(TEAM[mt[5]]); } HUD.obj(`Mecz ${g.s[0]} : ${g.s[1]}  ·  ${Math.max(0, Math.ceil(g.t))} s`);
  },
  state() { if (this.cur !== 'mecz' || this.host || !this.b) return null; const r = v => Math.round(v * 100) / 100, b = this.b; return { id: this.id, t: Math.ceil(this.t), s: this.sc, b: [r(b.x), r(b.y), r(b.z)], q: this.ls.map(p => [p.net ? p.key : p.o.bot ? p.o.bot.n : '*', r(p.o.x), r(p.o.z), r(p.o.h % 6.2832), r(p.o.v || 0), p.t]) }; },
  /* berek */
  berek(dt) {
    const c = this.c, it = this.it, pl = G.player; this.tagT -= dt; it.it += dt; if (dist2(pl, c) > 40) return this.stop('Uciekłeś z rynku');
    for (const p of this.ls) { if (!p.o.bot) continue; const o = p.o, B = o.bot; if (this.tagT > 0 && p === it) { o.move(0, 0, 0, dt); continue; } if (p === it) { const v = this.ls.filter(q => q !== p).reduce((a, q) => !a || dist2(q.o, o) * (q.o === pl ? .6 : 1) < dist2(a.o, o) * (a.o === pl ? .6 : 1) ? q : a, null); B.go(v.o.x + v.o.vx * .25, v.o.z + v.o.vz * .25, 5.9, dt, .1); } else { const dx = o.x - it.o.x, dz = o.z - it.o.z, d = Math.hypot(dx, dz) || 1; p.wt = (p.wt || 0) - dt; if (p.wt < 0) { p.wt = rnd(.6, 1.4); p.wa = rnd(-.8, .8); } let a = Math.atan2(dx, dz) + p.wa; const R = Math.hypot(o.x - c.x, o.z - c.z); if (R > 13) a += angDiff(Math.atan2(c.x - o.x, c.z - o.z) + (p.wa > 0 ? .9 : -.9), a) * .8; if (d < 13) B.go(o.x + Math.sin(a) * 3, o.z + Math.cos(a) * 3, d < 5 ? 5.6 : 4.4, dt, .1); else { o.move(0, 0, 0, dt); B.face(it.o, dt); if (!o.emo && Math.random() < dt * .2) emote(o, 'taniec', 2); } } }
    if (this.tagT <= 0) for (const p of this.ls) if (p !== it && dist2(p.o, it.o) < 1.15) { this.it = p; this.tagT = 2.6; SND.punch(); SND.ding(); HUD.toast(p.o === pl ? 'Jesteś berkiem! Goń ich' : it.o === pl ? `Złapany: ${p.o.bot.n}` : `${p.o.bot.n} jest berkiem`); (p.o.bot || it.o.bot).say(p.o.bot ? rpick(['Ej, nie fair!', 'Zaraz was dorwę!']) : rpick(['Mam cię!', 'Berek! Teraz ty.'])); break; }
    for (const p of this.ls) p.ringM.material.color.set(p === this.it ? '#ff3b30' : '#ffffff'); if (IN.lookT > 1.4 && this.it !== this.ls[0] && pl.v < 1) G.yaw += angDiff(Math.atan2(this.it.o.x - pl.x, this.it.o.z - pl.z), G.yaw) * (1 - Math.exp(-1.5 * dt)); HUD.obj(`${this.it.o === pl ? 'Jesteś berkiem, goń!' : `Berkiem jest ${this.it.o.bot.n}, uciekaj!`}  ·  ${Math.max(0, Math.ceil(this.t))} s`);
  },
  /* disco: co drugi takt strzałka */
  BT: 120 / 122, disco(dt) {
    const el0 = $('beat'); el0.hidden = false; let T1 = 42 - this.t; if (SND.cl && SND.a?.state === 'running') { const b = SND.beat; this.b0 ??= Math.ceil(b); T1 = (b - this.b0) * 60 / 122; if (T1 < 0) { if (T1 < -5) this.b0 = null; return; } } const i = Math.floor(T1 / (this.BT / 2)); if (i !== this.bi) { this.bi = i; }
    tiles.forEach((q, k) => q.material.color.copy(q.c0).multiplyScalar(((this.bi + k) % 4 === 0 ? 1.9 : .35) * (1 - .3 * ((T1 / (this.BT / 2)) % 1)))); const k = Math.floor(T1 / this.BT), ph = T1 / this.BT - k; if (k !== this.k) { if (this.k !== undefined && this.dir != null) this.miss(); this.k = k; this.dir = k > 0 && this.t > 1 ? Math.random() * 4 | 0 : null; $('arr').style.transform = `rotate(${(this.dir || 0) * 90}deg)`; $('arr').style.opacity = this.dir == null ? 0 : 1; }
    this.ph = ph; $('ringo').style.transform = `scale(${1 + (1 - Math.min(1, ph / .72)) * 1.1})`; $('ringo').style.opacity = this.dir == null ? 0 : .95; if (ph > .93 && this.dir != null) this.miss();
    for (const p of this.ls) if (p.o.bot) { p.o.move(0, 0, 0, dt); if (!p.o.emo) emote(p.o, rpick(['taniec', 'taniec', 'fala']), rnd(3, 6)); } HUD.obj(`Punkty ${this.pt}  ·  seria ${this.combo}  ·  ${Math.max(0, Math.ceil(this.t))} s`); if (dist2(G.player, this.D) > 9) this.stop('Zszedłeś z parkietu');
  },
  miss() { this.dir = null; this.combo = 0; $('arr').style.opacity = 0; this.note('Pudło', '#ff8a7a'); }, note(t, c) { const e = $('bn'); e.textContent = t; e.style.color = c; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); },
  tap(d) { if (this.cur !== 'disco' || this.cd || this.dir == null) return; const e = Math.abs(this.ph - .72); if (d !== this.dir || e > .3) return this.miss(); this.dir = null; $('arr').style.opacity = 0; this.combo++; this.hits++; this.best = Math.max(this.best, this.combo); const a = e < .09 ? 100 : e < .18 ? 60 : 30; this.pt += a * (1 + Math.min(4, this.combo / 4 | 0)); this.note(a > 99 ? 'Idealnie!' : a > 50 ? 'Super' : 'Może być', '#fff'); SND.tone([659, 784, 880, 988, 1175, 1319, 1568][this.combo % 7], .3, .07, 'sine', 0, 0, null, 1); emote(G.player, ['fala', 'taniec', 'hej', 'taniec'][d], 1.3); if (this.combo === 8) this.ls.find(p => p.o.bot)?.o.bot.say('Patrzcie, jak to robi!'); },
  /* drift */
  drift(dt) {
    const c = this.car; if (G.player.car !== c || c.dead) return this.stop('Konkurs przerwany'); if (c.slip > 2.6 && Math.abs(c.speed) > 6) { this.run += c.slip * Math.abs(c.speed) * dt * 3; this.off = 0; } else if (this.run && (this.off = (this.off || 0) + dt) > .7) { if (this.run > 60) { this.pt += Math.round(this.run); HUD.toast(`Drift +${Math.round(this.run)}`); SND.ding(); } this.run = 0; const g = this.goals[0]; if (g && this.pt > g[1]) { this.goals.shift(); HUD.big(`REKORD: ${g[0].toUpperCase()}`, `pobity, ${this.pt} pkt`); } } if (c.hitF > 6) this.run = 0;
    const g = this.goals[0]; HUD.obj(`Drift ${this.pt + Math.round(this.run)} pkt  ·  ${g ? `rekord ${g[0]}: ${g[1]}` : 'wszystkie rekordy pobite'}  ·  ${Math.max(0, Math.ceil(this.t))} s`);
  },
  end() {
    const k = this.cur, pl = G.player; let win, big, sub, pay; if (k === 'mecz') { const [a, b] = this.sc; win = a > b; pay = win ? 400 : a === b ? 200 : 100; big = win ? 'WYGRANA!' : a === b ? 'REMIS' : 'PRZEGRANA'; sub = `${a} : ${b}`; } else if (k === 'berek') { win = this.it.o !== pl; const r = [...this.ls].sort((x, y) => x.it - y.it).findIndex(p => p.o === pl) + 1; pay = win ? 300 : 100; big = win ? 'UCIEKŁEŚ!' : 'ZOSTAŁEŚ BERKIEM'; sub = `berkiem przez ${Math.round(this.ls[0].it)} s, miejsce ${r} z ${this.ls.length}`; } else if (k === 'disco') { win = this.pt > 4000; pay = Math.min(500, Math.round(this.pt / 20)); if (this.o.job) { pay = Math.round(Math.min(700, 120 + this.pt / 14) * JOBS.rate('dj')); JOBS.done('dj'); } big = this.o.job ? (win ? 'PARKIET SZALEJE' : 'SET ZAGRANY') : win ? 'KRÓL PARKIETU' : 'NIEŹLE'; sub = `${this.pt} pkt, najdłuższa seria ${this.best}`; } else { this.pt += Math.round(this.run); this.run = 0; win = this.pt > 1800; pay = Math.min(600, Math.round(this.pt / 8)); big = `${this.pt} PKT`; sub = ['Wszystkie rekordy ekipy pobite', 'Kasia dalej prowadzi', 'Kasia i Bolo dalej prowadzą', 'Ekipa dalej prowadzi'][this.goals.filter(g => this.pt <= g[1]).length]; const s = G.save; s.drift = Math.max(s.drift || 0, this.pt); }
    const bs = this.ls.filter(p => p.o.bot).map(p => p.o.bot); this.stop(); G.pay(pay); HUD.big(big, `${sub}, +${pay} zł`); win ? SND.win() : SND.ding(); bs.forEach((b, i) => { emote(b.m, win ? 'brawo' : 'taniec', 4); }); (bs[0] || BOTS.l[0])?.say(win ? 'Szacun! Jeszcze raz?' : 'Rewanż? Napisz na czacie.', 1.5);
  },
  stop(t) { if (!this.cur) return; if (this.cur === 'disco') G.room ? SND.radio(ROOMS[G.room].st, ROOMS[G.room].vol) : SND.radio(-1); for (const p of this.ls) { scene.remove(p.ringM); p.ringM.material.dispose(); } BOTS.l.forEach(b => { if (b.game) { b.game = null; b.m.hidden = false; b.setPed(); } }); if (this.car) this.car.mission = false; this.car = null; this.ls = []; this.cur = null; this.host = null; this.b = null; this.k = undefined; this.dir = null; G.noLaw = false; G.freeze = false; $('beat').hidden = true; pMat.envMapIntensity = 1.15; delete document.body.dataset.fun; tiles.forEach(q => q.material.color.copy(q.c0).multiplyScalar(.45)); HUD.obj(null); BOTS.invT = 70; if (t) HUD.toast(t); },
  draw() { for (const p of this.ls) { const o = p.o; p.ringM.position.set(o.x, o.y + .05, o.z); p.ringM.visible = !o.sit && !o.hidden; } }
};
