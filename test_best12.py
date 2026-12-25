"""Test v1.0.12 – Bestellformular: Grösse aus Profil / «Grösse wählen», kein Länge-Feld,
Bestellen für Mitarbeiter oder Lager (Lager entnimmt nichts), PDF ohne Länge-Spalte."""
import asyncio, base64, pathlib, subprocess, sys, shutil
from playwright.async_api import async_playwright

D = pathlib.Path('/home/ubuntu/kleider')
DIST = D / 'dist' / 'Arbeitskleider-Tool.html'
DB = pathlib.Path('/home/ubuntu/Arbeitskleider-Datenbank.xlsx')
OUT = D / 'testout'; OUT.mkdir(exist_ok=True)
PROFILE = OUT / 'profil_best'
subprocess.run([sys.executable, str(D / 'build.py'), '--public'], capture_output=True, check=True)
res = {}

FILL = """async (b64) => {
  const bin = atob(b64); const buf = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  S = await importWorkbook(buf.buffer); render();
  const mitG = S.mitarbeiter.filter(m => m.status === 'aktiv' && Object.values(m.groessen || {}).some(v => v && v.g && S.artikel.some(a => a.id === Object.keys(m.groessen).find(k => m.groessen[k] === v) && a.aktiv !== false)));
  const ma = mitG[0]; const aid = Object.keys(ma.groessen).find(k => ma.groessen[k] && ma.groessen[k].g);
  const ohne = S.mitarbeiter.find(m => m.status === 'aktiv' && m.id !== ma.id && !Object.keys(m.groessen || {}).some(k => k === aid));
  go('bestellen', ma.id); UI.addArt = ''; render();
  return { ma: ma.id, aid, g: ma.groessen[aid].g, ohne: ohne && ohne.id };
}"""


async def main():
    async with async_playwright() as p:
        if PROFILE.exists(): shutil.rmtree(PROFILE)
        ctx = await p.chromium.launch_persistent_context(str(PROFILE), viewport={'width': 1360, 'height': 900})
        await ctx.add_init_script('window.__zbNoLock = true;')
        pg = ctx.pages[0] if ctx.pages else await ctx.new_page()
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + str(DIST), wait_until='commit'); await pg.wait_for_timeout(900)
        if await pg.locator('[data-act=welcome-new]').count():
            await pg.click('[data-act=welcome-new]'); await pg.wait_for_timeout(500)
        db_b64 = base64.b64encode(DB.read_bytes()).decode('ascii')
        info = await pg.evaluate(FILL, db_b64)
        print('Daten:', info)
        await pg.wait_for_timeout(400)
        # 1) Grösse automatisch aus Profil, kein Länge-Feld
        sel = await pg.evaluate("()=>({art:UI.addArt, g:UI.addG, feldL:!!document.getElementById('addL'), profil:(document.getElementById('addProfil')||{}).textContent||''})")
        res['1 grösse aus profil'] = sel['art'] == info['aid'] and sel['g'] == info['g'] and not sel['feldL'] and 'Hinterlegte Grösse' in sel['profil']
        print('1:', sel)
        await pg.screenshot(path=str(OUT) .__str__() + '/b12_form.png', full_page=True)
        # 2) Artikel wechseln -> Grösse aus Profil des neuen Artikels
        await pg.evaluate("()=>{const ids=S.artikel.filter(a=>a.aktiv!==false&&a.id!==UI.addArt&&a.groessen).map(a=>a.id); const m=MA(UI.addMa); const z=ids.find(i=>m.groessen[i]&&m.groessen[i].g)||ids[0]; const s=document.getElementById('addArt'); s.value=z; s.dispatchEvent(new Event('change',{bubbles:true}));}")
        await pg.wait_for_timeout(300)
        sel2 = await pg.evaluate("()=>{const m=MA(UI.addMa); const pv=m.groessen[UI.addArt]; return {art:UI.addArt,g:UI.addG,pv:pv&&pv.g,opt:[...document.querySelectorAll('#addG option')][0].value};}")
        res['2 wechsel aus profil'] = (sel2['g'] == sel2['pv']) if sel2['pv'] else True
        res['2 platzhalter'] = sel2['opt'] == '' and 'Grösse wählen' in await pg.locator('#addG').inner_text()
        print('2:', sel2)
        # 3) Mitarbeiter ohne Grösse für diesen Artikel -> «Grösse wählen»
        if info['ohne']:
            await pg.select_option('#addMa', info['ohne']); await pg.wait_for_timeout(300)
            if not await pg.locator('#nurProfil').is_checked() is False:
                await pg.uncheck('#nurProfil') if await pg.locator('#nurProfil').is_checked() else None
            await pg.select_option('#addArt', info['aid']); await pg.wait_for_timeout(300)
            s3 = await pg.evaluate("()=>({g:UI.addG, txt:document.getElementById('addG').selectedOptions[0].textContent, profil:document.getElementById('addProfil').textContent, art:UI.addArt})")
            res['3 keine grösse'] = s3['g'] == '' and s3['txt'] == 'Grösse wählen'
            print('3:', s3)
            # 3b) Ohne Grösse kein Hinzufügen
            await pg.evaluate("()=>{const a=S.artikel.find(x=>x.id===UI.addArt); UI.wer='ma';}")
            n0 = await pg.evaluate("UI.cart.length")
            await pg.evaluate("()=>{UI.wer='lager';}") if False else None
            await pg.click('[data-act=cart-add]'); await pg.wait_for_timeout(300)
            n1 = await pg.evaluate("UI.cart.length")
            res['3b ohne grösse blockiert'] = n1 == n0
            print('3b: Warenkorb', n0, '->', n1)
            await pg.screenshot(path=str(OUT / 'b12_ohne.png'), full_page=True)
        # 4) Mit Grösse hinzufügen (Mitarbeiter)
        await pg.select_option('#addG', info['g']); await pg.wait_for_timeout(200)
        await pg.click('[data-act=cart-add]'); await pg.wait_for_timeout(300)
        pos1 = await pg.evaluate("()=>{const c=UI.cart[UI.cart.length-1]; return {g:c.g,l:c.l,mid:c.mid,lager:!!c.lager};}")
        res['4 mitarbeiter position'] = pos1['g'] == info['g'] and pos1['l'] == '' and not pos1['lager'] and pos1['mid'] == info['ohne']
        print('4:', pos1)
        # 5) Lager-Toggle
        await pg.click('[data-act=best-wer] button[data-v=lager]'); await pg.wait_for_timeout(400)
        s5 = await pg.evaluate("()=>({ma:!!document.getElementById('addMa'), g:UI.addG, art:UI.addArt, nur:!!document.getElementById('nurProfil')})")
        res['5 lager umschalter'] = not s5['ma'] and not s5['nur'] and s5['art']
        print('5:', s5)
        await pg.screenshot(path=str(OUT / 'b12_lager.png'), full_page=True)
        # 6) Lagerposition + Abschluss: nichts aus Lager, b.lager, Lager-Modal
        await pg.select_option('#addG', info['g']); await pg.wait_for_timeout(200)
        best_vorher = await pg.evaluate("()=>lagerBestand(UI.addArt, document.getElementById('addG').value, '')")
        await pg.click('[data-act=cart-add]'); await pg.wait_for_timeout(300)
        await pg.evaluate("()=>{UI.cart = [UI.cart[UI.cart.length-1]]; render();}")
        calc = await pg.evaluate("()=>cartCalc().map(c=>({aus:c.ausLager,zu:c.zuBestellen,lager:!!c.lager}))")
        res['6 lager entnimmt nichts'] = calc and calc[0]['aus'] == 0 and calc[0]['zu'] == 1 and calc[0]['lager']
        print('6:', calc, 'Bestand vorher', best_vorher)
        await pg.click('[data-act=cart-finish]'); await pg.wait_for_timeout(500)
        res['6a lager dialog'] = 'für das Lager' in (await pg.locator('.modal').inner_text())
        await pg.click('.modal button[data-c="1"]'); await pg.wait_for_timeout(700)
        r6 = await pg.evaluate("()=>{const b=S.bestellungen.find(x=>x.lager)||S.bestellungen[S.bestellungen.length-1]; const ps=S.positionen.filter(p=>p.nr===b.nr); return {lager:!!b.lager, status:b.status, mid:ps[0].mid, aus:ps[0].ausLager, ausgaben:S.ausgaben.length, titel:document.querySelector('.modal h3, .modal h2')?.textContent||'', best:lagerBestand(ps[0].aid, ps[0].g, '')};}")
        res['6 lager bestellung'] = r6['lager'] and r6['status'] == 'offen' and r6['mid'] == 'LAGER' and r6['aus'] == 0 and r6['best'] == best_vorher and 'Lagerbestellung' in r6['titel']
        print('6b:', r6)
        # 7) Mitarbeiter-Bestellung mit Lagerware: Ausgabe nur für Mitarbeiter-Position
        await pg.evaluate("()=>closeModal()")
        await pg.click('[data-act=best-wer] button[data-v=ma]'); await pg.wait_for_timeout(300)
        await pg.evaluate("()=>{UI.cart=[]; render();}")
        await pg.select_option('#addG', info['g']); await pg.click('[data-act=cart-add]'); await pg.wait_for_timeout(300)
        await pg.click('[data-act=cart-finish]'); await pg.wait_for_timeout(500)
        await pg.click('.modal button[data-c="1"]'); await pg.wait_for_timeout(700)
        r7 = await pg.evaluate("()=>{const b=S.bestellungen[S.bestellungen.length-1]; return {lager:!!b.lager, status:b.status};}")
        res['7 mitarbeiter bestellung'] = (not r7['lager']) and not errs
        print('7:', r7)
        # 8) PDFs ohne Länge-Spalte (wenn keine Länge erfasst)
        await pg.evaluate("()=>closeModal()")
        pdf = await pg.evaluate("""async ()=>{ const b = S.bestellungen.find(x=>x.lager); const d = pdfBestellung(b); const txt = d.output('datauristring'); const anyL = S.positionen.filter(p=>p.nr===b.nr).some(p=>p.l); return {bytes: txt.length, anyL}; }""")
        res['8 pdf'] = pdf['bytes'] > 1000 and not pdf['anyL']
        print('8: PDF', pdf)
        # 8b) Statusfilter «Alle / Offen / Bestellt / ...» auf der Seite Bestellungen (v1.0.17)
        await pg.evaluate("()=>go('bestellungen')"); await pg.wait_for_timeout(500)
        fq = []
        for i, er in [(2, 'offen'), (3, 'bestellt'), (4, 'teilweise geliefert'), (5, 'geliefert'), (6, 'erledigt')]:
            await pg.click(f'.seg[data-act=best-q] button:nth-child({i})'); await pg.wait_for_timeout(300)
            z = await pg.evaluate("()=>[...document.querySelectorAll('.tbl tbody tr')].filter(r=>r.dataset.act==='best-open').map(r=>r.dataset.id)")
            st = await pg.evaluate("()=>document.querySelectorAll('.tbl tbody tr[data-act=best-open]').length ? [...document.querySelectorAll('.tbl tbody tr[data-act=best-open]')].map(r=>S.bestellungen.find(x=>x.nr===r.dataset.id).status) : []")
            alle_st = [b['status'] for b in await pg.evaluate('()=>S.bestellungen')]
            fq.append(await pg.evaluate('()=>UI.bestQ') == er and all(x == er for x in st) and (len(st) >= 1 or er not in alle_st))
        await pg.click('.seg[data-act=best-q] button:nth-child(1)'); await pg.wait_for_timeout(300)
        alle = await pg.evaluate("()=>[...document.querySelectorAll('.tbl tbody tr')].filter(r=>r.dataset.act==='best-open').length")
        fq.append(await pg.evaluate('()=>UI.bestQ') == 'alle' and alle >= 2)
        res['8b statusfilter'] = all(fq)
        print('8b: Statusfilter', fq, 'alle:', alle)
        res['9 keine fehler'] = not errs
        if errs: print('FEHLER:', errs[:5])
        await ctx.close()
    for k, v in res.items(): print(('OK   ' if v else 'FEHL ') + k)
    print('ERGEBNIS:', 'ALLE OK' if all(res.values()) else 'FEHLER')

asyncio.run(main())
