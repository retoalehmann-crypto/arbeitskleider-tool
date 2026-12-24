import asyncio, os, json
from playwright.async_api import async_playwright

URL = 'file:///home/ubuntu/Arbeitskleider-Tool.html'
OUT = '/home/ubuntu/kleider/testout'
os.makedirs(OUT, exist_ok=True)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': 1440, 'height': 900}, accept_downloads=True, locale='de-CH')
        page = await ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append('PAGEERR ' + str(e)))
        page.on('console', lambda m: errors.append('CONSOLE ' + m.text) if m.type == 'error' else None)
        await page.goto(URL)
        await page.wait_for_timeout(500)
        await page.screenshot(path=f'{OUT}/01_welcome.png')
        await page.click('[data-act=welcome-new]')
        await page.wait_for_timeout(500)
        await page.screenshot(path=f'{OUT}/02_daten.png')
        await page.click('[data-act=nav][data-v=dashboard]'); await page.wait_for_timeout(300)
        await page.screenshot(path=f'{OUT}/03_dashboard.png')
        await page.click('[data-act=nav][data-v=mitarbeiter]'); await page.wait_for_timeout(300)
        await page.screenshot(path=f'{OUT}/04_mitarbeiter.png')
        rows = await page.locator('table.tbl tbody tr').count()
        print('Mitarbeiter-Zeilen:', rows)
        await page.fill('#maQ', 'M-001'); await page.wait_for_timeout(300)
        await page.screenshot(path=f'{OUT}/05_suche.png')
        await page.click('[data-act=ma-open]'); await page.wait_for_timeout(400)
        await page.screenshot(path=f'{OUT}/06_profil.png', full_page=True)
        # Neuer Mitarbeiter
        await page.click('[data-act=nav][data-v=mitarbeiter]')
        await page.click('[data-act=ma-new]'); await page.wait_for_timeout(300)
        await page.fill('#fNn', 'Test'); await page.fill('#fVn', 'Person')
        await page.select_option('.variant-edit[data-aid="A-01"] [data-f=g]', 'L')
        await page.select_option('.variant-edit[data-aid="A-22"] [data-f=g]', '50')
        await page.select_option('.variant-edit[data-aid="A-22"] [data-f=l]', 'Kurz')
        await page.screenshot(path=f'{OUT}/07_ma_form.png')
        await page.click('[data-act=ma-save]'); await page.wait_for_timeout(400)
        await page.screenshot(path=f'{OUT}/08_ma_neu.png')
        # Lager: Wareneingang
        await page.click('[data-act=nav][data-v=lager]'); await page.wait_for_timeout(300)
        await page.click('[data-act=lag-entry]'); await page.wait_for_timeout(200)
        await page.select_option('#mvArt', 'A-01')
        await page.select_option('#mvG', 'L')
        await page.fill('#mvMenge', '3'); await page.fill('#mvGrund', 'Testlieferung')
        await page.click('[data-act=mv-save]'); await page.wait_for_timeout(300)
        # stretch hose Lager
        await page.click('[data-act=lag-entry]'); await page.wait_for_timeout(200)
        await page.select_option('#mvArt', 'A-22'); await page.select_option('#mvG', '50'); await page.select_option('#mvL', 'Kurz')
        await page.fill('#mvMenge', '2')
        await page.click('[data-act=mv-save]'); await page.wait_for_timeout(300)
        await page.fill('#lagQ', 'T-Shirt'); await page.wait_for_timeout(300)
        await page.screenshot(path=f'{OUT}/09_lager.png', full_page=True)
        await page.fill('#lagQ', '')
        # Bestellen
        await page.click('[data-act=nav][data-v=bestellen]'); await page.wait_for_timeout(400)
        await page.screenshot(path=f'{OUT}/10_bestellen_leer.png')
        # MA Test Person suchen
        ids = await page.eval_on_selector_all('#addMa option', 'os => os.map(o=>[o.value,o.textContent])')
        tid = [i for i, t in ids if 'Test Person' in t][0]
        await page.select_option('#addMa', tid); await page.wait_for_timeout(300)
        await page.select_option('#addArt', 'A-01'); await page.wait_for_timeout(200)
        await page.select_option('#addG', 'L')
        await page.fill('#addMenge', '2')
        await page.screenshot(path=f'{OUT}/11_bestellen_calc.png')
        await page.click('[data-act=cart-add]'); await page.wait_for_timeout(300)
        await page.select_option('#addArt', 'A-22'); await page.wait_for_timeout(200)
        await page.select_option('#addG', '50'); await page.select_option('#addL', 'Kurz')
        await page.fill('#addMenge', '3')
        await page.click('[data-act=cart-add]'); await page.wait_for_timeout(300)
        # zweite Position gleicher Artikel -> Lager 0 verfügbar
        await page.click('[data-act=cart-add]'); await page.wait_for_timeout(300)
        await page.screenshot(path=f'{OUT}/12_warenkorb.png', full_page=True)
        await page.click('[data-act=cart-finish]'); await page.wait_for_timeout(300)
        await page.screenshot(path=f'{OUT}/13_confirm.png')
        await page.click('[data-c="1"]'); await page.wait_for_timeout(600)
        await page.screenshot(path=f'{OUT}/14_ergebnis.png')
        async with page.expect_download() as dl:
            await page.click('[data-act=pdf-best]')
        d = await dl.value; await d.save_as(f'{OUT}/bestellung.pdf')
        await page.click('[data-act=eml-best]')
        await page.wait_for_timeout(500)
        async with page.expect_download() as dl2:
            await page.click('[data-act=eml-best]')
        d2 = await dl2.value; await d2.save_as(f'{OUT}/mail.eml')
        async with page.expect_download() as dl3:
            await page.click('[data-act=pdf-aus]')
        d3 = await dl3.value; await d3.save_as(f'{OUT}/ausgabe.pdf')
        await page.click('[data-act=best-open]'); await page.wait_for_timeout(500)
        await page.screenshot(path=f'{OUT}/15_bestellung_detail.png')
        # Status bestellt -> Lieferung
        await page.click('[data-act=best-set]'); await page.wait_for_timeout(400)
        await page.click('[data-act=best-deliver]'); await page.wait_for_timeout(300)
        await page.screenshot(path=f'{OUT}/16_lieferung.png')
        await page.click('[data-act=best-deliver-save]'); await page.wait_for_timeout(500)
        await page.keyboard.press('Escape')
        await page.click('[data-act=nav][data-v=bestellungen]'); await page.wait_for_timeout(300)
        await page.screenshot(path=f'{OUT}/17_bestellungen.png')
        await page.click('[data-act=nav][data-v=dashboard]'); await page.wait_for_timeout(300)
        await page.screenshot(path=f'{OUT}/18_dashboard_nach.png')
        # Excel export
        await page.click('[data-act=nav][data-v=daten]'); await page.wait_for_timeout(300)
        async with page.expect_download() as dl4:
            await page.click('[data-act=db-download]')
        d4 = await dl4.value; await d4.save_as(f'{OUT}/db.xlsx')
        state1 = await page.evaluate('JSON.stringify(S)')
        # Reload und Import der Datei über JS

        res = await page.evaluate('''async (b64) => { const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); const st = await importWorkbook(bin.buffer); window.__imported = st; return { ma: st.mitarbeiter.length, best: st.bestellungen.length, pos: st.positionen.length, aus: st.ausgaben.length, lager: st.lager.length, arts: st.artikel.length, log: st.protokoll.length, h: st.groessenhistorie.length, m1: st.mitarbeiter[0], b1: st.bestellungen[0] }; }''', __import_to_b64(OUT + '/db.xlsx'))
        print('Import:', json.dumps(res, ensure_ascii=False)[:800])
        print('ERRORS:', errors[:20])
        await b.close()

def __import_to_b64(path):
    import base64
    return base64.b64encode(open(path, 'rb').read()).decode()

asyncio.run(main())
