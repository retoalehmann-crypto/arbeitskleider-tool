"""Test v1.0.20 – Offene Bestellungen MA:
Aufnehmen (reserviert / zu bestellen), Reservierung reduziert Verfügbarkeit im Bestellformular,
Sammelbestellung, Lieferung mit Direktausgabe, Abgabe aus Lager, Erledigung, Excel-Rundreise.
Alle Daten nur im Browser-Speicher des Tests (echte DB wird nicht verändert)."""
import json, asyncio, base64, pathlib, subprocess, sys, shutil
from playwright.async_api import async_playwright

D = pathlib.Path('/home/ubuntu/kleider')
DIST = D / 'dist' / 'Arbeitskleider-Tool.html'
DB = pathlib.Path('/home/ubuntu/Arbeitskleider-Datenbank.xlsx')
OUT = D / 'testout'; OUT.mkdir(exist_ok=True)
PROFILE = OUT / 'profil_anf7'
subprocess.run([sys.executable, str(D / 'build.py'), '--public'], capture_output=True, check=True)
res = {}

FILL = """async (b64) => {
  const bin = atob(b64); const buf = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  S = await importWorkbook(buf.buffer); setAktBereich('tp', false); render();
  /* Artikel mit Lagerbestand >= 3 (Bereich tp-Mitarbeiter mit aktivem Profil) */
  const mit = S.lager.filter(l => l.bestand >= 3 && S.artikel.some(a => a.id === l.aid && a.aktiv !== false)).sort((x, y) => y.bestand - x.bestand);
  const v1 = mit[0];
  const ma = S.mitarbeiter.find(m => m.status === 'aktiv' && bereichOk(m.bereich) === 'tp');
  const ma2 = S.mitarbeiter.find(m => m.status === 'aktiv' && bereichOk(m.bereich) === 'tp' && m.id !== ma.id);
  /* Artikel ohne Bestand der gewählten Grösse */
  const leer = S.lager.find(l => l.bestand === 0 && S.artikel.some(a => a.id === l.aid && a.aktiv !== false)) || { aid: v1.aid, g: artikelGroessen(ARTIKEL(v1.aid))[artikelGroessen(ARTIKEL(v1.aid)).length - 1], l: '' };
  return { ma: ma.id, maName: maName(ma), ma2: ma2.id, ma2Name: maName(ma2), aid: v1.aid, g: v1.g, l: v1.l || '', bestand: v1.bestand,
           leer: { aid: leer.aid, g: leer.g, l: leer.l || '', bestand: lagerBestand(leer.aid, leer.g, leer.l || '') }, aName: ARTIKEL(v1.aid).name, alName: (ARTIKEL(leer.aid) || {}).name };
}"""


async def main():
    async with async_playwright() as p:
        if PROFILE.exists(): shutil.rmtree(PROFILE)
        ctx = await p.chromium.launch_persistent_context(str(PROFILE), viewport={'width': 1360, 'height': 900})
        await ctx.add_init_script('window.__zbNoLock = true;')
        pg = ctx.pages[0] if ctx.pages else await ctx.new_page()
        pg.set_default_timeout(15000); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + str(DIST), wait_until='commit'); await pg.wait_for_timeout(900)
        if await pg.locator('[data-act=welcome-new]').count():
            await pg.click('[data-act=welcome-new]'); await pg.wait_for_timeout(500)
        db_b64 = base64.b64encode(DB.read_bytes()).decode('ascii')
        info = await pg.evaluate(FILL, db_b64)
        print('Daten:', info)

        # ---------- 1) Formular: Stück an Lager -> reserviert ----------
        await pg.evaluate("()=>go('anforderungen')"); await pg.wait_for_timeout(200)
        await pg.click('[data-act=anf-new]'); await pg.wait_for_timeout(200)
        await pg.select_option('#anfMa', info['ma'])
        await pg.evaluate("(i)=>{const s=document.getElementById('anfArt'); s.value=i.aid; s.dispatchEvent(new Event('change',{bubbles:true}));}", info)
        if info['l']:
            await pg.select_option('#anfL', info['l'])
        await pg.select_option('#anfG', info['g'])
        await pg.fill('#anfMenge', '2')
        f1 = await pg.evaluate("()=>({erg:document.getElementById('anfErg').textContent, info:document.getElementById('anfInfo').textContent, res:document.getElementById('anfRes').textContent})")
        res['1 vorschau'] = f1['erg'] == '2 / 0' and 'reserviert' in f1['info']
        print('1 Vorschau:', f1)
        await pg.click('[data-act=anf-save]'); await pg.wait_for_timeout(300)
        s1 = await pg.evaluate("(i)=>{const A=S.anforderungen.find(a=>a.ma===i.ma); const ps=anfPosVon(A); return {id:A.id, n:ps.length, p0:ps[0], st:ps[0]&&anfPosStatus(ps[0]), resv:reserviertMenge(i.aid,i.g,i.l), offen:anfOffen(A), txt:document.getElementById('content').textContent};}", info)
        res['1 reserviert'] = s1['id'] == 'AN-0001' and s1['n'] == 1 and s1['p0']['reserviert'] and s1['p0']['menge'] == 2 and s1['st'] == 'abholbereit' and s1['resv'] == 2 and s1['offen'] and 'abholbereit · reserviert' in s1['txt']
        print('1 gespeichert:', {k: v for k, v in s1.items() if k != 'txt'})
        await pg.screenshot(path=str(OUT / 'anf_ansicht.png'), full_page=True)

        # ---------- 2) Verfügbarkeit im Bestellformular reduziert ----------
        s2 = await pg.evaluate("(i)=>{UI.cart=[{mid:i.ma,name:'x',aid:i.aid,g:i.g,l:'',menge:1,bereich:'tp'}]; const c=cartCalc()[0]; UI.cart=[]; return {frei:c.frei, aus:c.ausLager, zu:c.zuBestellen, best:c.bestand};}", info)
        res['2 reserve abgezogen'] = s2['aus'] == 1 and s2['zu'] == 0 and s2['frei'] == info['bestand'] - 2
        print('2 Bestellformular:', s2)

        # ---------- 3) Nicht an Lager -> zu bestellen (Split bei Teilbestand) ----------
        s3 = await pg.evaluate("""(i)=>{ UI.anfBid=i.ma2; openAnfForm(''); const s=document.getElementById('anfArt'); s.value=i.aid; s.dispatchEvent(new Event('change',{bubbles:true})); if(i.l){const L=document.getElementById('anfL'); L.value=i.l; L.dispatchEvent(new Event('change',{bubbles:true}));} const g=document.getElementById('anfG'); g.value=i.g; g.dispatchEvent(new Event('change',{bubbles:true})); document.getElementById('anfMenge').value=i.bestand; saveAnf('');
          const A=S.anforderungen.find(a=>a.ma===i.ma2); const ps=anfPosVon(A); return {id:A.id, ps:ps.map(p=>({m:p.menge,r:p.reserviert,st:anfPosStatus(p),id:p.id})), frei:lagerBestand(i.aid,i.g,i.l)-reserviertMenge(i.aid,i.g,i.l)}; }""", info)
        # bestand (z. B. 5) minus 2 reserviert -> 3 frei; Menge = bestand (5) -> 3 reserviert + 2 zu bestellen
        frei = info['bestand'] - 2
        ok3 = len(s3['ps']) == 2 and s3['ps'][0]['r'] and s3['ps'][0]['m'] == frei and s3['ps'][1]['m'] == 2 and s3['ps'][1]['st'] == 'zu bestellen' and s3['ps'][1]['id'].endswith('-2')
        res['3 split bestand/reserve'] = ok3
        print('3 Split:', s3)
        # ganz ohne Bestand
        s3b = await pg.evaluate("""(i)=>{ UI.anfBid=i.ma; openAnfForm(''); const s=document.getElementById('anfArt'); s.value=i.leer.aid; s.dispatchEvent(new Event('change',{bubbles:true})); if(i.leer.l){const L=document.getElementById('anfL'); L.value=i.leer.l; L.dispatchEvent(new Event('change',{bubbles:true}));} const g=document.getElementById('anfG'); g.value=i.leer.g; g.dispatchEvent(new Event('change',{bubbles:true})); document.getElementById('anfMenge').value=2; saveAnf('');
          const A=S.anforderungen[S.anforderungen.length-1]; const p=anfPosVon(A)[0]; return {id:A.id, m:p.menge, r:p.reserviert, st:anfPosStatus(p), aid:p.aid, g:p.g}; }""", info)
        res['3 nicht an lager'] = s3b['st'] == 'zu bestellen' and not s3b['r']
        print('3b nicht an Lager:', s3b)

        # ---------- 4) Sammelbestellung ----------
        n_zub = await pg.evaluate("()=>S.anfPos.filter(p=>anfPosStatus(p)==='zu bestellen').length")
        await pg.click('[data-act=anf-best-open]'); await pg.wait_for_timeout(200)
        n_rows = await pg.locator('.modal .ab-i').count()
        await pg.click('[data-act=anf-best-save]'); await pg.wait_for_timeout(300)
        s4 = await pg.evaluate("()=>{const b=S.bestellungen[S.bestellungen.length-1]; const ps=S.positionen.filter(p=>p.nr===b.nr); return {nr:b.nr, n:b.notiz, pos:ps.map(p=>({anf:p.anf, bestellt:p.bestellt, mid:p.mid, v:p.vermerk})), st:S.anfPos.filter(p=>p.bestelltNr===b.nr).map(p=>anfPosStatus(p)), modal:(document.querySelector('.modal h3')||{}).textContent};}")
        res['4 sammelbestellung'] = n_rows == n_zub and len(s4['pos']) == n_zub and all(p['anf'] for p in s4['pos']) and all(x == 'bestellt' for x in s4['st']) and s4['n'] == 'Offene Bestellungen MA' and ('Bestellung ' + s4['nr'] + ' erfasst') == s4['modal']
        print('4 Sammel:', n_rows, n_zub, s4['nr'], s4['modal'])
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(150)
        # Kein Doppelbestellen
        await pg.evaluate("()=>{const nr=anfBestellen([S.positionen.find(p=>p.anf).anf]); window.__dup = nr;}")
        res['4 kein doppelbestellen'] = await pg.evaluate("()=>window.__dup === ''")
        # Bestellung als bestellt markieren, Teil-Lieferung direkt ausgeben -> anf-Position automatisch abgegeben
        s4b = await pg.evaluate("""async ()=>{ const b=S.bestellungen[S.bestellungen.length-1]; b.status='bestellt'; const vor=S.ausgaben.length;
          openDeliver(b.nr); document.querySelector('.dl-n[data-i="1"]').value='0'; const inp=document.querySelector('.dl-n[data-i="0"]'); inp.value='1'; document.querySelector('.dl-i[data-i="0"]').checked=true; saveDeliver(b.nr);
          const ps=S.positionen.filter(p=>p.nr===b.nr); const p=ps[0]; const ap=S.anfPos.find(x=>x.id===p.anf);
          return {abgegeben:ap.abgegeben, gel:p.geliefert, stB:b.status, aus:S.ausgaben.length-vor, lager:lagerBestand(p.aid,p.g,p.l)}; }""")
        res['4 lieferung direkt'] = s4b['abgegeben'] == 1 and s4b['gel'] == 1 and s4b['aus'] == 1 and s4b['stB'] == 'teilweise geliefert'
        print('4b Lieferung direkt:', s4b)
        # Restliche Lieferung ins Lager -> abholbereit (geliefert)
        s4c = await pg.evaluate("""()=>{ const b=S.bestellungen[S.bestellungen.length-1]; const lagerVor=lagerBestand(S.positionen.filter(p=>p.nr===b.nr)[0].aid,S.positionen.filter(p=>p.nr===b.nr)[0].g,S.positionen.filter(p=>p.nr===b.nr)[0].l);
          openDeliver(b.nr); document.querySelector('.dl-i[data-i="0"]').checked=false; saveDeliver(b.nr);
          const p=S.positionen.filter(p=>p.nr===b.nr)[0]; const ap=S.anfPos.find(x=>x.id===p.anf); return {st:anfPosStatus(ap), txt:anfStatusText(ap), bst:b.status, lager:lagerBestand(p.aid,p.g,p.l)-lagerVor}; }""")
        res['4 lieferung ins lager'] = s4c['st'] == 'abholbereit' and 'geliefert' in s4c['txt'] and s4c['lager'] > 0
        print('4c Lieferung ins Lager:', s4c)
        await pg.keyboard.press('Escape')

        # ---------- 5) Abgeben reservierter Position (aus Lager) ----------
        s5 = await pg.evaluate("""()=>{ const ap=S.anfPos.find(p=>p.reserviert && !p.storniert && p.abgegeben===0 && !p.bestelltNr); const best=lagerBestand(ap.aid,ap.g,ap.l); const ausVor=S.ausgaben.length;
          openAnfAbgabe(ap.id); saveAnfAbgabe(ap.id); const A=ANF(ap.anf); const aus=S.ausgaben[S.ausgaben.length-1];
          return {abgegeben:ap.abgegeben, menge:ap.menge, st:anfPosStatus(ap), bestDiff:best-lagerBestand(ap.aid,ap.g,ap.l), ausN:S.ausgaben.length-ausVor, bem:aus.bemerkung, mid:aus.mid, am:ap.abgegebenAm, erl:!!A.erledigtAm, offen:anfOffen(A)}; }""")
        res['5 abgabe'] = s5['abgegeben'] == s5['menge'] and s5['st'] == 'abgegeben' and s5['bestDiff'] == s5['menge'] and s5['ausN'] == 1 and s5['bem'].startswith('AN-') and s5['am'] and s5['erl'] and not s5['offen']
        print('5 Abgabe:', s5)

        # ---------- 6) Erledigte Anforderung, Excel-Rundreise ----------
        s6 = await pg.evaluate("""async ()=>{ const snap=()=>JSON.stringify({a:S.anforderungen.map(a=>[a.id,a.datum,a.ma,a.name,a.bereich,a.notiz,a.erledigtAm,a.storniert||false]), p:S.anfPos.map(p=>[p.id,p.anf,p.aid,p.g,p.l,p.menge,p.vermerk,p.reserviert,p.bestelltNr,p.abgegeben,p.abgegebenAm,p.storniert||false]), pos:S.positionen.map(p=>[p.nr,p.anf||'',p.geliefert])});
          const vor=snap(); S=await importWorkbook(await exportWorkbookWithOrg(S)); const nach=snap(); return {vor:JSON.parse(vor), nach:JSON.parse(nach), zaeh:S.zaehler.anforderung}; }""")
        diffs = [k for k in ['a', 'p', 'pos'] if json.dumps(s6['vor'][k]) != json.dumps(s6['nach'][k])]
        res['6 excel rundreise'] = not diffs and s6['zaeh'] == len(s6['nach']['a'])
        if diffs:
            for k in diffs:
                for x, y in zip(s6['vor'][k], s6['nach'][k]):
                    if x != y: print('  DIFF', k, x, '->', y)
        print('6 Rundreise:', diffs, s6['zaeh'])

        # ---------- 7) Entfernen ----------
        print('vor 7')
        a = await pg.evaluate("()=>{ UI.anfBid=S.mitarbeiter.find(m=>m.status==='aktiv').id; openAnfForm(''); const s=document.getElementById('anfArt'); s.value=S.artikel[0].id; s.dispatchEvent(new Event('change',{bubbles:true})); const g=document.getElementById('anfG'); g.value=artikelGroessen(S.artikel[0])[0]; g.dispatchEvent(new Event('change',{bubbles:true})); return {art:S.artikel[0].id, aktiv:S.artikel[0].aktiv, g:UI.anfG, ma:UI.anfBid}; }")
        print('7a', a)
        await pg.evaluate("()=>{ saveAnf(''); }"); print('7b')
        await pg.evaluate("()=>{ const A=S.anforderungen[S.anforderungen.length-1]; window.__A=A.id; const p=anfPosVon(A)[0]; window.__P=p.id; }"); print('7c')
        await pg.evaluate("()=>{ window.__pr=anfPosStorno(window.__P); }"); await pg.wait_for_timeout(200); await pg.click('.modal [data-c=\"1\"]'); await pg.wait_for_timeout(300); await pg.evaluate("()=>window.__pr"); print('7d')
        s7 = await pg.evaluate("()=>{const A=ANF(window.__A); const p=S.anfPos.find(x=>x.id===window.__P); return {id:A.id, st:p.storniert, res:p.reserviert, erl:!!A.erledigtAm, offen:anfOffen(A)};}")
        res['7 entfernen'] = s7['st'] and not s7['res'] and s7['erl'] and not s7['offen']
        print('7 Entfernen:', s7)
        # ---------- 8) Navigation / Badge / Dashboard ----------
        await pg.evaluate("()=>go('dashboard')"); await pg.wait_for_timeout(200)
        dash = await pg.evaluate("()=>({kpi:!!document.querySelector('[data-act=nav][data-v=anforderungen].kpi'), nav:!!document.querySelector('#nav [data-v=anforderungen]'), title:[...document.querySelectorAll('#nav a')].map(a=>a.textContent.trim()).find(t=>t.startsWith('Offene'))})")
        res['8 dashboard/nav'] = bool(dash['kpi'] and dash['nav'] and dash['title'] and dash['title'].startswith('Offene Bestellungen MA'))
        print('8:', dash)
        res['keine fehler'] = not errs
        if errs: print('Fehler:', errs)
        print('RESULT:', res)
        print('ALLE OK' if all(res.values()) else 'FEHLER')
        await ctx.close()

asyncio.run(main())
