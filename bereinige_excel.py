import asyncio, base64, sys
from playwright.async_api import async_playwright
SRC = '/home/ubuntu/upload/Arbeitskleider-Datenbank.xlsx'
DST = '/home/ubuntu/Arbeitskleider-Datenbank.xlsx'
JS = """async(b64)=>{
  const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  const S0 = await importWorkbook(bin.buffer); S = S0;
  const a = ARTIKEL('A-22');
  const m0 = Object.assign({}, a.mindest);
  // Mindest: Nummer vor Klammer, höchster Wert je Nummer
  const m = {}; Object.entries(m0).forEach(([k, n]) => { const num = (String(k).match(/^(\\d+)/) || [])[1] || k.split('|')[0]; m[num + '|'] = Math.max(m[num + '|'] || 0, n); });
  a.mindest = m; a.typ = 'hoseS';
  a.groessen = a.groessen.split(',').map(x => x.trim()).filter(Boolean).sort((x, y) => (+x) - (+y)).join(',');
  // Bestellpositionen ohne Länge
  S.positionen.forEach(p => { if (p.aid === 'A-22') p.l = ''; });
  S.mitarbeiter.forEach(ma => Object.entries(ma.groessen).forEach(([aid, v]) => { if (aid === 'A-22' && v.l) v.l = ''; }));
  const stats = {
    bestandVorher: S0.lager.filter(l => l.aid === 'A-22').reduce((s, l) => s + l.bestand, 0),
    lagerZeilenVorher: S0.lager.filter(l => l.aid === 'A-22').length,
    ma: S.mitarbeiter.length, lagerAlle: S.lager.reduce((s, l) => s + l.bestand, 0), pos: S.positionen.length, best: S.bestellungen.length,
    mindestVorher: m0, mindestNachher: m, groessen: a.groessen
  };
  const buf = await exportWorkbookWithOrg(S);
  const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return { b64: btoa(s), stats };
}"""
CHECK = """async(b64)=>{
  const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  const st = await importWorkbook(bin.buffer);
  const a = st.artikel.find(x => x.id === 'A-22');
  const l22 = st.lager.filter(l => l.aid === 'A-22');
  return { typ: a.typ, groessen: a.groessen, mindest: a.mindest, hasLaenge: hasLaenge(a), bestand: l22.reduce((s, l) => s + l.bestand, 0), lagerZeilen: l22.length,
    laengen: l22.filter(l => l.l).length, maLaengen: st.mitarbeiter.filter(m => Object.entries(m.groessen).some(([aid, v]) => aid === 'A-22' && v.l)).length,
    posLaengen: st.positionen.filter(p => p.aid === 'A-22' && p.l).length, ma: st.mitarbeiter.length, lagerAlle: st.lager.reduce((s, l) => s + l.bestand, 0), best: st.bestellungen.length, aus: st.ausgaben.length, hist: st.groessenhistorie.length };
}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/ubuntu/kleider/dist/Arbeitskleider-Tool.html'); await pg.wait_for_timeout(800)
        src = base64.b64encode(open(SRC, 'rb').read()).decode()
        r = await pg.evaluate(JS, src)
        open(DST, 'wb').write(base64.b64decode(r['b64']))
        print('statistik', r['stats'])
        print('kontrolle', await pg.evaluate(CHECK, r['b64']))
        print('errs', errs)
        await b.close()
asyncio.run(main())
