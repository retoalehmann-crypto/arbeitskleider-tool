import asyncio
from playwright.async_api import async_playwright
JS = """async()=>{
  const a = ARTIKEL('A-01'); a.mindest = { 'M|': 1 };
  UI.lagOpen.add('A-01'); UI.lagWarnOnly = false; go('lager'); await new Promise(r=>setTimeout(r,300));
  const fehlZelle = () => { const tb=[...document.querySelectorAll('tbody.grp-block')].find(t=>t.querySelector('tr.grp').dataset.id==='A-01'); const tr=[...tb.querySelectorAll('tr.sub')].find(x=>x.querySelector('td:nth-child(2)')?.innerText.trim()==='M' || x.querySelector('.msub')?.innerText.includes('M ')); return tr.querySelector('td.num:nth-child(7), .badge')?.innerText.trim(); };
  const nbBtn = () => !!document.querySelector('[data-act=nachbestellen-one][data-id="A-01"]');
  const s1 = { fehl: fehlZelle(), knopf: nbBtn(), offen: lagerOffenBestellt('A-01','M','') };
  createLagerBestellung([{ aid:'A-01', g:'M', l:'', menge:1 }], 'Test');
  go('lager'); await new Promise(r=>setTimeout(r,300));
  const tb=[...document.querySelectorAll('tbody.grp-block')].find(t=>t.querySelector('tr.grp').dataset.id==='A-01');
  const mrow=[...tb.querySelectorAll('tr.sub')].find(x=>[...x.querySelectorAll('td')].some(td=>td.innerText.trim()==='M'));
  const zellen=[...mrow.querySelectorAll('td')].map(td=>td.innerText.trim().replace(/\\s+/g,' '));
  let dlg=''; try { await openNachbestellen(); } catch(e) { dlg = String(e); }
  const s2 = { zellen, knopf: nbBtn(), offen: lagerOffenBestellt('A-01','M',''), dialog: dlg };
  closeModal();
  const ms = mindestStatus().filter(x=>x.a.id==='A-01');
  return {s1, s2, ms: ms.map(x=>({g:x.g,best:x.best,offen:x.offen,fehlt:x.fehlt}))};
}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width':1366,'height':860}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/ubuntu/kleider/dist/Arbeitskleider-Tool.html'); await pg.wait_for_timeout(800)
        await pg.click('[data-act=welcome-new]'); await pg.wait_for_timeout(500)
        print(await pg.evaluate(JS)); print('errs', errs)
        await pg.evaluate("()=>{UI.lagOpen.add('A-01');go('lager')}"); await pg.wait_for_timeout(300)
        await pg.screenshot(path='testout/bestellt_pc.png')
        await b.close()
asyncio.run(main())
