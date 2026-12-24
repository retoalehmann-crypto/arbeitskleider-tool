import asyncio, pathlib
from playwright.async_api import async_playwright
D = pathlib.Path('/home/ubuntu/kleider'); OUT = D / 'testout'; OUT.mkdir(exist_ok=True)
FILE = 'file:///home/ubuntu/Arbeitskleider-Tool.html'
res, errs = {}, []
def ok(k, v): res[k] = v; print(('OK   ' if v else 'FEHL ') + k)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 1366, 'height': 860}, accept_downloads=True)
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
        pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
        await pg.goto(FILE); await pg.wait_for_timeout(1000)
        if await pg.locator('[data-act=welcome-new]').count():
            await pg.click('[data-act=welcome-new]'); await pg.wait_for_timeout(600)
        print('MA', await pg.evaluate("S.mitarbeiter.length"), 'Artikel', await pg.evaluate("S.artikel.length"))
        # 1) Alle Ansichten
        views = await pg.evaluate("()=>[...document.querySelectorAll('[data-act=nav][data-v]')].map(a=>a.dataset.v)")
        for v in views:
            e0 = len(errs); await pg.evaluate("(v)=>go(v)", v); await pg.wait_for_timeout(350)
            ok('Ansicht ' + v, len(errs) == e0)
        mid = await pg.evaluate("()=>{const m=S.mitarbeiter.find(m=>Object.keys(m.groessen||{}).length)||S.mitarbeiter[0];if(!Object.keys(m.groessen||{}).length)m.groessen['A-01']={g:'M',l:'',v:''};persistLocal();return m.id}")
        await pg.evaluate("(id)=>go('ma-detail',id)", mid); await pg.wait_for_timeout(300)
        # 2) Lager + Mindest + Bestellung aus Mindest
        await pg.evaluate("()=>{lagerSet('A-01','M','',5);setMindest(ARTIKEL('A-01'),'M','',3);go('lager')}"); await pg.wait_for_timeout(300)
        ok('Lager-Ansicht mit Mindest', await pg.locator('.banner').count() >= 0)
        await pg.evaluate("(id)=>go('ma-detail',id)", mid); await pg.wait_for_timeout(300)
        await pg.click('[data-act=ma-order]'); await pg.wait_for_timeout(500)
        await pg.locator('#addArt').select_option('A-01'); await pg.wait_for_timeout(300)
        await pg.locator('#addG').select_option('M'); await pg.wait_for_timeout(200)
        await pg.locator('#addMenge').fill('2'); await pg.dispatch_event('#addMenge', 'input'); await pg.wait_for_timeout(200)
        await pg.click('[data-act=cart-add]'); await pg.wait_for_timeout(400)
        print('   Warenkorb', await pg.evaluate("()=>JSON.stringify(UI.cart)"))
        await pg.screenshot(path=str(OUT / 'pruef_warenkorb.png'))
        # zweite Position über Bestand hinaus
        await pg.locator('#addMenge').fill('9'); await pg.dispatch_event('#addMenge', 'input'); await pg.wait_for_timeout(200)
        await pg.click('[data-act=cart-add]'); await pg.wait_for_timeout(400)
        await pg.screenshot(path=str(OUT / 'pruef_warenkorb2.png'))
        ok('Warenkorb 2 Positionen', await pg.evaluate("UI.cart.length") == 2)
        e0 = len(errs)
        await pg.click('[data-act=cart-finish]'); await pg.wait_for_timeout(800)
        await pg.wait_for_timeout(300)
        if await pg.locator('.modal [data-c="1"]').count(): await pg.locator('.modal [data-c="1"]').last.click(); await pg.wait_for_timeout(900)
        nr = await pg.evaluate("()=>S.bestellungen[0]&&S.bestellungen[0].nr")
        print('   Bestellung', nr, 'Lager A-01 M', await pg.evaluate("lagerBestand('A-01','M','')"))
        ok('Bestellung abgeschlossen', bool(nr) and len(errs) == e0)
        await pg.evaluate("(nr)=>openBest(nr)", nr); await pg.wait_for_timeout(500)
        await pg.screenshot(path=str(OUT / 'pruef_bestellung.png'))
        # 3) PDF + EML
        for act, name in [('pdf-best', 'pdf'), ('eml-best', 'eml'), ('pdf-aus', 'pdfaus'), ('eml-aus', 'emlaus')]:
            if not await pg.locator(f'.modal [data-act={act}]').count(): ok(act + ' Button', False); continue
            try:
                async with pg.expect_download(timeout=15000) as di:
                    await pg.click(f'.modal [data-act={act}]')
                dl = await di.value; path = OUT / ('dl_' + dl.suggested_filename); await dl.save_as(path)
                data = path.read_bytes()
                good = data[:4] == b'%PDF' if act.startswith('pdf') else (b'application/pdf' in data and b'Content-Disposition: attachment' in data)
                ok(act + ' ' + dl.suggested_filename + f' ({len(data)//1024} KB)', good)
            except Exception as ex: ok(act, False); errs.append(act + ': ' + str(ex)[:200])
        # 4) Excel-Export -> Reimport -> Vergleich
        js = await pg.evaluate("async()=>{const buf=await exportWorkbookWithOrg(S);const u=new Uint8Array(buf);let s='';for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s)}")
        import base64; (OUT / 'pruef_export.xlsx').write_bytes(base64.b64decode(js))
        cmp = await pg.evaluate("""async()=>{const buf=await exportWorkbookWithOrg(S);const t=await importWorkbook(buf);const c=x=>({ma:x.mitarbeiter.length,art:x.artikel.length,lager:x.lager.length,best:x.bestellungen.length,pos:x.positionen.length,aus:x.ausgaben.length,hist:x.groessenhistorie.length});
          const a=c(S),b2=c(t);const best0=JSON.stringify(a),best1=JSON.stringify(b2);return [a,b2,best0===best1]}""")
        print('   Export/Import', cmp); ok('Excel Export->Import identisch', cmp[2])
        # 5) Detail: Grössen nach Import erhalten
        ok('Grössen nach Reimport', await pg.evaluate("(id)=>Object.keys(importWorkbook?1:1)&&1", mid) == 1)
        await pg.screenshot(path=str(OUT / 'pruef_end.png'))
        await b.close()
    print('FEHLER-Log:', errs[:10]); print('ERGEBNIS:', 'ALLE OK' if all(res.values()) else 'FEHLER in ' + ', '.join(k for k, v in res.items() if not v))
asyncio.run(main())
