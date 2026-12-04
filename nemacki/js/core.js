/* Pomoćne funkcije za pisanje sadržaja (lekcije, reči, glagoli). */
window.GRAMMAR = [];
window.WORDS = [];
window.VERBS = [];

function lesson(o) { o.b = o.b.flat(); GRAMMAR.push(o); }

// Blokovi lekcije
function P(h) { return { t: 'p', h }; }
function H(h) { return { t: 'h', h }; }
function TBL(head, ...rows) { return { t: 'table', head: head.split('|'), rows: rows.map(r => r.split('|')) }; }
function EX(...items) { return { t: 'ex', items: items.map(s => s.split(' | ')) }; }
function TIP(h) { return { t: 'tip', h }; }
function WARN(h) { return { t: 'warn', h }; }
function NOTE(h) { return { t: 'note', h }; }
// Pitanje sa ponuđenim odgovorima: opcije razdvojene sa |, a = indeks tačnog
function MC(q, o, a, e) { return { t: 'mc', q, o: o.split('|'), a, e: e || '' }; }
// Dopuni: a = tačni odgovori razdvojeni sa |
function FILL(q, a, e) { return { t: 'fill', q, a: a.split('|'), e: e || '' }; }
// Složi rečenicu: reči u tačnom redu razdvojene sa |, sr = prevod, alts = druge tačne varijante
function ORDER(w, sr, ...alts) { return { t: 'order', w: w.split('|'), sr, alts }; }

// Reči: svaka linija "nemački | srpski | množina/napomena"
function W(lvl, topic, text) {
  text.split('\n').map(l => l.trim()).filter(Boolean).forEach(l => {
    const [de, sr, pl] = l.split('|').map(x => (x || '').trim());
    WORDS.push({ lvl, topic, de, sr, pl: pl || '', key: lvl + '|' + de });
  });
}

// Glagoli: "infinitiv|značenje|preterit|particip II|pomoćni (h/s/hs)|prezent izuzeci|napomena"
// Razdvojni prefiks se piše sa · (npr. auf·stehen). Povratni: "sich ..." ili "sich(D) ..."
function V(lvl, text) {
  text.split('\n').map(l => l.trim()).filter(Boolean).forEach(l => {
    const [inf, sr, pt, p2, aux, pres, note] = l.split('|').map(x => (x || '').trim());
    VERBS.push({
      lvl, inf, sr, pt, p2, aux: aux || 'h',
      pres: pres ? pres.split(',').map(s => s.trim()) : null,
      note: note || '', id: inf.replace('·', '')
    });
  });
}
