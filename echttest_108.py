import asyncio, time
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1366, 'height': 860}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///tmp/v107.html'); await pg.wait_for_timeout(800)
        await pg.click('[data-act=welcome-new]'); await pg.wait_for_timeout(500)
        await pg.evaluate("()=>{lagerSet('A-01','M','',3);S.mitarbeiter.push({id:'M-T1',nachname:'Test',vorname:'Echt',status:'aktiv',groessen:{}});persistLocal();document.querySelectorAll('.toast').forEach(t=>t.remove());}")
        t0 = time.time(); j = None
        while time.time() - t0 < 480:
            j = await pg.evaluate("async()=>({v:(await UPDATER.check()).version})")
            print(int(time.time() - t0), 's ->', j['v'], flush=True)
            if j['v'] == '1.0.8': break
            await pg.wait_for_timeout(20000)
        await pg.click('.side-foot [data-act=upd-check]'); await pg.wait_for_timeout(5000)
        print('modal', await pg.locator('.modal-h h3').all_inner_texts())
        await pg.click('[data-act=upd-install]')
        for i in range(40):
            await pg.wait_for_timeout(500)
            try:
                if await pg.evaluate('typeof APP_VERSION!=="undefined"?APP_VERSION:""') == '1.0.8': break
            except Exception: pass
        await pg.wait_for_timeout(1000)
        print('version', await pg.evaluate('APP_VERSION'), 'box', await pg.locator('#updFail').count(), 'bestand', await pg.evaluate("lagerBestand('A-01','M','')"), 'MA', await pg.evaluate("S.mitarbeiter.length"), 'errs', errs)
        # Scroll nach Update prüfen
        await pg.evaluate("()=>{S.artikel.forEach((a,i)=>lagerSet(a.id,'M','',i%3));S.artikel.forEach(a=>UI.lagOpen.add(a.id));go('lager')}"); await pg.wait_for_timeout(300)
        await pg.evaluate("()=>{$('#content').scrollTop=600}")
        info = await pg.evaluate("()=>{const els=[...document.querySelectorAll('[data-act=lag-plus]')].filter(e=>{const r=e.getBoundingClientRect();return r.top>120&&r.bottom<800});const el=els[Math.floor(els.length/2)];const r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,el.dataset.id]}")
        await pg.mouse.click(info[0], info[1]); await pg.wait_for_timeout(300)
        print('scroll nach plus', await pg.evaluate("$('#content').scrollTop"), 'Bestand', await pg.evaluate("(id)=>lagerBestand(...id.split('|'))", info[2]))
        await b.close()
asyncio.run(main())
