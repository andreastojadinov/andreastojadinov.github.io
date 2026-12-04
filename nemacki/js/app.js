'use strict';
/* ============ Osnovno ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const stripTags = s => String(s).replace(/<[^>]+>/g, '');
const LEVELS = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'];
const app = $('#app');
// Širina traka napretka: data-w="45" → width 45% (bez inline stilova, zbog CSP-a)
const applyWidths = root => root.querySelectorAll('[data-w]').forEach(el => { el.style.width = Math.max(0, Math.min(100, parseFloat(el.dataset.w) || 0)) + '%'; });
new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 && (n.matches('[data-w]') ? applyWidths(n.parentNode) : applyWidths(n))))).observe(document.body, { childList: true, subtree: true });
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ============ Čuvanje napretka ============ */
const KEY = 'ucimNemacki.v1';
const DEF = () => ({
  lessons: {}, words: {}, verbs: {}, days: {}, streak: { last: '', count: 0 },
  ui: { gLvl: 'A0', wLvl: 'A0', wTopic: '', wMode: 'cards', dir: 'sr-de', vLvl: 'A1', vMode: 'list', vGuessInf: false },
  theme: ''
});
let S;
try { S = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { S = null; }
if (!S) S = DEF();
{ const d = DEF(); for (const k in d) if (S[k] === undefined) S[k] = d[k]; S.ui = Object.assign(d.ui, S.ui); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } if (typeof syncSave === 'function') syncSave(); }

const fmtDate = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const today = () => fmtDate(new Date());
const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return fmtDate(d); };
function activity(kind, n = 1) {
  const t = today();
  const d = S.days[t] || (S.days[t] = { cards: 0, lessons: 0, verbs: 0, answers: 0 });
  d[kind] = (d[kind] || 0) + n;
  if (S.streak.last !== t) {
    S.streak.count = S.streak.last === addDays(-1) ? S.streak.count + 1 : 1;
    S.streak.last = t;
  }
  save();
}
function streakNow() { return (S.streak.last === today() || S.streak.last === addDays(-1)) ? S.streak.count : 0; }

/* ============ Tema ============ */
function applyTheme() {
  if (S.theme) document.documentElement.dataset.theme = S.theme; else delete document.documentElement.dataset.theme;
  const dark = S.theme ? S.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  $('#themeBtn').textContent = dark ? '☀️' : '🌙';
}
$('#themeBtn').onclick = () => {
  const dark = S.theme ? S.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  S.theme = dark ? 'light' : 'dark'; save(); applyTheme();
};
applyTheme();

/* ============ Izgovor (TTS) ============ */
let deVoice = null;
function pickVoice() {
  const vs = speechSynthesis.getVoices();
  deVoice = vs.find(v => /^de[-_]DE/i.test(v.lang) && /natural|online|google/i.test(v.name)) || vs.find(v => /^de[-_]DE/i.test(v.lang)) || vs.find(v => /^de/i.test(v.lang)) || null;
}
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function speak(t, rate = 0.88) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(stripTags(t).replace(/\(.*?\)/g, '').replace(/[|·_]/g, ' '));
  u.lang = 'de-DE'; if (deVoice) u.voice = deVoice; u.rate = rate;
  speechSynthesis.speak(u);
}
const sayBtn = t => `<button class="say" data-say="${esc(stripTags(t))}" title="Izgovori">🔊</button>`;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-say]');
  if (b) { e.stopPropagation(); e.preventDefault(); speak(b.dataset.say); }
}, true);

/* ============ Tastatura za umlaute ============ */
let lastInput = null;
const uml = $('#umlauts');
document.addEventListener('focusin', e => {
  if (e.target.matches('input[type=text]')) { lastInput = e.target; uml.classList.add('show'); }
});
document.addEventListener('focusout', () => setTimeout(() => {
  if (!document.activeElement || !document.activeElement.matches('input[type=text]')) uml.classList.remove('show');
}, 150));
uml.addEventListener('mousedown', e => e.preventDefault());
uml.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !lastInput) return;
  const i = lastInput, s = i.selectionStart ?? i.value.length, en = i.selectionEnd ?? s;
  i.value = i.value.slice(0, s) + b.dataset.ch + i.value.slice(en);
  i.selectionStart = i.selectionEnd = s + 1; i.focus();
  i.dispatchEvent(new Event('input', { bubbles: true }));
});

/* ============ Poređenje odgovora ============ */
function norm(s) {
  return String(s || '').toLowerCase()
    .replace(/[.…!?,;:„“”"'’()]/g, ' ')
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[čć]/g, 'c').replace(/š/g, 's').replace(/ž/g, 'z').replace(/đ/g, 'dj')
    .replace(/\s+/g, ' ').trim();
}
const same = (a, b) => norm(a) === norm(b);
// … u kartici je prazno mesto: moze ostati prazno ili se dopuniti bilo cim.
function sameWord(card, v) {
  if (!/…/.test(card)) return same(card, v);
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = card.split('…').map(norm);
  let re = esc(parts[0]);
  for (const p of parts.slice(1)) re += '( .+)?' + (p ? ' ' + esc(p) : '');
  return new RegExp('^' + re + '$').test(norm(v));
}
function srAlternatives(sr) {
  const base = sr.replace(/\(.*?\)/g, '');
  return [sr, base, ...base.split(/[,;/]/)].map(x => x.trim()).filter(Boolean);
}
function deAlternatives(de) { return de.split(' / ').map(x => x.replace(/\(.*?\)/g, '').trim()).filter(Boolean); }

/* ============ Članovi i boje ============ */
function colorArt(de) {
  return esc(de).replace(/(^|\/ )(der|die|das)\b/g, (m, p, a) => `${p}<span class="art-${a}">${a}</span>`);
}
function nounParts(de) {
  const m = /^(der|die|das) (.+)$/.exec(de);
  if (!m || de.includes(' / ') || /\(Pl\.?\)/.test(de)) return null;
  return { art: m[1], noun: m[2] };
}

/* ============ Ruter ============ */
let keyHandler = null;
document.addEventListener('keydown', e => { if (keyHandler) keyHandler(e); });
function route() {
  keyHandler = null;
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  const h = location.hash.replace(/^#\/?/, '');
  const [a, ...rest] = h.split('/');
  const b = rest.length ? decodeURIComponent(rest.join('/')) : '';
  $$('#nav a').forEach(x => x.classList.toggle('active', x.dataset.r === (a || 'home')));
  window.scrollTo(0, 0);
  if (a === 'gramatika') b ? viewLesson(b) : viewGrammar();
  else if (a === 'reci') viewWords();
  else if (a === 'glagoli') b ? viewVerb(b) : viewVerbs();
  else if (a === 'slusanje') viewListen();
  else viewHome();
}
window.addEventListener('hashchange', route);

/* ============ POČETNA ============ */
function wordsKnown(list) { return list.filter(w => (S.words[w.key]?.box || 0) >= 3).length; }
function viewHome() {
  const t = S.days[today()] || { cards: 0, lessons: 0, verbs: 0, answers: 0 };
  const doneL = GRAMMAR.filter(l => S.lessons[l.id]?.done).length;
  const known = wordsKnown(WORDS);
  const practicedV = VERBS.filter(v => S.verbs[v.id]?.n).length;
  const next = GRAMMAR.find(l => !S.lessons[l.id]?.done);
  const hour = new Date().getHours();
  const greet = hour < 11 ? 'Guten Morgen' : hour < 18 ? 'Guten Tag' : 'Guten Abend';
  const lvlRows = LEVELS.map(L => {
    const ls = GRAMMAR.filter(l => l.lvl === L), ws = WORDS.filter(w => w.lvl === L);
    const pl = ls.length ? Math.round(100 * ls.filter(l => S.lessons[l.id]?.done).length / ls.length) : 0;
    const pw = ws.length ? Math.round(100 * wordsKnown(ws) / ws.length) : 0;
    return `<div class="lvlrow"><span class="lvl">${L}</span><div><div class="bar" title="Gramatika ${pl}%"><i data-w="${pl}"></i></div><div class="u1 bar" title="Reči ${pw}%"><i data-w="${pw}"></i></div></div><span class="muted small">${pl}% · ${pw}%</span></div>`;
  }).join('');
  const goal = (v, g) => `${Math.min(v, g)}/${g} ${v >= g ? '✅' : ''}`;

  app.innerHTML = `
  <div class="hero">
    <div><h1>${greet}! 👋</h1><div class="muted">Mali koraci svaki dan – to je tajna. Los geht's!</div></div>
    <div class="streak">🔥 <span class="stat-big">${streakNow()}</span><span>${streakNow() === 1 ? 'dan' : 'dana'} zaredom</span></div>
  </div>
  <div class="grid g3">
    <div class="card stat"><div class="muted small">GRAMATIKA</div><div class="stat-big">${doneL}<span class="u2 muted"> / ${GRAMMAR.length}</span></div><div class="bar"><i data-w="${100 * doneL / Math.max(1, GRAMMAR.length)}"></i></div><div class="small muted">završenih lekcija</div></div>
    <div class="card stat"><div class="muted small">REČI</div><div class="stat-big">${known}<span class="u2 muted"> / ${WORDS.length}</span></div><div class="bar"><i data-w="${100 * known / Math.max(1, WORDS.length)}"></i></div><div class="small muted">naučenih reči (3+ puta tačno)</div></div>
    <div class="card stat"><div class="muted small">GLAGOLI</div><div class="stat-big">${practicedV}<span class="u2 muted"> / ${VERBS.length}</span></div><div class="bar"><i data-w="${100 * practicedV / Math.max(1, VERBS.length)}"></i></div><div class="small muted">vežbanih glagola</div></div>
  </div>

  <div class="u3 grid g2">
    <div class="card">
      <h2 class="u4">🎯 Današnji cilj</h2>
      <div class="u5 lvlrow"><span>📚 1 lekcija gramatike</span><b>${goal(t.lessons, 1)}</b></div>
      <div class="u5 lvlrow"><span>🃏 40 kartica reči</span><b>${goal(t.cards, 40)}</b></div>
      <div class="u5 lvlrow"><span>🔁 10 glagola</span><b>${goal(t.verbs, 10)}</b></div>
      <div class="u5 lvlrow"><span>🎧 10 vežbi slušanja</span><b>${goal(t.listen || 0, 10)}</b></div>
      <div class="u6 row">
        ${next ? `<a class="btn primary" href="#/gramatika/${next.id}">Nastavi: ${esc(next.t)} →</a>` : '<span>Sve lekcije završene! 🎉</span>'}
      </div>
    </div>
    <div class="card">
      <h2 class="u4">📈 Napredak po nivoima</h2>
      <div class="u7 small muted">gornja traka = gramatika, donja = reči</div>
      ${lvlRows}
    </div>
  </div>

  ${typeof syncCardHtml === 'function' ? syncCardHtml() : ''}
  <h2>🗓️ Plan za 8 nedelja (intenzivno, ~2 sata dnevno)</h2>
  <div class="tblwrap plan"><table>
    <tr><th>Nedelja</th><th>Gramatika</th><th>Reči i glagoli</th><th>Govor</th></tr>
    <tr><td>1</td><td>Sve A0 + A1 do akuzativa</td><td>A0 reči, prvih 30 glagola</td><td>Predstavi se naglas, ponavljaj za 🔊</td></tr>
    <tr><td>2</td><td>Ostatak A1 (modalni, razdvojni, Perfekt, dativ)</td><td>A1 reči, A1 glagoli + Perfekt</td><td>Opiši svoj dan u Perfektu</td></tr>
    <tr><td>3</td><td>⭐ Predlozi + A2 (povratni, pridevi)</td><td>A2 reči (pola)</td><td>Pričaj o porodici, poslu, stanu</td></tr>
    <tr><td>4</td><td>Ostatak A2 (zavisne rečenice, Futur)</td><td>A2 reči, A2 glagoli</td><td>Telefoniraj „na nemačkom” sa sobom 🙂</td></tr>
    <tr><td>5</td><td>B1: Präteritum, Konjunktiv II, relativne</td><td>B1 reči (pola)</td><td>Serija na nemačkom sa nemačkim titlom</td></tr>
    <tr><td>6</td><td>B1: pasiv, zu-infinitiv, glagoli s predlozima</td><td>B1 reči, B1 glagoli</td><td>Tandem partner / razgovor 2× nedeljno</td></tr>
    <tr><td>7</td><td>B2 (izbor) + modalne čestice</td><td>B2 reči, ponavljanje svega</td><td>Prepričaj vest ili video</td></tr>
    <tr><td>8</td><td>Ponavljanje slabih lekcija</td><td>Samo „Ne znam” kartice</td><td>Što više realnih razgovora</td></tr>
  </table></div>
  <div class="box tip"><b>💡 Kako do tečnog govora brže</b>
    <ul class="u8">
      <li><b>Govori naglas</b> svaki primer iz lekcija – klikni 🔊 i ponovi (tzv. <i>shadowing</i>).</li>
      <li>Imenice uči <b>uvek sa članom</b>: plava = <span class="art-der">der</span>, crvena = <span class="art-die">die</span>, zelena = <span class="art-das">das</span>.</li>
      <li>Kartice ponavljaj svaki dan – sistem sam vraća reči koje ne znaš (raspoređeno ponavljanje).</li>
      <li>Pričaj sama sa sobom: opisuj šta radiš („Jetzt koche ich Kaffee…”).</li>
      <li>Realno: za 2 meseca intenzivnog rada možeš da se sporazumevaš o svakodnevnim temama (A2–B1). Ključ je <b>svakodnevnost</b>.</li>
    </ul>
  </div>

  <h2>💾 Rezervna kopija napretka</h2>
  <div class="card"><div class="u9 muted small">Povremeno napravi rezervnu kopiju (fajl). Sa nje možeš i da preneseš napredak sa laptopa na sajt: ovde „Sačuvaj kopiju”, a na sajtu „Učitaj kopiju”.</div>
    <div class="row"><button class="btn" id="exp">⬇️ Sačuvaj kopiju</button><label class="btn">⬆️ Učitaj kopiju<input type="file" id="imp" accept=".json" hidden></label><span class="spacer"></span><button class="btn ghost" id="rst">Obriši sav napredak</button></div>
  </div>`;

  if (typeof bindSyncCard === 'function') bindSyncCard();
  $('#exp').onclick = () => {
    const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `ucim-nemacki-${today()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  $('#imp').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    f.text().then(txt => {
      try { const d = JSON.parse(txt); if (!d.lessons || !d.words) throw 0; S = Object.assign(DEF(), d); save(); applyTheme(); alert('Napredak je učitan ✅'); route(); }
      catch (err) { alert('Ovo nije ispravan fajl sa napretkom.'); }
    });
  };
  $('#rst').onclick = () => { if (confirm('Sigurno želiš da obrišeš SAV napredak? Ovo ne može da se vrati.')) { S = DEF(); save(); route(); } };
}

/* ============ GRAMATIKA – lista ============ */
function viewGrammar() {
  const L = S.ui.gLvl;
  const list = GRAMMAR.filter(l => l.lvl === L);
  const star = GRAMMAR.find(l => l.star);
  app.innerHTML = `
    <h1>Gramatika</h1>
    <div class="muted">Svaka lekcija ima objašnjenje, savete, izuzetke, mnogo primera i pitanja usput. Klikni 🔊 da čuješ izgovor.</div>
    ${star ? `<a class="u10 card lcard star" href="#/gramatika/${star.id}"><div class="lnum">⭐</div><div><div class="lt">${esc(star.t)} ${S.lessons[star.id]?.done ? '✅' : ''}</div><div class="ld">${esc(star.d)}</div></div></a>` : ''}
    <div class="chips">${LEVELS.map(x => {
      const ls = GRAMMAR.filter(l => l.lvl === x); const dn = ls.filter(l => S.lessons[l.id]?.done).length;
      return `<button class="chip ${x === L ? 'active' : ''}" data-l="${x}">${x}<span class="cnt">${dn}/${ls.length}</span></button>`;
    }).join('')}</div>
    <div class="lessons">${list.map(l => {
      const st = S.lessons[l.id]; const n = GRAMMAR.indexOf(l) + 1;
      return `<a class="card lcard ${st?.done ? 'done' : ''}" href="#/gramatika/${l.id}"><div class="lnum">${st?.done ? '✓' : n}</div><div><div class="lt">${esc(l.t)}</div><div class="ld">${esc(l.d || '')}</div>${st?.done ? `<div class="u11 small">Rezultat: ${st.score}/${st.total}</div>` : ''}</div></a>`;
    }).join('') || '<div class="empty">Nema lekcija za ovaj nivo.</div>'}</div>`;
  $$('.chip', app).forEach(c => c.onclick = () => { S.ui.gLvl = c.dataset.l; save(); viewGrammar(); });
}

/* ============ GRAMATIKA – lekcija ============ */
function renderBlock(b, i) {
  switch (b.t) {
    case 'p': return `<div class="p">${b.h}</div>`;
    case 'h': return `<h3>${b.h}</h3>`;
    case 'table': return `<div class="tblwrap"><table><thead><tr>${b.head.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    case 'ex': return `<ul class="ex">${b.items.map(([de, sr]) => `<li>${sayBtn(de)}<span class="de">${de}</span><span class="sr">${sr || ''}</span></li>`).join('')}</ul>`;
    case 'tip': return `<div class="box tip"><b>💡 Savet</b>${b.h}</div>`;
    case 'warn': return `<div class="box warn"><b>⚠️ Pazi – izuzetak</b>${b.h}</div>`;
    case 'note': return `<div class="box note">${b.h}</div>`;
    case 'mc': return `<div class="q" data-i="${i}"><div class="qq">❓ ${b.q}</div><div class="opts">${b.o.map((o, k) => `<button class="opt" data-k="${k}">${o}</button>`).join('')}</div><div class="fb"></div></div>`;
    case 'fill': return `<div class="q" data-i="${i}"><div class="qq">✏️ ${b.q}</div><div class="row"><input class="u12" type="text" autocomplete="off" spellcheck="false"><button class="btn chk">Proveri</button></div><div class="fb"></div></div>`;
    case 'order': return `<div class="q order" data-i="${i}"><div class="qq">🧩 Složi rečenicu: <i>${b.sr}</i></div><div class="built"></div><div class="pool">${shuffle(b.w.map((w, k) => [w, k])).map(([w, k]) => `<button class="tok" data-k="${k}">${esc(w)}</button>`).join('')}</div><div class="row"><button class="btn chk">Proveri</button><button class="btn ghost rst">Poništi</button></div><div class="fb"></div></div>`;
  }
  return '';
}
const isQ = b => b.t === 'mc' || b.t === 'fill' || b.t === 'order';

function viewLesson(id) {
  const l = GRAMMAR.find(x => x.id === id);
  if (!l) { location.hash = '#/gramatika'; return; }
  S.ui.gLvl = l.lvl; save();
  const idx = GRAMMAR.indexOf(l), prev = GRAMMAR[idx - 1], next = GRAMMAR[idx + 1];
  const qs = l.b.map((b, i) => [b, i]).filter(([b]) => isQ(b));
  const res = {};
  const st = S.lessons[id];
  app.innerHTML = `
    <div class="crumb"><a href="#/gramatika">Gramatika</a> › <span>${l.lvl}</span></div>
    <div class="lhead"><h1 class="u13">${esc(l.t)}</h1><span class="lvl">${l.lvl}</span>${st?.done ? `<span class="pill h">✓ završeno ${st.score}/${st.total}</span>` : ''}</div>
    <div class="u14 muted">${esc(l.d || '')}</div>
    <div class="lprog"><div class="row small muted"><span id="qcount">Pitanja: 0/${qs.length}</span></div><div class="bar"><i id="qbar" data-w="0"></i></div></div>
    <div class="lesson">${l.b.map(renderBlock).join('')}</div>
    <div id="lres"></div>
    <div class="navl">${prev ? `<a class="btn" href="#/gramatika/${prev.id}">← ${esc(prev.t)}</a>` : '<span></span>'}${next ? `<a class="btn primary" href="#/gramatika/${next.id}">${esc(next.t)} →</a>` : ''}</div>`;

  const update = () => {
    const n = Object.keys(res).length;
    $('#qcount').textContent = `Pitanja: ${n}/${qs.length}`;
    $('#qbar').style.width = (qs.length ? 100 * n / qs.length : 100) + '%';
    if (n === qs.length && qs.length) {
      const score = Object.values(res).filter(Boolean).length;
      const prevBest = S.lessons[id];
      const firstTime = !prevBest?.done;
      S.lessons[id] = { done: true, score: Math.max(score, prevBest?.score || 0), total: qs.length, last: score, date: today() };
      if (firstTime) activity('lessons'); else save();
      const pct = score / qs.length;
      $('#lres').innerHTML = `<div class="card result"><div class="big">${score}/${qs.length}</div><div>${pct === 1 ? 'Perfekt! Sehr gut! 🏆' : pct >= .8 ? 'Super gemacht! 👏' : pct >= .5 ? 'Gut! Ponovi još jednom delove gde si grešila. 💪' : 'Nije loše za početak – pročitaj lekciju ponovo i pokušaj još jednom. 🌱'}</div><div class="u15 row"><button class="btn" id="again">↻ Ponovi pitanja</button>${next ? `<a class="btn primary" href="#/gramatika/${next.id}">Sledeća lekcija →</a>` : ''}</div></div>`;
      $('#again').onclick = () => viewLesson(id);
    }
  };
  const mark = (q, ok, b, given) => {
    const i = +q.dataset.i;
    if (i in res) return;
    res[i] = ok; activity('answers');
    q.classList.add('done');
    const fb = $('.fb', q);
    fb.className = 'fb ' + (ok ? 'okk' : 'nok');
    let correct = '';
    if (b.t === 'fill') correct = b.a[0];
    if (b.t === 'order') correct = b.w.join(' ');
    fb.innerHTML = (ok ? '✅ Tačno!' : '❌ Netačno.' + (correct ? ` Tačno je: <b>${esc(correct)}</b>` : '')) + (b.e ? `<span class="ex-exp">${b.e}</span>` : '');
    update();
  };
  app.querySelector('.lesson').addEventListener('click', e => {
    const q = e.target.closest('.q'); if (!q) return;
    const b = l.b[+q.dataset.i];
    if (b.t === 'mc') {
      const o = e.target.closest('.opt'); if (!o || o.disabled) return;
      const k = +o.dataset.k;
      $$('.opt', q).forEach(x => { x.disabled = true; if (+x.dataset.k === b.a) x.classList.add('right'); });
      if (k !== b.a) o.classList.add('wrong');
      mark(q, k === b.a, b);
    } else if (b.t === 'fill') {
      if (e.target.closest('.chk')) checkFill(q, b);
    } else if (b.t === 'order') {
      if (q.classList.contains('done')) return;
      const tok = e.target.closest('.tok');
      if (tok) { (tok.parentElement.classList.contains('pool') ? $('.built', q) : $('.pool', q)).appendChild(tok); return; }
      if (e.target.closest('.rst')) { $$('.built .tok', q).forEach(t => $('.pool', q).appendChild(t)); return; }
      if (e.target.closest('.chk')) {
        const built = $$('.built .tok', q).map(t => t.textContent);
        if (built.length < b.w.length) { $('.fb', q).className = 'fb nok'; $('.fb', q).textContent = 'Iskoristi sve reči.'; return; }
        const s = built.join(' ');
        const ok = [b.w.join(' '), ...b.alts].some(x => same(x, s));
        $$('.tok', q).forEach(t => t.disabled = true);
        mark(q, ok, b);
      }
    }
  });
  const checkFill = (q, b) => {
    const inp = $('input', q); if (q.classList.contains('done')) return;
    if (!inp.value.trim()) { inp.focus(); return; }
    const ok = b.a.some(a => same(a, inp.value));
    inp.classList.add(ok ? 'right' : 'wrong'); inp.disabled = true; $('.chk', q).disabled = true;
    mark(q, ok, b);
  };
  app.querySelector('.lesson').addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.matches('.q input')) { const q = e.target.closest('.q'); checkFill(q, l.b[+q.dataset.i]); }
  });
  update();
}

/* ============ REČI ============ */
function wordState(w) { return S.words[w.key] || null; }
function grade(w, q) {
  const s = S.words[w.key] || { box: 0, next: '', r: 0, f: 0 };
  if (q === 0) { s.box = 0; s.f++; }
  else if (q === 1) { s.box = Math.max(1, s.box); s.r++; }
  else { s.box = Math.min(5, s.box + 1); s.r++; }
  const iv = [0, 1, 2, 4, 8, 16][s.box];
  s.next = q === 0 ? today() : addDays(iv);
  S.words[w.key] = s;
  activity('cards');
}
function buildSession(list, n = 20) {
  const t = today();
  const due = [], fresh = [], rest = [];
  list.forEach(w => { const s = wordState(w); if (!s) fresh.push(w); else if (s.next <= t) due.push(w); else rest.push(w); });
  rest.sort((a, b) => (wordState(a).box - wordState(b).box));
  return [...shuffle(due), ...shuffle(fresh), ...rest].slice(0, n);
}
const boxDots = w => { const b = wordState(w)?.box || 0; return `<span class="boxdots" title="Nivo znanja ${b}/5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= b ? 'on' : ''}"></i>`).join('')}</span>`; };

function viewWords() {
  const u = S.ui;
  const lvlWords = u.wLvl === 'ALL' ? WORDS : WORDS.filter(w => w.lvl === u.wLvl);
  const topics = [...new Set(lvlWords.map(w => w.topic))];
  if (u.wTopic && !topics.includes(u.wTopic)) u.wTopic = '';
  const list = u.wTopic ? lvlWords.filter(w => w.topic === u.wTopic) : lvlWords;
  const modes = [['cards', '🃏 Kartice'], ['write', '✍️ Pisanje'], ['art', '🎨 der/die/das'], ['list', '📋 Lista']];
  app.innerHTML = `
    <h1>Reči</h1>
    <div class="chips">${[...LEVELS, 'ALL'].map(x => {
      const ws = x === 'ALL' ? WORDS : WORDS.filter(w => w.lvl === x);
      return `<button class="chip ${x === u.wLvl ? 'active' : ''}" data-l="${x}">${x === 'ALL' ? 'Sve' : x}<span class="cnt">${wordsKnown(ws)}/${ws.length}</span></button>`;
    }).join('')}</div>
    <div class="u16 row">
      <select id="topic"><option value="">Sve teme (${lvlWords.length})</option>${topics.map(t => `<option ${t === u.wTopic ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>
      <div class="tabs" id="modes">${modes.map(([k, n]) => `<button data-m="${k}" class="${u.wMode === k ? 'active' : ''}">${n}</button>`).join('')}</div>
      <span class="spacer"></span>
      ${u.wMode === 'cards' || u.wMode === 'write' ? `<button class="btn" id="dir">${u.dir === 'sr-de' ? '⇄ srpski → nemački' : '⇄ nemački → srpski'}</button>` : ''}
    </div>
    <div id="warea"></div>`;
  $$('.chip', app).forEach(c => c.onclick = () => { u.wLvl = c.dataset.l; u.wTopic = ''; save(); viewWords(); });
  $('#topic').onchange = e => { u.wTopic = e.target.value; save(); viewWords(); };
  $$('#modes button').forEach(b => b.onclick = () => { u.wMode = b.dataset.m; save(); viewWords(); });
  if ($('#dir')) $('#dir').onclick = () => { u.dir = u.dir === 'sr-de' ? 'de-sr' : 'sr-de'; save(); viewWords(); };
  const area = $('#warea');
  if (!list.length) { area.innerHTML = '<div class="empty">Nema reči.</div>'; return; }
  ({ cards: wordCards, write: wordWrite, art: wordArticles, list: wordList })[u.wMode](area, list);
}

function deFace(w) {
  return `<div class="w">${colorArt(w.de)}</div>${w.pl ? `<div class="sub">${/^(die|der|das) /.test(w.pl) || w.pl.startsWith('-') ? 'množina: ' : ''}${colorArt(w.pl)}</div>` : ''}`;
}
function sessionEnd(area, stats, again) {
  area.innerHTML = `<div class="card result"><div class="big">🎉</div><h2 class="u17">Runda završena!</h2><div>Znam: <b class="u18">${stats.ok}</b> · Teško: <b>${stats.hard || 0}</b> · Ne znam: <b class="u19">${stats.bad}</b></div><div class="u20 muted small">Reči koje ne znaš vraćaju se brže – zato ih ponavljaj svaki dan.</div><div class="u21 row"><button class="btn primary" id="again">Nova runda →</button></div></div>`;
  $('#again').onclick = again;
  keyHandler = e => { if (e.key === 'Enter') again(); };
}

function wordCards(area, list) {
  const ses = buildSession(list, 20); let i = 0; const stats = { ok: 0, hard: 0, bad: 0 };
  const dir = S.ui.dir;
  const show = () => {
    if (i >= ses.length) return sessionEnd(area, stats, () => wordCards(area, list));
    const w = ses[i];
    const srFace = `<div class="w">${esc(w.sr)}</div>`;
    area.innerHTML = `
      <div class="counter">${i + 1} / ${ses.length} · ${esc(w.topic)} ${boxDots(w)}</div>
      <div class="fc-wrap"><div class="fc" id="fc">
        <div class="face front"><span class="tag">${dir === 'sr-de' ? 'srpski' : 'nemački'}</span>${dir === 'sr-de' ? srFace : deFace(w) + `<div class="u22">${sayBtn(w.de)}</div>`}<div class="hint">klikni ili <kbd>razmak</kbd> da okreneš</div></div>
        <div class="face back"><span class="tag">${dir === 'sr-de' ? 'nemački' : 'srpski'}</span>${dir === 'sr-de' ? deFace(w) : srFace}<div class="u22">${sayBtn(w.de)}</div></div>
      </div></div>
      <div class="grade invis" id="grade">
        <button class="btn bad" data-q="0">✗ Ne znam <kbd>1</kbd></button>
        <button class="btn gold" data-q="1">~ Teško <kbd>2</kbd></button>
        <button class="btn ok" data-q="2">✓ Znam <kbd>3</kbd></button>
      </div>`;
    const fc = $('#fc');
    const flip = () => { fc.classList.toggle('flip'); $('#grade').classList.remove('invis'); if (fc.classList.contains('flip') && dir === 'sr-de') speak(w.de); };
    fc.onclick = flip;
    const g = q => { grade(w, q); stats[['bad', 'hard', 'ok'][q]]++; i++; show(); };
    $$('#grade button').forEach(b => b.onclick = () => g(+b.dataset.q));
    keyHandler = e => {
      if (e.target.matches('input,select')) return;
      if (e.key === ' ') { e.preventDefault(); flip(); }
      else if (fc.classList.contains('flip') && ['1', '2', '3'].includes(e.key)) g(+e.key - 1);
    };
  };
  show();
}

function wordWrite(area, list) {
  const ses = buildSession(list, 15); let i = 0; const stats = { ok: 0, bad: 0 };
  const dir = S.ui.dir;
  const show = () => {
    if (i >= ses.length) return sessionEnd(area, stats, () => wordWrite(area, list));
    const w = ses[i]; let checked = false;
    const isNoun = !!nounParts(deAlternatives(w.de)[0]);
    area.innerHTML = `
      <div class="counter">${i + 1} / ${ses.length} · ${esc(w.topic)} ${boxDots(w)}</div>
      <div class="card write-card">
        <div class="muted small">${dir === 'sr-de' ? 'Napiši na nemačkom' + (isNoun ? ' <b>(sa članom!)</b>' : '') : 'Napiši na srpskom'}</div>
        <div class="w">${dir === 'sr-de' ? esc(w.sr) : colorArt(w.de) + ' ' + sayBtn(w.de)}</div>
        <input type="text" id="ans" autocomplete="off" spellcheck="false" placeholder="${dir === 'sr-de' ? (isNoun ? 'npr. der Tisch' : 'nemački…') : 'srpski…'}">
        <div class="u6 fb" id="wfb"></div>
        <div class="u15 row"><button class="btn primary" id="chk">Proveri <kbd>Enter</kbd></button><button class="btn ghost" id="skip">Ne znam</button></div>
      </div>`;
    const inp = $('#ans'); inp.focus();
    const check = (giveUp) => {
      if (checked) { i++; show(); return; }
      const v = inp.value.trim(); if (!v && !giveUp) return;
      checked = true;
      let ok, msg = '';
      if (dir === 'sr-de') {
        const alts = deAlternatives(w.de);
        ok = !giveUp && alts.some(a => sameWord(a, v));
        if (!ok && !giveUp && isNoun && alts.some(a => same(nounParts(a)?.noun || '', v))) msg = ' Fali član!';
        else if (!ok && !giveUp && isNoun) {
          const np = alts.map(nounParts).find(Boolean);
          const m = /^(der|die|das) (.+)$/.exec(v.trim());
          if (np && m && same(m[2], np.noun)) msg = ` Pogrešan član – <span class="art-${np.art}">${np.art}</span>, ne ${esc(m[1])}.`;
        }
      } else {
        ok = !giveUp && srAlternatives(w.sr).some(a => sameWord(a, v));
      }
      inp.classList.add(ok ? 'right' : 'wrong'); inp.disabled = true;
      const fb = $('#wfb');
      fb.className = 'fb ' + (ok ? 'okk' : 'nok');
      fb.innerHTML = (ok ? '✅ Tačno! ' : '❌' + (msg || ' Netačno.') + ' Tačan odgovor: ') + `<b>${dir === 'sr-de' ? colorArt(w.de) : esc(w.sr)}</b>` + (w.pl ? ` <span class="muted">(${colorArt(w.pl)})</span>` : '');
      speak(w.de);
      grade(w, ok ? 2 : 0); stats[ok ? 'ok' : 'bad']++;
      $('#chk').innerHTML = 'Dalje → <kbd>Enter</kbd>'; $('#skip').style.display = 'none';
      $('#chk').focus();
    };
    $('#chk').onclick = () => check(false);
    $('#skip').onclick = () => check(true);
    keyHandler = e => { if (e.key === 'Enter') { e.preventDefault(); check(false); } };
  };
  show();
}

function wordArticles(area, list) {
  const nouns = list.map(w => ({ w, np: nounParts(w.de) })).filter(x => x.np);
  if (!nouns.length) { area.innerHTML = '<div class="empty">U ovoj grupi nema imenica.</div>'; return; }
  const ses = shuffle(nouns).slice(0, 20); let i = 0; const stats = { ok: 0, bad: 0 };
  const show = () => {
    if (i >= ses.length) return sessionEnd(area, stats, () => wordArticles(area, list));
    const { w, np } = ses[i]; let done = false;
    area.innerHTML = `
      <div class="counter">${i + 1} / ${ses.length} · Koji je član?</div>
      <div class="card write-card">
        <div class="u23 w">___ ${esc(np.noun)}</div>
        <div class="muted">${esc(w.sr)}</div>
        <div class="art-btns">
          <button class="btn b-der" data-a="der">der <kbd>1</kbd></button>
          <button class="btn b-die" data-a="die">die <kbd>2</kbd></button>
          <button class="btn b-das" data-a="das">das <kbd>3</kbd></button>
        </div>
        <div class="u3 fb" id="afb"></div>
        <div class="u24" id="anext"></div>
      </div>
      <div class="box tip small"><b>💡 Brza pravila</b><span class="art-die">die</span>: -ung, -heit, -keit, -schaft, -ion, -tät, -ie, -ik, većina na -e · <span class="art-das">das</span>: -chen, -lein, -um, -ment, glagoli kao imenice (das Essen) · <span class="art-der">der</span>: -er (osoba), -ling, -ismus, -or, dani, meseci, godišnja doba, strane sveta</div>`;
    const pick = a => {
      if (done) { i++; show(); return; } done = true;
      const ok = a === np.art;
      $$('.art-btns button').forEach(b => { b.disabled = true; if (b.dataset.a === np.art) b.classList.add(np.art === 'der' ? 'btn' : 'btn'); });
      $('#afb').className = 'fb ' + (ok ? 'okk' : 'nok');
      $('#afb').innerHTML = (ok ? '✅ Richtig! ' : '❌ Falsch. ') + `<b>${colorArt(w.de)}</b>` + (w.pl ? ` · množina: ${colorArt(w.pl)}` : '');
      speak(w.de); stats[ok ? 'ok' : 'bad']++; activity('cards');
      $('#anext').innerHTML = '<button class="btn primary" id="nx">Dalje → <kbd>Enter</kbd></button>';
      $('#nx').onclick = () => { i++; show(); };
    };
    $$('.art-btns button').forEach(b => b.onclick = () => pick(b.dataset.a));
    keyHandler = e => {
      if (!done && ['1', '2', '3'].includes(e.key)) pick(['der', 'die', 'das'][+e.key - 1]);
      else if (done && e.key === 'Enter') { i++; show(); }
    };
  };
  show();
}

function wordList(area, list) {
  area.innerHTML = `<div class="u9 row"><input class="u25" type="text" id="wq" placeholder="Pretraži…"></div>
    <div class="tblwrap"><table><thead><tr><th></th><th>Nemački</th><th>Množina / napomena</th><th>Srpski</th><th>Znanje</th></tr></thead><tbody id="wtb"></tbody></table></div>`;
  const draw = () => {
    const q = norm($('#wq').value);
    $('#wtb').innerHTML = list.filter(w => !q || norm(w.de + ' ' + w.sr).includes(q)).map(w =>
      `<tr><td>${sayBtn(w.de)}</td><td><b>${colorArt(w.de)}</b></td><td class="muted">${colorArt(w.pl)}</td><td>${esc(w.sr)}</td><td>${boxDots(w)}</td></tr>`).join('');
  };
  $('#wq').oninput = draw; draw();
}

/* ============ GLAGOLI – konjugacija ============ */
const PRON = ['ich', 'du', 'er/sie/es', 'wir', 'ihr', 'sie/Sie'];
const SEIN = ['bin', 'bist', 'ist', 'sind', 'seid', 'sind'];
const HABEN = ['habe', 'hast', 'hat', 'haben', 'habt', 'haben'];
const WERDEN = ['werde', 'wirst', 'wird', 'werden', 'werdet', 'werden'];
const REFL_A = ['mich', 'dich', 'sich', 'uns', 'euch', 'sich'];
const REFL_D = ['mir', 'dir', 'sich', 'uns', 'euch', 'sich'];
const TENSES = [['praes', 'Präsens (sadašnje)'], ['praet', 'Präteritum (prošlo – pisano)'], ['perf', 'Perfekt (prošlo – govorno)'], ['fut', 'Futur I (buduće)']];

function parseVerb(inf) {
  let s = inf, refl = null;
  if (s.startsWith('sich(D) ')) { refl = REFL_D; s = s.slice(8); }
  else if (s.startsWith('sich ')) { refl = REFL_A; s = s.slice(5); }
  let sep = '';
  if (s.includes('·')) [sep, s] = s.split('·');
  return { refl, sep, base: s };
}
function stemOf(base) {
  const elr = /(el|er)n$/.test(base);
  const stem = elr ? base.slice(0, -1) : base.slice(0, -2);
  const ins = /[dt]$/.test(stem) || /(?:[bdfgkpt]|ch)[mn]$/.test(stem);
  return { stem, elr, ins };
}
function presentForms(base, ov) {
  if (ov && ov.length === 6) return ov;
  const { stem, elr, ins } = stemOf(base);
  const sib = /(s|ß|z|x)$/.test(stem);
  const ich = elr && stem.endsWith('el') ? stem.slice(0, -2) + 'le' : stem + 'e';
  const du = stem + (ins ? 'est' : sib ? 't' : 'st');
  const er = stem + (ins ? 'et' : 't');
  const wir = elr ? stem + 'n' : stem + 'en';
  const f = [ich, du, er, wir, er, wir];
  if (ov && ov.length === 2) { f[1] = ov[0]; f[2] = ov[1]; }
  return f;
}
function praetForms(base, pt) {
  if (!pt) { const { stem, ins } = stemOf(base); pt = stem + (ins ? 'ete' : 'te'); }
  if (pt.endsWith('e')) return [pt, pt + 'st', pt, pt + 'n', pt + 't', pt + 'n'];
  const e1 = /(s|ß|z|x|t|d)$/.test(pt) ? 'est' : 'st';
  const e2 = /(t|d)$/.test(pt) ? 'et' : 't';
  return [pt, pt + e1, pt, pt + 'en', pt + e2, pt + 'en'];
}
function partizip(v) {
  if (v.p2) return v.p2;
  const { sep, base } = parseVerb(v.inf);
  const { stem, ins } = stemOf(base);
  const end = ins ? 'et' : 't';
  if (/ieren$/.test(base) || /^(be|ge|er|ver|zer|ent|emp|miss)/.test(base)) return sep + stem + end;
  return sep + 'ge' + stem + end;
}
function ptBase(v) { return praetForms(parseVerb(v.inf).base, v.pt)[0]; }
function plainInf(v) { const { sep, base } = parseVerb(v.inf); return sep + base; }
function conj(v, tense) {
  const { refl, sep, base } = parseVerb(v.inf);
  const R = i => refl ? ' ' + refl[i] : '';
  const SP = sep ? ' ' + sep : '';
  if (tense === 'praes') return presentForms(base, v.pres).map((x, i) => x + R(i) + SP);
  if (tense === 'praet') return praetForms(base, v.pt).map((x, i) => x + R(i) + SP);
  if (tense === 'perf') {
    const p2 = partizip(v);
    const aux = v.aux === 's' ? [SEIN] : v.aux === 'hs' ? [SEIN, HABEN] : [HABEN];
    return PRON.map((_, i) => aux.map(a => a[i] + R(i) + ' ' + p2).join(' / '));
  }
  if (tense === 'fut') return WERDEN.map((w, i) => w + R(i) + ' ' + plainInf(v));
}
const auxLabel = v => v.aux === 's' ? '<span class="pill s">sein</span>' : v.aux === 'hs' ? '<span class="pill s">sein</span> / <span class="pill h">haben</span>' : '<span class="pill h">haben</span>';
const perfEr = v => conj(v, 'perf')[2];
function markVerb(v, n = 1) { const s = S.verbs[v.id] || { n: 0 }; s.n += n; s.last = today(); S.verbs[v.id] = s; activity('verbs'); }

/* ============ GLAGOLI – lista ============ */
function viewVerbs() {
  const u = S.ui;
  if (u.vMode === 'conj') { u.vMode = 'list'; save(); } // konjugacija se više ne pamti kao režim
  const list = u.vLvl === 'ALL' ? VERBS : VERBS.filter(v => v.lvl === u.vLvl);
  const modes = [['list', '📋 Lista'], ['quick', '⚡ Brzi test (3 oblika)'], ['conj', '🔁 Konjugacija']];
  app.innerHTML = `
    <h1>Glagoli</h1>
    <div class="muted">Za svaki glagol: značenje, Präteritum, Perfekt (sa <b>haben</b> ili <b>sein</b>) i promena po licima.</div>
    <div class="chips">${[...LEVELS, 'ALL'].map(x => {
      const vs = x === 'ALL' ? VERBS : VERBS.filter(v => v.lvl === x);
      return `<button class="chip ${x === u.vLvl ? 'active' : ''}" data-l="${x}">${x === 'ALL' ? 'Svi' : x}<span class="cnt">${vs.filter(v => S.verbs[v.id]?.n).length}/${vs.length}</span></button>`;
    }).join('')}</div>
    <div class="u26 row"><div class="tabs" id="vmodes">${modes.map(([k, n]) => `<button data-m="${k}" class="${u.vMode === k ? 'active' : ''}">${n}</button>`).join('')}</div></div>
    <div id="varea"></div>`;
  $$('.chip', app).forEach(c => c.onclick = () => { u.vLvl = c.dataset.l; save(); viewVerbs(); });
  $$('#vmodes button').forEach(b => b.onclick = () => {
    if (b.dataset.m === 'conj') { // samo otvori nasumičan glagol, ne pamti kao režim
      if (!list.length) return;
      const v = list[Math.floor(Math.random() * list.length)];
      location.hash = '#/glagoli/' + encodeURIComponent(v.id) + '?r'; return;
    }
    u.vMode = b.dataset.m; save(); viewVerbs();
  });
  const area = $('#varea');
  if (!list.length) { area.innerHTML = '<div class="empty">Nema glagola za ovaj nivo.</div>'; return; }
  if (u.vMode === 'quick') return verbQuick(area, list);
  area.innerHTML = `
    <div class="box note small"><b>Kako čitati:</b> <span class="pill s">sein</span> = Perfekt sa „sein” (kretanje / promena stanja), <span class="pill h">haben</span> = Perfekt sa „haben” (većina glagola). Klikni na glagol za sve oblike i vežbu po licima.</div>
    <div class="u9 row"><input class="u25" type="text" id="vq" placeholder="Pretraži (nemački ili srpski)…"></div>
    <div class="tblwrap"><table class="vtable"><thead><tr><th>Infinitiv</th><th>Značenje</th><th>Präteritum (er)</th><th>Perfekt (er)</th><th></th></tr></thead><tbody id="vtb"></tbody></table></div>`;
  const draw = () => {
    const q = norm($('#vq').value);
    $('#vtb').innerHTML = list.filter(v => !q || norm(v.id + ' ' + v.sr).includes(q)).map(v =>
      `<tr data-id="${esc(v.id)}"><td>${esc(v.id)}</td><td>${esc(v.sr)}</td><td>${esc(conj(v, 'praet')[2])}</td><td>${esc(perfEr(v))}</td><td>${S.verbs[v.id]?.n ? '✅' : ''}</td></tr>`).join('');
  };
  $('#vq').oninput = draw; draw();
  $('#vtb').onclick = e => { const tr = e.target.closest('tr'); if (tr) location.hash = '#/glagoli/' + encodeURIComponent(tr.dataset.id); };
}

function verbQuick(area, list) {
  let n = 0, ok = 0;
  const show = () => {
    const v = list[Math.floor(Math.random() * list.length)];
    const guess = S.ui.vGuessInf;
    const pr = conj(v, 'praet')[2], pf = perfEr(v);
    area.innerHTML = `
      <div class="u27 row"><label class="small"><input type="checkbox" id="gi" ${guess ? 'checked' : ''}> Prikaži samo srpsko značenje (pogodi i infinitiv)</label><span class="spacer"></span><span class="muted small">Rezultat: ${ok}/${n}</span></div>
      <div class="u28 card write-card">
        <div class="muted small">Značenje</div>
        <div class="u29">${esc(v.sr)}</div>
        ${guess ? '' : `<div class="u30">${esc(v.id)} ${sayBtn(v.id)}</div>`}
        <div class="u31 conj">
          ${guess ? `<span class="pr">Infinitiv</span><input type="text" data-k="inf"><span class="mk"></span>` : ''}
          <span class="pr">Präteritum</span><div class="u32 row"><span class="muted">er</span><input class="u25" type="text" data-k="pt"></div><span class="mk"></span>
          <span class="pr">Perfekt</span><div class="u32 row"><span class="muted">er</span><input class="u25" type="text" data-k="pf" placeholder="hat/ist + particip"></div><span class="mk"></span>
        </div>
        <div class="u6 fb" id="qfb"></div>
        <div class="u3 row"><button class="btn primary" id="qchk">Proveri <kbd>Enter</kbd></button><a class="btn ghost" href="#/glagoli/${encodeURIComponent(v.id)}">Svi oblici</a></div>
      </div>`;
    $('#gi').onchange = e => { S.ui.vGuessInf = e.target.checked; save(); show(); };
    $('input[type=text]', area).focus();
    let checked = false;
    const check = () => {
      if (checked) { show(); return; }
      checked = true;
      const exp = { inf: [v.id], pt: [pr], pf: pf.split(' / ') };
      let all = true;
      $$('input[type=text]', area).forEach(inp => {
        const good = exp[inp.dataset.k].some(x => same(x, inp.value));
        all = all && good;
        inp.classList.add(good ? 'right' : 'wrong'); inp.disabled = true;
        inp.closest('.conj') && (inp.parentElement.classList.contains('row') ? inp.parentElement.nextElementSibling : inp.nextElementSibling).replaceChildren(document.createTextNode(good ? '✅' : '❌'));
      });
      n++; if (all) ok++;
      markVerb(v);
      $('#qfb').className = 'fb ' + (all ? 'okk' : 'nok');
      $('#qfb').innerHTML = `${all ? '✅ Super!' : '❌ Tačni oblici:'} <b>${esc(v.id)} – ${esc(pr)} – ${esc(pf)}</b> ${sayBtn(v.id + ', ' + pr + ', ' + pf)}${v.note ? `<div class="u33 muted small">📝 ${esc(v.note)}</div>` : ''}`;
      $('#qchk').innerHTML = 'Sledeći → <kbd>Enter</kbd>';
    };
    $('#qchk').onclick = check;
    keyHandler = e => { if (e.key === 'Enter') { e.preventDefault(); check(); } };
  };
  show();
}

/* ============ GLAGOLI – detalj ============ */
function viewVerb(idq) {
  const random = idq.endsWith('?r');
  const id = idq.replace(/\?r$/, '');
  const v = VERBS.find(x => x.id === id);
  if (!v) { location.hash = '#/glagoli'; return; }
  let tense = S.ui.vTense || 'praes';
  let mode = 'practice';
  const pool = S.ui.vLvl === 'ALL' ? VERBS : VERBS.filter(x => x.lvl === S.ui.vLvl);
  const nextRandom = () => { const n = pool[Math.floor(Math.random() * pool.length)]; location.hash = '#/glagoli/' + encodeURIComponent(n.id) + '?r'; if (n.id === v.id) route(); };
  const render = () => {
    const forms = conj(v, tense);
    app.innerHTML = `
      <div class="crumb"><a href="#/glagoli">Glagoli</a> › <span>${v.lvl}</span></div>
      <div class="lhead"><h1 class="u13">${esc(v.id)}</h1>${sayBtn(v.id)}<span class="lvl">${v.lvl}</span>${S.verbs[v.id]?.n ? `<span class="pill h">vežbano ${S.verbs[v.id].n}×</span>` : ''}</div>
      <div class="u34">${esc(v.sr)}</div>
      <div class="vinfo">
        <div class="card"><div class="k">Präsens (er)</div><div class="v">${esc(conj(v, 'praes')[2])}</div></div>
        <div class="card"><div class="k">Präteritum (er)</div><div class="v">${esc(conj(v, 'praet')[2])}</div></div>
        <div class="card"><div class="k">Partizip II</div><div class="v">${esc(partizip(v))}</div></div>
        <div class="card"><div class="k">Pomoćni glagol</div><div class="v">${auxLabel(v)}</div></div>
      </div>
      ${v.note ? `<div class="box note">📝 ${esc(v.note)}</div>` : ''}
      ${v.aux === 'hs' ? '<div class="box tip small"><b>💡 sein ili haben?</b>Bez objekta (kretanje) → <b>sein</b>: <i>Ich bin nach Berlin gefahren.</i> Sa objektom u akuzativu → <b>haben</b>: <i>Ich habe das Auto gefahren.</i></div>' : ''}
      <div class="u35 row">
        <div class="tabs" id="tns">${TENSES.map(([k, n]) => `<button data-t="${k}" class="${k === tense ? 'active' : ''}">${n}</button>`).join('')}</div>
      </div>
      ${tense === 'fut' ? '<div class="box tip small"><b>💡 Futur I – jednostavno!</b><b>werden</b> (promenjen po licima) + <b>infinitiv na kraju</b>: Ich werde morgen arbeiten. U govoru se za budućnost često koristi i prezent + vremenska odrednica: <i>Morgen arbeite ich.</i></div>' : ''}
      ${tense === 'perf' ? '<div class="box tip small"><b>💡 Perfekt</b>Upiši pomoćni glagol + particip, npr. <i>habe gemacht</i>. Particip ide na kraj rečenice.</div>' : ''}
      ${tense === 'praet' ? '<div class="box tip small"><b>💡 Präteritum</b>Koristi se uglavnom u pisanom jeziku (knjige, vesti). U govoru samo za <i>sein, haben</i>, modalne glagole i nekoliko čestih (gab, ging, kam, wusste…).</div>' : ''}
      <div class="u9 row"><div class="tabs" id="md"><button data-m="practice" class="${mode === 'practice' ? 'active' : ''}">✍️ Vežbaj</button><button data-m="show" class="${mode === 'show' ? 'active' : ''}">👀 Prikaži</button></div></div>
      <div class="card">
        ${mode === 'practice' ? '<div class="u9 muted small">Upiši oblik bez lične zamenice. Kod povratnih i razdvojnih glagola upiši ceo oblik, npr. <i>freue mich</i>, <i>stehe auf</i>, <i>habe mich gefreut</i>.</div>' : ''}
        <div class="conj">${PRON.map((p, i) => mode === 'show'
          ? `<span class="pr">${p}</span><b>${esc(forms[i])}</b>${sayBtn(p.split('/')[0] + ' ' + forms[i].split(' / ')[0])}`
          : `<span class="pr">${p}</span><input type="text" data-i="${i}" autocomplete="off" spellcheck="false"><span class="mk"></span><div class="ans hide" data-a="${i}"></div>`).join('')}</div>
        ${mode === 'practice' ? `<div class="u3 row"><button class="btn primary" id="vchk">Proveri <kbd>Enter</kbd></button><span id="vres" class="muted"></span></div>` : ''}
      </div>
      <div class="navl"><a class="btn" href="#/glagoli">← Svi glagoli</a><button class="btn primary" id="rnd">🎲 Nasumični glagol${random ? '' : ''}</button></div>`;
    $$('#tns button').forEach(b => b.onclick = () => { tense = b.dataset.t; S.ui.vTense = tense; save(); render(); });
    $$('#md button').forEach(b => b.onclick = () => { mode = b.dataset.m; render(); });
    $('#rnd').onclick = nextRandom;
    if (mode === 'practice') {
      const inputs = $$('.conj input', app);
      inputs[0].focus();
      inputs.forEach((inp, k) => inp.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); if (k < inputs.length - 1 && !inp.disabled) inputs[k + 1].focus(); else $('#vchk').click(); }
      }));
      let checked = false;
      $('#vchk').onclick = () => {
        if (checked) { nextRandom(); return; }
        checked = true;
        let good = 0;
        inputs.forEach(inp => {
          const i = +inp.dataset.i; const alts = forms[i].split(' / ');
          const ok = alts.some(a => same(a, inp.value));
          if (ok) good++;
          inp.classList.add(ok ? 'right' : 'wrong'); inp.disabled = true;
          inp.nextElementSibling.textContent = ok ? '✅' : '❌';
          if (!ok) { const a = $(`.ans[data-a="${i}"]`, app); a.classList.remove('hide'); a.textContent = '→ ' + forms[i]; }
        });
        markVerb(v);
        $('#vres').innerHTML = `<b>${good}/6</b> ${good === 6 ? 'Perfekt! 🏆' : ''}`;
        $('#vchk').innerHTML = 'Sledeći glagol → <kbd>Enter</kbd>';
        $('#vchk').focus();
      };
      keyHandler = e => { if (e.key === 'Enter' && checked && !e.target.matches('input:not(:disabled)')) { e.preventDefault(); nextRandom(); } };
    } else keyHandler = null;
  };
  render();
}

/* ============ Start ============ */
route();
