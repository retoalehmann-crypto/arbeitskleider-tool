import asyncio, os
from playwright.async_api import async_playwright

URL = 'file:///home/ubuntu/Arbeitskleider-Tool.html'
OUT = '/home/ubuntu/kleider/testout'
os.makedirs(OUT, exist_ok=True)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 1440, 'height': 950}, accept_downloads=True, locale='de-CH')
        page = await ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append('PAGEERR ' + str(e)))
        page.on('console', lambda m: errors.append('CONSOLE ' + m.text) if m.type == 'error' else None)
        await page.goto(URL); await page.wait_for_timeout(500)
        await page.click('[data-act=welcome-new]'); await page.wait_for_timeout(500)
        await page.evaluate("window.showOpenFilePicker=null; window.showSaveFilePicker=null;")
        print('Startdaten Grössen:', await page.evaluate("S.mitarbeiter.reduce((s,m)=>s+Object.keys(m.groessen).length,0)"), 'Bedarf total:', await page.evaluate("Object.values(bedarfMap()).reduce((a,b)=>a+b,0)"))

        # --- Lager: Bestand pro Grösse ---
        await page.click('[data-act=nav][data-v=lager]'); await page.wait_for_timeout(400)
        print('Subzeilen eingeklappt:', await page.locator('tr.sub').count())
        await page.locator('[data-act=lag-toggle][data-id="A-01"]').click(); await page.wait_for_timeout(200)
        print('Subzeilen A-01 nach Klick:', await page.locator('tbody.grp-block tr.sub').count(), '(erwartet 8)')
        for g in ['M', 'M', 'M', 'L']:
            await page.locator(f'[data-act=lag-plus][data-id="A-01|{g}|"]').click()
        await page.wait_for_timeout(200)
        print('A-01 M/L:', await page.evaluate("lagerBestand('A-01','M','')+','+lagerBestand('A-01','L','')"))

        # --- Mindestbestände pro Grösse ---
        await page.locator('[data-act=lag-mind][data-id="A-01"]').click(); await page.wait_for_timeout(300)
        await page.fill('tr[data-g="M"] .md-n', '6')
        await page.fill('tr[data-g="L"] .md-n', '2')
        await page.screenshot(path=f'{OUT}/m03_mindest_dialog.png')
        await page.click('[data-act=mind-save]'); await page.wait_for_timeout(300)
        print('Mindest A-01:', await page.evaluate("JSON.stringify(ARTIKEL('A-01').mindest)"))

        # Hose mit Länge: Dialog, Zeile 52 auf Kurz stellen und 2 eintragen
        await page.locator('[data-act=lag-mind][data-id="A-22"]').click(); await page.wait_for_timeout(300)
        tr = page.locator('tr[data-g="52"]')
        await tr.locator('.md-l').select_option('Kurz')
        await tr.locator('.md-n').fill('2')
        await page.screenshot(path=f'{OUT}/m03b_mindest_hose.png')
        await page.click('[data-act=mind-save]'); await page.wait_for_timeout(300)
        print('Mindest A-22:', await page.evaluate("JSON.stringify(ARTIKEL('A-22').mindest)"))

        ms = await page.evaluate("JSON.stringify(mindestStatus().map(x=>[x.a.id,x.g,x.l,x.mindest,x.best,x.fehlt]))")
        print('MindestStatus:', ms)
        print('Banner:', (await page.locator('.banner').inner_text())[:150].replace('\n', ' '))
        await page.screenshot(path=f'{OUT}/m04_banner.png')
        print('Nav-Badge Lager:', await page.locator('[data-act=nav][data-v=lager] .badge.bad').inner_text())

        # Dashboard
        await page.click('[data-act=nav][data-v=dashboard]'); await page.wait_for_timeout(300)
        await page.screenshot(path=f'{OUT}/m06_dashboard.png')

        # --- Nachbestellen ---
        await page.click('[data-act=nav][data-v=lager]'); await page.wait_for_timeout(300)
        await page.click('.banner [data-act=nachbestellen]'); await page.wait_for_timeout(300)
        print('Nachbestellmengen:', await page.locator('.nb-n').evaluate_all('els => els.map(e => e.value)'))
        await page.screenshot(path=f'{OUT}/m07_nachbestellen.png')
        await page.click('[data-act=nach-save]'); await page.wait_for_timeout(400)
        nr = await page.evaluate("S.bestellungen[0].nr")
        print('Lagerbestellung:', nr, await page.evaluate("JSON.stringify(S.positionen.map(p=>[p.mid,p.aid,p.g,p.l,p.bestellt]))"))
        await page.keyboard.press('Escape')
        await page.evaluate("openNachbestellen()"); await page.wait_for_timeout(250)
        print('Toast 2. Nachbestellen:', await page.locator('#toasts .toast').last.inner_text())

        # Lieferung
        await page.evaluate(f"openBest('{nr}')"); await page.wait_for_timeout(200)
        await page.click(f'[data-act=best-set][data-s=bestellt]'); await page.wait_for_timeout(300)
        await page.click(f'[data-act=best-deliver]'); await page.wait_for_timeout(300)
        await page.click('[data-act=best-deliver-save]'); await page.wait_for_timeout(400)
        await page.keyboard.press('Escape'); await page.wait_for_timeout(200)
        print('Nach Lieferung:', await page.evaluate("JSON.stringify([S.bestellungen[0].status, lagerBestand('A-01','M',''), lagerBestand('A-01','L',''), lagerBestand('A-22','52','Kurz'), mindestStatus().length])"))

        # --- Artikelverwaltung ---
        await page.click('[data-act=nav][data-v=artikel]'); await page.wait_for_timeout(300)
        await page.screenshot(path=f'{OUT}/a01_artikel.png')
        print('Artikel aktiv/archiviert:', await page.locator('tbody tr').count())
        # neuer Artikel
        await page.click('[data-act=art-new]'); await page.wait_for_timeout(200)
        await page.fill('#aName', 'Testartikel'); await page.fill('#aCode', 'T-1'); await page.click('[data-act=art-save]'); await page.wait_for_timeout(300)
        print('Testartikel:', await page.evaluate("S.artikel.filter(a=>a.name==='Testartikel').map(a=>a.id).join()"))
        # löschen (unbenutzt)
        tid = await page.evaluate("S.artikel.find(a=>a.name==='Testartikel').id")
        await page.click(f'[data-act=art-del][data-id="{tid}"]'); await page.wait_for_timeout(250)
        await page.screenshot(path=f'{OUT}/a02_loeschen.png')
        await page.click('[data-c="1"]'); await page.wait_for_timeout(300)
        print('Nach Löschen vorhanden?', await page.evaluate("!!S.artikel.find(a=>a.name==='Testartikel')"))
        # A-01 kommt in Bestellung vor -> archivieren
        await page.click('[data-act=art-del][data-id="A-01"]'); await page.wait_for_timeout(250)
        await page.screenshot(path=f'{OUT}/a03_archivieren.png')
        await page.click('[data-c="1"]'); await page.wait_for_timeout(300)
        print('A-01 aktiv?', await page.evaluate("ARTIKEL('A-01').aktiv"), 'Lager A-01:', await page.evaluate("artikelBestand('A-01')"))
        await page.click('[data-act=art-aktiv] button[data-v="archiviert"]'); await page.wait_for_timeout(300)
        await page.screenshot(path=f'{OUT}/a04_archiviert.png')
        await page.click('[data-act=art-react][data-id="A-01"]'); await page.wait_for_timeout(300)
        print('A-01 reaktiviert:', await page.evaluate("ARTIKEL('A-01').aktiv"))
        await page.click('[data-act=art-aktiv] button[data-v="aktiv"]'); await page.wait_for_timeout(200)

        # --- Grössen zurücksetzen ---
        await page.evaluate("()=>{ const m=MA('M-001'); m.groessen={'A-01':{g:'M',l:'',v:''}}; m.groessen['A-02']={g:'L',l:'',v:''}; render(); }")
        print('Bedarf vorher:', await page.evaluate("Object.values(bedarfMap()).reduce((a,b)=>a+b,0)"))
        await page.click('[data-act=nav][data-v=daten]'); await page.wait_for_timeout(200)
        await page.click('[data-act=gr-reset]'); await page.wait_for_timeout(250)
        await page.click('[data-c="1"]'); await page.wait_for_timeout(300)
        print('Bedarf nachher:', await page.evaluate("Object.values(bedarfMap()).reduce((a,b)=>a+b,0)"), 'Historie:', await page.evaluate("S.groessenhistorie.length"))

        # --- Excel ---
        r = await page.evaluate("""async () => {
          const buf = await exportWorkbookWithOrg(S);
          const wb = new ExcelJS.Workbook(); await wb.xlsx.load(buf);
          const ah = wb.getWorksheet('Artikel').getRow(1).values.slice(1);
          const a1 = wb.getWorksheet('Artikel').getRow(2).values.slice(8);
          const a22 = wb.getWorksheet('Artikel').getRow(23).values.slice(8);
          const s2 = await importWorkbook(buf);
          const a = s2.artikel.find(x => x.id === 'A-01'), h = s2.artikel.find(x => x.id === 'A-22');
          return JSON.stringify({ ah, a1, a22, imp: [JSON.stringify(a.mindest), JSON.stringify(h.mindest), s2.groessenhistorie.length] });
        }""")
        print('Excel:', r)
        print('FEHLER:', errors)
        await b.close()

asyncio.run(main())
