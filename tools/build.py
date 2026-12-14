"""Builds what the page loads: one stylesheet and one script instead of eight and four, with the small script that places
the dashboard inlined where it must run before the first paint. The sources stay in assets/css and assets/js; the results
are written to assets/dist/ with a hash in their names (so they can be cached for a year), and index.html is updated.
Python only, nothing to install. Run it after changing anything in assets/css or assets/js, then commit:

    python3 tools/build.py
"""
import hashlib, pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent
CSS = ['site', 'features', 'map', 'dashboard', 'featgrid', 'timeline', 'usecases', 'responsive']
JS = ['dashboard-tabs', 'dashboard', 'checks', 'menu']          # in this order; glide.js is inlined separately


def css_min(text):
    text = re.sub(r'/\*.*?\*/', '', text, flags=re.S)
    text = re.sub(r'\s+', ' ', text)
    text = re.sub(r'\s*([{};,])\s*', r'\1', text)          # around braces, semicolons and commas
    text = re.sub(r':\s+', ':', text)                      # after a colon (never before: ".a :hover" differs from ".a:hover")
    text = text.replace(';}', '}')
    return text.strip()


def js_min(text):
    # only what is certain: whole-line comments and blank lines (the scripts are small and the host compresses them)
    lines = [l.rstrip() for l in text.split('\n') if l.strip() and not l.strip().startswith('//')]
    return '\n'.join(lines)


def write_hashed(kind, ext, body):
    dist = root / 'assets' / 'dist'; dist.mkdir(exist_ok=True)
    name = f'{kind}.{hashlib.sha1(body.encode()).hexdigest()[:10]}.{ext}'
    for old in dist.glob(f'{kind}.*.{ext}'):
        old.unlink()
    (dist / name).write_text(body)
    return f'assets/dist/{name}'


def block(html, name, content):
    pat = re.compile(rf'<!-- build:{name} -->.*?<!-- /build:{name} -->', re.S)
    assert pat.search(html), f'marker build:{name} missing in index.html'
    return pat.sub(lambda m: f'<!-- build:{name} -->{content}<!-- /build:{name} -->', html, count=1)


css = ''.join(css_min((root / 'assets/css' / f'{n}.css').read_text()) for n in CSS)
js = '\n'.join(js_min((root / 'assets/js' / f'{n}.js').read_text()) for n in JS)
glide = js_min((root / 'assets/js/glide.js').read_text())
assert '</script' not in glide

page = root / 'index.html'; html = page.read_text()
html = block(html, 'css', f'\n<link rel="stylesheet" href="{write_hashed("site", "css", css)}">\n')
html = block(html, 'glide', f'\n<script>{glide}</script>\n')
html = block(html, 'js', f'\n<script defer src="{write_hashed("app", "js", js)}"></script>\n')
page.write_text(html)
print('css', len(css), 'bytes;  js', len(js), 'bytes;  inline glide', len(glide), 'bytes')
