"""Erstellt ein Release für GitHub:
  - baut die öffentliche Version (ohne Mitarbeiterdaten) nach dist/
  - kopiert sie als Arbeitskleider-Tool.html ins Repo-Root
  - schreibt version.json (Version aus core.js, Datum, Änderungen aus CHANGELOG.txt, SHA-256)
Aufruf: python3 release.py ["Änderung 1|Änderung 2"]"""
import subprocess, hashlib, json, pathlib, re, sys, datetime
d = pathlib.Path('/home/ubuntu/kleider')
subprocess.run([sys.executable, str(d / 'build.py'), '--public'], check=True)
core = (d / 'core.js').read_text()
ver = re.search(r"APP_VERSION\s*=\s*'([^']+)'", core).group(1)
datum = re.search(r"APP_DATUM\s*=\s*'([^']+)'", core).group(1)
html = (d / 'dist' / 'Arbeitskleider-Tool.html').read_bytes()
(d / 'Arbeitskleider-Tool.html').write_bytes(html)
def abschnitt(v):
    teile = re.split(r'(?m)^##\s+(\S+)\s*$', (d / 'CHANGELOG.txt').read_text())
    for i in range(1, len(teile), 2):
        if teile[i] == v: return teile[i + 1]
    return None
if len(sys.argv) > 1:
    notizen = sys.argv[1].split('|')
else:
    notizen = (abschnitt(ver) or '').strip().splitlines()
notizen = [n.lstrip('- ').strip() for n in notizen if n.strip()]
j = {'version': ver, 'datum': datum, 'datei': 'Arbeitskleider-Tool.html', 'sha256': hashlib.sha256(html).hexdigest(), 'notizen': notizen}
(d / 'version.json').write_text(json.dumps(j, ensure_ascii=False, indent=2) + '\n')
(d / 'dist' / 'version.json').write_text(json.dumps(j, ensure_ascii=False, indent=2) + '\n')
print('Release', ver, j['sha256'][:12], '|', len(notizen), 'Notizen')
