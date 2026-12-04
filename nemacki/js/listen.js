/* ============ SLUŠANJE ============
   Učitava se pre app.js; koristi njegove pomoćne funkcije tek kad se pozove. */
const L_MODES = [
  ['razum', '🎧 Razumevanje'],
  ['diktat', '📝 Diktat rečenica'],
  ['reci', '✍️ Diktat reči'],
  ['brojevi', '🔢 Brojevi i sati'],
  ['shadow', '🗣️ Ponavljaj naglas']
];
const L_RATE = 0.9, L_SLOW = 0.6;

/* --- Rečenice iz primera u lekcijama --- */
const _lpool = {};
function listenPool(lvl) {
  if (_lpool[lvl]) return _lpool[lvl];
  const out = [], seen = new Set();
  GRAMMAR.forEach(l => {
    if (lvl !== 'ALL' && l.lvl !== lvl) return;
    l.b.forEach(b => {
      if (b.t !== 'ex') return;
      b.items.forEach(([de, sr]) => {
        if (!de || !sr) return;
        const d = de.replace(/\s+/g, ' ').trim();
        if (/[<=+_…\/\[\]]/.test(d) || /^\d/.test(d) || !/[.!?]$/.test(d)) return;
        const n = d.split(' ').length;
        if (n < 3 || n > 16 || seen.has(d)) return;
        seen.add(d);
        const s = stripTags(sr).replace(/\s*\([^)]*\)/g, '').trim();
        if (s) out.push({ de: d, sr: s, lvl: l.lvl });
      });
    });
  });
  return (_lpool[lvl] = out);
}

/* --- Brojevi rečima --- */
const N_ONES = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
const N_TENS = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];
function n100(n) { // 1–99, „eins” na kraju
  if (n < 20) return N_ONES[n];
  const u = n % 10, t = Math.floor(n / 10);
  return (u ? (u === 1 ? 'ein' : N_ONES[u]) + 'und' : '') + N_TENS[t];
}
function n1000(n) {
  const h = Math.floor(n / 100), r = n % 100;
  return (h ? (h === 1 ? 'ein' : N_ONES[h]) + 'hundert' : '') + (r ? n100(r) : '');
}
function numDe(n) {
  if (n === 0) return 'null';
  const th = Math.floor(n / 1000), r = n % 1000;
  return (th ? (th === 1 ? 'ein' : n1000(th).replace(/eins$/, 'ein')) + 'tausend' : '') + (r ? n1000(r) : '');
}
function yearDe(y) {
  if (y >= 1100 && y < 2000) { const r = y % 100; return n100(Math.floor(y / 100)) + 'hundert' + (r ? n100(r) : ''); }
  return numDe(y);
}
const cap = s => s[0].toUpperCase() + s.slice(1);
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const HOUR_DE = h => (h % 12 === 1 ? 'eins' : N_ONES[h % 12 || 12]);

// Svaki zadatak: say = šta se izgovara, ans = tačan odgovor za prikaz, ok(v) = provera, hint = šta se upisuje
function numTask(lvl) {
  const L = Math.max(0, LEVELS.indexOf(lvl === 'ALL' ? 'B1' : lvl));
  const kinds = ['n20', 'n100', 'price', 'time'];
  if (L >= 1) kinds.push('n1000', 'informal', 'informal');
  if (L >= 2) kinds.push('n10000', 'year', 'phone');
  if (L >= 3) kinds.push('n1m', 'year');
  const intTask = n => ({ say: numDe(n), ans: String(n), hint: 'upiši broj ciframa', ok: v => v.replace(/[.\s']/g, '') === String(n) });
  switch (pick(kinds)) {
    case 'n20': return intTask(rnd(0, 20));
    case 'n100': return intTask(rnd(21, 99));
    case 'n1000': return intTask(rnd(100, 999));
    case 'n10000': return intTask(rnd(1000, 9999));
    case 'n1m': return intTask(rnd(10000, 999999));
    case 'year': { const y = rnd(1950, 2030); return { say: 'Im Jahr ' + yearDe(y) + '.', ans: String(y), hint: 'koja godina?', ok: v => v.replace(/\D/g, '') === String(y) }; }
    case 'price': {
      const e = rnd(1, L >= 2 ? 250 : 30), c = pick([0, 10, 20, 49, 50, 80, 90, 95, 99]);
      const val = e + c / 100;
      const say = 'Das kostet ' + (e === 1 ? 'einen' : numDe(e)) + ' Euro' + (c ? ' ' + numDe(c) : '') + '.';
      return { say, ans: e + ',' + String(c).padStart(2, '0') + ' €', hint: 'cena, npr. 3,50', ok: v => { const x = parseFloat(v.replace(/[€a-z\s]/gi, '').replace(',', '.')); return Math.abs(x - val) < 0.001; } };
    }
    case 'phone': {
      const d = Array.from({ length: 7 }, () => rnd(0, 9));
      return { say: 'Meine Nummer ist ' + d.map(x => x === 2 ? 'zwo' : N_ONES[x]).join(', ') + '.', ans: d.join(''), hint: 'broj telefona (7 cifara)', ok: v => v.replace(/\D/g, '') === d.join('') };
    }
    case 'time': {
      const h = rnd(0, 23), m = pick([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
      const say = 'Es ist ' + (h === 1 ? 'ein' : N_ONES[h] || numDe(h)) + ' Uhr' + (m ? ' ' + numDe(m) : '') + '.';
      return { say, ans: h + ':' + String(m).padStart(2, '0'), hint: 'vreme, npr. 14:20', ok: v => timeOk(v, h, m, false) };
    }
    case 'informal': {
      const h = rnd(1, 12), t = pick(['halb', 'nach', 'vor', 'vnach', 'vvor', 'volle']);
      let say, hh = h, mm = 0;
      if (t === 'halb') { say = `Es ist halb ${HOUR_DE(h + 1)}.`; mm = 30; }
      else if (t === 'vnach') { say = `Es ist Viertel nach ${HOUR_DE(h)}.`; mm = 15; }
      else if (t === 'vvor') { say = `Es ist Viertel vor ${HOUR_DE(h + 1)}.`; mm = 45; }
      else if (t === 'nach') { mm = pick([5, 10, 20]); say = `Es ist ${numDe(mm)} nach ${HOUR_DE(h)}.`; }
      else if (t === 'vor') { const b = pick([5, 10, 20]); mm = 60 - b; say = `Es ist ${numDe(b)} vor ${HOUR_DE(h + 1)}.`; }
      else { say = `Es ist ${HOUR_DE(h) === 'eins' ? 'ein' : HOUR_DE(h)} Uhr.`; }
      return { say, ans: hh + ':' + String(mm).padStart(2, '0') + ' (ili ' + (hh + 12) % 24 + ':' + String(mm).padStart(2, '0') + ')', hint: 'vreme, npr. 2:30', ok: v => timeOk(v, hh, mm, true) };
    }
  }
}
function timeOk(v, h, m, either) {
  const x = /^(\d{1,2})(?:\s*[:.,h ]\s*(\d{2}))?\s*(?:uhr|h)?$/i.exec(v.trim());
  if (!x) return false;
  const H = +x[1] % 24, M = x[2] ? +x[2] : 0;
  if (M !== m) return false;
  return either ? H % 12 === h % 12 : H === h;
}

/* --- Poređenje rečenica reč po reč --- */
function sentWords(s) { // [{w: original, t: [normalizovani delovi]}]
  return s.split(/\s+/).map(w => ({ w, t: sentTok(w) })).filter(x => x.t.length);
}
const sentTok = s => norm(s.replace(/['’]/g, '').replace(/[–—-]/g, ' ')).split(' ').filter(Boolean);
function compareSent(expected, typed) {
  const E = sentWords(expected), owner = [], et = [];
  E.forEach((x, i) => x.t.forEach(t => { et.push(t); owner.push(i); }));
  const gt = sentTok(typed);
  const n = et.length, m = gt.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
    dp[i][j] = et[i] === gt[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const hit = new Array(n).fill(false);
  for (let i = 0, j = 0; i < n && j < m;) {
    if (et[i] === gt[j]) { hit[i] = true; i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++;
  }
  const bad = new Set(); hit.forEach((h, k) => { if (!h) bad.add(owner[k]); });
  const extra = m - dp[0][0];
  const html = E.map((x, i) => bad.has(i) ? `<span class="lmiss">${esc(x.w)}</span>` : esc(x.w)).join(' ');
  return { ok: bad.size === 0 && extra === 0, html, score: Math.round(100 * dp[0][0] / Math.max(n, m, 1)), extra };
}

/* --- Zajednički delovi ekrana --- */
const lPlayer = () => `<div class="lplay"><button class="btn primary lbig" id="lp">🔊 Pusti ponovo <kbd>Esc</kbd></button><button class="btn" id="lps">🐢 Polako</button></div>`;
function bindPlayer(text) {
  const play = r => speak(text, r);
  $('#lp').onclick = () => play(L_RATE);
  $('#lps').onclick = () => play(L_SLOW);
  setTimeout(() => play(L_RATE), 250);
  return play;
}
function listenEnd(area, st, again, msg) {
  area.innerHTML = `<div class="card result"><div class="big">🎧</div><h2 class="u17">Runda završena!</h2>
    <div>Tačno: <b class="u18">${st.ok}</b> · Netačno: <b class="u19">${st.bad}</b></div>
    <div class="u20 muted small">${msg || 'Uho se navikava postepeno – slušaj malo, ali svaki dan.'}</div>
    <div class="u21 row"><button class="btn primary" id="again">Nova runda → <kbd>Enter</kbd></button></div></div>`;
  $('#again').onclick = again;
  keyHandler = e => { if (e.key === 'Enter') again(); };
}
const lCounter = (i, n, txt) => `<div class="counter">${i + 1} / ${n} · ${txt}</div>`;

/* --- Pregled --- */
function viewListen() {
  const u = S.ui;
  if (!L_MODES.some(m => m[0] === u.lMode)) u.lMode = 'razum';
  if (![...LEVELS, 'ALL'].includes(u.lLvl)) u.lLvl = 'A1';
  const usesSent = ['razum', 'diktat', 'shadow'].includes(u.lMode);
  const cnt = x => u.lMode === 'reci' ? (x === 'ALL' ? WORDS : WORDS.filter(w => w.lvl === x)).length : usesSent ? listenPool(x).length : '';
  app.innerHTML = `
    <h1>Slušanje</h1>
    <div class="u36 muted">Rečenice su iz primera u lekcijama, a reči iz menija Reči. Svaka se pusti sama – <b>🐢 Polako</b> je za teže delove.</div>
    <div class="u16 tabs" id="lmodes">${L_MODES.map(([k, n]) => `<button data-m="${k}" class="${u.lMode === k ? 'active' : ''}">${n}</button>`).join('')}</div>
    <div class="chips">${[...LEVELS, 'ALL'].map(x => `<button class="chip ${x === u.lLvl ? 'active' : ''}" data-l="${x}">${x === 'ALL' ? 'Sve' : x}${cnt(x) !== '' ? `<span class="cnt">${cnt(x)}</span>` : ''}</button>`).join('')}</div>
    <div id="lwarn"></div>
    <div id="larea"></div>`;
  $$('.chip', app).forEach(c => c.onclick = () => { u.lLvl = c.dataset.l; save(); viewListen(); });
  $$('#lmodes button').forEach(b => b.onclick = () => { u.lMode = b.dataset.m; save(); viewListen(); });
  const warn = () => {
    if ('speechSynthesis' in window && speechSynthesis.getVoices().some(v => /^de/i.test(v.lang))) return;
    const w = $('#lwarn'); if (!w) return;
    w.innerHTML = `<div class="box warn small"><b>⚠️ Nema nemačkog glasa.</b> Pregledač ne nalazi nemački glas, pa izgovor možda neće raditi ili će zvučati čudno. Dodaj ga u Windowsu: <i>Podešavanja → Vreme i jezik → Govor → Dodaj glasove → Deutsch</i>, pa ponovo otvori pregledač. (U Edge pregledaču nemački glasovi obično rade odmah.)</div>`;
  };
  setTimeout(warn, 800);

  const area = $('#larea'), lvl = u.lLvl;
  if (u.lMode === 'brojevi') return lsNumbers(area, lvl);
  if (u.lMode === 'reci') {
    const ws = (lvl === 'ALL' ? WORDS : WORDS.filter(w => w.lvl === lvl)).filter(w => !/[+…]|\.\.\.|\b(etw|jdn|jdm)\b/.test(w.de) && deAlternatives(w.de)[0]);
    if (!ws.length) { area.innerHTML = '<div class="empty">Nema reči.</div>'; return; }
    return lsWords(area, ws);
  }
  const pool = listenPool(lvl);
  if (pool.length < 4) { area.innerHTML = '<div class="empty">Na ovom nivou nema dovoljno rečenica – izaberi drugi nivo.</div>'; return; }
  ({ razum: lsUnderstand, diktat: lsDictation, shadow: lsShadow })[u.lMode](area, pool);
}

/* 1) Razumevanje: čuješ rečenicu, biraš prevod */
function lsUnderstand(area, pool) {
  const ses = shuffle(pool).slice(0, 10); let i = 0; const st = { ok: 0, bad: 0 };
  const show = () => {
    if (i >= ses.length) return listenEnd(area, st, () => lsUnderstand(area, pool));
    const it = ses[i]; let done = false;
    const others = shuffle([...new Set(pool.filter(x => x.sr !== it.sr).map(x => x.sr))]).slice(0, 3);
    const opts = shuffle([it.sr, ...others]);
    area.innerHTML = `${lCounter(i, ses.length, 'Šta znači rečenica koju čuješ?')}
      <div class="card write-card listen">${lPlayer()}
        <div class="lopts">${opts.map((o, k) => `<button class="opt" data-k="${k}"><kbd>${k + 1}</kbd> ${esc(o)}</button>`).join('')}</div>
        <div class="fb" id="lfb"></div><div id="lnext"></div></div>`;
    const play = bindPlayer(it.de);
    const next = () => { i++; show(); };
    const choose = k => {
      if (done) return; done = true;
      const ok = opts[k] === it.sr;
      $$('.lopts .opt').forEach((b, j) => { b.disabled = true; if (opts[j] === it.sr) b.classList.add('right'); else if (j === k) b.classList.add('wrong'); });
      $('#lfb').className = 'fb ' + (ok ? 'okk' : 'nok');
      $('#lfb').innerHTML = (ok ? '✅ Richtig! ' : '❌ ') + `<span class="ex-exp"><b>${esc(it.de)}</b> ${sayBtn(it.de)}</span>`;
      st[ok ? 'ok' : 'bad']++; activity('listen');
      $('#lnext').innerHTML = '<button class="u6 btn primary" id="nx">Dalje → <kbd>Enter</kbd></button>';
      $('#nx').onclick = next;
    };
    $$('.lopts .opt').forEach(b => b.onclick = () => choose(+b.dataset.k));
    keyHandler = e => {
      if (e.key === 'Escape') play(L_RATE);
      else if (!done && ['1', '2', '3', '4'].includes(e.key) && +e.key <= opts.length) choose(+e.key - 1);
      else if (done && e.key === 'Enter') next();
    };
  };
  show();
}

/* Polje za kucanje + provera (diktat rečenica, reči, brojevi) */
function typeTask(area, head, task, onDone) {
  // task: { say, placeholder, check(v) -> { ok, html } }
  area.innerHTML = `${head}
    <div class="card write-card listen">${lPlayer()}
      <input type="text" id="lans" autocomplete="off" spellcheck="false" placeholder="${esc(task.placeholder)}">
      <div class="fb" id="lfb"></div>
      <div class="u15 row"><button class="btn primary" id="lchk">Proveri <kbd>Enter</kbd></button><button class="btn ghost" id="lskip">Ne znam</button></div>
    </div>`;
  const play = bindPlayer(task.say);
  const inp = $('#lans'); inp.focus();
  let checked = false;
  const check = giveUp => {
    if (checked) return onDone(null);
    const v = inp.value.trim(); if (!v && !giveUp) return;
    checked = true;
    const r = giveUp ? { ok: false, html: task.check('').html } : task.check(v);
    inp.classList.add(r.ok ? 'right' : 'wrong'); inp.disabled = true;
    $('#lfb').className = 'fb ' + (r.ok ? 'okk' : 'nok');
    $('#lfb').innerHTML = r.html;
    activity('listen');
    $('#lchk').innerHTML = 'Dalje → <kbd>Enter</kbd>'; $('#lskip').style.display = 'none'; $('#lchk').focus();
    onDone(r.ok);
  };
  $('#lchk').onclick = () => check(false);
  $('#lskip').onclick = () => check(true);
  keyHandler = e => {
    if (e.key === 'Escape') { e.preventDefault(); play(L_RATE); }
    else if (e.key === 'Enter') { e.preventDefault(); check(false); }
  };
}

/* 2) Diktat rečenica */
function lsDictation(area, pool) {
  const ses = shuffle(pool).slice(0, 8); let i = 0; const st = { ok: 0, bad: 0 };
  const show = () => {
    if (i >= ses.length) return listenEnd(area, st, () => lsDictation(area, pool), 'Diktat je najbolja vežba za pravopis i za uho. Crvene reči posebno ponovi naglas.');
    const it = ses[i];
    typeTask(area, lCounter(i, ses.length, 'Napiši rečenicu koju čuješ'), {
      say: it.de, placeholder: 'piši šta čuješ…',
      check: v => {
        const c = compareSent(it.de, v);
        const head = c.ok ? '✅ Tačno, sve reči! ' : v ? `❌ ${c.score}% tačno. Crvene reči si propustila ili pogrešno napisala${c.extra ? ', a imaš i višak reči' : ''}:` : '❌ Rečenica je:';
        return { ok: c.ok, html: `${head}<span class="ex-exp"><b>${c.ok ? esc(it.de) : c.html}</b> ${sayBtn(it.de)}</span><span class="ex-exp muted">${esc(it.sr)}</span>` };
      }
    }, ok => { if (ok === null) { i++; show(); } else st[ok ? 'ok' : 'bad']++; });
  };
  show();
}

/* 3) Diktat reči */
function lsWords(area, list) {
  const ses = shuffle(list).slice(0, 15); let i = 0; const st = { ok: 0, bad: 0 };
  const show = () => {
    if (i >= ses.length) return listenEnd(area, st, () => lsWords(area, list), 'Imenice uvek piši sa članom – tako ga pamtiš zajedno sa rečju.');
    const w = ses[i], alts = deAlternatives(w.de), first = alts[0];
    const np = nounParts(first);
    typeTask(area, lCounter(i, ses.length, 'Napiši reč koju čuješ' + (np ? ' <b>(sa članom!)</b>' : '')), {
      say: first, placeholder: np ? 'npr. der Tisch' : 'piši šta čuješ…',
      check: v => {
        const ok = !!v && alts.some(a => sameWord(a, v));
        let msg = '';
        if (!ok && v && np) {
          const m = /^(der|die|das) (.+)$/i.exec(v);
          if (same(v, np.noun)) msg = ' Fali član!';
          else if (m && same(m[2], np.noun)) msg = ` Pogrešan član – <span class="art-${np.art}">${np.art}</span>, ne ${esc(m[1])}.`;
        }
        return { ok, html: (ok ? '✅ Tačno! ' : '❌' + (msg || ' Netačno.') + ' Tačan odgovor: ') + `<b>${colorArt(w.de)}</b> ${sayBtn(first)}<span class="ex-exp muted">${esc(w.sr)}</span>` };
      }
    }, ok => { if (ok === null) { i++; show(); } else st[ok ? 'ok' : 'bad']++; });
  };
  show();
}

/* 4) Brojevi, cene, sati */
function lsNumbers(area, lvl) {
  const n = 12; let i = 0; const st = { ok: 0, bad: 0 };
  const show = () => {
    if (i >= n) return listenEnd(area, st, () => lsNumbers(area, lvl), 'Brojevi se na nemačkom čitaju „naopako” (vierundzwanzig = 4 i 20) – zato ih treba vežbati na sluh.');
    const t = numTask(lvl);
    typeTask(area, lCounter(i, n, 'Upiši ciframa: ' + t.hint), {
      say: t.say, placeholder: t.hint,
      check: v => {
        const ok = !!v && t.ok(v);
        return { ok, html: (ok ? '✅ Tačno! ' : '❌ Tačno: ') + `<b>${esc(t.ans)}</b><span class="ex-exp muted">„${esc(cap(t.say))}” ${sayBtn(t.say)}</span>` };
      }
    }, ok => { if (ok === null) { i++; show(); } else st[ok ? 'ok' : 'bad']++; });
  };
  show();
}

/* 5) Shadowing: čuješ, ponoviš naglas, pa proveriš tekst */
function lsShadow(area, pool) {
  const ses = shuffle(pool).slice(0, 10); let i = 0;
  const show = () => {
    if (i >= ses.length) {
      area.innerHTML = `<div class="card result"><div class="big">🗣️</div><h2 class="u17">Bravo!</h2><div class="muted">Ponovila si ${ses.length} rečenica naglas. To je najbrži put do tečnog govora.</div><div class="u21 row"><button class="btn primary" id="again">Još jednom → <kbd>Enter</kbd></button></div></div>`;
      $('#again').onclick = () => lsShadow(area, pool);
      keyHandler = e => { if (e.key === 'Enter') lsShadow(area, pool); };
      return;
    }
    const it = ses[i]; let shown = false;
    area.innerHTML = `${lCounter(i, ses.length, 'Slušaj i ponovi naglas – oponašaj melodiju')}
      <div class="card write-card listen">${lPlayer()}
        <div class="u37 muted small">Značenje:</div>
        <div class="u38">${esc(it.sr)}</div>
        <div id="ltext" class="ltext"></div>
        <div class="u21 row"><button class="btn" id="lshow">👀 Prikaži tekst <kbd>Space</kbd></button><button class="btn primary" id="lnx">Dalje → <kbd>Enter</kbd></button></div>
      </div>
      <div class="box tip small"><b>💡 Kako:</b> 1) slušaj, 2) pusti ponovo i govori <i>istovremeno</i> sa glasom, 3) pogledaj tekst i ponovi još jednom sama. Ne brini o savršenom izgovoru – važni su ritam i melodija.</div>`;
    const play = bindPlayer(it.de);
    const reveal = () => { if (shown) return; shown = true; $('#ltext').innerHTML = `<b>${esc(it.de)}</b>`; $('#lshow').style.display = 'none'; };
    const next = () => { activity('listen'); i++; show(); };
    $('#lshow').onclick = reveal; $('#lnx').onclick = next;
    keyHandler = e => {
      if (e.key === 'Escape') play(L_RATE);
      else if (e.key === ' ') { e.preventDefault(); reveal(); }
      else if (e.key === 'Enter') { e.preventDefault(); next(); }
    };
  };
  show();
}
