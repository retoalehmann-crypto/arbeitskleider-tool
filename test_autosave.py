"""Test v1.0.16 – Automatisches Speichern (jede Minute, hier 1,5 s) und Warnung bei zweitem Fenster.
Ordner wird mit einem Fake-Ordner (showDirectoryPicker-Shim) simuliert, mit Schreibzähler und
simulierter Fremdänderung. Enthält keine Personen- oder Artikeldaten."""
import asyncio, pathlib, shutil, subprocess, sys
from playwright.async_api import async_playwright

D = pathlib.Path('/home/ubuntu/kleider')
subprocess.run([sys.executable, str(D / 'build.py'), '--public'], capture_output=True, check=True)
FILE = 'file://' + str(D / 'dist' / 'Arbeitskleider-Tool.html')
PROF = D / 'testout' / 'profil_autosave'
res = {}

SHIM = """(() => {
  /* Fake-Ordner in IndexedDB: beide Fenster sehen denselben Ordner. */
  const dbp = () => new Promise((res, rej) => { const r = indexedDB.open('shimfs', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const get = k => dbp().then(d => new Promise((res, rej) => { const r = d.transaction('f').objectStore('f').get(k); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
  const put = (k, v) => dbp().then(d => new Promise((res, rej) => { const t = d.transaction('f', 'readwrite'); t.objectStore('f').put(v, k); t.oncomplete = () => res(); t.onerror = () => rej(t.error); }));
  const names = () => dbp().then(d => new Promise((res, rej) => { const r = d.transaction('f').objectStore('f').getAllKeys(); r.onsuccess = () => res(r.result.map(String).filter(k => k.startsWith('f:'))); r.onerror = () => rej(r.error); }));
  window.__writes = async () => (await get('w')) || 0; window.__files = async () => (await names()).map(k => k.slice(2));
  window.__fakeTouch = async () => { const mt = Math.max(Date.now(), ((await get('mt')) || 0) + 5000); await put('mt', mt); const c = await get('f:Arbeitskleider-Datenbank.xlsx'); if (c) { c.t = mt; await put('f:Arbeitskleider-Datenbank.xlsx', c); } };
  const perm = { queryPermission: async () => 'granted', requestPermission: async () => 'granted' };
  const mkFile = n => Object.assign({ kind: 'file', name: n }, perm, {
    getFile: async () => { const c = await get('f:' + n); return { name: n, size: c.b.byteLength, lastModified: c.t, arrayBuffer: async () => c.b.slice(0) }; },
    createWritable: async () => { const parts = []; return { write: async x => { parts.push(x); }, close: async () => { const ab = await new Blob(parts).arrayBuffer(); const mt = Math.max(Date.now(), ((await get('mt')) || 0) + 1); await put('mt', mt); await put('f:' + n, { b: ab, t: mt }); await put('w', ((await get('w')) || 0) + 1); } }; }
  });
  const dir = Object.assign({ kind: 'directory', name: 'Arbeitskleider' }, perm, {
    getFileHandle: async (n, o) => { if (!(await get('f:' + n)) && !(o && o.create)) { const e = new Error('not found'); e.name = 'NotFoundError'; throw e; } return mkFile(n); },
    entries: async function* () { for (const n of await names()) yield [n.slice(2), mkFile(n.slice(2))]; },
    keys: async function* () { for (const n of await names()) yield n.slice(2); }
  });
  window.showDirectoryPicker = async () => dir;
})();"""


async def newpage(ctx, log):
    pg = ctx.pages[0] if ctx.pages else await ctx.new_page()
    pg.on('pageerror', lambda e: log.append(str(e)))
    await pg.goto(FILE, wait_until='load'); await pg.wait_for_timeout(1200)
    return pg


async def connect(pg):
    if await pg.locator('#dbSperre [data-act=db-folder]').count():
        await pg.click('#dbSperre [data-act=db-folder]'); await pg.wait_for_timeout(1500)
        if await pg.locator('.modal-bg .modal-f .btn.primary').count():
            await pg.click('.modal-bg .modal-f .btn.primary'); await pg.wait_for_timeout(1500)
        return
    if await pg.locator('[data-act=welcome-folder]').count():
        await pg.click('[data-act=welcome-folder]'); await pg.wait_for_timeout(900)
        if await pg.locator('.modal-bg .modal-f .btn.primary').count():
            await pg.click('.modal-bg .modal-f .btn.primary'); await pg.wait_for_timeout(1500)
    else:
        # Normale Ansicht (Daten aus dem Browser) -> Ordner über «Daten & Excel» verbinden
        if not await pg.evaluate('()=>!!fileHandle'):
            await pg.evaluate("()=>go('daten')"); await pg.wait_for_timeout(400)
            await pg.click('[data-act=db-folder]'); await pg.wait_for_timeout(1800)
            if await pg.locator('.modal-bg .modal-f .btn.primary').count():
                await pg.click('.modal-bg .modal-f .btn.primary'); await pg.wait_for_timeout(1500)


async def main():
    async with async_playwright() as p:
        if PROF.exists(): shutil.rmtree(PROF)
        ctx = await p.chromium.launch_persistent_context(str(PROF), viewport={'width': 1280, 'height': 860})
        await ctx.add_init_script('window.__zbAutoSaveMs = 1500;')
        await ctx.add_init_script(SHIM)
        log = []
        pg = await newpage(ctx, log)
        await connect(pg)
        st = await pg.evaluate("async()=>({ver:APP_VERSION, fh:!!fileHandle, w:await window.__writes(), files:await window.__files()})")
        print('start', st)
        res['start'] = st['ver'] == '1.0.19' and st['fh'] and st['w'] >= 1
        # 1) Änderung -> automatisch gespeichert, ohne Toast
        await pg.evaluate("()=>{S.artikel.push({id:'A-T1',name:'Testartikel',code:'T1',kategorie:'Test',schnitt:'',typ:'textil',groessen:'S,M',aktiv:true,mindest:{}}); commit('Teständerung');}")
        w0 = await pg.evaluate('window.__writes()')
        await pg.evaluate("()=>document.querySelectorAll('.toast').forEach(t=>t.remove())")
        await pg.wait_for_timeout(2600)
        r1 = await pg.evaluate("async()=>({w:await window.__writes(), dirty, toasts:[...document.querySelectorAll('.toast')].map(t=>t.textContent), top:document.querySelector('#saveState').innerText})")
        print('1 autosave', w0, r1)
        res['1 autosave'] = r1['w'] == w0 + 1 and r1['dirty'] is False and not r1['toasts'] and 'automatisch gespeichert' in r1['top']
        # 2) keine Änderung -> kein weiterer Schreibvorgang
        await pg.wait_for_timeout(3400)
        w2 = await pg.evaluate('window.__writes()')
        res['2 keine aenderung'] = w2 == r1['w']
        print('2 ohne änderung', w2)
        # 3) Fremdänderung -> Autosave pausiert, Warnung einmal
        await pg.evaluate("()=>{window.__fakeTouch(); S.artikel[0].name='Testartikel 2'; commit('Teständerung');}")
        await pg.wait_for_timeout(2600)
        r3 = await pg.evaluate("async()=>({w:await window.__writes(), n:[...document.querySelectorAll('.toast')].length, warn:[...document.querySelectorAll('.toast')].some(t=>/anderen Ort geändert/.test(t.textContent)), dirty})")
        await pg.wait_for_timeout(2000)
        r3b = await pg.evaluate("()=>[...document.querySelectorAll('.toast')].filter(t=>/anderen Ort geändert/.test(t.textContent)).length")
        print('3 fremd', r3, r3b)
        res['3 fremd pausiert'] = r3['w'] == w2 and r3['warn'] and r3b <= 1 and r3['dirty'] is True
        # 4) manuelles Speichern fragt nach
        await pg.click('#btnSaveTop'); await pg.wait_for_timeout(600)
        dlg = await pg.locator('.modal-bg').inner_text()
        await pg.locator('.modal-bg [data-c="1"]').click(); await pg.wait_for_timeout(1800)
        w4 = await pg.evaluate('window.__writes()')
        print('4 nachfrage', 'anderswo' in dlg, w4)
        res['4 nachfrage'] = 'anderswo' in dlg and w4 == w2 + 1
        top4 = await pg.evaluate("()=>document.querySelector('#saveState').innerText")
        print('4b anzeige', top4)
        res['4b anzeige manuell'] = 'von Hand gespeichert' in top4 and 'automatisch gespeichert' not in top4
        # 5) zweites Fenster
        pg2 = await ctx.new_page()
        pg2.on('pageerror', lambda e: log.append('P2:' + str(e)))
        await pg2.goto(FILE, wait_until='load'); await pg2.wait_for_timeout(1500)
        ov = await pg2.locator('#zweitWarn').count()
        await pg2.screenshot(path=str(D / 'testout' / 'zweit_warn.png'))
        res['5 warnung'] = ov == 1
        print('5 zweites fenster overlay', ov)
        await pg2.click('#zweitTrotz'); await pg2.wait_for_timeout(300)
        print('P2 diag', await pg2.evaluate("()=>({welcome:!!document.querySelector('[data-act=welcome-folder]'), nav:document.querySelectorAll('[data-nav]').length, modal:!!document.querySelector('.modal-bg'), fh:!!fileHandle, body:(document.body.innerText||'').slice(0,200)})"), log)
        await connect(pg2)
        bn = await pg2.locator('#zweitBanner').count()
        await pg2.evaluate("()=>{S.artikel.push({id:'A-P2',name:'Fenster 2',code:'P2',kategorie:'Test',schnitt:'',typ:'textil',groessen:'S',aktiv:true,mindest:{}}); commit('Fenster 2');}")
        w5 = await pg2.evaluate('window.__writes()')
        await pg2.wait_for_timeout(3000)
        w5b = await pg2.evaluate('window.__writes()')
        await pg2.screenshot(path=str(D / 'testout' / 'zweit_banner.png'))
        print('5b banner', bn, 'schreibungen', w5, w5b)
        res['5b kein autosave im 2.'] = bn == 1 and w5b == w5
        # 6) erstes Fenster schliessen -> Autosave im zweiten wieder aktiv
        await pg.close()
        seen = None
        for _ in range(24):
            await pg2.wait_for_timeout(300)
            c = await pg2.evaluate("()=>({bn:document.getElementById('zweitBanner')?1:0, t:[...document.querySelectorAll('.toast')].some(t=>/andere Fenster wurde geschlossen/.test(t.textContent)), zz:zweitInstanz, fh:!!fileHandle})")
            if c['t']: seen = c; break
        await pg2.wait_for_timeout(3000)
        r6 = await pg2.evaluate("()=>({bn:document.getElementById('zweitBanner')?1:0, t:[...document.querySelectorAll('.toast')].some(t=>/andere Fenster wurde geschlossen/.test(t.textContent)), zz:zweitInstanz, fh:!!fileHandle, dirty, toasts:[...document.querySelectorAll('.toast')].map(t=>t.textContent.slice(0,50))})")
        await pg2.wait_for_timeout(2500)
        w6 = await pg2.evaluate('window.__writes()')
        print('6 übernommen', r6, 'schreibungen', w5b, w6)
        res['6 uebernommen'] = r6['bn'] == 0 and r6['t'] and w6 == w5b + 1
        res['keine fehler'] = not log
        await ctx.close()
        for k, v in res.items(): print(('OK  ' if v else 'FEHL'), k)
        if log: print('FEHLER:', log[:5])
        print('ERGEBNIS:', 'ALLE OK' if all(res.values()) else 'FEHLER')

asyncio.run(main())
