// Drives a headless Chrome over its DevTools protocol, for a screenshot that needs a click first (the dashboard's Chat tab,
// whose session is opened by clicking it, as a person would). Used by shoot-dashboard.py.
// usage: node cdp-shot.mjs <url> <out.png> [width] [height] [scale] [steps-json]
// steps: [{"click":"css selector","frame":true?}, {"wait":ms}]
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const [url, out, w = '1440', h = '900', scale = '1', stepsJson = '[]'] = process.argv.slice(2);
const steps = JSON.parse(stepsJson);
const port = 9333 + Math.floor(Math.random() * 400);
const chrome = spawn('google-chrome', ['--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars', `--remote-debugging-port=${port}`,
  `--user-data-dir=${mkdtempSync(join(tmpdir(), 'cdp-'))}`, `--window-size=${w},${h}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target;
for (let i = 0; i < 50 && !target; i++) { await sleep(200); try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page') } catch {} }
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let n = 0; const pending = new Map();
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) } });
const send = (method, params = {}) => new Promise((r) => { const id = ++n; pending.set(id, r); ws.send(JSON.stringify({ id, method, params })) });
await send('Emulation.setDeviceMetricsOverride', { width: +w, height: +h, deviceScaleFactor: +scale, mobile: false });
await send('Page.enable');
await send('Page.navigate', { url });
await sleep(6000);
// Finds an element by selector in the page or in any same- or cross-origin iframe, and returns its centre in page pixels.
const centre = async (sel) => {
  const r = await send('Runtime.evaluate', { expression: `(()=>{const q=(d,ox,oy)=>{const e=d.querySelector(${JSON.stringify(sel)});if(e){const b=e.getBoundingClientRect();return [ox+b.left+b.width/2,oy+b.top+b.height/2]}for(const f of d.querySelectorAll('iframe')){try{const b=f.getBoundingClientRect();const x=q(f.contentDocument,ox+b.left,oy+b.top);if(x)return x}catch(e){}}return null};return JSON.stringify(q(document,0,0))})()`, returnByValue: true });
  return JSON.parse(r.result.result.value);
};
for (const s of steps) {
  if (s.wait) await sleep(s.wait);
  if (s.eval) await send('Runtime.evaluate', { expression: s.eval });
  if (s.click || s.at) {
    const p = s.at || await centre(s.click);
    if (!p) { console.error('not found: ' + s.click); continue }
    for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x: p[0], y: p[1], button: 'left', clickCount: 1 });
  }
}
await sleep(1500);
const shot = await send('Page.captureScreenshot', { format: 'png' });
writeFileSync(out, Buffer.from(shot.result.data, 'base64'));
ws.close(); chrome.kill();
