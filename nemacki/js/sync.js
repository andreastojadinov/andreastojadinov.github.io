'use strict';
/* ============ Sinhronizacija napretka (Cloudflare Worker) ============
   Radi samo kad je aplikacija otvorena sa sajta (https). Lokalno (file://) sve ostaje kao pre.
   Tajni kod se jednom upiše na svakom uređaju i čuva se samo u tom pregledaču. */
const SYNC_KEY_LS = 'ucimNemacki.sync';
const SYNC_URL = '/nemacki-api/progress';
const syncOn = location.protocol === 'https:' || location.hostname === 'localhost';
let SY = (() => { try { return JSON.parse(localStorage.getItem(SYNC_KEY_LS) || 'null'); } catch (e) { return null; } })() || { key: '', rev: -1, dirty: false };
let syncTimer = null, syncStatus = 'local';
const saveSY = () => { try { localStorage.setItem(SYNC_KEY_LS, JSON.stringify(SY)); } catch (e) { } };
// Kod sme da ima samo slova, cifre, - i _ (kopiranje sa telefona ume da ubaci nevidljive znakove, pa pregledač odbije zahtev)
const cleanKey = k => String(k || '').replace(/[^A-Za-z0-9_-]/g, '');
// Iz nalepljenog teksta izvuci sam kod (ako je uz njega kopiran i okolni tekst): najduža „reč” od 24+ znakova.
// Nevidljivi znakovi (zero-width, word joiner, BOM) se prvo brišu da ne bi presekli kod na dva dela.
const INVISIBLE = new RegExp('[' + String.fromCharCode(0x200B, 0x200C, 0x200D, 0x2060, 0xFEFF) + ']', 'g');
function extractKey(text) {
  const words = String(text || '').replace(INVISIBLE, '').split(/[^A-Za-z0-9_-]+/).filter(w => w.length >= 24);
  return words.length ? words.sort((a, b) => b.length - a.length)[0] : cleanKey(text);
}
let syncErr = '';
if (SY.key && SY.key !== cleanKey(SY.key)) { SY.key = cleanKey(SY.key); saveSY(); }

/* Spajanje dva stanja: za svaku reč/glagol/lekciju ostaje verzija sa više vežbanja. */
function mergeState(local, remote) {
  if (!remote) return local;
  const m = Object.assign(DEF(), remote, local);
  m.ui = Object.assign(DEF().ui, remote.ui, local.ui);
  m.theme = local.theme || remote.theme || '';
  const pick = (a = {}, b = {}, score) => {
    const out = { ...b };
    for (const k in a) out[k] = !(k in b) || score(a[k]) >= score(b[k]) ? a[k] : b[k];
    return out;
  };
  m.words = pick(local.words, remote.words, s => (s?.r || 0) + (s?.f || 0));
  m.verbs = pick(local.verbs, remote.verbs, s => s?.n || 0);
  m.lessons = pick(local.lessons, remote.lessons, s => (s?.done ? 1e6 : 0) + (s?.score || 0));
  m.days = { ...(remote.days || {}) };
  for (const d in local.days || {}) {
    const a = local.days[d], b = m.days[d] || {};
    const o = { ...b };
    for (const k in a) o[k] = Math.max(a[k] || 0, b[k] || 0);
    m.days[d] = o;
  }
  const sa = local.streak || {}, sb = remote.streak || {};
  m.streak = (sa.last || '') > (sb.last || '') ? sa : (sb.last || '') > (sa.last || '') ? sb : ((sa.count || 0) >= (sb.count || 0) ? sa : sb);
  return m;
}

function setSyncStatus(s) {
  syncStatus = s;
  const el = document.getElementById('syncStatus');
  const txt = {
    local: 'Napredak se čuva lokalno u ovom pregledaču',
    nokey: 'Napredak se čuva samo na ovom uređaju · poveži ga na Početnoj',
    busy: '☁️ Sinhronizujem…',
    ok: '☁️ Napredak je sačuvan i na telefonu i na laptopu',
    offline: '⚠️ Nema veze – napredak je sačuvan ovde i poslaće se kasnije',
    badkey: '⚠️ Pogrešan kod za sinhronizaciju – proveri ga na Početnoj',
  }[s];
  if (el) el.textContent = txt + ' · Viel Erfolg! 🍀';
  const box = document.getElementById('syncBox');
  if (box) box.dataset.state = s;
}

async function api(method, body) {
  const r = await fetch(SYNC_URL, {
    method, cache: 'no-store',
    headers: { 'Authorization': 'Bearer ' + SY.key, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (r.status === 401) { const e = new Error('badkey'); e.badkey = true; throw e; }
  const data = await r.json().catch(() => ({}));
  return { status: r.status, data };
}

function adopt(remote) {
  const before = JSON.stringify(S);
  S = Object.assign(DEF(), remote);
  S.ui = Object.assign(DEF().ui, S.ui);
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { }
  return before !== JSON.stringify(S);
}

/* Povuci sa servera, spoji ako treba, pa pošalji ako ima neposlatih izmena. */
// Sinhronizacije idu jedna za drugom; svaki poziv dobija rezultat SVOJE provere ('ok', 'offline', 'badkey'…).
// Ako jedna već čeka na red, novi poziv se pridružuje njoj (ona će ionako videti najnovije stanje).
let syncChain = Promise.resolve(), syncQueued = null;
function syncNow() {
  if (syncQueued) return syncQueued;
  const p = syncChain.then(() => { syncQueued = null; return runSync(); });
  syncQueued = p;
  syncChain = p.catch(() => { });
  return p;
}
async function runSync() {
  if (!syncOn || !SY.key) { setSyncStatus(syncOn ? 'nokey' : 'local'); return syncStatus; }
  setSyncStatus('busy');
  let changed = false;
  try {
    const { data: cur } = await api('GET');
    if (cur.data && cur.rev !== SY.rev) {
      // Server ima noviju verziju (sa drugog uređaja)
      if (SY.dirty || SY.rev < 0) changed = adopt(mergeState(S, cur.data)), SY.dirty = true;
      else changed = adopt(cur.data);
    }
    if (!cur.data) SY.dirty = true;
    SY.rev = cur.rev; saveSY();
    for (let i = 0; SY.dirty && i < 4; i++) {
      const { status, data } = await api('PUT', { baseRev: SY.rev, data: S });
      if (status === 200) { SY.rev = data.rev; SY.dirty = false; }
      else if (status === 409) { changed = adopt(mergeState(S, data.data)) || changed; SY.rev = data.rev; }
      else throw new Error('HTTP ' + status);
      saveSY();
    }
    syncErr = SY.dirty ? 'server stalno javlja sukob verzija' : '';
    setSyncStatus(SY.dirty ? 'offline' : 'ok');
  } catch (e) {
    syncErr = e.badkey ? '' : (e && e.message ? e.message : String(e));
    setSyncStatus(e.badkey ? 'badkey' : 'offline');
  }
  const result = syncStatus;
  if (changed) { applyTheme(); route(); }
  return result;
}

/* Poziva ga save(): zabeleži izmenu i pošalji je posle kratke pauze. */
function syncSave() {
  if (!syncOn || !SY.key) return;
  SY.dirty = true; saveSY();
  clearTimeout(syncTimer); syncTimer = setTimeout(syncNow, 1500);
}

function syncConnect(key) {
  SY = { key: cleanKey(key), rev: -1, dirty: true }; saveSY();
  return syncNow();
}
function syncDisconnect() { SY = { key: '', rev: -1, dirty: false }; saveSY(); setSyncStatus('nokey'); }

/* Kartica na Početnoj */
function syncCardHtml() {
  if (!syncOn) return '';
  return `<h2>☁️ Sinhronizacija</h2>
  <div class="card" id="syncBox">
    ${SY.key
      ? `<div class="row"><span id="syncState" class="muted small"></span><span class="spacer"></span><button class="btn" id="syncGo">🔄 Sinhronizuj sad</button><button class="btn" id="syncPair">📱 Link za telefon</button><button class="btn ghost" id="syncOff">Odjavi ovaj uređaj</button></div>`
      : `<div class="u9 muted small">Upiši svoj tajni kod da napredak bude isti na telefonu i laptopu. Kod se upisuje samo jednom na svakom uređaju.</div>
         <div class="row"><input type="password" id="syncKey" autocomplete="off" spellcheck="false" placeholder="tajni kod" class="grow"><button class="btn primary" id="syncLink">Poveži</button></div>`}
  </div>`;
}
function bindSyncCard() {
  if (!syncOn) return;
  const st = document.getElementById('syncState');
  if (st) st.textContent = ({ ok: '✅ Povezano i sinhronizovano', busy: 'Sinhronizujem…', offline: '⚠️ Trenutno nema veze', badkey: '⚠️ Kod nije ispravan' }[syncStatus] || 'Povezano') + (syncStatus === 'offline' && syncErr ? ' (' + syncErr + ')' : '');
  const go = document.getElementById('syncGo'); if (go) go.onclick = () => syncNow().then(() => route());
  const pair = document.getElementById('syncPair');
  if (pair) pair.onclick = async () => {
    // Kod ide u deo adrese posle #, koji pregledač nikad ne šalje serveru.
    const url = location.origin + location.pathname + '#k=' + SY.key;
    if (navigator.share) { try { await navigator.share({ title: 'Učim nemački – poveži telefon', url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(url); alert('Link je kopiran ✅\n\nPošalji ga sebi na telefon i otvori ga tamo – telefon će se sam povezati. Posle toga obriši poruku sa linkom, jer je u njoj tvoj tajni kod.'); }
    catch (e) { prompt('Kopiraj ovaj link i otvori ga na telefonu:', url); }
  };
  const off = document.getElementById('syncOff'); if (off) off.onclick = () => { if (confirm('Odjaviti ovaj uređaj? Napredak ostaje i ovde i na serveru, samo se više neće sinhronizovati.')) { syncDisconnect(); route(); } };
  const link = document.getElementById('syncLink');
  if (link) {
    const doLink = async () => {
      const k = extractKey(document.getElementById('syncKey').value);
      if (k.length < 24) { alert('Kod je prekratak – proveri da li si ga celog nalepila.'); return; }
      link.disabled = true;
      const res = await syncConnect(k);
      if (res === 'badkey') { alert('Kod nije ispravan.'); SY.key = ''; saveSY(); }
      else if (res === 'ok') alert('Povezano ✅ Napredak je sada isti na svim uređajima.');
      else alert('Kod je sačuvan, ali veza sa serverom nije uspela. Pokušaću ponovo kasnije.' + (syncErr ? '\n\nRazlog: ' + syncErr : ''));
      route();
    };
    link.onclick = doLink;
    document.getElementById('syncKey').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); doLink(); } };
  }
}

document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') syncNow(); });
window.addEventListener('online', () => syncNow());
// Otvoren link za povezivanje (#k=kod): sačuvaj kod, skloni ga iz adrese i poveži uređaj.
if (syncOn && /^#k=/.test(location.hash)) {
  const k = extractKey(decodeURIComponent(location.hash.slice(3)));
  history.replaceState(null, '', location.pathname + location.search);
  syncConnect(k).then(res => {
    if (res === 'badkey') { SY.key = ''; saveSY(); alert('Link nije ispravan – kod u njemu ne odgovara serveru.'); }
    else if (res === 'ok') alert('Povezano ✅ Napredak je sada isti na svim uređajima.');
    else alert('Kod je sačuvan, ali veza sa serverom nije uspela. Pokušaću ponovo kasnije.' + (syncErr ? '\n\nRazlog: ' + syncErr : ''));
    route();
  });
}
// app.js je već iscrtao Početnu pre nego što je ovaj fajl učitan – iscrtaj je ponovo da se pojavi kartica.
if (syncOn && !location.hash.replace(/^#\/?/, '')) route();
syncNow();
