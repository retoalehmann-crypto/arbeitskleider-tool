/* ---------- Update-Modul ----------
   Bewusst unabhängig von core.js/ui.js, damit es über alle Versionen hinweg gleich funktioniert.
   Ablauf: version.json von GitHub laden -> Version vergleichen -> neue HTML laden,
   Prüfsumme und Skript-Syntax kontrollieren -> komprimiert in localStorage ablegen -> Seite neu laden.
   Beim Laden schreibt dieses Skript (läuft als erstes, noch im <head>) die neue Version, bevor
   ein anderes Skript läuft. So existieren nie zwei Programmversionen im gleichen Kontext.

   Dauerhaftigkeit: Nach einem erfolgreichen Update legt ok() die laufende Version im Browser ab –
   als "installierte Version" (zb_akl_updinst) und zusätzlich als "nächste Version" (zb_akl_updnext).
   Beim nächsten Start schreibt dieses Skript diese Version, sobald sie neuer ist als die Programmdatei
   selbst (Version aus <meta name="zb-version">). Der zweite Schlüssel wird auch von älteren
   Programmdateien (vor 1.0.10) beim Start ausgewertet, daher bleibt das Update auch mit einer älteren
   Datei auf dem PC (z. B. Desktop-Verknüpfung) erhalten. Wird die Programmdatei später mit einer
   gleich neuen oder neueren Version ersetzt, gewinnt die Datei und die gespeicherten Kopien werden entfernt.

   Die Daten liegen in localStorage / IndexedDB und in der Excel-Datei und bleiben erhalten.
   Schlägt der Start der neuen Version fehl, kann die vorherige Version wiederhergestellt werden. */
(function () {
  const REPO = 'retoalehmann-crypto/arbeitskleider-tool', BRANCH = 'main', DATEI = 'Arbeitskleider-Tool.html';
  const RAW = `https://raw.githubusercontent.com/${REPO}/${BRANCH}/`;
  const ghUrl = p => RAW + p.split('/').map(encodeURIComponent).join('/');
  const K_AUTO = 'zb_akl_autoupd', K_LAST = 'zb_akl_updlast', K_TRY = 'zb_akl_updtry', K_SHOWN = 'zb_akl_updshown',
    K_NEXT = 'zb_akl_updnext', K_PREV = 'zb_akl_updprev', K_INST = 'zb_akl_updinst';
  const cur = () => (typeof APP_VERSION !== 'undefined' ? APP_VERSION : '0.0.0');
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }, del: k => { try { localStorage.removeItem(k); } catch (e) { } } };
  const LZ = (typeof LZString !== 'undefined') ? LZString : null;
  /* Version der Programmdatei (aus dem <head> dieser Datei) – im Update-Skript noch vor allen anderen Skripten lesbar */
  const FILE_VER = (() => { try { const m = document.querySelector('meta[name="zb-version"]'); return m ? String(m.content || '') : ''; } catch (e) { return ''; } })();
  /* Wenn der vorherige Bootloader eine neue Version vorbereitet hat, hier dessen Dateiversion übernehmen (einmalig).
     Ältere Programmdateien (vor 1.0.10) geben keine Dateiversion mit; dann ist die Datei sicher älter -> '0.0.0'. */
  const BOOT_FROM = window.__zbNextFrom != null ? String(window.__zbNextFrom) : (window.__UPDATING ? '0.0.0' : null);
  window.__zbNextFrom = null;

  /* Alle Ereignis-Listener und Timer dieses Kontexts mitschreiben, damit die vorherige Version
     vor dem Ersetzen sauber entfernt werden kann. Chrome setzt den Skript-Kontext nach document.open
     nicht neu; deshalb liegen Liste und Patches global (lauf-übergreifend, nur einmal installiert). */
  if (!window.__zbUpdTrack) {
    const ET = EventTarget.prototype, W = window;
    const reg = W.__zbUpdReg = [], timers = W.__zbUpdTimers = new Set();
    const _add = ET.addEventListener, _rem = ET.removeEventListener;
    const _st = W.setTimeout, _si = W.setInterval, _ct = W.clearTimeout, _ci = W.clearInterval;
    ET.addEventListener = function (t, f, o) { if (f && (this === document || this === window)) reg.push([this, t, f, o]); return _add.call(this, t, f, o); };
    ET.removeEventListener = function (t, f, o) { for (let i = reg.length - 1; i >= 0; i--) { const r = reg[i]; if (r[0] === this && r[1] === t && r[2] === f) reg.splice(i, 1); } return _rem.call(this, t, f, o); };
    W.setTimeout = function (f, d, ...a) { const id = _st.call(W, f, d, ...a); timers.add(id); return id; };
    W.setInterval = function (f, d, ...a) { const id = _si.call(W, f, d, ...a); timers.add(id); return id; };
    W.clearTimeout = function (id) { timers.delete(id); return _ct.call(W, id); };
    W.clearInterval = function (id) { timers.delete(id); return _ci.call(W, id); };
    W.__zbUpdPurge = function () {
      timers.forEach(id => { try { _ci.call(W, id); _ct.call(W, id); } catch (e) { } }); timers.clear();
      reg.forEach(r => { try { _rem.call(r[0], r[1], r[2], r[3]); } catch (e) { } }); reg.length = 0;
    };
    W.__zbUpdTrack = 1;
  }
  const purge = window.__zbUpdPurge;

  function cmp(a, b) {
    const pa = String(a).split('-')[0].split('.').map(Number), pb = String(b).split('-')[0].split('.').map(Number);
    for (let i = 0; i < 3; i++) { const x = pa[i] || 0, y = pb[i] || 0; if (x !== y) return x - y; }
    return 0;
  }
  function splitInst(s) { const i = String(s || '').indexOf('|'); return i < 0 ? ['', ''] : [String(s).slice(0, i), String(s).slice(i + 1)]; }
  let booted = false;        // pro Laden höchstens einmal neu schreiben (keine Endlosschleife)
  let SRC_HTML = '';         // unverändertes HTML der Version, die gestartet wurde (falls aus einer gespeicherten Kopie)
  function writeDoc(html, ver) {
    if (booted) return; booted = true;
    purge();                 // alte App: Handler und Timer entfernen
    window.__UPDATING = ver; window.__ZB_STARTED = 0; // nur die Instanz mit dieser Version startet (siehe Template-Guard)
    document.open(); document.write(html); document.close();
  }

  /* Beim Laden im <head>, vor allen anderen Skripten: laufende Version bestimmen */
  (function prepare() {
    if (!LZ) return;
    const s = ls.get(K_NEXT);
    if (s) {                                   // 1) frisch heruntergeladene bzw. zuletzt installierte Version
      const [ver, z] = splitInst(s);
      if (!FILE_VER || cmp(ver, FILE_VER) > 0) { // Datei älter oder ohne Versionsangabe -> gespeicherte Version starten
        ls.del(K_NEXT);
        let html = ''; try { html = LZ.decompressFromUTF16(z) || ''; } catch (e) { }
        if (ver && /^<!doctype html/i.test(html.trim())) {
          SRC_HTML = html;
          window.__zbNextFrom = FILE_VER || '0.0.0'; // neue Instanz weiss so, dass sie neuer ist als die Datei
          writeDoc(html, ver);
        }
        return;
      }
      ls.del(K_NEXT);                          // Datei gleich neu oder neuer -> die Datei gewinnt
      const [iv0] = splitInst(ls.get(K_INST)); if (!iv0 || cmp(iv0, FILE_VER) <= 0) ls.del(K_INST);
      return;
    }
    const inst = ls.get(K_INST);
    if (!inst) return;
    const [iver, iz] = splitInst(inst);
    /* Läuft diese gespeicherte Version gerade schon (wir wurden daraus gestartet)? Dann nichts tun. */
    if (BOOT_FROM && iver && FILE_VER && cmp(iver, FILE_VER) === 0) return;
    /* Datei ist gleich neu oder neuer (z. B. neu ersetzt) oder unbekannt -> installierte Kopie nicht mehr nötig */
    if (!iver || !FILE_VER || cmp(iver, FILE_VER) <= 0) { ls.del(K_INST); return; }
    let ihtml = ''; try { ihtml = LZ.decompressFromUTF16(iz) || ''; } catch (e) { }
    if (!/^<!doctype html/i.test(ihtml.trim())) { ls.del(K_INST); return; }
    SRC_HTML = ihtml;
    writeDoc(ihtml, iver);                     // 2) zuletzt erfolgreich installierte Version starten
  })();

  /* Reste einer älteren Programmdatei entfernen, die der Browser nach document.write ans Ende von HEAD bzw. BODY
     angehängt hat. Im HEAD ab dem Marker <!--zb-head-end-->, im BODY nach #zb-end. */
  function dropRest(root) {
    root = root || document;
    const head = root.querySelector('head'), body = root.querySelector('body');
    if (head) {
      let start = null, end = null;
      for (let n = head.firstChild; n; n = n.nextSibling) if (n.nodeType === 8) { const v = n.nodeValue || ''; if (/zb-head-start/.test(v)) start = n; else if (/zb-head-end/.test(v)) end = n; }
      if (start) { let n = head.firstChild; while (n && n !== start) { const x = n.nextSibling; n.remove(); n = x; } }
      if (end) { let n = end.nextSibling; while (n) { const x = n.nextSibling; n.remove(); n = x; } }
    }
    if (body) { const e = body.querySelector('#zb-end'); if (e) { let n = e.nextSibling; while (n) { const x = n.nextSibling; n.remove(); n = x; } } }
  }
  function cleanHtml() {
    const c = document.documentElement.cloneNode(true);
    const t = c.querySelector('#toasts'); if (t) t.innerHTML = '';
    c.querySelectorAll('.modal-bg, .toast, #updFail').forEach(el => el.remove());
    const bt = c.querySelector('#btnSaveTop'); if (bt) bt.removeAttribute('style');
    /* Startet ein älterer Bootloader die neue Version, hängt der Browser den Rest der alten Datei ans Ende des
       Body an. Alles nach dem Endmarker #zb-end gehört nicht zur laufenden Version und wird entfernt. */
    dropRest(c);
    return '<!DOCTYPE html>\n' + c.outerHTML;
  }
  /* Laufende Version dauerhaft als installierte Version ablegen (nach erfolgreichem Start) */
  /* ver: laufende Version (window.__UPDATING ist gesetzt, wenn eine vorbereitete Version gestartet wurde) */
  function persistInstalled(ver) {
    ver = String(ver || window.__UPDATING || (typeof APP_VERSION !== 'undefined' ? APP_VERSION : ''));
    if (!ver || !LZ) return false;
    const fv = bootFileVer();
    if (cmp(ver, fv) <= 0) {              // Programmdatei ist gleich neu oder neuer -> gespeicherte Kopien entfernen
      const [iv] = splitInst(ls.get(K_INST)); if (!iv || cmp(iv, fv) <= 0) ls.del(K_INST);
      const [nv] = splitInst(ls.get(K_NEXT)); if (!nv || cmp(nv, fv) <= 0) ls.del(K_NEXT);
      return false;
    }
    ls.del(K_PREV);                       // Sicherungskopie der Vorgängerversion nicht mehr nötig -> Platz freigeben
    const z = LZ.compressToUTF16(SRC_HTML && /^<!doctype html/i.test(SRC_HTML.trim()) ? SRC_HTML : cleanHtml());
    const ok = ls.set(K_INST, ver + '|' + z);
    /* Zusätzlich als "nächste Version" ablegen: Programmdateien vor Version 1.0.10 kennen die installierte
       Version nicht, werten aber diesen Schlüssel beim Start aus. So bleibt das Update auch dann erhalten,
       wenn die Desktop-Datei noch die ältere Version ist. */
    const okNext = ls.set(K_NEXT, ver + '|' + z);
    window.__zbInstInfo = { ok, okNext, ver, fileVer: fv, chars: z.length, src: !!SRC_HTML };
    return ok;
  }

  async function txt(url) {
    const c = new AbortController(); const t = setTimeout(() => c.abort(), 25000);
    try {
      const r = await fetch(url, { cache: 'no-store', signal: c.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.text();
    } catch (e) {
      if (navigator.onLine === false) throw new Error('Keine Internetverbindung – GitHub nicht erreichbar.');
      if (e.name === 'AbortError') throw new Error('Zeitüberschreitung – GitHub antwortet nicht.');
      throw new Error('GitHub nicht erreichbar (' + (e.message || e) + ').');
    } finally { clearTimeout(t); }
  }
  async function sha256(s) {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
    return Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join('');
  }
  function syntaxOk(html) {
    const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/g; let m;
    while ((m = re.exec(html))) {
      if (/\bsrc\s*=/i.test(m[1])) continue;
      if (/\btype\s*=\s*["']?(?!text\/javascript|module)/i.test(m[1])) continue;
      if (!m[2].trim()) continue;
      try { new Function(m[2]); } catch (e) { return 'Die neue Version ist fehlerhaft (Syntaxfehler im Skript: ' + e.message + '). Das Update wurde nicht installiert.'; }
    }
    return '';
  }
  async function check() {
    const j = JSON.parse(await txt(ghUrl('version.json') + '?t=' + Date.now()));
    if (!j || !j.version) throw new Error('Update-Information auf GitHub ist ungültig.');
    try { localStorage.setItem(K_LAST, Date.now()); } catch (e) { }
    j.aktuell = cur(); j.neu = cmp(j.version, cur()) > 0;
    return j;
  }
  async function install(j) {
    let html = '';
    for (let versuch = 0; versuch < 2; versuch++) {
      html = await txt(ghUrl(j.datei || DATEI) + '?v=' + encodeURIComponent(j.version) + (versuch ? '&r=' + Date.now() : ''));
      if (!j.sha256) break;
      const h = await sha256(html);
      if (h === String(j.sha256).toLowerCase()) break;
      if (versuch) throw new Error('Prüfsumme stimmt nicht – der Download ist unvollständig. Bitte nochmals versuchen.');
      await new Promise(r => setTimeout(r, 4000)); // GitHub-Cache kann gerade noch die vorige Datei liefern
    }
    if (!/^<!doctype html/i.test(html.trim()) || html.indexOf('zb_akl_state_v1') < 0) throw new Error('Die heruntergeladene Datei ist ungültig. Update abgebrochen.');
    const se = syntaxOk(html); if (se) throw se;
    if (!LZ) throw new Error('Update-Komponente fehlt. Update abgebrochen.');
    ls.del(K_PREV);
    if (!ls.set(K_PREV, cur() + '|' + LZ.compressToUTF16(cleanHtml()))) { ls.del(K_PREV); throw new Error('Zu wenig Speicher im Browser, um das Update vorzubereiten.'); }
    if (!ls.set(K_NEXT, String(j.version) + '|' + LZ.compressToUTF16(html))) { ls.del(K_NEXT); throw new Error('Zu wenig Speicher im Browser, um das Update vorzubereiten.'); }
    ls.set(K_TRY, String(j.version));
    setTimeout(() => location.reload(), 60);
  }
  function restorePrev() {
    const s = ls.get(K_PREV);
    if (!s) throw new Error('Die vorherige Version ist nicht gespeichert.');
    if (!ls.set(K_NEXT, s)) throw new Error('Zu wenig Speicher im Browser.');
    ls.del(K_PREV); ls.del(K_TRY);
    setTimeout(() => location.reload(), 60);
  }
  function failBox(msg) {
    if (document.getElementById('updFail')) return;
    const d = document.createElement('div'); d.id = 'updFail';
    d.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);max-width:92vw;background:#fff;border:1px solid #e5b4b4;border-left:4px solid #c0392b;border-radius:8px;box-shadow:0 8px 30px rgba(0,0,0,.18);padding:14px 16px;font:14px/1.45 system-ui,sans-serif;color:#222;z-index:99999;display:flex;gap:12px;align-items:center;flex-wrap:wrap';
    const t = document.createElement('div'); t.style.cssText = 'flex:1;min-width:200px'; t.innerHTML = '<b>Die neue Version hat ein Problem gemeldet.</b><br><span style="color:#666;font-size:12.5px"></span>';
    t.querySelector('span').textContent = String(msg || '').slice(0, 200);
    const b = document.createElement('button'); b.textContent = 'Vorherige Version wiederherstellen';
    b.style.cssText = 'background:#005C59;color:#fff;border:0;border-radius:6px;padding:8px 12px;font:600 13px system-ui,sans-serif;cursor:pointer';
    b.onclick = () => { try { restorePrev(); b.textContent = 'Wird wiederhergestellt …'; } catch (e) { t.querySelector('span').textContent = e.message; } };
    const x = document.createElement('button'); x.textContent = '×'; x.title = 'Schliessen';
    x.style.cssText = 'background:none;border:0;font-size:20px;cursor:pointer;color:#888'; x.onclick = () => d.remove();
    d.append(t, b, x); (document.body || document.documentElement).appendChild(d);
  }
  function updTrying() { try { return localStorage.getItem(K_TRY); } catch (e) { return null; } }
  /* Version der Programmdatei, die gerade geladen wurde (nach document.write = laufende Version) */
  function bootFileVer() { return BOOT_FROM || FILE_VER || cur(); }

  window.UPDATER = {
    check, install, restorePrev, cmp, ver: cur, repo: REPO,
    autoEnabled() { try { return localStorage.getItem(K_AUTO) !== '0'; } catch (e) { return true; } },
    setAuto(on) { try { localStorage.setItem(K_AUTO, on ? '1' : '0'); } catch (e) { } },
    lastCheck() { try { return Number(localStorage.getItem(K_LAST) || 0); } catch (e) { return 0; } },
    fileVer: bootFileVer,
    /* laufende Version ist neuer als die Programmdatei -> die Datei auf dem PC lohnt sich zu aktualisieren */
    fileOutdated() { const f = bootFileVer(); return !!f && cmp(cur(), f) > 0; },
    currentHtml: cleanHtml,
    installedVer() { try { const a = splitInst(ls.get(K_INST))[0], b = splitInst(ls.get(K_NEXT))[0]; return cmp(b, a) > 0 ? b : a; } catch (e) { return ''; } },
    /* von der App nach erfolgreichem Start aufgerufen */
    /* verzögert ausführen: init() läuft noch innerhalb der IIFE, in der APP_VERSION nur lokal bekannt ist;
       so wird der Start nicht durch die Komprimierung gebremst und das fertig aufgebaute Dokument gesichert */
    ok() { window.__zbUpdAppOk = 1; const ver = window.__UPDATING || ''; if (updTrying()) { try { localStorage.removeItem(K_TRY); } catch (e) { } } setTimeout(() => { try { persistInstalled(ver); } catch (e) { window.__zbInstErr = String(e && (e.stack || e.message || e)); } }, 150); },
    trying: updTrying
  };

  /* Feste Referenz für die App: ältere Programmdateien überschreiben sonst beim Start ihr UPDATER-Objekt. */
  window.__zbUpdOk = window.UPDATER.ok;

  /* Nach einem Update läuft im selben Fenster weiterhin die 30-s-Startkontrolle der Vorgängerversion
     (der Browser führt den Rest der älteren Programmdatei nach dem Ersetzen zu Ende aus). Sie kennt nur
     das frühere UPDATER-Objekt und würde deshalb nach 30 s fälschlich «nicht gestartet» melden, obwohl
     diese Version läuft. Deshalb: eigene Kontrolle einrichten und eine solche falsche Meldung nach
     30 s wieder zurücknehmen, sobald die App sich gemeldet hat (ok()). Ältere Programmdateien, die bereits
     __zbUpdAppOk prüfen, zeigen die Meldung von Anfang an nicht mehr. */
  if (updTrying()) {
    let nok = false;
    const nOrigOk = window.UPDATER.ok;
    const nOk = () => { nok = true; try { clearTimeout(nft); } catch (e) { } const b = document.getElementById('updFail'); if (b) b.remove(); nOrigOk(); };
    const nft = setTimeout(() => { if (!nok) failBox('Die Oberfläche ist nach dem Update nicht gestartet.'); }, 30000);
    window.addEventListener('error', e => { if (!nok) failBox(e.message); }, true);
    window.addEventListener('unhandledrejection', e => { if (!nok) failBox(e.reason && (e.reason.message || e.reason)); });
    window.UPDATER.ok = nOk; window.__zbUpdOk = nOk;
    setTimeout(() => {
      if (!nok) return;                       // App läuft -> eine Meldung «nicht gestartet» der Vorgängerversion zurücknehmen
      const b = document.getElementById('updFail');
      if (b && /nicht gestartet/.test(b.textContent || '') && !/fehlerhaft|Syntaxfehler|Error|ReferenceError|TypeError/i.test(b.textContent || '')) b.remove();
    }, 30500);
  }


  /* Wurden wir aus einer gespeicherten Kopie gestartet, läuft im selben Kontext noch der Rest des älteren
     Bootloaders weiter. Ältere Programmdateien (vor 1.0.10) setzen danach ihr eigenes UPDATER-Objekt und
     würden damit dieses Modul überschreiben. Deshalb das eigene Objekt kurz wiederherstellen und die
     installierte Version unabhängig von ok() sicher speichern. */
  if (window.__UPDATING) {
    const MINE = window.UPDATER;
    /* Reste der älteren Programmdatei hinter dem Endmarker entfernen (verändert die Anzeige nicht, die App steht davor) */
    setTimeout(() => dropRest(), 0); setTimeout(() => dropRest(), 1200);
    const heal = n => { if (window.UPDATER !== MINE) window.UPDATER = MINE; if (n < 12) setTimeout(() => heal(n + 1), n < 3 ? 0 : 25); };
    setTimeout(() => heal(0), 0);
    /* nur speichern, wenn die neue Version wirklich gestartet ist (ok() hat K_TRY entfernt); bei einem Fehler wird nicht gespeichert */
    setTimeout(() => { if (updTrying()) return; try { persistInstalled(window.__UPDATING); } catch (e) { window.__zbInstErr = String(e && (e.stack || e.message || e)); } }, 450);
  }

  if (updTrying()) {
    let oks = false, ftimer = 0;
    window.addEventListener('error', e => { if (!oks && !window.__zbUpdAppOk) failBox(e.message); }, true);
    window.addEventListener('unhandledrejection', e => { if (!oks && !window.__zbUpdAppOk) failBox(e.reason && (e.reason.message || e.reason)); });
    /* Erkannt wird nur, ob die Programme selbst starten – nicht, wie lange das Laden der Excel-Datei dauert. */
    ftimer = setTimeout(() => { if (!oks && !window.__zbUpdAppOk) failBox('Die Oberfläche ist nach dem Update nicht gestartet.'); }, 30000);
    const origOk = window.UPDATER.ok;
    window.UPDATER.ok = () => {
      oks = true; try { clearTimeout(ftimer); } catch (e) { }
      const b = document.getElementById('updFail'); if (b) b.remove(); // Meldung war vorschnell, App läuft
      origOk();
    };
  }
})();
