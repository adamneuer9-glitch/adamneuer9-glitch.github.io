/* Własna, niska klawiatura czatu na telefonie: systemowa zasłania dwie trzecie ekranu i nie widać, na co się odpisuje. */
'use strict';
const KLA = {
  m: 'abc', sh: true, sys: false,
  R: { abc: ['qwertyuiop', 'asdfghjkl', '⇧zxcvbnm⌫'], pl: ['ąćęłńóśżź', '⌫'], num: ['1234567890', '-:;()@"!?', ',.+=%&/⌫'] },
  get i() { return $('ctext'); },
  init() {
    if (!touch) return; const k = this.e = el('div'); k.id = 'kla'; $('chat').append(k); this.i.setAttribute('inputmode', 'none');
    const o = CHAT.open, c = CHAT.close; CHAT.open = function () { const h = $('chat').hidden; o.call(this); if (h && !$('chat').hidden) KLA.on(); }; CHAT.close = function () { KLA.off(); c.call(this); };
    k.addEventListener('pointerdown', e => { e.preventDefault(); const b = e.target.closest('button'); if (!b) return; this.hit(b.dataset.k); b.classList.add('wc'); setTimeout(() => b.classList.remove('wc'), 110); clearInterval(this.rp); if (b.dataset.k === '⌫') { let n = 0; this.rp = setInterval(() => { if (++n > 4) this.hit('⌫'); }, 90); } });
    for (const t of ['pointerup', 'pointercancel', 'pointerleave']) k.addEventListener(t, () => clearInterval(this.rp)); addEventListener('blur', () => clearInterval(this.rp));
    this.i.addEventListener('input', () => this.duze()); $('cform').addEventListener('submit', () => setTimeout(() => { this.sh = true; this.rys(); }, 0));
  },
  on() { this.sys = false; this.i.setAttribute('inputmode', 'none'); document.body.classList.add('kla'); this.m = 'abc'; this.sh = !this.i.value; this.rys(); requestAnimationFrame(() => { $('clog').scrollTop = 1e6; }); },
  off() { clearInterval(this.rp); document.body.classList.remove('kla'); },
  // klawiatura telefonu dla tych, którzy wolą podpowiedzi i emoji
  system() { this.sys = true; document.body.classList.remove('kla'); const i = this.i; i.blur(); i.setAttribute('inputmode', 'text'); i.focus({ preventScroll: true }); },
  duze() { const s = !this.i.value; if (s !== this.sh && this.m === 'abc') { this.sh = s; this.rys(); } },
  rys() {
    const k = this.e; k.replaceChildren(); const row = (L, c = '') => { const r = el('div', 'kr ' + c); for (const [v, t, w, a] of L) { const b = el('button', w || '', t); b.type = 'button'; b.tabIndex = -1; b.dataset.k = v; if (a) b.setAttribute('aria-label', a); r.append(b); } k.append(r); };
    for (const r of this.R[this.m]) row([...r].map(z => z === '⇧' ? ['⇧', '⇧', 'sp' + (this.sh ? ' onn' : ''), 'Wielkie litery'] : z === '⌫' ? ['⌫', '⌫', 'sp', 'Usuń'] : [z, this.sh && this.m !== 'num' ? z.toUpperCase() : z]));
    row([['num', this.m === 'num' ? 'abc' : '123', 'sp'], ['pl', this.m === 'pl' ? 'abc' : 'ąęł', 'sp', 'Polskie litery'], [' ', 'spacja', 'spc'], ['?', '?', ''], ['sys', 'Telefon', 'sp', 'Klawiatura telefonu'], ['ok', 'Wyślij', 'ok']]); $('clog').scrollTop = 1e6;
  },
  hit(k) {
    const i = this.i; if (k === 'num' || k === 'pl') { this.m = this.m === k ? 'abc' : k; return this.rys(); } if (k === '⇧') { this.sh = !this.sh; return this.rys(); } if (k === 'sys') return this.system(); if (k === 'ok') { $('cform').requestSubmit(); return; }
    let a = i.selectionStart ?? i.value.length, b = i.selectionEnd ?? a; if (k === '⌫') { if (a === b && a) a--; i.value = i.value.slice(0, a) + i.value.slice(b); } else { if (i.value.length - (b - a) >= 80) return; i.value = i.value.slice(0, a) + (this.sh && this.m !== 'num' ? k.toUpperCase() : k) + i.value.slice(b); a++; } try { i.setSelectionRange(a, a); } catch { }
    i.scrollLeft = 1e5; const s = !i.value; if (this.m === 'pl' && k !== '⌫') { this.m = 'abc'; this.sh = s; this.rys(); } else if (s !== this.sh) { this.sh = s; this.rys(); } i.dispatchEvent(new Event('input', { bubbles: true }));
  }
};
