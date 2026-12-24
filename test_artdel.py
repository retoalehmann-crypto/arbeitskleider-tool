import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1366, 'height': 860}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/ubuntu/kleider/dist/Arbeitskleider-Tool.html'); await pg.wait_for_timeout(800); await pg.click('[data-act=welcome-new]'); await pg.wait_for_timeout(500)
        r = await pg.evaluate("""async()=>{
          
          const n0 = S.artikel.length; const std = S.artikel.find(a=>a.id===START_DATA.artikel[2].id) || S.artikel[2]; const sid = std.id, sname = std.name;
          S.artikel = S.artikel.filter(x=>x.id!==sid); S.meta.geloescht.push(sid);
          const buf = await exportWorkbookWithOrg(S); const n1 = S.artikel.length;
          S.artikel = []; S.meta.geloescht = []; S.lager = [];
          const st = await importWorkbook(buf);
          const wieder = st.artikel.some(x=>x.id===sid), n2 = st.artikel.length;
          return {version: APP_VERSION, n0, n1, n2, wieder, sid, sname};
        }""")
        print(r, 'errs', errs)
        await b.close()
asyncio.run(main())
