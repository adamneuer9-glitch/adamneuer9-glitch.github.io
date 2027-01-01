/* Menu: duże kafle na to, co się robi w grze, osobno ustawienia. Przyciski są te same, zmienia się tylko układ. */
'use strict';
const KAFLE = {
  tab: 0,
  D: { // nazwa w starej liście: [napis, kolor, rysunek]
    'Szybka podróż': ['Szybka podróż', '#2f7fd1', 'M4 15V7a2 2 0 012-2h12a2 2 0 012 2v8M4 15v3h16v-3M4 11h16M7.500 18v2M16.500 18v2M8 14.500h.01M16 14.500h.01'],
    'Plecak': ['Plecak', '#6a8532', 'M7 20V10a5 5 0 0110 0v10zM9.500 5.500V4h5v1.500M9 14h6v6'],
    'Postać i ubrania': ['Postać i makijaż', '#c04a86', 'M12 11a3.500 3.500 0 100-7 3.500 3.500 0 000 7zM5 20c0-8 14-8 14 0'],
    'Gra z kolegami': ['Koledzy', '#6257d2', 'M9 11a3 3 0 100-6 3 3 0 000 6zM3 19c0-6.500 12-6.500 12 0M16 11a2.500 2.500 0 100-5M17.500 14c2.500.500 3.500 2.300 3.500 5'],
    'Rozrywki': ['Zabawy', '#dd5a26', 'M12 4l2.400 5 5.600.700-4.100 3.800 1.100 5.500-5-2.800-5 2.800 1.100-5.500L4 9.700 9.600 9z'],
    'Praca': ['Praca', '#8a6238', 'M4 9h16v10H4zM9 9V6h6v3M4 13h16'],
  },
  nowe: [['Mapa', '#1f8f7a', 'M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2zM9 4v14M15 6v14', () => openMap()], ['Sklep', '#cf3f3f', 'M4 5h2.500l2 10h9l2-7H7.500M10 19.500h.01M17 19.500h.01', () => KOM.sklep()]],
  kafel(t, k, d, s, f, p) { const b = el('button'), i = el('i'); i.style.background = k; i.innerHTML = `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`; b.append(i, el('span', '', t)); if (p) i.append(el('em', '', p)); b.setAttribute('aria-label', s ? `${t}, ${s}` : t); b.onclick = f; return b; },
  uloz() {
    const l = $('pl'), B = [...l.children].filter(b => b.tagName === 'BUTTON'), n = b => b.querySelector('span')?.textContent || b.textContent; if (!B.some(b => n(b) === 'Szybka podróż')) return; $('panel').classList.add('menu'); l.querySelector('.note')?.remove();
    const T = el('div', 'mtab'), gra = el('div', 'mgra'), ust = el('div', 'must'), K = el('div', 'mkaf'), pok = i => { this.tab = i; gra.hidden = i; ust.hidden = !i; [...T.children].forEach((b, j) => b.classList.toggle('on', j === i)); l.scrollTop = 0; }; this.pok = pok;
    ['Gra', 'Ustawienia'].forEach((t, i) => { const b = el('button', '', t); b.onclick = () => { SND.ui(); pok(i); }; T.append(b); }); this.nowe.forEach(([t, k, d, f]) => K.append(this.kafel(t, k, d, '', f)));
    for (const b of B) { const t = n(b), d = this.D[t]; if (d) { K.append(this.kafel(d[0], d[1], d[2], b.querySelector('small')?.textContent, b.onclick, t === 'Gra z kolegami' && NET.peers.size ? String(NET.peers.size) : '')); b.remove(); } else if (/^(Zakończ|Przerwij)/.test(t)) { b.className = 'mkon'; gra.append(b); } else if (t === 'Misje') {
      b.className = 'mmis'; const s = MIS.cur ? HUD.lo || MIS.cur.name || 'W trakcie' : WAT.tr ? WAT.tyt(WAT.tr) : 'Wybierz, co chcesz robić'; b.replaceChildren(el('small', '', MIS.cur ? 'Teraz robisz' : 'Następna misja'), el('span', '', s), el('b', '', MIS.cur ? 'Wróć' : 'Zobacz')); if (MIS.cur) b.onclick = () => closePanel(); gra.prepend(b);
    } else { const p = b.querySelector('b'); if (p && /^(tak|nie|włączony|wyłączony)$/.test(p.textContent)) { b.classList.add('prz'); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', String(/^(tak|włączony)$/.test(p.textContent))); } if (/Zacznij od nowa/.test(t)) b.classList.add('grozi'); ust.append(b); } }
    gra.append(K); l.replaceChildren(T, gra, ust); pok(this.tab);
  }
};
{ const m0 = openMenu; openMenu = function () { const g = $('panel').classList.contains('menu') && !$('panel').hidden, y = $('pl').scrollTop; if (!g) KAFLE.tab = 0; m0(); KAFLE.uloz(); if (g) $('pl').scrollTop = y; }; }
