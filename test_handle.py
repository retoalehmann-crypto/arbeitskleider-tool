import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///home/ubuntu/kleider/dist/Arbeitskleider-Tool.html'); await pg.wait_for_timeout(800)
        await pg.click('[data-act=welcome-new]'); await pg.wait_for_timeout(500)
        xlsx = await pg.evaluate("async()=>{const buf=await exportWorkbookWithOrg(S);const u=new Uint8Array(buf);let s='';for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s)}")
        r = await pg.evaluate("""async(b64)=>{
          const bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
          const tot={name:'Arbeitskleider-Datenbank.xlsx', requestPermission:async()=>'granted', queryPermission:async()=>'granted', getFile:async()=>{throw new DOMException('A requested file or directory could not be found at the time an operation was processed.','NotFoundError');}};
          const gut={name:'Datenbank-neu.xlsx', requestPermission:async()=>'granted', getFile:async()=>new File([bytes],'Datenbank-neu.xlsx')};
          fileHandle=tot; window.__pickerCalls=0;
          window.showOpenFilePicker=async()=>{window.__pickerCalls++;return [gut];};
          const toasts=[]; const ot=window.toast; window.toast=(m,k)=>{toasts.push(m); return ot(m,k);};
          await pickOpen(); await new Promise(r=>setTimeout(r,500));
          const a={picker:window.__pickerCalls, handle:fileHandle&&fileHandle.name, toasts:toasts.slice()};
          fileHandle=tot; toasts.length=0; window.__pickerCalls=0;
          await reloadHandle(); await new Promise(r=>setTimeout(r,500));
          const b={picker:window.__pickerCalls, handle:fileHandle&&fileHandle.name, toasts:toasts.slice()};
          fileHandle=tot; toasts.length=0; window.__pickerCalls=0;
          await loadHandle(tot,false,false); const c={toasts:toasts.slice(), handle:fileHandle};
          const d=fehlerText(new DOMException('x','NotReadableError'),'a.xlsx');
          window.toast=ot; return {a,b,c,d};
        }""", xlsx)
        import json; print(json.dumps(r, ensure_ascii=False, indent=1)); print('errs', errs)
        await b.close()
asyncio.run(main())
