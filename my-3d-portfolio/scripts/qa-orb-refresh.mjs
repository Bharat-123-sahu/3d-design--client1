import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const output = 'artifacts/qa/orb-refresh';
await mkdir(output, { recursive: true });
const profile = await mkdtemp(join(tmpdir(), 'portfolio-orb-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  '--headless=new', '--remote-debugging-port=9237', `--user-data-dir=${profile}`,
  '--no-first-run', '--no-default-browser-check', '--ignore-gpu-blocklist',
  '--disable-gpu-sandbox', '--window-size=1440,900', 'about:blank',
], { windowsHide: true, stdio: 'ignore' });
const report = { checks: [], errors: [] };
let ws;
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
try {
  let tabs;
  for (let i = 0; i < 50; i++) {
    try { tabs = await (await fetch('http://127.0.0.1:9237/json/list')).json(); break; }
    catch { await delay(200); }
  }
  ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise(resolve => ws.onopen = resolve);
  let sequence = 0;
  const pending = new Map();
  ws.onmessage = event => {
    const message = JSON.parse(event.data);
    if (message.id) pending.get(message.id)?.(message);
    if (message.method === 'Runtime.exceptionThrown') report.errors.push(message.params.exceptionDetails);
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error')
      report.errors.push(message.params.args.map(a => a.value || a.description).join(' '));
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++sequence;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`Timed out: ${method}`)); }, 30000);
    pending.set(id, result => {
      clearTimeout(timer); pending.delete(id);
      result.error ? reject(new Error(JSON.stringify(result.error))) : resolve(result.result);
    });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async expression => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
    return result.result?.value;
  };
  const waitFor = async (expression, label) => {
    for (let i = 0; i < 100; i++) {
      if (await evaluate(expression)) return;
      await delay(200);
    }
    throw new Error(`Timed out: ${label}`);
  };
  const check = (name, data, condition) => {
    report.checks.push({ name, data, passed: !!condition });
    console.log(name, JSON.stringify(data));
    assert.ok(condition, name);
  };
  const screenshot = async name => {
    const result = await send('Page.captureScreenshot', { format: 'png' });
    await writeFile(`${output}/${name}.png`, Buffer.from(result.data, 'base64'));
  };
  const route = async (id, path) => {
    await evaluate(`document.querySelector('.character-nav__trigger')?.click()`);
    await delay(250);
    await evaluate(`document.querySelector('[data-destination="${id}"]')?.click()`);
    await waitFor(`location.pathname === '${path}' && document.documentElement.dataset.appState === 'content' && window.__THREE_SCENE__.liquidBlob.destination === '${id}'`, id);
    await delay(1000);
  };
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await send('Page.navigate', { url: 'http://127.0.0.1:4173/' });
  await waitFor(`document.querySelector('.thunder-intro')?.dataset.introState === 'READY'`, 'intro');
  await evaluate(`document.querySelector('[data-intro-start]').click()`);
  await waitFor(`document.documentElement.dataset.appState === 'world'`, 'world');
  await delay(3500);
  for (const width of [390, 360]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: 1, mobile: true });
    await delay(2200);
    const world = await evaluate(`(() => {
      const s = window.__THREE_SCENE__;
      return { scale: s.worldScene.worldGroup.scale.x, points: Object.values(s.worldScene.markers).map(m => {
        const p = m.getWorldPosition(s.camera.position.clone()).project(s.camera);
        return { x:p.x, y:p.y, z:p.z };
      }), emission: s.navManager.model.materials.cyberCyan.emissiveIntensity };
    })()`);
    check(`Mobile world fits ${width}px`, world, world.scale === 1 && world.emission === 0 && world.points.every(p => Math.abs(p.x) < .9 && Math.abs(p.y) < .9 && p.z < 1));
  }
  await screenshot('mobile-world');
  await route('home', '/');
  const mobile = await evaluate(`({ hero: !!document.querySelector('.destination-hero'), interactive: window.__THREE_SCENE__.liquidBlob.interactive, overflow: document.documentElement.scrollWidth > innerWidth })`);
  check('Home interactive on mobile', mobile, mobile.hero && mobile.interactive && !mobile.overflow);
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await delay(1500);
  const point = await evaluate(`(() => { const s=window.__THREE_SCENE__; const p=s.liquidBlob.group.position.clone().project(s.camera); return {x:(p.x+1)*innerWidth/2,y:(1-p.y)*innerHeight/2}; })()`);
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: point.x, y: point.y });
  await delay(550);
  const zoom = await evaluate(`window.__THREE_SCENE__.liquidBlob.hoverZoom`);
  check('Pointer hover zoom', zoom, zoom > .8);
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...point });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...point });
  await waitFor(`window.__THREE_SCENE__.liquidBlob.stickers.length > 0`, 'pointer sticker');
  await screenshot('desktop-home');
  const before = await evaluate(`JSON.stringify(Object.fromEntries(Object.entries(window.__THREE_SCENE__.liquidBlob.uniforms).filter(([k])=>['uColorA','uColorB','uGlow','uBase','uLight'].includes(k)).map(([k,v])=>[k,v.value])))`);
  await evaluate(`document.querySelector('[data-theme-toggle]').click()`);
  await delay(1100);
  const after = await evaluate(`JSON.stringify(Object.fromEntries(Object.entries(window.__THREE_SCENE__.liquidBlob.uniforms).filter(([k])=>['uColorA','uColorB','uGlow','uBase','uLight'].includes(k)).map(([k,v])=>[k,v.value])))`);
  check('Theme preserves orb shading', { identical: before === after, bloom: await evaluate(`window.__THREE_SCENE__.postProcessing.bloomPass.strength`) }, before === after);
  await screenshot('light-home');
  const burst = await evaluate(`(async () => {
    const s=window.__THREE_SCENE__, b=s.liquidBlob;
    await b.stickerField.ready;
    while (!b.bursting) {
      const p=b.group.position.clone().project(s.camera), r=s.container.getBoundingClientRect();
      const hit=b.hitTest(r.left+(p.x+1)*r.width/2,r.top+(1-p.y)*r.height/2,s.camera,r);
      if(!hit || !await b.addSticker(null,hit)) throw new Error('Sticker failed');
    }
    return { bursting: b.bursting, count:b.stickers.length, cycles:b.burstCount };
  })()`);
  check('Full orb bursts', burst, burst.bursting && burst.count === 24);
  await waitFor(`!window.__THREE_SCENE__.liquidBlob.bursting`, 'recovery');
  const recovery = await evaluate(`({ count:window.__THREE_SCENE__.liquidBlob.surfaceStickers.count,scale:window.__THREE_SCENE__.liquidBlob.burst.scale,interactive:window.__THREE_SCENE__.liquidBlob.interactive })`);
  check('Orb recovers empty and usable', recovery, recovery.count === 0 && recovery.scale === 1 && recovery.interactive);
  await evaluate(`window.scrollTo(0, innerHeight * 1.4)`);
  await delay(1500);
  const scroll = await evaluate(`({ x:window.__THREE_SCENE__.liquidBlob.layout.x,focus:window.__THREE_SCENE__.liquidBlob.focus,blur:window.__THREE_SCENE__.postProcessing.jellyFocusPass.uniforms.uBlur.value })`);
  check('Scroll keeps orb centered and blurred', scroll, Math.abs(scroll.x) < .001 && scroll.focus > .9 && scroll.blur > 2);
  await evaluate(`window.scrollTo(0, scrollY + document.querySelector('.cta-section').getBoundingClientRect().top - 100)`);
  await delay(1500);
  const cta = await evaluate(`({ reveal:window.__THREE_SCENE__.liquidBlob.ctaReveal,focus:window.__THREE_SCENE__.liquidBlob.focus })`);
  check('Contact CTA gradually reveals orb', cta, cta.reveal > .8 && cta.focus < .3);
  await screenshot('contact-reveal');
  const action = await evaluate(`(() => { const el=document.querySelector('.cta-section__actions'),r=el.getBoundingClientRect(),s=getComputedStyle(el);return {top:r.top,opacity:s.opacity,visibility:s.visibility}; })()`);
  check('Contact button remains visible', action, action.top > 0 && action.top < 900 && Number(action.opacity) > .95 && action.visibility === 'visible');
  for (const [id,path] of [['work','/work'],['about','/about'],['contact','/contact'],['home','/']]) {
    await route(id,path);
    const state = await evaluate(`({ hero:!!document.querySelector('.destination-hero'), interactive:window.__THREE_SCENE__.liquidBlob.interactive, focus:window.__THREE_SCENE__.liquidBlob.focus, controls:document.querySelectorAll('.jelly-controls').length })`);
    check(`Route ${id} presentation`, state, id === 'home' ? state.hero && state.interactive && state.controls === 1 : !state.hero && !state.interactive && state.focus > .9 && state.controls === 0);
  }
  await send('Emulation.setEmulatedMedia', { features: [{name:'prefers-reduced-motion',value:'reduce'}] });
  await delay(500);
  const reduced = await evaluate(`(() => {const b=window.__THREE_SCENE__.liquidBlob;b.burstAndRecover(); return {reduced:b.reduced,bursting:b.bursting,scale:b.burst.scale};})()`);
  check('Reduced motion recovery', reduced, reduced.reduced && !reduced.bursting && reduced.scale === 1);
  check('No browser errors', report.errors, report.errors.length === 0);
} catch (error) {
  report.failure = error.stack;
  process.exitCode = 1;
  console.error(error);
} finally {
  await writeFile(`${output}/report.json`, JSON.stringify(report, null, 2));
  if (ws?.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ id: 999999, method: 'Browser.close' }));
    await delay(500);
  }
  ws?.close();
  chrome.kill();
}
