/* Arbeitskleider-Tool – Oberfläche */
'use strict';
const ICON = {
  dash: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  folder: '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
  box: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>',
  cart: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>',
  list: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
  db: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
  search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>',
  open: '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
  back: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>',
  x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  pdf: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M9 15h1.5a1.5 1.5 0 0 0 0-3H9v6"/>',
  mail: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  'user-check': '<path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><polyline points="17 11 19 13 23 9"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  down: '<polyline points="6 9 12 15 18 9"/>', up: '<polyline points="18 15 12 9 6 15"/>',
  truck: '<rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
  alert: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  tag: '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
  chart: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
  clip: '<path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><polyline points="9 14 11 16 15 12"/>',
  refresh: '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>'
};
const ic = (n, s = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${s}>${ICON[n] || ''}</svg>`;

const NAV = [
  ['dashboard', 'dash', 'Übersicht'], ['mitarbeiter', 'users', 'Mitarbeiter'], ['lager', 'box', 'Lager'], ['artikel', 'tag', 'Artikel'], ['bestellen', 'cart', 'Bestellen'], ['anforderungen', 'clip', 'Offene Bestellungen MA'], ['bestellungen', 'list', 'Bestellungen'], ['statistik', 'chart', 'Statistik'], ['daten', 'db', 'Daten & Excel'], ['hilfe', 'help', 'Hilfe']
];
const TITLES = { dashboard: 'Übersicht', mitarbeiter: 'Mitarbeiter', 'ma-detail': 'Mitarbeiterprofil', lager: 'Lager', artikel: 'Artikel verwalten', bestellen: 'Bestellung erfassen', anforderungen: 'Offene Bestellungen MA', bestellungen: 'Bestellungen', statistik: 'Statistik', daten: 'Daten & Excel-Datenbank', hilfe: 'Hilfe' };
const STATUS_BADGE = { offen: 'warn', erledigt: 'ok', bestellt: 'petrol', 'teilweise geliefert': 'warn', geliefert: 'ok', storniert: 'grey' };

let route = { view: 'dashboard', param: null };
function lsGet(k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
function setAktBereich(id, rerender = true) { UI.bereich = bereichOk(id); lsSet('zb_akl_bereich', UI.bereich); if (rerender) render(); }
function bKurz(id) { return bereichKurz(id); }
function bereichSw(kind) { /* Umschalter: kind = 'akt' | 'stat' */
  if (kind === 'stat') return `<div class="seg" data-act="st-bereich">${[['akt', bKurz(UI.bereich)], ['beide', 'Beide Bereiche']].map(([v, l]) => `<button data-s="${v}" class="${UI.statBereich === v ? 'on' : ''}">${esc(l)}</button>`).join('')}</div>`;
  return `<div class="bsel" role="tablist" aria-label="Bereich">${BEREICHE.map(b => `<button data-act="bereich-set" data-b="${b.id}" role="tab" aria-selected="${UI.bereich === b.id}" class="${UI.bereich === b.id ? 'on' : ''}" title="Tool für ${esc(b.name)} verwenden">${esc(b.name)}</button>`).join('')}</div>`;
}
function bdCell(aid, g, l, total) {
  if (!total) return '<span class="muted">0</span>';
  const pb = bedarfProBereich(aid, g, l); const teile = BEREICHE.filter(b => pb[b.id]).map(b => `${esc(b.kurz === 'Tierpflege' ? 'TP' : 'VW')} <b>${pb[b.id]}</b>`);
  return `${total}${teile.length > 1 || (teile.length === 1 && !pb.tp) ? `<div class="small muted nw" style="font-weight:400">${teile.join(' · ')}</div>` : ''}`;
}
const UI = { maQ: '', maStatus: 'aktiv', maFn: 'alle', maAlle: false, lagQ: '', lagKat: 'alle', lagWarnOnly: false, expanded: new Set(), lagOpen: new Set(), artQ: '', artAktiv: 'aktiv', bestQ: 'alle', cart: [], cartNotiz: '', addMa: '', addArt: '', addG: '', addL: '', wer: 'ma', addMenge: 1, addVermerk: '', nurProfil: true, statJahr: '', statBasis: 'auto', statBereich: lsGet('zb_akl_stat_bereich', 'akt'), bereich: lsGet('zb_akl_bereich', 'tp'), anfFilter: 'offen', anfQ: '', anfBid: '', anfArt: '', anfG: '', anfL: 'Standard', anfMenge: 1, anfVermerk: '', anfNotiz: '' };

/* ---------- Grundgerüst ---------- */
function toast(msg, type = '') { const t = document.createElement('div'); t.className = 'toast ' + type; t.textContent = msg; $('#toasts').appendChild(t); setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; setTimeout(() => t.remove(), 300); }, 3600); }
let modalEl = null; let lastDialogVals = {};
function openModal({ title, body, footer = '', size = '' }) {
  closeModal();
  modalEl = document.createElement('div'); modalEl.className = 'modal-bg';
  modalEl.innerHTML = `<div class="modal ${size}"><div class="modal-h"><h3>${esc(title)}</h3><div class="spacer"></div><button class="x" data-act="modal-close">&times;</button></div><div class="modal-b">${body}</div>${footer ? `<div class="modal-f">${footer}</div>` : ''}</div>`;
  document.body.appendChild(modalEl);
  const f = modalEl.querySelector('input,select,textarea'); if (f) setTimeout(() => f.focus(), 30);
  return modalEl;
}
function closeModal() { if (modalEl) { modalEl.remove(); modalEl = null; } }
function confirmDialog(title, html, okLabel = 'Bestätigen', danger = false) {
  return new Promise(res => {
    const m = openModal({ title, size: 'sm', body: `<div>${html}</div>`, footer: `<button class="btn" data-c="0">Abbrechen</button><button class="btn ${danger ? 'danger' : 'primary'}" data-c="1">${esc(okLabel)}</button>` });
    m.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) { lastDialogVals = {}; $$('input,select,textarea', m).forEach(x => { if (x.id) lastDialogVals[x.id] = x.value; }); closeModal(); res(b.dataset.c === '1'); } else if (e.target === m) { closeModal(); res(false); } });
  });
}
/* Zwei Bestätigungen hintereinander für Aktionen, die Daten unwiderruflich ändern */
async function confirm2(t1, h1, ok1, t2, h2, ok2) { if (!await confirmDialog(t1, h1, ok1, true)) return false; return await confirmDialog(t2, h2, ok2, true); }
function updateSaveState() {
  /* Letzte Speicherung (automatisch, von Hand oder zuletzt in der Datei) – Datum nur, wenn nicht heute */
  const zeitTxt = ts => { const d = new Date(ts), n = new Date(); return (d.toDateString() === n.toDateString() ? '' : d.toLocaleDateString('de-CH', { day: '2-digit', month: '2-digit' }) + ', ') + d.toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' }); };
  const letzteSpeicherungText = () => !lastSaveAt ? '' : ' · ' + (lastSaveArt === 'auto' ? 'automatisch gespeichert ' : lastSaveArt === 'manuell' ? 'von Hand gespeichert ' : 'zuletzt gespeichert ') + zeitTxt(lastSaveAt);
  const t = $('#saveState'); if (t) t.innerHTML = dirty ? `<span class="dot warn"></span> Änderungen nicht in Excel gespeichert${typeof zweitInstanz !== 'undefined' && zweitInstanz ? ' – automatisch pausiert (anderes Fenster offen)' : fremdGeaendert ? ' – automatisch pausiert' : fileHandle ? ' – automatisch in < 1 Min.' : ''}` : `<span class="dot ok"></span> ${fileHandle ? 'Mit Excel-Datei verbunden' + letzteSpeicherungText() : 'Im Browser gesichert'}`;
  if (t) t.title = lastSaveAt ? 'Zuletzt in die Excel-Datei gespeichert: ' + new Date(lastSaveAt).toLocaleString('de-CH', { dateStyle: 'short', timeStyle: 'short' }) + (lastSaveArt === 'auto' ? ' (automatisch)' : lastSaveArt === 'manuell' ? ' (von Hand)' : '') : '';
  const sb = $('#dbState');
  if (sb) {
    const ok = fileHandle || (ordnerPickerOk() && dirHandle);
    sb.innerHTML = `<span class="dot ${ok ? (dirty ? 'warn' : 'ok') : 'bad'}"></span><span class="name">${esc(fileHandle ? fileHandle.name : 'Keine Excel-Datei')}</span>`;
    sb.title = (fileHandle ? 'Speicherort: ' + speicherortText() : (ordnerPickerOk() ? 'Noch nicht mit dem Tool-Ordner verbunden' : 'Noch keine Excel-Datei verbunden')) + ' – klicken für Details';
    if (S) { sb.setAttribute('data-act', 'nav'); sb.setAttribute('data-v', 'daten'); } else { sb.removeAttribute('data-act'); sb.removeAttribute('data-v'); }
  }
}
function speicherortText() { const tp = toolPfad(); if (tp.ordner) return tp.ordner; const o = S && S.meta && S.meta.org && S.meta.org.speicherort; return (o || '').trim() || '(Ordner nicht eingetragen)'; }
function kbText(n) { return n < 1024 ? n + ' Byte' : (n < 1024 * 1024 ? Math.round(n / 1024) + ' KB' : (Math.round(n / 1024 / 102.4) / 10).toString().replace('.', ',') + ' MB'); }
function dtText(ms) { const d = new Date(ms); return d.toLocaleDateString('de-CH') + ', ' + d.toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' }); }
function onStateLoaded(source) { closeModal(); route = { view: route.view || 'dashboard', param: route.param }; render(); if (source) toast(source); mindestMeldung(); }
function mindestMeldung() { if (!S || (ordnerSperreAktiv() && !fileHandle)) return; const ms = mindestStatus(); if (!ms.length) return; const f = ms.filter(x => x.fehlt > 0).length; setTimeout(() => toast(`${ms.length} ${ms.length === 1 ? 'Grösse ist' : 'Grössen sind'} unter dem Mindestbestand${f ? ' – ' + f + ' mit „Fehlende nachbestellen“ bestellen' : ''}`, 'err'), 450); }
function go(view, param) { route = { view, param: param || null }; location.hash = '#/' + view + (param ? '/' + encodeURIComponent(param) : ''); render(); }
let lastRenderKey = '';
function render() {
  $('#toasts'); 
  if (!S) { $('#side').style.display = 'none'; $('#app').style.gridTemplateColumns = '1fr'; $('#title').textContent = 'Willkommen'; $('#nav').innerHTML = ''; $('#saveState').innerHTML = ''; $('#btnSaveTop').style.display = 'none'; $('#content').innerHTML = welcomeHtml(); updateSaveState(); return; }
  $('#btnSaveTop').style.display = '';
  $('#side').style.display = ''; $('#app').style.gridTemplateColumns = '';
  /* Chrome: ohne verbundene Excel-Datei kein Arbeiten – sonst gingen Änderungen beim Speichern verloren */
  if (ordnerSperreAktiv() && !fileHandle) { $('#btnSaveTop').style.display = 'none'; $('#side').style.display = 'none'; $('#app').style.gridTemplateColumns = '1fr'; $('#title').textContent = 'Excel-Datenbank verbinden'; $('#nav').innerHTML = ''; $('#saveState').innerHTML = '<span class="dot warn"></span> Nicht mit Excel-Datenbank verbunden'; lastRenderKey = ''; $('#content').innerHTML = dbSperreHtml(); return; }
  const openBest = S.bestellungen.filter(b => bereichOk(b.bereich) === UI.bereich && (b.status === 'offen' || b.status === 'bestellt' || b.status === 'teilweise geliefert')).length;
  const nMind = mindestStatus().length;
  const nAnf = S.anforderungen.filter(a => anfOffen(a) && bereichOk(a.bereich) === UI.bereich && anfPosVon(a).some(p => !p.storniert && anfPosStatus(p) !== 'abgegeben')).length;
  const sbs = $('#sideSub'); if (sbs) sbs.textContent = 'Arbeitskleider · ' + bereichKurz(UI.bereich);
  $('#nav').innerHTML = `<div class="navsec">Bereich</div>` + bereichSw() + `<div class="navsec">Arbeitskleider</div>` + NAV.map(([v, i, l]) => `<a data-act="nav" data-v="${v}" class="${route.view === v || (v === 'mitarbeiter' && route.view === 'ma-detail') ? 'active' : ''}">${ic(i)}<span>${l}</span>${v === 'bestellungen' && openBest ? `<span class="badge warn">${openBest}</span>` : ''}${v === 'anforderungen' && nAnf ? `<span class="badge warn" title="Offene Bestellungen MA">${nAnf}</span>` : ''}${v === 'lager' && nMind ? `<span class="badge bad" title="Artikel unter Mindestbestand">${nMind}</span>` : ''}</a>`).join('');
  $('#title').textContent = TITLES[route.view] || '';
  const c = $('#content');
  const rk = route.view + '|' + (route.param || '') + '|' + UI.bereich + '|' + UI.statBereich;
  const sameView = rk === lastRenderKey; lastRenderKey = rk;
  const st = c.scrollTop, sl = c.scrollLeft;
  const fns = { dashboard: viewDashboard, mitarbeiter: viewMitarbeiter, 'ma-detail': () => viewMaDetail(route.param), artikel: () => viewArtikel(), lager: viewLager, artikel: viewArtikel, bestellen: viewBestellen, anforderungen: viewAnforderungen, bestellungen: viewBestellungen, statistik: viewStatistik, daten: viewDaten, hilfe: viewHilfe };
  c.innerHTML = ordnerBanner() + ((fns[route.view] || viewDashboard)() || '');
  /* Gleiche Ansicht neu gezeichnet (z. B. Lager +/−): Scrollposition beibehalten, sonst nach oben */
  if (sameView) { c.scrollTop = st; c.scrollLeft = sl; } else c.scrollTop = 0;
  updateSaveState();
  if (route.view === 'bestellen') calcAdd();
}
/* Hinweis, wenn der Tool-Ordner (mit der Excel-Datei) noch nicht verbunden ist */
function ordnerBanner() {
  if (!ordnerPickerOk() || dirHandle || route.view === 'daten') return '';
  return `<div class="info mb1" id="ordBanner" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:220px">Die Excel-Datenbank liegt im <b>gleichen Ordner wie das Tool</b>. Damit das Tool sie öffnet und dorthin speichert, den Tool-Ordner einmal auswählen – der Browser fragt bei jedem Start nach dem Zugriff.</div><button class="btn primary sm" data-act="db-folder">${ic('folder', 'width="15"')} Ordner verbinden</button></div>`;
}
/* Sperre aktiv: Chrome ohne verbundene Excel-Datei (window.__zbNoLock nur für Tests) */
function ordnerSperreAktiv() { return ordnerPickerOk() && !window.__zbNoLock; }
/* Sperrseite: Tool-Ordner noch nicht verbunden (Chrome) */
function dbSperreHtml() {
  const ort = dirHandle ? (ordnerText() || dirHandle.name) : '';
  return `<div class="welcome" id="dbSperre">
  <div class="logo">ZOO <span>BASEL</span></div>
  <div class="mt1" style="font-size:18px;color:#495057">Arbeitskleider Zoo Basel</div>
  <p><b>Noch nicht mit der Excel-Datenbank verbunden.</b> Alle Daten (Mitarbeiter, Artikel, Grössen, Lager, Bestellungen) liegen ausschliesslich in Ihrer Excel-Datei. Damit nichts verloren geht, ist das Arbeiten erst möglich, wenn die Excel-Datenbank verbunden ist.</p>
  ${ort ? `<p>Tool-Ordner: <b>${esc(ort)}</b><br>Excel-Datei: <b>${esc(dbName)}</b></p>` : ''}
  <div class="opts" style="grid-template-columns:minmax(0,440px);justify-content:center">
   <div class="opt primary" data-act="db-folder"><div class="ic">${ic('folder')}</div><h3>${dirHandle ? 'Excel-Datenbank verbinden' : 'Ordner mit dem Tool verbinden'}</h3><p>${dirHandle ? 'Bestätigen Sie im Browser-Dialog den Zugriff auf den Tool-Ordner. Das Tool liest die Excel-Datenbank dann ein und speichert immer dorthin.' : 'Wählen Sie den Ordner, in dem das Tool liegt. Die Excel-Datenbank darin wird automatisch geöffnet und immer dorthin gespeichert.'}</p></div>
  </div>
  <p class="small muted">Der Browser fragt bei jedem Start nach dem Zugriff – das ist eine Sicherheitsfunktion von Chrome.</p>
  </div>`;
}
function welcomeHtml() {
  return `<div class="welcome">
  <div class="logo">ZOO <span>BASEL</span></div>
  <div class="mt1" style="font-size:18px;color:#495057">Arbeitskleider Zoo Basel</div>
  <p>Alle Daten (Mitarbeiter, Artikel, Grössen, Lager, Bestellungen und Statistik) liegen ausschliesslich in Ihrer Excel-Datei auf diesem PC. Im Tool selbst sind keine Personen- oder Artikeldaten hinterlegt.</p>
  <div class="opts">
   ${ordnerPickerOk() ? `<div class="opt" data-act="welcome-folder"><div class="ic">${ic('folder')}</div><h3>Ordner mit dem Tool verbinden</h3><p>Wählen Sie den Ordner, in dem dieses Tool liegt. Das Tool öffnet die Arbeitskleider-Datenbank darin automatisch und speichert immer in diesen Ordner.</p></div>` : `<div class="opt" data-act="welcome-open"><div class="ic">${ic('open')}</div><h3>Bestehende Excel-Datei öffnen</h3><p>Wählt eine mit diesem Tool erstellte Arbeitskleider-Datenbank (.xlsx) aus. Sie wird als Datenbank verbunden.</p></div>`}
${ordnerSperreAktiv() ? '' : `   <div class="opt" data-act="welcome-new"><div class="ic">${ic('plus')}</div><h3>Leere Datenbank anlegen</h3><p>Startet mit einer leeren Datenbank ohne Mitarbeiter und Artikel. Ideal für einen Neuaufbau.</p></div>`}
  </div>
  <p class="small mt2">Empfohlen: Edge oder Chrome verwenden – damit kann das Tool direkt in dieselbe Datei zurückspeichern.</p></div>`;
}

/* ---------- Dashboard ---------- */
function viewDashboard() {
  const akt = S.mitarbeiter.filter(m => m.status === 'aktiv' && bereichOk(m.bereich) === UI.bereich), inakt = S.mitarbeiter.filter(m => bereichOk(m.bereich) === UI.bereich).length - akt.length;
  const bestTotal = S.lager.reduce((a, l) => a + l.bestand, 0);
  const bBereich = S.bestellungen.filter(b => bereichOk(b.bereich) === UI.bereich);
  const open = bBereich.filter(b => b.status === 'offen' || b.status === 'bestellt' || b.status === 'teilweise geliefert');
  const bd = bedarfMap(UI.bereich);
  const ms = mindestStatus(); const msFehl = ms.filter(x => x.fehlt > 0);
  const fehl = [];
  Object.entries(bd).forEach(([k, n]) => { const [aid, g, l] = k.split('|'); const best = lagerBestand(aid, g, l); if (best < n) fehl.push({ aid, g, l, n, best }); });
  fehl.sort((a, b) => (b.n - b.best) - (a.n - a.best));
  const zG = akt.reduce((a, m) => a + Object.keys(m.groessen || {}).length, 0);
  const fmtL = x => { const a = ARTIKEL(x.aid) || {}; return `<li><span class="chip">${esc(groessenText(x.g, x.l))}</span><span>${esc(a.name || x.aid)}</span><span class="t">${x.best} Stk · Bedarf ${x.n}</span></li>`; };
  return `<div class="page">
  <div class="grid kpis">
   <div class="kpi"><div class="l">Aktive Mitarbeiter</div><div class="v">${akt.length}</div><div class="s">${esc(bereichKurz(UI.bereich))} · ${inakt} inaktiv</div></div>
   <div class="kpi"><div class="l">Grössen erfasst</div><div class="v">${zG}</div><div class="s">über ${AKTIVE_ARTIKEL().length} Artikel</div></div>
   <div class="kpi"><div class="l">Lagerbestand</div><div class="v">${bestTotal}</div><div class="s">${S.lager.filter(l => l.bestand > 0).length} Positionen mit Bestand</div></div>
   <div class="kpi ${open.length ? 'warn' : ''}"><div class="l">Offene Bestellungen</div><div class="v">${open.length}</div><div class="s">${bBereich.length} Bestellungen ${esc(bereichKurz(UI.bereich))}</div></div>
   ${(() => { const nA = S.anforderungen.filter(a => anfOffen(a) && bereichOk(a.bereich) === UI.bereich).length; const m = anfOffenStk(); return `<div class="kpi ${nA ? 'warn' : ''}" style="cursor:pointer" data-act="nav" data-v="anforderungen"><div class="l">Offene Bestellungen MA</div><div class="v">${nA}</div><div class="s">${m.zub} zu bestellen · ${m.res} reserviert${m.gel ? ' · ' + m.gel + ' abholbereit' : ''}</div></div>`; })()}
   <div class="kpi ${fehl.length ? 'warn' : ''}"><div class="l">Bedarf über Lager</div><div class="v">${fehl.length}</div><div class="s">Bedarf ${esc(bereichKurz(UI.bereich))} · Hinweis, keine Fehlmenge</div></div>
   <div class="kpi ${ms.length ? 'bad' : ''}"><div class="l">Unter Mindestbestand</div><div class="v">${ms.length}</div><div class="s">${msFehl.length ? msFehl.length + ' Grössen nachbestellen' : (ms.length ? 'bereits bestellt' : 'Mindestbestände eingehalten')}</div></div>
  </div>
  <div class="grid cols2">
   <div class="card"><div class="card-h"><h2>${ic('alert', 'width="17"')} Bedarf grösser als Lager</h2><div class="spacer"></div><span class="small muted">${fehl.length} Varianten · Bedarf ${esc(bereichKurz(UI.bereich))}</span></div>
     <div class="card-b flush" style="max-height:340px;overflow:auto">${fehl.length ? `<ul class="list-plain">${fehl.slice(0, 40).map(fmtL).join('')}</ul>` : `<div class="empty">${ic('check')}<div class="mt1">Alle Grössen aktiver Mitarbeiter sind im Lager verfügbar.</div></div>`}</div></div>
   <div class="card"><div class="card-h"><h2>Offene Bestellungen</h2><div class="spacer"></div><button class="btn sm" data-act="nav" data-v="bestellungen">Alle anzeigen</button></div>
     <div class="card-b flush" style="max-height:340px;overflow:auto">${open.length ? `<table class="tbl"><thead><tr><th>Nr.</th><th>Datum</th><th>Status</th><th class="num">Zu bestellen</th></tr></thead><tbody>${open.map(b => `<tr class="clickable" data-act="best-open" data-id="${b.nr}"><td class="bold">${b.nr}</td><td>${fmtDate(b.datum)}</td><td><span class="badge ${STATUS_BADGE[b.status]}">${b.status}</span></td><td class="num">${S.positionen.filter(p => p.nr === b.nr).reduce((a, p) => a + Math.max(0, p.bestellt - p.geliefert), 0)}</td></tr>`).join('')}</tbody></table>` : `<div class="empty">Keine offenen Bestellungen.</div>`}</div></div>
  </div>
  <div class="grid cols2 mt2">
   <div class="card"><div class="card-h"><h2>${ic('alert', 'width="17"')} Mindestbestand</h2><div class="spacer"></div>${msFehl.length ? `<button class="btn sm primary" data-act="nachbestellen" title="Fehlende Stück als Lagerbestellung erfassen">${ic('cart')} Nachbestellen</button>` : ''}</div>
     <div class="card-b flush" style="max-height:340px;overflow:auto">${ms.length ? `<ul class="list-plain">${ms.map(x => `<li><span class="chip">${esc(groessenText(x.g, x.l))}</span><span>${esc(x.a.name)}</span><span class="t"><span class="low">${x.best}</span> / ${x.mindest} Stk${x.offen ? ' · ' + x.offen + ' bestellt' : ''}</span></li>`).join('')}</ul>` : `<div class="empty">${ic('check')}<div class="mt1">Alle Grössen mit Mindestbestand sind ausreichend an Lager.</div></div>`}</div></div>
   <div class="card"><div class="card-h"><h2>Letzte Aktivitäten</h2></div><div class="card-b flush"><ul class="list-plain">${S.protokoll.slice(0, 12).map(p => `<li><span>${esc(p.aktion)}</span><span class="muted small" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:55%">${esc(p.detail || '')}</span><span class="t">${fmtDateTime(p.zeit)}</span></li>`).join('') || '<li class="muted">Noch keine Einträge.</li>'}</ul></div></div>
  </div></div>`;
}

/* ---------- Statistik (alles wird aus der Excel-Datenbank berechnet) ---------- */
function stBar(rows, valKey, max, cls = '') {
  const W = 150; const mx = max || Math.max(1, ...rows.map(r => r[valKey]));
  return `<div class="hbars">${rows.map(r => `<div class="hbrow"><span class="hbl" title="${esc(r.lbl)}">${esc(r.lbl)}</span><span class="hb" title="${r[valKey]} Stk"><i style="width:${Math.max(2, Math.round(r[valKey] / mx * 100))}%" class="${r[valKey] ? cls : 'zero'}"></i></span><b class="hbn">${r[valKey]}</b></div>`).join('')}</div>`;
}
function viewStatistik() {
  if (!['akt', 'beide'].includes(UI.statBereich)) UI.statBereich = 'akt';
  const stBid = UI.statBereich === 'beide' ? '' : UI.bereich;
  const st = statistikData(S, UI.statJahr, UI.statBasis, stBid);
  const k = st.kpi;
  const jahrSel = [['', 'Alle Jahre'], ...st.jahre.map(j => [j, j])].map(([v, l]) => `<option value="${v}" ${UI.statJahr === v ? 'selected' : ''}>${l}</option>`).join('');
  const maxM = Math.max(1, ...st.monate.map(m => Math.max(m.stk, m.best)));
  const chart = `<div class="vchart">${st.monate.map(m => `<div class="vcol" title="${esc(m.lbl)} ${m.jahr}: ${m.stk} Stk ausgegeben, ${m.best} Stk bestellt"><div class="vbars"><i class="ba" style="height:${m.stk ? Math.max(3, Math.round(m.stk / maxM * 150)) : 0}px"></i><i class="bb" style="height:${m.best ? Math.max(3, Math.round(m.best / maxM * 150)) : 0}px"></i></div><span class="vl ${m.stk || m.best ? 'on' : ''}">${m.lbl}</span><span class="vv">${m.stk && m.best ? m.stk + '/' + m.best : (m.stk || m.best || '')}</span></div>`).join('')}</div>
    <div class="legend"><span><i class="ba"></i> Ausgaben (Stk)</span><span><i class="bb"></i> Bestellt (Stk)</span></div>`;
  const maxQ = Math.max(1, ...st.quartale.map(q => Math.max(q.stk, q.best)));
  const qHtml = `<div class="qgrid">${st.quartale.map(q => `<div class="qcard"><div class="qlbl">${esc(q.lbl)}</div><div class="qbars"><div class="qb"><span class="qbt">Ausg.</span><span class="hb"><i style="width:${q.stk ? Math.max(4, Math.round(q.stk / maxQ * 100)) : 0}%" class="${q.stk ? '' : 'zero'}"></i></span><b>${q.stk}</b></div><div class="qb"><span class="qbt">Best.</span><span class="hb"><i style="width:${q.best ? Math.max(4, Math.round(q.best / maxQ * 100)) : 0}%" class="${q.best ? 'bb' : 'zero'}"></i></span><b>${q.best}</b></div></div></div>`).join('')}</div>`;
  const jahreRows = st.jahreStat.map(j => ({ lbl: j.jahr, stk: j.stk, best: j.best, buch: j.buch, n: j.bestellungen }));
  const topAusRows = st.topAus.map(x => ({ lbl: x.name, stk: x.stk }));
  const topBestRows = st.topBest.map(x => ({ lbl: x.name, stk: x.stk }));
  const gt = st.groessenTop;
  const basisLbl = { ausgaben: 'Ausgaben', bestellt: 'Bestellt', profile: 'Profile' }[st.groessenBasis];
  const basisEinh = st.groessenBasis === 'profile' ? ' MA' : ' Stk';
  const gtHtml = gt.length ? `<table class="tbl st-tbl"><thead><tr><th>#</th><th>Artikel</th><th class="num">${basisLbl}</th><th class="num">MA mit Grösse</th><th class="num">Ø-Grösse</th><th>Häufigste</th><th style="min-width:220px">Verteilung (aktive Mitarbeiter)</th></tr></thead><tbody>${gt.map((a, i) => `<tr><td class="muted">${i + 1}</td><td>${esc(a.name)}</td><td class="num">${a.stk}${basisEinh}</td><td class="num">${a.anzahl}</td><td class="num bold">${a.avg ? `<span class="chip ${a.avg === 'Einheitsgrösse' ? 'empty' : ''}">${esc(a.avg)}</span>${a.avgR !== null ? `<div class="muted small" title="${a.sonder ? 'Ohne ' + a.sonder + ' Sondergrössen berechnet' : ''}">Ø ${String(a.avgR).replace('.', ',')}${a.sonder ? '*' : ''}</div>` : ''}` : '<span class="muted">–</span>'}</td><td>${a.hfg ? `<span class="chip ${a.hfg === 'Einheitsgrösse' ? 'empty' : ''}">${esc(a.hfg)}</span>` : '<span class="muted">–</span>'}</td><td class="dist-cell"><div class="dist">${a.liste.map(x => `<span class="dseg ${x.g === a.hfg ? 'top' : ''}" title="${esc(x.g)}: ${x.k} MA"><span>${esc(x.g)}</span><b>${x.k}</b></span>`).join('')}</div></td></tr>`).join('')}</tbody></table>` : `<div class="empty">Noch keine Daten für diese Auswahl vorhanden.</div>`;
  const maRows = st.topMa.map(m => ({ lbl: m.name + (m.funktion ? ' · ' + m.funktion : ''), stk: m.stk }));
  const fnMax = Math.max(1, ...st.funktionen.map(f => f.stk));
  const fnHtml = st.funktionen.length ? st.funktionen.map(f => `<div class="hbrow"><span class="hbl" title="${esc(f.funktion)}">${esc(f.funktion)}<span class="muted small"> · ${f.ma} MA</span></span><span class="hb"><i style="width:${Math.max(2, Math.round(f.stk / fnMax * 100))}%"></i></span><b class="hbn">${f.stk}</b></div>`).join('') : '<div class="empty sm">Noch keine Ausgaben erfasst.</div>';
  const katHtml = st.kategorien.length ? `<table class="tbl tbl-sm"><thead><tr><th>Kategorie</th><th class="num" title="Aktive Artikel">Art.</th><th class="num" title="Ausgaben (Stk)">Ausg.</th><th class="num" title="Bestellt (Stk)">Best.</th><th class="num" title="Lagerbestand (Stk)">Lager</th><th class="num" title="Grösseneinträge bei aktiven Mitarbeitern">Profile</th></tr></thead><tbody>${st.kategorien.map(c => `<tr><td class="bold">${esc(c.kat)}</td><td class="num muted">${c.artikel}</td><td class="num">${c.aus}</td><td class="num">${c.best}</td><td class="num">${c.lager}</td><td class="num">${c.profile}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">Noch keine Artikel in der Datenbank.</div>';
  const gvMax = Math.max(1, ...st.grVerteilung.map(x => x.k));
  const gvHtml = st.grVerteilung.length ? `<div class="gv">${st.grVerteilung.map(x => `<div class="gvi"><span class="chip ${x.g === 'Einheitsgrösse' ? 'empty' : ''}">${esc(x.g)}</span><div class="hbar"><i style="height:${Math.max(4, Math.round(x.k / gvMax * 90))}px"></i></div><b>${x.k}</b></div>`).join('')}</div>` : '<div class="empty">Noch keine Grössen bei aktiven Mitarbeitern erfasst.</div>';
  const lhHtml = st.ladenhueter.length ? `<ul class="list-plain">${st.ladenhueter.slice(0, 15).map(x => `<li><span class="chip">${esc(groessenText(x.g, x.l))}</span><span>${esc(x.name)}</span><span class="t"><b>${x.bestand} Stk</b> am Lager</span></li>`).join('')}</ul>${st.ladenhueter.length > 15 ? `<div class="small muted" style="padding:8px 14px">… und ${st.ladenhueter.length - 15} weitere Positionen</div>` : ''}` : '<div class="empty sm">Kein Lagerbestand ohne passenden Mitarbeiter-Bedarf.</div>';
  const lz = st.letzte;
  const zrLbl = UI.statJahr || 'alle Jahre';
  const topKpi = k.staerkster ? { name: k.staerkster.name, sub: k.staerkster.stk + ' Stk ausgegeben' } : (k.staerksterProf ? { name: k.staerksterProf.name, sub: k.staerksterProf.stk + ' aktive Profile (noch 0 Ausg.)' } : { name: '–', sub: 'Noch keine Daten' });
  return `<div class="page">
  <div class="toolbar">
    <label class="inline-lbl">Bereich</label>${bereichSw('stat')}
    <label class="inline-lbl">Zeitraum</label><select id="stJahr" data-act="st-jahr">${jahrSel}</select>
    <div class="spacer"></div>
    <span class="small muted st-hint">${ic('db', 'width="15"')} Alle Werte werden live aus Ihrer Excel-Datenbank berechnet – im Tool selbst sind keine Daten hinterlegt.</span>
  </div>
  <div class="grid kpis">
    <div class="kpi"><div class="l">Ausgaben ${esc(zrLbl === 'alle Jahre' ? 'total' : zrLbl)}</div><div class="v">${k.ausStk}</div><div class="s">${k.ausBuch} Buchungen · Ø ${String(k.ausProMa).replace('.', ',')} Stk/MA</div></div>
    <div class="kpi"><div class="l">Ø Ausgaben pro Monat</div><div class="v">${st.monate.filter(m => m.stk).length ? String(Math.round(k.ausStk / Math.max(1, UI.statJahr ? 12 : st.monate.filter(m => m.stk).length) * 10) / 10).replace('.', ',') : 0}</div><div class="s">${UI.statJahr ? 'im Jahr ' + UI.statJahr : 'der aktiven Monate'}</div></div>
    <div class="kpi warn"><div class="l">Bestellt</div><div class="v">${k.bestStk}</div><div class="s">${k.bestellungen} Bestellungen · ${k.offen} offen</div></div>
    <div class="kpi"><div class="l">${k.staerkster ? 'Meist benutzt' : 'Meistgetragen'}</div><div class="v" style="font-size:17px;line-height:1.25;margin-top:8px">${esc(topKpi.name)}</div><div class="s">${esc(topKpi.sub)}</div></div>
    <div class="kpi"><div class="l">Lagerquote</div><div class="v">${k.lagerQuote !== null ? k.lagerQuote + ' %' : '–'}</div><div class="s">${k.lagerQuote !== null ? k.abLager + ' ab Lager · ' + k.posBest + ' bestellt' : k.maMitGroessen + ' von ' + k.maAktiv + ' MA mit Grössen'}</div></div>
    <div class="kpi ${k.mindest ? 'bad' : ''}"><div class="l">Lager</div><div class="v">${k.lager}</div><div class="s">${k.mindest ? k.mindest + ' Grössen unter Mindestbestand' : 'Mindestbestände eingehalten'} · ${k.artikelAktiv} Artikel</div></div>
  </div>
  <div class="card"><div class="card-h"><h2>${ic('chart', 'width="17"')} Monatsstatistik ${esc(zrLbl === 'alle Jahre' ? '(letzte 12 Monate)' : zrLbl)}</h2><div class="spacer"></div>${k.maxMonat && k.maxMonat.stk > 0 ? `<span class="small muted">Stärkster Monat: <b>${esc(k.maxMonat.lbl)} ${UI.statJahr ? '' : esc(k.maxMonat.jahr)}</b> mit ${k.maxMonat.stk} Stk</span>` : ''}</div><div class="card-b">${chart}</div></div>
  <div class="card mt2"><div class="card-h"><h2>Saison & Quartale ${esc(zrLbl === 'alle Jahre' ? '(alle Jahre)' : zrLbl)}</h2><div class="spacer"></div><span class="small muted">Wann im Jahr werden am meisten Kleider ausgegeben und bestellt?</span></div><div class="card-b">${qHtml}</div></div>
  <div class="grid cols2 mt2">
    <div class="card"><div class="card-h"><h2>Meist benutzte Artikel (Top 10)</h2></div><div class="card-b">${st.topAus.length ? stBar(topAusRows, 'stk') : '<div class="empty sm">Noch keine Ausgaben erfasst. Die Auswertung entsteht automatisch aus den Ausgaben.</div>'}</div></div>
    <div class="card"><div class="card-h"><h2>Top 10 bestellte Artikel</h2></div><div class="card-b">${st.topBest.length ? stBar(topBestRows, 'stk', null, 'bb') : '<div class="empty sm">Noch keine Bestellungen erfasst.</div>'}</div></div>
  </div>
  <div class="card mt2"><div class="card-h"><h2>Grössen der 10 beliebtesten Artikel</h2><div class="spacer"></div><div class="seg" data-act="st-basis">${[['ausgaben', 'Nach Ausgaben'], ['bestellt', 'Nach Bestellungen'], ['profile', 'Nach Mitarbeiterprofilen']].map(([v, l]) => `<button data-s="${v}" class="${st.groessenBasis === v ? 'on' : ''}">${l}</button>`).join('')}</div></div><div class="tbl-wrap">${gtHtml}</div>${gt.some(a => a.sonder) ? '<div class="small muted" style="padding:8px 16px;border-top:1px solid var(--line-soft)">* Durchschnitt aus regulären Konfektionsgrössen berechnet, damit einzelne Sondergrössen (z. B. 112/208) den Mittelwert nicht verzerren. Alle Grössen sind in der Verteilung sichtbar.</div>' : ''}</div>
  <div class="grid cols2 mt2">
    <div class="card"><div class="card-h"><h2>Jahresvergleich</h2><div class="spacer"></div><span class="small muted">Klick auf Jahr filtert die Ansicht</span></div><div class="tbl-wrap">${jahreRows.length ? `<table class="tbl"><thead><tr><th>Jahr</th><th class="num">Ausgaben</th><th class="num">Buchungen</th><th class="num">Bestellt</th><th class="num">Bestellungen</th></tr></thead><tbody>${jahreRows.map(j => `<tr class="${UI.statJahr === j.lbl ? '' : 'clickable'}" data-act="st-jahr-set" data-id="${j.lbl}"><td class="bold">${j.lbl}</td><td class="num">${j.stk} Stk</td><td class="num">${j.buch}</td><td class="num">${j.best} Stk</td><td class="num">${j.n}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">Noch keine Ausgaben oder Bestellungen erfasst.</div>'}</div></div>
    <div class="card"><div class="card-h"><h2>Auswertung nach Kategorie</h2></div><div class="tbl-wrap">${katHtml}</div></div>
  </div>
  <div class="grid cols2 mt2">
    <div class="card"><div class="card-h"><h2>Top 10 Mitarbeiter (Ausgaben)</h2></div><div class="card-b">${maRows.length ? stBar(maRows, 'stk') : '<div class="empty sm">Noch keine Ausgaben erfasst.</div>'}</div></div>
    <div class="card"><div class="card-h"><h2>Ausgaben pro Funktion</h2></div><div class="card-b">${fnHtml}</div></div>
  </div>
  <div class="grid cols2 mt2">
    <div class="card"><div class="card-h"><h2>Grössenverteilung Mitarbeiter</h2></div><div class="card-b">${gvHtml}</div></div>
    <div class="card"><div class="card-h"><h2>Lagerbestand ohne aktiven Bedarf ${esc(stBid ? '· ' + bereichKurz(stBid) : '· beide Bereiche')}</h2><div class="spacer"></div><span class="small muted">${st.ladenhueter.length} Positionen · ${k.ladenhueterStk} Stk</span></div><div class="card-b flush" style="max-height:320px;overflow:auto">${lhHtml}</div></div>
  </div>
  <p class="small muted mt1">${k.histImJ ? `Grössenwechsel ${esc(zrLbl === 'alle Jahre' ? 'gesamt' : zrLbl)}: ${k.histImJ} Änderungen · ` : ''}${lz ? `Letzte Ausgabe: ${fmtDate(lz.datum)} – ${esc(lz.name || '')}: ${esc((ARTIKEL(lz.aid) || {}).name || lz.aid)} ${esc(groessenText(lz.g, lz.l))} (${lz.menge} Stk)` : 'Noch keine Ausgaben verbucht.'}</p>
  </div>`;
}

/* ---------- Mitarbeiter ---------- */
function maRows() {
  let list = S.mitarbeiter.filter(m => bereichOk(m.bereich) === UI.bereich).sort((a, b) => maName(a).localeCompare(maName(b), 'de'));
  if (UI.maStatus !== 'alle') list = list.filter(m => m.status === UI.maStatus);
  if (UI.maFn !== 'alle') list = list.filter(m => (m.funktion || '') === UI.maFn);
  if (UI.maQ) { const q = UI.maQ.toLowerCase(); list = list.filter(m => (maName(m) + ' ' + m.id + ' ' + (m.funktion || '')).toLowerCase().includes(q)); }
  return list;
}
function viewMitarbeiter() {
  const fns = ['alle', ...new Set(S.mitarbeiter.filter(m => bereichOk(m.bereich) === UI.bereich).map(m => m.funktion || '–'))].sort();
  if (UI.maFn !== 'alle' && !fns.includes(UI.maFn)) UI.maFn = 'alle';
  const list = maRows();
  const lastAus = mid => S.ausgaben.filter(a => a.mid === mid).sort((a, b) => b.datum.localeCompare(a.datum))[0];
  return `<div class="page"><div class="toolbar">
   <div class="search">${ic('search')}<input type="text" id="maQ" placeholder="Name, Funktion oder ID suchen" value="${esc(UI.maQ)}"></div>
   <div class="seg" data-act="ma-status">${[['aktiv', 'Aktiv'], ['inaktiv', 'Inaktiv'], ['alle', 'Alle']].map(([v, l]) => `<button data-s="${v}" class="${UI.maStatus === v ? 'on' : ''}">${l}</button>`).join('')}</div>
   <select id="maFn" data-act="ma-fn">${fns.map(f => `<option ${UI.maFn === f ? 'selected' : ''}>${esc(f)}</option>`).join('')}</select>
   <div class="spacer"></div>
   <button class="btn" data-act="ma-import">${ic('upload')} Liste importieren</button>
   <button class="btn primary" data-act="ma-new">${ic('plus')} Neuer Mitarbeiter</button></div>
  <div class="card"><div class="tbl-wrap"><table class="tbl">
   <thead><tr><th>Name</th><th>ID</th><th>Funktion</th><th>Status</th><th class="num">Grössen</th><th>Letzte Ausgabe</th><th></th></tr></thead>
   <tbody>${list.map(m => { const la = lastAus(m.id); return `<tr class="clickable ${m.status !== 'aktiv' ? 'inactive' : ''}" data-act="ma-open" data-id="${m.id}">
     <td class="bold">${esc(maName(m))}</td><td class="muted">${m.id}</td><td>${esc(m.funktion || '–')}</td>
     <td><span class="badge ${m.status === 'aktiv' ? 'ok' : 'grey'}">${m.status}</span></td>
     <td class="num">${Object.keys(m.groessen || {}).length}</td><td>${la ? fmtDate(la.datum) + ' · ' + esc((ARTIKEL(la.aid) || {}).name || '') : '<span class="muted">—</span>'}</td>
     <td class="actions"><button class="btn sm" data-act="ma-order" data-id="${m.id}" title="Bestellung erfassen">${ic('cart')}</button><button class="btn sm" data-act="ma-edit" data-id="${m.id}" title="Bearbeiten">${ic('edit')}</button></td></tr>`; }).join('') || `<tr><td colspan="7" class="empty">Keine Mitarbeiter gefunden.</td></tr>`}</tbody></table></div></div>
  <div class="small muted mt1">${list.length} Mitarbeiter angezeigt in ${esc(bereichName(UI.bereich))} · ${S.mitarbeiter.filter(m => m.status === 'aktiv' && bereichOk(m.bereich) === UI.bereich).length} aktiv</div></div>`;
}
function viewMaDetail(id) {
  const m = MA(id); if (!m) return `<div class="empty">Mitarbeiter nicht gefunden.</div>`;
  const alle = S.artikel.slice().sort((a, b) => a.id.localeCompare(b.id)).filter(a => a.aktiv !== false || m.groessen[a.id]);
  const hat = a => !!(m.groessen[a.id] && m.groessen[a.id].g);
  const nMit = alle.filter(hat).length;
  const arts = UI.maAlle ? alle : alle.filter(hat);
  const rows = arts.map(a => { const v = m.groessen[a.id] || {}; const best = v.g ? lagerBestand(a.id, v.g, v.l) : 0; return `<tr class="${v.g ? '' : 'muted'}"><td class="muted small">${esc(a.kategorie || '')}</td><td>${esc(a.name)}${a.aktiv === false ? ' <span class="badge grey">inaktiv</span>' : ''}</td><td class="muted small">${esc(a.code || '')}</td><td>${v.g ? `<span class="chip">${esc(v.g)}</span>` : '<span class="chip empty">—</span>'}</td><td>${v.l ? esc(v.l) : ''}</td><td class="small">${v.v ? esc(v.v) : ''}</td><td class="num small ${v.g && best === 0 ? 'low' : ''}">${v.g ? best : ''}</td></tr>`; }).join('');
  const groessenLeer = `<tr><td colspan="7" class="empty">${nMit ? '' : 'Noch keine Kleidergrössen hinterlegt. '}Mit „Bearbeiten“ können Sie die Grössen erfassen.</td></tr>`;
  const aus = S.ausgaben.filter(a => a.mid === id).sort((a, b) => b.datum.localeCompare(a.datum));
  const his = S.groessenhistorie.filter(h => h.mid === id);
  const pos = S.positionen.filter(p => p.mid === id).sort((a, b) => (b.datum || '').localeCompare(a.datum || ''));
  const init = (m.vorname[0] || '') + (m.nachname[0] || '');
  return `<div class="page">
   <button class="btn ghost sm mb1" data-act="nav" data-v="mitarbeiter">${ic('back')} Zur Liste</button>
   <div class="card"><div class="profile-h"><div class="avatar">${esc(init.toUpperCase())}</div><div><h2>${esc(maName(m))}</h2><div class="meta"><span>${m.id}</span>·<span>${esc(m.funktion || '–')}</span>·<span class="badge petrol">${esc(bereichName(m.bereich))}</span><span><span class="badge ${m.status === 'aktiv' ? 'ok' : 'grey'}">${m.status}</span>${m.eintritt ? `<span>Eintritt ${fmtDate(m.eintritt)}</span>` : ''}${m.austritt ? `<span>Austritt ${fmtDate(m.austritt)}</span>` : ''}</div></div><div class="spacer"></div>
   <div class="btns">${m.status === 'aktiv' ? `<button class="btn primary" data-act="ma-order" data-id="${m.id}">${ic('cart')} Bestellung erfassen</button>` : ''}<button class="btn" data-act="ma-edit" data-id="${m.id}">${ic('edit')} Bearbeiten</button>${m.status === 'aktiv' ? `<button class="btn danger" data-act="ma-deactivate" data-id="${m.id}">Als inaktiv setzen</button>` : `<button class="btn" data-act="ma-activate" data-id="${m.id}">${ic('check')} Reaktivieren</button>`}</div></div>
   ${m.bemerkung ? `<div class="card-b" style="padding-top:0"><div class="note">${ic('alert', 'width="14" style="vertical-align:-2px"')} ${esc(m.bemerkung)}</div></div>` : ''}</div>
   <div class="card mt2"><div class="card-h"><h2>Kleidergrössen</h2><div class="spacer"></div><span class="small muted">${nMit} von ${alle.length} Artikeln hinterlegt · Spalte „Lager“ = aktueller Bestand</span><button class="btn sm ghost" data-act="ma-alle-toggle">${UI.maAlle ? 'Nur hinterlegte anzeigen' : 'Alle Artikel anzeigen'}</button></div>
   <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Kategorie</th><th>Artikel</th><th>Code</th><th>Grösse</th><th>Länge</th><th>Vermerk</th><th class="num">Lager</th></tr></thead><tbody>${rows || groessenLeer}</tbody></table></div></div>
   <div class="grid cols2 mt2">
    <div class="card"><div class="card-h"><h2>Bestellverlauf</h2></div><div class="tbl-wrap">${aus.length ? `<table class="tbl"><thead><tr><th>Datum</th><th>Artikel</th><th>Grösse</th><th class="num">Menge</th><th>Quelle</th></tr></thead><tbody>${aus.slice(0, 100).map(a => `<tr><td>${fmtDate(a.datum)}</td><td>${esc((ARTIKEL(a.aid) || {}).name || a.aid)}</td><td>${esc(groessenText(a.g, a.l))}</td><td class="num">${a.menge}</td><td class="small">${a.nr ? `<a data-act="best-open" data-id="${a.nr}">${a.nr}</a>` : 'Direkt'}</td></tr>`).join('')}</tbody></table>` : '<div class="empty">Noch keine Ausgaben erfasst.</div>'}</div>
     <div class="card-h" style="border-top:1px solid var(--line-soft)"><h2>Bestellpositionen</h2></div><div class="tbl-wrap">${pos.length ? `<table class="tbl"><thead><tr><th>Nr.</th><th>Artikel</th><th>Grösse</th><th class="num">Menge</th><th>Status</th></tr></thead><tbody>${pos.map(p => { const b = S.bestellungen.find(x => x.nr === p.nr) || {}; return `<tr><td><a data-act="best-open" data-id="${p.nr}">${p.nr}</a></td><td>${esc((ARTIKEL(p.aid) || {}).name || p.aid)}</td><td>${esc(groessenText(p.g, p.l))}</td><td class="num">${p.menge}</td><td><span class="badge ${STATUS_BADGE[b.status] || ''}">${esc(b.status || '')}</span></td></tr>`; }).join('')}</tbody></table>` : '<div class="empty">Keine Bestellungen.</div>'}</div></div>
    <div class="card"><div class="card-h"><h2>Grössenhistorie</h2></div><div class="card-b flush">${his.length ? `<ul class="list-plain">${his.slice(0, 60).map(h => `<li><span>${esc((ARTIKEL(h.aid) || {}).name || h.aid)}</span><span class="small">${esc(h.alt || '—')} → <b>${esc(h.neu || '—')}</b></span><span class="t">${fmtDate(h.datum)}</span></li>`).join('')}</ul>` : '<div class="empty">Keine Grössenänderungen.</div>'}</div></div>
   </div></div>`;
}
function maFormHtml(m) {
  const isNew = !m; m = m || { groessen: {}, status: 'aktiv', funktion: '', bereich: UI.bereich };
  const arts = S.artikel.slice().sort((a, b) => a.id.localeCompare(b.id));
  const rows = arts.map(a => {
    const v = m.groessen[a.id] || { g: '', l: '', v: '' };
    const sizes = artikelGroessen(a); if (v.g && !sizes.includes(v.g)) sizes.push(v.g);
    return `<div class="variant-edit" data-aid="${a.id}"><div class="small muted">${a.id}</div><div class="small">${esc(a.name)}${a.aktiv === false ? ' <span class="badge grey">inaktiv</span>' : ''}</div>
     <select data-f="g"><option value="">—</option>${sizes.map(s => `<option ${v.g === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>
     ${hasLaenge(a) ? `<select data-f="l"><option value="">—</option>${LAENGEN.map(l => `<option ${v.l === l ? 'selected' : ''}>${l}</option>`).join('')}</select>` : `<input type="text" data-f="l" value="${esc(v.l || '')}" placeholder="" style="max-width:110px">`}
     <input type="text" data-f="v" value="${esc(v.v || '')}" placeholder="z. B. Art.-Code, Kürzung">
     <div></div><div></div><button type="button" class="btn sm icon ghost" data-act="ma-clear-row" title="Eintrag leeren">${ic('x')}</button></div>`;
  }).join('');
  return `<div class="form-grid">
   <div class="field"><label>Nachname *</label><input type="text" id="fNn" value="${esc(m.nachname || '')}"></div>
   <div class="field"><label>Vorname *</label><input type="text" id="fVn" value="${esc(m.vorname || '')}"></div>
   <div class="field"><label>Funktion</label><input type="text" id="fFn" list="fnList" value="${esc(m.funktion || '')}"><datalist id="fnList">${[...new Set([...bereichRegeln(S).map(r => r.funktion), 'Tierpflege', 'Elektrotechniker', 'Verwaltung', 'Shop', 'Kasse', 'Teamleitung'])].map(f => `<option>${esc(f)}</option>`).join('')}</datalist></div>
   <div class="field"><label>Bereich</label><select id="fBer">${BEREICHE.map(b => `<option value="${b.id}" ${bereichOk(m.bereich || UI.bereich) === b.id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select><span class="hint">Vorgabe aus der Funktion (Zuordnung unter „Daten & Excel“)</span></div>
   <div class="field"><label>Bemerkung</label><input type="text" id="fBem" value="${esc(m.bemerkung || '')}" placeholder="z. B. benötigt E2-Schutz"></div>
   <div class="field"><label>Eintritt</label><input type="date" id="fEin" value="${esc(m.eintritt || '')}"></div>
   <div class="field"><label>Austritt</label><input type="date" id="fAus" value="${esc(m.austritt || '')}"></div>
  </div>
  <div class="divider"></div>
  <div class="row mb1"><b>Kleidergrössen</b><span class="small muted">Grösse leer lassen, wenn der Mitarbeiter den Artikel nicht benötigt.</span></div>
  <div id="maGroessen" style="max-height:420px;overflow:auto;padding-right:4px">
   <div class="variant-edit var-h"><div>ID</div><div>Artikel</div><div>Grösse</div><div>Länge</div><div>Vermerk</div><div></div><div></div></div>${rows}</div>`;
}
function openMaForm(id) {
  const m = id ? MA(id) : null;
  openModal({ title: m ? 'Mitarbeiter bearbeiten – ' + maName(m) : 'Neuer Mitarbeiter', size: 'lg', body: maFormHtml(m), footer: `<button class="btn" data-act="modal-close">Abbrechen</button><button class="btn primary" data-act="ma-save" data-id="${id || ''}">${ic('save')} Speichern</button>` });
}
function saveMaForm(id) {
  const root = $('#maGroessen'); if (!root) return;
  const nn = $('#fNn').value.trim(), vn = $('#fVn').value.trim();
  if (!nn || !vn) { toast('Nachname und Vorname sind Pflichtfelder.', 'err'); return; }
  const groessen = {};
  $$('.variant-edit[data-aid]', root).forEach(r => { const g = normSize(r.querySelector('[data-f=g]').value), l = r.querySelector('[data-f=l]').value.trim(), v = r.querySelector('[data-f=v]').value.trim(); if (g) groessen[r.dataset.aid] = { g, l, v }; });
  const data = { nachname: nn, vorname: vn, funktion: $('#fFn').value.trim(), bereich: bereichOk($('#fBer') ? $('#fBer').value : UI.bereich), bemerkung: $('#fBem').value.trim(), eintritt: $('#fEin').value, austritt: $('#fAus').value };
  let m = id ? MA(id) : null;
  if (!m) { m = { id: nextMaId(), status: 'aktiv', erstellt: nowIso(), groessen: {} }; S.mitarbeiter.push(m); }
  const bAlt = m.bereich;
  const alt = m.groessen || {};
  Object.assign(m, data); m.groessen = groessen;
  if (id) S.artikel.forEach(a => { const o = alt[a.id], n = groessen[a.id]; const os = o ? groessenText(o.g, o.l) + (o.v ? ' ' + o.v : '') : '', ns = n ? groessenText(n.g, n.l) + (n.v ? ' ' + n.v : '') : ''; if (os !== ns) addHistorie(m, a.id, os, ns); });
  if (m.austritt && m.status === 'aktiv') { m.status = 'inaktiv'; }
  commit(id ? 'Mitarbeiter geändert' : 'Mitarbeiter angelegt', maName(m));
  if (bAlt && bAlt !== m.bereich) { log('Bereich geändert', maName(m) + ': ' + bereichName(bAlt) + ' → ' + bereichName(m.bereich)); persistLocal(); }
  if (m.bereich !== UI.bereich) { setAktBereich(m.bereich, false); toast('Bereich gewechselt: ' + bereichName(m.bereich)); }
  closeModal(); toast(id ? 'Mitarbeiter gespeichert' : 'Mitarbeiter ' + maName(m) + ' angelegt'); go('ma-detail', m.id);
}
async function toggleMa(id, on) {
  const m = MA(id); if (!m) return;
  if (!on) {
    const ok = await confirmDialog('Mitarbeiter deaktivieren', `<p>${esc(maName(m))} wird als <b>inaktiv</b> markiert. Der Mitarbeiter erscheint nicht mehr im Bestellformular. Alle Daten und der Bestellverlauf bleiben erhalten.</p><div class="field mt1"><label>Austrittsdatum</label><input type="date" id="deAus" value="${m.austritt || today()}"></div>`, 'Deaktivieren');
    if (!ok) return; m.status = 'inaktiv'; m.austritt = lastDialogVals.deAus || today(); commit('Mitarbeiter deaktiviert', maName(m)); toast(maName(m) + ' ist jetzt inaktiv'); render(); return;
  }
  const ok = await confirmDialog('Mitarbeiter reaktivieren', `<p>${esc(maName(m))} wieder auf <b>aktiv</b> setzen? Das Austrittsdatum wird gelöscht.</p>`, 'Reaktivieren');
  if (!ok) return; m.status = 'aktiv'; m.austritt = ''; commit('Mitarbeiter reaktiviert', maName(m)); toast(maName(m) + ' ist wieder aktiv'); render();
}

/* ---------- Import Original-Liste ---------- */
function importOriginalFile() {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.xlsx,.xls';
  inp.onchange = async () => { const f = inp.files[0]; if (!f) return; try { const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' }); const parsed = parseOriginalWorkbook(wb); if (!parsed.length) { toast('Keine Mitarbeiter der Abteilung TIERPFLEGE gefunden.', 'err'); return; } showImportPreview(parsed); } catch (e) { console.error(e); toast(fehlerText(e, f && f.name), 'err'); } };
  inp.click();
}
function parseCell(val, typ) {
  if (val === null || val === undefined) return null;
  if (typeof val === 'number') return { g: String(Math.round(val)), l: '', v: '' };
  let s = String(val).trim(); if (!s) return null;
  if (/^x$/i.test(s)) return { g: 'Einheitsgrösse', l: '', v: '' };
  if (/spezial|lichtbogen|benötigt/i.test(s)) return { g: '', l: '', v: s };
  const notes = [...s.matchAll(/\(([^)]*)\)/g)].map(m => m[1].trim());
  let base = s.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
  const n2 = [];
  if (/\+\s*$/.test(base)) { n2.push('Grösse grösser als ' + base.replace(/\+\s*$/, '').trim()); base = base.replace(/\+\s*$/, '').trim(); }
  notes.forEach(n => { if (/^-?\s*\d{1,2}\s*(cm)?$/i.test(n)) n2.push('Menge ' + n); else if ((/^[A-Z0-9-]*\d[A-Z0-9-]*$/i.test(n) && /\d{3,}/.test(n)) || /^\d{3,}\s+\S+$/.test(n)) { const [c, ...r] = n.split(' '); n2.push('Art.-Code ' + c + (r.length ? ' ' + r.join(' ') : '')); } else if (/^-?\s*cm$/i.test(n)) { } else if (n) n2.push(n); });
  let l = '', low = base.toLowerCase();
  for (const [w, c] of [['extra kurz', 'Extra kurz'], ['extra lang', 'Extra lang'], ['kurz', 'Kurz'], ['lang', 'Lang'], ['standart', 'Standard'], ['standard', 'Standard']]) { if (new RegExp('\\b' + w + '\\b').test(low)) { l = c; base = base.replace(new RegExp(w, 'i'), ' ').trim(); break; } }
  base = base.replace(/^\+/, '').replace(/\s*cm$/i, '').replace(/(\d)\s+-\s+(\d)/, '$1-$2').trim();
  if (base.includes('/') && typ === 'textil') { const p = base.split('/').map(x => x.trim()); n2.push('Alternativgrösse ' + p.slice(1).join(' / ')); base = p[0]; }
  if (typ !== 'hut') { const m = base.match(/(\d+\s*-\s*\d+)/); if (m && !/^\d+\s*-\s*\d+$/.test(base) && ['hose', 'shorts', 'latzhose'].includes(typ)) { n2.push('Länge ' + m[1]); base = base.replace(m[1], '').trim(); } }
  const m2 = base.match(/(\d+\s*cm)/i); if (m2) { n2.push(m2[1]); base = base.replace(m2[1], '').trim(); }
  base = base.replace(/^[-\s]+|[-\s]+$/g, '');
  return { g: base ? normSize(base) : '', l, v: n2.join(' / ') };
}
function parseOriginalWorkbook(wb) {
  const out = [];
  const normA = s => String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[\r\n]+/g, ' ').replace(/[®´'`-]/g, ' ').replace(/\s+/g, ' ').trim();
  const artList = (S && S.artikel && S.artikel.length) ? S.artikel : ((START_DATA && START_DATA.artikel) || []);
  const artByName = {}; artList.forEach(a => { artByName[normA(a.name)] = a; });
  wb.SheetNames.forEach(sn => {
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, raw: true });
    const hi = rows.findIndex(r => r && r.includes('Abteilung'));
    if (hi < 0) return;
    const hdr = rows[hi]; const abIdx = hdr.indexOf('Abteilung');
    const artCols = [];
    for (let i = abIdx + 1; i < hdr.length; i++) {
      if (!hdr[i]) continue;
      const nm = normA(String(hdr[i]).split('\n')[0]);
      const hit = artByName[nm] || artList.find(a => normA(a.name).startsWith(nm.slice(0, 18))) || artList[i - abIdx - 1];
      if (hit) artCols.push({ i, art: hit });
    }
    const komIdx = artCols.length ? artCols[artCols.length - 1].i + 1 : -1;
    for (let r = hi + 1; r < rows.length; r++) {
      const row = rows[r]; if (!row || row[abIdx] !== 'TIERPFLEGE' || !row[0]) continue;
      let name = String(row[0]).replace(/\s+/g, ' ').trim(); let fn = 'Tierpflege';
      if (/\(Elektrotechniker\)/i.test(name)) { fn = 'Elektrotechniker'; name = name.replace(/\(Elektrotechniker\)/i, '').trim(); }
      const [nn, ...vn] = name.split(' '); const groessen = {}; const bem = [];
      artCols.forEach(({ i, art }) => { if (!art) return; const p = parseCell(row[i], art.typ); if (!p) return; if (!p.g) { bem.push((art.name + ': ' + p.v).replace(/: $/, '')); return; } if (!hasLaenge(art)) { p.l = ''; if (art.typ === 'hoseS') { const num = String(row[i]).trim().replace(/^\([^)]*\)\s*/, '').match(/^\d+/); if (num) p.g = normSize(num[0]); p.v = ''; } } groessen[art.id] = p; });
      if (komIdx >= 0 && row[komIdx]) bem.push(String(row[komIdx]).trim());
      if (fn === 'Elektrotechniker' && artList.some(a => a.id === 'A-30')) { groessen['A-30'] = { g: 'zu klären', l: '', v: 'Elektrotechniker, E2 Schutz' }; }
      out.push({ nachname: nn, vorname: vn.join(' '), funktion: fn, bemerkung: bem.join('; '), groessen });
    }
  });
  return out;
}
function showImportPreview(parsed) {
  const dup = parsed.filter(p => S.mitarbeiter.some(m => m.nachname === p.nachname && m.vorname === p.vorname)).length;
  const body = `<div class="info mb1">${parsed.length} Mitarbeiter der Abteilung TIERPFLEGE erkannt. ${dup} davon existieren bereits (Abgleich Nachname + Vorname). Grössenangaben mit Klammer-Vermerken (Art.-Codes, Kürzungen) werden als Vermerk übernommen.</div>
  <div style="max-height:360px;overflow:auto;border:1px solid var(--line);border-radius:6px"><table class="tbl"><thead><tr><th>Name</th><th>Funktion</th><th class="num">Grössen</th><th>Bemerkung</th></tr></thead><tbody>${parsed.map(p => `<tr><td class="bold">${esc(p.nachname)} ${esc(p.vorname)}</td><td>${esc(p.funktion)}</td><td class="num">${Object.keys(p.groessen).length}</td><td class="small">${esc(p.bemerkung)}</td></tr>`).join('')}</tbody></table></div>
  <div class="field mt1"><label>Übernahme</label><div class="row"><label class="check"><input type="radio" name="impMode" value="neu" checked> Nur neue ergänzen</label><label class="check"><input type="radio" name="impMode" value="ers"> Bestehende gleichnamige Mitarbeiter aktualisieren</label></div></div>`;
  openModal({ title: 'Mitarbeiterliste importieren', size: 'xl', body, footer: `<button class="btn" data-act="modal-close">Abbrechen</button><button class="btn primary" data-act="imp-run">${ic('check')} Importieren</button>` });
  $('#impData', modalEl) || (modalEl._imp = parsed);
}
function runImport() {
  const parsed = modalEl && modalEl._imp; if (!parsed) return;
  const mode = ($('input[name=impMode]:checked') || {}).value || 'neu';
  let neu = 0, upd = 0;
  parsed.forEach(p => {
    const ex = S.mitarbeiter.find(m => m.nachname === p.nachname && m.vorname === p.vorname);
    if (ex) { if (mode === 'ers') { S.artikel.forEach(a => { const o = ex.groessen[a.id], n = p.groessen[a.id]; addHistorie(ex, a.id, o ? groessenText(o.g, o.l) + (o.v ? ' ' + o.v : '') : '', n ? groessenText(n.g, n.l) + (n.v ? ' ' + n.v : '') : ''); }); ex.groessen = p.groessen; ex.bemerkung = p.bemerkung || ex.bemerkung; ex.funktion = p.funktion; upd++; } }
    else { S.mitarbeiter.push({ id: nextMaId(), bereich: 'tp', nachname: p.nachname, vorname: p.vorname, funktion: p.funktion, bemerkung: p.bemerkung, status: 'aktiv', eintritt: '', austritt: '', groessen: p.groessen, erstellt: nowIso() }); neu++; }
  });
  commit('Mitarbeiterliste importiert', neu + ' neu, ' + upd + ' aktualisiert');
  closeModal(); toast(`${neu} Mitarbeiter neu, ${upd} aktualisiert`); render();
}

/* ---------- Lager ---------- */
function lagerGrouped() {
  const q = UI.lagQ.toLowerCase();
  return S.artikel.slice().sort((a, b) => a.id.localeCompare(b.id)).filter(a => (a.aktiv !== false || S.lager.some(l => l.aid === a.id)) && (UI.lagKat === 'alle' || a.kategorie === UI.lagKat) && (!q || (a.name + ' ' + a.code + ' ' + a.kategorie).toLowerCase().includes(q)));
}
function mindCellHtml(a, ms) {
  const e = mindestEintraege(a);
  if (!e.length) return `<button class="btn sm ghost nw" data-act="lag-mind" data-id="${a.id}" title="Mindestbestand pro Grösse festlegen">${ic('plus')} Mindestbestand</button>`;
  const unter = ms.filter(x => x.a.id === a.id).length;
  return `<button class="mindbtn ${unter ? 'bad' : 'ok'}" data-act="lag-mind" data-id="${a.id}" title="Mindestbestände pro Grösse ändern">${unter ? `<b>${unter}</b> von ${e.length} Grössen zu tief` : `${e.length} Grössen · Mindest ${mindestSumme(a)} Stk`}</button>`;
}
function viewLager() {
  const bd = bedarfMap();
  const kats = ['alle', ...new Set(S.artikel.map(a => a.kategorie).filter(Boolean))].sort();
  const grp = lagerGrouped();
  const ms = mindestStatus();
  const sm = window.matchMedia && window.matchMedia('(max-width:820px)').matches;
  const spanAll = sm ? 6 : 7, spanG = sm ? 2 : 3;
  let warnCount = 0;
  const blocks = grp.map(a => {
    const vars = lagerVarianten(a, bd);
    const total = artikelBestand(a.id);
    const perG = {}; vars.forEach(v => { perG[v.g] = (perG[v.g] || 0) + lagerBestand(a.id, v.g, v.l); });
    const mine = ms.filter(x => x.a.id === a.id);
    const m = mine.length > 0;
    const open = UI.lagOpen.has(a.id);
    if (UI.lagWarnOnly && !m) return '';
    if (m) warnCount++;
    const chips = Object.entries(perG).sort((x, y) => variantCmp(a, { g: x[0], l: '' }, { g: y[0], l: '' })).map(([g, n]) => `<span class="gchip ${n ? '' : 'zero'}" title="Bestand Grösse ${esc(g)}"><b>${n}</b> ${esc(g === 'Einheitsgrösse' ? 'Einh.' : g)}</span>`).join('');
    const vari = vars.map(v => { const id = lagerKey(a.id, v.g, v.l); const best = lagerBestand(a.id, v.g, v.l); const b = bd[id] || 0; const md = mindestGet(a, v.g, v.l); const lowM = md > 0 && best < md; const offen = lagerOffenBestellt(a.id, v.g, v.l); const fehlM = lowM ? Math.max(0, md - best - offen) : 0; const bestelltM = lowM && fehlM === 0 && offen > 0;
      const gtxt = v.g === 'Einheitsgrösse' ? 'Einheitsgrösse' : (sm && v.l ? v.g + ' ' + v.l : v.g);
      const btnIssue = `<button class="btn sm" data-act="lag-issue" data-id="${esc(id)}" title="An Mitarbeiter ausgeben" ${best ? '' : 'disabled'}>${ic('user')}</button>`, btnMove = `<button class="btn sm" data-act="lag-move" data-id="${esc(id)}" title="Ein-/Ausgang erfassen">${ic('edit')}</button>`;
      if (sm) return `<tr class="sub"><td colspan="${spanAll}" class="msub"><span class="chip ${best ? '' : 'empty'}">${esc(gtxt)}</span><span class="st"><button class="btn sm icon ghost" data-act="lag-minus" data-id="${esc(id)}" title="Bestand −1" ${best ? '' : 'disabled'}>−</button><b>${best}</b><button class="btn sm icon ghost" data-act="lag-plus" data-id="${esc(id)}" title="Bestand +1">+</button></span>${(() => { const r = reserviertMenge(a.id, v.g, v.l); return r ? `<span class="small" style="color:#2b6f7a;font-weight:600">${r} reserviert</span>` : ''; })()}<span class="mindlbl">${md ? `<span class="mdcell ${fehlM ? 'low' : ''}" title="Mindestbestand: ${md} Stk${lowM ? (fehlM ? ' – es fehlen ' + fehlM + ' Stk' : ' – ' + offen + ' Stk bestellt') : ''}">${md}</span>` : '<span class="muted">Mind. –</span>'}</span>${fehlM ? `<span class="fl" title="Mindestbestand nicht erreicht">${fehlM} fehlt</span>` : (bestelltM ? `<span class="badge petrol" title="Schon bestellt – nicht doppelt nachbestellen">${offen} bestellt</span>` : '')}<span class="sp"></span><span class="nw">${btnIssue}${btnMove}</span></td></tr>`;
      return `<tr class="sub"><td></td><td>${v.g === 'Einheitsgrösse' ? '<span class="chip">Einheitsgrösse</span>' : `<span class="chip ${best ? '' : 'empty'}">${esc(sm && v.l ? v.g + ' ' + v.l : v.g)}</span>`}</td><td>${esc(v.l || '')}</td>
      <td class="num"><span class="row" style="justify-content:flex-end;flex-wrap:nowrap"><button class="btn sm icon ghost" data-act="lag-minus" data-id="${esc(id)}" title="Bestand −1" ${best ? '' : 'disabled'}>−</button><b style="min-width:34px;text-align:center">${best}</b><button class="btn sm icon ghost" data-act="lag-plus" data-id="${esc(id)}" title="Bestand +1">+</button></span>${(() => { const r = reserviertMenge(a.id, v.g, v.l); return r ? `<div class="small" style="color:#2b6f7a;font-weight:600" title="Für Offene Bestellungen MA reserviert">${r} reserviert</div>` : ''; })()}</td>
      <td class="num">${md ? `<span class="mdcell ${fehlM ? 'low' : ''}" title="Mindestbestand: ${md} Stk${lowM ? (fehlM ? ' – es fehlen ' + fehlM + ' Stk' : ' – ' + offen + ' Stk bestellt') : ''}">${md}</span>` : '<span class="muted">–</span>'}</td>
      <td class="num">${bdCell(a.id, v.g, v.l, b)}</td><td class="num ${fehlM ? 'low' : ''}">${fehlM || (bestelltM ? `<span class="badge petrol" title="Schon bestellt – nicht doppelt nachbestellen">bestellt</span>` : '')}</td>
      <td class="actions">${btnIssue}${btnMove}</td></tr>`; }).join('');
    const chev = `<span class="gchev">${open ? ic('down', 'width="15" height="15"') : '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 6 15 12 9 18"/></svg>'}</span>`;
    const artHtml = `<b>${esc(a.name)}</b> <span class="muted small">${esc(a.code || '')}</span> ${a.aktiv === false ? '<span class="badge grey">inaktiv</span>' : ''}${m ? ` <span class="badge bad">${ic('alert', 'width="12"')} ${mine.length} Gr. unter Mindest</span>` : ''}<div class="small muted">${esc(a.kategorie || '')}${a.schnitt ? ' · ' + esc(a.schnitt) : ''} · <b>${total}</b> Stk total</div>`;
    const actsHtml = `${mine.some(x => x.fehlt > 0) ? `<button class="btn sm primary" data-act="nachbestellen-one" data-id="${a.id}" title="Fehlende Stück nachbestellen">${ic('cart')}<span class="sr-lbl"> Nachbestellen</span></button>` : ''}<button class="btn sm" data-act="art-edit" data-id="${a.id}" title="Artikel bearbeiten">${ic('edit')}</button>`;
    const gtr = sm
      ? `<tbody class="grp-block"><tr class="grp clickable ${open ? 'open' : ''}" data-act="lag-toggle" data-id="${a.id}" title="${open ? 'Grössen einklappen' : 'Grössen anzeigen'}"><td colspan="${spanAll}" class="mgrp"><div class="mg">${chev}<div class="ma">${artHtml}</div></div><div class="gsize">${chips}</div><div class="mrow">${mindCellHtml(a, ms)}<span class="sp"></span><span class="nw">${actsHtml}</span></div></td></tr>`
      : `<tbody class="grp-block"><tr class="grp clickable ${open ? 'open' : ''}" data-act="lag-toggle" data-id="${a.id}" title="${open ? 'Grössen einklappen' : 'Grössen anzeigen'}"><td class="artcell">${chev}${artHtml}</td>
     <td colspan="${spanG}"><div class="gsize">${chips}</div></td><td class="num">${mindCellHtml(a, ms)}</td><td></td><td></td>
     <td class="actions">${actsHtml}</td></tr>`;
    return `${gtr}
     ${open ? (vari || `<tr class="sub"><td></td><td colspan="${spanAll}" class="muted small">Keine Grössen hinterlegt.</td></tr>`) : ''}</tbody>`;
  }).join('');
  const msFehl = ms.filter(x => x.fehlt > 0);
  const nArt = new Set(ms.map(x => x.a.id)).size;
  const banner = ms.length ? `<div class="banner"><span class="bic">${ic('alert')}</span><div><b>${ms.length} ${ms.length === 1 ? 'Grösse ist' : 'Grössen sind'} unter dem Mindestbestand</b> (${nArt} ${nArt === 1 ? 'Artikel' : 'Artikel'}): ${ms.slice(0, 8).map(x => `${esc(x.a.name)} ${esc(groessenText(x.g, x.l))} (<b>${x.best}</b> von ${x.mindest}${x.offen ? ', ' + x.offen + ' bestellt' : ''})`).join(' · ')}${ms.length > 8 ? ' …' : ''}${msFehl.length ? '' : ' – alle fehlenden Stück sind bereits in offenen Bestellungen.'}</div><div class="spacer"></div>${msFehl.length ? `<button class="btn primary sm" data-act="nachbestellen">${ic('cart')} Fehlende nachbestellen</button>` : ''}</div>` : '';
  return `<div class="page">${banner}<div class="toolbar">
   <div class="search">${ic('search')}<input type="text" id="lagQ" placeholder="Artikel, Code oder Kategorie" value="${esc(UI.lagQ)}"></div>
   <select id="lagKat" data-act="lag-kat">${kats.map(k => `<option ${UI.lagKat === k ? 'selected' : ''}>${esc(k)}</option>`).join('')}</select>
   <button class="btn sm" data-act="lag-openall">${ic('down')} Alle aufklappen</button><button class="btn sm" data-act="lag-closeall">Alle zuklappen</button>
   <label class="check small"><input type="checkbox" id="lagWarn" data-act="lag-warn" ${UI.lagWarnOnly ? 'checked' : ''}> Nur Warnungen</label>
   <div class="spacer"></div>
   <button class="btn" data-act="lag-entry">${ic('down')} Wareneingang</button>
   <button class="btn" data-act="nav" data-v="artikel" title="Artikel anlegen, bearbeiten, löschen">${ic('tag')} Artikel</button></div>
  <div class="card"><div class="tbl-wrap"><table class="tbl lager-tbl"><thead><tr><th>Artikel</th><th>Grösse</th><th>Länge</th><th class="num">Bestand</th><th class="num">Mindest</th><th class="num">Bedarf</th><th class="num">Fehlmenge</th><th></th></tr></thead>${blocks || '<tbody><tr><td colspan="8" class="empty">Keine Artikel gefunden.</td></tr></tbody>'}</table></div></div>
  <div class="small muted mt1">${grp.length} Artikel · ${S.lager.reduce((a, l) => a + l.bestand, 0)} Stk im Lager · Artikel anklicken für die Grössen · ${warnCount} Artikel mit Warnung · „Bedarf“ = Anzahl aktive Mitarbeiter beider Bereiche mit dieser Grösse (Aufteilung TP = Tierpflege & Handwerk, VW = Verwaltung & Shop) · „Fehlmenge“ = Stück, die zum Mindestbestand fehlen (nur bei Artikeln mit Mindestbestand) · „reserviert“ = Stk, die für Offene Bestellungen MA reserviert sind (bleiben im Bestand)</div></div>`;
}
/* Mindestbestände pro Grösse */
function openMindest(aid) {
  const a = ARTIKEL(aid); if (!a) return;
  const gs = artikelGroessen(a); if (!gs.length) gs.push('Einheitsgrösse');
  const vorhanden = mindestEintraege(a);
  const rows = [];
  gs.forEach(g => { const hat = vorhanden.filter(e => e.g === g); (hat.length ? hat.map(e => e.l) : [hasLaenge(a) ? 'Standard' : '']).forEach(l => rows.push({ g, l })); });
  vorhanden.forEach(e => { if (hasLaenge(a) && !rows.some(r => r.g === e.g && r.l === e.l)) rows.push({ g: e.g, l: e.l }); });
  const html = rows.map((r, i) => { const n = mindestGet(a, r.g, r.l); const best = lagerBestand(a.id, r.g, r.l); const offen = lagerOffenBestellt(a.id, r.g, r.l); const low = n > 0 && best < n;
    return `<tr data-i="${i}" data-g="${esc(r.g)}"><td><span class="chip ${best ? '' : 'empty'}">${esc(r.g)}</span></td><td>${hasLaenge(a) ? `<select class="md-l" data-act="md-l">${LAENGEN.map(l => `<option ${l === r.l ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>` : '<span class="muted">–</span>'}</td><td class="num">${best}</td><td class="num"><input type="number" class="md-n" min="0" value="${n || ''}" placeholder="0" style="width:80px;text-align:right"></td><td class="num ${offen ? 'low' : 'muted'}">${offen || '–'}</td><td>${low ? `<span class="badge bad">fehlen ${n - best}</span>` : (n ? '<span class="badge ok">ok</span>' : '')}</td></tr>`; }).join('');
  openModal({ title: 'Mindestbestände – ' + a.name, size: 'lg', body: `<div class="info mb1">Legen Sie pro Grösse fest, wie viele Stück immer an Lager sein müssen (z. B. 1). Sinkt der Bestand dieser Grösse darunter, erscheint im Tool eine Meldung und die fehlenden Stück lassen sich mit einem Klick nachbestellen. Leeres Feld = kein Mindestbestand.</div><div style="max-height:460px;overflow:auto"><table class="tbl"><thead><tr><th>Grösse</th><th>Länge</th><th class="num">Bestand</th><th class="num">Mindestbestand (Stk)</th><th class="num">Offen bestellt</th><th></th></tr></thead><tbody>${html}</tbody></table></div>`, footer: `${vorhanden.length ? `<button class="btn ghost" data-act="mind-clear" data-id="${aid}">Alle entfernen</button><div class="spacer"></div>` : '<div class="spacer"></div>'}<button class="btn" data-act="modal-close">Abbrechen</button><button class="btn primary" data-act="mind-save" data-id="${aid}">${ic('save')} Speichern</button>` });
  modalEl._aid = aid;
}
function saveMindest(aid, clear) {
  const a = ARTIKEL(aid); if (!a) return;
  const neu = {};
  if (!clear) $$('.md-n', modalEl).forEach(inp => { const tr = inp.closest('tr'); const sel = $('.md-l', tr); const n = parseInt(inp.value || '0', 10); if (n > 0) neu[mindestKey(tr.dataset.g, sel ? sel.value : '')] = n; });
  a.mindest = neu; delete a.mindestG; delete a.mindestL;
  const hat = Object.keys(neu).length > 0;
  commit(hat ? 'Mindestbestände gesetzt' : 'Mindestbestände entfernt', a.name + (hat ? ': ' + mindestText(a) : ''));
  closeModal(); toast(hat ? 'Mindestbestände gespeichert' : 'Mindestbestände entfernt'); render();
}
function openNachbestellen(onlyAid) {
  let ms = mindestStatus();
  if (onlyAid) ms = ms.filter(x => x.a.id === onlyAid);
  if (!ms.length) { toast('Kein Mindestbestand unterschritten.'); return; }
  const fehl = ms.filter(x => x.fehlt > 0);
  if (!fehl.length) { toast('Die fehlenden Stück sind bereits in offenen Lagerbestellungen erfasst.', 'warn'); return; }
  const rows = fehl.map((x, i) => `<tr data-i="${i}"><td class="bold">${esc(x.a.name)}<div class="small muted">${esc(x.a.code || '')}</div></td><td><span class="chip">${esc(groessenText(x.g, x.l))}</span></td><td class="num">${x.best}</td><td class="num">${x.mindest}</td><td class="num"><input type="number" class="nb-n" data-i="${i}" min="1" value="${x.fehlt}" style="width:70px;text-align:right"></td></tr>`).join('');
  openModal({ title: 'Fehlende Artikel nachbestellen', size: 'lg', body: `<div class="info mb1">Die fehlenden Stück werden als Lagerbestellung erfasst. Sie erscheint unter „Bestellungen“ und kann als PDF gedruckt oder als Mail-Entwurf an den Lieferanten gesendet werden. Nach „Als bestellt markieren“ und „Lieferung erfassen“ kommt die Ware ins Lager.</div><table class="tbl"><thead><tr><th>Artikel</th><th>Grösse</th><th class="num">Bestand</th><th class="num">Mindest</th><th class="num">Nachbestellen</th></tr></thead><tbody>${rows}</tbody></table>`, footer: `<button class="btn" data-act="modal-close">Abbrechen</button><button class="btn primary" data-act="nach-save">${ic('cart')} Bestellung erstellen</button>` });
  modalEl._fehl = fehl;
}
function saveNachbestellen() {
  const fehl = modalEl._fehl; const rows = [];
  $$('tr[data-i]', modalEl).forEach(tr => { const i = +tr.dataset.i; const x = fehl[i]; const n = Math.max(0, parseInt($(`.nb-n[data-i="${i}"]`, modalEl).value || '0', 10)); if (n > 0) rows.push({ aid: x.a.id, g: x.g, l: x.l, menge: n, vermerk: 'Mindestbestand' }); });
  if (!rows.length) { toast('Keine Mengen erfasst.', 'err'); return; }
  const nr = createLagerBestellung(rows, 'Auffüllung Mindestbestand – ' + bereichName(UI.bereich), UI.bereich);
  closeModal(); render(); showBestResult(nr);
}

function artFormHtml(a) {
  a = a || { typ: 'textil', aktiv: true, groessen: TEXTIL.join(',') };
  const typOpts = [['textil', 'Textilgrössen (XS–4XL)'], ['hose', 'Hose mit Grösse + Länge'], ['shorts', 'Shorts (44–62)'], ['hoseS', 'Hose ohne Länge (44–62)'], ['latzhose', 'Latzhose (46–58)'], ['hut', 'Hut (cm)'], ['einheit', 'Einheitsgrösse']];
  return `<div class="form-grid">
   <div class="field full"><label>Artikelname *</label><input type="text" id="aName" value="${esc(a.name || '')}"></div>
   <div class="field"><label>Artikelcode</label><input type="text" id="aCode" value="${esc(a.code || '')}"></div>
   <div class="field"><label>Kategorie</label><input type="text" id="aKat" list="katList" value="${esc(a.kategorie || '')}"><datalist id="katList">${[...new Set(S.artikel.map(x => x.kategorie))].map(k => `<option>${esc(k)}</option>`).join('')}</datalist></div>
   <div class="field"><label>Schnitt</label><select id="aSchnitt">${['Unisex', 'Herren', 'Damen', 'Herren/Unisex'].map(s => `<option ${a.schnitt === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
   <div class="field"><label>Grössentyp</label><select id="aTyp">${typOpts.map(([v, l]) => `<option value="${v}" ${a.typ === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
   <div class="field full"><label>Gültige Grössen (kommagetrennt)</label><input type="text" id="aGroessen" value="${esc(a.groessen || '')}"><span class="hint">${ic('alert', 'width="12"')} Ändert das Eingabe-Angebot in Formularen. Bestehende Einträge bleiben erhalten.</span></div>
   <div class="field full"><label class="check"><input type="checkbox" id="aAktiv" ${a.aktiv !== false ? 'checked' : ''}> Artikel aktiv (im Bestellformular auswählbar)</label></div></div>`;
}
function openArtForm(id) { const a = id ? ARTIKEL(id) : null; openModal({ title: a ? 'Artikel bearbeiten' : 'Neuer Artikel', body: artFormHtml(a), footer: `${a ? `<button class="btn danger" data-act="art-del" data-id="${id}">${ic('x')} Artikel löschen</button><div class="spacer"></div>` : ''}<button class="btn" data-act="modal-close">Abbrechen</button><button class="btn primary" data-act="art-save" data-id="${id || ''}">${ic('save')} Speichern</button>` }); }
function saveArtForm(id) {
  const name = $('#aName').value.trim(); if (!name) { toast('Artikelname fehlt.', 'err'); return; }
  let a = id ? ARTIKEL(id) : null;
  if (!a) { let n = 1; while (ARTIKEL('A-' + pad(n))) n++; a = { id: 'A-' + pad(n) }; S.artikel.push(a); }
  Object.assign(a, { name, code: $('#aCode').value.trim(), kategorie: $('#aKat').value.trim(), schnitt: $('#aSchnitt').value, typ: $('#aTyp').value, groessen: $('#aGroessen').value.split(',').map(s => normSize(s.trim())).filter(Boolean).join(','), aktiv: $('#aAktiv').checked });
  S.meta.geloescht = (S.meta.geloescht || []).filter(x => x !== a.id);
  normalisiereLaengen(S); commit(id ? 'Artikel geändert' : 'Artikel angelegt', name); closeModal(); toast('Artikel gespeichert'); render();
}
function moveFormHtml(preset, mode) {
  const arts = S.artikel.filter(a => a.aktiv !== false);
  const aid = preset ? preset.aid : (arts[0] || {}).id;
  const sel = aid ? ARTIKEL(aid) : null;
  return `<div class="form-grid">
   <div class="field full"><label>Artikel</label><select id="mvArt">${arts.map(a => `<option value="${a.id}" ${a.id === aid ? 'selected' : ''}>${esc(a.name)} ${a.code ? '(' + esc(a.code) + ')' : ''}</option>`).join('')}</select></div>
   <div class="field"><label>Grösse</label><select id="mvG">${sel ? artikelGroessen(sel).map(g => `<option ${preset && preset.g === g ? 'selected' : ''}>${esc(g)}</option>`).join('') : ''}</select></div>
   <div class="field"><label>Länge</label><select id="mvL" ${sel && hasLaenge(sel) ? '' : 'disabled'}>${LAENGEN.map(l => `<option ${(preset ? preset.l : '') === l ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
   <div class="field"><label>${mode === 'korr' ? 'Neuer Bestand' : 'Menge'}</label><input type="number" id="mvMenge" min="0" value="1"></div>
   <div class="field"><label>Art des Eintrags</label><select id="mvTyp"><option value="in">Wareneingang (+)</option><option value="out">Manuelle Ausgabe (−, ohne Mitarbeiter)</option><option value="korr" ${mode === 'korr' ? 'selected' : ''}>Bestandskorrektur (setzen auf)</option></select></div>
   <div class="field full"><label>Grund / Bemerkung</label><input type="text" id="mvGrund" placeholder="z. B. Lieferung Nr. 1234, Inventur"></div>
   <div class="full small muted" id="mvInfo"></div></div>`;
}
function openMove(preset, mode) {
  openModal({ title: mode === 'korr' ? 'Bestandskorrektur' : 'Lagerbuchung erfassen', body: moveFormHtml(preset, mode), footer: `<button class="btn" data-act="modal-close">Abbrechen</button><button class="btn primary" data-act="mv-save" data-id="${preset ? esc(preset.aid + '|' + preset.g + '|' + (preset.l || '')) : ''}">Buchen</button>` });
  const upd = () => { const a = ARTIKEL($('#mvArt').value); $('#mvL').disabled = !hasLaenge(a); $('#mvInfo').textContent = a ? 'Aktueller Bestand: ' + lagerBestand(a.id, $('#mvG').value, $('#mvL').value) + ' Stk' : ''; };
  $('#mvArt').addEventListener('change', () => { const a = ARTIKEL($('#mvArt').value); $('#mvG').innerHTML = artikelGroessen(a).map(g => `<option>${esc(g)}</option>`).join(''); upd(); });
  ['#mvG', '#mvL'].forEach(s => $(s).addEventListener('change', upd)); upd();
}
function saveMove() {
  const a = ARTIKEL($('#mvArt').value); const g = $('#mvG').value, l = hasLaenge(a) ? $('#mvL').value : ''; const m = Math.max(0, parseInt($('#mvMenge').value || '0', 10)); const typ = $('#mvTyp').value; const grund = $('#mvGrund').value.trim();
  if (!a || !g) { toast('Artikel und Grösse wählen.', 'err'); return; }
  const item = lagerSet(a.id, g, l, 0, undefined);
  if (typ === 'in') item.bestand += m; else if (typ === 'out') item.bestand = Math.max(0, item.bestand - m); else item.bestand = m;
  if (typ === 'in') { UI.expanded.add(a.id); }
  commit('Lagerbuchung', `${a.name} ${groessenText(g, l)}: ${typ === 'in' ? '+' + m : typ === 'out' ? '−' + m : 'Korrektur auf ' + m}${grund ? ' (' + grund + ')' : ''}`);
  closeModal(); toast('Lagerbuchung gespeichert'); render();
}
function openIssue(k) {
  const [aid, g, l] = k.split('|'); const a = ARTIKEL(aid); const best = lagerBestand(aid, g, l);
  const akt = S.mitarbeiter.filter(m => m.status === 'aktiv').sort((x, y) => maName(x).localeCompare(maName(y), 'de'));
  const pre = akt.find(m => m.groessen[aid] && m.groessen[aid].g === g && (m.groessen[aid].l || '') === (l || ''));
  openModal({ title: 'Ausgabe an Mitarbeiter', body: `<div class="info mb1">${esc(a.name)} · <b>${esc(groessenText(g, l))}</b> · Bestand ${best} Stk</div>
   <div class="form-grid"><div class="field full"><label>Mitarbeiter</label><select id="isMa">${akt.map(m => `<option value="${m.id}" ${pre && pre.id === m.id ? 'selected' : ''}>${esc(maName(m))}</option>`).join('')}</select></div>
   <div class="field"><label>Menge</label><input type="number" id="isMenge" min="1" max="${best}" value="1"></div><div class="field"><label>Bemerkung</label><input type="text" id="isBem" placeholder="optional"></div></div>`,
    footer: `<button class="btn" data-act="modal-close">Abbrechen</button><button class="btn primary" data-act="is-save" data-id="${esc(k)}">${ic('check')} Ausgabe buchen</button>` });
}
function saveIssue(k) {
  const [aid, g, l] = k.split('|'); const m = MA($('#isMa').value); const n = parseInt($('#isMenge').value || '0', 10); const best = lagerBestand(aid, g, l);
  if (!m || n < 1) { toast('Mitarbeiter und Menge angeben.', 'err'); return; }
  if (n > best) { toast('Nicht genug Bestand (' + best + ' Stk).', 'err'); return; }
  lagerSet(aid, g, l, best - n); S.ausgaben.push({ datum: today(), mid: m.id, name: maName(m), aid, g, l: l || '', menge: n, quelle: 'lager', nr: '', bemerkung: $('#isBem').value.trim() });
  commit('Ausgabe an Mitarbeiter', `${maName(m)}: ${(ARTIKEL(aid) || {}).name} ${groessenText(g, l)} × ${n}`); closeModal(); toast('Ausgabe gebucht'); render();
}

/* ---------- Artikelverwaltung ---------- */
function viewArtikel() {
  const q = UI.artQ.toLowerCase();
  let list = S.artikel.slice().sort((a, b) => a.id.localeCompare(b.id));
  if (UI.artAktiv === 'aktiv') list = list.filter(a => a.aktiv !== false); else if (UI.artAktiv === 'archiviert') list = list.filter(a => a.aktiv === false);
  if (q) list = list.filter(a => (a.name + ' ' + (a.code || '') + ' ' + (a.kategorie || '')).toLowerCase().includes(q));
  const rows = list.map(a => { const e = mindestEintraege(a); const total = artikelBestand(a.id); const off = a.aktiv === false;
    return `<tr class="${off ? 'archived' : ''}"><td class="bold small nw">${a.id}</td><td><b>${esc(a.name)}</b><div class="small muted">${esc(a.code || '')}</div></td><td>${esc(a.kategorie || '')}</td><td>${esc(a.schnitt || '')}</td><td class="small">${esc(typLabel(a.typ))}<div class="small muted">${artikelGroessen(a).length} Grössen</div></td><td class="num">${total}</td><td class="small">${e.length ? e.map(x => `<span class="mchip">${esc(groessenText(x.g, x.l))} <b>${x.n}</b></span>`).join(' ') : '<span class="muted">–</span>'}</td><td>${off ? '<span class="badge grey">archiviert</span>' : '<span class="badge ok">aktiv</span>'}</td><td class="actions">${off ? `<button class="btn sm" data-act="art-react" data-id="${a.id}" title="Wieder aktivieren">${ic('check')} Reaktivieren</button>` : `<button class="btn sm" data-act="art-edit" data-id="${a.id}">${ic('edit')} Bearbeiten</button><button class="btn sm danger" data-act="art-del" data-id="${a.id}">${ic('x')} Löschen</button>`}</td></tr>`; }).join('');
  return `<div class="page"><div class="toolbar">
   <div class="search">${ic('search')}<input type="text" id="artQ" placeholder="Artikel, Code oder Kategorie" value="${esc(UI.artQ)}"></div>
   <div class="seg" data-act="art-aktiv">${[['aktiv', 'Aktiv'], ['archiviert', 'Archiviert'], ['alle', 'Alle']].map(([v, l]) => `<button data-v="${v}" class="${UI.artAktiv === v ? 'on' : ''}">${l}</button>`).join('')}</div>
   <div class="spacer"></div><button class="btn primary" data-act="art-new">${ic('plus')} Neuer Artikel</button></div>
  <div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>ID</th><th>Artikel</th><th>Kategorie</th><th>Schnitt</th><th>Grössentyp</th><th class="num">Lager</th><th>Mindestbestände (Grösse: Stk)</th><th>Status</th><th></th></tr></thead><tbody>${rows || '<tr><td colspan="9" class="empty">Keine Artikel gefunden.</td></tr>'}</tbody></table></div></div>
  <div class="small muted mt1">${S.artikel.filter(a => a.aktiv !== false).length} aktive Artikel · ${S.artikel.filter(a => a.aktiv === false).length} archiviert · Artikel, die in Bestellungen oder Ausgaben vorkommen, werden beim Löschen archiviert (der Verlauf bleibt erhalten).</div></div>`;
}
async function deleteArtikel(aid) {
  const a = ARTIKEL(aid); if (!a) return;
  const usedMa = S.mitarbeiter.filter(m => m.groessen && m.groessen[aid]);
  const inBest = S.positionen.filter(p => p.aid === aid).length, inAus = S.ausgaben.filter(x => x.aid === aid).length;
  const best = artikelBestand(aid);
  const verweise = []; if (inBest) verweise.push(inBest + ' Bestellpositionen'); if (inAus) verweise.push(inAus + ' Ausgaben');
  const extra = `${best ? `<p>Der Lagerbestand (<b>${best} Stk</b>) wird auf 0 gesetzt.</p>` : ''}${usedMa.length ? `<p>Die Grösse wird bei <b>${usedMa.length} Mitarbeitern</b> entfernt (Eintrag in der Grössenhistorie).</p>` : ''}`;
  let ok;
  if (verweise.length) ok = await confirmDialog('Artikel archivieren', `<p>„${a.name}“ kommt in ${verweise.join(' und ')} vor und kann deshalb nicht gelöscht werden, nur archiviert.</p><p>Archiviert: Der Artikel verschwindet aus dem Bestellformular und den Artikellisten. Der Bestell- und Ausgabeverlauf bleibt vollständig erhalten.</p>${extra}`, 'Archivieren');
  else ok = await confirmDialog('Artikel löschen', `<p>„${a.name}“ wird endgültig gelöscht.</p>${extra}<p class="small muted">Diese Aktion kann nicht rückgängig gemacht werden.</p>`, 'Löschen', true);
  if (!ok) return;
  if (verweise.length) { a.aktiv = false; S.lager = S.lager.filter(l => l.aid !== aid); commit('Artikel archiviert', a.name); }
  else { S.meta.geloescht = (S.meta.geloescht || []).concat([aid]); S.artikel = S.artikel.filter(x => x.id !== aid); S.lager = S.lager.filter(l => l.aid !== aid); commit('Artikel gelöscht', a.name); }
  usedMa.forEach(m => { addHistorie(m, aid, groessenText(m.groessen[aid].g, m.groessen[aid].l), 'gelöscht'); delete m.groessen[aid]; });
  if (UI.addArt === aid) UI.addArt = '';
  closeModal(); render(); toast(verweise.length ? 'Artikel archiviert' : 'Artikel gelöscht');
}

/* ---------- Bestellen ---------- */
function cartCalc() {
  const avail = {};
  return UI.cart.map(c => { const k = lagerKey(c.aid, c.g, c.l); const best = lagerBestand(c.aid, c.g, c.l); if (c.lager) return { ...c, bestand: best, frei: 0, ausLager: 0, zuBestellen: c.menge }; const used = avail[k] || 0; const frei = Math.max(0, best - used - reserviertMenge(c.aid, c.g, c.l)); const aus = Math.min(c.menge, frei); avail[k] = used + aus; return { ...c, bestand: best, frei, ausLager: aus, zuBestellen: c.menge - aus }; });
}
function profilGroesse(m, a) { /* Grösse aus dem Mitarbeiterprofil, falls im Artikel vorhanden */
  const pv = m && a && m.groessen && m.groessen[a.id]; if (!pv || !pv.g) return '';
  const gs = artikelGroessen(a); const n = normSize(pv.g);
  return gs.find(x => normSize(x) === n) || gs.find(x => String(x).toLowerCase() === String(pv.g).trim().toLowerCase()) || '';
}
function bestellArtikel() { /* Auswahl im Bestellformular (Mitarbeiter oder Lager) */
  const akt = S.mitarbeiter.filter(m => m.status === 'aktiv' && bereichOk(m.bereich) === UI.bereich).sort((x, y) => maName(x).localeCompare(maName(y), 'de'));
  if (UI.wer !== 'ma' && UI.wer !== 'lager') UI.wer = 'ma';
  if (!UI.addMa && akt.length) UI.addMa = route.param && MA(route.param) ? route.param : akt[0].id;
  const m = MA(UI.addMa) || akt[0];
  const arts = S.artikel.filter(a => a.aktiv !== false).filter(a => UI.wer === 'lager' || !m || !UI.nurProfil || (m.groessen[a.id]));
  const a = ARTIKEL(UI.addArt) && arts.find(x => x.id === UI.addArt) ? ARTIKEL(UI.addArt) : arts[0];
  if (a && UI.addArt !== a.id) { UI.addArt = a.id; UI.addG = ''; }
  if (a && UI.wer === 'ma' && !profilGroesse(m, a)) UI.addG = '';
  else if (a && UI.wer === 'ma' && !UI.addG) UI.addG = profilGroesse(m, a);
  if (a && UI.addG && !artikelGroessen(a).includes(UI.addG)) UI.addG = '';
  UI.addL = '';
  return { akt, m, arts, a };
}
function viewBestellen() {
  const { akt, m, arts, a } = bestellArtikel();
  const werL = UI.wer === 'lager';
  const calc = cartCalc();
  const pos = calc.map((c, i) => { const ar = ARTIKEL(c.aid) || {}; return `<tr><td class="bold">${c.lager ? '<span class="badge petrol">Lager</span>' : esc(c.name)}</td><td>${esc(ar.name || c.aid)}<div class="small muted">${esc(ar.code || '')}</div></td><td><span class="chip">${esc(groessenText(c.g, c.l))}</span></td><td class="num">${c.menge}</td><td class="num">${c.bestand}</td><td class="num ${c.ausLager ? 'bold' : 'muted'}">${c.ausLager}</td><td class="num ${c.zuBestellen ? 'low' : 'muted'}">${c.zuBestellen}</td><td class="actions"><button class="btn sm icon ghost" data-act="cart-del" data-i="${i}" title="Entfernen">${ic('x')}</button></td></tr>`; }).join('');
  const agg = {}; calc.forEach(c => { const k = lagerKey(c.aid, c.g, c.l); agg[k] = agg[k] || { aid: c.aid, g: c.g, l: c.l, menge: 0, aus: 0, best: 0 }; agg[k].menge += c.menge; agg[k].aus += c.ausLager; agg[k].best += c.zuBestellen; });
  const aggRows = Object.values(agg).map(x => { const ar = ARTIKEL(x.aid) || {}; return `<tr><td>${esc(ar.name || x.aid)}</td><td><span class="chip">${esc(groessenText(x.g, x.l))}</span></td><td class="num">${x.menge}</td><td class="num">${x.aus}</td><td class="num ${x.best ? 'low' : ''}">${x.best}</td></tr>`; }).join('');
  const t = calc.reduce((s, c) => ({ m: s.m + c.menge, a: s.a + c.ausLager, b: s.b + c.zuBestellen }), { m: 0, a: 0, b: 0 });
  return `<div class="page"><div class="order-layout">
   <div class="card"><div class="card-h"><h2>${ic('plus', 'width="16"')} Position hinzufügen</h2></div><div class="card-b add-form">
    <div class="field"><label>Bestellen für</label><div class="seg" data-act="best-wer"><button data-v="ma" class="${werL ? '' : 'on'}">Mitarbeiter</button><button data-v="lager" class="${werL ? 'on' : ''}">Lager</button></div></div>
        ${!werL && !akt.length ? `<div class="info" style="margin:0"><b>Noch keine aktiven Mitarbeiter in ${esc(bereichName(UI.bereich))}.</b> Neue Mitarbeiter legen Sie unter „Mitarbeiter“ an. Für das Lager können Sie bereits bestellen.</div>` : ''}
${werL ? `<p class="small muted" style="margin:0">Bestellung zur Auffüllung des Lagerbestands. Die Ware wird nach der Lieferung ins Lager gebucht und kann danach an Mitarbeiter ausgegeben werden.</p>`
      : `<div class="field"><label>Mitarbeiter</label><select id="addMa" data-act="add-ma">${akt.map(x => `<option value="${x.id}" ${m && x.id === m.id ? 'selected' : ''}>${esc(maName(x))}${x.funktion !== 'Tierpflege' ? ' (' + esc(x.funktion) + ')' : ''}</option>`).join('') || '<option>Keine aktiven Mitarbeiter</option>'}</select></div>
    <label class="check small"><input type="checkbox" id="nurProfil" data-act="add-nurprofil" ${UI.nurProfil ? 'checked' : ''}> Nur Artikel mit hinterlegter Grösse anzeigen</label>`}
    <div class="field"><label>Artikel</label><select id="addArt" data-act="add-art">${arts.map(x => `<option value="${x.id}" ${a && x.id === a.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('') || '<option>Keine Artikel</option>'}</select></div>
    <div class="form-grid" style="gap:10px"><div class="field"><label>Grösse</label><select id="addG" data-act="add-g"><option value="">Grösse wählen</option>${a ? artikelGroessen(a).map(g => `<option value="${esc(g)}" ${UI.addG === g ? 'selected' : ''}>${esc(g)}</option>`).join('') : ''}</select></div>
    <div class="field"><label>Menge</label><input type="number" id="addMenge" data-act="add-menge" min="1" value="${UI.addMenge || 1}"></div></div>
    <div class="field"><label>Vermerk</label><input type="text" id="addVermerk" value="${esc(UI.addVermerk)}" placeholder="optional"></div>
    <div class="calc" id="addCalc"><div><div class="l">Lager verfügbar</div><div class="v" id="cLager">–</div></div><div><div class="l">Aus Lager</div><div class="v ok" id="cAus">–</div></div><div><div class="l">Zu bestellen</div><div class="v warn" id="cBest">–</div></div></div>
    <div class="small muted" id="addProfil"></div>
    <button class="btn primary" data-act="cart-add" ${a && (werL || m) ? '' : 'disabled'}>${ic('plus')} Position hinzufügen</button>
   </div></div>
   <div>
    <div class="card"><div class="card-h"><h2>Warenkorb</h2><div class="spacer"></div>${UI.cart.length ? `<button class="btn sm ghost" data-act="cart-clear">Warenkorb leeren</button>` : ''}</div>
     <div class="tbl-wrap">${UI.cart.length ? `<table class="tbl"><thead><tr><th>Mitarbeiter</th><th>Artikel</th><th>Grösse</th><th class="num">Menge</th><th class="num">Lager</th><th class="num">Aus Lager</th><th class="num">Zu bestellen</th><th></th></tr></thead><tbody>${pos}</tbody></table>` : `<div class="empty">Noch keine Positionen. Wählen Sie links Mitarbeiter oder Lager und einen Artikel.</div>`}</div>
     <div class="card-b"><div class="summary"><div><div class="l">Stück total</div><div class="v">${t.m}</div></div><div><div class="l">Aus Lager</div><div class="v">${t.a}</div></div><div><div class="l">Zu bestellen</div><div class="v">${t.b}</div></div><div><div class="l">Positionen</div><div class="v">${UI.cart.length}</div></div></div>
      <div class="field"><label>Notiz zur Bestellung</label><input type="text" id="cartNotiz" value="${esc(UI.cartNotiz)}" placeholder="optional"></div>
      <div class="row mt1"><div class="small muted" style="flex:1">Beim Abschliessen werden Artikel mit Lagerbestand sofort als Ausgabe an die Mitarbeiter gebucht; für das Lager bestellte Artikel kommen nach der Lieferung ins Lager.</div><button class="btn primary" data-act="cart-finish" ${UI.cart.length ? '' : 'disabled'}>${ic('check')} Bestellung abschliessen</button></div></div></div>
    ${Object.keys(agg).length ? `<div class="card mt2"><div class="card-h"><h2>Zusammenfassung nach Artikel</h2><div class="spacer"></div><span class="small muted">Für die Bestellung an den Lieferanten</span></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Artikel</th><th>Grösse</th><th class="num">Menge</th><th class="num">Aus Lager</th><th class="num">Zu bestellen</th></tr></thead><tbody>${aggRows}</tbody></table></div></div>` : ''}
   </div></div></div>`;
}
function calcAdd() {
  if (route.view !== 'bestellen') return;
  const werL = UI.wer === 'lager';
  const m = MA(UI.addMa); const a = ARTIKEL(UI.addArt);
  const g = $('#addG'), mg = $('#addMenge');
  if (g) UI.addG = g.value; if (mg) UI.addMenge = parseInt(mg.value || '1', 10);
  if (!a) return;
  const n = Math.max(1, UI.addMenge || 1);
  if (!UI.addG) { $('#cLager').textContent = '–'; $('#cAus').textContent = '–'; $('#cBest').textContent = '–'; }
  else if (werL) { $('#cLager').textContent = lagerBestand(a.id, UI.addG, ''); $('#cAus').textContent = 0; $('#cBest').textContent = n; }
  else {
    const used = cartCalc().filter(c => !c.lager && lagerKey(c.aid, c.g, c.l) === lagerKey(a.id, UI.addG, '')).reduce((s, c) => s + c.ausLager, 0);
    const best = lagerBestand(a.id, UI.addG, '');
    const frei = Math.max(0, best - used - reserviertMenge(a.id, UI.addG, ''));
    $('#cLager').textContent = best; $('#cAus').textContent = Math.min(n, frei); $('#cBest').textContent = n - Math.min(n, frei);
    const rv = reserviertMenge(a.id, UI.addG, ''); if (rv) $('#cLager').title = rv + ' Stk für Offene Bestellungen MA reserviert'; $('#cLager').textContent = best + (rv ? ' (' + rv + ' reserviert)' : '');
  }
  if (werL) { $('#addProfil').innerHTML = UI.addG ? 'Die bestellten Stück kommen nach der Lieferung in den Lagerbestand.' : ''; return; }
  const pv = m && m.groessen && m.groessen[a.id]; const pg = profilGroesse(m, a);
  $('#addProfil').innerHTML = !m ? '' : (pv && pv.g ? `Hinterlegte Grösse von ${esc(maName(m))}: <b>${esc(pv.g)}</b>${pg ? '' : ' (nicht im Sortiment)'}${pv.v ? ' · ' + esc(pv.v) : ''}${UI.addG && normSize(pv.g) !== normSize(UI.addG) ? ' <span class="badge warn">abweichend</span>' : ''}` : `<span class="badge warn">Keine Grösse hinterlegt – bitte eine Grösse wählen</span>`);
}
function cartAdd() {
  const a = ARTIKEL(UI.addArt); if (!a) return;
  if (!UI.addG) { toast('Bitte zuerst eine Grösse wählen', 'warn'); return; }
  const n = Math.max(1, parseInt(UI.addMenge || '1', 10));
  if (UI.wer === 'lager') UI.cart.push({ mid: LAGER_MID, name: 'Lagerbestand', aid: a.id, g: UI.addG, l: '', menge: n, lager: true, bereich: UI.bereich, vermark: undefined, vermerk: UI.addVermerk || '' });
  else { const m = MA(UI.addMa); if (!m) return; UI.cart.push({ mid: m.id, name: maName(m), aid: a.id, g: UI.addG, l: '', menge: n, bereich: bereichOk(m.bereich), vermerk: UI.addVermerk || '' }); }
  UI.addVermerk = ''; UI.addMenge = 1; render(); toast('Position hinzugefügt');
}
async function cartFinish() {
  const calc = cartCalc(); if (!calc.length) return;
  const t = calc.reduce((s, c) => ({ a: s.a + c.ausLager, b: s.b + (c.lager ? 0 : c.zuBestellen), l: s.l + (c.lager ? c.zuBestellen : 0) }), { a: 0, b: 0, l: 0 });
  const li = []; if (t.a) li.push(`<li><b>${t.a} Stk</b> werden sofort aus dem Lager ausgegeben und im Bestellverlauf der Mitarbeiter eingetragen.</li>`);
  if (t.b) li.push(`<li><b>${t.b} Stk</b> für Mitarbeiter werden beim Lieferanten bestellt (offene Bestellung).</li>`);
  if (t.l) li.push(`<li><b>${t.l} Stk</b> für das Lager werden beim Lieferanten bestellt und kommen nach der Lieferung in den Lagerbestand.</li>`);
  const ok = await confirmDialog('Bestellung abschliessen', `<p><b>${calc.length} Positionen</b>, total <b>${t.a + t.b + t.l} Stk</b>:</p><ul>${li.join('')}</ul><p class="small muted">Danach können Sie die Bestellung als PDF drucken und als E-Mail-Entwurf (.eml) mit PDF-Anhang öffnen.</p>`, 'Abschliessen');
  if (!ok) return;
  const nr = nextBestellNr(); const datum = today();
  calc.forEach(c => {
    if (c.ausLager > 0) { const it = lagerItem(c.aid, c.g, c.l); it.bestand -= c.ausLager; S.ausgaben.push({ datum, mid: c.mid, name: c.name, aid: c.aid, g: c.g, l: c.l || '', menge: c.ausLager, quelle: 'lager', nr, bemerkung: c.vermerk || '' }); }
    const pos = { nr, datum, mid: c.mid, name: c.name, aid: c.aid, g: c.g, l: c.l || '', menge: c.menge, ausLager: c.ausLager, bestellt: c.zuBestellen, geliefert: 0, ausgabeAm: c.ausLager > 0 ? datum : '', vermerk: c.vermerk || '' };
    if (c.lager) pos.lager = true; pos.bereich = bereichOk(c.bereich || UI.bereich);
    S.positionen.push(pos);
  });
  const status = (t.b + t.l) === 0 ? 'erledigt' : 'offen';
  const bst = { nr, datum, bereich: UI.bereich, status, notiz: UI.cartNotiz || '', geliefertAm: '' }; if (t.l && !t.b) bst.lager = true;
  S.bestellungen.push(bst);
  commit('Bestellung erfasst', `${nr}: ${calc.length} Positionen, ${t.a} aus Lager, ${t.b + t.l} zu bestellen${t.l ? ' (' + t.l + ' Lager)' : ''}`);
  UI.cart = []; UI.cartNotiz = '';
  render(); showBestResult(nr);
}
function showBestResult(nr) {
  const b = S.bestellungen.find(x => x.nr === nr); const ps = S.positionen.filter(p => p.nr === nr);
  const toBest = ps.reduce((s, p) => s + p.bestellt, 0), aus = ps.reduce((s, p) => s + p.ausLager, 0);
  if (ps.length && ps.every(p => p.lager || p.mid === LAGER_MID)) {
    openModal({ title: 'Lagerbestellung ' + nr + ' erfasst', body: `<div class="info"><b>${toBest} Stk</b> für ${ps.length} ${ps.length === 1 ? 'Artikel' : 'Artikel'} zur Auffüllung des Lagerbestands</div>
   <p class="mt1">So gehen Sie weiter vor:</p><ol><li><b>Bestellung an Lieferanten (PDF)</b> – drucken oder als .eml-Mail mit Anhang öffnen.</li><li>Sobald der Lieferant bestätigt: in der Bestellung „Als bestellt markieren“.</li><li>Nach der Lieferung: „Lieferung erfassen“ – die Ware kommt ins Lager.</li></ol><p class="small muted">Solange die Bestellung offen ist, wird sie bei „Fehlende nachbestellen“ berücksichtigt (keine Doppelbestellung).</p>`,
      footer: `<button class="btn" data-act="pdf-best" data-id="${nr}" title="Bestellung an den Lieferanten (PDF)">${ic('box')} Bestellung PDF</button><button class="btn" data-act="eml-best" data-id="${nr}">${ic('mail')} Mail Lieferant</button><button class="btn primary" data-act="best-open" data-id="${nr}">Zur Bestellung</button>` });
    return;
  }
  openModal({ title: 'Bestellung ' + nr + ' erfasst', body: `<div class="info">${aus} Stk aus dem Lager ausgegeben · ${toBest} Stk ${toBest ? 'zu bestellen' : '– keine Nachbestellung nötig'}</div>
   <p class="mt1">So gehen Sie weiter vor:</p><ul><li><b>Bestellung an Lieferanten (PDF)</b> – drucken oder als .eml-Mail mit Anhang öffnen.</li><li><b>Ausgabeliste (PDF)</b> – eine Seite pro Mitarbeiter mit Unterschriftsfeld.</li></ul><p class="small muted">In Outlook öffnet sich die .eml-Datei als Mail-Entwurf mit PDF-Anhang. Empfänger und Textvorlage ändern Sie unter „Daten & Excel“.</p>`,
    footer: `${toBest ? `<button class="btn" data-act="pdf-best" data-id="${nr}" title="Bestellung an den Lieferanten (PDF)">${ic('box')} Bestellung PDF</button><button class="btn" data-act="eml-best" data-id="${nr}">${ic('mail')} Mail Lieferant</button>` : ''}${aus ? `<button class="btn" data-act="pdf-aus" data-id="${nr}" title="Ausgabeliste für die Mitarbeiter (PDF)">${ic('user-check')} Ausgabeliste PDF</button><button class="btn" data-act="eml-aus" data-id="${nr}">${ic('mail')} Mail Ausgabe</button>` : ''}<button class="btn primary" data-act="best-open" data-id="${nr}">Zur Bestellung</button>` });
}

/* ---------- Offene Bestellungen MA (Anforderungen der Mitarbeiter) ---------- */
function anfAktiveMA() { return S.mitarbeiter.filter(m => m.status === 'aktiv').sort((x, y) => maName(x).localeCompare(maName(y), 'de')); }
function anfGruppen() {
  const q = (UI.anfQ || '').toLowerCase();
  let list = S.anforderungen.filter(a => bereichOk(a.bereich) === UI.bereich);
  list = list.filter(a => UI.anfFilter === 'alle' ? true : UI.anfFilter === 'offen' ? anfOffen(a) : !anfOffen(a));
  if (q) list = list.filter(a => { const ps = anfPosVon(a); return (a.id + ' ' + (a.name || '') + ' ' + (a.notiz || '') + ' ' + ps.map(p => { const ar = ARTIKEL(p.aid) || {}; return (ar.name || '') + ' ' + (ar.code || '') + ' ' + p.g + ' ' + (p.l || ''); }).join(' ')).toLowerCase().includes(q); });
  return list.sort((a, b) => b.id.localeCompare(a.id));
}
function anfOffenStk() { const m = { zub: 0, best: 0, res: 0, gel: 0 }; S.anfPos.forEach(p => { if (!anfOffen(ANF(p.anf) || {}) || bereichOk((ANF(p.anf) || {}).bereich) !== UI.bereich) return; const st = anfPosStatus(p); const r = Math.max(0, (p.menge || 0) - (p.abgegeben || 0)); if (st === 'zu bestellen') m.zub += r; else if (st === 'bestellt' || st === 'teilweise geliefert') m.best += r; else if (st === 'abholbereit') { if (p.reserviert) m.res += r; else m.gel += r; } }); return m; }
function viewAnforderungen() {
  const grp = anfGruppen(); const st = anfOffenStk();
  const nOffen = S.anforderungen.filter(a => bereichOk(a.bereich) === UI.bereich && anfOffen(a)).length;
  const nErledigt = S.anforderungen.filter(a => bereichOk(a.bereich) === UI.bereich && !anfOffen(a)).length;
  const nZub = S.anfPos.filter(p => anfPosStatus(p) === 'zu bestellen' && anfOffen(ANF(p.anf) || {}) && bereichOk((ANF(p.anf) || {}).bereich) === UI.bereich).length;
  const blocks = grp.map(a => {
    const ps = anfPosVon(a).sort((x, y) => x.id.localeCompare(y.id, 'de', { numeric: true }));
    const aktive = ps.filter(p => !p.storniert);
    const gesamt = aktive.reduce((s, p) => s + (p.menge || 0), 0), gab = aktive.reduce((s, p) => s + (p.abgegeben || 0), 0);
    const sts = aktive.map(p => anfPosStatus(p)); const alleSt = sts.length ? (sts.every(x => x === 'abgegeben') ? 'abgegeben' : (sts.includes('zu bestellen') ? 'zu bestellen' : (sts.includes('bestellt') || sts.includes('teilweise geliefert')) ? 'bestellt' : 'abholbereit')) : 'storniert';
    const rows = ps.map(p => { const ar = ARTIKEL(p.aid) || {}; const s2 = anfPosStatus(p); const rest = Math.max(0, (p.menge || 0) - (p.abgegeben || 0));
      const canDel = !p.storniert && !(p.abgegeben > 0) && (!p.bestelltNr || bestStatus(p.bestelltNr) === 'storniert');
      const acts = p.storniert ? '' : `${s2 === 'zu bestellen' ? `<button class="btn sm primary" data-act="anf-pos-best" data-id="${esc(p.id)}" title="Diese Position beim Lieferanten bestellen">${ic('cart')} Bestellen</button>` : ''}${s2 === 'abholbereit' ? `<button class="btn sm primary" data-act="anf-give" data-id="${esc(p.id)}" title="Stück aus Lager abgeben">${ic('check')} Abgeben</button>` : ''}${p.abgegeben > 0 && rest > 0 && s2 !== 'abholbereit' ? `<button class="btn sm" data-act="anf-give" data-id="${esc(p.id)}" title="Bereits verfügbare Stück abgeben">Abgeben (${rest} offen)</button>` : ''}${canDel ? `<button class="btn sm icon ghost" data-act="anf-pos-del" data-id="${esc(p.id)}" title="Position entfernen">${ic('x')}</button>` : ''}`;
      const bestL = p.bestelltNr && bestStatus(p.bestelltNr) !== 'storniert' ? `<a class="small" data-act="best-open" data-id="${esc(p.bestelltNr)}" style="cursor:pointer" title="Bestellung öffnen">${esc(p.bestelltNr)}</a>` : (p.bestelltNr ? '<span class="small muted">Bestellung storniert</span>' : '');
      return `<tr class="${p.storniert ? 'archived' : ''}"><td><b>${esc(ar.name || p.aid)}</b><div class="small muted">${esc(ar.code || '')}${p.vermerk ? ' · ' + esc(p.vermerk) : ''}</div></td><td><span class="chip">${esc(groessenText(p.g, p.l))}</span></td><td class="num">${p.menge}${p.abgegeben ? `<div class="small muted">${p.abgegeben} abgegeben</div>` : ''}</td><td><span class="badge ${ANF_STATUS[s2] || 'grey'}">${esc(anfStatusText(p))}</span></td><td class="small">${bestL}</td><td class="actions">${acts}</td></tr>`; }).join('');
    const canStorno = aktive.every(p => !(p.abgegeben > 0) && (!p.bestelltNr || bestStatus(p.bestelltNr) === 'storniert'));
    const kopfActs = `${anfOffen(a) ? `<button class="btn sm" data-act="anf-add-pos" data-id="${a.id}">${ic('plus')} Position</button>${canStorno && aktive.length ? `<button class="btn sm ghost" data-act="anf-storno" data-id="${a.id}" title="Ganze Anforderung entfernen">Anforderung entfernen</button>` : ''}` : ''}`;
    return `<div class="card mt2" data-anf="${a.id}"><div class="card-h" style="flex-wrap:wrap;gap:8px"><h2 style="font-size:15px">${ic('clip', 'width="16"')} ${a.id} · ${esc(a.name || '')}</h2><span class="badge ${ANF_STATUS[alleSt] || 'grey'}">${alleSt}</span><span class="small muted">${fmtDate(a.datum)} · ${aktive.length ? gab + ' von ' + gesamt + ' Stk abgegeben' : 'storniert'}${a.erledigtAm ? ' · erledigt ' + fmtDate(a.erledigtAm) : ''}${a.notiz ? ' · ' + esc(a.notiz) : ''}</span><div class="spacer"></div>${kopfActs}</div>
     <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Artikel</th><th>Grösse</th><th class="num">Menge</th><th>Status</th><th>Bestellnr.</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
  }).join('');
  const seg = (v, l) => `<button data-v="${v}" class="${UI.anfFilter === v ? 'on' : ''}">${esc(l)}</button>`;
  return `<div class="page">
  <div class="grid kpis">
   <div class="kpi ${nOffen ? 'warn' : ''}"><div class="l">Offene Anforderungen</div><div class="v">${nOffen}</div><div class="s">${esc(bereichKurz(UI.bereich))} · ${nErledigt} erledigt</div></div>
   <div class="kpi ${st.zub ? 'bad' : ''}"><div class="l">Zu bestellen</div><div class="v">${st.zub}</div><div class="s">${nZub} ${nZub === 1 ? 'Position' : 'Positionen'} nicht an Lager</div></div>
   <div class="kpi ${st.best ? 'warn' : ''}"><div class="l">Beim Lieferanten bestellt</div><div class="v">${st.best}</div><div class="s">Stk noch nicht geliefert</div></div>
   <div class="kpi ${st.res + st.gel ? 'ok' : ''}"><div class="l">Abholbereit</div><div class="v">${st.res + st.gel}</div><div class="s">${st.res} reserviert${st.gel ? ' · ' + st.gel + ' geliefert' : ''}</div></div>
  </div>
  <div class="toolbar mt2">
   <div class="seg" data-act="anf-filter">${seg('offen', 'Offen (' + nOffen + ')')}${seg('erledigt', 'Erledigt (' + nErledigt + ')')}${seg('alle', 'Alle')}</div>
   <div class="search">${ic('search')}<input type="text" id="anfQ" placeholder="Name, AN-Nr., Artikel, Grösse" value="${esc(UI.anfQ)}"></div>
   <div class="spacer"></div>
   ${nZub ? `<button class="btn" data-act="anf-best-open" title="Alle Positionen, die nicht an Lager sind, beim Lieferanten bestellen">${ic('cart')} Fehlende bestellen <span class="badge bad">${nZub}</span></button>` : ''}
   <button class="btn primary" data-act="anf-new">${ic('plus')} Neue Bestellung MA</button></div>
  ${blocks || `<div class="card mt2"><div class="empty">${ic('clip')}<div class="mt1">${S.anforderungen.length ? 'Keine Anforderungen in diesem Filter.' : 'Noch keine Bestellungen von Mitarbeitern erfasst.'}</div>${UI.anfFilter !== 'offen' ? '' : '<button class="btn primary mt1" data-act="anf-new">' + ic('plus') + ' Neue Bestellung MA</button>'}</div></div>`}
  <div class="small muted mt1">Wünsche der Mitarbeiter werden erfasst und bleiben offen, bis die Stück abgegeben sind. An Lager: Die Stück werden <b>reserviert</b> (bleiben im Lager, sind aber für andere Bestellungen gesperrt) und sind abholbereit. Nicht an Lager: «Bestellen» oder «Fehlende bestellen» erstellt eine Bestellung für den Lieferanten – nach der Lieferung erscheint die Position als abholbereit.</div></div>`;
}
function anfFormBody(anf) {
  const akt = anfAktiveMA(); const arts = S.artikel.filter(a => a.aktiv !== false).sort((x, y) => x.name.localeCompare(y.name, 'de'));
  const a = ARTIKEL(UI.anfArt) || arts[0]; const m = anf ? MA(anf.ma) : MA(UI.anfBid);
  if (a && !ARTIKEL(UI.anfArt)) UI.anfArt = a.id;
  const gs = a ? artikelGroessen(a) : [];
  if (UI.anfG && !gs.includes(UI.anfG)) UI.anfG = '';
  if (!anf && m && a && !UI.anfG) UI.anfG = profilGroesse(m, a) || '';
  if (!anf && m && !UI.anfMenge) UI.anfMenge = 1;
  return `<div class="form-grid">
   <div class="field full"><label>Mitarbeiter *</label>${anf ? `<div class="info" style="margin:0"><b>${esc(anf.name)}</b> · ${esc(anf.id)}</div>` : `<select id="anfMa">${akt.map(x => `<option value="${x.id}" ${x.id === UI.anfBid ? 'selected' : ''}>${esc(maName(x))} (${esc(bereichKurz(x.bereich))})${x.funktion ? ' · ' + esc(x.funktion) : ''}</option>`).join('') || '<option value="">Keine aktiven Mitarbeiter</option>'}</select>`}</div>
   <div class="field full"><label>Artikel *</label><select id="anfArt">${arts.map(x => `<option value="${x.id}" ${a && x.id === a.id ? 'selected' : ''}>${esc(x.name)}${x.code ? ' (' + esc(x.code) + ')' : ''}</option>`).join('') || '<option value="">Keine Artikel</option>'}</select></div>
   <div class="field"><label>Grösse *</label><select id="anfG"><option value="">Grösse wählen</option>${gs.map(g => `<option value="${esc(g)}" ${UI.anfG === g ? 'selected' : ''}>${esc(g)}</option>`).join('')}</select></div>
   <div class="field"><label>Länge</label><select id="anfL" ${a && hasLaenge(a) ? '' : 'disabled'}>${LAENGEN.map(l => `<option ${UI.anfL === l ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></div>
   <div class="field"><label>Menge</label><input type="number" id="anfMenge" min="1" value="${UI.anfMenge || 1}"></div>
   <div class="field"><label>Vermerk</label><input type="text" id="anfVermerk" value="${esc(UI.anfVermerk)}" placeholder="optional"></div>
   ${anf ? '' : `<div class="field full"><label>Notiz zur Anforderung</label><input type="text" id="anfNotiz" value="${esc(UI.anfNotiz)}" placeholder="optional, z. B. gewünscht bis Freitag"></div>`}
   <div class="full"><div class="calc" id="anfCalc"><div><div class="l">An Lager</div><div class="v" id="anfBest">–</div></div><div><div class="l">Reserviert (andere)</div><div class="v" id="anfRes">–</div></div><div><div class="l">Aus Lager / bestellen</div><div class="v" id="anfErg">–</div></div></div><div class="small mt1" id="anfInfo"></div></div>
   <div class="full small muted" id="anfProfil"></div></div>`;
}
function openAnfForm(aid) {
  const anf = aid ? ANF(aid) : null;
  const akt = anfAktiveMA(); const arts = S.artikel.filter(a => a.aktiv !== false);
  if (!anf) {
    if (!MA(UI.anfBid) || MA(UI.anfBid).status !== 'aktiv' || bereichOk(MA(UI.anfBid).bereich) !== UI.bereich) UI.anfBid = akt.find(x => bereichOk(x.bereich) === UI.bereich) ? akt.find(x => bereichOk(x.bereich) === UI.bereich).id : '';
    if (!ARTIKEL(UI.anfArt)) UI.anfArt = arts[0] ? arts[0].id : '';
  } else { UI.anfArt = ''; }
  UI.anfG = ''; UI.anfL = LAENGEN.includes(UI.anfL) ? UI.anfL : 'Standard'; UI.anfMenge = 1; UI.anfVermerk = ''; UI.anfNotiz = '';
  const body = anfFormBody(anf);
  openModal({ title: anf ? 'Position hinzufügen – ' + anf.id : 'Neue Bestellung MA', body, footer: `<div class="small muted" style="flex:1;margin-right:10px">Das Tool prüft, ob die Stück an Lager sind: Was an Lager ist, wird reserviert (abholbereit); der Rest muss bestellt werden.</div><button class="btn" data-act="modal-close">Abbrechen</button><button class="btn primary" data-act="anf-save" data-id="${aid || ''}">${ic('check')} ${anf ? 'Position hinzufügen' : 'Bestellung aufnehmen'}</button>` });
  modalEl._anf = anf;
  const upd = () => anfCalc(anf);
  const gsFill = () => { const a = ARTIKEL(UI.anfArt); const g = $('#anfG'); g.innerHTML = '<option value="">Grösse wählen</option>' + (a ? artikelGroessen(a).map(x => `<option value="${esc(x)}" ${UI.anfG === x ? 'selected' : ''}>${esc(x)}</option>`).join('') : ''); $('#anfL').disabled = !(a && hasLaenge(a)); };
  if ($('#anfMa')) $('#anfMa').addEventListener('change', () => { UI.anfBid = $('#anfMa').value; const m = MA(UI.anfBid); UI.anfG = profilGroesse(m, ARTIKEL(UI.anfArt)) || ''; gsFill(); upd(); });
  $('#anfArt').addEventListener('change', () => { UI.anfArt = $('#anfArt').value; const m = anf ? MA(anf.ma) : MA(UI.anfBid); UI.anfG = profilGroesse(m, ARTIKEL(UI.anfArt)) || ''; gsFill(); upd(); });
  $('#anfG').addEventListener('change', () => { UI.anfG = $('#anfG').value; upd(); });
  $('#anfL').addEventListener('change', () => { UI.anfL = $('#anfL').value; upd(); });
  $('#anfMenge').addEventListener('input', () => { UI.anfMenge = Math.max(1, parseInt($('#anfMenge').value || '1', 10) || 1); upd(); });
  $('#anfVermerk').addEventListener('input', () => { UI.anfVermerk = $('#anfVermerk').value; });
  if ($('#anfNotiz')) $('#anfNotiz').addEventListener('input', () => { UI.anfNotiz = $('#anfNotiz').value; });
  upd();
}
function anfCalc(anf) {
  const a = ARTIKEL(UI.anfArt); if (!a) return; const m = anf ? MA(anf.ma) : MA(UI.anfBid);
  const l = hasLaenge(a) ? UI.anfL : ''; const n = Math.max(1, UI.anfMenge || 1);
  if (!UI.anfG) { ['#anfBest', '#anfRes', '#anfErg'].forEach(s => { const e = $(s); if (e) e.textContent = '–'; }); $('#anfInfo').innerHTML = 'Bitte eine Grösse wählen'; }
  else { const best = lagerBestand(a.id, UI.anfG, l); const res = reserviertMenge(a.id, UI.anfG, l); const frei = Math.max(0, best - res); const aus = Math.min(n, frei), zub = n - aus;
    $('#anfBest').textContent = best; $('#anfRes').textContent = res; $('#anfErg').textContent = aus + ' / ' + zub;
    $('#anfInfo').innerHTML = zub ? (aus ? `<span class="badge ok">${aus} Stk</span> werden reserviert und sind abholbereit, <span class="badge bad">${zub} Stk</span> müssen bestellt werden.` : `<span class="badge bad">Nicht an Lager</span> – die Stück werden in eine Bestellung für den Lieferanten übernommen.`) : `<span class="badge ok">${aus} Stk an Lager</span> – werden reserviert und sind nach dem Speichern abholbereit.`; }
  const pv = m && m.groessen && m.groessen[a.id]; const pg = profilGroesse(m, a);
  $('#anfProfil').innerHTML = !m ? '' : (pv && pv.g ? `Hinterlegte Grösse von ${esc(maName(m))}: <b>${esc(pv.g)}</b>${pg ? '' : ' (nicht im Sortiment)'}${UI.anfG && normSize(pv.g) !== normSize(UI.anfG) ? ' <span class="badge warn">abweichend</span>' : ''}` : `<span class="badge warn">Keine Grösse hinterlegt – bitte eine Grösse wählen</span>`);
}
function saveAnf(aid) {
  const anf = aid ? ANF(aid) : null;
  const m = anf ? MA(anf.ma) : MA(UI.anfBid);
  const a = ARTIKEL(UI.anfArt); const g = UI.anfG; const l = a && hasLaenge(a) ? UI.anfL : '';
  const n = Math.max(1, parseInt($('#anfMenge').value || '1', 10) || 1); const vermerk = $('#anfVermerk').value.trim();
  if (!m || m.status !== 'aktiv') { toast('Bitte einen aktiven Mitarbeiter wählen', 'err'); return; }
  if (!a) { toast('Bitte einen Artikel wählen', 'err'); return; }
  if (!g) { toast('Bitte eine Grösse wählen', 'err'); return; }
  let A = anf;
  if (!A) { A = { id: nextAnfNr(), datum: today(), ma: m.id, name: maName(m), bereich: bereichOk(m.bereich), notiz: ($('#anfNotiz') || { value: '' }).value.trim(), erledigtAm: '', storniert: false }; S.anforderungen.push(A); }
  const frei = Math.max(0, lagerBestand(a.id, g, l) - reserviertMenge(a.id, g, l));
  const res = Math.min(n, frei), zub = n - res;
  const nextId = () => A.id + '-' + (S.anfPos.filter(p => p.anf === A.id).reduce((mx, p) => Math.max(mx, parseInt(String(p.id).split('-').pop(), 10) || 0), 0) + 1);
  const mk = (menge, reserviert) => S.anfPos.push({ id: nextId(), anf: A.id, aid: a.id, g, l: l || '', menge, vermerk, reserviert, bestelltNr: '', abgegeben: 0, abgegebenAm: '', storniert: false });
  if (res) mk(res, true); if (zub) mk(zub, false);
  anfErledigtSetzen(A);
  commit(anf ? 'Position zu Offene Bestellungen MA' : 'Offene Bestellungen MA aufgenommen', `${A.id} ${A.name}: ${a.name} ${groessenText(g, l)} × ${n}${res ? ' – ' + res + ' reserviert' : ''}${zub ? ' – ' + zub + ' zu bestellen' : ''}`);
  closeModal(); UI.anfMenge = 1; UI.anfVermerk = ''; UI.anfNotiz = ''; render();
  if (zub) toast(`${res ? res + ' Stk reserviert (abholbereit) · ' : ''}${zub} Stk zu bestellen – «Fehlende bestellen» erstellt die Bestellung`, 'warn'); else toast(`${res} Stk reserviert – abholbereit für ${A.name}`);
}
async function anfPosStorno(pid) {
  const p = S.anfPos.find(x => x.id === pid); if (!p) return; const A = ANF(p.anf); const ar = ARTIKEL(p.aid) || {};
  if (!await confirmDialog('Position entfernen', `<p>${esc(ar.name || p.aid)} ${esc(groessenText(p.g, p.l))} × ${p.menge} für <b>${esc(A ? A.name : '')}</b> entfernen?</p><p class="small muted">Eine allfällige Reservierung wird aufgehoben. Die Position bleibt in der Excel-Historie.</p>`, 'Entfernen', true)) return;
  p.storniert = true; p.reserviert = false; if (A) anfErledigtSetzen(A);
  commit('Position Offene Bestellungen MA entfernt', `${p.anf}: ${ar.name || p.aid} ${groessenText(p.g, p.l)}`); render();
}
async function anfAnfStorno(aid) {
  const A = ANF(aid); if (!A) return; const ps = anfPosVon(A).filter(p => !p.storniert);
  if (!await confirmDialog('Anforderung entfernen', `<p>Die Anforderung <b>${A.id}</b> von <b>${esc(A.name)}</b> mit ${ps.length} ${ps.length === 1 ? 'Position' : 'Positionen'} entfernen?</p><p class="small muted">Reservierungen werden aufgehoben. Die Anforderung bleibt in der Excel-Historie.</p>`, 'Entfernen', true)) return;
  ps.forEach(p => { p.storniert = true; p.reserviert = false; }); anfErledigtSetzen(A);
  commit('Offene Bestellungen MA entfernt', A.id + ' ' + A.name); render();
}
function openAnfAbgabe(pid) {
  const p = S.anfPos.find(x => x.id === pid); if (!p) return; const A = ANF(p.anf); const ar = ARTIKEL(p.aid) || {};
  const best = lagerBestand(p.aid, p.g, p.l); const rest = Math.max(0, (p.menge || 0) - (p.abgegeben || 0));
  openModal({ title: 'Abgeben – ' + (ar.name || p.aid), body: `<div class="info mb1">${A ? `<b>${esc(A.name)}</b> · ` : ''}${esc(A ? A.id : '')}${p.vermerk ? ' · ' + esc(p.vermerk) : ''}</div>
   <div class="form-grid"><div class="field"><label>Artikel</label><div>${esc(ar.name || p.aid)} <span class="chip">${esc(groessenText(p.g, p.l))}</span></div></div><div class="field"><label>An Lager</label><div><b>${best}</b> Stk</div></div>
   <div class="field"><label>Menge abgeben</label><input type="number" id="agMenge" min="1" max="${Math.min(rest, Math.max(best, 1))}" value="${Math.min(rest, Math.max(best, 1))}"></div><div class="field"><label>Offen</label><div>${rest} Stk</div></div></div>
   ${best < rest ? `<div class="small muted mt1">Es sind nur ${best} Stk an Lager. Die übrigen ${rest - best} Stk bleiben offen, bis die Lieferung eingetroffen ist.</div>` : ''}`,
    footer: `<button class="btn" data-act="modal-close">Abbrechen</button><button class="btn primary" data-act="anf-give-save" data-id="${esc(p.id)}" ${best ? '' : 'disabled'}>${ic('check')} Als abgegeben eintragen</button>` });
}
function saveAnfAbgabe(pid) {
  const p = S.anfPos.find(x => x.id === pid); if (!p) return; const A = ANF(p.anf) || {};
  const best = lagerBestand(p.aid, p.g, p.l); const rest = Math.max(0, (p.menge || 0) - (p.abgegeben || 0));
  const n = Math.max(1, Math.min(rest, parseInt($('#agMenge').value || '0', 10) || 1));
  if (n > best) { toast('Nicht genug an Lager (' + best + ' Stk)', 'err'); return; }
  const it = lagerItem(p.aid, p.g, p.l); it.bestand = Math.max(0, it.bestand - n);
  S.ausgaben.push({ datum: today(), mid: A.ma, name: A.name, aid: p.aid, g: p.g, l: p.l || '', menge: n, quelle: 'lager', nr: p.bestelltNr || '', bemerkung: [p.anf, p.vermerk].filter(Boolean).join(' · ') });
  p.abgegeben = (p.abgegeben || 0) + n; p.abgegebenAm = today(); if (p.reserviert && p.abgegeben >= p.menge) p.reserviert = false;
  const anfO = ANF(p.anf); if (anfO) anfErledigtSetzen(anfO);
  const ar = ARTIKEL(p.aid) || {};
  commit('Abgabe Offene Bestellungen MA', `${A.name || ''} (${p.anf}): ${ar.name || p.aid} ${groessenText(p.g, p.l)} × ${n}`); closeModal(); render(); toast(n + ' Stk abgegeben');
}
function openAnfBestellen() {
  const ps = S.anfPos.filter(p => anfPosStatus(p) === 'zu bestellen' && anfOffen(ANF(p.anf) || {}) && bereichOk((ANF(p.anf) || {}).bereich) === UI.bereich);
  if (!ps.length) { toast('Alle offenen Positionen sind an Lager oder bereits bestellt.'); return; }
  const rows = ps.map((p, i) => { const A = ANF(p.anf) || {}; const ar = ARTIKEL(p.aid) || {}; return `<tr data-i="${i}"><td style="text-align:center"><input type="checkbox" class="ab-i" data-i="${i}" checked></td><td class="bold">${esc(A.name || '')}<div class="small muted">${esc(p.anf)}</div></td><td>${esc(ar.name || p.aid)}</td><td><span class="chip">${esc(groessenText(p.g, p.l))}</span></td><td class="num"><input type="number" class="ab-n" data-i="${i}" min="1" value="${p.menge}" style="width:70px;text-align:right"></td></tr>`; }).join('');
  openModal({ title: 'Fehlende Artikel für Mitarbeiter bestellen', size: 'lg', body: `<div class="info mb1">Die gewählten Positionen werden als <b>eine Bestellung</b> beim Lieferanten erfasst (Sammelbestellung). Nach «Als bestellt markieren» und «Lieferung erfassen» erscheinen sie unter „Offene Bestellungen MA“ als abholbereit.</div><div style="max-height:420px;overflow:auto"><table class="tbl"><thead><tr><th></th><th>Mitarbeiter</th><th>Artikel</th><th>Grösse</th><th class="num">Menge</th></tr></thead><tbody>${rows}</tbody></table></div>`, footer: `<button class="btn" data-act="modal-close">Abbrechen</button><button class="btn primary" data-act="anf-best-save">${ic('cart')} Bestellung erstellen</button>` });
  modalEl._abp = ps;
}
function saveAnfBestellen() {
  const ps = modalEl._abp; const ids = [];
  $$('tr[data-i]', modalEl).forEach(tr => { const i = +tr.dataset.i; if ($(`.ab-i[data-i="${i}"]`, modalEl).checked) { const p = ps[i]; const n = Math.max(1, parseInt($(`.ab-n[data-i="${i}"]`, modalEl).value || '0', 10) || p.menge); if (n !== p.menge) p.menge = n; ids.push(p.id); } });
  if (!ids.length) { toast('Keine Positionen gewählt.', 'err'); return; }
  const nr = anfBestellen(ids); closeModal(); render();
  if (!nr) { toast('Keine Positionen übernommen', 'err'); return; }
  showBestResult(nr);
}

/* ---------- Bestellungen ---------- */
function viewBestellungen() {
  let list = S.bestellungen.filter(b => bereichOk(b.bereich) === UI.bereich).sort((a, b) => b.nr.localeCompare(a.nr));
  if (UI.bestQ !== 'alle') list = list.filter(b => b.status === UI.bestQ);
  const sts = ['alle', 'offen', 'bestellt', 'teilweise geliefert', 'geliefert', 'erledigt'];
  return `<div class="page"><div class="toolbar"><div class="seg" data-act="best-q">${sts.map(s => `<button data-s="${s}" class="${UI.bestQ === s ? 'on' : ''}">${s === 'alle' ? 'Alle' : s.charAt(0).toUpperCase() + s.slice(1)}</button>`).join('')}</div><div class="spacer"></div><button class="btn primary" data-act="nav" data-v="bestellen">${ic('plus')} Neue Bestellung</button></div>
  <div class="card"><div class="card-h"><h2>Bestellungen ${esc(bereichName(UI.bereich))}</h2><div class="spacer"></div><span class="small muted">Bestellungen werden pro Bereich geführt – zum Wechseln den Bereich in der Seitenleiste umschalten</span></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Nr.</th><th>Datum</th><th>Status</th><th class="num">Pos.</th><th class="num">Menge</th><th class="num">Aus Lager</th><th class="num">Offen zu liefern</th><th>Notiz</th><th></th></tr></thead><tbody>
   ${list.map(b => { const ps = S.positionen.filter(p => p.nr === b.nr); const s = f => ps.reduce((a, p) => a + p[f], 0); const ausL = s('ausLager'), zuB = s('bestellt'); return `<tr class="clickable" data-act="best-open" data-id="${b.nr}"><td class="bold nw">${b.nr}</td><td>${fmtDate(b.datum)}</td><td><span class="badge ${STATUS_BADGE[b.status]}">${b.status}</span>${ps.length && ps.every(p => p.lager || p.mid === LAGER_MID) ? ' <span class="badge petrol">Lager</span>' : ''}</td><td class="num">${ps.length}</td><td class="num">${s('menge')}</td><td class="num">${ausL}</td><td class="num ${zuB - s('geliefert') ? 'low' : 'muted'}">${zuB - s('geliefert') || '–'}</td><td class="small">${esc(b.notiz || '')}</td><td class="actions">${zuB ? `<button class="btn sm" data-act="pdf-best" data-id="${b.nr}" title="Bestellung an den Lieferanten (PDF)">${ic('box')}<span class="lbl"> Bestellung</span></button>` : ''}${ausL ? `<button class="btn sm" data-act="pdf-aus" data-id="${b.nr}" title="Ausgabeliste für die Mitarbeiter (PDF)">${ic('user-check')}<span class="lbl"> Ausgabe</span></button>` : ''}</td></tr>`; }).join('') || `<tr><td colspan="9" class="empty">Keine Bestellungen in ${esc(bereichName(UI.bereich))}.</td></tr>`}</tbody></table></div></div></div>`;
}
function openBest(nr) {
  const b = S.bestellungen.find(x => x.nr === nr); if (!b) return;
  const ps = S.positionen.filter(p => p.nr === nr);
  const open = ps.reduce((s, p) => s + p.bestellt - p.geliefert, 0);
  const rows = ps.map(p => { const a = ARTIKEL(p.aid) || {}; const lagerP = p.mid === LAGER_MID; return `<tr><td class="bold">${lagerP ? '<span class="badge petrol">Lagerbestand</span>' : esc(p.name)}<div class="small muted">${lagerP ? '' : p.mid}</div></td><td>${esc(a.name || p.aid)}<div class="small muted">${esc(a.code || '')}</div></td><td><span class="chip">${esc(groessenText(p.g, p.l))}</span></td><td class="num">${p.menge}</td><td class="num">${p.ausLager}</td><td class="num">${p.bestellt}</td><td class="num">${p.geliefert}</td><td class="small">${p.anf && ANF(p.anf) ? `<a data-act="anf-goto" data-id="${p.anf}" style="cursor:pointer;color:var(--petrol)" title="Offene Bestellungen MA öffnen">${ic('clip', 'width="12"')} ${esc(p.anf)}</a> ` : ''}${p.vermerk ? esc(p.vermerk) : ''}</td></tr>`; }).join('');
  const canStorno = b.status === 'offen' && ps.every(p => p.ausLager === 0);
  const footer = `${canStorno ? `<button class="btn danger" data-act="best-storno" data-id="${nr}">Stornieren</button><div class="spacer"></div>` : '<div class="spacer"></div>'}
${ps.some(p => p.ausLager > 0) ? `<button class="btn" data-act="pdf-aus" data-id="${nr}" title="Ausgabeliste für die Mitarbeiter (PDF)">${ic('user-check')} Ausgabeliste</button><button class="btn" data-act="eml-aus" data-id="${nr}">${ic('mail')} Mail Ausgabe</button>` : ''}${ps.some(p => p.bestellt > 0) ? `<button class="btn" data-act="pdf-best" data-id="${nr}" title="Bestellung an den Lieferanten (PDF)">${ic('box')} Bestellung</button><button class="btn" data-act="eml-best" data-id="${nr}">${ic('mail')} Mail Lieferant</button>` : ''}${b.status === 'offen' ? `<button class="btn" data-act="best-set" data-id="${nr}" data-s="bestellt">Als bestellt markieren</button>` : ''}${open > 0 && ['bestellt', 'teilweise geliefert'].includes(b.status) ? `<button class="btn primary" data-act="best-deliver" data-id="${nr}">${ic('truck')} Lieferung erfassen</button>` : ''}`;
  openModal({ title: 'Bestellung ' + nr, size: 'xl', body: `<div class="row mb1"><span class="badge petrol">${esc(bereichName(b.bereich))}</span><span class="badge ${STATUS_BADGE[b.status]}">${b.status}</span>${ps.length && ps.every(p => p.lager || p.mid === LAGER_MID) ? '<span class="badge petrol">Lagerbestellung</span>' : ''}<span>Datum ${fmtDate(b.datum)}</span><span class="muted">${ps.length} Positionen</span>${open ? `<span class="low">${open} Stk noch zu liefern</span>` : ''}${b.notiz ? `<span class="muted">· ${esc(b.notiz)}</span>` : ''}</div>
   <div style="max-height:420px;overflow:auto"><table class="tbl"><thead><tr><th>Mitarbeiter</th><th>Artikel</th><th>Grösse</th><th class="num">Menge</th><th class="num">Aus Lager</th><th class="num">Bestellt</th><th class="num">Geliefert</th><th>Vermerk</th></tr></thead><tbody>${rows}</tbody></table></div>`, footer });
}
function openDeliver(nr) {
  const b = S.bestellungen.find(x => x.nr === nr); if (!b) return;
  const ps = S.positionen.filter(p => p.nr === nr && p.bestellt - p.geliefert > 0);
  if (!ps.length) { toast('Keine offenen Positionen.'); return; }
  const rows = ps.map((p, i) => { const a = ARTIKEL(p.aid) || {}; const offen = p.bestellt - p.geliefert; return `<tr data-i="${i}"><td class="bold">${p.mid === LAGER_MID ? 'Lagerbestand' : esc(p.name)}</td><td>${esc(a.name || p.aid)}</td><td><span class="chip">${esc(groessenText(p.g, p.l))}</span></td><td class="num">${offen}</td><td class="num"><input type="number" class="dl-n" data-i="${i}" min="0" max="${offen}" value="${offen}" style="width:70px;text-align:right"></td><td style="text-align:center">${p.mid === LAGER_MID ? '<span class="small muted">ins Lager</span>' : `<input type="checkbox" class="dl-i" data-i="${i}" checked>`}</td></tr>`; }).join('');
  openModal({ title: 'Lieferung erfassen – ' + nr, size: 'lg', body: `<div class="info mb1">Erfasste Mengen kommen in den Lagerbestand. Mit „Direkt ausgeben“ werden sie sofort als Ausgabe an den Mitarbeiter verbucht (Bestand 0). Positionen aus „Offene Bestellungen MA“ werden dort automatisch als abgegeben eingetragen.</div>
   <table class="tbl"><thead><tr><th>Mitarbeiter</th><th>Artikel</th><th>Grösse</th><th class="num">Bestellt offen</th><th class="num">Geliefert</th><th>Direkt ausgeben</th></tr></thead><tbody>${rows}</tbody></table>`,
    footer: `<button class="btn" data-act="modal-close">Abbrechen</button><button class="btn primary" data-act="best-deliver-save" data-id="${nr}">${ic('check')} Lieferung verbuchen</button>` });
  modalEl._ps = ps;
}
function saveDeliver(nr) {
  const ps = modalEl._ps; const b = S.bestellungen.find(x => x.nr === nr); let any = false;
  $$('.dl-n', modalEl).forEach(inp => { const i = +inp.dataset.i; const p = ps[i]; const offen = p.bestellt - p.geliefert; const n = Math.max(0, Math.min(offen, parseInt(inp.value || '0', 10))); const direkt = p.mid !== LAGER_MID && $(`.dl-i[data-i="${i}"]`, modalEl).checked;
    if (!n) return; any = true; p.geliefert += n;
    if (direkt) { S.ausgaben.push({ datum: today(), mid: p.mid, name: p.name, aid: p.aid, g: p.g, l: p.l || '', menge: n, quelle: 'bestellung', nr, bemerkung: 'Lieferung ' + nr }); p.ausgabeAm = p.ausgabeAm || today(); if (p.anf) { const ap = S.anfPos.find(x => x.id === p.anf); if (ap) { ap.abgegeben = (ap.abgegeben || 0) + n; ap.abgegebenAm = today(); const AO = ANF(ap.anf); if (AO) anfErledigtSetzen(AO); } } }
    else lagerSet(p.aid, p.g, p.l, lagerBestand(p.aid, p.g, p.l) + n);
  });
  if (!any) { toast('Keine Mengen erfasst.', 'err'); return; }
  const alle = S.positionen.filter(p => p.nr === nr);
  const voll = alle.every(p => p.geliefert >= p.bestellt);
  b.status = voll ? 'geliefert' : 'teilweise geliefert'; if (voll) b.geliefertAm = today();
  commit('Lieferung erfasst', nr + (voll ? ' vollständig' : ' teilweise')); closeModal(); toast('Lieferung verbucht'); render(); openBest(nr);
}

/* ---------- Daten & Excel ---------- */
function openBereichRegeln() {
  const regeln = bereichRegeln(S);
  const abw = S.mitarbeiter.filter(m => bereichAusFunktion(S, m.funktion) !== m.bereich);
  const sel = (f, b) => `<select>${BEREICHE.map(x => `<option value="${x.id}" ${bereichOk(b) === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>`;
  const rows = regeln.map(r => { const n = S.mitarbeiter.filter(m => (m.funktion || '').toLowerCase() === r.funktion.toLowerCase()).length; return `<tr data-f="${esc(r.funktion)}"><td class="bold">${esc(r.funktion)}</td><td>${sel(r.funktion, r.bereich)}</td><td class="num muted">${n || ''}</td><td class="actions"><button class="btn sm icon ghost" data-act="ber-del" data-f="${esc(r.funktion)}" title="Entfernen">${ic('x')}</button></td></tr>`; }).join('');
  openModal({ title: 'Bereiche – Zuordnung Funktionen', size: 'lg', body: `<div class="info mb1">Neue Mitarbeiter bekommen den Bereich aus ihrer Funktion. Nicht aufgeführte Funktionen gehören zu <b>${esc(bereichName('tp'))}</b> (gemeinsamer Kleiderpool). Die Zuordnung wird in der Excel (Blatt „Bereiche“) gespeichert.</div>
   <div style="max-height:360px;overflow:auto"><table class="tbl" id="berTbl"><thead><tr><th>Funktion</th><th>Bereich</th><th class="num">MA</th><th></th></tr></thead><tbody>${rows || '<tr><td colspan="4" class="empty">Keine Zuordnungen.</td></tr>'}</tbody></table></div>
   <div class="row mt1"><input type="text" id="berFn" placeholder="Neue Funktion, z. B. Kasse" style="flex:1;min-width:160px"><select id="berB">${BEREICHE.map(b => `<option value="${b.id}">${esc(b.name)}</option>`).join('')}</select><button class="btn" data-act="ber-add">${ic('plus')} Hinzufügen</button></div>
   ${abw.length ? `<div class="small mt1 low">${abw.length} Mitarbeiter weichen von der Zuordnung ab (im Mitarbeiterprofil anders gesetzt).</div>` : ''}`,
    footer: `${abw.length ? `<button class="btn" data-act="ber-apply" title="Alle Mitarbeiter gemäss Funktion neu zuordnen">${ic('check')} Alle gemäss Funktion zuordnen</button><div class="spacer"></div>` : '<div class="spacer"></div>'}<button class="btn" data-act="modal-close">Abbrechen</button><button class="btn primary" data-act="ber-save">${ic('save')} Speichern</button>` });
}
function viewDaten() {
  const o = S.meta.org;
  const ort = (o.speicherort || '').trim();
  const fm = fileMeta;
  const dateiInfo = fileHandle ? `<table class="tbl tbl-sm kv mt1"><tbody>
     <tr><td class="muted">Datei</td><td class="bold">${esc(fileHandle.name)}</td></tr>
     <tr><td class="muted">Speicherort</td><td>${ort ? `<b>${esc(ort)}</b>` : '<span class="muted">noch nicht eingetragen</span>'}</td></tr>
     ${fm && fm.size != null ? `<tr><td class="muted">Grösse</td><td>${kbText(fm.size)}</td></tr>` : ''}
     ${fm && fm.lastModified ? `<tr><td class="muted">Datei zuletzt geändert</td><td>${dtText(fm.lastModified)}</td></tr>` : ''}
     ${fm && fm.since ? `<tr><td class="muted">Verbunden seit</td><td>${dtText(fm.since)}</td></tr>` : ''}
    </tbody></table>` : '';
  return `<div class="page"><div class="grid cols2">
  <div class="card"><div class="card-h"><h2>${ic('db', 'width="17"')} Excel-Datenbank</h2></div><div class="card-b">
   <p class="mt0">Alle Daten dieses Tools liegen in <b>einer Excel-Datei</b>. Diese Datei liegt immer im <b>gleichen Ordner wie das Tool</b>: Beim Öffnen wird sie automatisch eingelesen (wenn der Browser-Zugriff bestätigt ist), beim Speichern wird sie dort vollständig neu geschrieben.</p>
   <div class="info">${dirHandle ? `Verbunden mit: <b>${esc(dbName)}</b><br>Tool-Ordner: <b>${esc(ordnerText())}</b>${fileMeta && fileMeta.lastModified ? '<br>Excel zuletzt geändert: ' + dtText(fileMeta.lastModified) : ''}` : fileHandle ? `Verbunden mit: <b>${esc(fileHandle.name)}</b>${ort ? ' · Speicherort: <b>' + esc(ort) + '</b>' : ''}` : ordnerPickerOk() ? 'Noch nicht mit dem Tool-Ordner verbunden. Klicken Sie auf „Ordner mit dem Tool auswählen“.' : window.showOpenFilePicker ? 'Noch keine Datei verbunden. Bitte eine Datenbank öffnen oder speichern.' : 'Ihr Browser unterstützt kein direktes Speichern in eine Datei. Verwenden Sie „Excel herunterladen“ und legen Sie die Datei dann wieder über „Excel öffnen“ ab.'}</div>
   <p class="small muted mt1 mb0">Änderungen werden jede Minute automatisch gespeichert, solange das Tool nur in einem Fenster geöffnet ist.</p>
   ${ordnerPickerOk() ? '<p class="small muted mt1 mb0">Jede Person, die Zugriff auf diesen Ordner hat (z. B. OneDrive-Teamordner oder Netzlaufwerk), öffnet das Tool aus diesem Ordner und wählt den Ordner beim ersten Start einmal aus. Danach arbeiten alle mit derselben Excel-Datei.</p>' : ''}
   ${dateiInfo}
   ${ordnerSperreAktiv() ? '' : `<div class="field mt1"><label for="fOrt">Ordner (Speicherort der Excel-Datei)</label><div class="row"><input type="text" id="fOrt" value="${esc(ort)}" placeholder="z. B. Z:\\Arbeitskleider" style="flex:1;min-width:220px"><button class="btn" data-act="db-ort-save">${ic('save')} Speichern</button></div><span class="hint">Wird zusätzlich in der Excel-Datei (Blatt Übersicht) abgelegt.</span></div>`}
   <div class="divider"></div>
   <div class="row">${ordnerPickerOk() ? `<button class="btn primary" data-act="db-folder">${ic('folder')} ${dirHandle ? 'Anderen Ordner wählen …' : 'Ordner mit dem Tool auswählen …'}</button>` : `<button class="btn primary" data-act="db-open">${ic('open')} Datenbank öffnen (.xlsx)</button>`}<button class="btn" data-act="db-reload">Neu einlesen</button><button class="btn" data-act="db-save">${ic('save')} Speichern <span class="kbd">Strg+S</span></button></div>
   <div class="row mt1"><button class="btn" data-act="db-saveas">Sicherungskopie im Ordner speichern</button><button class="btn" data-act="db-download">${ic('download')} Excel herunterladen</button><button class="btn" data-act="db-new">Neue leere Datenbank</button></div>
   <div class="divider"></div><div class="row mb1"><div><b>Bereiche</b><div class="small muted">${BEREICHE.map(b => `${esc(b.name)}: ${S.mitarbeiter.filter(m => m.status === 'aktiv' && bereichOk(m.bereich) === b.id).length} aktive MA`).join(' · ')}</div></div><div class="spacer"></div><button class="btn" data-act="ber-open">Zuordnung Funktionen</button></div>
   <p class="small muted mt0">Die Excel-Datei enthält die Blätter: Mitarbeiter (Übersicht), Grössen (Detaildaten), Lager, Ausgaben, Bestellungen, Bestellpositionen, Offene Bestellungen MA, Bereiche (Zuordnung Funktion → Bereich), Grössenhistorie, Protokoll, Artikel (inkl. Mindestbestände) und Statistik. Im Tool selbst sind weder Mitarbeiter- noch Artikeldaten gespeichert.</p></div></div>
  <div class="card"><div class="card-h"><h2>${ic('mail', 'width="17"')} E-Mail-Entwurf</h2></div><div class="card-b add-form">
   <p class="mt0 small muted">Bestellungen und Ausgabelisten werden als .eml-Datei mit PDF-Anhang geöffnet (in Outlook als Mail-Entwurf). Kein direkter Mailversand.</p>
   <div class="field"><label>Empfänger E-Mail</label><input type="email" id="oEmp" value="${esc(o.empfaenger || '')}" placeholder="z. B. bestellung@lieferant.ch"></div>
   <div class="field"><label>Betreff-Vorlage</label><input type="text" id="oBet" value="${esc(o.betreff || '')}"></div>
   <div class="field"><label>Mailtext-Vorlage</label><textarea id="oText" rows="6">${esc(o.mailtext || '')}</textarea><span class="hint">Platzhalter: {nr} = Bestellnummer, {datum} = Datum, {bereich} = Bereich (z. B. Tierpflege &amp; Handwerk)</span></div>
   <button class="btn" data-act="org-save">${ic('save')} Vorlage speichern</button></div></div>
  </div>
  <div class="grid cols2 mt2">
  <div class="card"><div class="card-h"><h2>${ic('upload', 'width="17"')} Mitarbeiterliste importieren</h2></div><div class="card-b"><p class="mt0">Importiert die Mitarbeiter der Abteilung TIERPFLEGE aus der Grössenliste (Excel, Blatt „Zolli“ oder „Restaurant“). Die Grössen werden automatisch bereinigt; eine Vorschau zeigt das Ergebnis vor der Übernahme.</p><button class="btn" data-act="ma-import">${ic('upload')} Liste auswählen …</button></div></div>
  <div class="card"><div class="card-h"><h2>${ic('alert', 'width="17"')} Daten</h2></div><div class="card-b"><p class="mt0">${S.mitarbeiter.length} Mitarbeiter, ${S.artikel.length} Artikel, ${S.bestellungen.length} ${S.bestellungen.length===1?'Bestellung':'Bestellungen'}, ${S.ausgaben.length} ${S.ausgaben.length===1?'Ausgabe':'Ausgaben'}.</p><div class="row"><button class="btn danger" data-act="db-reset">Datenbank leeren</button><button class="btn danger" data-act="db-wipe">Alles löschen</button></div></div></div>
  ${updCardHtml()}
  <div class="card"><div class="card-h"><h2>${ic('users', 'width="17"')} Mitarbeitergrössen zurücksetzen</h2></div><div class="card-b"><p class="mt0">Entfernt die hinterlegten Grössen bei allen Mitarbeitern. Damit werden Bedarf und Fehlmengen auf 0 gesetzt. Mitarbeiter, Lager und Bestellungen bleiben erhalten.</p><button class="btn danger" data-act="gr-reset">Alle Grössen auf 0 setzen</button></div></div>
  </div></div>`;
}
async function pickOpen() {
  if (ordnerPickerOk()) { await folderConnect(true); return; }
  if (!window.showOpenFilePicker) { uploadFallback(); return; }
  if (fileHandle) {
    let ok = false;
    try { const p = await fileHandle.requestPermission({ mode: 'readwrite' }); ok = p === 'granted'; } catch (err) { }
    if (ok) { await loadHandle(fileHandle, false, true); return; }
    await forgetHandle(); render();
  }
  await pickNewFile();
}
async function pickNewFile() {
  try {
    const [h] = await window.showOpenFilePicker({ types: [{ description: 'Excel-Datei', accept: { 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'] } }], multiple: false });
    await loadHandle(h, true, false);
  } catch (e) { if (e.name !== 'AbortError') toast(fehlerText(e), 'err'); }
}
async function loadHandle(h, saveAsHandle = true, fallbackPicker = true) {
  try {
    const f = await h.getFile(); const st = await importWorkbook(await f.arrayBuffer());
    if (saveAsHandle) { fileHandle = h; await idbSet('file', h); }
    await trackFile(f);
    await applyLoadedState(st, 'Datenbank geladen: ' + h.name);
    return true;
  } catch (e) {
    console.error(e); const tot = handleTot(e);
    if (tot && h === fileHandle) { await forgetHandle(); render(); }
    let msg = fehlerText(e, h && h.name);
    if (tot && msg) msg += fallbackPicker && window.showOpenFilePicker ? ' Bitte wählen Sie die Datei jetzt neu aus.' : ' Bitte wählen Sie unter „Daten & Excel“ die Datei neu aus.';
    if (msg) toast(msg, 'err');
    if (tot && fallbackPicker && window.showOpenFilePicker) await pickNewFile();
    return false;
  }
}
/* Ordner mit dem Tool verbinden (Button „Ordner verbinden“ / Daten & Excel) */
async function folderConnect(interaktiv) {
  if (!ordnerPickerOk()) { await pickOpen(); return; }
  if (!S) S = freshStartState();
  if (interaktiv && dirty && S && S.mitarbeiter.length + S.artikel.length > 0) {
    const ok = await confirmDialog('Ordner verbinden', 'Nicht gespeicherte Änderungen im Browser gehen verloren, wenn die Excel-Datei aus dem Tool-Ordner eingelesen wird. Vorher speichern mit „Speichern“?', 'Ohne Speichern weiter');
    if (!ok) return;
  }
  try {
    /* Bekannter Tool-Ordner: nur den Zugriff bestätigen lassen (ohne neue Ordnerwahl) */
    if (dirHandle && interaktiv && !(await ordnerPerm(dirHandle, false))) {
      if (await ordnerPerm(dirHandle, true)) { await connectFolder(false); render(); return; }
      dirHandle = null;
    }
    await connectFolder(interaktiv); render();
  }
  catch (e) {
    console.warn(e);
    if (e && e.name === 'AbortError') { render(); return; }
    if (e && (e.name === 'NotFoundError' || e.name === 'InvalidStateError')) await forgetDir();
    render();
    const msg = e && e.name === 'NotFoundError' ? 'Der gewählte Ordner wurde nicht gefunden. Bitte erneut auswählen.' : fehlerText(e);
    if (msg) toast(msg, 'err');
  }
}
async function reloadHandle() { if (!fileHandle) { if (dirHandle) { if (!dirty || await confirmDialog('Neu einlesen', 'Nicht gespeicherte Änderungen gehen verloren. Trotzdem die Excel-Datei neu einlesen?', 'Neu einlesen')) folderConnect(false); return; } await pickOpen(); return; } if (!dirty || await confirmDialog('Neu einlesen', 'Nicht gespeicherte Änderungen gehen verloren. Trotzdem die Excel-Datei neu einlesen?', 'Neu einlesen')) loadHandle(fileHandle, false, true); }
function uploadFallback() {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.xlsx';
  inp.onchange = async () => { const f = inp.files[0]; if (!f) return; try { const st = await importWorkbook(await f.arrayBuffer()); fileHandle = null; fileMeta = null; await trackFile(f); await idbSet('file', null); await applyLoadedState(st, 'Datenbank geladen: ' + f.name); } catch (e) { toast(fehlerText(e, f.name), 'err'); } };
  inp.click();
}
async function saveAs() {
  const buf = await exportWorkbookWithOrg(S);
  if (dirHandle) {
    try {
      if (!(await ordnerPerm(dirHandle, true))) throw new Error('Kein Schreibzugriff auf den Tool-Ordner. Bitte den Zugriff erneut erlauben.');
      const nm = dbName.replace(/\.xlsx$/i, '') + '_Sicherung_' + today() + '.xlsx';
      const fh = await dirHandle.getFileHandle(nm, { create: true });
      const w = await fh.createWritable(); await w.write(buf); await w.close();
      log('Sicherungskopie gespeichert', nm); persistLocal();
      toast('Sicherungskopie im Tool-Ordner gespeichert: ' + nm); return;
    } catch (e) { console.warn(e); toast(fehlerText(e, dbName), 'err'); return; }
  }
  if (!window.showSaveFilePicker) { downloadBlob(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Arbeitskleider-Datenbank.xlsx'); setDirty(false); return; }
  try { const h = await window.showSaveFilePicker({ suggestedName: 'Arbeitskleider-Datenbank.xlsx', types: [{ description: 'Excel-Datei', accept: { 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'] } }] }); fileHandle = h; await idbSet('file', h); await writeToHandle(buf); setDirty(false); persistLocal(); log('Datenbank gespeichert unter', h.name); persistLocal(); toast('Gespeichert: ' + h.name); render(); }
  catch (e) { if (e.name !== 'AbortError') toast(fehlerText(e), 'err'); }
}

/* ---------- Hilfe ---------- */
function viewHilfe() {
  return `<div class="page help" style="max-width:860px"><div class="card"><div class="card-b">
  <h2 class="mt0" style="color:var(--petrol-dark)">Arbeitskleider-Tierpflege – Kurzanleitung</h2>
  <h3>Excel-Datenbank</h3><p>Das Tool ist eine lokale HTML-Datei und läuft ohne Internet. Alle Daten liegen in einer Excel-Datei (<code>.xlsx</code>), die als Datenbank dient. Das Tool liegt zusammen mit der Excel-Datei in einem gemeinsamen Ordner (z. B. OneDrive-Teamordner oder Netzlaufwerk). Beim ersten Start wählen Sie einmal den Ordner aus, in dem das Tool liegt; das Tool liest die Excel-Datei darin ein und speichert immer wieder dorthin. Bei jedem weiteren Start fragt Chrome einmal nach dem Zugriff („Änderungen zulassen“) – ein Klick genügt. So arbeiten alle Personen mit Zugriff auf den Ordner mit derselben Excel-Datei. Änderungen werden laufend im Browser zwischengespeichert; mit <span class="kbd">Strg+S</span> oder „Speichern“ werden sie in die Excel-Datei im Tool-Ordner geschrieben. Hat jemand anders inzwischen gespeichert, mit „Neu einlesen“ den neuesten Stand laden.</p>
  <h3>Automatisches Speichern und nur ein Fenster</h3><p>Änderungen werden jede Minute automatisch in die Excel-Datei im Tool-Ordner gespeichert. Oben rechts steht immer die letzte Speicherung mit Uhrzeit – «automatisch gespeichert» oder «von Hand gespeichert» (mit Strg+S bzw. «Speichern»). Mit Strg+S oder «Speichern» wird sofort gespeichert. Damit sich nichts überschreibt, arbeitet das Tool nur in <b>einem Fenster</b> zur Zeit: Wird es in einem zweiten Fenster oder Tab geöffnet, erscheint eine Warnung. «Trotzdem weiterarbeiten» ist möglich, dann ist das automatische Speichern in diesem Fenster ausgeschaltet. Wird die Excel-Datei von einem anderen Ort verändert (z. B. anderer PC), pausiert das automatische Speichern und fragt beim Speichern nach.</p>
  <h3>Bereiche</h3><p>Das Tool wird für zwei Bereiche genutzt: <b>Tierpflege &amp; Handwerk</b> und <b>Verwaltung &amp; Shop</b>. Mit dem Umschalter oben in der Seitenleiste wählen Sie, für welchen Bereich Sie arbeiten; das Tool merkt sich die Wahl auf diesem PC. Mitarbeiter und Bestellungen werden pro Bereich geführt. Das <b>Lager ist gemeinsam</b>: Beide Bereiche greifen auf dieselben Artikel und denselben Bestand zu. Den Bereich eines Mitarbeiters ändern Sie im Mitarbeiterprofil. Neue Mitarbeiter bekommen den Bereich aus ihrer Funktion (Zuordnung unter „Daten &amp; Excel → Zuordnung Funktionen“, gespeichert in der Excel). Die Statistik zeigt den gewählten Bereich oder beide Bereiche zusammen.</p>
  <h3>Mitarbeiter</h3><p>Unter „Mitarbeiter“ legen Sie neue Mitarbeiter an und pflegen deren Grössen. Über „Als inaktiv setzen“ werden ausgetretene Mitarbeiter deaktiviert; sie bleiben mit ihrer Historie erhalten, erscheinen aber nicht mehr im Bestellformular. Grössenänderungen werden automatisch in der Grössenhistorie protokolliert.</p>
  <h3>Artikel</h3><p>Unter „Artikel“ legen Sie Artikel an, bearbeiten oder löschen sie. Löschen Sie einen Artikel, der in Bestellungen oder Ausgaben vorkommt, wird er stattdessen archiviert: Er verschwindet aus den Listen, der Verlauf bleibt erhalten. Archivierte Artikel können wieder aktiviert werden. Mindestbestände, Grössen, Kategorie und Schnitt pflegen Sie im Formular „Artikel bearbeiten“.</p>
  <h3>Lager</h3><p>Das Lager zeigt die Artikel als übersichtliche Liste mit dem Bestand jeder Grösse. Klicken Sie auf einen Artikel, werden die Grössen mit Bestand pro Grösse und Länge ausgeklappt; ein weiterer Klick klappt sie wieder ein. „Alle aufklappen“ zeigt sämtliche Grössen auf einmal. Bestände ändern Sie mit +/−, über „Wareneingang“ (nach Lieferung) oder „Bestandskorrektur“ (z. B. Inventur). „Bedarf“ zeigt, wie viele aktive Mitarbeiter diese Grösse benötigen.</p>
  <h3>Mindestbestand</h3><p>Für Standardartikel, die immer an Lager sein müssen, klicken Sie in der Lagerliste oder unter „Artikel“ auf „Mindestbestand festlegen“. Dort legen Sie pro Grösse (bei Hosen zusätzlich pro Länge) die Mindestmenge fest, z. B. M: 1 und L: 1. Sinkt der Gesamtbestand darunter, erscheint beim Öffnen des Tools eine Meldung, ein rotes Abzeichen beim Menü „Lager“, ein Banner im Lager und ein Hinweis auf der Übersicht. Mit „Fehlende nachbestellen“ erstellt das Tool mit einem Klick eine Lagerbestellung mit den fehlenden Stück – als PDF und Mail-Entwurf an den Lieferanten. Bereits offene Lagerbestellungen werden angerechnet, es wird also nicht doppelt bestellt: In der Lagerliste erscheint dafür „bestellt“ statt einer Fehlmenge, und die bestellten Stück werden nicht erneut vorgeschlagen.</p>
  <h3>Bestellung</h3><p>Oben wählen Sie, für wen Sie bestellen: <b>Mitarbeiter</b> oder <b>Lager</b>. Bei Mitarbeitern erscheint die Grösse automatisch aus dem Profil; ist keine Grösse hinterlegt, zeigt das Feld „Grösse wählen“. Das Tool zeigt live, wie viele Stück aus dem Lager kommen und wie viele bestellt werden müssen. Bei einer Lagerbestellung wird nichts aus dem Lager entnommen – die Ware kommt nach der Lieferung ins Lager. Beim Abschliessen wird der Lagerbestand reduziert, die Ausgabe beim Mitarbeiter eingetragen und eine Bestellnummer (AK-Jahr-Nummer) vergeben.</p>
  <h3>PDF und E-Mail</h3><ul><li><b>Bestellung (PDF)</b>: Liste der zu bestellenden Artikel für den Lieferanten.</li><li><b>Ausgabeliste (PDF)</b>: pro Mitarbeiter mit Unterschriftsfeld.</li><li><b>Mail</b>: öffnet eine .eml-Datei mit PDF-Anhang im Standard-Mailprogramm (Outlook). Die Mail wird nicht automatisch versendet.</li></ul>
  <h3>Lieferungen</h3><p>Wenn die Ware eintrifft: Bestellung öffnen → „Lieferung erfassen“. Mengen werden ins Lager gebucht – oder mit „Direkt ausgeben“ sofort beim Mitarbeiter eingetragen. Teillieferungen sind möglich.</p>
  <h3>Offene Bestellungen MA</h3><p>Hier erfassen Sie, was die Mitarbeiter brauchen. Mit „Neue Bestellung MA“ wählen Sie Mitarbeiter, Artikel und Grösse. Das Tool prüft, ob die Stück an Lager sind: Was an Lager ist, wird <b>reserviert</b> (die Stück bleiben im Lager, sind aber für andere Bestellungen gesperrt) und ist <b>abholbereit</b>. Der Rest erscheint als <b>zu bestellen</b>: Mit „Bestellen“ an der Position oder „Fehlende bestellen“ (Sammelbestellung) erstellt das Tool eine Bestellung für den Lieferanten mit PDF und Mail-Entwurf – wie gewohnt markieren Sie sie „Als bestellt“ und erfassen die Lieferung. Jede Position bleibt offen, bis Sie sie mit „Abgeben“ abgeben: Dabei wird der Lagerbestand reduziert und die Ausgabe beim Mitarbeiter eingetragen. Eine Anforderung gilt als erledigt, wenn alle Positionen abgegeben (oder entfernt) sind. Gibt man bei einer Lieferung „Direkt ausgeben“ an, wird die Position hier automatisch als abgegeben eingetragen.</p>
  <h3>Statistik</h3><p>Unter „Statistik“ sehen Sie die meist benutzten Artikel, die Top 10 bestellten Artikel, Durchschnittsgrössen und Grössenverteilungen der 10 beliebtesten Artikel, Monats-, Quartals- und Jahresvergleiche sowie Kategorien, Lagerquote und Lagerbestände ohne aktuellen Mitarbeiter-Bedarf. Alle Werte werden laufend aus Ihrer Excel-Datei berechnet und beim Speichern zusätzlich als Blatt „Statistik“ in die Excel geschrieben. Im Tool selbst sind keinerlei Personen- oder Artikeldaten gespeichert.</p>
  <h3>Updates</h3><p>Das Tool wird über GitHub verteilt. Unter „Daten & Excel → Programm-Update“ oder über „Update prüfen“ in der Seitenleiste sucht das Tool nach einer neuen Version (Internet erforderlich). Ist eine neue Version verfügbar, zeigt es die Änderungen an und installiert sie auf Knopfdruck. Die neue Version wird im Browser dauerhaft abgelegt und bleibt auch nach dem Schliessen und erneuten Starten aktiv – Ihre Daten (Excel-Datei und Browser-Speicher) bleiben dabei erhalten. Standardmässig sucht das Tool beim Start einmal pro Tag im Hintergrund nach Updates; das lässt sich abschalten.</p><p>Die Programmdatei auf dem PC (z. B. die Datei, auf die Ihre Desktop-Verknüpfung zeigt) wird durch ein Update nicht automatisch verändert. Unter „Daten & Excel → Programm-Update“ zeigt das Tool die Version der Programmdatei an. Ist sie älter als die laufende Version, können Sie sie mit „Programmdatei auf dem PC aktualisieren“ einmalig ersetzen – ab dann genügen alle weiteren Updates ohne Datei.</p>
  <h3>Sicherheit</h3><p>Erstellen Sie regelmässig eine Sicherung mit „Excel herunterladen“. Beim Import einer Datenbank werden alle Blätter validiert; ungültige Dateien werden abgelehnt.</p>
  </div></div></div>`;
}

/* ---------- Update ---------- */
function updNotesHtml(j) { const n = Array.isArray(j.notizen) ? j.notizen : (j.notizen ? [j.notizen] : []); return n.length ? `<ul style="margin:8px 0 0;padding-left:20px">${n.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''; }
function updModal(j) {
  openModal({ title: 'Update verfügbar', size: 'sm', body: `<p class="mt0">Version <b>${esc(j.version)}</b>${j.datum ? ' vom ' + fmtDate(j.datum) : ''} steht bereit. Installiert ist Version ${APP_VERSION}.</p>${updNotesHtml(j)}<p class="hint mt1">Ihre Daten bleiben erhalten: Sie liegen in der Excel-Datei und im Browser-Speicher. Nach dem Update lädt das Tool mit der neuen Version neu.</p>`, footer: `<button class="btn" data-act="modal-close">Später</button><button class="btn primary" data-act="upd-install">${ic('refresh')} Jetzt aktualisieren</button>` });
}
function updStatusSet(html) { const s = $('#updStatus'); if (s) s.innerHTML = html; }
function updCardHtml() {
  const fv = (UPDATER.fileVer && UPDATER.fileVer()) || APP_VERSION;
  const veraltet = UPDATER.fileOutdated ? UPDATER.fileOutdated() : false;
  const same = UPDATER.cmp(APP_VERSION, fv) === 0;
  return `<div class="card" id="updCard"><div class="card-h"><h2>${ic('refresh', 'width="17"')} Programm-Update</h2></div><div class="card-b">
   <table class="tbl tbl-sm kv"><tbody><tr><td class="muted">Laufende Version</td><td class="bold">${APP_VERSION} <span class="muted small">vom ${fmtDate(APP_DATUM)}</span></td></tr><tr><td class="muted">Programmdatei auf dem PC</td><td class="bold">${esc(!fv || fv === '0.0.0' ? 'älter als 1.0.10' : fv)} ${same ? '<span class="badge ok">aktuell</span>' : veraltet ? '<span class="badge warn">älter</span>' : ''}</td></tr></tbody></table>
   <p class="mt1">Das Tool prüft auf GitHub, ob eine neuere Version bereitsteht. Updates bleiben nach einem Neustart automatisch erhalten; alle Daten (Excel-Datei und Browser-Speicher) bleiben dabei bestehen.</p>
   ${veraltet ? `<div class="info mb1" style="border-color:#f0dfb4;background:#fffaf0">${ic('alert', 'width="16" style="vertical-align:-3px;color:#b07d1e"')} Die neuere Version <b>${APP_VERSION}</b> läuft bereits und bleibt auch nach dem nächsten Start aktiv. Damit auch die <b>Programmdatei</b> auf dem PC (z. B. auf dem Desktop) aktuell ist, klicken Sie auf „Programmdatei auf dem PC aktualisieren“ und wählen Sie die bisherige Arbeitskleider-Tool.html – bestätigen Sie dann mit „Ersetzen“.</div>` : ''}
   <label class="check"><input type="checkbox" id="updAuto" data-act="upd-auto" ${UPDATER.autoEnabled() ? 'checked' : ''}> Beim Start automatisch nach Updates suchen</label>
   <div class="row mt1"><button class="btn primary" data-act="upd-check">${ic('refresh')} Nach Update suchen</button>${veraltet ? `<button class="btn" data-act="upd-file-save">${ic('save')} Programmdatei auf dem PC aktualisieren</button>` : ''}<span id="updStatus" class="hint"></span></div></div></div>`;
}
async function saveProgramFile() {
  const html = UPDATER.currentHtml ? UPDATER.currentHtml() : '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
  const name = 'Arbeitskleider-Tool.html';
  if (window.showSaveFilePicker) {
    const opts = { suggestedName: name, types: [{ description: 'HTML-Programmdatei', accept: { 'text/html': ['.html'] } }] };
    let h = null;
    try { h = await window.showSaveFilePicker(Object.assign({ startIn: 'desktop' }, opts)); }
    catch (e) { if (e.name === 'AbortError') return; try { h = await window.showSaveFilePicker(opts); } catch (e2) { if (e2.name !== 'AbortError') toast(fehlerText(e2), 'err'); return; } }
    try { const w = await h.createWritable(); await w.write(html); await w.close(); toast('Programmdatei gespeichert: ' + h.name + ' (Version ' + APP_VERSION + ')'); }
    catch (e) { toast(fehlerText(e), 'err'); }
    return;
  }
  downloadBlob(new Blob([html], { type: 'text/html' }), name);
  toast('Programmdatei heruntergeladen – ersetzen Sie damit die bisherige Arbeitskleider-Tool.html');
}
async function runUpdCheck(manuell) {
  if (manuell) updStatusSet('<span class="dot warn"></span> Suche nach Updates …');
  try {
    const j = await UPDATER.check();
    if (!j.neu) { updStatusSet(`<span class="dot ok"></span> Sie verwenden die neuste Version.`); if (manuell) toast('Sie verwenden die neuste Version (' + APP_VERSION + ')'); return null; }
    updStatusSet(`<span class="dot warn"></span> Version ${esc(j.version)} ist verfügbar.`);
    updModal(j); try { localStorage.setItem('zb_akl_updshown', j.version); } catch (e) { }
    return j;
  } catch (e) { updStatusSet(`<span class="dot bad"></span> ${esc(e.message)}`); if (manuell) toast(e.message, 'err'); return null; }
}
async function updInstall() {
  closeModal();
  toast('Update wird geladen und geprüft …');
  try {
    const j = await UPDATER.check();
    if (!j.neu) { toast('Sie verwenden bereits die neuste Version'); return; }
    if (S && dirty && !fileHandle) toast('Hinweis: Ihre Änderungen sind im Browser gesichert, aber noch nicht in einer Excel-Datei.');
    await UPDATER.install(j); // legt die neue Version bereit und lädt die Seite neu
    toast('Update bereit – das Tool startet neu …');
  } catch (e) { console.error(e); toast(e.message, 'err'); }
}
function updAutoStart() {
  if (!UPDATER.autoEnabled() || navigator.onLine === false) return;
  if (Date.now() - UPDATER.lastCheck() < 20 * 3600e3) return;
  setTimeout(async () => {
    try {
      const j = await UPDATER.check();
      if (j.neu && localStorage.getItem('zb_akl_updshown') !== j.version) { localStorage.setItem('zb_akl_updshown', j.version); if (!modalEl) updModal(j); }
    } catch (e) { /* offline: still mit der installierten Version weiterarbeiten */ }
  }, 2500);
}

/* ---------- Ereignisse ---------- */
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act]'); if (!el) { if (e.target.classList && e.target.classList.contains('modal-bg')) closeModal(); return; }
  const act = el.dataset.act, id = el.dataset.id, v = el.dataset.v, s = el.dataset.s;
  if (e.target.closest('a[data-act="best-open"]')) e.stopPropagation();
  switch (act) {
    case 'modal-close': closeModal(); return;
    case 'st-jahr-set': UI.statJahr = String(id); render(); return;
    case 'st-basis': if (e.target.dataset.s) { UI.statBasis = e.target.dataset.s; render(); } return;
    case 'st-bereich': if (e.target.dataset.s) { UI.statBereich = e.target.dataset.s; lsSet('zb_akl_stat_bereich', UI.statBereich); render(); } return;
    case 'bereich-set': { const b = e.target.closest('[data-b]'); if (b && b.dataset.b !== UI.bereich) { setAktBereich(b.dataset.b); toast('Bereich: ' + bereichName(UI.bereich)); } return; }
    case 'nav': closeModal(); go(v); return;
    case 'welcome-folder': await folderConnect(true); return;
    case 'welcome-new': S = freshStartState(); persistLocal(); await idbSet('file', null); fileHandle = null; go('daten'); toast('Neue Datenbank angelegt – bitte „Speichern unter …“ wählen'); return;
    case 'welcome-open': pickOpen(); return;
    case 'ma-open': go('ma-detail', id); return;
    case 'ma-edit': e.stopPropagation(); openMaForm(id); return;
    case 'ma-new': openMaForm(); return;
    case 'ma-save': saveMaForm(id); return;
    case 'ma-deactivate': toggleMa(id, false); return;
    case 'ma-activate': toggleMa(id, true); return;
    case 'ma-clear-row': { const r = el.closest('.variant-edit'); $$('select,input', r).forEach(x => x.value = ''); return; }
    case 'ma-import': importOriginalFile(); return;
    case 'imp-run': runImport(); return;
    case 'ma-order': { e.stopPropagation(); const m = MA(id); if (m && m.status !== 'aktiv') { toast('Mitarbeiter ist inaktiv', 'warn'); return; } if (m && m.bereich !== UI.bereich) setAktBereich(m.bereich, false); UI.addMa = id; UI.addArt = ''; go('bestellen'); return; }
    case 'ma-status': if (e.target.dataset.s) { UI.maStatus = e.target.dataset.s; render(); } return;
    case 'lag-toggle': { if (UI.lagOpen.has(id)) UI.lagOpen.delete(id); else UI.lagOpen.add(id); render(); return; }
    case 'lag-openall': lagerGrouped().forEach(a => UI.lagOpen.add(a.id)); render(); return;
    case 'lag-closeall': UI.lagOpen.clear(); render(); return;
    case 'lag-mind': openMindest(id); return;
    case 'mind-save': saveMindest(id, false); return;
    case 'mind-clear': saveMindest(id, true); return;
    case 'nachbestellen': openNachbestellen(); return;
    case 'nachbestellen-one': openNachbestellen(id); return;
    case 'nach-save': saveNachbestellen(); return;
    case 'lag-expand': if (UI.expanded.size) UI.expanded.clear(); else S.artikel.forEach(a => UI.expanded.add(a.id)); render(); return;
    case 'lag-plus': { const [aid, g, l] = id.split('|'); lagerSet(aid, g, l, lagerBestand(aid, g, l) + 1); commit('Lager +1', `${(ARTIKEL(aid) || {}).name} ${groessenText(g, l)}`); render(); return; }
    case 'lag-minus': { const [aid, g, l] = id.split('|'); lagerSet(aid, g, l, lagerBestand(aid, g, l) - 1); commit('Lager −1', `${(ARTIKEL(aid) || {}).name} ${groessenText(g, l)}`); render(); return; }
    case 'lag-issue': { const [aid, g, l] = id.split('|'); openIssue(id); return; }
    case 'lag-move': { const [aid, g, l] = id.split('|'); openMove({ aid, g, l }); return; }
    case 'lag-entry': openMove(null); return;
    case 'lag-add-variant': { const a = ARTIKEL(id); const g = artikelGroessen(a)[0]; openModal({ title: 'Variante hinzufügen – ' + a.name, size: 'sm', body: `<div class="form-grid"><div class="field"><label>Grösse</label><select id="vg">${artikelGroessen(a).map(x => `<option>${esc(x)}</option>`).join('')}</select></div><div class="field"><label>Länge</label><select id="vl" ${hasLaenge(a) ? '' : 'disabled'}>${LAENGEN.map(l => `<option>${l}</option>`).join('')}</select></div><div class="field full"><label>Startbestand</label><input type="number" id="vb" min="0" value="0"></div></div>`, footer: `<button class="btn" data-act="modal-close">Abbrechen</button><button class="btn primary" data-act="lag-add-var-save" data-id="${id}">Hinzufügen</button>` }); return; }
    case 'lag-add-var-save': { const a = ARTIKEL(id); const g = $('#vg').value, l = hasLaenge(a) ? $('#vl').value : '', b = parseInt($('#vb').value || '0', 10); lagerSet(a.id, g, l, b); UI.expanded.add(a.id); commit('Lager variante angelegt', `${a.name} ${groessenText(g, l)}: ${b}`); closeModal(); render(); return; }
    case 'art-new': openArtForm(); return;
    case 'art-del': deleteArtikel(id); return;
    case 'art-react': { const a = ARTIKEL(id); a.aktiv = true; commit('Artikel reaktiviert', a.name); closeModal(); render(); toast('Artikel reaktiviert'); return; }
    case 'art-aktiv': { const b = e.target.closest('button[data-v]'); if (b) { UI.artAktiv = b.dataset.v; render(); } return; }
    case 'gr-reset': if (await confirm2('Alle Grössen auf 0 setzen?', `<p>Wenn Sie jetzt fortfahren, passiert Folgendes:</p><ul class="folgen"><li><b>Entfernt:</b> die hinterlegten Grössen von ${S.mitarbeiter.filter(m => Object.keys(m.groessen || {}).length).length} Mitarbeitern (${S.mitarbeiter.reduce((s, m) => s + Object.keys(m.groessen || {}).length, 0)} Einträge). Jeder Mitarbeiter muss danach wieder eine Grösse bekommen.</li><li><b>Folge:</b> Bedarf und Fehlmengen werden 0. Unter „Grössenhistorie“ wird pro Eintrag „zurückgesetzt“ vermerkt.</li><li><b>Bleibt erhalten:</b> Mitarbeiter, Lagerbestand, Bestellungen und Ausgaben.</li><li>In der Excel-Datei wird die Änderung erst mit „Speichern“ geschrieben.</li></ul>`, 'Weiter', 'Letzte Bestätigung', `<p><b>Die Grössen von ${S.mitarbeiter.reduce((s, m) => s + Object.keys(m.groessen || {}).length, 0)} Einträgen werden jetzt gelöscht.</b></p><p>Danach sind sie weg und müssen bei allen Mitarbeitern neu erfasst werden.</p>`, 'Ja, alle Grössen löschen')) { let n = 0; S.mitarbeiter.forEach(m => { Object.entries(m.groessen || {}).forEach(([aid, v]) => { addHistorie(m, aid, groessenText(v.g, v.l), 'zurückgesetzt'); n++; }); m.groessen = {}; }); commit('Mitarbeitergrössen zurückgesetzt', n + ' Einträge entfernt – Bedarf 0'); render(); toast(n + ' Grössen entfernt'); } return;
    case 'art-edit': openArtForm(id); return;
    case 'art-save': saveArtForm(id); return;
    case 'mv-save': saveMove(); return;
    case 'is-save': saveIssue(id); return;
    case 'cart-add': cartAdd(); return;
    case 'cart-del': UI.cart.splice(+el.dataset.i, 1); render(); return;
    case 'cart-clear': if (await confirmDialog('Warenkorb leeren', 'Alle Positionen entfernen?', 'Leeren', true)) { UI.cart = []; render(); } return;
    case 'cart-finish': cartFinish(); return;
    case 'best-open': closeModal(); openBest(id); return;
    case 'anf-new': openAnfForm(''); return;
    case 'anf-add-pos': openAnfForm(id); return;
    case 'anf-save': saveAnf(id); return;
    case 'anf-give': openAnfAbgabe(id); return;
    case 'anf-give-save': saveAnfAbgabe(id); return;
    case 'anf-pos-del': anfPosStorno(id); return;
    case 'anf-storno': anfAnfStorno(id); return;
    case 'anf-pos-best': { const nr = anfBestellen([id]); if (!nr) { toast('Diese Position kann nicht bestellt werden (bereits bestellt oder abgegeben)', 'warn'); return; } render(); showBestResult(nr); return; }
    case 'anf-best-open': openAnfBestellen(); return;
    case 'anf-best-save': saveAnfBestellen(); return;
    case 'anf-filter': { const b = e.target.closest('button[data-v]'); if (b) { UI.anfFilter = b.dataset.v; render(); } return; }
    case 'anf-goto': { closeModal(); const A = ANF(id); if (A && !anfOffen(A)) UI.anfFilter = 'alle'; go('anforderungen'); setTimeout(() => { const el = document.querySelector('[data-anf="' + id + '"]'); if (el) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 80); return; }
    case 'best-q': { const b = e.target.closest('button[data-s]'); if (b) { UI.bestQ = b.dataset.s; render(); } return; }
    case 'best-wer': { const b = e.target.closest('button[data-v]'); if (b) { UI.wer = b.dataset.v; UI.addArt = ''; UI.addG = ''; render(); } return; }
    case 'pdf-best': { const b = S.bestellungen.find(x => x.nr === id); pdfBestellung(b).save('Bestellung_' + b.nr + '.pdf'); return; }
    case 'pdf-aus': { const b = S.bestellungen.find(x => x.nr === id); pdfAusgabe(b).save('Ausgabeliste_' + b.nr + '.pdf'); return; }
    case 'eml-best': sendAsEml(S.bestellungen.find(x => x.nr === id), 'lieferant'); toast(S.meta.org.empfaenger ? '.eml-Datei erzeugt – öffnen Sie sie in Outlook' : 'Hinweis: Kein Empfänger hinterlegt (Daten & Excel)', S.meta.org.empfaenger ? '' : 'warn'); return;
    case 'eml-aus': sendAsEml(S.bestellungen.find(x => x.nr === id), 'ausgabe'); toast('.eml-Datei erzeugt – öffnen Sie sie in Outlook'); return;
    case 'best-set': { const b = S.bestellungen.find(x => x.nr === id); b.status = s; commit('Bestellung ' + s, id); render(); openBest(id); return; }
    case 'best-deliver': openDeliver(id); return;
    case 'best-deliver-save': saveDeliver(id); return;
    case 'best-storno': { const b = S.bestellungen.find(x => x.nr === id); b.status = 'storniert'; commit('Bestellung storniert', id); render(); openBest(id); return; }
    case 'db-open': pickOpen(); return;
    case 'db-folder': await folderConnect(true); return;
    case 'db-reload': reloadHandle(); return;
    case 'db-save': saveDatabase(); return;
    case 'db-saveas': saveAs(); return;
    case 'db-download': { const buf = await exportWorkbookWithOrg(S); downloadBlob(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'Arbeitskleider-Datenbank_' + today() + '.xlsx'); toast('Excel-Datei heruntergeladen'); return; }
    case 'db-new': if (await confirmDialog('Neue leere Datenbank', 'Die aktuelle Datensicherung im Browser wird durch eine leere Datenbank (0 Mitarbeiter, 0 Artikel) ersetzt. Eine bereits gespeicherte Excel-Datei bleibt unverändert. Fortfahren?', 'Erstellen')) { S = freshStartState(); fileHandle = null; await idbSet('file', null); commit(); go('daten'); } return;
    case 'db-reset': if (await confirm2('Datenbank leeren?', `<p>Wenn Sie jetzt fortfahren, passiert Folgendes:</p><ul class="folgen"><li><b>Gelöscht:</b> alle ${S.mitarbeiter.length} Mitarbeiter mit ihren Grössen, alle ${S.artikel.length} Artikel, ${S.lager.length} Lagerpositionen (${S.lager.reduce((a, l) => a + (l.bestand || 0), 0)} Stk), ${S.ausgaben.length} Ausgaben, ${S.bestellungen.length} Bestellungen, ${S.groessenhistorie.length} Einträge Grössenhistorie und das Protokoll.</li><li><b>Ergebnis:</b> eine leere Datenbank (0 Mitarbeiter, 0 Artikel), da im Tool selbst keine Daten hinterlegt sind.</li><li><b>Nicht betroffen:</b> Ihre Excel-Datei auf dem PC bleibt unverändert, bis Sie „Speichern“ wählen – dann wird sie überschrieben.</li></ul>`, 'Weiter', 'Letzte Bestätigung', `<p><b>Alle aktuellen Daten im Browser werden endgültig geleert.</b></p><p>Ohne vorherige Excel-Sicherung können Mitarbeiter, Artikel, Grössen und Bestellungen nicht wiederhergestellt werden.</p>`, 'Ja, Datenbank leeren')) { S = freshStartState(); commit('Datenbank geleert'); render(); toast('Datenbank geleert'); } return;
    case 'upd-check': await runUpdCheck(true); return;
    case 'upd-file-save': await saveProgramFile(); return;
    case 'db-ort-save': { const el = $('#fOrt'); if (!el) return; S.meta.org.speicherort = el.value.trim(); commit('Speicherort eingetragen'); render(); toast(S.meta.org.speicherort ? 'Speicherort gespeichert (wird mit der Excel-Datei abgelegt)' : 'Speicherort gelöscht'); return; }
    case 'ma-alle-toggle': UI.maAlle = !UI.maAlle; render(); return;
    case 'upd-install': await updInstall(); return;
    case 'db-wipe': if (await confirm2('Alles löschen?', `<p>Wenn Sie jetzt fortfahren, passiert Folgendes:</p><ul class="folgen"><li><b>Gelöscht:</b> sämtliche Daten im Browser – ${S.mitarbeiter.length} Mitarbeiter, ${S.artikel.length} Artikel, ${S.lager.length} Lagerpositionen, ${S.ausgaben.length} Ausgaben, ${S.bestellungen.length} Bestellungen, Historie und Protokoll.</li><li><b>Getrennt:</b> die Verbindung zur Excel-Datei. Die Excel-Datei selbst bleibt auf dem PC erhalten und kann später wieder geöffnet werden.</li><li><b>Danach:</b> Das Tool zeigt wieder den Startbildschirm („Neue Datenbank“ oder „Bestehende Excel öffnen“).</li></ul>`, 'Weiter', 'Letzte Bestätigung', `<p><b>Die Daten im Browser werden jetzt endgültig gelöscht.</b></p><p>Ohne die Excel-Datei sind sie nicht wiederherstellbar.</p>`, 'Ja, alles löschen')) { localStorage.removeItem(LS_KEY); fileHandle = null; await idbSet('file', null); S = null; render(); } return;
    case 'ber-open': openBereichRegeln(); return;
    case 'ber-add': { const r = $('#berFn').value.trim(), b = $('#berB').value; if (!r) { toast('Bitte eine Funktion eingeben', 'err'); return; } S.meta.bereichRegeln = bereichRegeln(S).filter(x => x.funktion.toLowerCase() !== r.toLowerCase()).concat([{ funktion: r, bereich: bereichOk(b) }]); commit('Bereichs-Zuordnung ergänzt', r + ' → ' + bereichName(b)); openBereichRegeln(); return; }
    case 'ber-del': { const f = t.dataset.f; S.meta.bereichRegeln = bereichRegeln(S).filter(x => x.funktion !== f); commit('Bereichs-Zuordnung entfernt', f); openBereichRegeln(); return; }
    case 'ber-save': { $$('#berTbl tr[data-f]', modalEl).forEach(tr => { const r = bereichRegeln(S).find(x => x.funktion === tr.dataset.f); if (r) r.bereich = bereichOk($('select', tr).value); }); commit('Bereichs-Zuordnung geändert'); const n = S.mitarbeiter.filter(m => bereichAusFunktion(S, m.funktion) !== m.bereich).length; closeModal(); toast('Zuordnung gespeichert' + (n ? ' – ' + n + ' Mitarbeiter weichen davon ab' : '')); render(); return; }
    case 'ber-apply': { const ab = S.mitarbeiter.filter(m => bereichAusFunktion(S, m.funktion) !== m.bereich); if (!ab.length) { toast('Alle Mitarbeiter sind gemäss Zuordnung zugeordnet'); return; } ab.forEach(m => { m.bereich = bereichAusFunktion(S, m.funktion); }); commit('Bereiche aus Funktionen zugeordnet', ab.length + ' Mitarbeiter'); closeModal(); toast(ab.length + ' Mitarbeiter zugeordnet'); render(); return; }
    case 'org-save': S.meta.org.empfaenger = $('#oEmp').value.trim(); S.meta.org.betreff = $('#oBet').value; S.meta.org.mailtext = $('#oText').value; commit('E-Mail-Vorlage geändert'); toast('Vorlage gespeichert'); return;
    case 'save-top': saveDatabase(); return;
  }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'maQ') { UI.maQ = t.value; const list = maRows(); const tb = $('#content .tbl tbody'); render(); const q = $('#maQ'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } return; }
  if (t.id === 'lagQ') { UI.lagQ = t.value; render(); const q = $('#lagQ'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); return; }
  if (t.id === 'artQ') { UI.artQ = t.value; render(); const q = $('#artQ'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); return; }
  if (t.id === 'anfQ') { UI.anfQ = t.value; render(); const q = $('#anfQ'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } return; }
  if (t.id === 'cartNotiz') UI.cartNotiz = t.value;
  if (t.id === 'addMenge') UI.addMenge = parseInt(t.value || '1', 10) || 1;
  if (t.id === 'addVermerk') UI.addVermerk = t.value;
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.act === 'upd-auto') { UPDATER.setAuto(t.checked); toast(t.checked ? 'Automatische Update-Suche aktiviert' : 'Automatische Update-Suche deaktiviert'); return; }
  if (t.classList && t.classList.contains('md-l')) { const tr = t.closest('tr'); const inp = $('.md-n', tr); inp.value = mindestGet(ARTIKEL(modalEl._aid), tr.dataset.g, t.value) || ''; return; }
  if (t.id === 'maFn') { UI.maFn = t.value; render(); return; }
  if (t.id === 'fFn') { const fb = $('#fBer'); if (fb) fb.value = bereichAusFunktion(S, t.value); return; }
  if (t.dataset.act === 'st-jahr') { UI.statJahr = t.value; render(); return; }
  if (t.id === 'lagKat') { UI.lagKat = t.value; render(); return; }
  if (t.id === 'lagWarn') { UI.lagWarnOnly = t.checked; render(); return; }
  if (t.dataset.act === 'add-g') { UI.addG = t.value; }
  if (t.dataset.act === 'add-ma') { UI.addMa = t.value; UI.addArt = ''; UI.addG = ''; render(); return; }
  if (t.dataset.act === 'add-art') { UI.addArt = t.value; UI.addG = ''; render(); return; }
  if (t.dataset.act === 'add-nurprofil') { UI.nurProfil = t.checked; UI.addArt = ''; render(); return; }
  if (t.dataset.act === 'add-g') { calcAdd(); }
});
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); if (S) saveDatabase(); } if (e.key === 'Escape') closeModal(); });

/* ---------- Start ---------- */
/* ---------- Nur ein Fenster gleichzeitig / automatisches Speichern ---------- */
let zweitInstanz = false, zweitGemeldet = false;
/* Sperre über die Web Locks API (Chrome): gilt für alle Fenster/Tabs im gleichen Browser-Profil. */
function instanzSperren() {
  return new Promise(res => {
    if (!(navigator.locks && navigator.locks.request)) return res(true);
    navigator.locks.request('zb_akl_instanz', { ifAvailable: true }, lock => {
      res(!!lock);
      if (lock) return new Promise(() => { });  // Sperre halten, bis das Fenster geschlossen wird
    }).catch(() => res(true));
  });
}
function zweitWarnung() {
  if (document.getElementById('zweitWarn')) return;
  const d = document.createElement('div'); d.id = 'zweitWarn';
  d.style.cssText = 'position:fixed;inset:0;background:rgba(15,40,38,.55);z-index:100000;display:flex;align-items:center;justify-content:center;padding:20px';
  d.innerHTML = `<div role="alertdialog" aria-modal="true" style="background:#fff;border-radius:10px;max-width:520px;width:100%;box-shadow:0 12px 40px rgba(0,0,0,.25);overflow:hidden">
    <div style="background:#005C59;color:#fff;padding:14px 18px;font:600 16px system-ui,sans-serif">Tool bereits geöffnet</div>
    <div style="padding:16px 18px;font:14px/1.5 system-ui,sans-serif;color:#222">
      <p class="mt0">Das Arbeitskleider-Tool ist in einem anderen Fenster bereits geöffnet.</p>
      <p class="mb0">Wenn in zwei Fenstern gleichzeitig gearbeitet wird, überschreiben sich die Änderungen beim Speichern. Bitte arbeiten Sie nur in einem Fenster.</p>
    </div>
    <div style="padding:12px 18px 16px;display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;border-top:1px solid #eef0f2">
      <button class="btn" id="zweitTrotz">Trotzdem hier weiterarbeiten</button>
      <button class="btn primary" id="zweitZu">Dieses Fenster schliessen</button>
    </div></div>`;
  (document.body || document.documentElement).appendChild(d);
  d.querySelector('#zweitZu').onclick = () => {
    window.close(); setTimeout(() => { if (!window.closed) { d.querySelector('#zweitZu').textContent = 'Bitte diesen Tab schliessen (Strg+W)'; d.querySelector('#zweitTrotz').focus(); } }, 250);
  };
  d.querySelector('#zweitTrotz').onclick = () => {
    d.remove(); zweitGemeldet = true;
    const m = $('#main'); if (!m) return;
    const bn = document.createElement('div'); bn.id = 'zweitBanner';
    bn.innerHTML = '<span style="flex:1">Achtung: Das Tool ist bereits in einem anderen Fenster geöffnet. Änderungen können beim Speichern verloren gehen. <b>Das automatische Speichern ist in diesem Fenster ausgeschaltet.</b></span>';
    bn.style.cssText = 'display:flex;gap:10px;align-items:center;margin:10px 24px 0;padding:10px 14px;background:#fff6df;border:1px solid #ecd9a6;border-left:4px solid #d39b12;border-radius:6px;font:13.5px/1.45 system-ui,sans-serif;color:#5b4608';
    const x = document.createElement('button'); x.textContent = '×'; x.title = 'Schliessen'; x.style.cssText = 'background:none;border:0;font-size:20px;cursor:pointer;color:#8a7a4a';
    x.onclick = () => bn.remove(); bn.appendChild(x);
    const tb = $('.topbar'); if (tb && tb.nextSibling) tb.after(bn); else m.prepend(bn);
  };
}
/* Das andere Fenster wurde geschlossen? Sperre übernehmen (alle 5 s prüfen, solange die Warnung offen ist) */
function zweitUebernehmen() {
  if (!zweitInstanz || !(navigator.locks && navigator.locks.request)) return;
  navigator.locks.request('zb_akl_instanz', { ifAvailable: true }, lock => {
    if (!lock) return;
    zweitInstanz = false;
    const bn = document.getElementById('zweitBanner'); if (bn) bn.remove();
    const w = document.getElementById('zweitWarn'); if (w) w.remove();
    toast('Das andere Fenster wurde geschlossen – das automatische Speichern ist wieder aktiv.');
    updateSaveState();
    return new Promise(() => { });
  }).catch(() => { });
}
async function autoSpeichernTick() {
  zweitUebernehmen();
  if (!S || zweitInstanz || saveLaeuft || !dirty || !fileHandle) return;
  if (await pruefeExtern()) {
    if (!externGemeldet) { externGemeldet = true; toast('Die Excel-Datei wurde inzwischen an einem anderen Ort geändert (anderes Fenster oder anderer PC). Das automatische Speichern ist pausiert, damit nichts überschrieben wird. Unter „Daten & Excel“ «Neu einlesen» oder «Speichern» wählen.', 'warn'); }
    return;
  }
  saveDatabase({ auto: true });
}
(async function init() {
  if (!(await instanzSperren())) { zweitInstanz = true; zweitWarnung(); }
  setInterval(zweitUebernehmen, 5000);
  setInterval(autoSpeichernTick, Math.max(1000, Number(window.__zbAutoSaveMs) || 60000));
  try { (window.__zbUpdOk || UPDATER.ok)(); } catch (e) { } // Programme sind gestartet – vor dem Einlesen der Excel-Datei melden
  S = loadLocal();
  if (ordnerPickerOk()) {
    /* Tool-Ordner: beim ersten Mal auswählen, danach nur noch den Zugriff bestätigen */
    try { dirHandle = await idbGet('dir'); } catch (err) { }
    if (dirHandle) {
      try {
        if (await ordnerPerm(dirHandle, false)) {
          const ok = await connectFolder(false);
          if (!ok) dirHandle = null;
        } else ordnerWartet = true;
      } catch (err) { console.warn(err); await forgetDir(); ordnerWartet = true; }
    } else ordnerWartet = true;
  } else if (window.showOpenFilePicker) {
    const h = await idbGet('file');
    if (h) { fileHandle = h; try { const p = await h.queryPermission({ mode: 'read' }); if (p === 'granted') { await loadHandle(h, false, false); } } catch (err) { } }
  }
  render();
  mindestMeldung();
  if (UPDATER.fileOutdated && UPDATER.fileOutdated()) {
    try {
      if (localStorage.getItem('zb_akl_instshown') !== APP_VERSION) {
        localStorage.setItem('zb_akl_instshown', APP_VERSION);
        setTimeout(() => toast('Update auf Version ' + APP_VERSION + ' ist aktiv – bleibt auch nach dem nächsten Start. Unter „Daten & Excel“ kann die Programmdatei auf dem PC aktualisiert werden.'), 900);
      }
    } catch (e) { }
  }
  updAutoStart();
})();
