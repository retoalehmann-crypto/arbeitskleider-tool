"""Test Tool-Ordner (v1.0.12): Tool und Excel im gleichen Ordner.
Der Ordner wird in Playwright mit einem speichergestützten Fake-Ordner simuliert (showDirectoryPicker-Shim),
da echte Picker-Dialoge nicht automatisierbar sind. Geprüft: Verbinden, Datei anlegen, Speichern in den Ordner,
Inhalt der Excel im Ordner, Neustart über das Banner, Laden aus dem Ordner. Nicht committen."""
import asyncio, pathlib, shutil, subprocess, sys
from playwright.async_api import async_playwright

D = pathlib.Path('/home/ubuntu/kleider')
subprocess.run([sys.executable, str(D / 'build.py'), '--public'], capture_output=True, check=True)
FILE = 'file://' + str(D / 'dist' / 'Arbeitskleider-Tool.html')
PROF = D / 'testout' / 'profil_ordner'
res = {}

SHIM = """(() => {
  const b64 = %s;
  const bin = atob(b64); const u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  const files = {};
  if (bin.length) files['Arbeitskleider-Datenbank.xlsx'] = { b: u8.buffer, t: Date.now() };
  window.__fakeFiles = () => Object.keys(files).map(n => n + ':' + files[n].b.byteLength);
  window.__fakeGet = (n) => { const c = files[n]; if (!c) return null; return Array.from(new Uint8Array(c.b)); };
  const perm = { queryPermission: async () => 'granted', requestPermission: async () => 'granted' };
  const mkFile = n => Object.assign({ kind: 'file', name: n }, perm, {
    getFile: async () => { const c = files[n]; return { name: n, size: c.b.byteLength, lastModified: c.t, arrayBuffer: async () => c.b.slice(0) }; },
    createWritable: async () => { const parts = []; return { write: async x => { parts.push(x); }, close: async () => { const ab = await new Blob(parts).arrayBuffer(); files[n] = { b: ab, t: Date.now() }; } }; }
  });
  const dir = Object.assign({ kind: 'directory', name: 'Arbeitskleider' }, perm, {
    getFileHandle: async (n, o) => { if (!files[n] && !(o && o.create)) { const e = new Error('not found'); e.name = 'NotFoundError'; throw e; } return mkFile(n); },
    entries: async function* () { for (const n of Object.keys(files)) yield [n, mkFile(n)]; },
    keys: async function* () { for (const n of Object.keys(files)) yield n; }
  });
  window.showDirectoryPicker = async () => dir;
})();"""


async def open_tool(p, prefill=''):
    ctx = await p.chromium.launch_persistent_context(str(PROF), viewport={'width': 1360, 'height': 900})
    pg = ctx.pages[0] if ctx.pages else await ctx.new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.add_init_script(SHIM % ("'" + prefill + "'"))
    await pg.goto(FILE, wait_until='load'); await pg.wait_for_timeout(1200)
    return ctx, pg, errs


async def main():
    async with async_playwright() as p:
        if PROF.exists(): shutil.rmtree(PROF)
        ctx, pg, errs = await open_tool(p)
        res['welcome ordner'] = await pg.locator('[data-act=welcome-folder]').count() == 1
        await pg.screenshot(path=str(D / 'testout' / 'o_welcome.png'))
        await pg.click('[data-act=welcome-folder]'); await pg.wait_for_timeout(1000)
        dlg = await pg.locator('.modal-h h3').all_inner_texts()
        res['dialog anlegen'] = any('Excel-Datei' in x for x in dlg)
        await pg.click('.modal-bg .modal-f .btn.primary'); await pg.wait_for_timeout(1800)
        st = await pg.evaluate("()=>({dir:!!dirHandle, name: dbName, fh: fileHandle&&fileHandle.name, dateien: window.__fakeFiles()})")
        print('nach verbinden', st)
        res['datei angelegt'] = st['dir'] and any(x.startswith('Arbeitskleider-Datenbank.xlsx:') for x in st['dateien'])
        await pg.evaluate("()=>{S.artikel.push({id:'A-T1',name:'Testartikel Eins',code:'T1',kategorie:'Test',schnitt:'',typ:'textil',groessen:'S,M,L',aktiv:true,mindest:{}});S.artikel.push({id:'A-T2',name:'Testartikel Zwei',code:'T2',kategorie:'Test',schnitt:'',typ:'textil',groessen:'S,M,L',aktiv:true,mindest:{}});S.mitarbeiter.push({id:'M-001',nachname:'Testperson',vorname:'Anna',funktion:'Tierpflege',status:'aktiv',groessen:{'A-T1':{g:'M',l:''}},erstellt:new Date().toISOString()});S.zaehler.mitarbeiter=1;}")
        await pg.evaluate('saveDatabase()'); await pg.wait_for_timeout(2500)
        chk = await pg.evaluate("""async ()=>{ const arr=window.__fakeGet(dbName); const st=await importWorkbook(arr); return {dateien: window.__fakeFiles(), ma: st.mitarbeiter.length, art: st.artikel.length, fh: fileHandle&&fileHandle.name}; }""")
        print('nach speichern', chk)
        res['gespeichert im ordner'] = chk['ma'] == 1 and chk['art'] > 0 and chk['fh'] == 'Arbeitskleider-Datenbank.xlsx'
        excel = await pg.evaluate("()=>btoa(Array.from(new Uint8Array(window.__fakeGet('Arbeitskleider-Datenbank.xlsx')), b=>String.fromCharCode(b)).join(''))")
        await pg.click('[data-act=nav][data-v=daten]'); await pg.wait_for_timeout(500)
        karte = await pg.locator('#content').inner_text()
        print('KARTE:', karte[:600].replace('\n',' | '))
        res['karte'] = 'Tool-Ordner' in karte and 'gleichen Ordner' in karte and ('Anderen Ordner wählen' in karte or 'Ordner mit dem Tool auswählen' in karte)
        await pg.screenshot(path=str(D / 'testout' / 'o_daten.png'))
        await ctx.close()
        # Neustart: Ordner-Zugriff muss neu bestätigt werden -> Sperrbildschirm (kein Arbeiten) -> verbinden -> laden
        ctx, pg, errs = await open_tool(p, excel)
        st2 = await pg.evaluate("()=>({sperre: !!document.getElementById('dbSperre'), nav: (document.getElementById('nav').innerHTML || '').length, save: document.getElementById('btnSaveTop').offsetParent === null})")
        await pg.screenshot(path=str(D / 'testout' / 'o_sperre.png'))
        print('neustart vor verbinden', st2)
        res['sperre bei neustart'] = st2['sperre'] and st2['nav'] == 0 and st2['save']
        await pg.click('#dbSperre [data-act=db-folder]'); await pg.wait_for_timeout(1500)
        st3 = await pg.evaluate("()=>({ma: S.mitarbeiter.length, name: S.mitarbeiter[0]&&S.mitarbeiter[0].vorname, fh: fileHandle&&fileHandle.name, sperre: !!document.getElementById('dbSperre'), nav: document.querySelectorAll('#nav [data-act=nav]').length})")
        print('neustart nach verbinden', st3, errs)
        res['aus ordner geladen'] = st3['ma'] == 1 and st3['name'] == 'Anna' and st3['fh'] and not st3['sperre'] and st3['nav'] >= 8
        res['keine fehler'] = not errs
        await ctx.close()
    for k, v in res.items(): print(('OK   ' if v else 'FEHL ') + k, v)
    print('ERGEBNIS:', 'ALLE OK' if all(res.values()) else 'FEHLER')

asyncio.run(main())
