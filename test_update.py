import asyncio, hashlib, json, pathlib, subprocess, re, sys
from playwright.async_api import async_playwright

D = pathlib.Path('/home/ubuntu/kleider')
FILE = 'file://' + str(D / 'dist' / 'Arbeitskleider-Tool.html')
RAW = 'https://raw.githubusercontent.com/retoalehmann-crypto/arbeitskleider-tool/main/'
subprocess.run([sys.executable, str(D / 'build.py'), '--public'], capture_output=True, check=True)
ORIG = (D / 'dist' / 'Arbeitskleider-Tool.html').read_text(encoding='utf-8')
res = {}

def build(ver, fehler_in_core=False):
    core = re.sub(r"APP_VERSION\s*=\s*'[^']+'", f"APP_VERSION = '{ver}'", (D / 'core.js').read_text())
    if fehler_in_core:
        core = "window.__boom = notDefinedVariable.x;\n" + core
    (D / 'core.js.bak').write_text((D / 'core.js').read_text())
    (D / 'core.js').write_text(core)
    try:
        subprocess.run([sys.executable, str(D / 'build.py'), '--public'], capture_output=True, check=True)
    finally:
        (D / 'core.js').write_text((D / 'core.js.bak').read_text()); (D / 'core.js.bak').unlink()
    return (D / 'dist' / 'Arbeitskleider-Tool.html').read_text(encoding='utf-8')

def vjson(ver, html):
    return json.dumps({'version': ver, 'datum': '2026-12-25', 'datei': 'Arbeitskleider-Tool.html',
                       'sha256': hashlib.sha256(html.encode('utf-8')).hexdigest(), 'notizen': ['Teständerung ' + ver]})

class Mock:
    def __init__(self): self.html = None; self.json = None; self.block = False
    async def handle(self, route, req):
        u = req.url
        if u.startswith(RAW + 'version.json'): await route.fulfill(status=200, body=self.json, headers={'access-control-allow-origin': '*'})
        elif u.startswith(RAW + 'Arbeitskleider-Tool.html'): await route.fulfill(status=200, body=self.html, headers={'access-control-allow-origin': '*'})
        else: await route.continue_()

async def open_app(p, base, mock):
    (D / 'dist' / 'Arbeitskleider-Tool.html').write_text(base, encoding='utf-8')
    b = await p.chromium.launch()
    b = await b.new_context(viewport={'width': 1280, 'height': 800}); await b.add_init_script('window.__zbNoLock = true;')
    pg = await b.new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    if mock: await pg.route('https://raw.githubusercontent.com/**', mock.handle)
    await pg.goto(FILE); await pg.wait_for_timeout(800)
    if await pg.locator('[data-act=welcome-new]').count():
        await pg.click('[data-act=welcome-new]'); await pg.wait_for_timeout(500)
    return b, pg, errs

async def clear_toasts(pg): await pg.evaluate("()=>document.querySelectorAll('.toast').forEach(t=>t.remove())")
async def toasts(pg): return await pg.locator('.toast').all_inner_texts()

async def wait_ver(pg, want, timeout=25):
    import time
    t0 = time.time()
    while time.time() - t0 < timeout:
        await pg.wait_for_timeout(400)
        try:
            if await pg.evaluate('typeof APP_VERSION!=="undefined"?APP_VERSION:"?"') == want: await pg.wait_for_timeout(600); return True
        except Exception: pass
    return False

async def check(pg):
    try: await pg.wait_for_selector('.modal-h h3', timeout=4500)
    except Exception:
        await clear_toasts(pg); await pg.click('.side-foot [data-act=upd-check]', timeout=8000); await pg.wait_for_timeout(2000)

async def main():
    async with async_playwright() as p:
        # 1) Echter Abruf vom GitHub
        b, pg, errs = await open_app(p, ORIG, None)
        await check(pg)
        t = await toasts(pg); ver = re.search(r"APP_VERSION = '([^']+)'", ORIG).group(1)
        res['1 echt'] = any(f'neuste Version ({ver})' in x for x in t)
        print('1 echt:', t, errs)
        await pg.evaluate("()=>{S.mitarbeiter.push({id:'M-TEST',nachname:'Test',vorname:'Update',status:'aktiv',groessen:{}});persistLocal();}")
        await b.close()
        # 2) Zwei Updates hintereinander 1.0.13 -> 1.0.20 -> 1.0.21
        m = Mock()
        h1 = build('1.0.20'); m.html, m.json = h1, vjson('1.0.20', h1)
        b, pg, errs = await open_app(p, ORIG, m)
        await pg.evaluate("()=>{S.mitarbeiter.push({id:'M-TEST',nachname:'Test',vorname:'Update',status:'aktiv',groessen:{}});persistLocal();}")
        await check(pg)
        res['2 dialog'] = await pg.locator('.modal-h h3').all_inner_texts()
        await pg.click('[data-act=upd-install]'); await wait_ver(pg, '1.0.20')
        v1 = await pg.evaluate('APP_VERSION'); e1 = list(errs)
        res['2 start sofort'] = await pg.evaluate("()=>localStorage.getItem('zb_akl_updtry')===null")
        await pg.wait_for_timeout(31000)
        box1 = await pg.locator('#updFail').count()
        res['2 keine falsche meldung nach 30 s'] = box1 == 0
        print('2 nach 30 s: Fail-Box', box1, errs)
        h2 = build('1.0.21'); m.html, m.json = h2, vjson('1.0.21', h2)
        await check(pg); await pg.click('[data-act=upd-install]'); await wait_ver(pg, '1.0.21')
        v2 = await pg.evaluate('APP_VERSION')
        ma = await pg.evaluate("()=>S.mitarbeiter.some(m=>m.id==='M-TEST')")
        await clear_toasts(pg); await check(pg)
        t2 = await toasts(pg)
        box2 = await pg.locator('#updFail').count()
        res['2 zwei updates'] = (v1 == '1.0.20' and v2 == '1.0.21' and ma and not e1 and not errs and len(t2) == 1 and 'neuste' in t2[0] and box2 == 0)
        print('2:', v1, v2, 'Mitarbeiter:', ma, 'Fehler:', e1 + errs, 'Toasts nach Klick:', t2)
        await pg.screenshot(path=str(D / 'testout' / 'upd_neu.png'))
        await b.close()
        # 3) Falsche Prüfsumme -> nicht installiert
        jb = json.loads(m.json); jb['version'] = '1.0.22'; jb['sha256'] = '0' * 64
        b, pg, errs = await open_app(p, h2, m); m.html, m.json = h1, json.dumps(jb)
        await check(pg); await clear_toasts(pg); await pg.click('[data-act=upd-install]')
        for _ in range(40):
            await pg.wait_for_timeout(500)
            if any('Prüfsumme' in x for x in await toasts(pg)): break
        t3 = await toasts(pg); v3 = await pg.evaluate('APP_VERSION')
        res['3 pruefsumme'] = v3 == '1.0.21' and any('Prüfsumme' in x for x in t3)
        print('3:', v3, t3)
        await b.close()
        # 4) Version startet nicht -> Fehlerbox -> Wiederherstellen
        h4 = build('1.0.23', fehler_in_core=True)
        b, pg, errs = await open_app(p, h2, m); m.html, m.json = h4, vjson('1.0.23', h4)
        await check(pg); await pg.click('[data-act=upd-install]'); await pg.wait_for_timeout(6000)
        box = await pg.locator('#updFail').count()
        await pg.screenshot(path=str(D / 'testout' / 'upd_fail.png'))
        await pg.click('#updFail button'); await wait_ver(pg, '1.0.21', 15)
        v4 = await pg.evaluate('typeof APP_VERSION!=="undefined"?APP_VERSION:"?"')
        res['4 wiederherstellen'] = box == 1 and v4 == '1.0.21'
        print('4:', 'Fehlerbox', box, 'wiederhergestellt', v4, 'Fehlerbox danach', await pg.locator('#updFail').count())
        await b.close()
    (D / 'dist' / 'Arbeitskleider-Tool.html').write_text(ORIG, encoding='utf-8')
    for k, v in res.items(): print(('OK   ' if v else 'FEHL ') + k, v)
    print('ERGEBNIS:', 'ALLE OK' if all(res.values()) else 'FEHLER')

asyncio.run(main())
