"""Baut die Single-File-HTML.
  python3 build.py            -> Vollversion mit Startdaten (Mitarbeiter + Artikel): /home/ubuntu/Arbeitskleider-Tool.html
  python3 build.py --public   -> Öffentliche Version (nur Artikel, keine Mitarbeiterdaten): dist/Arbeitskleider-Tool.html
"""
import pathlib, re, sys, subprocess
d = pathlib.Path('/home/ubuntu/kleider')
pub = '--public' in sys.argv
libs = '\n'.join((d / 'lib' / f).read_text() for f in ['exceljs.min.js', 'xlsx.full.min.js', 'jspdf.umd.min.js', 'jspdf.autotable.min.js'])
core = (d / 'core.js').read_text()
APP_VERSION = re.search(r"APP_VERSION\s*=\s*'([^']+)'", core).group(1)
data = (d / ('data.public.json' if pub else 'data.json')).read_text().replace('</', '<\\/')
css = (d / 'app.css').read_text()
es = lambda s: s.replace('</script>', '<\\/script>')
exports = subprocess.run(['node', str(d / 'tools' / 'export_toplevel.js'), str(d / 'core.js'), str(d / 'ui.js')], capture_output=True, text=True, check=True).stdout
out = (d / 'template.html').read_text()
for k, v in [('__CSS__', css), ('__LIBS__', libs), ('__UPDATE__', es((d / 'lib' / 'lz-string.min.js').read_text()) + '\n' + es((d / 'update.js').read_text())),
             ('__DATA__', data), ('__VERSION__', APP_VERSION), ('__CORE__', es(core)), ('__UI__', es((d / 'ui.js').read_text())), ('__EXPORTS__', exports)]:
    out = out.replace(k, v)
p = (d / 'dist' / 'Arbeitskleider-Tool.html') if pub else pathlib.Path('/home/ubuntu/Arbeitskleider-Tool.html')
p.parent.mkdir(exist_ok=True)
p.write_text(out, encoding='utf-8')
print(p, round(p.stat().st_size / 1024 / 1024, 2), 'MB', 'Version', APP_VERSION)
