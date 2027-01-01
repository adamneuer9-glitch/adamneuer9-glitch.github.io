/* Wiadomości widoczne z każdej odległości (karty u góry) i osobny przycisk dawania prezentu. */
'use strict';
const CZA = {
  init() { this.box = el('div'); this.box.id = 'karty'; this.box.setAttribute('aria-live', 'polite'); $('hud').append(this.box); const b = this.b = el('button'); b.id = 'bdaj'; b.hidden = true; b.append(el('span', '', '')); b.onclick = () => this.daj(); $('hud').append(b); },
  karta(w, t, bot) {
    if (!this.box || !G.on || !$('chat').hidden && w !== 'Ty') return; const me = w === 'Ty', r = !me && !bot && [...NET.peers.values()].find(q => q.nick === w), d = r && r.x > SALX && G.player.x > SALX ? dist2(r.m, G.player) : 0, e = el('button', me ? 'me' : bot ? 'bot' : ''); e.type = 'button';
    e.append(el('b', '', me ? 'Ty' : w), ...(d > 30 ? [el('i', '', `${Math.round(d)} m`)] : []), el('span', '', t)); e.onclick = () => { e.remove(); if ($('chat').hidden) CHAT.open(); }; if (bot) for (const q of this.box.querySelectorAll('.bot')) q.remove(); this.box.append(e); while (this.box.children.length > 2) this.box.firstChild.remove(); setTimeout(() => e.remove(), me ? 3500 : bot ? 4500 : 7000 + t.length * 60);
  },
  // najbliższa osoba, której można coś wręczyć: najpierw żywy gracz
  cel() {
    const p = G.player; if (!G.on || p.car || p.ride || p.down || panelOpen || G.freeze || G.cine || GAME.cur || RACE.on || !PREZ.lista().length) return null; let b = null, m = 3.3; const t = (d, n, f) => { if (d < m) { m = d; b = { n, f }; } };
    for (const r of NET.peers.values()) if (r.x !== undefined && !r.car && !r.ride) t(dist2(r.m, p) - 1, r.nick, k => PREZ.gracz(r, k)); for (const q of BOTS.l) if (!q.inCar && !q.riding && !q.m.hidden) t(dist2(q.m, p), q.n, k => PREZ.npc(q.m, k));
    for (const q of G.people) if (q.kind === 'ped' && !q.bot && !q.down && !q.hidden && !q.sit && !q.god && !(q.flee > 0)) t(dist2(q, p) + .5, q.n || '', k => PREZ.npc(q, k)); return b;
  },
  daj() { const c = this.cel(), L = PREZ.lista(); if (!c) return; if (L.length === 1) { const k = L[0]; if (!PLE.s[k]) return; PLE.add(k, -1); SND.ding(); c.f(k); G.persist(); this.step(true); } else panel(c.n ? `Prezent: ${c.n}` : 'Co dajesz?', PREZ.menu(k => { c.f(k); G.persist(); })); },
  n: 0, step(z) { if (!z && ++this.n % 8) return; const c = this.cel(), b = this.b; if (b.hidden !== !c) b.hidden = !c; if (c) { const L = PREZ.lista(), t = `Daj${L.length === 1 ? ': ' + RZ[L[0]].n : ' prezent'}${c.n ? ' (' + c.n + ')' : ''}`; if (this.t !== t) b.firstChild.textContent = this.t = t; } }
};
CZA.init(); { const s = GDZIE.step; GDZIE.step = function () { s.call(this); CZA.step(); }; }
