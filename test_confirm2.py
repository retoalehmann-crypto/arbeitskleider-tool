import asyncio
from playwright.async_api import async_playwright
async def run(pg, act, first, second):
    await pg.goto('file:///home/ubuntu/kleider/dist/Arbeitskleider-Tool.html'); await pg.wait_for_timeout(300)
    await pg.evaluate("()=>{localStorage.clear();}"); await pg.reload(); await pg.wait_for_timeout(700)
    if await pg.locator('[data-act=welcome-new]').count():
        await pg.click('[data-act=welcome-new]'); await pg.wait_for_timeout(400)
    await pg.evaluate("()=>{S.artikel[0].mindest={'M|':1}; ['Test1','Test2'].forEach((n,i)=>S.mitarbeiter.push({id:'T'+(i+1),nachname:n,vorname:'',status:'aktiv',groessen:{'A-01':{g:'M',l:''}}})); persistLocal(); document.querySelectorAll('.toast').forEach(t=>t.remove());}")
    before = await pg.evaluate("()=>({ma:S.mitarbeiter.length, gr: S.mitarbeiter.reduce((s,m)=>s+Object.keys(m.groessen||{}).length,0), v:S&&S.artikel.length})")
    # Aktion direkt auslösen (wie Klick auf den Knopf)
    await pg.evaluate("(a)=>{const b=document.querySelector('[data-act='+a+']'); b&&b.click();}", act)
    await pg.wait_for_timeout(400)
    t1 = (await pg.locator('.modal-h h3').all_inner_texts())[-1] if await pg.locator('.modal-h h3').count() else ''
    if act == 'gr-reset': await pg.screenshot(path='testout/conf_gr_1.png')
    await pg.evaluate("(x)=>document.querySelector(x).click()", '[data-act=modal-close]' if first == 'nein' else '.modal [data-c="1"]'); await pg.wait_for_timeout(300)
    t2 = ''; modal2 = await pg.locator('.modal').count()
    if modal2:
        t2 = (await pg.locator('.modal-h h3').all_inner_texts())[-1]
        if act == 'gr-reset': await pg.screenshot(path='testout/conf_gr_2.png')
        await pg.evaluate("(x)=>document.querySelector(x).click()", '[data-act=modal-close]' if second == 'nein' else '.modal [data-c="1"]'); await pg.wait_for_timeout(400)
    after = await pg.evaluate("()=>({ma:S&&S.mitarbeiter.length, gr:S&&S.mitarbeiter.reduce((s,m)=>s+Object.keys(m.groessen||{}).length,0), v:S&&S.artikel.length})")
    print(act, first, second, '| 1.', t1, '| 2.', t2, '| vorher', before, 'nachher', after)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        pg = await b.new_page(viewport={'width': 1366, 'height': 860}); pg.on('pageerror', lambda e: errs.append(str(e)))
        for act, f, s in [('gr-reset', 'nein', ''), ('gr-reset', 'ja', 'nein'), ('gr-reset', 'ja', 'ja'), ('db-reset', 'ja', 'ja'), ('db-wipe', 'ja', 'nein'), ('db-wipe', 'ja', 'ja')]:
            await run(pg, act, f, s)
        print('errs', errs); await b.close()
asyncio.run(main())
