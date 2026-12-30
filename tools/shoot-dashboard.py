"""Takes the screenshots for the dashboard section: the real dashboard, one image per tab, from its design preview
in Debug mode (sample data, no server or login). Also writes where each tab sits in the tab bar, so the page can make
the tabs in the image clickable. Run it again whenever the dashboard changes:

    python3 tools/shoot-dashboard.py            (the product repository is expected at ../openflask, built)
    PRODUCT_DIR=/path/to/openflask python3 tools/shoot-dashboard.py

Look at each picture before you commit it: the chat can show a folder of your computer.

Writes assets/img/dashboard/<tab>.webp (2x) and <tab>-1440.webp (1x), and assets/js/dashboard-tabs.js. Needs google-chrome and Pillow.
"""
import json, os, re, subprocess, sys, tempfile, time, urllib.parse, urllib.request
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(HERE)
PRODUCT = os.environ.get('PRODUCT_DIR', os.path.join(os.path.dirname(SITE), 'openflask'))
OUT = os.path.join(SITE, 'assets/img/dashboard')
W, H, SCALE, PORT = 1440, 765, 2, 4150  # 15% shorter than a laptop screen: the lower part held nothing to see
# The tabs shown, in the dashboard's order.
TABS = ['chat', 'live', 'work', 'workflows', 'schedules', 'queue', 'pipelines', 'skills', 'agents', 'repos']
# Chat is the real chat with the preview's sample conversation (it needs opencode installed). It opens on its list of
# conversations, so the shot clicks the one there first, as a person would; this is where that row sits at 1440 wide.
CHAT_ROW = [333, 272]
# Pipelines opens on the overview; the shot opens the standard pipeline, whose steps say more. By its address: a click would leave the mouse on it.
PIPELINE = "document.getElementById('map-frame').contentWindow.location.hash='standard-pipeline'"
# Debug mode marks its status line as sample data; the picture leaves that mark out (and nothing else).
CLEAN = ("const s=document.getElementById('status');const f=()=>{if(s&&s.innerHTML.includes('MOCK DATA · '))"
         "s.innerHTML=s.innerHTML.replace('MOCK DATA · ','')};f();s&&new MutationObserver(f).observe(s,{childList:true,subtree:true});")
RECTS = ("const r=[...document.querySelectorAll('nav.tabs button')].map(b=>{const x=b.getBoundingClientRect();"
         "return{view:b.dataset.view,name:b.textContent.trim(),x:x.left,y:x.top,w:x.width,h:x.height}});"
         "const p=document.createElement('pre');p.id='tabrects';p.textContent=JSON.stringify(r);document.body.appendChild(p);")

def chrome(url, *args):
    return subprocess.run(['google-chrome', '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
                           f'--window-size={W},{H}', '--virtual-time-budget=9000', *args, url],
                          capture_output=True, text=True, timeout=120).stdout

def page(view, run):
    return f'http://127.0.0.1:{PORT}/?mock&run={urllib.parse.quote(run)}#{view}'

os.makedirs(OUT, exist_ok=True)
server = subprocess.Popen(['node', 'scripts/dev/dashboard-preview.mjs'], cwd=PRODUCT, env={**os.environ, 'PREVIEW_ROLE': 'member'},
                          stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    for _ in range(400):  # the sample chat server takes a while to start
        try: urllib.request.urlopen(f'http://127.0.0.1:{PORT}/me', timeout=1); break
        except OSError: time.sleep(.2)
    else: sys.exit('the dashboard preview did not start (is the product built? npm run build)')
    with tempfile.TemporaryDirectory() as tmp:
        for view in TABS:
            png = os.path.join(tmp, view + '.png')
            # In real time, not the browser's fast-forwarded clock: the pipeline map and the chat draw in frames of their own.
            steps = {'chat': [{'eval': CLEAN}, {'wait': 4000}, {'at': CHAT_ROW}, {'wait': 5000}],
                     'pipelines': [{'eval': CLEAN}, {'wait': 2500}, {'eval': PIPELINE}, {'wait': 1500}]}.get(view, [{'eval': CLEAN}, {'wait': 2500}])
            subprocess.run(['node', os.path.join(HERE, 'cdp-shot.mjs'), f'http://127.0.0.1:{PORT}/?mock#{view}', png,
                            str(W), str(H), str(SCALE), json.dumps(steps + [{'eval': CLEAN}])], check=True, timeout=180)
            full = Image.open(png).convert('RGB')
            full.save(os.path.join(OUT, view + '.webp'), 'WEBP', quality=88, method=6)
            full.resize((1440, 765), Image.LANCZOS).save(os.path.join(OUT, view + '-1440.webp'), 'WEBP', quality=82, method=6)  # for screens that show it at 1x
            print('shot', view)
    dom = chrome(page('live', CLEAN + RECTS), '--dump-dom')
    rects = json.loads(re.search(r'<pre id="tabrects">(.*?)</pre>', dom, re.S).group(1).replace('&amp;', '&'))
finally:
    server.terminate()

# Each tab's place as a share of the image, so it holds at any size the image is shown.
tabs = [{'view': t['view'], 'name': t['name'], 'shot': t['view'] in TABS,
         'box': [round(t['x'] / W * 100, 3), round(t['y'] / H * 100, 3), round(t['w'] / W * 100, 3), round(t['h'] / H * 100, 3)]}
        for t in rects]
with open(os.path.join(SITE, 'assets/js/dashboard-tabs.js'), 'w') as f:
    f.write('// Written by tools/shoot-dashboard.py: each dashboard tab, whether it has a screenshot, and where it sits in the\n'
            '// image as left, top, width and height in percent. Do not edit; run the script again.\n'
            f'window.DASHBOARD_TABS={json.dumps(tabs)};\n')
print('tabs', len(tabs))
