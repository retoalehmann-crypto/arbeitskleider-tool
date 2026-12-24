import asyncio
from playwright.async_api import async_playwright
JS = """async()=>{
  const a = ARTIKEL('A-01'); a.mindest = { 'M|': 1 };
  ['x1','x2','x3'].forEach((v,i)=>{ S.mitarbeiter.push({id:'Z'+i,nachname:'T'+i,vorname:'',status:'aktiv',groessen:{'A-01':{g:'M',l:''}}}); });
  ['x4','x5','x6'].forEach((v,i)=>{ S.mitarbeiter.push({id:'Y'+i,nachname:'U'+i,vorname:'',status:'aktiv',groessen:{'A-01':{g:'L',l:''}}}); });
  UI.lagOpen.add('A-01'); UI.lagWarnOnly = false; go('lager'); await new Promise(r=>setTimeout(r,300));
  const tb=[...document.querySelectorAll('tbody.grp-block')].find(t=>t.querySelector('tr.grp').dataset.id==='A-01');
  const cells=[...tb.querySelectorAll('tr.sub')].map(tr=>[...tr.querySelectorAll('td, .msub span')].map(td=>td.innerText.trim().replace(/\\s+/g,' ')).filter(Boolean).join(' | '));
  const foot=document.querySelector('.small.muted.mt1')?.innerText||'';
  const kpis=[...document.querySelectorAll('.kpi')].map(k=>k.querySelector('.l').innerText+'='+k.querySelector('.v').innerText);
  return {name:a.name, cells, foot: foot.slice(0,160), kpis, version: APP_VERSION};
}"""
XLS = """async()=>{ const buf=await exportWorkbookWithOrg(S); const wb=new ExcelJS.Workbook(); await wb.xlsx.load(buf); const ws=wb.getWorksheet('Lager'); const out=[]; ws.eachRow((row,i)=>{ if(i>1){ const aid=String(row.getCell(1).value||''); if(aid==='A-01') out.push([String(row.getCell(6).value), row.getCell(9).value, row.getCell(10).value, row.getCell(11).value]); } }); return {hdr: ws.getRow(1).values.slice(1).map(String), rows: out.slice(0,6)}; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for w, h, name in [(1366, 860, 'pc'), (800, 1000, 'tab')]:
            pg = await b.new_page(viewport={'width': w, 'height': h}); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto('file:///home/ubuntu/kleider/dist/Arbeitskleider-Tool.html'); await pg.wait_for_timeout(800)
            await pg.click('[data-act=welcome-new]'); await pg.wait_for_timeout(500)
            r = await pg.evaluate(JS); await pg.screenshot(path='testout/fehlm_' + name + '.png')
            x = await pg.evaluate(XLS)
            print(name, 'errs', errs); print(r); print(x)
            await pg.close()
        await b.close()
asyncio.run(main())
