import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width':1366,'height':860}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/ubuntu/kleider/dist/Arbeitskleider-Tool.html'); await pg.wait_for_timeout(800)
        await pg.click('[data-act=welcome-new]'); await pg.wait_for_timeout(500)
        r = await pg.evaluate("""async()=>{
          const a = ARTIKEL('A-22'); const typNeu = a.typ;
          a.typ = 'hose'; a.mindest = { '48|Kurz': 1, '48|Standard': 1, '50|Lang': 2 };
          lagerSet('A-22','48','Kurz',2); lagerSet('A-22','48','Standard',1); lagerSet('A-22','50','Lang',3);
          S.mitarbeiter.push({id:'H1',nachname:'Hose',vorname:'T',status:'aktiv',groessen:{'A-22':{g:'48',l:'Standard'}}});
          const buf = await exportWorkbookWithOrg(S);
          const st = await importWorkbook(buf);
          const x = st.artikel.find(a=>a.id==='A-22');
          const lag = st.lager.filter(l=>l.aid==='A-22').map(l=>l.g+'|'+l.l+'='+l.bestand);
          const h = st.mitarbeiter.find(m=>m.id==='H1');
          return {typNeu, typNachLaden:x.typ, groessen:x.groessen, mindest:x.mindest, lag, ma:h.groessen['A-22'], shorts: ARTIKEL('A-23').typ, hasLaengeA22: hasLaenge(x)};
        }""")
        print(r, 'errs', errs)
        await pg.evaluate("async()=>{const buf=await exportWorkbookWithOrg(S);S=await importWorkbook(buf);applyLoadedState(S,'t');go('lager');UI.lagOpen.add('A-22');render();}"); await pg.wait_for_timeout(300)
        t = await pg.evaluate("()=>[...document.querySelectorAll('tbody.grp-block')].find(t=>t.querySelector('tr.grp').dataset.id==='A-22').innerText.slice(0,300)")
        print(t)
        await pg.screenshot(path='testout/hose_ohne_laenge.png')
        await b.close()
asyncio.run(main())
