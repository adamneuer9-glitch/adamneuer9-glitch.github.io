/* Zapis gry: od razu po zarobku, co 8 s gdy coś się zmieniło (inaczej co 30 s), przy schowaniu lub zamknięciu strony, razem z miejscem gracza. */
'use strict';
const TRWA = {
  t: 0, last: 0,
  // gdzie postawić gracza po powrocie: w budynku drzwi od ulicy, w aucie miejsce obok auta
  gdzie() {
    const p = G.player; if (!G.on || !p || p.down || G.caught) return G.save.pos;
    const d = G.room ? PLACE.doors[G.room] : null, c = p.car || p.ride && p; if (G.room && !d) return G.save.pos;
    let { x, z, h } = d || p; if (c) { const a = c.h || 0; x = c.x + Math.cos(a) * 2.2; z = c.z - Math.sin(a) * 2.2; h = a; }
    if (!isFinite(x + z) || x < XW - 20) return G.save.pos; const r = v => Math.round(v * 100) / 100; return { x: r(x), z: r(z), h: r(h || 0), room: G.room || null };
  },
  soon() { if (this.t) return; this.t = setTimeout(() => { this.t = 0; G.persist(); }, 1500); },
  postep() { const s = G.save; return !!(s.mis || s.cor || s.wear || s.pos || s.money !== 150 || s.cars.length || s.outfits.length > 1 || Object.values(s.ple || {}).some(n => n > 0)); },
  punkt() { const q = G.save.pos; if (!G.save.kz) { G.save.kz = 1; if (q && q.z > 263 && q.z < 730 && q.x > -340 && q.x < 262) q.z += 800; /* tylko dawny obszar Kielc; plaża na wschód od x 262 zostaje */ } return q && isFinite(q.x + q.z) && !START.wyb ? { x: q.x, z: q.z, h: q.h || 0, room: q.room || null } : null; },
  tytul() { const e = $('gop'); if (!e) return; const j = this.postep(); $('got').textContent = j ? 'Graj dalej' : 'Graj'; e.hidden = !j; e.textContent = j ? ZAPIS.opis({ ...G.save, nick: G.nick }) : ''; }
};
{ const P = G.persist; G.persist = () => { if (G.on) G.save.pos = TRWA.gdzie(); P(); TRWA.last = performance.now(); }; }
{ const z = () => { if (G.on) G.persist(); }; addEventListener('pagehide', z); document.addEventListener('visibilitychange', () => { if (document.hidden) z(); }); 
  // zapis co 8 s: dawniej w środku klatki gry, teraz między klatkami i tylko wtedy, gdy coś się zmieniło (miejsce, pieniądze, misja). Bez zmian i tak co 30 s
  let zn = ''; setInterval(() => { if (!G.on || document.hidden) return; const t = performance.now() - TRWA.last; if (t < 7500) return; const p = G.player, k = `${G.save.money}|${G.save.mis}|${G.room}|${p.car ? 1 : 0}|${Math.round(p.x)}|${Math.round(p.z)}`; if (k === zn && t < 29000) return; zn = k; z(); }, 2000); }
/* ---- kopia zapasowa w postaci kodu: zapis da się przenieść z Safari do ikony albo na inny telefon ---- */
const KOPIA = {
  kod() { G.persist(); const s = { ...G.save, nick: G.nick }; delete s.set; const b = new TextEncoder().encode(JSON.stringify(s)); let t = ''; for (const c of b) t += String.fromCharCode(c); return 'FER1.' + btoa(t) + '.' + this.suma(t); },
  suma(t) { let h = 7; for (let i = 0; i < t.length; i++) h = h * 31 + t.charCodeAt(i) >>> 0; return h.toString(36); },
  czytaj(k) { try { const [v, d, h] = k.replace(/\s+/g, '').split('.'); if (v !== 'FER1') return null; const t = atob(d); if (this.suma(t) !== h) return null; const s = JSON.parse(new TextDecoder().decode(Uint8Array.from(t, c => c.charCodeAt(0)))), ok = s && typeof s === 'object' && !Array.isArray(s) && Number.isFinite(s.money) && s.money >= 0 && Number.isInteger(s.mis) && s.mis >= 0 && Array.isArray(s.cars) && Array.isArray(s.outfits) && Array.isArray(s.found); return ok ? s : null; } catch { return null; } },
  async skopiuj() { const k = this.kod(), e = el('div', 'kopia'), a = el('textarea'); a.readOnly = true; a.value = k; a.setAttribute('aria-label', 'Kod kopii'); let ok = false; try { await navigator.clipboard.writeText(k); ok = true; } catch { } e.append(el('p', 'note', ok ? 'Kod jest w schowku. Wklej go w Notatkach albo wyślij do siebie.' : 'Przytrzymaj kod, zaznacz wszystko i skopiuj.'), a); panel('Kopia zapasowa', [{ t: 'Wróć do zapisów', go: () => ZAPIS.open() }], false, e); if (!ok) { a.focus(); a.select(); try { document.execCommand('copy'); } catch { } } },
  wklej() { const e = el('div', 'kopia'), a = el('textarea'), n = el('p', 'note', 'Wklej cały kod. Zastąpi zapis, na którym teraz grasz. Dotychczasowy postęp zostanie w kopii na tym telefonie.'); a.placeholder = 'FER1…'; a.setAttribute('aria-label', 'Wklej kod kopii'); e.append(n, a); panel('Wczytaj kod', [{ t: 'Wczytaj ten kod', go: () => { const s = this.czytaj(a.value); if (!s) { SND.bad(); n.textContent = 'Ten kod jest niepełny albo uszkodzony. Skopiuj go jeszcze raz w całości.'; return; } this.wpisz(s); } }, { t: 'Anuluj', go: () => G.on ? ZAPIS.open() : closePanel() }], false, e); },
  wpisz(s) { try { const q = localStorage.getItem('ferajna'); if (q) localStorage.setItem('ferajna_przed', q); G.persist = () => { }; localStorage.setItem('ferajna', JSON.stringify({ ...s, set: SET })); } catch { return HUD.toast('Telefon nie pozwala zapisać gry'); } location.reload(); },
  // pierwszy start z ikony na iPhonie: Safari i ikona mają osobne schowki
  ikona() { if (TRWA.postep()) return; const wbud = /FBAN|FBAV|FB_IAB|Messenger|Instagram|Snapchat|TikTok|musical_ly/i.test(navigator.userAgent); const t = $('tip') || $('gop'); if (!t) return; t.replaceChildren(); t.hidden = false; const q = el('button', '', 'Grasz już gdzie indziej? Wczytaj swój postęp'); q.type = 'button'; q.onclick = () => this.wklej(); if (wbud) { const u = el('p', 'note', 'Ta gra otworzyła się w aplikacji. Postęp zapisze się tylko tutaj. Żeby go nie zgubić, otwórz link w Chrome albo Safari i graj zawsze tam.'); t.append(u); } t.append(q); }
};
{ const o = ZAPIS.open; ZAPIS.open = function () { o.call(this); const l = [...$('pl').querySelectorAll('button')].find(b => /Wróć do menu/.test(b.textContent)); if (!l) return; for (const [t, s, f] of [['Skopiuj kod kopii', 'przenosi postęp do ikony albo na inny telefon', () => KOPIA.skopiuj()], ['Wczytaj kod', 'odtwarza postęp z kopii', () => KOPIA.wklej()]]) { const b = l.cloneNode(true), w = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), T = []; while (w.nextNode()) T.push(w.currentNode); T.forEach((n, i) => { n.textContent = i ? '' : t; }); if (t === 'Skopiuj kod kopii') b.disabled = !!MIS.cur; b.setAttribute('title', s); b.onclick = f; l.before(b); } }; }
try { navigator.storage?.persist?.().catch(() => { }); } catch { }
/* ---- mały znaczek zapisu w rogu ---- */
{ const S = 'http://www.w3.org/2000/svg', e = el('div'), s = document.createElementNS(S, 'svg'), p = document.createElementNS(S, 'path'); e.id = 'zap'; e.setAttribute('aria-hidden', 'true'); s.setAttribute('viewBox', '0 0 24 24'); p.setAttribute('d', 'M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6'); s.append(p); e.append(s); document.body.append(e); let t0 = -1e9, tm = 0; const P = G.persist; G.persist = () => { P(); if (!G.on || document.hidden || performance.now() - t0 < 20000) return; t0 = performance.now(); e.classList.add('on'); clearTimeout(tm); tm = setTimeout(() => e.classList.remove('on'), 1000); }; }
