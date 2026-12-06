"""Converte a exportação em caminhos relativos (para hospedar numa subpasta qualquer)."""
import re, pathlib, sys
root = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'out')
n = 0
for f in root.rglob('*'):
    if f.suffix not in ('.html', '.js', '.css', '.txt'):
        continue
    s = f.read_text(encoding='utf-8', errors='ignore'); o = s
    if f.suffix == '.css':
        s = s.replace('url(/_next/static/media/', 'url(../media/')
    else:
        s = re.sub(r'(?<=["\'(\\])/_next/', './_next/', s)
    if s != o:
        f.write_text(s, encoding='utf-8'); n += 1
print('arquivos ajustados:', n)
