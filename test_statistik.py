import asyncio, base64, pathlib, re, openpyxl
from playwright.async_api import async_playwright

D = pathlib.Path('/home/ubuntu/kleider')
HTML = D / 'dist' / 'Arbeitskleider-Tool.html'
DB = pathlib.Path('/home/ubuntu/Arbeitskleider-Datenbank.xlsx')
OUT = D / 'testout'
OUT.mkdir(exist_ok=True)


async def main():
    # 1) HTML-Datenfreiheit: weder Mitarbeiter- noch Artikeldaten im Tool
    txt = HTML.read_text(encoding='utf-8')
    forbidden = [
        'Ammann', 'Aerni', 'Maag', 'Lehmann', 'AllroundWork',
        'T-Shirt Classic', 'Cotton Tec', '6341-3104', '0292017', 'DASSY',
        'Dawson', 'Churchill', 'Zimmermanns-hut', 'CB445',
    ]
    found = [w for w in forbidden if w in txt]
    assert not found, f'Verbotene Daten im HTML gefunden: {found}'
    print('OK 1: Keine Personen- oder Artikeldaten im HTML')

    async with async_playwright() as p:
        b = await p.chromium.launch()
        b = await b.new_context(viewport={'width': 1360, 'height': 900}); await b.add_init_script('window.__zbNoLock = true;')
        pg = await b.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)

        await pg.goto('file://' + str(HTML))
        await pg.wait_for_timeout(500)

        # 2) Leerer Start ohne Daten
        await pg.click('[data-act=welcome-new]')
        await pg.wait_for_timeout(400)
        empty_counts = await pg.evaluate('() => ({ ma: S.mitarbeiter.length, art: S.artikel.length, st: Object.keys(statistikData(S)).length })')
        assert empty_counts['ma'] == 0 and empty_counts['art'] == 0, f'Nicht leer: {empty_counts}'
        await pg.click('[data-act=nav][data-v=statistik]')
        await pg.wait_for_timeout(400)
        assert not errs, f'Fehler auf leerer Statistik-Seite: {errs}'
        print('OK 2: Leerer Start (0 MA, 0 Artikel) & leere Statistik fehlerfrei')

        # 3) Echte Benutzer-Datenbank (mit importierten Grössen) laden
        db_b64 = base64.b64encode(DB.read_bytes()).decode('ascii')
        st_real = await pg.evaluate('''async (b64) => {
            const bin = atob(b64);
            const buf = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
            S = await importWorkbook(buf.buffer);
            UI.statJahr = ''; UI.statBasis = 'auto';
            render();
            return {
                ma: S.mitarbeiter.length,
                art: S.artikel.length,
                st: statistikData(S, '', 'auto'),
                stProf: statistikData(S, '', 'profile'),
            };
        }''', db_b64)
        await pg.wait_for_timeout(400)
        assert st_real['ma'] == 89 and st_real['art'] == 30
        # A-22 (AllroundWork. Stretchhose): Ausreisser-robustes Ø muss 52 sein (nicht 56 durch 208/112/116)
        a22 = next((x for x in st_real['stProf']['groessenTop'] if x['id'] == 'A-22'), None)
        assert a22 is not None, 'A-22 nicht in groessenTop (profile)'
        assert a22['avg'] == '52' and a22['sonder'] == 3, f'Unerwartete A-22 Ø-Grösse: {a22}'
        # Einheitsgrösse-Prüfung (falls in Top 10 Profile)
        assert st_real['st']['kpi']['bestStk'] == 27, f"Bestellt Stk: {st_real['st']['kpi']['bestStk']}"
        await pg.screenshot(path=str(OUT / 'statistik_echt.png'), full_page=True)
        print(f"OK 3: Echte DB geladen (89 MA, 30 Art), A-22 Ø={a22['avg']} ({a22['avgR']}, {a22['sonder']} Sondergrössen)")

        # 4) Basis-Umschalter testen
        await pg.click('[data-act=st-basis] [data-s=profile]')
        await pg.wait_for_timeout(300)
        txt_prof = await pg.locator('#main').inner_text()
        assert 'AllroundWork. Stretchhose' in txt_prof and '51,3*' in txt_prof, 'A-22 Ø 51,3* fehlt in Ansicht'
        print('OK 4: Basis-Umschalter (Nach Mitarbeiterprofilen) zeigt A-22 Ø 51,3*')

        # 5) Synthetische Ausgaben + Bestellungen über 2 Jahre inkl. stornierter Bestellung
        st_syn = await pg.evaluate('''() => {
            const m1 = S.mitarbeiter[0];
            const m2 = S.mitarbeiter[1];
            S.ausgaben = [
                { id: 'AUS-1', datum: '2025-02-15', mid: m1.id, name: m1.nachname + ' ' + m1.vorname, aid: 'A-01', g: 'M', l: '', menge: 4, quelle: 'Lager', bestellung: '' },
                { id: 'AUS-2', datum: '2025-07-10', mid: m2.id, name: m2.nachname + ' ' + m2.vorname, aid: 'A-22', g: '52', l: '', menge: 3, quelle: 'Bestellung', bestellung: 'AK-2025-0001' },
                { id: 'AUS-3', datum: '2026-01-20', mid: m1.id, name: m1.nachname + ' ' + m1.vorname, aid: 'A-01', g: 'M', l: '', menge: 6, quelle: 'Lager', bestellung: '' },
                { id: 'AUS-4', datum: '2026-11-05', mid: m2.id, name: m2.nachname + ' ' + m2.vorname, aid: 'A-05', g: 'L', l: '', menge: 2, quelle: 'Lager', bestellung: '' },
            ];
            S.bestellungen.push(
                { nr: 'AK-2025-0001', datum: '2025-06-01', status: 'geliefert', notiz: '', geliefertAm: '2025-06-15' },
                { nr: 'AK-2026-STORNO', datum: '2026-08-01', status: 'storniert', notiz: 'Test Storno', geliefertAm: '' }
            );
            S.positionen.push(
                { nr: 'AK-2025-0001', datum: '2025-06-01', mid: m2.id, name: m2.nachname + ' ' + m2.vorname, aid: 'A-22', g: '52', l: '', menge: 8, ausLager: 3, bestellt: 5, geliefert: 5, ausgabeAm: '2025-06-15', vermerk: '' },
                { nr: 'AK-2026-STORNO', datum: '2026-08-01', mid: m1.id, name: m1.nachname + ' ' + m1.vorname, aid: 'A-01', g: 'M', l: '', menge: 999, ausLager: 0, bestellt: 999, geliefert: 0, ausgabeAm: '', vermerk: '' }
            );
            UI.statJahr = ''; UI.statBasis = 'auto';
            render();
            return {
                all: statistikData(S, '', 'auto'),
                y2025: statistikData(S, '2025', 'auto'),
                y2026: statistikData(S, '2026', 'auto'),
            };
        }''')
        await pg.wait_for_timeout(400)
        assert st_syn['all']['kpi']['ausStk'] == 15, st_syn['all']['kpi']
        assert st_syn['all']['kpi']['bestStk'] == 27 + 5, f"Stornierte 999 dürfen nicht mitzählen: {st_syn['all']['kpi']['bestStk']}"
        assert st_syn['all']['topAus'][0]['id'] == 'A-01' and st_syn['all']['topAus'][0]['stk'] == 10
        assert st_syn['y2025']['kpi']['ausStk'] == 7 and st_syn['y2025']['kpi']['bestStk'] == 5
        assert st_syn['y2026']['kpi']['ausStk'] == 8 and st_syn['y2026']['kpi']['bestStk'] == 27
        # Quartale prüfen (2025: Q1=4, Q3=3)
        q2025 = [q['stk'] for q in st_syn['y2025']['quartale']]
        assert q2025 == [4, 0, 3, 0], f'Quartale 2025 falsch: {q2025}'
        await pg.screenshot(path=str(OUT / 'statistik_voll.png'), full_page=True)
        print('OK 5: Mehrjahres-Statistik, Quartale, Storno-Ausschluss & Lagerquote korrekt')

        # 6) Jahresfilter per Klick im Jahresvergleich testen
        await pg.click('tr[data-act=st-jahr-set][data-id="2025"]')
        await pg.wait_for_timeout(300)
        sel_val = await pg.locator('#stJahr').input_value()
        assert sel_val == '2025', f'Jahresfilter nicht gesetzt: {sel_val}'
        print('OK 6: Klick auf Jahr im Jahresvergleich filtert Ansicht')

        # 7) Excel-Export inkl. Statistik-Blatt & Reload
        exp_b64 = await pg.evaluate('''async () => {
            const buf = await exportWorkbook(S);
            const u = new Uint8Array(buf);
            let s = '';
            for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192));
            return btoa(s);
        }''')
        tmp_xlsx = OUT / 'statistik_export.xlsx'
        tmp_xlsx.write_bytes(base64.b64decode(exp_b64))
        wb = openpyxl.load_workbook(tmp_xlsx, data_only=True)
        assert 'Statistik' in wb.sheetnames
        ws = wb['Statistik']
        all_vals = [ws.cell(r, c).value for r in range(1, ws.max_row + 1) for c in range(1, ws.max_column + 1)]
        assert 'Saison / Quartale (alle Jahre)' in all_vals
        assert 'Kategorien' in all_vals
        assert 'Artikel (sortiert nach Ausgaben)' in all_vals
        assert 999 not in all_vals, 'Stornierte 999 Stk im Excel-Blatt Statistik gelandet!'
        # Reload in Tool
        re_counts = await pg.evaluate('''async (b64) => {
            const bin = atob(b64);
            const buf = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
            const s2 = await importWorkbook(buf.buffer);
            return { ma: s2.mitarbeiter.length, art: s2.artikel.length, aus: s2.ausgaben.length, best: s2.bestellungen.length };
        }''', exp_b64)
        assert re_counts == {'ma': 89, 'art': 30, 'aus': 4, 'best': 4}, f'Reload-Abweichung: {re_counts}'
        assert not errs, f'Browser-Fehler aufgetreten: {errs}'
        print('OK 7: Excel-Export (Blatt Statistik) & Reload fehlerfrei')

        await b.close()
    print('ALLE STATISTIK-TESTS BESTANDEN')


asyncio.run(main())
