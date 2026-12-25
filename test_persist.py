"""Tests für v1.0.19:
   1) Update bleibt nach dem Schliessen des Tools erhalten (persistentes Chrome-Profil, Datei = alte Version)
   2) Programmdatei-Version / fileOutdated / currentHtml
   3) Kein weisser Speichern-Knopf mehr unten links
   4) Speicherort der Datenbank (Anzeige, Speichern in Excel)
   5) Bestellungen: eindeutige Knöpfe Bestellung / Ausgabe
   6) Mitarbeiterprofil: nur hinterlegte Grössen + Umschalter
"""
import asyncio, hashlib, json, pathlib, re, shutil, subprocess, sys, base64, openpyxl
from playwright.async_api import async_playwright

D = pathlib.Path('/home/ubuntu/kleider')
DIST = D / 'dist' / 'Arbeitskleider-Tool.html'
DB = pathlib.Path('/home/ubuntu/Arbeitskleider-Datenbank.xlsx')
OUT = D / 'testout'
OUT.mkdir(exist_ok=True)
PROFILE = OUT / 'profil_test'
subprocess.run([sys.executable, str(D / 'build.py'), '--public'], capture_output=True, check=True)
ORIG = DIST.read_text(encoding='utf-8')
BASE_VER = re.search(r"APP_VERSION = '([^']+)'", ORIG).group(1)
assert BASE_VER == '1.0.19', BASE_VER
res = {}


def build(ver):
    core_txt = (D / 'core.js').read_text()
    bak = D / 'core.js.bak'; bak.write_text(core_txt)
    (D / 'core.js').write_text(re.sub(r"APP_VERSION\s*=\s*'[^']+'", f"APP_VERSION = '{ver}'", core_txt))
    try:
        subprocess.run([sys.executable, str(D / 'build.py'), '--public'], capture_output=True, check=True)
    finally:
        (D / 'core.js').write_text(bak.read_text()); bak.unlink()
    return DIST.read_text(encoding='utf-8')


def vjson(ver, html):
    return json.dumps({'version': ver, 'datum': '2026-12-24', 'datei': 'Arbeitskleider-Tool.html',
                       'sha256': hashlib.sha256(html.encode('utf-8')).hexdigest(), 'notizen': ['Test ' + ver]})


RAW = 'https://raw.githubusercontent.com/retoalehmann-crypto/arbeitskleider-tool/main/'


class Mock:
    def __init__(self, html, ver): self.html, self.json = html, vjson(ver, html)
    async def handle(self, route, req):
        u = req.url
        if u.startswith(RAW + 'version.json'): await route.fulfill(status=200, body=self.json, headers={'access-control-allow-origin': '*'})
        elif u.startswith(RAW + 'Arbeitskleider-Tool.html'): await route.fulfill(status=200, body=self.html, headers={'access-control-allow-origin': '*'})
        else: await route.continue_()


H11 = build('1.0.20')
H12 = build('1.0.21')
DIST.write_text(ORIG, encoding='utf-8')
F_ORIG = D / 'testout' / 'datei_1.0.10.html'; F_ORIG.write_text(subprocess.check_output(['git', 'show', 'aad82e2:Arbeitskleider-Tool.html'], cwd=D).decode('utf-8'), encoding='utf-8')
F_11 = D / 'testout' / 'datei_1.0.20.html'; F_11.write_text(H11, encoding='utf-8')
F_12 = D / 'testout' / 'datei_1.0.21.html'; F_12.write_text(H12, encoding='utf-8')


async def start(p, file, mock=None):
    if PROFILE.exists(): shutil.rmtree(PROFILE)
    ctx = await p.chromium.launch_persistent_context(str(PROFILE), viewport={'width': 1360, 'height': 900})
    await ctx.add_init_script('window.__zbNoLock = true;')
    pg = ctx.pages[0] if ctx.pages else await ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    if mock: await pg.route('https://raw.githubusercontent.com/**', mock.handle)
    await pg.goto('file://' + str(file), wait_until='commit'); await pg.wait_for_timeout(900)
    if await pg.locator('[data-act=welcome-new]').count():
        await pg.click('[data-act=welcome-new]'); await pg.wait_for_timeout(500)
    return ctx, pg, errs


async def reopen(p, ctx, file, mock=None):
    """Profil bleibt erhalten (wie Schliessen + erneut öffnen über Desktop-Verknüpfung)"""
    await ctx.close()
    ctx = await p.chromium.launch_persistent_context(str(PROFILE), viewport={'width': 1360, 'height': 900})
    await ctx.add_init_script('window.__zbNoLock = true;')
    pg = ctx.pages[0] if ctx.pages else await ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    if mock: await pg.route('https://raw.githubusercontent.com/**', mock.handle)
    await pg.goto('file://' + str(file), wait_until='commit'); await pg.wait_for_timeout(900)
    return ctx, pg, errs


async def wait_ver(pg, want, timeout=25):
    import time
    t0 = time.time()
    while time.time() - t0 < timeout:
        await pg.wait_for_timeout(400)
        try:
            if await pg.evaluate('typeof APP_VERSION!=="undefined"?APP_VERSION:"?"') == want: await pg.wait_for_timeout(1600); return True
        except Exception: pass
    return False


async def main():
    async with async_playwright() as p:
        # ---------- 1) Update bleibt nach Schliessen erhalten (Datei = echte v1.0.10 ohne eigene Speicherung) ----------
        m = Mock(ORIG, '1.0.19')
        ctx, pg, errs = await start(p, F_ORIG, m)
        v0 = await pg.evaluate('APP_VERSION')
        await pg.click('.side-foot [data-act=upd-check]'); await pg.wait_for_timeout(2500)
        if await pg.locator('[data-act=upd-install]').count():
            await pg.click('[data-act=upd-install]')
        await wait_ver(pg, '1.0.19')
        v1 = await pg.evaluate('APP_VERSION')
        inst = await pg.evaluate("()=>({diag:window.__zbInstInfo||null, inst:!!localStorage.getItem('zb_akl_updinst'), nxt:!!localStorage.getItem('zb_akl_updnext'), idb:!!window.indexedDB})")
        await ctx.close()
        # erneut öffnen mit ALTER Datei (Desktop-Verknüpfung) – ohne Mock (offline)
        ctx = await p.chromium.launch_persistent_context(str(PROFILE), viewport={'width': 1360, 'height': 900})
        await ctx.add_init_script('window.__zbNoLock = true;')
        pg = ctx.pages[0] if ctx.pages else await ctx.new_page()
        e2 = []; pg.on('pageerror', lambda e: e2.append(str(e)))
        await pg.goto('file://' + str(F_ORIG), wait_until='commit'); await pg.wait_for_timeout(1200)
        v2 = await pg.evaluate('APP_VERSION')
        fv = await pg.evaluate('UPDATER.fileVer()')
        fo = await pg.evaluate('UPDATER.fileOutdated()')
        cur = await pg.evaluate("()=>UPDATER.currentHtml().indexOf('zb-version\" content=\"1.0.19')>=0")
        res['1 update'] = v0 == '1.0.10' and v1 == '1.0.19' and inst['nxt']
        res['1 nach schliessen 1.0.19'] = v2 == '1.0.19' and not e2
        res['1 dateiversion/outdated'] = fv == '1.0.10' and fo is True and cur
        print('1:', v0, v1, 'inst:', inst, '-> nach Neustart mit Datei 1.0.10:', v2, 'Dateiver:', fv, 'veraltet:', fo, 'currentHtml 1.0.19:', cur, e2)
        # Update-Karte zeigt Hinweis + Knopf
        await pg.click('[data-act=nav][data-v=daten]'); await pg.wait_for_timeout(400)
        karte = await pg.locator('#updCard').inner_text()
        res['1 hinweis'] = 'Programmdatei auf dem PC aktualisieren' in karte and 'älter' in karte
        if not res['1 hinweis']: print('KARTE:', karte[:400])
        await pg.screenshot(path=str(OUT / 'p10_updcard.png'), full_page=True)
        await ctx.close()
        # ---------- 2) Datei ersetzt (1.0.20) -> Datei gewinnt, installierte Kopie entfernt ----------
        ctx, pg, errs = await reopen(p, ctx, F_11)
        v3 = await pg.evaluate('APP_VERSION')
        k3 = await pg.evaluate("()=>[localStorage.getItem('zb_akl_updinst'),localStorage.getItem('zb_akl_updnext')]")
        await ctx.close()
        ctx, pg, errs = await reopen(p, ctx, F_12)
        v4 = await pg.evaluate('APP_VERSION')
        res['2 datei ersetzt'] = v3 == '1.0.20' and k3 == [None, None] and v4 == '1.0.21' and not errs
        print('2: Datei 1.0.20 ->', v3, 'K_INST/K_NEXT entfernt:', k3, 'Datei 1.0.21 ->', v4, errs)
        # ---------- 3) Datei 1.0.20 + Update auf 1.0.21 -> dauerhaft ----------
        m = Mock(H12, '1.0.21')
        ctx, pg, errs = await reopen(p, ctx, F_11, m)
        await pg.click('.side-foot [data-act=upd-check]'); await pg.wait_for_timeout(2500)
        if await pg.locator('[data-act=upd-install]').count(): await pg.click('[data-act=upd-install]')
        await wait_ver(pg, '1.0.21'); v5 = await pg.evaluate('APP_VERSION')
        ctx, pg, errs = await reopen(p, ctx, F_11)
        v6 = await pg.evaluate('APP_VERSION')
        res['3 dauerhaft'] = v5 == '1.0.21' and v6 == '1.0.21' and not errs
        print('3: Update 1.0.20->', v5, 'nach Neustart mit Datei 1.0.20:', v6, errs)

        # ---------- 4) UI-Prüfungen mit echten Daten ----------
        db_b64 = base64.b64encode(DB.read_bytes()).decode('ascii')
        info = await pg.evaluate('''async (b64) => {
            const bin = atob(b64); const buf = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
            S = await importWorkbook(buf.buffer);
            return { ma: S.mitarbeiter.length, art: S.artikel.length };
        }''', db_b64)
        await pg.wait_for_timeout(300)
        btn = await pg.locator('#btnSave').count()
        res['4 kein weisser knopf'] = btn == 0
        print('4: #btnSave vorhanden:', btn, info)
        # Speicherort
        await pg.click('[data-act=nav][data-v=daten]'); await pg.wait_for_timeout(300)
        feld = await pg.locator('#fOrt').count()
        await pg.evaluate("()=>{S.meta.org.speicherort='D:\\\\Kleider\\\\Testordner';}"); await pg.wait_for_timeout(300)
        ort = await pg.evaluate("S.meta.org.speicherort")
        card = await pg.locator('#content .card').first.inner_text()
        exp_b64 = await pg.evaluate('''async () => {
            const buf = await exportWorkbookWithOrg(S); const u = new Uint8Array(buf); let s = '';
            for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192));
            return btoa(s);
        }''')
        tmp = OUT / 'p10_export.xlsx'; tmp.write_bytes(base64.b64decode(exp_b64))
        wb = openpyxl.load_workbook(tmp, data_only=True); ov = wb['Übersicht']
        vals = [str(ov.cell(r, c).value or '') for r in range(1, ov.max_row + 1) for c in (1, 2)]
        re_ort = await pg.evaluate('''async (b64) => {
            const bin = atob(b64); const buf = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
            const s2 = await importWorkbook(buf.buffer); return s2.meta.org.speicherort;
        }''', exp_b64)
        res['5 speicherort'] = ort == 'D:\\Kleider\\Testordner' and 'Tool-Ordner' in card and 'gleichen Ordner' in card and feld == 1 and 'Speicherort (Ordner)' in vals and re_ort == ort
        print('5: Speicherort gespeichert:', ort, '| Karte Tool-Ordner:', 'Tool-Ordner' in card, '| Ortsfeld (ohne Ordnerwahl) da:', feld == 1, '| in Excel:', 'Speicherort (Ordner)' in vals, '| Reload:', re_ort)
        await pg.screenshot(path=str(OUT / 'p10_daten.png'), full_page=True)

        # Bestellungen: drei Testbestellungen
        await pg.evaluate('''() => {
            const m = S.mitarbeiter[0]; const heute = '2026-12-24';
            S.bestellungen.push({ nr: 'AK-TEST-A', datum: heute, status: 'offen', notiz: 'Mix', geliefertAm: '' });
            S.bestellungen.push({ nr: 'AK-TEST-B', datum: heute, status: 'erledigt', notiz: 'nur Lager', geliefertAm: '' });
            S.bestellungen.push({ nr: 'AK-TEST-C', datum: heute, status: 'offen', notiz: 'Lagerauffüllung', geliefertAm: '' });
            S.positionen.push({ nr: 'AK-TEST-A', datum: heute, mid: m.id, name: maName(m), aid: 'A-01', g: 'M', l: '', menge: 5, ausLager: 2, bestellt: 3, geliefert: 0, ausgabeAm: '', vermerk: '' });
            S.positionen.push({ nr: 'AK-TEST-B', datum: heute, mid: m.id, name: maName(m), aid: 'A-22', g: '52', l: '', menge: 1, ausLager: 1, bestellt: 0, geliefert: 0, ausgabeAm: heute, vermerk: '' });
            S.positionen.push({ nr: 'AK-TEST-C', datum: heute, mid: LAGER_MID, name: 'Lagerbestand', aid: 'A-01', g: 'L', l: '', menge: 5, ausLager: 0, bestellt: 5, geliefert: 0, ausgabeAm: '', vermerk: '' });
            go('bestellungen');
        }''')
        await pg.wait_for_timeout(400)
        acts = {}
        for nr in ['AK-TEST-A', 'AK-TEST-B', 'AK-TEST-C']:
            row = pg.locator(f'tr[data-id="{nr}"]')
            acts[nr] = await row.evaluate("r=>Array.from(r.querySelectorAll('td.actions [data-act]')).map(b=>b.dataset.act)")
        res['6 bestellungen knöpfe'] = acts['AK-TEST-A'] == ['pdf-best', 'pdf-aus'] and acts['AK-TEST-B'] == ['pdf-aus'] and acts['AK-TEST-C'] == ['pdf-best']
        print('6: Knöpfe:', acts)
        await pg.locator('tr[data-id="AK-TEST-A"]').screenshot(path=str(OUT / 'p10_best_row.png'))

        # Mitarbeiterprofil: nur hinterlegte Grössen
        await pg.evaluate("() => { const m = S.mitarbeiter.find(x => Object.keys(x.groessen||{}).length >= 3); go('ma-detail', m.id); }")
        await pg.wait_for_timeout(400)
        n1 = await pg.evaluate("() => document.querySelectorAll('#content table')[0].querySelectorAll('tbody tr').length")
        mit = await pg.evaluate("() => { const id = route.param; const m = MA(id); return S.artikel.filter(a => a.aktiv !== false && m.groessen[a.id] && m.groessen[a.id].g).length; }")
        await pg.click('[data-act=ma-alle-toggle]'); await pg.wait_for_timeout(300)
        n2 = await pg.evaluate("() => document.querySelectorAll('#content table')[0].querySelectorAll('tbody tr').length")
        res['7 mitarbeiterprofil'] = n1 == mit and n2 > n1
        print('7: Profil-Zeilen nur hinterlegte:', n1, '= erwartet', mit, '| alle:', n2)
        await pg.screenshot(path=str(OUT / 'p10_profil.png'), full_page=True)
        errs_all = errs
        res['8 keine fehler'] = not errs_all
        await ctx.close()
    for k, v in res.items(): print(('OK   ' if v else 'FEHL ') + k)
    print('ERGEBNIS:', 'ALLE OK' if all(res.values()) else 'FEHLER')


asyncio.run(main())
