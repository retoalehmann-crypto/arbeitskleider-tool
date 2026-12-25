"""Test v1.0.13 – Bereiche (Tierpflege & Handwerk / Verwaltung & Shop). Liest die echte DB lokal (nur Zählungen). Enthält keine Personen- oder Artikeldaten."""
import asyncio, base64, pathlib, subprocess, sys, shutil, openpyxl
from playwright.async_api import async_playwright

D = pathlib.Path('/home/ubuntu/kleider')
DIST = D / 'dist' / 'Arbeitskleider-Tool.html'
DB = pathlib.Path('/home/ubuntu/Arbeitskleider-Datenbank.xlsx')
OUT = D / 'testout'; OUT.mkdir(exist_ok=True)
PROFILE = OUT / 'profil_ber'
subprocess.run([sys.executable, str(D / 'build.py'), '--public'], capture_output=True, check=True)
res = {}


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
        info = await pg.evaluate("""async (b64) => {
            const bin = atob(b64); const buf = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
            S = await importWorkbook(buf.buffer); render();
            const tp = S.mitarbeiter.filter(m => m.bereich === 'tp').length, vw = S.mitarbeiter.filter(m => m.bereich === 'vw').length;
            return { ma: S.mitarbeiter.length, tp, vw, bTP: S.bestellungen.filter(b => b.bereich === 'tp').length, bAlle: S.bestellungen.length, elektroniker: S.mitarbeiter.filter(m => /elektro/i.test(m.funktion)).map(m => m.bereich), regeln: S.meta.bereichRegeln.length };
        }""", db_b64)
        print('1 import alt:', info)
        res['1 alte excel -> tp'] = info['ma'] > 0 and info['vw'] == 0 and info['bTP'] == info['bAlle'] and all(x == 'tp' for x in info['elektroniker']) and info['regeln'] >= 6
        # 2 Umschalter
        await pg.click('[data-act=bereich-set][data-b=vw]'); await pg.wait_for_timeout(400)
        v2 = await pg.evaluate("()=>({b:UI.bereich, sub:document.getElementById('sideSub').textContent, nav:document.querySelectorAll('#nav [data-act=bereich-set]').length, on:document.querySelector('#nav .bsel .on').dataset.b, ls:localStorage.getItem('zb_akl_bereich')})")
        await pg.click('[data-act=nav][data-v=mitarbeiter]'); await pg.wait_for_timeout(300)
        t2 = await pg.locator('#content').inner_text()
        await pg.click('[data-act=nav][data-v=bestellungen]'); await pg.wait_for_timeout(300)
        t2b = await pg.locator('#content').inner_text()
        await pg.screenshot(path=str(OUT / 'ber_vw_leer.png'))
        res['2 umschalter vw'] = v2['b'] == 'vw' and v2['on'] == 'vw' and 'Verwaltung' in v2['sub'] and v2['ls'] == 'vw' and '0 Mitarbeiter angezeigt' in t2 and 'Keine Bestellungen in Verwaltung' in t2b
        print('2:', v2, '| MA:', [l for l in t2.split('\n') if 'Mitarbeiter angezeigt' in l], '| Best:', [l for l in t2b.split('\n') if 'Keine Bestellungen' in l])
        # 3 Lager gemeinsam + Bedarf-Aufteilung
        # zwei Verwaltungs-Mitarbeiter mit Grösse für A-01 M anlegen
        await pg.evaluate("""() => {
            const a = S.artikel.find(x => x.aktiv !== false && artikelGroessen(x).includes('M'));
            S.mitarbeiter.push({ id: 'M-901', nachname: 'Testperson', vorname: 'Verwaltung', funktion: 'Kasse', bereich: 'vw', status: 'aktiv', groessen: { [a.id]: { g: 'M', l: '', v: '' } }, erstellt: nowIso() });
            go('lager'); UI.lagOpen = new Set(S.artikel.map(x => x.id)); render();
            const r = { aid: a.id, bd: bedarfMap(), bdTP: bedarfMap('tp'), bdVW: bedarfMap('vw'), lagerGesamt: S.lager.reduce((t, l) => t + l.bestand, 0) };
            window.__r3 = r; return r; }""")
        r3 = await pg.evaluate("window.__r3")
        k = r3['aid'] + '|M|'
        txt = await pg.locator('#content').inner_text()
        res['3 lager gemeinsam'] = r3['bd'].get(k, 0) == r3['bdTP'].get(k, 0) + r3['bdVW'].get(k, 0) and r3['bdVW'].get(k, 0) == 1 and 'VW 1' in txt
        print('3: Bedarf', r3['bd'].get(k), 'TP', r3['bdTP'].get(k), 'VW', r3['bdVW'].get(k), '| VW 1 in Liste:', 'VW 1' in txt)
        # 4 Bestellung für Verwaltung
        await pg.click('[data-act=nav][data-v=bestellen]'); await pg.wait_for_timeout(400)
        s4 = await pg.evaluate("()=>{UI.addMa='M-901';UI.addArt='';render();const a=S.artikel.find(x=>x.aktiv!==false&&artikelGroessen(x).includes('M'));UI.addArt=a.id;UI.addG='M';UI.wer='ma';return {a:a.id};}")
        await pg.evaluate("()=>render()"); await pg.wait_for_timeout(200)
        await pg.click('[data-act=cart-add]'); await pg.wait_for_timeout(200)
        await pg.click('[data-act=cart-finish]'); await pg.wait_for_timeout(500)
        await pg.click('.modal button[data-c="1"]'); await pg.wait_for_timeout(700)
        r4 = await pg.evaluate("()=>{const b=S.bestellungen[S.bestellungen.length-1];const p=S.positionen.filter(x=>x.nr===b.nr)[0];return {nr:b.nr,b:b.bereich,p:p.bereich,mid:p.mid}}")
        await pg.evaluate("()=>closeModal()")
        await pg.click('[data-act=nav][data-v=bestellungen]'); await pg.wait_for_timeout(300)
        l4 = await pg.locator('#content').inner_text()
        await pg.click('[data-act=bereich-set][data-b=tp]'); await pg.wait_for_timeout(300)
        l4b = await pg.locator('#content').inner_text()
        res['4 bestellung pro bereich'] = r4['b'] == 'vw' and r4['p'] == 'vw' and r4['mid'] == 'M-901' and r4['nr'] in l4 and r4['nr'] not in l4b
        print('4:', r4, '| in VW-Liste:', r4['nr'] in l4, '| in TP-Liste:', r4['nr'] in l4b)
        await pg.screenshot(path=str(OUT / 'ber_bestellungen_tp.png'))
        # 5 Mitarbeiterformular: Funktion Kasse -> Bereich vw vorschlagen, wechseln
        await pg.click('[data-act=nav][data-v=mitarbeiter]'); await pg.wait_for_timeout(300)
        n5 = await pg.locator('#content tbody tr').count()
        await pg.click('[data-act=ma-new]'); await pg.wait_for_timeout(300)
        await pg.fill('#fNn', 'Test'); await pg.fill('#fVn', 'Shop'); await pg.fill('#fFn', 'Kasse')
        await pg.screenshot(path=str(OUT / 'ber_formular.png'))
        await pg.click('[data-act=ma-save]'); await pg.wait_for_timeout(600)
        r5 = await pg.evaluate("()=>{const m=S.mitarbeiter.find(x=>x.nachname==='Test'&&x.vorname==='Shop');return {b:m&&m.bereich, ui:UI.bereich, view:route.view, reg:bereichAusFunktion(S,'Kasse'), regTier:bereichAusFunktion(S,'Tierpflege')}}")
        res['5 neuer ma verwaltung'] = r5['b'] == 'vw' and r5['ui'] == 'vw' and r5['reg'] == 'vw' and r5['regTier'] == 'tp'
        print('5:', r5)
        await pg.click('[data-act=bereich-set][data-b=tp]'); await pg.wait_for_timeout(300)
        await pg.click('[data-act=nav][data-v=mitarbeiter]'); await pg.wait_for_timeout(300)
        n5b = await pg.locator('#content tbody tr').count()
        res['5b listen getrennt'] = n5 == info['ma'] and n5b == info['ma']
        print('5b: MA tp-Liste', n5, '= erwartet', info['ma'], '| vw-Liste hatte', n5b)
        # 6 Statistik
        await pg.click('[data-act=nav][data-v=statistik]'); await pg.wait_for_timeout(400)
        s6 = await pg.evaluate("()=>({ma:statistikData(S,'','auto',UI.bereich).kpi.maAktiv, maTP:statistikData(S,'','auto','tp').kpi.maAktiv, maVW:statistikData(S,'','auto','vw').kpi.maAktiv, maAlle:statistikData(S,'','auto','').kpi.maAktiv, bVW:statistikData(S,'','auto','vw').kpi.bestellungen})")
        await pg.click('[data-act=st-bereich] button[data-s=beide]'); await pg.wait_for_timeout(300)
        await pg.screenshot(path=str(OUT / 'ber_statistik.png'))
        res['6 statistik'] = s6['maTP'] + s6['maVW'] == s6['maAlle'] and s6['maVW'] == 2 and s6['ma'] == s6['maTP'] and s6['bVW'] >= 1
        print('6:', s6)
        # 7 Excel-Roundtrip
        exp_b64 = await pg.evaluate("""async () => {
            const buf = await exportWorkbookWithOrg(S); const u = new Uint8Array(buf); let s = '';
            for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192));
            return btoa(s);
        }""")
        tmp = OUT / 'ber_export.xlsx'; tmp.write_bytes(base64.b64decode(exp_b64))
        wb = openpyxl.load_workbook(tmp, data_only=True)
        hdr = lambda n: [c.value for c in wb[n][1]]
        r7 = await pg.evaluate("""async (b64) => {
            const bin = atob(b64); const buf = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
            const s2 = await importWorkbook(buf.buffer);
            return { vw: s2.mitarbeiter.filter(m => m.bereich === 'vw').length, bVW: s2.bestellungen.filter(b => b.bereich === 'vw').length, regeln: s2.meta.bereichRegeln.map(r => r.funktion + ':' + r.bereich).join(',') };
        }""", exp_b64)
        res['7 excel'] = ('Bereiche' in wb.sheetnames and 'Bereich' in hdr('Mitarbeiter') and hdr('Mitarbeiter')[5] == 'Bereich' and 'Bereich' in hdr('Bestellungen') and 'Bereich' in hdr('Bestellpositionen') and 'Bereich' in hdr('Ausgaben')
                          and any(c.value == 'Bedarf Tierpflege' for c in wb['Lager'][1]) and r7['vw'] == 2 and r7['bVW'] >= 1 and 'Kasse:vw' in r7['regeln'] and 'Elektrotechniker:tp' in r7['regeln'])
        print('7: MA', hdr('Mitarbeiter')[:9], '| roundtrip', r7)
        # 8 Neustart: Bereich gemerkt
        await ctx.close()
        ctx = await p.chromium.launch_persistent_context(str(PROFILE), viewport={'width': 1360, 'height': 900})
        await ctx.add_init_script('window.__zbNoLock = true;')
        pg = ctx.pages[0] if ctx.pages else await ctx.new_page()
        e8 = []; pg.on('pageerror', lambda e: e8.append(str(e)))
        await pg.goto('file://' + str(DIST), wait_until='commit'); await pg.wait_for_timeout(900)
        await pg.click('[data-act=bereich-set][data-b=vw]'); await pg.wait_for_timeout(300)
        await ctx.close()
        ctx = await p.chromium.launch_persistent_context(str(PROFILE), viewport={'width': 1360, 'height': 900})
        await ctx.add_init_script('window.__zbNoLock = true;')
        pg = ctx.pages[0] if ctx.pages else await ctx.new_page()
        e8b = []; pg.on('pageerror', lambda e: e8b.append(str(e)))
        await pg.goto('file://' + str(DIST), wait_until='commit'); await pg.wait_for_timeout(900)
        v8 = await pg.evaluate("()=>({ui:S?UI.bereich:null, on:S?(document.querySelector('#nav .bsel .on')||{}).dataset:null})")
        res['8 neustart merkt bereich'] = v8['ui'] == 'vw' and v8['on'] and v8['on'].get('b') == 'vw' and not e8 and not e8b
        print('8:', v8)
        res['9 keine fehler'] = not errs
        if errs: print('FEHLER:', errs[:5])
        await ctx.close()
    for k, v in res.items(): print(('OK   ' if v else 'FEHL ') + k)
    print('ERGEBNIS:', 'ALLE OK' if all(res.values()) else 'FEHLER')

asyncio.run(main())
