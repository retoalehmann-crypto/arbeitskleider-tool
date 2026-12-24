/* Arbeitskleider-Tool Zoo Basel – Kern: Datenmodell, Excel-Datenbank, PDF, EML */
'use strict';
const DB_VERSION = 2;
const LS_KEY = 'zb_akl_state_v1';
const APP_NAME = 'Arbeitskleider Tierpflege Zoo Basel';
const APP_VERSION = '1.0.7', APP_DATUM = '2026-12-24';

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
function typLabel(t) { return ({ textil: 'Textilgrösse', hose: 'Hose mit Länge', shorts: 'Hose/Shorts', latzhose: 'Latzhose', hut: 'Hut (cm)', einheit: 'Einheitsgrösse' })[t] || t; }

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
function bedarfMap() { // aid|g|l -> Anzahl aktive MA
  const map = {};
  S.mitarbeiter.filter(m => m.status === 'aktiv').forEach(m => Object.entries(m.groessen || {}).forEach(([aid, v]) => { if (!v || !v.g) return; const k = lagerKey(aid, v.g, v.l); map[k] = (map[k] || 0) + 1; }));
  return map;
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
function createLagerBestellung(rows, notiz) {
  const nr = nextBestellNr(); const datum = today();
  rows.forEach(p => S.positionen.push({ nr, datum, mid: LAGER_MID, name: 'Lagerbestand', aid: p.aid, g: p.g, l: p.l || '', menge: p.menge, ausLager: 0, bestellt: p.menge, geliefert: 0, ausgabeAm: '', vermerk: p.vermerk || '' }));
  S.bestellungen.push({ nr, datum, status: 'offen', lager: true, notiz: notiz || 'Lagerbestellung (Mindestbestand)', geliefertAm: '' });
  commit('Lagerbestellung erstellt', nr + ': ' + rows.length + ' Positionen, ' + rows.reduce((s, p) => s + p.menge, 0) + ' Stk' + (notiz ? ' – ' + notiz : ''));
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

function emptyState() { return { meta: { version: DB_VERSION, created: nowIso(), geloescht: [], org: { firma: 'Zoo Basel', bereich: 'Tierpflege', empfaenger: '', betreff: 'Bestellung Arbeitskleidung Tierpflege Nr. {nr}', mailtext: 'Guten Tag\n\nIm Anhang erhalten Sie unsere Bestellung Arbeitskleidung Nr. {nr} vom {datum}.\n\nFreundliche Grüsse\nZoo Basel – Tierpflege' } }, artikel: [], mitarbeiter: [], lager: [], ausgaben: [], bestellungen: [], positionen: [], groessenhistorie: [], protokoll: [], zaehler: { mitarbeiter: 0, bestellung: 0 } }; }
function migrate(s) {
  const e = emptyState();
  s = Object.assign(e, s || {});
  s.meta = Object.assign(e.meta, s.meta || {}); s.meta.org = Object.assign(e.meta.org, (s.meta || {}).org || {}); s.meta.geloescht = s.meta.geloescht || [];
  s.zaehler = Object.assign(e.zaehler, s.zaehler || {});
  ['artikel', 'mitarbeiter', 'lager', 'ausgaben', 'bestellungen', 'positionen', 'groessenhistorie', 'protokoll'].forEach(k => { if (!Array.isArray(s[k])) s[k] = []; });
  s.artikel.forEach(ensureMindest);
  normalisiereLaengen(s);
  return s;
}
function freshStartState() {
  const s = emptyState();
  s.artikel = START_DATA.artikel.map(a => ({ ...a, aktiv: true }));
  s.mitarbeiter = START_DATA.mitarbeiter.map(m => ({ id: m.id, nachname: m.nachname, vorname: m.vorname, funktion: m.funktion, status: 'aktiv', eintritt: '', austritt: '', bemerkung: m.bemerkung || '', groessen: {}, erstellt: nowIso() }));
  s.zaehler.mitarbeiter = s.mitarbeiter.length;
  s.protokoll.unshift({ zeit: nowIso(), aktion: 'Datenbank erstellt', detail: 'Startdaten: Mitarbeiterliste Tierpflege (89 Personen, Stand 12.2026). Grössen noch nicht erfasst (Bedarf 0), Lagerbestand 0' });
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

async function exportWorkbook(state) {
  const s = state;
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Arbeitskleider-Tool'; wb.created = new Date(); wb.modified = new Date();
  const arts = s.artikel.slice().sort((a, b) => a.id.localeCompare(b.id));
  const aktArt = arts.filter(a => a.aktiv !== false);
  const bedarf = (() => { const map = {}; s.mitarbeiter.filter(m => m.status === 'aktiv').forEach(m => Object.entries(m.groessen || {}).forEach(([aid, v]) => { if (!v || !v.g) return; const k = lagerKey(aid, v.g, v.l); map[k] = (map[k] || 0) + 1; })); return map; })();

  /* Übersicht */
  const ov = wb.addWorksheet('Übersicht', { views: [{ showGridLines: false }] });
  ov.getColumn(1).width = 28; ov.getColumn(2).width = 70;
  const title = ov.getCell('A1'); title.value = APP_NAME; title.font = { bold: true, size: 18, color: { argb: 'FF005C59' } };
  ov.getCell('A2').value = 'Datenbank-Datei des Arbeitskleider-Tools. Diese Datei wird beim Öffnen des Tools eingelesen und beim Speichern vollständig neu geschrieben.'; ov.getCell('A2').font = { italic: true, color: { argb: 'FF6C757D' } };
  const info = [
    ['Letzte Speicherung', new Date().toLocaleString('de-CH')],
    ['Format-Version', DB_VERSION],
    ['Mitarbeiter aktiv / total', s.mitarbeiter.filter(m => m.status === 'aktiv').length + ' / ' + s.mitarbeiter.length],
    ['Artikel aktiv / total', aktArt.length + ' / ' + s.artikel.length],
    ['Lagerpositionen', s.lager.filter(l => l.bestand > 0).length],
    ['Lagerbestand gesamt (Stk)', s.lager.reduce((a, l) => a + (l.bestand || 0), 0)],
    ['Grössen unter Mindestbestand', (function () { const out = []; S.artikel.filter(a => a.aktiv !== false).forEach(a => mindestEintraege(a).forEach(x => { const b = S.lager.filter(l => l.aid === a.id && l.g === x.g && (l.l || '') === x.l).reduce((t, l) => t + (l.bestand || 0), 0); if (b < x.n) out.push(1); })); return out.length; })()],
    ['Bestellungen', s.bestellungen.length],
    ['Ausgaben', s.ausgaben.reduce((a, x) => a + x.menge, 0) + ' Stk in ' + s.ausgaben.length + ' Buchungen']
  ];
  info.forEach((r, i) => { ov.getCell(4 + i, 1).value = r[0]; ov.getCell(4 + i, 1).font = { bold: true }; ov.getCell(4 + i, 2).value = r[1]; });
  ov.getCell(13, 1).value = 'Gelöschte Standardartikel'; ov.getCell(13, 1).font = { bold: true }; ov.getCell(13, 2).value = (s.meta.geloescht || []).join(', ');
  let yy = 14;
  ov.getCell(yy++, 1).value = 'Blätter dieser Datenbank'; ov.getCell(yy - 1, 1).font = { bold: true, size: 13, color: { argb: 'FF005C59' } };
  [['Mitarbeiter', 'Übersicht aller Mitarbeiter mit Grössen pro Artikel (zum Lesen und Drucken).'], ['Grössen', 'Detaildaten: eine Zeile pro Mitarbeiter und Artikel (wird beim Laden verwendet).'], ['Lager', 'Lagerbestand je Artikel, Grösse und Länge inkl. Bedarf und fehlenden Stück zum Mindestbestand. Mindestbestände stehen im Blatt Artikel.'],
    ['Ausgaben', 'Chronologisches Protokoll aller Ausgaben an Mitarbeiter.'], ['Bestellungen', 'Bestellungen mit Status und Summen.'], ['Bestellpositionen', 'Alle Positionen der Bestellungen inkl. Mengen aus Lager / Bestellung.'],
    ['Grössenhistorie', 'Protokoll der Grössenänderungen.'], ['Protokoll', 'Änderungsprotokoll des Tools.']].forEach(r => { ov.getCell(yy, 1).value = r[0]; ov.getCell(yy, 1).font = { bold: true }; ov.getCell(yy, 2).value = r[1]; yy++; });

  /* Artikel */
  const aws = sheetFromRows(wb, 'Artikel', ['Artikel-ID', 'Artikel', 'Artikelcode', 'Kategorie', 'Schnitt', 'Grössentyp', 'Grössen', 'Aktiv', 'Mindestbestände (Grösse: Stk)'], arts.map(a => [a.id, a.name, a.code || '', a.kategorie || '', a.schnitt || '', a.typ || 'textil', a.groessen || '', a.aktiv === false ? 'nein' : 'ja', mindestText(a)]), [10, 40, 16, 16, 14, 14, 60, 7, 46], { rowStyle: row => { if (row.getCell(9).value) { row.getCell(9).font = { bold: true, color: { argb: 'FF005C59' } }; } } });

  /* Mitarbeiter-Übersicht */
  const maSort = s.mitarbeiter.slice().sort((a, b) => (a.status === b.status ? 0 : a.status === 'aktiv' ? -1 : 1) || maName(a).localeCompare(maName(b), 'de'));
  const mh = ['ID', 'Status', 'Nachname', 'Vorname', 'Funktion', 'Eintritt', 'Austritt', 'Bemerkung', ...aktArt.map(a => a.name + '\n' + (a.code || ''))];
  const mw = [8, 9, 20, 18, 17, 11, 11, 34, ...aktArt.map(() => 15)];
  const mws = sheetFromRows(wb, 'Mitarbeiter', mh, [], mw, { wrap: false, dateCols: [6, 7], zebra: false });
  maSort.forEach(m => {
    const row = mws.addRow([m.id, m.status === 'aktiv' ? 'aktiv' : 'inaktiv', m.nachname, m.vorname, m.funktion || '', m.eintritt ? new Date(m.eintritt) : null, m.austritt ? new Date(m.austritt) : null, m.bemerkung || '', ...aktArt.map(a => { const v = m.groessen && m.groessen[a.id]; if (!v || !v.g) return ''; return groessenText(v.g, v.l) + (v.v ? '\n' + v.v : ''); })]);
    row.alignment = { vertical: 'middle', wrapText: true };
    row.eachCell({ includeEmpty: true }, c => { c.border = XL_BORDER; c.alignment = { vertical: 'middle', wrapText: true }; });
    row.getCell(6).numFmt = 'DD.MM.YYYY'; row.getCell(7).numFmt = 'DD.MM.YYYY';
    row.getCell(2).alignment = { vertical: 'middle', horizontal: 'center' };
    row.getCell(2).fill = m.status === 'aktiv' ? XL_STYLE.sub : XL_STYLE.grey;
    row.getCell(2).font = { bold: true, color: { argb: m.status === 'aktiv' ? 'FF005C59' : 'FF6C757D' } };
    aktArt.forEach((a, i) => { const v = m.groessen && m.groessen[a.id]; if (v && v.v) row.getCell(9 + i).fill = XL_STYLE.warn; });
  });
  mws.getColumn(2).alignment = { horizontal: 'center' };

  /* Grössen (DB) */
  const gRows = [];
  maSort.forEach(m => Object.entries(m.groessen || {}).filter(([, v]) => v && v.g).sort((a, b) => a[0].localeCompare(b[0])).forEach(([aid, v]) => { const a = ARTIKEL(aid) || { name: aid, code: '' }; gRows.push([m.id, maName(m), m.status, aid, a.name, a.code || '', v.g, v.l || '', v.v || '']); }));
  sheetFromRows(wb, 'Grössen', ['Mitarbeiter-ID', 'Mitarbeiter', 'Status', 'Artikel-ID', 'Artikel', 'Artikelcode', 'Grösse', 'Länge', 'Vermerk'], gRows, [13, 30, 9, 10, 36, 16, 14, 12, 30]);

  /* Lager */
  const lRows = s.lager.slice().sort((a, b) => { const aa = ARTIKEL(a.aid), bb = ARTIKEL(b.aid); if (a.aid !== b.aid) return a.aid.localeCompare(b.aid); return variantCmp(aa || {}, a, b); })
    .map(l => { const a = ARTIKEL(l.aid) || { name: l.aid, code: '', kategorie: '', schnitt: '' }; const bd = bedarf[lagerKey(l.aid, l.g, l.l)] || 0; const mdm = mindestGet(a, l.g, l.l); const lowM = mdm > 0 && (l.bestand || 0) < mdm; return [l.aid, a.name, a.code || '', a.kategorie || '', a.schnitt || '', l.g, l.l || '', l.bestand || 0, bd, lowM ? mdm - (l.bestand || 0) : '', lowM ? 'Unter Mindestbestand' : '']; });
  const lws = sheetFromRows(wb, 'Lager', ['Artikel-ID', 'Artikel', 'Artikelcode', 'Kategorie', 'Schnitt', 'Grösse', 'Länge', 'Bestand', 'Bedarf (aktive MA)', 'Fehlende z. Mindestbest.', 'Hinweis'], lRows, [10, 36, 16, 14, 14, 14, 12, 9, 17, 11, 24], { rowStyle: (row) => { const hint = row.getCell(11).value; if (hint) { row.getCell(11).fill = XL_STYLE.bad; row.getCell(11).font = { color: { argb: 'FFC8323C' }, bold: true }; } } });
  [8, 9, 10].forEach(ci => { lws.getColumn(ci).numFmt = '0'; });

  /* Ausgaben */
  const aus = s.ausgaben.slice().sort((a, b) => b.datum.localeCompare(a.datum)).map(x => [x.datum, x.mid, x.name, x.aid, (ARTIKEL(x.aid) || {}).name || x.aid, (ARTIKEL(x.aid) || {}).code || '', x.g, x.l || '', x.menge, x.quelle === 'bestellung' ? 'aus Bestellung' : 'aus Lager', x.nr || '', x.bemerkung || '']);
  sheetFromRows(wb, 'Ausgaben', ['Datum', 'Mitarbeiter-ID', 'Mitarbeiter', 'Artikel-ID', 'Artikel', 'Artikelcode', 'Grösse', 'Länge', 'Menge', 'Quelle', 'Bestellnr', 'Bemerkung'], aus, [11, 13, 30, 10, 36, 16, 14, 12, 8, 14, 14, 30]);

  /* Bestellungen */
  const best = s.bestellungen.slice().sort((a, b) => b.nr.localeCompare(a.nr)).map(b => { const p = s.positionen.filter(x => x.nr === b.nr); const sum = f => p.reduce((a, x) => a + (x[f] || 0), 0); const lager = p.length && p.every(x => x.mid === LAGER_MID); return [b.nr, b.datum, b.status, lager ? 'Lagerbestellung' : 'Mitarbeiter', p.length, sum('menge'), sum('ausLager'), sum('bestellt'), sum('geliefert'), b.notiz || '', b.geliefertAm ? new Date(b.geliefertAm) : '']; });
  sheetFromRows(wb, 'Bestellungen', ['Bestellnr', 'Datum', 'Status', 'Art', 'Positionen', 'Menge total', 'Aus Lager', 'Zu bestellen', 'Geliefert', 'Notiz', 'Geliefert am'], best, [15, 11, 18, 15, 11, 12, 11, 13, 10, 40, 12]);

  /* Bestellpositionen */
  const pos = s.positionen.slice().sort((a, b) => a.nr.localeCompare(b.nr)).map(p => [p.nr, p.datum || (s.bestellungen.find(b => b.nr === p.nr) || {}).datum || '', p.mid, p.name, p.aid, (ARTIKEL(p.aid) || {}).name || p.aid, (ARTIKEL(p.aid) || {}).code || '', p.g, p.l || '', p.menge, p.ausLager, p.bestellt, p.geliefert, p.ausgabeAm || '', p.vermerk || '']);
  sheetFromRows(wb, 'Bestellpositionen', ['Bestellnr', 'Datum', 'Mitarbeiter-ID', 'Mitarbeiter', 'Artikel-ID', 'Artikel', 'Artikelcode', 'Grösse', 'Länge', 'Menge', 'Aus Lager', 'Zu bestellen', 'Geliefert', 'Ausgabe am', 'Vermerk'], pos, [15, 11, 13, 30, 10, 36, 16, 14, 12, 8, 10, 12, 10, 12, 26]);

  /* Grössenhistorie */
  sheetFromRows(wb, 'Grössenhistorie', ['Datum', 'Mitarbeiter-ID', 'Mitarbeiter', 'Artikel', 'Alte Grösse', 'Neue Grösse'], s.groessenhistorie.map(h => [h.datum, h.mid, h.name, (ARTIKEL(h.aid) || {}).name || h.art || h.aid, h.alt, h.neu]), [11, 13, 30, 36, 16, 16]);

  /* Protokoll */
  sheetFromRows(wb, 'Protokoll', ['Zeitpunkt', 'Aktion', 'Details'], s.protokoll.map(p => [new Date(p.zeit), p.aktion, p.detail || '']), [18, 26, 90], { zebra: true });
  const pw = wb.getWorksheet('Protokoll'); pw.getColumn(1).numFmt = 'DD.MM.YYYY HH:MM';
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
  (readSheet(wb, 'Mitarbeiter') || []).forEach(r => {
    const id = String(r['ID'] || '').trim(); if (!id) return;
    s.mitarbeiter.push({ id, nachname: String(r['Nachname'] || ''), vorname: String(r['Vorname'] || ''), funktion: String(r['Funktion'] || ''), status: String(r['Status'] || 'aktiv').trim().toLowerCase() === 'inaktiv' ? 'inaktiv' : 'aktiv', eintritt: String(r['Eintritt'] || ''), austritt: String(r['Austritt'] || ''), bemerkung: String(r['Bemerkung'] || ''), groessen: {} });
  });
  (readSheet(wb, 'Grössen') || []).forEach(r => {
    const m = s.mitarbeiter.find(x => x.id === String(r['Mitarbeiter-ID']).trim()); if (!m) return;
    const aid = String(r['Artikel-ID'] || '').trim(), g = normSize(r['Grösse']); if (!aid || !g) return;
    m.groessen[aid] = { g, l: String(r['Länge'] || ''), v: String(r['Vermerk'] || '') };
  });
  const num = v => { const n = Number(v); return isFinite(n) ? n : 0; };
  const legacyMind = {}; /* alte Varianten-Mindestwerte aus dem Lager-Blatt */
  (readSheet(wb, 'Lager') || []).forEach(r => { const aid = String(r['Artikel-ID'] || '').trim(), g = normSize(r['Grösse']), l = String(r['Länge'] || ''); if (!aid || !g) return; const lm = num(r['Mindestbestand']); if (lm > 0) { legacyMind[aid] = legacyMind[aid] || {}; legacyMind[aid][mindestKey(g, l)] = lm; } s.lager.push({ aid, g, l, bestand: num(r['Bestand']) }); });
  (readSheet(wb, 'Ausgaben') || []).forEach(r => s.ausgaben.push({ datum: String(r['Datum'] || ''), mid: String(r['Mitarbeiter-ID'] || ''), name: String(r['Mitarbeiter'] || ''), aid: String(r['Artikel-ID'] || ''), g: String(r['Grösse'] || ''), l: String(r['Länge'] || ''), menge: num(r['Menge']), quelle: String(r['Quelle'] || '') === 'aus Bestellung' ? 'bestellung' : 'lager', nr: String(r['Bestellnr'] || ''), bemerkung: String(r['Bemerkung'] || '') }));
  (readSheet(wb, 'Bestellungen') || []).forEach(r => s.bestellungen.push({ nr: String(r['Bestellnr'] || ''), datum: String(r['Datum'] || ''), status: String(r['Status'] || 'offen'), notiz: String(r['Notiz'] || ''), geliefertAm: String(r['Geliefert am'] || '').split('T')[0] }));
  (readSheet(wb, 'Bestellpositionen') || []).forEach(r => s.positionen.push({ nr: String(r['Bestellnr'] || ''), datum: String(r['Datum'] || ''), mid: String(r['Mitarbeiter-ID'] || ''), name: String(r['Mitarbeiter'] || ''), aid: String(r['Artikel-ID'] || ''), g: String(r['Grösse'] || ''), l: String(r['Länge'] || ''), menge: num(r['Menge']), ausLager: num(r['Aus Lager']), bestellt: num(r['Zu bestellen']), geliefert: num(r['Geliefert']), ausgabeAm: String(r['Ausgabe am'] || '').split('T')[0], vermerk: String(r['Vermerk'] || '') }));
  (readSheet(wb, 'Grössenhistorie') || []).forEach(r => s.groessenhistorie.push({ datum: String(r['Datum'] || ''), mid: String(r['Mitarbeiter-ID'] || ''), name: String(r['Mitarbeiter'] || ''), aid: String(r['Artikel-ID'] || ''), alt: String(r['Alte Grösse'] || ''), neu: String(r['Neue Grösse'] || '') }));
  (readSheet(wb, 'Protokoll') || []).forEach(r => { const z = cellVal(r['Zeitpunkt']); s.protokoll.push({ zeit: z instanceof Date ? z.toISOString() : String(z || ''), aktion: String(r['Aktion'] || ''), detail: String(r['Details'] || '') }); });

  /* Artikel: aus DB-Datei lesen, falls Blatt vorhanden, sonst mitliefern */
  const ar = readSheet(wb, 'Artikel');
  if (ar && ar.length) ar.forEach(r => { const aid = String(r['Artikel-ID'] || '').trim(); s.artikel.push({ id: aid, name: String(r['Artikel'] || ''), code: String(r['Artikelcode'] || ''), kategorie: String(r['Kategorie'] || ''), schnitt: String(r['Schnitt'] || ''), typ: String(r['Grössentyp'] || 'textil'), groessen: String(r['Grössen'] || ''), aktiv: String(r['Aktiv'] || 'ja').trim().toLowerCase() !== 'nein', mindest: (r['Mindestbestände (Grösse: Stk)'] !== undefined ? String(r['Mindestbestände (Grösse: Stk)'] || '') : (num(r['Mindestbestand']) > 0 ? num(r['Mindestbestand']) : 0)), mindestG: String(r['Standardgrösse'] || ''), mindestL: String(r['Standardlänge'] || '') }); });
  else s.artikel = START_DATA.artikel.map(a => ({ ...a, aktiv: true }));
  s.artikel.forEach(a => { ensureMindest(a); if (!Object.keys(a.mindest).length && legacyMind[a.id]) a.mindest = Object.assign({}, legacyMind[a.id]); });
  /* fehlende Artikel (neue Artikelcodes in alten DB-Dateien) ergänzen */
  const ov = wb.getWorksheet('Übersicht');
  if (ov) { ov.eachRow(row => { const k = String(cellVal(row.getCell(1).value)), v = String(cellVal(row.getCell(2).value)); if (k === 'Gelöschte Standardartikel') s.meta.geloescht = v.split(',').map(x => x.trim()).filter(Boolean); else if (k === 'Empfänger E-Mail') s.meta.org.empfaenger = v; if (k === 'Betreff-Vorlage') s.meta.org.betreff = v; if (k === 'Mailtext-Vorlage') s.meta.org.mailtext = v; }); }
  /* fehlende Artikel (neue Artikelcodes in alten DB-Dateien) ergänzen, endgültig gelöschte nicht */
  START_DATA.artikel.forEach(a => { const x = s.artikel.find(y => y.id === a.id); if (!x) { if (!(s.meta.geloescht || []).includes(a.id)) s.artikel.push({ ...a, aktiv: true }); } else if (x.typ === 'hose' && a.typ && a.typ !== 'hose') { x.typ = a.typ; if (a.groessen) x.groessen = a.groessen; } });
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
  [['Empfänger E-Mail', s.meta.org.empfaenger || ''], ['Betreff-Vorlage', s.meta.org.betreff || ''], ['Mailtext-Vorlage', s.meta.org.mailtext || '']].forEach(r => { ov.getCell(y, 1).value = r[0]; ov.getCell(y, 1).font = { bold: true }; ov.getCell(y, 2).value = r[1]; ov.getCell(y, 2).alignment = { wrapText: true, vertical: 'top' }; if (r[0].startsWith('Mailtext')) { ov.getRow(y).height = 80; } y++; });
  return wb.xlsx.writeBuffer();
}

/* Datei-Zugriff */
function handleTot(e) { return ['NotFoundError', 'NotAllowedError', 'NotReadableError', 'SecurityError', 'InvalidStateError'].includes(String((e || {}).name || '')); }
async function forgetHandle() { fileHandle = null; try { await idbSet('file', null); } catch (e) { } }
function fehlerText(e, datei) {
  e = e || {}; const n = String(e.name || ''), m = String(e.message || '');
  const d = datei ? 'Die Excel-Datei «' + datei + '»' : 'Die Excel-Datei';
  if (n === 'AbortError') return '';
  if (n === 'NotFoundError') return d + ' wurde nicht gefunden. Sie wurde vermutlich in Excel neu gespeichert, verschoben oder umbenannt.';
  if (n === 'NotAllowedError' || n === 'SecurityError') return 'Der Zugriff auf die Datei wurde nicht erlaubt. Bitte bestätigen Sie die Abfrage des Browsers mit „Zulassen“.';
  if (n === 'NotReadableError') return d + ' kann nicht gelesen werden. Ist sie gerade in Excel geöffnet? Bitte schliessen Sie die Datei in Excel und versuchen Sie es erneut.';
  if (n === 'InvalidStateError') return d + ' ist nicht mehr verfügbar. Bitte wählen Sie die Datei neu aus.';
  if (n === 'QuotaExceededError' || n === 'NS_ERROR_DOM_QUOTA_REACHED') return 'Der Speicher des Browsers ist voll. Bitte leeren Sie den Download-Ordner und versuchen Sie es erneut.';
  if (/zip|end of data|corrupt|undefined is not a function|Cannot read propert|Invalid/i.test(m)) return 'Die Datei ist keine gültige Excel-Datei (xlsx) oder sie ist beschädigt.';
  if (/[äöüÄÖÜ]|Bitte|Datei|Datenbank|Zugriff|fehl|nicht|GitHub|Update|Version/i.test(m)) return m;
  return 'Unerwarteter Fehler beim Zugriff auf die Datei. Bitte versuchen Sie es erneut oder wählen Sie die Datei neu aus.';
}
async function writeToHandle(buf) {
  if (!fileHandle) return false;
  let perm = await fileHandle.queryPermission({ mode: 'readwrite' });
  if (perm !== 'granted') perm = await fileHandle.requestPermission({ mode: 'readwrite' });
  if (perm !== 'granted') throw new Error('Kein Schreibzugriff auf die Datei. Bitte erneut „Datenbank öffnen“ wählen.');
  const w = await fileHandle.createWritable(); await w.write(buf); await w.close(); return true;
}
async function saveDatabase() {
  const buf = await exportWorkbookWithOrg(S);
  if (fileHandle) {
    try { await writeToHandle(buf); setDirty(false); log('In Excel gespeichert', fileHandle.name); persistLocal(); toast('Datenbank gespeichert: ' + fileHandle.name); return; }
    catch (e) { console.warn(e); const tot = handleTot(e), nm = fileHandle && fileHandle.name; if (tot) await forgetHandle(); toast(fehlerText(e, nm), 'err'); }
  }
  downloadBlob(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Arbeitskleider-Datenbank.xlsx');
  setDirty(false); persistLocal(); if (typeof render === 'function') render(); toast(fileHandle ? 'Zusätzlich als Sicherung heruntergeladen: Arbeitskleider-Datenbank.xlsx' : 'Datenbank als Datei heruntergeladen (Firefox-Modus). Legen Sie sie auf dem PC ab.');
}
function downloadBlob(blob, name) { const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(u); a.remove(); }, 500); }
async function applyLoadedState(st, source) { S = st; persistLocal(); setDirty(false); if (typeof onStateLoaded === 'function') onStateLoaded(source); }

/* ---------- PDF ---------- */
function pdfHeader(doc, title, subtitle, meta) {
  const W = 210;
  doc.setFillColor(0, 92, 89); doc.rect(0, 0, W, 27, 'F');
  doc.setFillColor(255, 199, 32); doc.rect(0, 27, W, 1.6, 'F');
  doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(17); doc.text('ZOO BASEL', 14, 13);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.text('Arbeitskleider Tierpflege', 14, 19.5);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.text(title, W - 14, 12, { align: 'right' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.text(subtitle || '', W - 14, 18.5, { align: 'right' });
  let y = 38; doc.setTextColor(33, 37, 41);
  (meta || []).forEach(([k, v]) => { doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.text(k, 14, y); doc.setFont('helvetica', 'normal'); doc.text(String(v ?? ''), 52, y); y += 5.6; });
  return y + 3;
}
function pdfFooter(doc) {
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) { doc.setPage(i); doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(120, 128, 134); doc.text('Zoo Basel – Tierpflege · ' + fmtDate(today()), 14, 290); doc.text('Seite ' + i + ' von ' + n, 196, 290, { align: 'right' }); }
}
function tableStyle(doc, startY, head, body, opts = {}) {
  doc.autoTable({ startY, head: [head], body, margin: { left: 14, right: 14 }, styles: { font: 'helvetica', fontSize: 9, cellPadding: 2.2, lineColor: [222, 226, 230], lineWidth: 0.1 }, headStyles: { fillColor: [0, 92, 89], textColor: 255, fontStyle: 'bold', fontSize: 9 }, alternateRowStyles: { fillColor: [246, 249, 249] }, columnStyles: opts.columnStyles, didDrawPage: (d) => {} });
  return doc.lastAutoTable.finalY;
}
function pdfBestellung(b) {
  const { jsPDF } = window.jspdf; const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pos = S.positionen.filter(p => p.nr === b.nr && p.bestellt > 0);
  let y = pdfHeader(doc, 'Bestellung', 'Nr. ' + b.nr, [['Bestellnummer', b.nr], ['Datum', fmtDate(b.datum)], ['Empfänger', S.meta.org.empfaenger || '—'], ['Bereich', 'Tierpflege'], ['Status', b.status]]);
  if (!pos.length) { doc.setFontSize(11); doc.text('Alle Positionen dieser Bestellung wurden aus dem Lager entnommen. Es ist keine Nachbestellung nötig.', 14, y + 4); }
  else {
    const nurLager = pos.every(p => p.mid === LAGER_MID);
    const agg = {}; pos.forEach(p => { const k = lagerKey(p.aid, p.g, p.l); agg[k] = agg[k] || { aid: p.aid, g: p.g, l: p.l, menge: 0 }; agg[k].menge += p.bestellt; });
    const rows = Object.values(agg).map(x => { const a = ARTIKEL(x.aid) || {}; return [a.name || x.aid, a.code || '', x.g, x.l || '', x.menge]; }).sort((a, c) => a[0].localeCompare(c[0], 'de'));
    rows.push([{ content: 'Total zu bestellen', colSpan: 4, styles: { fontStyle: 'bold', halign: 'right' } }, { content: rows.reduce((s, r) => s + r[4], 0), styles: { fontStyle: 'bold' } }]);
    y = tableStyle(doc, y, ['Artikel', 'Code', 'Grösse', 'Länge', 'Menge'], rows, { columnStyles: { 0: { cellWidth: 70 }, 1: { cellWidth: 30 }, 2: { cellWidth: 18 }, 3: { cellWidth: 24 }, 4: { halign: 'right', cellWidth: 18, fontStyle: 'bold' } } });
    if (!nurLager) {
      y += 6; doc.setFontSize(9); doc.setTextColor(90, 96, 100);
      doc.text('Aufteilung je Mitarbeiter (nur Nachbestellungen):', 14, y); y += 3;
      const per = pos.slice().sort((a, c) => a.name.localeCompare(c.name, 'de')).map(p => { const a = ARTIKEL(p.aid) || {}; return [p.mid === LAGER_MID ? 'Lagerbestand' : p.name, a.name || p.aid, a.code || '', p.g, p.l || '', p.bestellt]; });
      y = tableStyle(doc, y, ['Mitarbeiter', 'Artikel', 'Code', 'Grösse', 'Länge', 'Menge'], per, { columnStyles: { 5: { halign: 'right', fontStyle: 'bold', cellWidth: 16 } } });
    }
  }
  if (b.notiz) { y += 6; doc.setFontSize(9); doc.setTextColor(90, 96, 100); doc.text('Notiz: ' + b.notiz, 14, y, { maxWidth: 182 }); }
  pdfFooter(doc); return doc;
}
function pdfAusgabe(b) {
  const { jsPDF } = window.jspdf; const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pos = S.positionen.filter(p => p.nr === b.nr && p.ausLager > 0);
  const meta = [['Bestellnummer', b.nr], ['Datum', fmtDate(b.datum)], ['Bereich', 'Tierpflege']];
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
    y = tableStyle(doc, y + 4, ['Artikel', 'Code', 'Grösse', 'Länge', 'Menge'], ps.map(p => { const a = ARTIKEL(p.aid) || {}; return [a.name || p.aid, a.code || '', p.g, p.l || '', p.ausLager]; }), { columnStyles: { 4: { halign: 'right', fontStyle: 'bold', cellWidth: 16 } } });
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
  const subject = (o.betreff || 'Bestellung Arbeitskleidung Nr. {nr}').replace('{nr}', b.nr).replace('{datum}', fmtDate(b.datum));
  const body = (o.mailtext || '').replace('{nr}', b.nr).replace('{datum}', fmtDate(b.datum));
  const atts = [];
  if (what === 'lieferant') { const d = pdfBestellung(b); atts.push({ name: 'Bestellung_' + b.nr + '.pdf', mime: 'application/pdf', base64: d.output('datauristring').split(',')[1] }); }
  else { const d = pdfAusgabe(b); atts.push({ name: 'Ausgabeliste_' + b.nr + '.pdf', mime: 'application/pdf', base64: d.output('datauristring').split(',')[1] }); }
  downloadBlob(buildEml(o.empfaenger || '', subject, body, atts), 'E-Mail_' + (what === 'lieferant' ? 'Bestellung' : 'Ausgabeliste') + '_' + b.nr + '.eml');
}
