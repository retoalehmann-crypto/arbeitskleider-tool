/* Arbeitskleider-Tool Zoo Basel – Kern: Datenmodell, Excel-Datenbank, PDF, EML */
'use strict';
const DB_VERSION = 3;
const LS_KEY = 'zb_akl_state_v1';
const APP_NAME = 'Arbeitskleider Zoo Basel';
/* Bereiche: Werkzeuge und Lager gemeinsam, Mitarbeiter und Bestellungen getrennt */
const BEREICHE = [{ id: 'tp', name: 'Tierpflege & Handwerk', kurz: 'Tierpflege' }, { id: 'vw', name: 'Verwaltung & Shop', kurz: 'Verwaltung' }];
const BEREICH_IDS = BEREICHE.map(b => b.id);
const DEFAULT_BEREICH_REGELN = [['Tierpflege', 'tp'], ['Elektrotechniker', 'tp'], ['Elektroniker', 'tp'], ['Handwerk', 'tp'], ['Verwaltung', 'vw'], ['Shop', 'vw'], ['Kasse', 'vw']].map(([funktion, bereich]) => ({ funktion, bereich }));
function bereichOk(id) { return BEREICH_IDS.includes(String(id)) ? String(id) : 'tp'; }
function bereich(id) { return BEREICHE.find(b => b.id === bereichOk(id)); }
function bereichName(id) { return bereich(id).name; }
function bereichKurz(id) { return bereich(id).kurz; }
function bereichAusText(t) { /* Name, Kurzname oder Kürzel aus der Excel -> Bereichs-ID (oder '') */
  const x = String(t || '').trim().toLowerCase(); if (!x) return '';
  const b = BEREICHE.find(b => b.name.toLowerCase() === x || b.kurz.toLowerCase() === x || b.id === x);
  return b ? b.id : '';
}
function bereichRegeln(st) { const r = st && st.meta && st.meta.bereichRegeln; return (Array.isArray(r) && r.length) ? r : DEFAULT_BEREICH_REGELN; }
function bereichAusFunktion(st, fn) { /* Funktion -> Bereich gemäss Zuordnung; unbekannte Funktionen gehören zum Pool (Tierpflege) */
  const f = String(fn || '').trim().toLowerCase();
  const r = bereichRegeln(st || S).find(r => r.funktion.toLowerCase() === f);
  return r ? bereichOk(r.bereich) : 'tp';
}
const APP_VERSION = '1.0.20', APP_DATUM = '2026-12-30';

/* ---------- Hilfsfunktionen ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n, l = 2) => String(n).padStart(l, '0');
const nowIso = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); };
const today = () => nowIso().slice(0, 10);
const fmtDate = d => { if (!d) return ''; const s = String(d); if (/^\d{4}-\d{2}-\d{2}/.test(s)) { const [y, m, dd] = s.slice(0, 10).split('-'); return dd + '.' + m + '.' + y; } return s; };
const fmtDateTime = s => { if (!s) return ''; const d = new Date(s); return fmtDate(s) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const normSize = s => { s = String(s || '').trim(); let m = s.match(/^(\d)\s*XL$/i); if (m) return m[1] + 'XL'; if (/^XXL$/i.test(s)) return '2XL'; return s; };
const LAENGEN = ['Kurz', 'Standard', 'Lang', 'Extra kurz', 'Extra lang'];
const TEXTIL = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'];
const AKTIVE_ARTIKEL = () => S.artikel.filter(a => a.aktiv !== false);
const ARTIKEL = id => S.artikel.find(a => a.id === id);
const MA = id => S.mitarbeiter.find(m => m.id === id);
const lagerKey = (aid, g, l) => aid + '|' + g + '|' + (l || '');
const maName = m => m ? (m.nachname + ' ' + m.vorname).trim() : '';

function artikelGroessen(a) { return String(a.groessen || '').split(',').map(s => normSize(s.trim())).filter(Boolean); }
function hasLaenge(a) { return a && a.typ === 'hose'; }
/* Artikel ohne Länge: Längenangaben in Lager, Mindestbeständen und Mitarbeitergrössen zusammenführen */
function normalisiereLaengen(s) {
  (s.artikel || []).forEach(a => {
    ensureMindest(a); if (hasLaenge(a)) return;
    const rows = s.lager.filter(l => l.aid === a.id && l.l);
    rows.forEach(l => { const t = s.lager.find(x => x !== l && x.aid === a.id && x.g === l.g && !x.l); if (t) { t.bestand = (t.bestand || 0) + (l.bestand || 0); l.__weg = 1; } else l.l = ''; });
    s.lager = s.lager.filter(l => !l.__weg);
    const m = {}; Object.entries(a.mindest).forEach(([k, n]) => { const k2 = mindestKey(k.split('|')[0], ''); m[k2] = (m[k2] || 0) + n; }); a.mindest = m;
    (s.mitarbeiter || []).forEach(ma => { Object.values(ma.groessen || {}).forEach(v => { if (v && v.l) v.l = ''; }); });
  });
}
function typLabel(t) { return ({ textil: 'Textilgrösse', hose: 'Hose mit Länge', hoseS: 'Hose ohne Länge', shorts: 'Hose/Shorts', latzhose: 'Latzhose', hut: 'Hut (cm)', einheit: 'Einheitsgrösse' })[t] || t; }

function groesseSortIdx(a, g) { const l = artikelGroessen(a); const i = l.indexOf(g); return i >= 0 ? i : 999; }
function variantCmp(art, x, y) {
  const dx = groesseSortIdx(art, x.g) - groesseSortIdx(art, y.g);
  if (dx) return dx;
  if (x.g !== y.g) { const nx = parseFloat(x.g), ny = parseFloat(y.g); if (!isNaN(nx) && !isNaN(ny) && nx !== ny) return nx - ny; return String(x.g).localeCompare(String(y.g), 'de', { numeric: true }); }
  return LAENGEN.indexOf(x.l) - LAENGEN.indexOf(y.l);
}
function groessenText(g, l) { return g ? (g === 'Einheitsgrösse' ? 'Einheitsgrösse' : g + (l ? ' (' + l + ')' : '')) : ''; }

/* Lager */
function lagerItem(aid, g, l) { return S.lager.find(x => x.aid === aid && x.g === g && (x.l || '') === (l || '')); }
function lagerBestand(aid, g, l) { const i = lagerItem(aid, g, l); return i ? i.bestand : 0; }
function lagerSet(aid, g, l, bestand, mindest) {
  let i = lagerItem(aid, g, l);
  if (!i) { i = { aid, g, l: l || '', bestand: 0, mindest: 0 }; S.lager.push(i); }
  if (bestand !== undefined) i.bestand = Math.max(0, Number(bestand) || 0);
  if (mindest !== undefined) i.mindest = Math.max(0, Number(mindest) || 0);
  return i;
}
function bedarfMap(bid) { // aid|g|l -> Anzahl aktive MA (optional nur eines Bereichs)
  const map = {};
  S.mitarbeiter.filter(m => m.status === 'aktiv' && (!bid || bereichOk(m.bereich) === bid)).forEach(m => Object.entries(m.groessen || {}).forEach(([aid, v]) => { if (!v || !v.g) return; const k = lagerKey(aid, v.g, v.l); map[k] = (map[k] || 0) + 1; }));
  return map;
}

function bedarfProBereich(aid, g, l) { /* Bedarf je Bereich für eine Variante */
  const k = lagerKey(aid, g, l); const out = {};
  BEREICHE.forEach(b => out[b.id] = 0);
  S.mitarbeiter.filter(m => m.status === 'aktiv').forEach(m => { const v = m.groessen && m.groessen[aid]; if (v && v.g && lagerKey(aid, v.g, v.l) === k) out[bereichOk(m.bereich)]++; });
  return out;
}
/* Mindestbestand pro Artikel und Grösse: a.mindest = { "M|": 1, "48|Kurz": 2 } */
const LAGER_MID = 'LAGER';
function mindestKey(g, l) { return g + '|' + (l || ''); }
function artikelBestand(aid) { return S.lager.filter(l => l.aid === aid).reduce((s, l) => s + (l.bestand || 0), 0); }
function bestStatus(nr) { const b = S.bestellungen.find(x => x.nr === nr); return b ? b.status : ''; }
function defaultMindestG(a) { const gs = artikelGroessen(a); let bg = null, bb = 0; S.lager.forEach(l => { if (l.aid === a.id && (l.bestand || 0) > bb) { bb = l.bestand; bg = l.g; } }); return bg || (gs.includes('M') ? 'M' : gs[0] || 'Einheitsgrösse'); }
function ensureMindest(a) {
  if (typeof a.mindest === 'string' && a.mindest) a.mindest = parseMindest(a.mindest, a);
  if (typeof a.mindest === 'number' && a.mindest > 0) { const g = a.mindestG || defaultMindestG(a); a.mindest = { [mindestKey(g, hasLaenge(a) ? (a.mindestL || 'Standard') : '')]: a.mindest }; }
  else if (!a.mindest || typeof a.mindest !== 'object' || Array.isArray(a.mindest)) a.mindest = {};
  delete a.mindestG; delete a.mindestL;
  Object.keys(a.mindest).forEach(k => { const n = Math.max(0, Math.round(Number(a.mindest[k]) || 0)); if (n > 0) a.mindest[k] = n; else delete a.mindest[k]; });
  return a;
}
function mindestGet(a, g, l) { ensureMindest(a); return a.mindest[mindestKey(g, l)] || 0; }
function setMindest(a, g, l, n) { ensureMindest(a); const k = mindestKey(g, l), v = Math.max(0, Math.round(Number(n) || 0)); if (v > 0) a.mindest[k] = v; else delete a.mindest[k]; }
function mindestEintraege(a) { ensureMindest(a); return Object.entries(a.mindest).map(([k, n]) => { const p = k.split('|'); return { g: p[0], l: p[1] || '', n }; }).sort((x, y) => variantCmp(a, x, y)); }
function mindestSumme(a) { return mindestEintraege(a).reduce((s, x) => s + x.n, 0); }
function mindestText(a) { return mindestEintraege(a).map(x => groessenText(x.g, x.l) + ': ' + x.n).join('; '); }
function parseMindest(str, a) { const o = {}; String(str || '').split(/[;\n]+/).forEach(p => { const m = p.trim().match(/^(.+?)\s*:\s*(\d+)$/); if (!m) return; let g = m[1].trim(), l = ''; const br = g.match(/^(.*)\s*\(([^)]+)\)\s*$/); if (br && LAENGEN.some(L => L.toLowerCase() === br[2].trim().toLowerCase())) { g = br[1].trim(); l = LAENGEN.find(L => L.toLowerCase() === br[2].trim().toLowerCase()); } if (!l && hasLaenge(a)) { const L = LAENGEN.slice().sort((x, y) => y.length - x.length).find(L => g.toLowerCase().endsWith(' ' + L.toLowerCase())); if (L) { l = L; g = g.slice(0, -(L.length + 1)).trim(); } } o[mindestKey(normSize(g), l)] = parseInt(m[2], 10); }); return o; }
function lagerOffenBestellt(aid, g, l) { return S.positionen.filter(p => p.mid === LAGER_MID && p.aid === aid && p.g === g && (p.l || '') === (l || '') && ['offen', 'bestellt', 'teilweise geliefert'].includes(bestStatus(p.nr))).reduce((s, p) => s + Math.max(0, p.bestellt - p.geliefert), 0); }
function mindestStatus() { /* Liste der Varianten unter Mindestbestand */
  const out = [];
  S.artikel.filter(a => a.aktiv !== false).forEach(a => mindestEintraege(a).forEach(x => { const best = lagerBestand(a.id, x.g, x.l), offen = lagerOffenBestellt(a.id, x.g, x.l); if (best < x.n) out.push({ a, g: x.g, l: x.l, mindest: x.n, best, offen, fehlt: Math.max(0, x.n - best - offen) }); }));
  return out;
}
/* Varianten eines Artikels für die Lagerliste (auch Bestand 0) */
function lagerVarianten(a, bd) {
  bd = bd || bedarfMap();
  const gs = artikelGroessen(a); const out = []; const seen = new Set();
  const push = (g, l) => { const k = lagerKey(a.id, g, l || ''); if (!seen.has(k)) { seen.add(k); out.push({ g, l: l || '' }); } };
  if (!gs.length) gs.push('Einheitsgrösse');
  gs.forEach(g => {
    if (hasLaenge(a)) LAENGEN.forEach(l => { const has = l === 'Standard' || S.lager.some(x => x.aid === a.id && x.g === g && (x.l || '') === l && (x.bestand || 0) > 0) || (bd[lagerKey(a.id, g, l)] || 0) > 0 || mindestGet(a, g, l) > 0; if (has) push(g, l); });
    else push(g, '');
  });
  S.lager.filter(l => l.aid === a.id && (l.bestand || 0) > 0).forEach(l => push(l.g, l.l));
  return out.sort((x, y) => variantCmp(a, x, y));
}
function createLagerBestellung(rows, notiz, bid) {
  const nr = nextBestellNr(); const datum = today();
  const b0 = bereichOk(bid);
  rows.forEach(p => S.positionen.push({ nr, datum, bereich: b0, mid: LAGER_MID, name: 'Lagerbestand', aid: p.aid, g: p.g, l: p.l || '', menge: p.menge, ausLager: 0, bestellt: p.menge, geliefert: 0, ausgabeAm: '', vermerk: p.vermerk || '' }));
  S.bestellungen.push({ nr, datum, bereich: b0, status: 'offen', lager: true, notiz: notiz || 'Lagerbestellung (Mindestbestand)', geliefertAm: '' });
  commit('Lagerbestellung erstellt', nr + ': ' + rows.length + ' Positionen, ' + rows.reduce((s, p) => s + p.menge, 0) + ' Stk' + (notiz ? ' – ' + notiz : ''));
  return nr;
}

/* ---------- Offene Bestellungen MA (Anforderungen der Mitarbeiter) ---------- */
function ANF(id) { return S.anforderungen.find(a => a.id === id); }
function anfPosVon(a) { return S.anfPos.filter(p => p.anf === a.id); }
function nextAnfNr() { const n = (S.zaehler.anforderung || 0) + 1; S.zaehler.anforderung = n; return 'AN-' + pad(n, 4); }
/* Für offene Anforderungen reservierte Stück einer Variante (ausser = Anforderungs-Position, die nicht mitzählen soll) */
function reserviertMenge(aid, g, l, ausser) {
  const k = lagerKey(aid, g, l); let n = 0;
  const offen = new Set(S.anforderungen.filter(a => !a.erledigtAm).map(a => a.id));
  S.anfPos.forEach(p => { if (p.id === ausser || !offen.has(p.anf) || !p.reserviert || p.storniert) return; if (lagerKey(p.aid, p.g, p.l) === k) n += Math.max(0, (p.menge || 0) - (p.abgegeben || 0)); });
  return n;
}
/* Gelieferte Stück einer Anforderungs-Position über die verknüpfte Bestellung */
function anfPosGeliefert(p) {
  if (!p.bestelltNr) return 0;
  return S.positionen.filter(x => x.nr === p.bestelltNr && x.anf === p.id).reduce((s, x) => s + (x.geliefert || 0), 0);
}
/* Status einer Anforderungs-Position: abgegeben | storniert | abholbereit | teilweise geliefert | bestellt | zu bestellen */
function anfPosStatus(p) {
  const menge = Math.max(1, p.menge || 1);
  if (p.storniert) return 'storniert';
  if ((p.abgegeben || 0) >= menge) return 'abgegeben';
  if (p.reserviert) return 'abholbereit';
  if (p.bestelltNr) { const b = bestStatus(p.bestelltNr); if (b !== 'storniert') { const g = anfPosGeliefert(p); if (g >= menge) return 'abholbereit'; if (g > 0) return 'teilweise geliefert'; return 'bestellt'; } }
  return 'zu bestellen';
}
function anfOffen(a) { return !a.erledigtAm && !a.storniert; }
function anfErledigtSetzen(a) { if (anfPosVon(a).every(p => p.storniert || anfPosStatus(p) === 'abgegeben')) a.erledigtAm = a.erledigtAm || today(); else if (a.erledigtAm && anfPosVon(a).some(p => anfPosStatus(p) !== 'abgegeben' && !p.storniert)) a.erledigtAm = ''; }
function anfStatus(a) { if (a.storniert) return 'storniert'; return a.erledigtAm ? 'erledigt' : 'offen'; }
const ANF_STATUS = { 'zu bestellen': 'bad', bestellt: 'petrol', 'teilweise geliefert': 'warn', abholbereit: 'ok', abgegeben: 'grey', storniert: 'grey', offen: 'warn', erledigt: 'ok' };
function anfStatusText(p) { const st = anfPosStatus(p); if (st === 'abholbereit') return p.reserviert ? 'abholbereit · reserviert' : 'abholbereit · geliefert'; return st; }
/* Sammelbestellung für Anforderungs-Positionen (alle mit gleichem Bereich) */
function anfBestellen(posIds) {
  const ps = posIds.map(id => S.anfPos.find(x => x.id === id)).filter(p => p && !p.storniert && anfOffen(ANF(p.anf) || {}) && (!p.bestelltNr || bestStatus(p.bestelltNr) === 'storniert') && anfPosStatus(p) !== 'abgegeben');
  if (!ps.length) return '';
  const nr = nextBestellNr(); const datum = today();
  const b0 = (ANF(ps[0].anf) || {}).bereich || 'tp';
  ps.forEach(p => { const a = ANF(p.anf) || {}; p.bestelltNr = nr; p.reserviert = false;
    S.positionen.push({ nr, datum, bereich: bereichOk(a.bereich), mid: a.ma, name: a.name, aid: p.aid, g: p.g, l: p.l || '', menge: p.menge, ausLager: 0, bestellt: p.menge, geliefert: 0, ausgabeAm: '', vermerk: [a.id, p.vermerk].filter(Boolean).join(' · '), anf: p.id }); });
  S.bestellungen.push({ nr, datum, bereich: b0, status: 'offen', notiz: 'Offene Bestellungen MA', geliefertAm: '' });
  commit('Bestellung für MA erstellt', nr + ': ' + ps.length + ' Positionen, ' + ps.reduce((s, p) => s + p.menge, 0) + ' Stk (aus Offene Bestellungen MA)');
  return nr;
}

/* Protokoll / Historie */
function log(aktion, detail) { S.protokoll.unshift({ zeit: nowIso(), aktion, detail }); if (S.protokoll.length > 3000) S.protokoll.length = 3000; }
function addHistorie(m, aid, alt, neu) { if ((alt || '') === (neu || '')) return; S.groessenhistorie.unshift({ datum: today(), mid: m.id, name: maName(m), aid, art: (ARTIKEL(aid) || {}).name || '', alt: alt || '', neu: neu || '' }); }

/* ---------- Zustand ---------- */
let S = null;
let START_DATA = window.START_DATA; // von build.py injiziert
let dirty = false;
let fileHandle = null;
let fileMeta = null; // { name, size, lastModified, since } der verbundenen Excel-Datei
/* Automatisches Speichern / Schutz vor gleichzeitigen Änderungen */
let unsereMtime = 0, fremdGeaendert = false, externGemeldet = false, saveLaeuft = false, autoSaveAt = 0, lastSaveAt = 0, lastSaveArt = '', autoErrGemeldet = false;
let dirHandle = null; // Ordner, in dem das Tool liegt (Tool und Excel immer im gleichen Ordner)
let dbName = 'Arbeitskleider-Datenbank.xlsx'; // fester Dateiname im Tool-Ordner
let ordnerWartet = false; // Ordner bekannt, Zugriff muss noch bestätigt werden

function emptyState() { return { meta: { version: DB_VERSION, created: nowIso(), geloescht: [], org: { firma: 'Zoo Basel', empfaenger: '', betreff: 'Bestellung Arbeitskleidung {bereich} Nr. {nr}', mailtext: 'Guten Tag\n\nIm Anhang erhalten Sie unsere Bestellung Arbeitskleidung Nr. {nr} vom {datum}.\n\nFreundliche Grüsse\nZoo Basel – Arbeitskleider' } }, artikel: [], mitarbeiter: [], lager: [], ausgaben: [], bestellungen: [], positionen: [], anforderungen: [], anfPos: [], groessenhistorie: [], protokoll: [], zaehler: { mitarbeiter: 0, bestellung: 0, anforderung: 0 } }; }
function migrate(s) {
  const e = emptyState();
  s = Object.assign(e, s || {});
  s.meta = Object.assign(e.meta, s.meta || {}); s.meta.org = Object.assign(e.meta.org, (s.meta || {}).org || {}); s.meta.geloescht = s.meta.geloescht || [];
  s.zaehler = Object.assign(e.zaehler, s.zaehler || {});
  ['artikel', 'mitarbeiter', 'lager', 'ausgaben', 'bestellungen', 'positionen', 'anforderungen', 'anfPos', 'groessenhistorie', 'protokoll'].forEach(k => { if (!Array.isArray(s[k])) s[k] = []; });
  s.artikel.forEach(ensureMindest);
  normalisiereLaengen(s);
  /* Bereiche: fehlende Zuordnung ergänzen (ältere Daten -> Tierpflege) */
  s.mitarbeiter.forEach(m => { m.bereich = m.bereich && BEREICH_IDS.includes(m.bereich) ? m.bereich : bereichAusFunktion(s, m.funktion); });
  const bB = Object.fromEntries(s.bestellungen.map(b => [b.nr, bereichOk(b.bereich)]));
  s.bestellungen.forEach(b => { b.bereich = bereichOk(b.bereich); });
  s.positionen.forEach(p => { if (!BEREICH_IDS.includes(p.bereich)) p.bereich = bB[p.nr] || 'tp'; });
  const mA = Object.fromEntries(s.mitarbeiter.map(m => [m.id, m.bereich]));
  s.ausgaben.forEach(a => { if (!BEREICH_IDS.includes(a.bereich)) a.bereich = mA[a.mid] || 'tp'; });
  s.anforderungen.forEach(a => { if (!BEREICH_IDS.includes(a.bereich)) a.bereich = mA[a.ma] || 'tp'; if (!Array.isArray(a.pos)) a.pos = []; });
  if (!Array.isArray(s.meta.bereichRegeln) || !s.meta.bereichRegeln.length) s.meta.bereichRegeln = DEFAULT_BEREICH_REGELN.map(r => ({ ...r }));
  return s;
}
function freshStartState() {
  const s = emptyState();
  s.artikel = ((START_DATA && START_DATA.artikel) || []).map(a => ({ ...a, aktiv: true }));
  s.mitarbeiter = ((START_DATA && START_DATA.mitarbeiter) || []).map(m => ({ id: m.id, nachname: m.nachname, vorname: m.vorname, funktion: m.funktion, bereich: bereichAusFunktion(null, m.funktion), status: 'aktiv', eintritt: '', austritt: '', bemerkung: m.bemerkung || '', groessen: {}, erstellt: nowIso() }));
  s.zaehler.mitarbeiter = s.mitarbeiter.length;
  s.protokoll.unshift({ zeit: nowIso(), aktion: 'Datenbank erstellt', detail: 'Leere Datenbank angelegt – Artikel und Mitarbeiter werden in der Excel-Datei verwaltet.' });
  return s;
}
function nextMaId() { let n = S.zaehler.mitarbeiter || 0; let id; do { n++; id = 'M-' + pad(n, 3); } while (S.mitarbeiter.some(m => m.id === id)); S.zaehler.mitarbeiter = n; return id; }
function nextBestellNr() { const n = (S.zaehler.bestellung || 0) + 1; S.zaehler.bestellung = n; return 'AK-' + new Date().getFullYear() + '-' + pad(n, 4); }

function loadLocal() { try { const r = localStorage.getItem(LS_KEY); if (!r) return null; return migrate(JSON.parse(r)); } catch (e) { console.warn(e); return null; } }
function persistLocal() { if (!S) return; try { localStorage.setItem(LS_KEY, JSON.stringify(S)); } catch (e) { console.warn('localStorage', e); } }
try { window.__appPersist = persistLocal; } catch (e) { }
function setDirty(v = true) { dirty = v; if (typeof updateSaveState === 'function') updateSaveState(); }
function commit(aktion, detail) { if (aktion) log(aktion, detail); persistLocal(); setDirty(true); }

/* ---------- IndexedDB für Datei-Handle ---------- */
function idb() { return new Promise((res, rej) => { const r = indexedDB.open('zb_akl', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
async function idbGet(k) { try { const db = await idb(); return await new Promise((res, rej) => { const t = db.transaction('kv').objectStore('kv').get(k); t.onsuccess = () => res(t.result); t.onerror = () => rej(t.error); }); } catch (e) { return null; } }
async function idbSet(k, v) { try { const db = await idb(); await new Promise((res, rej) => { const t = db.transaction('kv', 'readwrite').objectStore('kv').put(v, k); t.onsuccess = res; t.onerror = () => rej(t.error); }); } catch (e) { console.warn(e); } }

/* ---------- Excel-Datenbank (ExcelJS) ---------- */
const XL_STYLE = { head: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF005C59' } }, sub: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE3EFEE' } }, grey: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F3F4' } }, warn: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF1C2' } }, bad: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFBE3E5' } } };
const XL_BORDER = { top: { style: 'thin', color: { argb: 'FFD9DEE2' } }, left: { style: 'thin', color: { argb: 'FFD9DEE2' } }, bottom: { style: 'thin', color: { argb: 'FFD9DEE2' } }, right: { style: 'thin', color: { argb: 'FFD9DEE2' } } };

function sheetFromRows(wb, name, headers, rows, widths, opts = {}) {
  const ws = wb.addWorksheet(name, { views: [{ state: 'frozen', ySplit: 1 }] });
  ws.addRow(headers);
  rows.forEach(r => ws.addRow(r));
  const hr = ws.getRow(1); hr.height = 24;
  hr.eachCell(c => { c.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 }; c.fill = XL_STYLE.head; c.alignment = { vertical: 'middle', wrapText: true }; c.border = XL_BORDER; });
  for (let i = 2; i <= ws.rowCount; i++) {
    const row = ws.getRow(i);
    row.eachCell({ includeEmpty: true }, (c, col) => { c.border = XL_BORDER; c.alignment = { vertical: 'middle', wrapText: !!opts.wrap }; });
    if (opts.dateCols) opts.dateCols.forEach(ci => { const c = row.getCell(ci); if (c.value) { c.numFmt = 'DD.MM.YYYY'; } });
    if (i % 2 === 0 && opts.zebra !== false) row.eachCell(c => { if (!c.fill || !c.fill.fgColor) c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFAFBFB' } }; });
    if (opts.rowStyle) opts.rowStyle(row, r => rows[i - 2]);
  }
  headers.forEach((h, i) => { ws.getColumn(i + 1).width = (widths && widths[i]) || Math.max(10, Math.min(60, String(h).length + 4)); });
  if (opts.autoFilter !== false) ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: headers.length } };
  return ws;
}

/* ---------- Statistik ----------
   Alle Werte werden aus den Daten der Excel-Datenbank berechnet. Im Tool selbst
   sind keine Statistikdaten hinterlegt; beim Speichern wird das Blatt „Statistik“ neu geschrieben. */
const ST_RANG = { XS: 1, S: 2, M: 3, L: 4, XL: 5, '2XL': 6, '3XL': 7, '4XL': 8, '5XL': 9, '6XL': 10 };
const ST_RANG_LBL = { 1: 'XS', 2: 'S', 3: 'M', 4: 'L', 5: 'XL', 6: '2XL', 7: '3XL', 8: '4XL', 9: '5XL', 10: '6XL' };
const ST_MONAT = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
const ST_QUART = ['Q1 (Jan–Mär)', 'Q2 (Apr–Jun)', 'Q3 (Jul–Sep)', 'Q4 (Okt–Dez)'];
function stJahrM(d) { const m = String(d || '').match(/^(\d{4})-(\d{2})/); return m ? { j: m[1], m: m[2] } : null; }
function stRang(g) {
  const s = String(g || '').trim().replace(/\s+/g, '').toUpperCase();
  if (!s || s === 'EINHEITSGRÖSSE') return s ? { r: 0, einheit: true } : null;
  if (/^\d+(\.\d+)?$/.test(s)) return { r: parseFloat(s), txt: false };
  const rg = s.match(/^(\d+)-(\d+)$/); if (rg) return { r: (parseFloat(rg[1]) + parseFloat(rg[2])) / 2, txt: false };
  if (ST_RANG[s]) return { r: ST_RANG[s], txt: true };
  return null;
}
function stGueltigBest(s) { const storno = new Set(s.bestellungen.filter(b => b.status === 'storniert').map(b => b.nr)); return { storno, bMap: Object.fromEntries(s.bestellungen.map(b => [b.nr, b])) }; }
function stPosDatum(p, bMap) { return p.datum || (bMap[p.nr] && bMap[p.nr].datum) || ''; }
function stJahre(s) {
  const { storno, bMap } = stGueltigBest(s);
  const set = new Set();
  s.ausgaben.forEach(a => { const j = stJahrM(a.datum); if (j) set.add(j.j); });
  s.positionen.forEach(p => { if (storno.has(p.nr)) return; const j = stJahrM(stPosDatum(p, bMap)); if (j) set.add(j.j); });
  s.bestellungen.forEach(b => { if (b.status === 'storniert') return; const j = stJahrM(b.datum); if (j) set.add(j.j); });
  return [...set].sort().reverse();
}
/* Grössen eines Artikels bei aktiven Mitarbeitern: Verteilung, ausreisser-robuste Ø-Grösse, häufigste Grösse */
function stGroessen(s, aid, maList) {
  const a = s.artikel.find(y => y.id === aid) || {};
  const cnt = {}; const txtW = [], numW = []; let einh = 0;
  (maList || s.mitarbeiter.filter(m => m.status === 'aktiv')).forEach(m => {
    const v = m.groessen && m.groessen[aid]; if (!v || !v.g) return;
    cnt[v.g] = (cnt[v.g] || 0) + 1;
    const r = stRang(v.g);
    if (!r) return;
    if (r.einheit) einh++;
    else if (r.txt) txtW.push(r.r);
    else numW.push(r.r);
  });
  const liste = Object.entries(cnt).map(([g, k]) => ({ g, k })).sort((x, y) => variantCmp(a, x, y));
  let avg = null, avgR = null, sonder = 0;
  const n = txtW.length + numW.length + einh;
  if (einh && !txtW.length && !numW.length) {
    avg = 'Einheitsgrösse';
  } else if (txtW.length >= numW.length && txtW.length) {
    const ar = txtW.reduce((t, x) => t + x, 0) / txtW.length;
    avgR = Math.round(ar * 10) / 10;
    const z = Math.max(1, Math.min(10, Math.round(ar)));
    avg = ST_RANG_LBL[z] || String(z);
  } else if (numW.length) {
    /* Bei Konfektionsgrössen (z. B. 44–62) verzerren einzelne Lang-/Sondergrössen (z. B. 112, 208) das Mittel */
    const std = numW.filter(x => x >= 20 && x <= 70);
    const basis = (std.length >= numW.length * 0.7 && std.length < numW.length) ? std : numW;
    sonder = numW.length - basis.length;
    const ar = basis.reduce((t, x) => t + x, 0) / basis.length;
    avgR = Math.round(ar * 10) / 10;
    const zahlen = artikelGroessen(a).filter(g => /^\d+$/.test(g)).map(Number).filter(x => !sonder || (x >= 20 && x <= 70));
    avg = zahlen.length ? String(zahlen.reduce((b, x) => Math.abs(x - ar) < Math.abs(b - ar) ? x : b, zahlen[0])) : String(Math.round(ar));
  }
  const hfg = liste.slice().sort((x, y) => y.k - x.k || variantCmp(a, x, y))[0];
  return { cnt, liste, n, avg, avgR, sonder, hfg: hfg ? hfg.g : '', anzahl: liste.reduce((t, x) => t + x.k, 0) };
}
function statistikData(s, jahr = '', basis = 'auto', bid = '') {
  jahr = String(jahr || '');
  const imB = x => !bid || bereichOk(x) === bid; /* bid = '' -> beide Bereiche */
  const { storno, bMap } = stGueltigBest(s);
  const imJ = d => !jahr || String(d || '').startsWith(jahr);
  const aus = s.ausgaben.filter(a => imJ(a.datum) && imB(a.bereich));
  const bst = s.bestellungen.filter(b => b.status !== 'storniert' && imJ(b.datum) && imB(b.bereich));
  const pos = s.positionen.filter(p => !storno.has(p.nr) && imJ(stPosDatum(p, bMap)) && imB(p.bereich || (bMap[p.nr] || {}).bereich));
  const art = id => s.artikel.find(a => a.id === id) || { name: id, code: '', kategorie: '' };
  const maOf = id => s.mitarbeiter.find(m => m.id === id) || null;
  const maAktiv = s.mitarbeiter.filter(m => m.status === 'aktiv' && imB(m.bereich));
  const stk = {}, stkP = {}, stkProf = {};
  aus.forEach(a => { stk[a.aid] = (stk[a.aid] || 0) + (Number(a.menge) || 0); });
  pos.forEach(p => { stkP[p.aid] = (stkP[p.aid] || 0) + (Number(p.bestellt) || 0); });
  maAktiv.forEach(m => Object.entries(m.groessen || {}).forEach(([aid, v]) => { if (v && v.g) stkProf[aid] = (stkProf[aid] || 0) + 1; }));
  const top = obj => Object.entries(obj).filter(([, n]) => n > 0).map(([id, n]) => ({ id, name: art(id).name, stk: n })).sort((a, b) => b.stk - a.stk || a.name.localeCompare(b.name, 'de'));
  const topAus = top(stk).slice(0, 10), topBest = top(stkP).slice(0, 10), topProf = top(stkProf).slice(0, 10);
  let groessenBasis = basis;
  if (!['ausgaben', 'bestellt', 'profile'].includes(groessenBasis)) groessenBasis = topAus.length ? 'ausgaben' : (topBest.length ? 'bestellt' : 'profile');
  const beliebt = groessenBasis === 'ausgaben' ? topAus : (groessenBasis === 'bestellt' ? topBest : topProf);
  const groessenTop = beliebt.slice(0, 10).map(x => ({ ...x, ...stGroessen(s, x.id, maAktiv) }));
  /* Monatsverlauf: gewähltes Jahr (Jan–Dez) oder letzte 12 Monate */
  const monate = [];
  if (jahr) ST_MONAT.forEach((m, i) => monate.push({ key: jahr + '-' + pad(i + 1), lbl: m, jahr, stk: 0, best: 0 }));
  else { const now = new Date(); for (let i = 11; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); monate.push({ key: d.getFullYear() + '-' + pad(d.getMonth() + 1), lbl: ST_MONAT[d.getMonth()], jahr: String(d.getFullYear()), stk: 0, best: 0 }); } }
  aus.forEach(a => { const j = stJahrM(a.datum); if (!j) return; const m = monate.find(x => x.key === j.j + '-' + j.m); if (m) m.stk += Number(a.menge) || 0; });
  pos.forEach(p => { const j = stJahrM(stPosDatum(p, bMap)); if (!j) return; const m = monate.find(x => x.key === j.j + '-' + j.m); if (m) m.best += Number(p.bestellt) || 0; });
  /* Saison / Quartale Q1–Q4 */
  const quartale = ST_QUART.map((lbl, i) => ({ q: i + 1, lbl, stk: 0, best: 0 }));
  aus.forEach(a => { const j = stJahrM(a.datum); if (j) quartale[Math.floor((parseInt(j.m, 10) - 1) / 3)].stk += Number(a.menge) || 0; });
  pos.forEach(p => { const j = stJahrM(stPosDatum(p, bMap)); if (j) quartale[Math.floor((parseInt(j.m, 10) - 1) / 3)].best += Number(p.bestellt) || 0; });
  /* Jahresvergleich (immer alle Jahre) */
  const aAlle = s.ausgaben.filter(a => imB(a.bereich)), pAlle = s.positionen.filter(p => !storno.has(p.nr) && imB(p.bereich || (bMap[p.nr] || {}).bereich));
  const jahreStat = stJahre(s).map(j => ({
    jahr: j,
    stk: aAlle.filter(a => String(a.datum).startsWith(j)).reduce((t, a) => t + (Number(a.menge) || 0), 0),
    buch: aAlle.filter(a => String(a.datum).startsWith(j)).length,
    best: pAlle.filter(p => String(stPosDatum(p, bMap)).startsWith(j)).reduce((t, p) => t + (Number(p.bestellt) || 0), 0),
    bestellungen: s.bestellungen.filter(b => b.status !== 'storniert' && imB(b.bereich) && String(b.datum).startsWith(j)).length
  }));
  /* Auswertung nach Kategorie */
  const katMap = {};
  const katEntry = k => { const n = k || 'Ohne Kategorie'; return katMap[n] || (katMap[n] = { kat: n, aus: 0, best: 0, lager: 0, profile: 0, artikel: 0 }); };
  s.artikel.filter(a => a.aktiv !== false).forEach(a => { katEntry(a.kategorie).artikel++; });
  aus.forEach(a => { katEntry(art(a.aid).kategorie).aus += Number(a.menge) || 0; });
  pos.forEach(p => { katEntry(art(p.aid).kategorie).best += Number(p.bestellt) || 0; });
  s.lager.forEach(l => { if (l.bestand > 0) katEntry(art(l.aid).kategorie).lager += Number(l.bestand) || 0; });
  Object.entries(stkProf).forEach(([aid, n]) => { katEntry(art(aid).kategorie).profile += n; });
  const kategorien = Object.values(katMap).sort((a, b) => b.aus - a.aus || b.best - a.best || b.profile - a.profile || a.kat.localeCompare(b.kat, 'de'));
  /* Lagerquote: Anteil der direkt ab Lager bedienten Mitarbeiter-Anforderungen */
  const direktAus = aus.filter(a => a.quelle === 'lager').reduce((t, a) => t + (Number(a.menge) || 0), 0);
  const posMa = pos.filter(p => p.mid !== LAGER_MID);
  const posLager = posMa.reduce((t, p) => t + (Number(p.ausLager) || 0), 0);
  const posBest = posMa.reduce((t, p) => t + (Number(p.bestellt) || 0), 0);
  const abLager = Math.max(posLager, direktAus);
  const lagerQuote = (abLager + posBest) > 0 ? Math.round(abLager / (abLager + posBest) * 100) : null;
  /* Lagerbestand ohne aktuellen Mitarbeiter-Bedarf (Ladenhüter / Überbestand-Hinweis) */
  const bdKeys = new Set();
  maAktiv.forEach(m => Object.entries(m.groessen || {}).forEach(([aid, v]) => { if (v && v.g) bdKeys.add(lagerKey(aid, v.g, v.l)); }));
  const ladenhueter = s.lager.filter(l => (l.bestand || 0) > 0 && !bdKeys.has(lagerKey(l.aid, l.g, l.l)))
    .map(l => ({ aid: l.aid, name: art(l.aid).name, g: l.g, l: l.l || '', bestand: l.bestand }))
    .sort((a, b) => b.bestand - a.bestand || a.name.localeCompare(b.name, 'de'));
  /* Grössenwechsel (Historie) */
  const histImJ = s.groessenhistorie.filter(h => imJ(h.datum) && h.alt && h.neu && h.neu !== 'zurückgesetzt').length;
  const bericht = BEREICHE.map(b => ({ id: b.id, name: b.name, ma: s.mitarbeiter.filter(m => m.status === 'aktiv' && bereichOk(m.bereich) === b.id).length, aus: s.ausgaben.filter(a => bereichOk(a.bereich) === b.id && imJ(a.datum)).reduce((t, a) => t + (Number(a.menge) || 0), 0), best: s.bestellungen.filter(x => bereichOk(x.bereich) === b.id && imJ(x.datum) && x.status !== 'storniert').length }));
  /* Ausgaben pro Mitarbeiter und pro Funktion */
  const ma = {};
  aus.forEach(a => { const o = ma[a.mid] = ma[a.mid] || { id: a.mid, name: a.name || maName(maOf(a.mid)), stk: 0, buch: 0 }; o.stk += Number(a.menge) || 0; o.buch++; });
  const topMa = Object.values(ma).map(o => { const m = maOf(o.id) || {}; return { ...o, funktion: m.funktion || '', status: m.status || '' }; }).sort((a, b) => b.stk - a.stk).slice(0, 10);
  const fn = {};
  Object.values(ma).forEach(o => { const m = maOf(o.id) || {}; const f = m.funktion || 'ohne Funktion'; const e = fn[f] = fn[f] || { funktion: f, ma: 0, stk: 0 }; e.stk += o.stk; e.ma++; });
  const funktionen = Object.values(fn).sort((a, b) => b.stk - a.stk);
  /* Grössenverteilung aller aktiven Mitarbeiter (alle Artikel) */
  const gv = {};
  maAktiv.forEach(m => Object.values(m.groessen || {}).forEach(v => { if (v && v.g) gv[v.g] = (gv[v.g] || 0) + 1; }));
  const grVerteilung = Object.entries(gv).map(([g, k]) => ({ g, k })).sort((x, y) => {
    const rx = stRang(x.g), ry = stRang(y.g);
    const ox = !rx ? 3 : rx.txt ? 0 : rx.einheit ? 2 : 1, oy = !ry ? 3 : ry.txt ? 0 : ry.einheit ? 2 : 1;
    if (ox !== oy) return ox - oy;
    if (rx && ry && rx.r !== ry.r) return rx.r - ry.r;
    return String(x.g).localeCompare(String(y.g), 'de', { numeric: true });
  });
  /* Mindestbestand-Count unabhängig von globalem S */
  let mindestN = 0;
  s.artikel.filter(a => a.aktiv !== false).forEach(a => mindestEintraege(a).forEach(x => { const b = s.lager.filter(l => l.aid === a.id && l.g === x.g && (l.l || '') === x.l).reduce((t, l) => t + (l.bestand || 0), 0); if (b < x.n) mindestN++; }));
  /* Artikelgesamtreihe für Tabelle/Export */
  const ids = new Set([...Object.keys(stk), ...Object.keys(stkP), ...Object.keys(stkProf)]);
  const artikelReihe = [...ids].map(id => ({ id, name: art(id).name, code: art(id).code || '', kat: art(id).kategorie || '', stk: stk[id] || 0, best: stkP[id] || 0, ...stGroessen(s, id, maAktiv) })).sort((a, b) => b.stk - a.stk || b.best - a.best || b.anzahl - a.anzahl || a.name.localeCompare(b.name, 'de'));
  const letzte = aAlle.slice().sort((a, b) => String(b.datum).localeCompare(String(a.datum)))[0] || null;
  const ausStk = aus.reduce((t, a) => t + (Number(a.menge) || 0), 0);
  return {
    jahr, bereich: bid || '', bereiche: bericht, jahre: stJahre(s), monate, quartale, jahreStat, topAus, topBest, topProf, groessenTop, groessenBasis, kategorien, ladenhueter, topMa, funktionen, grVerteilung, artikelReihe, letzte,
    kpi: {
      ausStk, ausBuch: aus.length,
      ausProMa: maAktiv.length ? Math.round(ausStk / maAktiv.length * 10) / 10 : 0,
      bestStk: pos.reduce((t, p) => t + (Number(p.bestellt) || 0), 0), bestellungen: bst.length,
      offen: bst.filter(b => ['offen', 'bestellt', 'teilweise geliefert'].includes(b.status)).length,
      artikelAktiv: s.artikel.filter(a => a.aktiv !== false).length,
      maAktiv: maAktiv.length, maMitGroessen: maAktiv.filter(m => Object.keys(m.groessen || {}).length).length,
      groessenEintraege: maAktiv.reduce((t, m) => t + Object.keys(m.groessen || {}).length, 0),
      anzahlArtAus: Object.keys(stk).length, anzahlMaAus: Object.keys(ma).length,
      staerkster: topAus[0] || null, staerksterProf: topProf[0] || null,
      maxMonat: monate.reduce((b, m) => m.stk > b.stk ? m : b, { stk: -1 }) || null,
      lagerQuote, abLager, posBest, histImJ,
      ladenhueterStk: ladenhueter.reduce((t, x) => t + x.bestand, 0),
      mindest: mindestN, lager: s.lager.reduce((t, l) => t + (l.bestand || 0), 0)
    }
  };
}
function statistikBlatt(wb, s) {
  const st = statistikData(s, '');
  const ws = wb.addWorksheet('Statistik', { views: [{ showGridLines: false }] });
  ws.getCell('A1').value = 'Statistik'; ws.getCell('A1').font = { bold: true, size: 18, color: { argb: 'FF005C59' } };
  ws.getCell('A2').value = 'Diese Auswertung wird beim Speichern im Tool aus den Daten dieser Datei berechnet und hier abgelegt. Sie ist eine Momentaufnahme – massgebend sind die Blätter Ausgaben, Bestellpositionen, Bestellungen und Grössen.'; ws.getCell('A2').font = { italic: true, color: { argb: 'FF6C757D' } };
  ws.getCell('A3').value = 'Berechnet am'; ws.getCell('A3').font = { bold: true }; ws.getCell('B3').value = new Date().toLocaleString('de-CH');
  let y = 5;
  const titel = t => { ws.getCell('A' + y).value = t; ws.getCell('A' + y).font = { bold: true, size: 13, color: { argb: 'FF005C59' } }; y++; };
  const tabelle = (headers, rows) => {
    const hr = ws.getRow(y); headers.forEach((h, i) => { const c = hr.getCell(i + 1); c.value = h; c.font = { bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = XL_STYLE.head; c.border = XL_BORDER; c.alignment = { vertical: 'middle', wrapText: true }; });
    y++;
    rows.forEach((r, ri) => { const row = ws.getRow(y); r.forEach((v, i) => { const c = row.getCell(i + 1); c.value = v === '' ? null : v; c.border = XL_BORDER; c.alignment = { vertical: 'middle' }; if (ri % 2) c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFAFBFB' } }; }); y++; });
    y += 2;
  };
  const k = st.kpi;
  titel('Kennzahlen (alle Jahre)');
  tabelle(['Kennzahl', 'Wert'], [['Ausgaben an Mitarbeiter (Stk)', k.ausStk], ['Ausgaben-Buchungen', k.ausBuch], ['Ø Ausgaben pro aktivem Mitarbeiter', k.ausProMa], ['Bestellt (Stk, ohne Storno)', k.bestStk], ['Bestellungen', k.bestellungen], ['davon offen', k.offen], ['Lagerquote (direkt ab Lager)', k.lagerQuote !== null ? k.lagerQuote + ' %' : '–'], ['Aktive Mitarbeiter', k.maAktiv], ['Aktive Mitarbeiter mit Grössen', k.maMitGroessen], ['Grösseneinträge aktiv', k.groessenEintraege], ['Artikel im Sortiment (aktiv)', k.artikelAktiv], ['Lagerbestand gesamt (Stk)', k.lager], ['Lagerbestand ohne aktiven Bedarf (Stk)', k.ladenhueterStk], ['Grössen unter Mindestbestand', k.mindest], ['Meist benutzter Artikel', k.staerkster ? k.staerkster.name + ' (' + k.staerkster.stk + ' Stk)' : '–']]);
  titel('Bereiche');
  tabelle(['Bereich', 'Aktive Mitarbeiter', 'Ausgaben (Stk)', 'Bestellungen'], st.bereiche.map(b => [b.name, b.ma, b.aus, b.best]));
  titel('Zeitraum: Ausgaben und Bestellungen');
  const zr = [['Gesamt (alle Jahre)', st.kpi.ausStk, st.kpi.ausBuch, st.kpi.bestStk, st.kpi.bestellungen], ...st.jahreStat.map(j => [j.jahr, j.stk, j.buch, j.best, j.bestellungen]), ...st.monate.filter(m => m.stk || m.best).map(m => [m.lbl + ' ' + m.jahr, m.stk, '', m.best, ''])];
  tabelle(['Zeitraum', 'Ausgaben (Stk)', 'Ausgaben (Buchungen)', 'Bestellt (Stk)', 'Bestellungen'], zr);
  titel('Saison / Quartale (alle Jahre)');
  tabelle(['Quartal', 'Ausgaben (Stk)', 'Bestellt (Stk)'], st.quartale.map(q => [q.lbl, q.stk, q.best]));
  titel('Kategorien');
  tabelle(['Kategorie', 'Aktive Artikel', 'Ausgaben (Stk)', 'Bestellt (Stk)', 'Lager (Stk)', 'Mitarbeiterprofile'], st.kategorien.length ? st.kategorien.map(c => [c.kat, c.artikel, c.aus, c.best, c.lager, c.profile]) : [['–', '', '', '', '', '']]);
  titel('Artikel (sortiert nach Ausgaben)');
  tabelle(['Artikel-ID', 'Artikel', 'Artikelcode', 'Ausgaben (Stk)', 'Bestellt (Stk)', 'Grössen bei aktiven MA', 'Ø-Grösse', 'Häufigste Grösse', 'Grössenverteilung'], st.artikelReihe.length ? st.artikelReihe.map(a => [a.id, a.name, a.code, a.stk, a.best, a.anzahl, a.avg || '', a.hfg || '', a.liste.map(x => x.g + ': ' + x.k).join(', ')]) : [['–', 'Noch keine Artikel vorhanden', '', '', '', '', '', '', '']]);
  titel('Mitarbeiter (Ausgaben im Zeitraum aller Jahre)');
  const maAlle = s.mitarbeiter.map(m => { const a = s.ausgaben.filter(x => x.mid === m.id); return [m.id, maName(m), m.funktion || '', m.status, a.reduce((t, x) => t + (Number(x.menge) || 0), 0), a.length]; }).filter(r => r[4] > 0).sort((a, b) => b[4] - a[4]);
  tabelle(['Mitarbeiter-ID', 'Mitarbeiter', 'Funktion', 'Status', 'Ausgaben (Stk)', 'Buchungen'], maAlle.length ? maAlle : [['–', 'Noch keine Ausgaben erfasst', '', '', '', '']]);
  titel('Grössenverteilung (aktive Mitarbeiter, alle Artikel)');
  tabelle(['Grösse', 'Anzahl Einträge'], st.grVerteilung.length ? st.grVerteilung.map(x => [x.g, x.k]) : [['–', '']]);
  [22, 40, 16, 15, 15, 14, 12, 14, 40].forEach((w, i) => { ws.getColumn(i + 1).width = w; });
  return ws;
}

async function exportWorkbook(state) {
  const s = state;
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Arbeitskleider-Tool'; wb.created = new Date(); wb.modified = new Date();
  const arts = s.artikel.slice().sort((a, b) => a.id.localeCompare(b.id));
  const aktArt = arts.filter(a => a.aktiv !== false);
  const bedarf = (() => { const map = {}; s.mitarbeiter.filter(m => m.status === 'aktiv').forEach(m => Object.entries(m.groessen || {}).forEach(([aid, v]) => { if (!v || !v.g) return; const k = lagerKey(aid, v.g, v.l) + '|' + bereichOk(m.bereich); map[k] = (map[k] || 0) + 1; })); return map; })();

  /* Übersicht */
  const ov = wb.addWorksheet('Übersicht', { views: [{ showGridLines: false }] });
  ov.getColumn(1).width = 28; ov.getColumn(2).width = 70;
  const title = ov.getCell('A1'); title.value = APP_NAME; title.font = { bold: true, size: 18, color: { argb: 'FF005C59' } };
  ov.getCell('A2').value = 'Datenbank-Datei des Arbeitskleider-Tools. Diese Datei wird beim Öffnen des Tools eingelesen und beim Speichern vollständig neu geschrieben.'; ov.getCell('A2').font = { italic: true, color: { argb: 'FF6C757D' } };
  const info = [
    ['Letzte Speicherung', new Date().toLocaleString('de-CH')],
    ['Format-Version', DB_VERSION],
    ['Mitarbeiter aktiv / total', s.mitarbeiter.filter(m => m.status === 'aktiv').length + ' / ' + s.mitarbeiter.length],
    ...BEREICHE.map(b => ['Aktive Mitarbeiter ' + b.name, s.mitarbeiter.filter(m => m.status === 'aktiv' && bereichOk(m.bereich) === b.id).length]),
    ['Artikel aktiv / total', aktArt.length + ' / ' + s.artikel.length],
    ['Lagerpositionen', s.lager.filter(l => l.bestand > 0).length],
    ['Lagerbestand gesamt (Stk)', s.lager.reduce((a, l) => a + (l.bestand || 0), 0)],
    ['Grössen unter Mindestbestand', (function () { const out = []; s.artikel.filter(a => a.aktiv !== false).forEach(a => mindestEintraege(a).forEach(x => { const b = s.lager.filter(l => l.aid === a.id && l.g === x.g && (l.l || '') === x.l).reduce((t, l) => t + (l.bestand || 0), 0); if (b < x.n) out.push(1); })); return out.length; })()],
    ['Bestellungen', s.bestellungen.length],
    ['Offene Bestellungen MA (offen / total)', s.anforderungen.filter(a => !a.erledigtAm && !a.storniert).length + ' / ' + s.anforderungen.length],
    ['Ausgaben', s.ausgaben.reduce((a, x) => a + x.menge, 0) + ' Stk in ' + s.ausgaben.length + ' Buchungen']
  ];
  info.forEach((r, i) => { ov.getCell(4 + i, 1).value = r[0]; ov.getCell(4 + i, 1).font = { bold: true }; ov.getCell(4 + i, 2).value = r[1]; });
  const yy0 = 14 + BEREICHE.length;
  ov.getCell(yy0, 1).value = 'Gelöschte Standardartikel'; ov.getCell(yy0, 1).font = { bold: true }; ov.getCell(yy0, 2).value = (s.meta.geloescht || []).join(', ');
  let yy = yy0 + 1;
  ov.getCell(yy++, 1).value = 'Blätter dieser Datenbank'; ov.getCell(yy - 1, 1).font = { bold: true, size: 13, color: { argb: 'FF005C59' } };
  [['Bereiche', 'Zuordnung Funktion → Bereich (Tierpflege & Handwerk oder Verwaltung & Shop). Neue Funktionen hier eintragen; nicht aufgeführte Funktionen gehören zu Tierpflege & Handwerk.'], ['Mitarbeiter', 'Übersicht aller Mitarbeiter mit Bereich und Grössen pro Artikel (zum Lesen und Drucken).'], ['Grössen', 'Detaildaten: eine Zeile pro Mitarbeiter und Artikel (wird beim Laden verwendet).'], ['Lager', 'Lagerbestand je Artikel, Grösse und Länge inkl. Bedarf und fehlenden Stück zum Mindestbestand. Mindestbestände stehen im Blatt Artikel.'],
    ['Ausgaben', 'Chronologisches Protokoll aller Ausgaben an Mitarbeiter.'], ['Bestellungen', 'Bestellungen mit Status und Summen.'], ['Bestellpositionen', 'Alle Positionen der Bestellungen inkl. Mengen aus Lager / Bestellung.'], ['Offene Bestellungen MA', 'Wünsche der Mitarbeiter: eine Zeile pro Artikel. Status wird beim Laden berechnet. Reservierte Stück bleiben im Lagerbestand, sind aber für den Mitarbeiter vorgemerkt. Abgegebene Stück stehen in den Ausgaben.'],
    ['Grössenhistorie', 'Protokoll der Grössenänderungen.'], ['Protokoll', 'Änderungsprotokoll des Tools.'], ['Statistik', 'Auswertung: meist benutzte Artikel, Top 10 bestellt, Durchschnittsgrössen, Jahres- und Monatsvergleich. Wird beim Speichern neu berechnet.']].forEach(r => { ov.getCell(yy, 1).value = r[0]; ov.getCell(yy, 1).font = { bold: true }; ov.getCell(yy, 2).value = r[1]; yy++; });

  /* Artikel */
  const aws = sheetFromRows(wb, 'Artikel', ['Artikel-ID', 'Artikel', 'Artikelcode', 'Kategorie', 'Schnitt', 'Grössentyp', 'Grössen', 'Aktiv', 'Mindestbestände (Grösse: Stk)'], arts.map(a => [a.id, a.name, a.code || '', a.kategorie || '', a.schnitt || '', a.typ || 'textil', a.groessen || '', a.aktiv === false ? 'nein' : 'ja', mindestText(a)]), [10, 40, 16, 16, 14, 14, 60, 7, 46], { rowStyle: row => { if (row.getCell(9).value) { row.getCell(9).font = { bold: true, color: { argb: 'FF005C59' } }; } } });

  /* Mitarbeiter-Übersicht */
  const maSort = s.mitarbeiter.slice().sort((a, b) => (a.status === b.status ? 0 : a.status === 'aktiv' ? -1 : 1) || maName(a).localeCompare(maName(b), 'de'));
  const mh = ['ID', 'Status', 'Nachname', 'Vorname', 'Funktion', 'Bereich', 'Eintritt', 'Austritt', 'Bemerkung', ...aktArt.map(a => a.name + '\n' + (a.code || ''))];
  const mw = [8, 9, 20, 18, 17, 22, 11, 11, 34, ...aktArt.map(() => 15)];
  const mws = sheetFromRows(wb, 'Mitarbeiter', mh, [], mw, { wrap: false, dateCols: [7, 8], zebra: false });
  maSort.forEach(m => {
    const row = mws.addRow([m.id, m.status === 'aktiv' ? 'aktiv' : 'inaktiv', m.nachname, m.vorname, m.funktion || '', bereichName(m.bereich), m.eintritt ? new Date(m.eintritt) : null, m.austritt ? new Date(m.austritt) : null, m.bemerkung || '', ...aktArt.map(a => { const v = m.groessen && m.groessen[a.id]; if (!v || !v.g) return ''; return groessenText(v.g, v.l) + (v.v ? '\n' + v.v : ''); })]);
    row.alignment = { vertical: 'middle', wrapText: true };
    row.eachCell({ includeEmpty: true }, c => { c.border = XL_BORDER; c.alignment = { vertical: 'middle', wrapText: true }; });
    row.getCell(7).numFmt = 'DD.MM.YYYY'; row.getCell(8).numFmt = 'DD.MM.YYYY';
    row.getCell(2).alignment = { vertical: 'middle', horizontal: 'center' };
    row.getCell(2).fill = m.status === 'aktiv' ? XL_STYLE.sub : XL_STYLE.grey;
    row.getCell(2).font = { bold: true, color: { argb: m.status === 'aktiv' ? 'FF005C59' : 'FF6C757D' } };
    row.getCell(6).font = { color: { argb: 'FF495057' } };
    aktArt.forEach((a, i) => { const v = m.groessen && m.groessen[a.id]; if (v && v.v) row.getCell(10 + i).fill = XL_STYLE.warn; });
  });
  mws.getColumn(2).alignment = { horizontal: 'center' };

  /* Grössen (DB) */
  const gRows = [];
  maSort.forEach(m => Object.entries(m.groessen || {}).filter(([, v]) => v && v.g).sort((a, b) => a[0].localeCompare(b[0])).forEach(([aid, v]) => { const a = ARTIKEL(aid) || { name: aid, code: '' }; gRows.push([m.id, maName(m), m.status, aid, a.name, a.code || '', v.g, v.l || '', v.v || '']); }));
  sheetFromRows(wb, 'Grössen', ['Mitarbeiter-ID', 'Mitarbeiter', 'Status', 'Artikel-ID', 'Artikel', 'Artikelcode', 'Grösse', 'Länge', 'Vermerk'], gRows, [13, 30, 9, 10, 36, 16, 14, 12, 30]);

  /* Lager */
  const lRows = s.lager.slice().sort((a, b) => { const aa = ARTIKEL(a.aid), bb = ARTIKEL(b.aid); if (a.aid !== b.aid) return a.aid.localeCompare(b.aid); return variantCmp(aa || {}, a, b); })
    .map(l => { const a = ARTIKEL(l.aid) || { name: l.aid, code: '', kategorie: '', schnitt: '' }; const kL = lagerKey(l.aid, l.g, l.l); const bd = BEREICH_IDS.reduce((t, b) => t + (bedarf[kL + '|' + b] || 0), 0); const mdm = mindestGet(a, l.g, l.l); const lowM = mdm > 0 && (l.bestand || 0) < mdm; return [l.aid, a.name, a.code || '', a.kategorie || '', a.schnitt || '', l.g, l.l || '', l.bestand || 0, bd, ...BEREICH_IDS.map(b => bedarf[kL + '|' + b] || 0), lowM ? mdm - (l.bestand || 0) : '', lowM ? 'Unter Mindestbestand' : '']; });
  const lFehl = 9 + BEREICHE.length, lHint = lFehl + 1;
const lws = sheetFromRows(wb, 'Lager', ['Artikel-ID', 'Artikel', 'Artikelcode', 'Kategorie', 'Schnitt', 'Grösse', 'Länge', 'Bestand', 'Bedarf (aktive MA)', ...BEREICHE.map(b => 'Bedarf ' + b.kurz), 'Fehlende z. Mindestbest.', 'Hinweis'], lRows, [10, 36, 16, 14, 14, 14, 12, 9, 17, 12, 12, 11, 24], { rowStyle: (row) => { const hint = row.getCell(lHint).value; if (hint) { row.getCell(lHint).fill = XL_STYLE.bad; row.getCell(lHint).font = { color: { argb: 'FFC8323C' }, bold: true }; } } });
  [8, 9, 10, 11].forEach(ci => { lws.getColumn(ci).numFmt = '0'; });

  /* Ausgaben */
  const aus = s.ausgaben.slice().sort((a, b) => b.datum.localeCompare(a.datum)).map(x => [x.datum, bereichName(x.bereich || (s.mitarbeiter.find(m => m.id === x.mid) || {}).bereich), x.mid, x.name, x.aid, (ARTIKEL(x.aid) || {}).name || x.aid, (ARTIKEL(x.aid) || {}).code || '', x.g, x.l || '', x.menge, x.quelle === 'bestellung' ? 'aus Bestellung' : 'aus Lager', x.nr || '', x.bemerkung || '']);
  sheetFromRows(wb, 'Ausgaben', ['Datum', 'Bereich', 'Mitarbeiter-ID', 'Mitarbeiter', 'Artikel-ID', 'Artikel', 'Artikelcode', 'Grösse', 'Länge', 'Menge', 'Quelle', 'Bestellnr', 'Bemerkung'], aus, [11, 13, 30, 10, 36, 16, 14, 12, 8, 14, 14, 30]);

  /* Bestellungen */
  const best = s.bestellungen.slice().sort((a, b) => b.nr.localeCompare(a.nr)).map(b => { const p = s.positionen.filter(x => x.nr === b.nr); const sum = f => p.reduce((a, x) => a + (x[f] || 0), 0); const lager = p.length && p.every(x => x.mid === LAGER_MID); return [b.nr, b.datum, bereichName(b.bereich), b.status, lager ? 'Lagerbestellung' : 'Mitarbeiter', p.length, sum('menge'), sum('ausLager'), sum('bestellt'), sum('geliefert'), b.notiz || '', b.geliefertAm ? new Date(b.geliefertAm) : '']; });
  sheetFromRows(wb, 'Bestellungen', ['Bestellnr', 'Datum', 'Bereich', 'Status', 'Art', 'Positionen', 'Menge total', 'Aus Lager', 'Zu bestellen', 'Geliefert', 'Notiz', 'Geliefert am'], best, [15, 11, 18, 15, 11, 12, 11, 13, 10, 40, 12]);

  /* Bestellpositionen */
  const pos = s.positionen.slice().sort((a, b) => a.nr.localeCompare(b.nr)).map(p => [p.nr, p.datum || (s.bestellungen.find(b => b.nr === p.nr) || {}).datum || '', bereichName(p.bereich || (s.bestellungen.find(b => b.nr === p.nr) || {}).bereich), p.mid, p.name, p.aid, (ARTIKEL(p.aid) || {}).name || p.aid, (ARTIKEL(p.aid) || {}).code || '', p.g, p.l || '', p.menge, p.ausLager, p.bestellt, p.geliefert, p.ausgabeAm || '', p.vermerk || '']);
  sheetFromRows(wb, 'Bestellpositionen', ['Bestellnr', 'Datum', 'Bereich', 'Mitarbeiter-ID', 'Mitarbeiter', 'Artikel-ID', 'Artikel', 'Artikelcode', 'Grösse', 'Länge', 'Menge', 'Aus Lager', 'Zu bestellen', 'Geliefert', 'Ausgabe am', 'Vermerk'], pos, [15, 11, 13, 30, 10, 36, 16, 14, 12, 8, 10, 12, 10, 12, 26]);

  /* Offene Bestellungen MA */
  const anfRows = [];
  s.anforderungen.slice().sort((a, b) => a.id.localeCompare(b.id)).forEach(a => { s.anfPos.filter(p => p.anf === a.id).forEach(p => { const ar = ARTIKEL(p.aid) || {}; anfRows.push([a.id, p.id, a.datum || '', a.ma, a.name, bereichName(a.bereich), p.aid, ar.name || p.aid, ar.code || '', p.g, p.l || '', p.menge, anfStatusText(p), p.reserviert ? 'ja' : 'nein', p.bestelltNr || '', p.abgegeben || 0, p.abgegebenAm ? new Date(p.abgegebenAm) : '', p.vermerk || '', a.notiz || '', a.erledigtAm ? new Date(a.erledigtAm) : '']); }); });
  const awn = sheetFromRows(wb, 'Offene Bestellungen MA', ['Anforderung', 'Position', 'Erstellt am', 'Mitarbeiter-ID', 'Mitarbeiter', 'Bereich', 'Artikel-ID', 'Artikel', 'Artikelcode', 'Grösse', 'Länge', 'Menge', 'Status', 'Reserviert', 'Bestellnr', 'Abgegeben', 'Abgegeben am', 'Vermerk', 'Notiz', 'Erledigt am'], anfRows, [12, 11, 30, 10, 36, 16, 14, 12, 8, 10, 12, 24, 9, 15, 11, 22, 40, 11, 11]);
  awn.getColumn(17).numFmt = 'DD.MM.YYYY'; awn.getColumn(19).numFmt = 'DD.MM.YYYY';
  awn.eachRow((row, n) => { if (n === 1) return; const st = String(row.getCell(12).value || ''); const cl = ANF_STATUS[st.split(' ')[0]] || (st.startsWith('abholbereit') ? 'ok' : ''); if (cl === 'bad') row.getCell(12).font = { color: { argb: 'FFC8323C' }, bold: true }; if (cl === 'ok') row.getCell(12).font = { color: { argb: 'FF1E7B4F' }, bold: true }; });

  /* Bereiche (Zuordnung Funktion → Bereich) */
  sheetFromRows(wb, 'Bereiche', ['Funktion', 'Bereich'], bereichRegeln(s).map(r => [r.funktion, bereichName(r.bereich)]), [30, 28]);

  /* Grössenhistorie */
  sheetFromRows(wb, 'Grössenhistorie', ['Datum', 'Mitarbeiter-ID', 'Mitarbeiter', 'Artikel', 'Alte Grösse', 'Neue Grösse'], s.groessenhistorie.map(h => [h.datum, h.mid, h.name, (ARTIKEL(h.aid) || {}).name || h.art || h.aid, h.alt, h.neu]), [11, 13, 30, 36, 16, 16]);

  /* Protokoll */
  sheetFromRows(wb, 'Protokoll', ['Zeitpunkt', 'Aktion', 'Details'], s.protokoll.map(p => [new Date(p.zeit), p.aktion, p.detail || '']), [18, 26, 90], { zebra: true });
  const pw = wb.getWorksheet('Protokoll'); pw.getColumn(1).numFmt = 'DD.MM.YYYY HH:MM';

  /* Statistik (wird beim Speichern aus den Daten dieser Datei berechnet) */
  statistikBlatt(wb, s);
  return wb.xlsx.writeBuffer();
}

function cellVal(v) { if (v === null || v === undefined) return ''; if (v instanceof Date) { return v.toISOString().slice(0, 10); } if (typeof v === 'object') { if ('text' in v) return String(v.text); if ('result' in v) return String(v.result ?? ''); if ('richText' in v) return v.richText.map(t => t.text).join(''); if (v instanceof Number) return v.valueOf(); } return v; }
function readSheet(wb, name) {
  const ws = wb.getWorksheet(name); if (!ws) return null;
  const headers = (ws.getRow(1).values || []).slice(1).map(h => String(cellVal(h)).trim());
  const rows = [];
  ws.eachRow({ includeEmpty: false }, (row, n) => { if (n === 1) return; const o = {}; headers.forEach((h, i) => { if (h) o[h] = cellVal(row.getCell(i + 1).value); }); if (Object.values(o).some(v => v !== '')) rows.push(o); });
  return rows;
}
async function importWorkbook(buf) {
  const wb = new ExcelJS.Workbook(); await wb.xlsx.load(buf);
  if (!wb.getWorksheet('Mitarbeiter')) throw new Error('Das ist keine gültige Datenbank-Datei (Blatt „Mitarbeiter“ fehlt).');
  const s = emptyState();
  /* Bereiche zuerst: Zuordnung Funktion → Bereich (fehlt das Blatt, gelten die Standard-Zuordnungen) */
  const rb = readSheet(wb, 'Bereiche');
  if (rb && rb.length) { const regeln = []; rb.forEach(r => { const f = String(r['Funktion'] || '').trim(), b = bereichAusText(r['Bereich']); if (f && b && !regeln.some(x => x.funktion.toLowerCase() === f.toLowerCase())) regeln.push({ funktion: f, bereich: b }); }); if (regeln.length) s.meta.bereichRegeln = regeln; }
  (readSheet(wb, 'Mitarbeiter') || []).forEach(r => {
    const id = String(r['ID'] || '').trim(); if (!id) return;
    s.mitarbeiter.push({ id, bereich: bereichAusText(r['Bereich']) || bereichAusFunktion(s, r['Funktion']), nachname: String(r['Nachname'] || ''), vorname: String(r['Vorname'] || ''), funktion: String(r['Funktion'] || ''), status: String(r['Status'] || 'aktiv').trim().toLowerCase() === 'inaktiv' ? 'inaktiv' : 'aktiv', eintritt: String(r['Eintritt'] || ''), austritt: String(r['Austritt'] || ''), bemerkung: String(r['Bemerkung'] || ''), groessen: {} });
  });
  (readSheet(wb, 'Grössen') || []).forEach(r => {
    const m = s.mitarbeiter.find(x => x.id === String(r['Mitarbeiter-ID']).trim()); if (!m) return;
    const aid = String(r['Artikel-ID'] || '').trim(), g = normSize(r['Grösse']); if (!aid || !g) return;
    m.groessen[aid] = { g, l: String(r['Länge'] || ''), v: String(r['Vermerk'] || '') };
  });
  const num = v => { const n = Number(v); return isFinite(n) ? n : 0; };
  const legacyMind = {}; /* alte Varianten-Mindestwerte aus dem Lager-Blatt */
  (readSheet(wb, 'Lager') || []).forEach(r => { const aid = String(r['Artikel-ID'] || '').trim(), g = normSize(r['Grösse']), l = String(r['Länge'] || ''); if (!aid || !g) return; const lm = num(r['Mindestbestand']); if (lm > 0) { legacyMind[aid] = legacyMind[aid] || {}; legacyMind[aid][mindestKey(g, l)] = lm; } s.lager.push({ aid, g, l, bestand: num(r['Bestand']) }); });
  (readSheet(wb, 'Ausgaben') || []).forEach(r => s.ausgaben.push({ datum: String(r['Datum'] || ''), bereich: bereichAusText(r['Bereich']) || (s.mitarbeiter.find(x => x.id === String(r['Mitarbeiter-ID'] || '')) || {}).bereich || 'tp', mid: String(r['Mitarbeiter-ID'] || ''), name: String(r['Mitarbeiter'] || ''), aid: String(r['Artikel-ID'] || ''), g: String(r['Grösse'] || ''), l: String(r['Länge'] || ''), menge: num(r['Menge']), quelle: String(r['Quelle'] || '') === 'aus Bestellung' ? 'bestellung' : 'lager', nr: String(r['Bestellnr'] || ''), bemerkung: String(r['Bemerkung'] || '') }));
  (readSheet(wb, 'Bestellungen') || []).forEach(r => s.bestellungen.push({ nr: String(r['Bestellnr'] || ''), datum: String(r['Datum'] || ''), bereich: bereichAusText(r['Bereich']) || '', status: String(r['Status'] || 'offen'), notiz: String(r['Notiz'] || ''), geliefertAm: String(r['Geliefert am'] || '').split('T')[0] }));
  (readSheet(wb, 'Bestellpositionen') || []).forEach(r => s.positionen.push({ nr: String(r['Bestellnr'] || ''), datum: String(r['Datum'] || ''), bereich: bereichAusText(r['Bereich']) || '', mid: String(r['Mitarbeiter-ID'] || ''), name: String(r['Mitarbeiter'] || ''), aid: String(r['Artikel-ID'] || ''), g: String(r['Grösse'] || ''), l: String(r['Länge'] || ''), menge: num(r['Menge']), ausLager: num(r['Aus Lager']), bestellt: num(r['Zu bestellen']), geliefert: num(r['Geliefert']), ausgabeAm: String(r['Ausgabe am'] || '').split('T')[0], vermerk: String(r['Vermerk'] || '') }));
  (readSheet(wb, 'Offene Bestellungen MA') || []).forEach(r => {
    const anr = String(r['Anforderung'] || '').trim(), aid = String(r['Artikel-ID'] || '').trim(), g = String(r['Grösse'] || ''); if (!anr || !aid || !g) return;
    let a = s.anforderungen.find(x => x.id === anr);
    const erl = String(r['Erledigt am'] || '').split('T')[0];
    if (!a) { a = { id: anr, datum: String(r['Erstellt am'] || '').split('T')[0], ma: String(r['Mitarbeiter-ID'] || ''), name: String(r['Mitarbeiter'] || ''), bereich: bereichAusText(r['Bereich']), notiz: String(r['Notiz'] || ''), erledigtAm: '', storniert: false }; s.anforderungen.push(a); }
    if (erl && !a.erledigtAm) a.erledigtAm = erl;
    const maxN = () => s.anfPos.filter(p => p.anf === anr).reduce((mx, p) => Math.max(mx, parseInt(String(p.id).split('-').pop(), 10) || 0), 0);
    const pid = String(r['Position'] || '').trim() || (anr + '-' + pad(maxN() + 1));
    s.anfPos.push({ id: pid, anf: anr, aid, g: normSize(g), l: String(r['Länge'] || ''), menge: Math.max(1, num(r['Menge']) || 1), vermerk: String(r['Vermerk'] || ''), reserviert: String(r['Reserviert'] || '').trim().toLowerCase() === 'ja', bestelltNr: String(r['Bestellnr'] || '').trim(), abgegeben: num(r['Abgegeben']), abgegebenAm: String(r['Abgegeben am'] || '').split('T')[0], storniert: String(r['Status'] || '').trim().toLowerCase() === 'storniert' });
  });
  /* Bestellpositionen: Anforderungs-Position über «AN-0001 · Vermerk» finden */
  /* 1) genaues Etikett «AN-0001 · Vermerk» (bei Bestellungen ohne Vermerk: über die Bestellnummer) */
  const anfByLabel = {}; s.anfPos.forEach(p => { if (p.vermerk) anfByLabel[p.anf + ' · ' + p.vermerk] = p.id; });
  s.positionen.forEach(p => { const m = String(p.vermerk || '').match(/^(AN-\d{4,}) · (.+)$/); if (m && anfByLabel[m[0]]) p.anf = anfByLabel[m[0]]; });
  /* 2) sonst in Reihenfolge zuordnen: gleiche Anforderung, über Bestellnr verknüpft oder noch nicht bestellt */
  const zu = new Set(s.positionen.map(p => p.anf).filter(Boolean));
  s.positionen.forEach(p => { if (p.anf) return; const m = String(p.vermerk || '').match(/^(AN-\d{4,})(?: · |$)/); if (!m) return;
    const rest = String(p.vermerk).slice(m[0].length);
    const kand = s.anfPos.filter(x => x.anf === m[1] && !x.storniert && !zu.has(x.id) && (x.bestelltNr === p.nr || !x.bestelltNr));
    const mit = kand.filter(x => x.bestelltNr === p.nr); const ex = (mit.length ? mit : kand).filter(x => (x.vermerk || '') === rest); const wahl = ex.length ? ex : (mit.length ? mit : kand);
    if (wahl.length) { p.anf = wahl[0].id; zu.add(p.anf); } });
  s.zaehler.anforderung = s.anforderungen.reduce((a, x) => Math.max(a, parseInt(String(x.id).replace(/\D/g, ''), 10) || 0), 0);
  (readSheet(wb, 'Grössenhistorie') || []).forEach(r => s.groessenhistorie.push({ datum: String(r['Datum'] || ''), mid: String(r['Mitarbeiter-ID'] || ''), name: String(r['Mitarbeiter'] || ''), aid: String(r['Artikel-ID'] || ''), alt: String(r['Alte Grösse'] || ''), neu: String(r['Neue Grösse'] || '') }));
  (readSheet(wb, 'Protokoll') || []).forEach(r => { const z = cellVal(r['Zeitpunkt']); s.protokoll.push({ zeit: z instanceof Date ? z.toISOString() : String(z || ''), aktion: String(r['Aktion'] || ''), detail: String(r['Details'] || '') }); });

  /* Artikel: aus DB-Datei lesen, falls Blatt vorhanden, sonst mitliefern */
  const ar = readSheet(wb, 'Artikel');
  if (ar && ar.length) ar.forEach(r => { const aid = String(r['Artikel-ID'] || '').trim(); s.artikel.push({ id: aid, name: String(r['Artikel'] || ''), code: String(r['Artikelcode'] || ''), kategorie: String(r['Kategorie'] || ''), schnitt: String(r['Schnitt'] || ''), typ: String(r['Grössentyp'] || 'textil'), groessen: String(r['Grössen'] || ''), aktiv: String(r['Aktiv'] || 'ja').trim().toLowerCase() !== 'nein', mindest: (r['Mindestbestände (Grösse: Stk)'] !== undefined ? String(r['Mindestbestände (Grösse: Stk)'] || '') : (num(r['Mindestbestand']) > 0 ? num(r['Mindestbestand']) : 0)), mindestG: String(r['Standardgrösse'] || ''), mindestL: String(r['Standardlänge'] || '') }); });
  else s.artikel = START_DATA.artikel.map(a => ({ ...a, aktiv: true }));
  s.artikel.forEach(a => { ensureMindest(a); if (!Object.keys(a.mindest).length && legacyMind[a.id]) a.mindest = Object.assign({}, legacyMind[a.id]); });
  /* fehlende Artikel (neue Artikelcodes in alten DB-Dateien) ergänzen */
  const ov = wb.getWorksheet('Übersicht');
  if (ov) { ov.eachRow(row => { const k = String(cellVal(row.getCell(1).value)), v = String(cellVal(row.getCell(2).value)); if (k === 'Gelöschte Standardartikel') s.meta.geloescht = v.split(',').map(x => x.trim()).filter(Boolean); else if (k === 'Empfänger E-Mail') s.meta.org.empfaenger = v; if (k === 'Betreff-Vorlage') s.meta.org.betreff = v; if (k === 'Mailtext-Vorlage') s.meta.org.mailtext = v; if (k === 'Speicherort (Ordner)') s.meta.org.speicherort = v; }); }
  /* fehlende Artikel (neue Artikelcodes in alten DB-Dateien) ergänzen, endgültig gelöschte nicht */
  START_DATA.artikel.forEach(a => { const x = s.artikel.find(y => y.id === a.id); if (!x) { if (!(s.meta.geloescht || []).includes(a.id)) s.artikel.push({ ...a, aktiv: true }); } else if (x.typ === 'hose' && a.typ && a.typ !== 'hose') x.typ = a.typ; });
  s.zaehler.mitarbeiter = s.mitarbeiter.reduce((a, m) => Math.max(a, parseInt(String(m.id).replace(/\D/g, ''), 10) || 0), 0);
  s.zaehler.bestellung = s.bestellungen.reduce((a, b) => Math.max(a, parseInt(String(b.nr).split('-').pop(), 10) || 0), 0);
  return migrate(s);
}
async function exportWorkbookWithOrg(s) {
  /* Org-Einstellungen in Übersicht-Blatt ergänzen */
  const buf = await exportWorkbook(s);
  const wb = new ExcelJS.Workbook(); await wb.xlsx.load(buf);
  const ov = wb.getWorksheet('Übersicht'); let y = ov.rowCount + 2;
  ov.getCell(y, 1).value = 'E-Mail-Vorlage für Bestellungen'; ov.getCell(y, 1).font = { bold: true, size: 13, color: { argb: 'FF005C59' } }; y++;
  [['Speicherort (Ordner)', s.meta.org.speicherort || ''], ['Empfänger E-Mail', s.meta.org.empfaenger || ''], ['Betreff-Vorlage', s.meta.org.betreff || ''], ['Mailtext-Vorlage', s.meta.org.mailtext || '']].forEach(r => { ov.getCell(y, 1).value = r[0]; ov.getCell(y, 1).font = { bold: true }; ov.getCell(y, 2).value = r[1]; ov.getCell(y, 2).alignment = { wrapText: true, vertical: 'top' }; if (r[0].startsWith('Mailtext')) { ov.getRow(y).height = 80; } y++; });
  return wb.xlsx.writeBuffer();
}
async function trackFile(f) {
  try { if (!f) { if (!fileHandle) return; f = await fileHandle.getFile(); } fileMeta = { name: f.name, size: f.size, lastModified: f.lastModified, since: new Date() }; unsereMtime = f.lastModified || 0; fremdGeaendert = false; externGemeldet = false; lastSaveAt = f.lastModified || Date.now(); lastSaveArt = 'datei'; }
  catch (e) { if (fileHandle) fileMeta = Object.assign(fileMeta || {}, { name: fileHandle.name, since: new Date() }); }
}
/* Wurde die Excel-Datei seit unserem letzten Laden/Speichern von anderswo verändert (z. B. anderes Fenster, anderer PC)? */
async function pruefeExtern() {
  if (!fileHandle || !unsereMtime || typeof fileHandle.getFile !== 'function') return false;
  try { const f = await fileHandle.getFile(); if (f.lastModified && f.lastModified !== unsereMtime) fremdGeaendert = true; }
  catch (e) { }
  return fremdGeaendert;
}

/* Datei-Zugriff */
function handleTot(e) { return ['NotFoundError', 'NotAllowedError', 'NotReadableError', 'SecurityError', 'InvalidStateError'].includes(String((e || {}).name || '')); }
async function forgetHandle() { fileHandle = null; try { await idbSet('file', null); } catch (e) { } }
async function forgetDir() { dirHandle = null; fileHandle = null; try { await idbSet('dir', null); } catch (e) { } }

/* ---------- Tool-Ordner: Tool und Excel-Datei liegen immer im gleichen Ordner ---------- */
function ordnerPickerOk() { return !!window.showDirectoryPicker; }
/* Ordner und Dateiname des Tools (bei file://-Seiten liefert Chrome den vollständigen Pfad) */
function toolPfad() {
  try {
    if (location.protocol !== 'file:') return { ordner: '', datei: '' };
    const p = decodeURIComponent((location.host ? '//' + location.host : '') + (location.pathname || ''));
    const i = Math.max(p.lastIndexOf('/'), p.lastIndexOf('\\'));
    let ordner = p.slice(0, i);
    if (/^\/[A-Za-z]:/.test(ordner)) ordner = ordner.slice(1);
    if (ordner.startsWith('//')) ordner = '\\\\' + ordner.slice(2); /* Netzlaufwerk \\server\freigabe */
    return { ordner: ordner.replace(/\//g, '\\'), datei: p.slice(i + 1) };
  } catch (e) { return { ordner: '', datei: '' }; }
}
function ordnerText() { const tp = toolPfad(); return tp.ordner || (S && S.meta && S.meta.org && String(S.meta.org.speicherort || '').trim()) || (dirHandle ? dirHandle.name : ''); }
async function ordnerPerm(h, ask) {
  if (!h || !h.queryPermission) return true;
  let p = 'prompt'; try { p = await h.queryPermission({ mode: 'readwrite' }); } catch (e) { return true; }
  if (p !== 'granted' && ask) { try { p = await h.requestPermission({ mode: 'readwrite' }); } catch (e) { } }
  return p === 'granted';
}
/* Excel-Datei im Ordner finden: fester Name, sonst die einzige passende .xlsx (die Tool-Datei zählt nicht) */
async function findeDbDatei(h) {
  try { return { fh: await h.getFileHandle(dbName), neu: false }; } catch (e) { if (!e || e.name !== 'NotFoundError') throw e; }
  const tool = (toolPfad().datei || '').toLowerCase(); const kand = [];
  for await (const [name, fh] of h.entries()) {
    if (!fh || fh.kind !== 'file' || !/\.xlsx$/i.test(name) || name.startsWith('~$') || name.toLowerCase() === tool) continue;
    let lm = 0; try { lm = (await fh.getFile()).lastModified || 0; } catch (e) { }
    kand.push({ name, fh, lm });
  }
  if (kand.length === 1) { dbName = kand[0].name; return { fh: kand[0].fh, neu: false }; }
  if (kand.length > 1) {
    const pref = kand.find(k => k.name.toLowerCase() === 'arbeitskleider-datenbank.xlsx');
    const wahl = pref || kand.slice().sort((a, b) => b.lm - a.lm)[0];
    dbName = wahl.name; return { fh: wahl.fh, neu: false, mehrere: kand.map(k => k.name) };
  }
  return { neu: true };
}
/* Ordner mit dem Tool wählen (einmalig) und die Excel-Datei darin laden */
async function connectFolder(interaktiv) {
  if (!ordnerPickerOk()) throw new Error('Dieser Browser unterstützt die Ordnerwahl nicht. Bitte verwenden Sie Chrome.');
  if (interaktiv || !dirHandle) dirHandle = await window.showDirectoryPicker({ id: 'zb-akl-ordner', mode: 'readwrite', startIn: 'documents' });
  if (!(await ordnerPerm(dirHandle, true))) { dirHandle = null; throw new Error('Der Zugriff auf den Ordner wurde nicht erlaubt. Bitte wählen Sie den Ordner erneut aus und lassen Sie „Änderungen zulassen“ zu.'); }
  await idbSet('dir', dirHandle); ordnerWartet = false;
  const tp = toolPfad();
  if (tp.ordner && S) S.meta.org.speicherort = tp.ordner;
  const r = await findeDbDatei(dirHandle);
  if (r.mehrere) log('Ordner enthält mehrere Excel-Dateien', 'Verwendet: ' + dbName + ' (übrige: ' + r.mehrere.filter(x => x !== dbName).join(', ') + ')');
  if (r.neu) {
    const ort = ordnerText() || dirHandle.name;
    const ok = await confirmDialog('Excel-Datei im Tool-Ordner anlegen', `<p>Im Ordner <b>${esc(ort)}</b> liegt noch keine Excel-Datei.</p><p>Soll das Tool hier <b>${esc(dbName)}</b> anlegen? Alle Daten werden nur in dieser Datei gespeichert – jede Person mit Zugriff auf den Ordner arbeitet danach mit denselben Daten.</p>`, 'Datei anlegen');
    if (!ok) { await forgetDir(); render(); return false; }
    fileHandle = null; fileMeta = null;
    await writeToHandle(await exportWorkbookWithOrg(S));
    setDirty(false); persistLocal(); log('Neue Datenbank angelegt', dbName);
    await applyLoadedState(S, 'Neue Datenbank im Tool-Ordner angelegt: ' + dbName);
    return true;
  }
  fileHandle = r.fh;
  return await loadHandle(r.fh, false, false);
}
function fehlerText(e, datei) {
  e = e || {}; const n = String(e.name || ''), m = String(e.message || '');
  const d = datei ? 'Die Excel-Datei «' + datei + '»' : 'Die Excel-Datei';
  if (n === 'AbortError') return '';
  if (n === 'NotFoundError') return dirHandle ? 'Der Tool-Ordner oder die Excel-Datei darin wurde nicht gefunden. Wurde der Ordner verschoben oder umbenannt? Bitte den Ordner neu auswählen.' : d + ' wurde nicht gefunden. Sie wurde vermutlich in Excel neu gespeichert, verschoben oder umbenannt.';
  if (n === 'NotAllowedError' || n === 'SecurityError') return 'Der Zugriff auf die Datei wurde nicht erlaubt. Bitte bestätigen Sie die Abfrage des Browsers mit „Zulassen“.';
  if (n === 'NotReadableError') return d + ' kann nicht gelesen werden. Ist sie gerade in Excel geöffnet? Bitte schliessen Sie die Datei in Excel und versuchen Sie es erneut.';
  if (n === 'InvalidStateError') return d + ' ist nicht mehr verfügbar. Bitte wählen Sie die Datei neu aus.';
  if (n === 'QuotaExceededError' || n === 'NS_ERROR_DOM_QUOTA_REACHED') return 'Der Speicher des Browsers ist voll. Bitte leeren Sie den Download-Ordner und versuchen Sie es erneut.';
  if (/zip|end of data|corrupt|undefined is not a function|Cannot read propert|Invalid/i.test(m)) return 'Die Datei ist keine gültige Excel-Datei (xlsx) oder sie ist beschädigt.';
  if (/[äöüÄÖÜ]|Bitte|Datei|Datenbank|Zugriff|fehl|nicht|GitHub|Update|Version/i.test(m)) return m;
  return 'Unerwarteter Fehler beim Zugriff auf die Datei. Bitte versuchen Sie es erneut oder wählen Sie die Datei neu aus.';
}
async function writeToHandle(buf) {
  if (!dirHandle) {
    if (!fileHandle) return false; // Fallback ohne Ordnerwahl: einzelne Datei
    const perm = await fileHandle.queryPermission({ mode: 'readwrite' });
    if (perm !== 'granted') throw new Error('Kein Schreibzugriff auf die Datei. Bitte erneut „Datenbank öffnen“ wählen.');
    const w = await fileHandle.createWritable(); await w.write(buf); await w.close(); await trackFile(); return true;
  }
  if (!(await ordnerPerm(dirHandle, true))) throw new Error('Kein Schreibzugriff auf den Tool-Ordner. Bitte unter „Daten & Excel“ erneut „Ordner mit dem Tool auswählen“ wählen und den Zugriff zulassen.');
  const fh = await dirHandle.getFileHandle(dbName, { create: true });
  fileHandle = fh;
  const w = await fh.createWritable(); await w.write(buf); await w.close(); await trackFile(); return true;
}
async function saveDatabase(opts) {
  const auto = !!(opts && opts.auto);
  if (saveLaeuft || !S) return false;
  if (auto && !fileHandle) return false;              // ohne Ordner-Datei gibt es kein stilles Speichern (sonst Download)
  if (fremdGeaendert && !auto) {
    if (!await confirmDialog('Excel-Datei wurde anderswo geändert', '<p>Die Excel-Datei wurde seit dem letzten Laden oder Speichern an einem anderen Ort verändert (z. B. in einem anderen Fenster oder auf einem anderen PC). Wenn Sie jetzt speichern, werden diese Änderungen überschrieben.</p><p class="mb0">Besser: unter „Daten &amp; Excel“ → «Neu einlesen» wählen. Hier können Sie trotzdem speichern.</p>', 'Trotzdem speichern', true)) return false;
  }
  saveLaeuft = true;
  try {
  const buf = await exportWorkbookWithOrg(S);
  if (fileHandle) {
    try { await writeToHandle(buf); setDirty(false); log(auto ? 'Automatisch gespeichert' : 'In Excel gespeichert', fileHandle.name); persistLocal();
      autoErrGemeldet = false;
      lastSaveAt = Date.now(); lastSaveArt = auto ? 'auto' : 'manuell'; autoSaveAt = auto ? lastSaveAt : autoSaveAt;
      if (typeof updateSaveState === 'function') updateSaveState();
      if (!auto) toast('Datenbank gespeichert: ' + fileHandle.name); return true; }
    catch (e) { console.warn(e); const tot = handleTot(e), nm = fileHandle && fileHandle.name;
      if (tot) await forgetHandle();
      if (auto) { if (!autoErrGemeldet) { autoErrGemeldet = true; toast('Automatisches Speichern nicht möglich: ' + fehlerText(e, nm), 'err'); } return false; }
      toast(fehlerText(e, nm), 'err'); return false; }
  }
  if (ordnerPickerOk() && !window.__zbNoLock) { toast('Bitte zuerst die Excel-Datenbank verbinden – erst dann kann gespeichert werden.', 'warn'); return false; }
  downloadBlob(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Arbeitskleider-Datenbank.xlsx');
  setDirty(false); persistLocal(); if (typeof render === 'function') render(); toast(fileHandle ? 'Zusätzlich als Sicherung heruntergeladen: Arbeitskleider-Datenbank.xlsx' : 'Datenbank als Datei heruntergeladen (Firefox-Modus). Legen Sie sie auf dem PC ab.');
  } finally { saveLaeuft = false; }
}
function downloadBlob(blob, name) { const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(u); a.remove(); }, 500); }
async function applyLoadedState(st, source) { S = st; persistLocal(); setDirty(false); if (typeof onStateLoaded === 'function') onStateLoaded(source); }

/* ---------- PDF ---------- */
function pdfHeader(doc, title, subtitle, meta) {
  const W = 210;
  doc.setFillColor(0, 92, 89); doc.rect(0, 0, W, 27, 'F');
  doc.setFillColor(255, 199, 32); doc.rect(0, 27, W, 1.6, 'F');
  doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(17); doc.text('ZOO BASEL', 14, 13);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.text('Arbeitskleider Zoo Basel', 14, 19.5);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.text(title, W - 14, 12, { align: 'right' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.text(subtitle || '', W - 14, 18.5, { align: 'right' });
  let y = 38; doc.setTextColor(33, 37, 41);
  (meta || []).forEach(([k, v]) => { doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.text(k, 14, y); doc.setFont('helvetica', 'normal'); doc.text(String(v ?? ''), 52, y); y += 5.6; });
  return y + 3;
}
function pdfFooter(doc) {
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) { doc.setPage(i); doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(120, 128, 134); doc.text('Zoo Basel – Arbeitskleider · ' + fmtDate(today()), 14, 290); doc.text('Seite ' + i + ' von ' + n, 196, 290, { align: 'right' }); }
}
function tableStyle(doc, startY, head, body, opts = {}) {
  doc.autoTable({ startY, head: [head], body, margin: { left: 14, right: 14 }, styles: { font: 'helvetica', fontSize: 9, cellPadding: 2.2, lineColor: [222, 226, 230], lineWidth: 0.1 }, headStyles: { fillColor: [0, 92, 89], textColor: 255, fontStyle: 'bold', fontSize: 9 }, alternateRowStyles: { fillColor: [246, 249, 249] }, columnStyles: opts.columnStyles, didDrawPage: (d) => {} });
  return doc.lastAutoTable.finalY;
}
function pdfBestellung(b) {
  const { jsPDF } = window.jspdf; const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pos = S.positionen.filter(p => p.nr === b.nr && p.bestellt > 0);
  let y = pdfHeader(doc, 'Bestellung', 'Nr. ' + b.nr, [['Bestellnummer', b.nr], ['Datum', fmtDate(b.datum)], ['Empfänger', S.meta.org.empfaenger || '—'], ['Bereich', bereichName(b.bereich) + (b.lager && pos.every(p => p.lager || p.mid === LAGER_MID) ? ' (Lagerbestellung)' : '')], ['Status', b.status]]);
  if (!pos.length) { doc.setFontSize(11); doc.text('Alle Positionen dieser Bestellung wurden aus dem Lager entnommen. Es ist keine Nachbestellung nötig.', 14, y + 4); }
  else {
    const nurLager = pos.every(p => p.mid === LAGER_MID);
    const agg = {}; pos.forEach(p => { const k = lagerKey(p.aid, p.g, p.l); agg[k] = agg[k] || { aid: p.aid, g: p.g, l: p.l, menge: 0 }; agg[k].menge += p.bestellt; });
    const mitL = Object.values(agg).some(x => x.l) || (!nurLager && pos.some(p => p.l)); /* Länge-Spalte nur, wenn eine Länge erfasst ist */
    const rows = Object.values(agg).map(x => { const a = ARTIKEL(x.aid) || {}; return mitL ? [a.name || x.aid, a.code || '', x.g, x.l || '', x.menge] : [a.name || x.aid, a.code || '', x.g, x.menge]; }).sort((a, c) => a[0].localeCompare(c[0], 'de'));
    const mi = mitL ? 4 : 3;
    rows.push([{ content: 'Total zu bestellen', colSpan: mi, styles: { fontStyle: 'bold', halign: 'right' } }, { content: rows.reduce((s, r) => s + r[mi], 0), styles: { fontStyle: 'bold' } }]);
    const cs = mitL ? { 0: { cellWidth: 70 }, 1: { cellWidth: 30 }, 2: { cellWidth: 18 }, 3: { cellWidth: 24 }, 4: { halign: 'right', cellWidth: 18, fontStyle: 'bold' } } : { 0: { cellWidth: 80 }, 1: { cellWidth: 30 }, 2: { cellWidth: 22 }, 3: { halign: 'right', cellWidth: 18, fontStyle: 'bold' } };
    y = tableStyle(doc, y, mitL ? ['Artikel', 'Code', 'Grösse', 'Länge', 'Menge'] : ['Artikel', 'Code', 'Grösse', 'Menge'], rows, { columnStyles: cs });
    if (!nurLager) {
      y += 6; doc.setFontSize(9); doc.setTextColor(90, 96, 100);
      doc.text('Aufteilung je Mitarbeiter (nur Nachbestellungen):', 14, y); y += 3;
      const per = pos.slice().sort((a, c) => a.name.localeCompare(c.name, 'de')).map(p => { const a = ARTIKEL(p.aid) || {}; const lager = p.lager || p.mid === LAGER_MID; return mitL ? [lager ? 'Lagerbestand' : p.name, a.name || p.aid, a.code || '', p.g, p.l || '', p.bestellt] : [lager ? 'Lagerbestand' : p.name, a.name || p.aid, a.code || '', p.g, p.bestellt]; });
      y = tableStyle(doc, y, mitL ? ['Mitarbeiter', 'Artikel', 'Code', 'Grösse', 'Länge', 'Menge'] : ['Mitarbeiter', 'Artikel', 'Code', 'Grösse', 'Menge'], per, { columnStyles: { [mi + 1]: { halign: 'right', fontStyle: 'bold', cellWidth: 16 } } });
    }
  }
  if (b.notiz) { y += 6; doc.setFontSize(9); doc.setTextColor(90, 96, 100); doc.text('Notiz: ' + b.notiz, 14, y, { maxWidth: 182 }); }
  pdfFooter(doc); return doc;
}
function pdfAusgabe(b) {
  const { jsPDF } = window.jspdf; const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pos = S.positionen.filter(p => p.nr === b.nr && p.ausLager > 0);
  const meta = [['Bestellnummer', b.nr], ['Datum', fmtDate(b.datum)], ['Bereich', bereichName(b.bereich)]];
  let y0 = pdfHeader(doc, 'Ausgabeliste', 'Nr. ' + b.nr, meta);
  if (!pos.length) { doc.setFontSize(11); doc.text('In dieser Bestellung wurden keine Artikel aus dem Lager entnommen.', 14, y0 + 4); pdfFooter(doc); return doc; }
  const byMa = {}; pos.forEach(p => { byMa[p.mid] = byMa[p.mid] || []; byMa[p.mid].push(p); });
  let first = true;
  Object.entries(byMa).forEach(([mid, ps]) => {
    let y;
    if (!first) { doc.addPage(); y = pdfHeader(doc, 'Ausgabeliste', 'Nr. ' + b.nr, meta); } else y = y0;
    first = false;
    y += 3; doc.setFontSize(13); doc.setFont('helvetica', 'bold'); doc.setTextColor(0, 92, 89); doc.text(ps[0].name, 14, y); y += 4.5;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(108, 117, 125); doc.text(mid + ' · Ausgabe gemäss Bestellung ' + b.nr + ' vom ' + fmtDate(b.datum), 14, y);
    doc.setTextColor(33, 37, 41);
    const mitL = ps.some(p => p.l);
    y = tableStyle(doc, y + 4, mitL ? ['Artikel', 'Code', 'Grösse', 'Länge', 'Menge'] : ['Artikel', 'Code', 'Grösse', 'Menge'], ps.map(p => { const a = ARTIKEL(p.aid) || {}; return mitL ? [a.name || p.aid, a.code || '', p.g, p.l || '', p.ausLager] : [a.name || p.aid, a.code || '', p.g, p.ausLager]; }), { columnStyles: { [mitL ? 4 : 3]: { halign: 'right', fontStyle: 'bold', cellWidth: 16 } } });
    y += 20; doc.setFontSize(9); doc.setTextColor(33, 37, 41);
    doc.text('Erhalten am: ____________________', 14, y); doc.text('Unterschrift Mitarbeiter: ____________________', 105, y);
    doc.setTextColor(108, 117, 125); doc.setFontSize(8); doc.text('Rückgabe bei Austritt: ________________________________', 14, y + 12);
  });
  pdfFooter(doc); return doc;
}

/* ---------- E-Mail-Entwurf (.eml mit PDF-Anhang) ---------- */
function b64toLines(b64) { return b64.replace(/\s+/g, '').replace(/.{76}/g, '$&\r\n').replace(/\r\n$/, ''); }
function utf8b64(str) { return btoa(unescape(encodeURIComponent(str))); }
function fold76(s) { return b64toLines(s); }
function buildEml(to, subject, body, att) {
  const boundary = '=_zbak_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
  const subj = '=?UTF-8?B?' + utf8b64(subject) + '?=';
  let eml = 'From: ' + (S.meta.org.firma || 'Zoo Basel') + ' <' + (S.meta.org.absender || 'arbeitskleider@zoobasel.ch') + '>\r\n';
  eml += 'To: ' + (to || '') + '\r\n';
  eml += 'Subject: ' + subj + '\r\nMIME-Version: 1.0\r\nContent-Type: multipart/mixed; boundary="' + boundary + '"\r\n\r\n';
  eml += '--' + boundary + '\r\nContent-Type: text/plain; charset="UTF-8"\r\nContent-Transfer-Encoding: base64\r\n\r\n' + fold76(utf8b64(body)) + '\r\n\r\n';
  att.forEach(a => { eml += '--' + boundary + '\r\nContent-Type: ' + a.mime + '; name="' + a.name + '"\r\nContent-Transfer-Encoding: base64\r\nContent-Disposition: attachment; filename="' + a.name + '"\r\n\r\n' + fold76(a.base64) + '\r\n\r\n'; });
  eml += '--' + boundary + '--\r\n';
  return new Blob([eml], { type: 'message/rfc822' });
}
function sendAsEml(b, what) {
  const o = S.meta.org;
  const fill = t => String(t || '').replace(/\{nr\}/g, b.nr).replace(/\{datum\}/g, fmtDate(b.datum)).replace(/\{bereich\}/g, bereichName(b.bereich)).replace(/\{bereich-kurz\}/g, bereichKurz(b.bereich));
  const subject = fill(o.betreff || 'Bestellung Arbeitskleidung {bereich} Nr. {nr}');
  const body = fill(o.mailtext || '');
  const atts = [];
  if (what === 'lieferant') { const d = pdfBestellung(b); atts.push({ name: 'Bestellung_' + b.nr + '.pdf', mime: 'application/pdf', base64: d.output('datauristring').split(',')[1] }); }
  else { const d = pdfAusgabe(b); atts.push({ name: 'Ausgabeliste_' + b.nr + '.pdf', mime: 'application/pdf', base64: d.output('datauristring').split(',')[1] }); }
  downloadBlob(buildEml(o.empfaenger || '', subject, body, atts), 'E-Mail_' + (what === 'lieferant' ? 'Bestellung' : 'Ausgabeliste') + '_' + b.nr + '.eml');
}
