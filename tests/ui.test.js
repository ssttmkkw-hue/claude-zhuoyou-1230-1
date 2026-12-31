/* 用本机 Chrome 的调试协议发真实触摸，不需要安装依赖。
   运行：node tools/test.js（分四份并行）或 node --test tests/*.test.js（依次跑，十分钟以上）。
   可用 CHROME 指定浏览器，ONLY=字样 只跑名字里带它的，SHOTS 指定截图目录，UI_PART=2/4 只跑四份里的第二份。 */
'use strict';
const nodeTest = require('node:test');
/* 各测试用独立的浏览器环境，互不依赖，可以按次序轮流分到几份里 */
const [part, parts] = (process.env.UI_PART || '1/1').split('/').map(Number);
let dealt = 0;
const test = (name, fn) => { if (process.env.ONLY && !name.includes(process.env.ONLY)) return; if (dealt++ % parts === part - 1) nodeTest(name, fn); };
test.before = nodeTest.before;
test.after = nodeTest.after;
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const BASE = '/some-project/'; // 模拟 GitHub Pages 项目子路径
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
let server, chrome, profile, ws, origin, nextId = 1;
const waiting = new Map();
const problems = [], requests = [], contexts = [];

function send(method, params = {}, sessionId) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    /* 机器休眠或快照恢复后，连接可能悄悄断掉。半分钟没有回音就报错，不要一直等 */
    const late = setTimeout(() => { waiting.delete(id); reject(new Error(`浏览器没有回应：${method}`)); }, 30000);
    const done = f => x => { clearTimeout(late); f(x); };
    waiting.set(id, { resolve: done(resolve), reject: done(reject) });
    ws.send(JSON.stringify({ id, method, params, sessionId }));
  });
}

test.before(async () => {
  server = http.createServer((req, res) => {
    const p = new URL(req.url, 'http://x').pathname;
    const rel = p.startsWith(BASE) ? p.slice(BASE.length) || 'index.html' : null;
    const file = rel && path.join(ROOT, rel);
    if (!file || !file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    res.end(fs.readFileSync(file));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  origin = `http://127.0.0.1:${server.address().port}`;
  profile = fs.mkdtempSync(path.join(os.tmpdir(), 'xz-'));
  chrome = spawn(process.env.CHROME || 'google-chrome',
    ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank']);
  const url = await new Promise((resolve, reject) => {
    let log = '';
    chrome.stderr.on('data', d => { const m = (log += d).match(/ws:\/\/\S+/); if (m) resolve(m[0]); });
    chrome.on('error', reject);
    chrome.on('exit', () => reject(new Error(log)));
  });
  ws = new WebSocket(url);
  await new Promise(r => { ws.onopen = r; });
  /* 浏览器中途退出时立刻报错，不要一直等 */
  ws.onclose = () => { for (const w of waiting.values()) w.reject(new Error('浏览器连接断开')); waiting.clear(); };
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) {
      const w = waiting.get(m.id); waiting.delete(m.id);
      return m.error ? w.reject(new Error(m.error.message)) : w.resolve(m.result);
    }
    if (m.method === 'Runtime.exceptionThrown') problems.push(m.params.exceptionDetails.exception?.description || 'exception');
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') problems.push('console.error');
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') problems.push(m.params.entry.text);
    if (m.method === 'Network.requestWillBeSent') requests.push(m.params.request.url);
  };
});

/* 每项测试完就关掉它开的页面，不然越积越多，机器忙时 Chrome 会卡住 */
nodeTest.afterEach(async () => {
  for (const browserContextId of contexts.splice(0)) await send('Target.disposeBrowserContext', { browserContextId }).catch(() => {});
});

test.after(() => {
  ws?.close(); chrome?.kill(); server?.close();
  server?.closeAllConnections();
});

/* 种子 27（单人）：第一题“离开”，三名对手都选了 1、7，没有人选 2、3、4，小满选得最多；第二题“守护”。
   每个页面用独立的浏览器环境，互不共享存档。start 为空时停在首页，before 是页面脚本之前运行的代码。 */
async function openPage(width, height, { seed = 27, start = '#action', before = '', context, query = '', auto = false } = {}) {
  const { browserContextId } = context ? { browserContextId: context } : await send('Target.createBrowserContext');
  if (!context) contexts.push(browserContextId);
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, p) => send(m, p, sessionId);
  for (const d of ['Page', 'Runtime', 'Log', 'Network']) await s(`${d}.enable`);
  await s('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: true });
  await s('Emulation.setTouchEmulationEnabled', { enabled: true });
  if (!auto) await s('Page.addScriptToEvaluateOnNewDocument', { source: 'try { localStorage.setItem("xinzhao-auto", "0") } catch {}' });
  if (before) await s('Page.addScriptToEvaluateOnNewDocument', { source: before });
  await s('Page.navigate', { url: `${origin}${BASE}?seed=${seed}${query}` });
  const js = async expression => {
    const r = await s('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description);
    return r.result.value;
  };
  const ready = async () => { for (let i = 0; i < 100 && !(await js('document.readyState === "complete" && !!document.querySelector("#action").textContent')); i++) await sleep(30); };
  await ready();
  const tapAt = async (x, y) => {
    await s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  const centre = sel => js(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`);
  if (start) { await tapAt(...await centre(start)); await sleep(400); }
  if (start === '#third' && await js('document.getElementById("ways").open')) { await tapAt(...await centre('#waysHere')); await sleep(400); }
  return {
    s, js, tapAt, centre, context: browserContextId,
    reload: async () => { await s('Page.reload'); await sleep(200); await ready(); },
    tap: async sel => { await tapAt(...await centre(sel)); await sleep(30); },
    text: sel => js(`document.querySelector(${JSON.stringify(sel)}).textContent`),
    picked: () => js('[...document.querySelectorAll(".pick[aria-pressed=true]")].map(b=>[...document.querySelectorAll(".pick")].indexOf(b)+1).join()'),
    isOpen: id => js(`document.getElementById("${id}").open`),
    settle: () => sleep(400),
    key: async (key, code = key, windowsVirtualKeyCode, text) => {
      await s('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode, text });
      await s('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode });
      await sleep(30);
    },
    shot: async name => {
      if (!process.env.SHOTS) return;
      const { data } = await s('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(process.env.SHOTS, `${width}-${name}.png`), Buffer.from(data, 'base64'));
    },
    close: () => send('Target.disposeBrowserContext', { browserContextId })
  };
}
const card = n => `.card:nth-child(${n}) .pick`;
const zoom = n => `[data-zoom="${n - 1}"]`;

/* 可见按钮：至少 44×44、在视口内、中心点没被别的东西盖住；页面没有横向滚动 */
const AUDIT = `(()=>{
  const scope = [...document.querySelectorAll('dialog[open]')].at(-1) || document, bad = [];
  /* 大图的框要正好四比五，否则画会溢出画框 */
  for (const e of scope.querySelectorAll('.big svg')) {
    const r = e.getBoundingClientRect(), o = e.parentNode.getBoundingClientRect();
    if (r.width && (Math.abs(r.height / r.width - 1.25) > .01 || r.width < 150 || r.left < o.left - 1 || r.top < o.top - 1 || r.right > o.right + 1 || r.bottom > o.bottom + 1)) bad.push('大图框 ' + r.width + 'x' + r.height);
  }
  for (const b of scope.querySelectorAll('button')) {
    const r = b.getBoundingClientRect();
    if (!r.width || b.closest('details, .share, .log, .loghead, .albumbody')) continue;
    if (b.closest('.wall, .opener')) { if (r.width < 44 || r.height < 44 || r.left < 0 || r.right > innerWidth) bad.push('图片墙 ' + r.width + 'x' + r.height); continue; }
    const name = b.getAttribute('aria-label') || b.textContent;
    if (r.width < 44 || r.height < 44) bad.push(name + ' 太小 ' + r.width + 'x' + r.height);
    /* 结果页往下滚过之后，滚出去的按钮不算出屏，只查宽度 */
    if (b.closest('.result')?.scrollTop > 0) { if (r.left < 0 || r.right > innerWidth) bad.push(name + ' 横向出屏'); continue; }
    if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) bad.push(name + ' 超出视口');
    if (!b.contains(document.elementFromPoint(r.left + r.width/2, r.top + r.height/2))) bad.push(name + ' 被遮挡');
  }
  const m = document.querySelector('.minds'), box = m.getBoundingClientRect();
  if (m.offsetWidth && m.firstChild && (m.firstChild.getBoundingClientRect().left < box.left - .5 || m.lastChild.getBoundingClientRect().right > box.right + .5)) bad.push('偏好栏超出边距');
  const d = document.documentElement;
  for (const e of document.querySelectorAll('.seat')) if (e.getBoundingClientRect().right > innerWidth) bad.push('席位出屏');
  for (const e of document.querySelectorAll('.home, .gate, .result')) if (e.offsetWidth && e.scrollWidth > e.clientWidth) bad.push('内容横向溢出');
  if (d.scrollWidth > innerWidth) bad.push('横向滚动');
  if (d.scrollHeight > innerHeight) bad.push('纵向滚动');
  return bad;
})()`;

/* 文字没有被格子截掉，提示行没有撑开 */
const FITS = `[...document.querySelectorAll('.minds, .seat, .who, .status, .hits, .hint, .board li, .log li')]
  .filter(e => e.offsetWidth && (e.scrollWidth > e.clientWidth + 1 || (!e.matches('.who') && e.scrollHeight > e.clientHeight + 1))).map(e => e.className + e.textContent + [e.scrollWidth, e.clientWidth, e.scrollHeight, e.clientHeight, e.getBoundingClientRect().height])`;
const seatStars = p => p.js('[...document.querySelectorAll(".seat b")].map(b => Number(b.textContent))');

for (const [w, h] of [[320, 568], [390, 844], [430, 932], [390, 664]]) {
  test(`${w}×${h}：选图、上限、放大、取消、锁定全流程`, async () => {
    const p = await openPage(w, h);
    assert.deepEqual(await p.js(AUDIT), []);
    await p.shot('1-start');

    await p.tap('#action');
    assert.equal(await p.isOpen('confirm'), false, '空选不应打开确认');
    assert.match(await p.text('#hint'), /至少选 1 张/);

    for (let n = 1; n <= 6; n++) await p.tap(card(n));
    await p.tap(card(7));
    assert.equal(await p.picked(), '1,2,3,4,5,6');
    assert.match(await p.text('#hint'), /最多 6 张/);
    await p.shot('2-full');
    await p.tap(card(2));
    assert.equal(await p.picked(), '1,3,4,5,6');

    await p.tap(zoom(7));
    assert.equal(await p.isOpen('preview'), true);
    assert.equal(await p.picked(), '1,3,4,5,6', '放大不应改变勾选');
    await p.settle();
    assert.deepEqual(await p.js(AUDIT), []);
    await p.shot('3-preview');
    await p.tap('#previewPick');
    assert.equal(await p.picked(), '1,3,4,5,6,7');
    await p.tap('#previewNext');
    await p.tap('#previewPick');
    assert.match(await p.text('#previewCaption'), /最多 6 张/);
    await p.tap('#previewClose');
    assert.equal(await p.isOpen('preview'), false);
    await p.settle();

    await p.tap('#action');
    await p.settle();
    assert.deepEqual(await p.js(AUDIT), []);
    await p.shot('4-confirm');
    await p.tap('#confirmBack');
    assert.equal(await p.isOpen('sealed'), false);
    await p.settle();
    await p.tap(card(7));
    assert.equal(await p.text('#action'), '锁定 5 张');
    await p.tap('#action');
    await p.settle();
    await p.tap('#confirmLock');
    await p.settle();
    assert.equal(await p.isOpen('sealed'), true);
    assert.match(await p.text('#sealedDark'), /你选的张数最多/);
    assert.deepEqual(await p.js(AUDIT), []);
    await p.shot('5-sealed');
    await p.tap('#sealedGo');
    await p.settle();
    assert.deepEqual(await p.js(AUDIT), []);
    await p.shot('6-myturn');

    await p.tap('#action');
    assert.match(await p.text('#hint'), /先点一张/);
    await p.tap(card(2));
    assert.match(await p.text('#hint'), /你没选这张/);
    assert.equal(await p.picked(), '1,3,4,5,6', '锁定后不可改');
    await p.tap(card(3));
    await p.tap(card(1));
    assert.equal(await p.text('#action'), '指第 1 张', '确认前可改指别的图');
    assert.equal(await p.js('document.querySelectorAll(".hits").length'), 0, '只点中还没有揭开');
    await p.shot('7-aim');
    await p.tap('#action');
    assert.match(await p.text('#hint'), /各得 2 星/);
    assert.deepEqual(await seatStars(p), [2, 2, 2, 2]);
    assert.deepEqual(await p.js(FITS), [], '四席同时得星');
    assert.deepEqual(await p.js(AUDIT), []);
    await p.settle();
    await p.tap(card(3));
    assert.match(await p.text('#hint'), /现在轮到阿陶/);
    await p.shot('8-revealed');

    // 把剩下的走完，中途从大图里指一次
    let viaPreview = false;
    for (let i = 0; i < 12 && await p.text('#action') !== '看结算'; i++) {
      if (await p.text('#action') === '点一张你选过的图') {
        const n = await p.js('[...document.querySelectorAll(".pick")].findIndex(b => b.getAttribute("aria-disabled") === "false") + 1');
        if (viaPreview) await p.tap(card(n));
        else {
          viaPreview = true;
          await p.tap(zoom(n));
          await p.settle();
          assert.equal(await p.text('#previewPick'), '准备指这张');
          await p.tap('#previewPick');
          await p.settle();
          assert.equal(await p.text('#action'), `指第 ${n} 张`);
        }
      }
      await p.tap('#action');
      await p.settle();
      assert.deepEqual(await p.js(AUDIT), []);
      assert.deepEqual(await p.js(FITS), []);
    }
    assert.ok(viaPreview);
    await p.shot('9-last');
    const live = await seatStars(p);
    await p.tap('#action');
    await p.settle();
    assert.deepEqual(await p.js(AUDIT), []);
    assert.deepEqual(await p.js(FITS), []);
    assert.match(await p.text('#hint'), /^你得 \d+ 星/);
    const board = await p.js('[...document.querySelectorAll(".board .total")].map(e=>parseInt(e.textContent))');
    assert.deepEqual(board, live.slice().sort((x, y) => y - x));
    assert.equal(await p.js('document.querySelectorAll(".log small").length === document.querySelectorAll(".log li").length'), true, '每张图都有解释');
    assert.match(await p.text('.log .miss small'), /为什么没有共鸣.*阿陶.*小满.*老顾/);
    await p.shot('10-result');
    await p.js('document.querySelector(".miss").scrollIntoView()');
    await p.shot('10-reasons');

    await p.tap('#action');
    assert.equal(await p.text('#word'), '守护');
    assert.equal(await p.picked(), '');
    assert.equal(await p.js('document.querySelectorAll(".hits").length'), 0);
    await p.close();
  });
}

test('连点不会穿透到新露出的按钮', async () => {
  const p = await openPage(320, 568);
  // 同一位置连点两下：第二下落在确认面板的按钮上
  await p.tap(card(5));
  const lockAt = await p.centre('#action');
  await p.tapAt(...lockAt); await p.tapAt(...lockAt);
  await sleep(50);
  assert.equal(await p.isOpen('confirm'), true);
  assert.equal(await p.isOpen('sealed'), false);
  await p.settle();
  await p.tap('#confirmBack');
  await p.settle();
  // 预览刚打开时马上点到“选这张”
  await p.tapAt(...await p.centre(zoom(9)));
  await p.tapAt(...await p.centre('#previewPick'));
  await sleep(50);
  assert.equal(await p.isOpen('preview'), true);
  assert.equal(await p.picked(), '5');
  await p.settle();
  // 关闭按钮连点：第二下落在首页
  const closeAt = await p.centre('#previewClose');
  await p.tapAt(...closeAt); await p.tapAt(...closeAt);
  await sleep(50);
  assert.equal(await p.isOpen('preview'), false);
  assert.equal(await p.picked(), '5');
  await p.close();
});

test('按住后滑走不算点击', async () => {
  const p = await openPage(320, 568);
  const [x, y] = await p.centre(card(5));
  await p.s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let i = 1; i <= 6; i++) await p.s('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + i * 14, y }] });
  await p.s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await sleep(80);
  assert.equal(await p.picked(), '');
  await p.close();
});

test('键盘：空格勾选，方向键翻图，Esc 关闭并还回焦点', async () => {
  const p = await openPage(390, 844);
  await p.js(`document.querySelector('${card(1)}').focus()`);
  await p.key(' ', 'Space', 32, ' ');
  assert.equal(await p.picked(), '1');
  await p.key('Tab', 'Tab', 9);
  await p.key('Enter', 'Enter', 13, '\r');
  assert.equal(await p.isOpen('preview'), true);
  await p.key('ArrowRight', 'ArrowRight', 39);
  assert.match(await p.text('#previewCaption'), /^2 \/ 9/);
  await p.key('Escape', 'Escape', 27);
  assert.equal(await p.isOpen('preview'), false);
  assert.equal(await p.js('document.activeElement.dataset.zoom'), '1');
  await p.close();
});

test('自己坠落后旁观到底，下一轮由下家先指；连点不会替对手走棋', async () => {
  const p = await openPage(320, 568);
  await p.tap(card(2));
  await p.tap('#action'); await p.settle();
  await p.tap('#confirmLock'); await p.settle();
  assert.match(await p.text('#sealedDark'), /小满选的张数最多/);
  await p.tap('#sealedGo'); await p.settle();
  await p.tap(card(2));
  const at = await p.centre('#action');
  await p.tapAt(...at); await p.tapAt(...at);
  await sleep(50);
  assert.match(await p.text('#hint'), /你指第 2 张，没有别人选，坠落。还没得过星，不倒扣/);
  assert.equal(await p.js('document.querySelectorAll(".hits").length'), 1);
  await p.settle();
  await p.shot('11-fallen');
  for (let i = 0; i < 12 && await p.text('#action') !== '看结算'; i++) {
    assert.match(await p.text('#action'), /^看(阿陶|小满|老顾)指图$/);
    await p.tap('#action'); await p.settle();
    assert.deepEqual(await p.js(FITS), []);
  }
  assert.equal((await seatStars(p))[0], 0);
  await p.tap('#action'); await p.settle();
  await p.shot('12-fallen-result');
  await p.tap('#action'); await p.settle();
  await p.tap(card(5));
  await p.tap('#action'); await p.settle();
  await p.tap('#confirmLock'); await p.settle();
  await p.key('Escape', 'Escape', 27); await p.settle();
  assert.equal(await p.isOpen('sealed'), false);
  assert.equal(await p.text('#action'), '看阿陶指图');
  await p.close();
});

test('揭开前不解释，揭开后大图里能看到依据；同种子再开完全一样', async () => {
  const p = await openPage(320, 568);
  const cards = '() => [...document.querySelectorAll(".pick")].map(b => b.dataset.card).join()';
  const first = await p.js(`(${cards})()`);
  assert.deepEqual(await p.js(FITS), []);
  await p.tap(card(1));
  await p.tap('#action'); await p.settle();
  await p.tap('#confirmLock'); await p.settle();
  await p.tap('#sealedGo'); await p.settle();
  await p.tap(zoom(6)); await p.settle();
  assert.doesNotMatch(await p.text('#previewCaption'), /[“”]|觉得|看到|留意到|没有把握|都选了/, '没揭开的图不能透露对手');
  await p.tap('#previewClose'); await p.settle();
  await p.tap(card(1));
  await p.tap('#action'); await p.settle();
  await p.tap(zoom(1)); await p.settle();
  assert.match(await p.text('#previewCaption'), /各得 2 星.*阿陶.+：“.+。”/);
  assert.deepEqual(await p.js(AUDIT), []);
  await p.shot('13-why');
  await p.close();
  const q = await openPage(320, 568), other = await openPage(320, 568, { seed: 13 });
  assert.equal(await q.js(`(${cards})()`), first);
  assert.notEqual(await other.js(`(${cards})()`), first);
  await q.close(); await other.close();
});

test('加载后断网仍可走完一轮并开下一轮', async () => {
  const p = await openPage(390, 844);
  await p.s('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await p.tap(card(4));
  await p.tap('#action'); await p.settle();
  await p.tap('#confirmLock'); await p.settle();
  await p.tap('#sealedGo'); await p.settle();
  await p.tap(card(4));
  for (let i = 0; i < 14 && await p.text('#word') === '离开'; i++) { await p.tap('#action'); await p.settle(); }
  assert.equal(await p.text('#word'), '守护');
  await p.close();
});

const pickAndLock = async (p, ...ns) => {
  for (const n of ns) await p.tap(card(n));
  await p.tap('#action'); await p.settle();
  await p.tap('#confirmLock'); await p.settle();
};
const ownCard = p => p.js('[...document.querySelectorAll(".pick")].findIndex(b => b.getAttribute("aria-disabled") === "false") + 1');
const ticks = p => p.js('document.querySelectorAll(".pick[aria-pressed=true]").length');
const saved = p => p.js('JSON.parse(JSON.parse(localStorage.getItem("xinzhao-save")).data)');
/* 页面里不许出现的暗选痕迹：勾选标记、可指标记、确认缩略图、“你选过”字样 */
const LEAKS = `[...document.querySelectorAll('.pick[aria-pressed=true], .pick[aria-disabled=false], #confirmThumbs svg')].length
  + (/你选过/.test([...document.querySelectorAll('.pick')].map(b => b.getAttribute('aria-label')).join()) ? 1 : 0)`;

/* 把当前这一轮揭完，停在本轮结算 */
async function finishRound(p, check) {
  for (let i = 0; i < 40; i++) {
    const text = await p.text('#action');
    if (text === '看结算') { await p.tap('#action'); await p.settle(); return; }
    if (text === '点一张你选过的图') await p.tap(card(await ownCard(p)));
    await p.tap('#action'); await p.settle();
    if (check) await check();
  }
  throw new Error('这一轮没有结束');
}

for (const [w, h] of [[320, 568], [390, 844], [430, 932]]) {
  test(`${w}×${h}：首页、单人四轮到总榜、回看、同题重玩`, async () => {
    const p = await openPage(w, h, { start: null });
    assert.deepEqual(await p.js(AUDIT), []);
    assert.equal(await p.js('document.getElementById("home").scrollHeight <= document.getElementById("home").clientHeight + 1'), true, '首页一屏放得下');
    await p.shot('20-home');
    await p.tap('#action'); await p.settle();
    const seen = [], words = [], sums = [0, 0, 0, 0];
    for (let n = 1; n <= 4; n++) {
      assert.match(await p.text('#count'), new RegExp(`第 ${n} / 4 轮`));
      seen.push(...await p.js('[...document.querySelectorAll(".pick")].map(b => b.dataset.card)'));
      words.push(await p.text('#word'));
      await p.shot(`21-round${n}`);
      await pickAndLock(p, 1, 5);
      await p.tap('#sealedGo'); await p.settle();
      assert.equal(await p.js('document.querySelector(".seat.turn .badge").textContent'), '你陶满顾'[n - 1], '每轮由下一席先指');
      await finishRound(p);
      (await seatStars(p)).forEach((v, s) => { sums[s] += v; });
      assert.deepEqual(await p.js(AUDIT), []);
      if (n > 1) {
        const line = await p.js('[...document.querySelectorAll(".ladder li")].map(e => e.querySelector("span").textContent + e.querySelector("b").textContent)');
        assert.deepEqual(line.slice().sort(), ['你', '阿陶', '小满', '老顾'].map((name, s) => name + sums[s]).sort());
      }
      assert.equal(await p.text('#action'), n < 4 ? `开始第 ${n + 1} 轮` : '看总榜');
      await p.tap('#action'); await p.settle();
    }
    assert.equal(new Set(seen).size, 36, '四轮不重图');
    assert.equal(new Set(words).size, 4);
    assert.match(await p.text('#hint'), new RegExp(`^你四轮共得 ${sums[0]} 星，(并列)?第 \\d 名$`));
    assert.deepEqual(await p.js('[...document.querySelectorAll("#result > .board .total")].map(e => parseInt(e.textContent))'), sums.slice().sort((a, b) => b - a));
    assert.deepEqual(await p.js(AUDIT), []);
    assert.deepEqual(await p.js(FITS), []);
    await p.shot('22-final');
    assert.equal(await p.js('document.querySelectorAll(".rapport li").length'), 3);
    assert.match(await p.text('.tempers'), /阿陶眼尖嘴快.*偶尔为船心软.*小满.*小动物.*老顾.*月亮/);
    await p.js('document.querySelector("details:nth-of-type(2)").scrollIntoView({ block: "center" })');
    await p.tap('details:nth-of-type(2) summary');
    assert.equal(await p.js('document.querySelector("details:nth-of-type(2)").open'), true);
    assert.ok(await p.js('document.querySelectorAll("details:nth-of-type(2) .log li").length > 1'));
    assert.deepEqual(await p.js(AUDIT), []);
    await p.shot('23-review');
    await p.reload(); await p.settle();
    assert.equal(await p.text('#word'), '总榜', '刷新后仍在总榜，不重复入账');
    assert.deepEqual(await p.js('[...document.querySelectorAll("#result > .board .total")].map(e => parseInt(e.textContent))'), sums.slice().sort((a, b) => b - a));
    await p.tap('#second'); await p.settle();
    assert.equal(await p.text('#word'), words[0]);
    assert.deepEqual(await p.js('[...document.querySelectorAll(".pick")].map(b => b.dataset.card)'), seen.slice(0, 9), '同题重玩完全一样');
    await p.close();
  });
}

for (const [w, h] of [[320, 568], [390, 844], [430, 932]]) {
  test(`${w}×${h}：两人同机走完一局再换题，交接前后不露暗选`, async () => {
    const p = await openPage(w, h, { start: '#second' });
    assert.match(await p.text('#gate'), /请交给甲/);
    await p.shot('30-gate');
    const names = ['甲', '阿陶', '乙', '老顾'], words = [];
    let hands = 0;
    for (let n = 1; n <= 4; n++) {
      words.push(await p.text('#word'));
      for (const [who, picks] of [['甲', [1, 2]], ['乙', [1, 3, 4]]]) {
        assert.match(await p.text('#gate'), new RegExp(`请交给${who}`));
        assert.equal(await p.js('document.querySelectorAll(".pick").length'), 0, '交接时图也卸掉');
        assert.equal(await p.js(LEAKS), 0);
        assert.deepEqual(await p.js(AUDIT), []);
        await p.tap('#action'); await p.settle();
        assert.equal(await p.picked(), '', '下一位从零选起');
        assert.deepEqual(await p.js(AUDIT), []);
        assert.deepEqual(await p.js(FITS), []);
        assert.match(await p.text('#minds'), /^陶阿陶看物件顾老顾看构图$/);
        await pickAndLock(p, ...picks);
      }
      assert.equal(await p.js(LEAKS), 0, '公布张数时没有暗选');
      assert.match(await p.text('#sealedTally'), /甲2 张.*乙3 张/);
      await p.tap('#sealedGo'); await p.settle();
      await finishRound(p, async () => {
        const label = await p.text('#action');
        const own = await ticks(p);
        if (/^点一张/.test(label)) { hands++; assert.equal(own, label && (await p.text('#hint')).startsWith('甲') ? 2 : 3, '只标当前领航员的勾选'); if (n === 1) await p.shot('31-duo-mine'); }
        else { assert.equal(await p.js(LEAKS), 0, label); if (n === 1 && /^我是/.test(label)) await p.shot('32-duo-public'); }
        assert.deepEqual(await p.js(AUDIT), []);
        assert.deepEqual(await p.js(FITS), []);
      });
      assert.match(await p.text('#hint'), /^甲得 -?\d+ 星，.*；乙得 -?\d+ 星，/);
      assert.deepEqual(await p.js(FITS), []);
      if (n === 1) await p.shot('33-duo-result');
      await p.tap('#action'); await p.settle();
    }
    assert.match(await p.text('#hint'), /^甲四轮共得 .*；乙四轮共得 /);
    assert.deepEqual((await p.js('[...document.querySelectorAll("#result > .board .sum b")].map(e => e.textContent)')).sort(), names.sort());
    assert.ok(hands >= 4, '真人指过图，暗选检查确实跑过');
    await p.shot('34-duo-final');
    await p.tap('#action'); await p.settle();
    assert.match(await p.text('#gate'), /请交给甲/, '换题后仍是双人局');
    assert.ok(!words.includes(await p.text('#word')), '换题后换一组词');
    await p.close();
  });
}

test('刷新恢复：选图途中、锁定后、揭图途中都回到最后一步', async () => {
  const p = await openPage(390, 844);
  await p.tap(card(1)); await p.tap(card(5));
  await p.reload();
  assert.equal(await p.picked(), '1,5');
  await pickAndLock(p);
  await p.reload();
  assert.equal(await p.isOpen('sealed'), false);
  assert.match(await p.text('#hint'), /你先指/);
  await p.tap(card(1)); await p.tap('#action'); await p.settle();
  await p.tap('#action'); await p.settle();
  const before = await saved(p), stars = await seatStars(p), hits = await p.js('document.querySelectorAll(".hits").length');
  assert.deepEqual([before.roundNo, before.stage, before.log[0].moves.length], [1, 'reveal', 2]);
  assert.ok(before.id && before.seed === '27' && before.seq > 0 && 'actor' in before);
  await p.reload();
  assert.deepEqual(await seatStars(p), stars);
  assert.equal(await p.js('document.querySelectorAll(".hits").length'), hits);
  assert.deepEqual(await saved(p), before);
  // 坏掉的存档：回到首页，不报错
  await p.js('localStorage.setItem("xinzhao-save", localStorage.getItem("xinzhao-save").replace("reveal", "final"))');
  await p.reload();
  assert.equal(await p.js('document.body.classList.contains("athome") && document.getElementById("resume").hidden'), true);
  await p.close();
});

test('双人局刷新或切到后台后，都要重新确认才显示暗选', async () => {
  const p = await openPage(390, 844, { start: '#second' });
  const hide = () => p.js(`Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange')); delete document.hidden`);
  await p.tap('#action'); await p.settle();
  await p.tap(card(1)); await p.tap(card(2));
  await p.tap('#action'); await p.settle();
  assert.equal(await p.isOpen('confirm'), true);
  await hide();
  assert.equal(await p.isOpen('confirm'), false);
  assert.equal(await p.js(LEAKS), 0);
  assert.match(await p.text('#gate'), /请交给甲/);
  await p.settle(); await p.tap('#action'); await p.settle();
  assert.equal(await p.picked(), '1,2', '草稿还在');
  await p.reload();
  assert.equal(await p.js(LEAKS), 0);
  await p.tap('#action'); await p.settle();
  await pickAndLock(p);
  await p.tap('#action'); await p.settle();
  await pickAndLock(p, 3);
  await p.tap('#sealedGo'); await p.settle();
  assert.equal(await p.text('#action'), '我是甲，看我的图');
  await p.tap(card(1));
  assert.match(await p.text('#hint'), /先交给甲/);
  await p.tap(zoom(1)); await p.settle();
  assert.equal(await p.text('#previewPick'), '还没揭开');
  await p.tap('#previewClose'); await p.settle();
  await p.tap('#action'); await p.settle();
  assert.equal(await ticks(p), 2);
  await p.tap(zoom(1)); await p.settle();
  assert.equal(await p.text('#previewPick'), '准备指这张');
  await hide();
  assert.equal(await p.isOpen('preview'), false);
  assert.equal(await p.js(LEAKS), 0);
  await p.close();
});

test('坠落后可一步跳到结算；菜单能重来、回首页、接着玩', async () => {
  const p = await openPage(320, 568);
  await pickAndLock(p, 2);
  await p.tap('#sealedGo'); await p.settle();
  assert.equal(await p.js('document.getElementById("second").hidden'), true, '还能指图时不能跳');
  await p.tap(card(2)); await p.tap('#action'); await p.settle();
  assert.equal(await p.text('#second'), '跳到结算');
  assert.deepEqual(await p.js(AUDIT), []);
  await p.shot('24-skip');
  await p.tap('#menuOpen'); await p.settle();
  assert.deepEqual(await p.js(AUDIT), []);
  await p.shot('25-menu');
  await p.tap('#menuHome'); await p.settle();
  assert.match(await p.text('#resume'), /继续上一局（单人标准，第 1 轮）/);
  assert.deepEqual(await p.js(AUDIT), []);
  await p.shot('26-home-resume');
  await p.tap('#resume'); await p.settle();
  await p.tap('#second'); await p.settle();
  assert.match(await p.text('#hint'), /^你得 0 星/);
  assert.ok(await p.js('document.querySelectorAll(".log li").length > 3'));
  await p.tap('#menuOpen'); await p.settle();
  await p.tap('#menuAgain'); await p.settle();
  assert.equal(await p.isOpen('menu'), true, '重来要点两次');
  await p.tap('#menuAgain'); await p.settle();
  assert.equal(await p.text('#word'), '离开');
  assert.match(await p.text('#count'), /第 1 \/ 4 轮/);
  assert.equal(await p.picked(), '');
  await p.close();
});

test('存储不可用：首页说明无法续玩，仍能玩完一轮', async () => {
  const p = await openPage(320, 568, { start: null, before: `Object.defineProperty(window, 'localStorage', { get() { throw new Error('off'); } })` });
  assert.match(await p.text('#noSave'), /本局无法续玩/);
  assert.equal(await p.js('document.getElementById("noSave").hidden'), false);
  assert.deepEqual(await p.js(AUDIT), []);
  await p.shot('27-nosave');
  await p.tap('#action'); await p.settle();
  await pickAndLock(p, 1);
  await p.tap('#sealedGo'); await p.settle();
  await finishRound(p);
  assert.equal(await p.text('#action'), '开始第 2 轮');
  await p.close();
});

const tickDemo = async p => { for (const n of [1, 2, 3]) await p.tap(card(n)); };
for (const [w, h] of [[320, 568], [390, 844], [430, 932]]) {
  test(`${w}×${h}：示范局回放两条甲席路径，看完直接开局`, async () => {
    const p = await openPage(w, h, { start: null });
    const check = async () => {
      assert.deepEqual(await p.js(AUDIT), []);
      assert.deepEqual(await p.js(FITS), []);
    };
    /* 底部按钮只占一行 */
    const oneLine = () => p.js('[...document.querySelectorAll("footer button")].every(b => { const r = document.createRange(); r.selectNodeContents(b); return !b.offsetWidth || r.getBoundingClientRect().height < 36; })');
    const opened = () => p.js('[...document.querySelectorAll(".card")].filter(c => c.querySelector(".hits")).map(c => [...c.parentNode.children].indexOf(c) + 1).join()');
    await p.tap('#demoOpen'); await p.settle();
    const cued = () => p.js('[...document.querySelectorAll(".card")].map((c, i) => c.classList.contains("cue") ? i + 1 : 0).filter(Boolean).join()');
    assert.equal(await p.picked(), '');
    assert.equal(await cued(), '1,2,3');
    await check(); await p.shot('40-demo-intro');
    await p.tap(card(5)); await p.tap('#action');
    assert.equal(await p.picked(), '', '没亮边的图不能选，没勾满不能锁');
    assert.match(await p.text('#hint'), /先点亮着边的图/);
    for (const n of [2, 1, 3]) { await p.tap(card(n)); await check(); }
    assert.equal(await p.picked(), '1,2,3');
    assert.match(await p.text('#hint'), /有点冒险/);
    await p.tap(card(1));
    assert.equal(await p.picked(), '1,2,3', '示范里勾好的不取消');
    await p.tap('#action'); await p.settle();
    assert.equal(await cued(), '1,3');
    await p.tap(card(2));
    assert.equal(await p.js('document.querySelectorAll(".hits").length'), 0);
    assert.match(await p.js('document.querySelectorAll(".seat")[0].textContent'), /黑暗.*剩 3 张/);
    await check(); await p.shot('41-demo-fork');

    const walk = async (button, stars, order) => {
      await p.tap(button); await p.settle();
      for (let i = 0; i < 4; i++) {
        assert.equal(await opened(), order.slice(0, i + 1).sort().join());
        assert.deepEqual(await seatStars(p), stars[i]);
        await check(); await p.shot(`42-demo-${order[0]}-${i + 1}`);
        if (i === 1) {
          await p.tap(zoom(order[0])); await p.settle();
          assert.equal(await p.text('#previewPick'), '已揭开');
          assert.doesNotMatch(await p.text('#previewCaption'), /觉得|看到|感到|留意到/);
          await p.tap('#previewClose'); await p.settle();
        }
        // 连点只走一步
        const mine = await cued();   // 轮到自己时，点亮边的图和按按钮一样
        const at = await p.centre(mine && w === 390 ? card(Number(mine)) : '#action');
        await p.tapAt(...at); await p.tapAt(...at); await p.settle();
      }
      assert.equal(await p.js('document.getElementById("result").hidden'), false);
      assert.equal(await oneLine(), true);
      await check(); await p.shot(`43-demo-result-${order[0]}`);
    };
    await walk(w === 390 ? card(1) : '#action', [[3, 3, 0, 0], [5, 5, 2, 0], [5, 5, 2, 0], [3, 5, 2, 0]], [1, 2, 4, 3]);
    assert.match(await p.js('document.querySelector(".board .me").textContent'), /3＋2，黑暗坠落 −2.*3 星/s);
    assert.equal(await p.text('#second'), '试试另一种');
    await walk('#second', [[0, 0, 0, 0], [0, 3, 0, 0], [0, 5, 2, 0], [0, 5, 2, 0]], [3, 1, 2, 4]);
    assert.match(await p.text('#result .rules'), /先指第 1 张：你 3，阿陶 5，小满 2，老顾 0.*先指第 3 张：你 0，阿陶 5，小满 2，老顾 0/s);
    assert.equal(await p.js('localStorage.getItem("xinzhao-save")'), null, '示范不存档');
    assert.equal(await p.text('#action'), '开始玩');
    await p.tap('#action'); await p.settle();
    assert.equal(await p.text('#word'), '离开');
    assert.equal(await p.picked(), '');
    await p.close();
  });
}

test('牌局中途看示范，退出后原样回来；双人局回来要重新确认', async () => {
  const p = await openPage(320, 568);
  await pickAndLock(p, 1, 5);
  await p.tap('#sealedGo'); await p.settle();
  await p.tap(card(1)); await p.tap('#action'); await p.settle();
  const before = await saved(p), stars = await seatStars(p);
  await p.tap('#menuOpen'); await p.settle();
  assert.deepEqual(await p.js(AUDIT), []);
  await p.shot('44-menu');
  await p.tap('#menuDemo'); await p.settle();
  assert.equal(await p.text('#word'), '归途');
  await tickDemo(p);
  await p.tap('#action'); await p.settle();
  await p.tap('#second'); await p.settle();
  await p.tap('#menuOpen'); await p.settle();
  assert.equal(await p.js('document.getElementById("menuAgain").offsetWidth + document.getElementById("menuDemo").offsetWidth'), 0);
  await p.tap('#menuHome'); await p.settle();
  assert.equal(await p.text('#word'), '离开');
  assert.deepEqual(await seatStars(p), stars);
  assert.deepEqual(await saved(p), before);
  await p.tap('#action'); await p.settle();
  assert.equal((await saved(p)).seq, before.seq + 1, '能接着走');
  // 有牌局时从首页看示范，看完回首页，不会覆盖牌局
  await p.tap('#menuOpen'); await p.settle();
  await p.tap('#menuHome'); await p.settle();
  await p.tap('#demoOpen'); await p.settle();
  await tickDemo(p);
  for (let i = 0; i < 6; i++) { await p.tap('#action'); await p.settle(); }
  assert.equal(await p.text('#action'), '回首页');
  await p.tap('#action'); await p.settle();
  assert.match(await p.text('#resume'), /第 1 轮/);
  await p.close();

  const q = await openPage(320, 568, { start: '#second' });
  await q.tap('#action'); await q.settle();
  await q.tap(card(2));
  await q.tap('#menuOpen'); await q.settle();
  await q.tap('#menuDemo'); await q.settle();
  await q.tap('#menuOpen'); await q.settle();
  await q.tap('#menuHome'); await q.settle();
  assert.match(await q.text('#gate'), /请交给甲/);
  assert.equal(await q.js(LEAKS), 0);
  await q.tap('#action'); await q.settle();
  assert.equal(await q.picked(), '2');
  await q.close();
});

test('加载后断网：看示范、走完四轮到总榜、换题再开', async () => {
  const p = await openPage(390, 844, { start: null });
  await p.s('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  const asked = requests.length;
  await p.tap('#demoOpen'); await p.settle();
  await tickDemo(p);
  for (let i = 0; i < 7; i++) { await p.tap('#action'); await p.settle(); }
  const words = [];
  for (let n = 1; n <= 4; n++) {
    assert.match(await p.text('#count'), new RegExp(`第 ${n} / 4 轮`));
    words.push(await p.text('#word'));
    await pickAndLock(p, 1, 5, 9);
    await p.tap('#sealedGo'); await p.settle();
    await finishRound(p);
    await p.tap('#action'); await p.settle();
  }
  assert.equal(await p.text('#word'), '总榜');
  await p.js('document.querySelector(".rapport").previousElementSibling.scrollIntoView()');
  await p.shot('45-rapport');
  await p.tap('#action'); await p.settle();
  assert.match(await p.text('#count'), /第 1 \/ 4 轮/);
  assert.ok(!words.includes(await p.text('#word')));
  await p.tap(card(3));
  assert.equal(await p.picked(), '3');
  assert.equal(requests.length, asked, '断网后没有再发请求');
  await p.close();
});

test('同一浏览器开两页：后动的一页接管，先前那页不再覆盖存档', async () => {
  const a = await openPage(390, 844);
  await a.tap(card(1));
  const b = await openPage(390, 844, { start: null, context: a.context });
  assert.equal(await b.picked(), '1', '第二页读到第一页的进度');
  await b.tap(card(5));
  const kept = await saved(b);
  await a.s('Page.bringToFront');
  await a.tap(card(9));
  assert.match(await a.text('#hint'), /另一个页面也在玩/);
  assert.deepEqual(await a.js(AUDIT), []);
  await a.tap(card(8));
  assert.deepEqual(await saved(a), kept, '第二页的进度没有被覆盖');
  await a.tap('#menuOpen'); await a.settle();
  await a.tap('#menuHome'); await a.settle();
  await a.tap('#resume'); await a.settle();
  assert.equal(await a.picked(), '1,5', '回首页再继续，接的是第二页的进度');
  await a.tap(card(9));
  assert.deepEqual((await saved(a)).draft.length, 3, '之后恢复保存');
  await a.close();
});

test('大图左右滑动翻页，竖向和很短的滑动不翻', async () => {
  const p = await openPage(390, 844);
  await p.tap(zoom(9)); await p.settle();
  const swipe = async (dx, dy) => {
    const [x, y] = await p.centre('#previewArt');
    await p.s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let i = 1; i <= 5; i++) await p.s('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + dx * i / 5, y: y + dy * i / 5 }] });
    await p.s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await sleep(60);
    return (await p.text('#previewCaption')).match(/^\d/)[0];
  };
  assert.equal(await swipe(-90, 8), '1', '向左滑看下一张，末张后回到第一张');
  assert.equal(await swipe(90, 8), '9');
  assert.equal(await swipe(20, 0), '9');
  assert.equal(await swipe(50, 90), '9');
  assert.equal(await p.picked(), '', '滑动不勾选');
  await p.close();
});

for (const [w, h] of [[320, 568], [390, 844], [430, 932]]) {
  test(`${w}×${h}：选难度、存续、带难度的链接开出同一局`, async () => {
    const chosen = p => p.js('document.querySelector("#levels [aria-pressed=true]").dataset.level');
    const deal = p => p.js('JSON.stringify([...document.querySelectorAll(".pick")].map(b => b.dataset.card))');
    const oneScreen = p => p.js('document.getElementById("home").scrollHeight <= document.getElementById("home").clientHeight + 1');
    const p = await openPage(w, h, { start: null });
    assert.equal(await chosen(p), 'normal');
    await p.tap('[data-level=hard]');
    assert.equal(await chosen(p), 'hard');
    assert.match(await p.text('#levelNote'), /兼顾别人/);
    assert.deepEqual(await p.js(AUDIT), []);
    await p.shot('50-level');
    await p.tap('#action'); await p.settle();
    const first = await deal(p);
    assert.equal((await saved(p)).level, 'hard');
    await p.reload(); await p.settle();
    assert.equal(await deal(p), first);
    assert.equal((await saved(p)).level, 'hard', '刷新后难度不变');
    await p.tap('#menuOpen'); await p.settle();
    assert.match(await p.text('#menuLevel'), /难度较难：/);
    assert.deepEqual(await p.js(AUDIT), []);
    await p.shot('51-menu-level');
    await p.tap('#menuBack'); await p.settle();

    let tallies = '';
    for (let n = 1; n <= 4; n++) {
      await pickAndLock(p, 1, 5);
      tallies += await p.text('#sealedTally');
      await p.tap('#sealedGo'); await p.settle();
      await finishRound(p);
      assert.deepEqual(await p.js(FITS), []);
      await p.tap('#action'); await p.settle();
    }
    // 剪贴板可用时写入链接，不可用时显示出来
    await p.js('Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async t => { window.copied = t; } } })');
    await p.js('document.getElementById("share").scrollIntoView({ block: "center" })');
    assert.deepEqual(await p.js(AUDIT.replace("querySelectorAll('button')", "querySelectorAll('#share')").replace('details, .share, .log, .loghead', 'details')), []);
    await p.tap('#share'); await sleep(50);
    const url = await p.js('window.copied');
    const mine = Number(await p.js('document.querySelector("#result > .board .me .total").textContent.match(/\\d+/)[0]'));
    assert.equal(url, `${origin}${BASE}?seed=27&level=hard&star=${mine}`);
    assert.equal(await p.js('!!document.querySelector(".versus")'), false, '自己开的局没有可比的');
    assert.match(await p.text('#share'), /已复制/);
    await p.js('Object.defineProperty(navigator, "clipboard", { configurable: true, value: undefined })');
    await p.tap('#share'); await sleep(50);
    assert.equal(await p.js('document.getElementById("shareUrl").value'), url);
    await p.shot('52-share');

    await p.tap('#menuOpen'); await p.settle();
    await p.tap('#menuHome'); await p.settle();
    assert.equal(await p.js('document.getElementById("invite").hidden'), true, '链接里的局已经开过');
    await p.tap('#action'); await p.settle();
    assert.notEqual((await saved(p)).seed, '27', '再从首页开局就是新题');
    assert.equal((await saved(p)).level, 'hard', '沿用上次的难度');
    await p.close();

    const q = await openPage(w, h, { start: null, query: `&level=hard&star=${mine}` });
    assert.equal(await chosen(q), 'hard');
    assert.match(await q.text('#invite'), new RegExp(`选“较难”一个人玩.*朋友得了 ${mine} 星`));
    assert.deepEqual(await q.js(AUDIT), []);
    assert.equal(await oneScreen(q), true);
    await q.shot('53-invite');
    await q.tap('#action'); await q.settle();
    assert.equal(await deal(q), first);
    let again = '';
    for (let n = 1; n <= 4; n++) {
      await pickAndLock(q, 1, 5);
      again += await q.text('#sealedTally');
      await q.tap('#sealedGo'); await q.settle();
      await finishRound(q);
      await q.tap('#action'); await q.settle();
    }
    assert.equal(again, tallies);
    assert.equal(await q.text('.versus'), `你${mine}朋友${mine}一样多`);
    await q.shot('54-versus');
    await q.reload(); await q.settle();
    assert.match(await q.text('.versus'), /一样多/, '刷新后还比得了');
    await q.tap('#action'); await q.settle();
    assert.notEqual((await saved(q)).seed, '27');
    await q.close();

    const bad = await openPage(w, h, { start: null, query: '&level=constructor' });
    assert.equal(await chosen(bad), 'normal', '写错的难度按标准');
    await bad.close();
  });
}

test('自动揭图：对手自己走，轮到真人停下；开着面板不走；可关', async () => {
  const p = await openPage(390, 844, { auto: true });
  assert.match(await p.text('#stakes'), /只有自己选就坠落/);
  await pickAndLock(p, 1, 7);
  await sleep(2200);
  assert.equal((await saved(p)).log[0].moves.length, 0);
  await p.tap('#sealedGo'); await p.settle();
  await p.tap(card(1));
  await p.tap(card(1));
  assert.equal((await saved(p)).log[0].moves.length, 0, '快速双击不算确认');
  await p.settle();
  await p.tap(card(1)); await sleep(100);
  assert.equal((await saved(p)).log[0].moves.length, 1, '再点一次等于确认');
  await p.settle();
  await p.tap('#menuOpen'); await sleep(2300);
  assert.equal((await saved(p)).log[0].moves.length, 1, '开着菜单时不走');
  await p.tap('#menuBack');
  for (let i = 0; i < 80 && /^看.+指图$/.test(await p.text('#action')); i++) await sleep(100);
  assert.ok((await saved(p)).log[0].moves.length > 1, '没点按钮也走了');
  assert.match(await p.text('#action'), /点一张你选过的图|看结算/);
  assert.equal(await p.js('document.querySelectorAll(".flystar").length') <= 4, true);
  await sleep(900);
  assert.equal(await p.js('document.querySelectorAll(".flystar").length'), 0, '飞星播完就清掉');
  await p.tap('#menuOpen'); await p.settle();
  await p.tap('#menuAuto'); await p.tap('#menuSound');
  assert.equal(await p.text('#menuAuto') + await p.text('#menuSound'), '自动揭图：关声音：关');
  assert.equal(await p.js('localStorage.getItem("xinzhao-auto")'), '0');
  await p.close();
});

test('评审回归：跳到结算后席位栏与逐步旁观一致', async () => {
  const p = await openPage(390, 844);
  const bar = () => p.js('[...document.querySelectorAll(".seat .status")].map(e => e.textContent).join() + [...document.querySelectorAll(".seat b")].map(e => e.textContent).join()');
  const start = async () => { await pickAndLock(p, 2); await p.tap('#sealedGo'); await p.settle(); await p.tap(card(2)); await p.tap('#action'); await p.settle(); };
  await start();
  await finishRound(p);
  const slow = await bar();
  await p.tap('#menuOpen'); await p.settle();
  await p.tap('#menuAgain'); await p.settle(); await p.tap('#menuAgain'); await p.settle();
  await start();
  const before = await bar();
  await p.tap('#second'); await p.settle();
  assert.equal(await bar(), slow);
  assert.notEqual(slow, before);
  await p.close();
});

test('评审回归：双人局同一人连着指图时不再要求交接', async () => {
  let again = 0;
  for (const seed of [25, 31]) {
    const p = await openPage(390, 844, { seed, start: '#second' });
    for (const picks of [[1], [1, 2, 3, 4, 5, 6]]) { await p.tap('#action'); await p.settle(); await pickAndLock(p, ...picks); }
    await p.tap('#sealedGo'); await p.settle();
    for (let i = 0; i < 40 && await p.text('#action') !== '看结算'; i++) {
      const d = await p.js('({ turn: document.querySelector(".seat.turn .badge").textContent, act: document.querySelector("#action").textContent })');
      if (d.act === '点一张你选过的图') {
        await p.tap(card(await ownCard(p)));
        await p.tap('#action'); await p.settle();
        const turn = await p.js('document.querySelector(".seat.turn .badge")?.textContent');
        if (turn === d.turn) {
          again++;
          assert.equal(await p.text('#action'), '点一张你选过的图');
          assert.match(await p.text('#hint'), /还是你，接着指/);
          assert.deepEqual(await p.js(FITS), []);
        } else assert.equal(await p.js(LEAKS), 0);
      } else { await p.tap('#action'); await p.settle(); }
    }
    await p.close();
  }
  assert.ok(again > 0, '样本里确实出现过连续行动');
});

/* 两人默契：甲乙各选四张并押一张。返回两人选的图号 */
async function pairPicks(p, first, second) {
  for (const [picks, bet] of [first, second]) {
    assert.equal(await p.js(LEAKS), 0);
    assert.equal(await p.js('document.querySelectorAll(".pick").length'), 0, '交接时图也卸掉');
    await p.tap('#action'); await p.settle();
    assert.equal(await p.picked(), '');
    for (const n of picks) await p.tap(card(n));
    await p.tap('#action'); await p.settle();
    await p.tap(`#confirmThumbs button:nth-child(${bet})`);
    await p.tap('#confirmLock'); await p.settle();
  }
}
for (const [w, h] of [[320, 568], [390, 844], [430, 932]]) {
  test(`${w}×${h}：两人默契四轮到图鉴、收图、刷新、同题重玩`, async () => {
    const p = await openPage(w, h, { start: '#third' });
    const check = async () => { assert.deepEqual(await p.js(AUDIT), []); assert.deepEqual(await p.js(FITS), []); };
    const deal = () => p.js('[...document.querySelectorAll(".pick")].map(b => b.dataset.card).join()');
    assert.match(await p.text('#gate'), /请交给甲/);
    await check();
    // 第一轮逐步核对
    await p.tap('#action'); await p.settle();
    const first = await deal();
    await check(); await p.shot('60-pair-pick');
    for (const n of [1, 2, 3]) await p.tap(card(n));
    await p.tap('#action');
    assert.equal(await p.isOpen('confirm'), false);
    assert.match(await p.text('#hint'), /要选满 4 张/);
    await p.tap(card(4)); await p.tap(card(5));
    assert.equal(await p.picked(), '1,2,3,4');
    assert.match(await p.text('#hint'), /正好 4 张/);
    await p.tap('#action'); await p.settle();
    await p.tap('#confirmLock');
    assert.equal(await p.isOpen('confirm'), true, '没押图不能锁定');
    await p.tap('#confirmThumbs button:nth-child(3)');
    await p.tap('#confirmThumbs button:nth-child(2)');
    assert.equal(await p.text('#confirmLock'), '押第 2 张并锁定');
    await check(); await p.shot('61-pair-bet');
    await p.tap('#confirmLock'); await p.settle();
    assert.match(await p.text('#gate'), /请交给乙/);
    assert.equal(await p.js(LEAKS), 0);
    assert.doesNotMatch(await p.text('#confirm'), /第 \d 张/, '押了哪张也不留在页面里');
    await p.reload();
    assert.match(await p.text('#gate'), /请交给乙/);
    await p.tap('#action'); await p.settle();
    for (const n of [2, 3, 5, 6]) await p.tap(card(n));
    await p.tap('#action'); await p.settle();
    await p.tap('#confirmThumbs button:nth-child(4)');
    await p.tap('#confirmLock'); await p.settle();
    assert.equal(await p.text('#action'), '一起揭晓');
    assert.equal(await p.js('document.querySelectorAll(".hits").length'), 0);
    await check(); await p.shot('62-pair-ready');
    await p.tap(card(1)); await p.settle();
    assert.equal(await p.text('#previewPick'), '还没揭开');
    await p.tap('#previewClose'); await p.settle();
    // 按摆放顺序翻，押的两张（2、6）最后
    const opened = () => p.js('[...document.querySelectorAll(".card")].filter(c => c.querySelector(".hits")).map(c => [...c.parentNode.children].indexOf(c) + 1).join()');
    for (const [want, points] of [['1', 0], ['1,3', 1], ['1,3,4', 1], ['1,3,4,5', 1], ['1,2,3,4,5', 3], ['1,2,3,4,5,6', 3]]) {
      const at = await p.centre('#action');
      await p.tapAt(...at); await p.tapAt(...at); await p.settle();
      assert.equal(await opened(), want);
      assert.match(await p.text('#count'), new RegExp(`本轮 ${points} 分`));
      await check();
    }
    await p.shot('63-pair-open');
    await p.tap('#action'); await p.settle();
    assert.match(await p.text('#hint'), /2 张想到一处，这轮得 3 分/);
    /* 甲选 1、2、3、4 押 2，乙选 2、3、5、6 押 6 */
    const walls = await p.js('[...document.querySelectorAll("#result .wall")].map(e => [...e.children].map(b => b.dataset.talk).join())');
    const ids = first.split(','), of = (...ns) => ns.map(n => ids[n - 1]).join();
    assert.deepEqual(walls, [of(3, 2), of(1, 4), of(5, 6)], '两人都选的在上，左甲右乙');
    assert.deepEqual(await p.js('[...document.querySelectorAll(".worlds h2")].map(e => e.textContent)'), ['甲 甲的世界', '乙 乙的世界']);
    assert.match(await p.text('.opener'), /乙最有把握的就是它。甲，你当时看到了什么？/);
    assert.ok(await p.js('Math.min(...[...document.querySelectorAll(".tile")].map(e => e.offsetWidth)) >= 120'), '缩略图够大');
    await check(); await p.shot('64-pair-talk');
    /* 都选的图：能换问题，没有收下 */
    await p.tap(`.tile[data-talk=${ids[2]}]`); await p.settle();
    assert.equal(await p.text('#chatKeep'), '聊好了');
    assert.deepEqual(await p.js(AUDIT), []);
    const heard = new Set(), own = await p.js(`XZAsks["${ids[2]}"].split("|")`);
    assert.ok(own.includes(await p.text('#chatAsk')), '头一句就问这张画');
    await p.shot('64-pair-ask');
    for (let i = 0; i < 5; i++) { heard.add(await p.text('#chatAsk')); await p.tap('#chatNext'); }
    assert.equal(heard.size, 5);
    await p.tap('#chatKeep'); await p.settle();
    assert.equal(await p.isOpen('chat'), false);
    /* 只有一人选的：收下，放回，再收下 */
    const lone = `.tile[data-talk=${ids[5]}]`;
    await p.js(`document.querySelector('${lone}').scrollIntoView({ block: "center" })`);
    const top = await p.js('document.getElementById("result").scrollTop');
    await p.tap(lone); await p.settle();
    await check(); await p.shot('65-pair-chat');
    for (const want of ['✓ 已收下，点此放回', '收下这张', '✓ 已收下，点此放回']) { await p.tap('#chatKeep'); assert.equal(await p.text('#chatKeep'), want); }
    await p.tap('#chatClose'); await p.settle();
    assert.equal(await p.text('.tile.kept .tag'), '✓ 已收下');
    assert.equal(await p.js('document.getElementById("result").scrollTop'), top, '收图后不跳回顶上');
    await p.shot('65-pair-kept');
    await p.reload(); await p.settle();
    if (await p.text('#action') === '看这轮的默契') { await p.tap('#action'); await p.settle(); }
    assert.equal(await p.js('document.querySelectorAll(".tile.kept").length'), 1, '刷新后还在');
    await p.tap('#action'); await p.settle();
    // 第二轮乙先选，之后走快进。第二轮全中且押同一张，第三轮只有一张重合
    assert.match(await p.text('#gate'), /请交给乙/);
    await pairPicks(p, [[1, 2, 3, 4], 1], [[1, 2, 3, 4], 1]);
    await p.tap('#second'); await p.settle();
    assert.match(await p.text('#hint'), /4 张想到一处，这轮得 6 分/);
    assert.match(await p.text('.sofar'), /前 2 轮合计 9 分/);
    await p.tap('#action'); await p.settle();
    await pairPicks(p, [[1, 2, 3, 4], 1], [[4, 5, 6, 7], 2]);
    await p.tap('#second'); await p.settle();
    await p.tap('#action'); await p.settle();
    await pairPicks(p, [[1, 2, 3, 4], 1], [[6, 7, 8, 9], 1]);
    await p.tap('#second'); await p.settle();
    await check();
    await p.tap('#action'); await p.settle();
    assert.equal(await p.text('#word'), '图鉴');
    assert.match(await p.text('#hint'), /四轮共 10 分，满分 24 分/);
    assert.match(await p.text('.crest'), /有同有异7 张想到一处，八次押图中了 3 次。两人都闭着眼选，平均约 11 分。/);
    assert.equal(await p.js('document.querySelectorAll(".leaf figure").length'), 8);
    assert.deepEqual(await p.js('[...document.querySelectorAll("#lean li b")].map(e => e.textContent.slice(0, 3))'), ['甲 甲', '乙 乙']);
    await check(); await p.shot('66-pair-album');
    await p.js('document.querySelector(".share").scrollIntoView()'); await p.shot('67-pair-album-end');
    await p.reload(); await p.settle();
    assert.match(await p.text('#hint'), /四轮共 10 分/);
    await p.tap('#menuOpen'); await p.settle();
    assert.match(await p.text('#menuRules'), /没有输赢/);
    assert.deepEqual(await p.js(AUDIT), []);
    await p.tap('#menuBack'); await p.settle();
    await p.js('Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async t => { window.copied = t; } } })');
    await p.js('document.getElementById("share").scrollIntoView({ block: "center" })');
    await p.tap('#share'); await sleep(50);
    assert.equal(await p.js('window.copied'), `${origin}${BASE}?seed=27&mode=pair`);
    await p.tap('#second'); await p.settle();
    await p.tap('#action'); await p.settle();
    assert.equal(await deal(), first);
    await p.close();
    const q = await openPage(w, h, { start: null, query: '&mode=pair' });
    assert.match(await q.text('#invite'), /选“两人默契”/);
    assert.deepEqual(await q.js(AUDIT), []);
    await q.tap('#third'); await q.settle(); await q.tap('#action'); await q.settle();
    assert.equal(await q.js('[...document.querySelectorAll(".pick")].map(b => b.dataset.card).join()'), first);
    await q.close();
  });
}

test('不带种子的首页：三种玩法都写明，窄屏一屏放得下', async () => {
  const p = await openPage(320, 568, { seed: '', start: null });
  assert.match(await p.text('#about'), /两人默契没有对手/);
  assert.deepEqual(await p.js(AUDIT), []);
  assert.equal(await p.js('document.getElementById("home").scrollHeight <= document.getElementById("home").clientHeight + 1'), true);
  await p.shot('68-home-plain');
  await p.close();
});

for (const [w, h] of [[320, 568], [390, 844], [430, 932]]) {
  test(`${w}×${h}：第二册走完四轮；接着是第三册、第一册，三局不重图，刷新后仍记得`, async () => {
    const p = await openPage(w, h, { seed: '', start: null });
    const cards = () => p.js('[...document.querySelectorAll(".pick")].map(b => b.dataset.card)');
    await p.tap('#action'); await p.settle();
    const seen = [], words = [];
    for (let n = 1; n <= 4; n++) {
      seen.push(...await cards());
      words.push(await p.text('#word'));
      await p.shot(`80-book2-${n}`);
      await pickAndLock(p, 1, 5);
      await p.tap('#sealedGo'); await p.settle();
      await finishRound(p, async () => {
        assert.deepEqual(await p.js(AUDIT), []);
        assert.deepEqual(await p.js(FITS), []);
      });
      assert.deepEqual(await p.js(AUDIT), []);
      assert.deepEqual(await p.js(FITS), []);
      await p.shot(`81-book2-result${n}`);
      await p.tap('#action'); await p.settle();
    }
    assert.equal(new Set(seen).size, 36);
    const next = async () => { words.push(await p.text('#word')); return cards(); };
    await p.tap('#action'); await p.settle();
    const third = await next();
    assert.ok(third.every(c => Number(c.slice(1)) > 72), '换题再来：换到第三册');
    assert.deepEqual(await p.js(AUDIT), []);
    await p.shot('82-book3-first');
    await p.reload(); await p.settle();
    await p.tap('#menuOpen'); await p.settle();
    await p.tap('#menuHome'); await p.settle();
    await p.tap('#action'); await p.settle();
    assert.ok((await next()).map(c => Number(c.slice(1))).every(n => n <= 36 || (n > 120 && n <= 126)), '再下一局是第一册，连同它的增页');
    assert.equal(new Set(words).size, 6, '词没有重样');
    await p.close();
  });
}

for (const [w, h, seed] of [[320, 568, '3-7'], [390, 664, '3-7'], [430, 932, '3-7'], [390, 844, '3b-1'], [430, 932, '3c-1'], [320, 568, '1c-1'], [390, 844, '2c-1'], [320, 568, '2d-1'], [390, 844, '3d-1'], [320, 568, '1e-1'], [390, 844, '2e-1'], [430, 932, '3e-1']]) {
  test(`${w}×${h}：整册（${seed}）走完四轮，刷新恢复；大图、结算、总榜都放得下`, async () => {
    const p = await openPage(w, h, { seed, start: null });
    await p.tap('#action'); await p.settle();
    const seen = [], words = [];
    for (let n = 1; n <= 4; n++) {
      seen.push(...await p.js('[...document.querySelectorAll(".pick")].map(b => b.dataset.card)'));
      words.push(await p.text('#word'));
      assert.deepEqual(await p.js(AUDIT), []);
      await p.shot(`83-book${seed}-${n}`);
      if (n === 2) {
        await p.tap('[data-zoom="4"]'); await p.settle();
        assert.deepEqual(await p.js(FITS), []);
        await p.shot(`84-book${seed}-zoom`);
        await p.tap('#previewClose'); await p.settle();
      }
      await pickAndLock(p, 1, 5);
      await p.tap('#sealedGo'); await p.settle();
      await finishRound(p);
      if (n === 1) {   // 刷新后停在揭完的牌桌，点一下又是同一份结算
        const before = await p.text('#result');
        await p.reload(); await p.settle();
        await p.tap('#action'); await p.settle();
        assert.equal(await p.text('#result'), before);
      }
      assert.deepEqual(await p.js(AUDIT), []);
      assert.deepEqual(await p.js(FITS), []);
      await p.shot(`85-book${seed}-result${n}`);
      await p.tap('#action'); await p.settle();
    }
    assert.equal(new Set(seen).size, 36);
    assert.equal(new Set(words).size, 4);
    /* 每册原有的图号、增页的图号、每局至少几张新图；'3-' 是旧链接，不该有新图 */
    const [from, extra, least] = { 1: [1, [121, 126], 2], 2: [37, [127, 132], 2], 3: [73, [109, 120], 5] }[seed[0]];
    const later = { '2d': [133, 138], '3d': [139, 144], '1e': [145, 150], '2e': [133, 138], '3e': [139, 144] }[seed.slice(0, 2)] || [0, -1], within = ([a, b]) => n => n >= a && n <= b;
    const no = seen.map(c => Number(c.slice(1))), fresh = no.filter(n => within(extra)(n) || within(later)(n));
    if (later[0]) assert.ok(no.some(within(later)), '碰得到第二批增页');
    assert.ok(no.every(n => (n >= from && n < from + 36) || fresh.includes(n)), '只用这一册的图');
    if (seed[1] === '-') assert.equal(fresh.length, 0, '旧链接里没有新图');
    else assert.ok(fresh.length >= least, '碰得到增页里的新图');
    assert.deepEqual(await p.js(AUDIT), []);
    await p.close();
  });
}

test('最近几局的记录坏了也能照常开局', async () => {
  for (const junk of ['{', '5', '[null]', '[{"seed":3}]']) {
    const p = await openPage(390, 844, { seed: '', start: null, before: `try { localStorage.setItem("xinzhao-recent", ${JSON.stringify(junk)}) } catch {}` });
    await p.tap('#action'); await p.settle();
    assert.equal(await p.js('document.querySelectorAll(".pick").length'), 9);
    await p.close();
  }
});

test('两人默契：自动揭图从第一张之后开始；切后台收起押图；菜单与首页说明玩法', async () => {
  const p = await openPage(390, 844, { start: '#third', auto: true });
  await p.tap('#action'); await p.settle();
  for (const n of [1, 2, 3, 4]) await p.tap(card(n));
  await p.tap('#action'); await p.settle();
  await p.tap('#confirmThumbs button:nth-child(1)');
  await p.js(`Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange')); delete document.hidden`);
  assert.equal(await p.isOpen('confirm'), false);
  assert.equal(await p.js(LEAKS), 0);
  assert.equal(await p.text('#confirmLock'), '');
  await p.settle(); await p.tap('#action'); await p.settle();
  assert.equal(await p.picked(), '1,2,3,4');
  await p.tap('#action'); await p.settle();
  assert.equal(await p.text('#confirmLock'), '先点一张图', '重新押');
  await p.tap('#confirmThumbs button:nth-child(1)'); await p.tap('#confirmLock'); await p.settle();
  await pairPicksOne(p, [3, 4, 5, 6]);
  await sleep(1500);
  assert.equal(await p.js('document.querySelectorAll(".hits").length'), 0, '等两个人都看着再开始');
  await p.tap('#action');
  for (let i = 0; i < 100 && await p.text('#action') !== '看这轮的默契'; i++) await sleep(100);
  assert.equal(await p.js('document.querySelectorAll(".hits").length'), 6);
  await p.settle();
  await p.tap('#menuOpen'); await p.settle();
  await p.tap('#menuHome'); await p.settle();
  assert.match(await p.text('#resume'), /继续上一局（两人默契，第 1 轮）/);
  assert.deepEqual(await p.js(AUDIT), []);
  await p.close();
});
async function pairPicksOne(p, picks) {
  await p.tap('#action'); await p.settle();
  for (const n of picks) await p.tap(card(n));
  await p.tap('#action'); await p.settle();
  await p.tap('#confirmThumbs button:nth-child(1)'); await p.tap('#confirmLock'); await p.settle();
}

for (const [w, h] of [[1280, 720], [1000, 560], [1920, 1080]]) {
  test(`宽屏 ${w}×${h}：图放大，两侧放状态和记录，不露暗选`, async () => {
    const p = await openPage(w, h, { start: null });
    assert.deepEqual(await p.js(AUDIT), []);
    await p.shot('70-home');
    await p.tap('#action'); await p.settle();
    assert.deepEqual(await p.js(AUDIT), []);
    assert.match(await p.text('#side'), /这局的规则.*秘密勾选/);
    const box = s => p.js(`(r => [r.left, r.right, r.width])(document.querySelector('${s}').getBoundingClientRect())`);
    const [grid, head, side] = [await box('#grid'), await box('header'), await box('#side')];
    assert.ok(head[1] <= grid[0] && grid[1] <= side[0], '三栏不重叠');
    assert.ok(grid[2] > h * .6, `图宽 ${grid[2]}`);
    await p.shot('71-pick');
    await pickAndLock(p, 1, 5);
    assert.deepEqual(await p.js(AUDIT), []);
    await p.tap('#sealedGo'); await p.settle();
    assert.match(await p.text('#side'), /还没有揭开的图/);
    await p.tap(card(1)); await p.tap('#action'); await p.settle();
    await p.tap('#action'); await p.settle();
    assert.equal(await p.js('document.querySelectorAll("#side li").length'), 2);
    assert.deepEqual(await p.js(AUDIT), []);
    assert.deepEqual(await p.js(FITS), []);
    await p.shot('72-reveal');
    await finishRound(p);
    assert.deepEqual(await p.js(AUDIT), []);
    await p.shot('73-result');
    await p.close();
  });
}

/* 异地默契：甲寄出邀请，乙接着选并揭晓，甲打开回信看结果。三个页面各用独立的浏览器环境。 */
for (const [w, h] of [[320, 568], [390, 844], [430, 932]]) {
  test(`${w}×${h}：异地默契从邀请、对照到回信，两边结果相同`, async () => {
    const lockFour = async (p, picks, bet) => {
      for (const n of picks) await p.tap(card(n));
      await p.tap('#action'); await p.settle();
      await p.tap(`#confirmThumbs button:nth-child(${bet})`);
      await p.tap('#confirmLock'); await p.settle();
    };
    const grab = p => p.js('document.getElementById("shareUrl").value.split("?far=")[1]');
    const go = async code => openPage(w, h, { seed: '', query: `&far=${code}`, start: null });
    const clip = 'Object.defineProperty(navigator, "clipboard", { value: { writeText: async t => { window.copied = t; } } })';

    const a = await openPage(w, h, { seed: '', start: null, before: clip });
    await a.tap('#third'); await a.settle();
    assert.deepEqual(await a.js(AUDIT), []);
    await a.shot('80-ways');
    await a.tap('#waysFar'); await a.settle();
    assert.match(await a.text('#hint'), /选 4 张朋友也会想到的图/);
    assert.deepEqual(await a.js(AUDIT), []);
    await lockFour(a, [1, 2, 3, 4], 1);
    assert.match(await a.text('#count'), /第 2 \/ 4 轮/);
    assert.equal(await a.picked(), '');
    await a.tap(card(1)); await a.tap(card(2));
    await a.reload();
    assert.equal(await a.picked(), '1,2', '刷新后接着选');
    await a.tap(card(3)); await a.tap(card(4));
    await lockFour(a, [], 2);
    for (let i = 3; i <= 4; i++) await lockFour(a, [1, 2, 3, 4], 1);
    assert.equal(await a.text('#word'), '寄出');
    assert.deepEqual(await a.js(AUDIT), []);
    await a.shot('81-sent');
    await a.tap('#action'); await sleep(50);
    assert.match(await a.text('#hint'), /已复制/);
    const invite = await grab(a);
    assert.ok((await a.js('window.copied')).endsWith(`?far=${invite}`));
    await a.reload();
    assert.equal(await grab(a), invite, '刷新后还在寄出页');
    await a.tap('#second'); await a.settle();
    assert.equal(await a.text('#resume'), '再看寄出的邀请');
    const own = await openPage(w, h, { seed: '', query: `&far=${invite}`, start: null, context: a.context });
    assert.match(await own.text('#invite'), /你自己寄出的邀请/);

    const b = await go(invite);
    assert.match(await b.text('#invite'), /朋友选好了四轮/);
    assert.equal(await b.js('document.getElementById("pitch").hidden'), true, '邀请页不讲坠落');
    assert.deepEqual(await b.js(AUDIT), []);
    assert.equal(await b.js('document.getElementById("home").scrollHeight <= document.getElementById("home").clientHeight + 1'), true);
    await b.shot('82-invite');
    await b.tap('#action'); await b.settle();
    for (let i = 1; i <= 4; i++) {
      await lockFour(b, [1, 2, 5, 6], 1);
      assert.equal(await b.picked(), '1,2,5,6', '揭晓前只标自己的');
      assert.equal(await b.js('document.querySelectorAll(".hits").length'), 0);
      if (i === 1) {
        assert.deepEqual(await b.js(AUDIT), []);
        await b.shot('83-far-reveal');
        await b.tap('#action'); await b.settle();
        await b.reload();
        assert.equal(await b.js('document.querySelectorAll(".hits").length'), 1);
        await b.tap('#menuOpen'); await b.settle();
        assert.equal(await b.js('document.getElementById("menuAgain").hidden'), true, '看过结果不能重选');
        assert.deepEqual(await b.js(AUDIT), []);
        await b.tap('#menuBack'); await b.settle();
      }
      await b.tap('#second'); await b.settle();
      if (i === 1) { assert.deepEqual(await b.js(AUDIT), []); assert.deepEqual(await b.js(FITS), []); await b.shot('84-far-scored'); }
      await b.tap('#action'); await b.settle();
    }
    /* 每轮两张重合；第 1、3、4 轮都押第 1 张得 4 分，第 2 轮甲押第 2 张，两人都押中也得 4 分 */
    assert.match(await b.text('#hint'), /四轮共 16 分/);
    assert.match(await b.text('.filed'), /图鉴新收 8 张，现有 8 \/ 150/);
    assert.deepEqual(await b.js(AUDIT), []);
    await b.shot('85-far-final');
    const reply = await grab(b);
    await b.tap('.filed'); await b.settle();
    assert.equal(await b.js('document.querySelectorAll("#albumGrid button").length'), 8);
    assert.match(await b.text('#albumRows'), /异地默契1 局。最高 16 分/);
    assert.equal(await b.js('[...document.querySelectorAll("#albumGrid button")].every(x => x.offsetWidth >= 44 && x.offsetHeight >= 44) && document.getElementById("albumBody").scrollWidth <= document.getElementById("albumBody").clientWidth'), true);
    await b.tap('#albumGrid button:first-child');
    assert.match(await b.text('#albumNote'), /对上过：/);
    await b.shot('86-album');

    const c = await openPage(w, h, { seed: '', query: `&far=${reply}`, start: null, context: a.context });
    assert.match(await c.text('#invite'), /朋友选完了/);
    await c.tap('#action'); await c.settle();
    for (let i = 1; i <= 4; i++) {
      assert.equal(await c.picked(), '1,2,3,4', '甲看到的打勾是自己选的');
      await c.tap('#second'); await c.settle();
      if (i === 2) assert.equal(await c.text('#action'), '看第 3 轮');
      await c.tap('#action'); await c.settle();
    }
    assert.match(await c.text('#hint'), /四轮共 16 分/);
    assert.equal(await c.text('#second'), '回首页');
    assert.equal(await c.js('JSON.parse(localStorage.getItem("xinzhao-book")).games.length'), 1);
    /* 甲重看回信：不重复记 */
    await c.tap('#second'); await c.settle();
    const again = await openPage(w, h, { seed: '', query: `&far=${reply}&x`, start: null, context: a.context });
    assert.equal(await again.text('#word'), '图鉴', '同一链接回到看完的结果');
    await b.close(); await a.close();
  });
}

/* 回信里甲只认画里的东西、乙只认摆法，走完应当看得出来；屏幕前的人排在前面 */
for (const [w, h] of [[320, 568], [390, 844], [430, 932]]) {
  test(`${w}×${h}：默契总结说出各人从哪儿想起，举的是自己选过的图；刷新后不变`, async () => {
    const { play, LEANERS } = require('../tools/pairs.js'), { XZPair: P, XZLean: L } = globalThis;
    const local = play('2c-5', [LEANERS['只认物件，杂念五成'], LEANERS['只认摆法，杂念五成']]);
    let code = P.create({ id: 'x', seed: '2c-5', far: { me: 0 } });
    for (const t of local.rounds) {
      for (const c of t.sealed[0].picks) code = P.act(code, { type: 'toggle', card: c }).game;
      code = P.act(code, { type: 'lock', bet: t.sealed[0].bet }).game;
    }
    const letter = P.letter(code), want = L.ofGame(local);
    assert.deepEqual(want.map(x => x.group), ['thing', 'view']);
    /* 乙打开邀请，照着替身的选法点完 */
    const p = await openPage(w, h, { seed: '', query: `&far=${letter}`, start: '#action' });
    for (const t of local.rounds) {
      for (const c of t.sealed[1].picks) await p.tap(`.pick[data-card="${c}"]`);
      await p.tap('#action'); await p.settle();
      await p.tap(`#confirmThumbs button:nth-child(${t.sealed[1].picks.indexOf(t.sealed[1].bet) + 1})`);
      await p.tap('#confirmLock'); await p.settle();
      assert.equal(await p.js('!!document.getElementById("lean")'), false, '没走完不说');
      await p.tap('#second'); await p.settle();
      await p.tap('#action'); await p.settle();
    }
    const seen = () => p.js('[...document.querySelectorAll("#lean li")].map(e => [e.querySelector("b").textContent, ...[...e.querySelectorAll("span")].map(s => s.textContent)])');
    const lines = await seen();
    assert.deepEqual(lines, [['你 你', want[1]], ['友 朋友', want[0]]].map(([name, x]) => { const y = L.say(x); return [name + y.head, y.count + '。', y.why + '。']; }));
    assert.match(await p.text('#lean .soft'), /看的地方不一样.*粗算/);
    await bring(p, '#lean');
    assert.ok(await p.js('[...document.querySelectorAll("#lean li, #lean li *")].filter(e => !e.closest("svg")).every(e => e.scrollWidth <= e.clientWidth + 1 || getComputedStyle(e).display === "inline") && document.documentElement.scrollWidth <= innerWidth'), '不横向溢出');
    assert.ok(await p.js('Math.min(...[...document.querySelectorAll("#lean li > svg")].map(e => e.getBoundingClientRect().width)) >= 60'));
    await p.shot('88-lean');
    await p.reload(); await p.settle();
    assert.deepEqual(await seen(), lines);
  });
}

test('异地链接残缺时说明并照常可玩；先玩别的；战绩可清空、坏了不影响', async () => {
  const p = await openPage(390, 844, { seed: '', query: '&far=2-5.abc.zzzz', start: null, before: 'try { if (!localStorage.getItem("xinzhao-book")) localStorage.setItem("xinzhao-book", "{坏") } catch {}' });
  assert.match(await p.text('#invite'), /打不开/);
  await p.tap('#albumOpen'); await p.settle();
  assert.equal(await p.js('document.getElementById("albumClear").hidden'), true);
  await p.shot('87-album-empty');
  await p.tap('#albumClose'); await p.settle();
  await p.tap('#action'); await p.settle();
  assert.match(await p.text('#action'), /先选一张图/);
  const code = await p.js(`(()=>{let g=XZPair.create({id:'a',seed:'2-5',far:{me:0}});while(XZPair.stage(g)!=='sent'){const c=XZPair.current(g).topic.cards.slice(0,4);for(const card of c)g=XZPair.act(g,{type:'toggle',card}).game;g=XZPair.act(g,{type:'lock',bet:c[0]}).game}return XZPair.letter(g)})()`);
  const q = await openPage(390, 844, { seed: '', query: `&far=${code}`, start: null, context: p.context });
  assert.match(await q.text('#invite'), /上一局会被替换/);
  await q.tap('#second'); await q.settle();
  assert.equal(await q.text('#action'), '一个人玩');
  assert.deepEqual(await q.js(AUDIT), []);
  await q.js('localStorage.setItem("xinzhao-book", JSON.stringify({ games: [{ key: "a", kind: "solo", level: "hard", score: 20, won: 1 }], album: { p03: ["归途"] } }))');
  await q.tap('#albumOpen'); await q.settle();
  assert.match(await q.text('#albumRows'), /较难1 局。得第一 1 次，最高 20 星/);
  await q.js('document.getElementById("albumClear").scrollIntoView()');
  await q.tap('#albumClear'); await q.settle();
  assert.equal(await q.isOpen('album'), true);
  await q.tap('#albumClear'); await q.settle();
  assert.match(await q.text('#albumOpen'), /0 \/ 150/);
  await p.close();
});

for (const [w, h] of [[320, 568], [390, 844]]) {
  test(`${w}×${h}：抢先一次：开关、取消、抢指、刷新、链接都带上`, async () => {
    const played = 'try { if (!localStorage.getItem("xinzhao-book")) localStorage.setItem("xinzhao-book", JSON.stringify({ games: [{ key: "a", kind: "solo", level: "easy", score: 9, won: 0 }], album: {} })) } catch {}';
    const p = await openPage(w, h, { seed: '', start: null, before: played });
    assert.match(await p.text('#rushPref'), /关$/);
    await p.tap('#rushPref'); await p.settle();
    assert.match(await p.text('#rushPref'), /开$/);
    assert.deepEqual(await p.js(AUDIT), []);
    await p.shot('90-rush-home');
    await p.tap('#action'); await p.settle();
    await pickAndLock(p, 1, 5, 7);
    await p.tap('#sealedGo'); await p.settle();
    await p.tap(card(await ownCard(p))); await p.tap('#action'); await p.settle();
    for (let i = 0; i < 30 && await p.text('#second') !== '抢先一次'; i++) {   // 第一张就坠落时，下一轮再抢
      const text = await p.text('#action');
      if (text === '先选一张图') { await pickAndLock(p, 2, 4, 6); await p.tap('#sealedGo'); } else await p.tap('#action');
      await p.settle();
    }
    const moves = () => p.js('JSON.parse(JSON.parse(localStorage.getItem("xinzhao-save")).data).log.at(-1).moves.length');
    const n = await moves(), turn = await p.js('document.querySelector(".seat.turn .badge").textContent');
    await p.tap('#second'); await p.settle();
    assert.equal(await p.text('#second'), '不抢了');
    assert.match(await p.text('#hint'), /抢在.*前面/);
    await p.tap('#second'); await p.settle();
    await p.tap('#second'); await p.settle();
    await p.tap(card(await ownCard(p)));
    assert.match(await p.text('#action'), /^抢先指第 \d 张$/);
    assert.deepEqual(await p.js(AUDIT), []);
    assert.deepEqual(await p.js(FITS), []);
    await p.shot('91-rush-aim');
    await p.tap('#action'); await p.settle();
    assert.equal(await moves(), n + 1);
    assert.notEqual(await p.text('#second'), '抢先一次');
    const after = await p.js('document.querySelector(".seats").textContent');
    await p.reload(); await p.settle();
    assert.equal(await p.js('document.querySelector(".seats").textContent'), after);
    assert.ok('陶满顾'.includes(turn));
    await p.close();
    const q = await openPage(w, h, { seed: 27, query: '&level=normal&rush=1', start: null });
    assert.match(await q.text('#invite'), /可以抢先一次/);
    await q.tap('#action'); await q.settle();
    assert.equal(await q.js('JSON.parse(JSON.parse(localStorage.getItem("xinzhao-save")).data).rush'), true);
    await q.close();
  });
}

test('自动揭图与手点不打架：按住时停下；步子刚走完就点“跳到结算”也有效；不重复入账', async () => {
  const p = await openPage(390, 844, { auto: true });
  await pickAndLock(p, 1);
  await p.tap('#sealedGo'); await p.settle();
  await p.tap(card(await ownCard(p))); await p.tap('#action'); await p.settle();
  assert.equal(await p.text('#second'), '跳到结算');
  assert.equal(await p.js('document.getElementById("action").classList.contains("pacing")'), true);
  const moves = () => p.js('JSON.parse(JSON.parse(localStorage.getItem("xinzhao-save")).data).log[0].moves.length');
  const n = await moves(), [x, y] = await p.centre('#second');
  await p.s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  await sleep(2400);
  assert.equal(await moves(), n, '手指按着时对手不走');
  await p.s('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
  for (let i = 0; i < 100 && await moves() === n; i++) await sleep(20);
  await p.tapAt(x, y); await p.settle();   // 自动走完一步的当口点下去
  assert.equal(await p.js('document.getElementById("result").hidden'), false);
  const data = await p.js('JSON.parse(JSON.parse(localStorage.getItem("xinzhao-save")).data).log[0].moves');
  assert.equal(new Set(data).size, data.length);
  await p.close();
});

test('结算：理由默认收起、展开后下一轮还记得；第二轮起有总分名次', async () => {
  const p = await openPage(320, 568);
  for (let n = 1; n <= 2; n++) {
    await pickAndLock(p, 1, 2, 3, 4);
    await p.tap('#sealedGo'); await p.settle();
    if (n === 2) {
      assert.equal(await p.js('document.querySelectorAll(".seat .tot").length'), 4);
      assert.deepEqual(await p.js(AUDIT), []);
      assert.deepEqual(await p.js(FITS), []);
      await p.shot('92-seats-total');
    }
    await finishRound(p);
    const shown = () => p.js('[...document.querySelectorAll(".log small")].some(e => e.offsetHeight > 0)');
    assert.equal(await shown(), n === 2);
    await p.shot(`93-result${n}`);
    if (n === 1) {
      await p.js('document.querySelector("[data-why]").scrollIntoView()');
      await p.tap('[data-why]'); await p.settle();
      assert.equal(await shown(), true);
      await p.shot('94-whys');
    } else {
      const rows = await p.js('[...document.querySelectorAll(".ladder b")].map(e => Number(e.textContent))');
      assert.deepEqual(rows, rows.slice().sort((a, b) => b - a));
      const seats = await p.js('[...document.querySelectorAll(".seat .tot")].map(e => Number(e.textContent.match(/\\d+/)[0]))');
      assert.deepEqual(rows, seats.sort((a, b) => b - a));
    }
    await p.tap('#action'); await p.settle();
  }
  await p.close();
});

/* 把手机日历拨到某天中午，刷新前可以再拨。剪贴板换成记下内容的替身，window.copied === null 表示用不了。 */
const onDay = (day, broken) => `(() => {
  const Real = Date;
  if (!localStorage.getItem('test-day')) localStorage.setItem('test-day', '${day}T12:00:00');
  const off = () => new Real(localStorage.getItem('test-day')) - Real.now() + performance.now();
  window.Date = class extends Real { constructor(...a) { if (a.length) super(...a); else super(Real.now() + off()); } static now() { return Real.now() + off(); } };
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async t => { if (${!!broken}) throw 1; window.copied = t; } } });
})()`;
const cardsOf = p => p.js('[...document.querySelectorAll(".pick")].map(b => b.dataset.card).join()');

for (const [w, h] of [[320, 568], [390, 844], [430, 932]]) {
  test(`${w}×${h}：每日一题：走完记成绩、复制、刷新、不能中途重来、不碰平常的牌局`, async () => {
    const p = await openPage(w, h, { seed: '', start: null, before: onDay('2027-01-02') });
    const audit = async () => { assert.deepEqual(await p.js(AUDIT), []); assert.deepEqual(await p.js(FITS), []); };
    assert.equal(await p.text('#dayOpen'), '每日一题，1月2日');
    await audit();
    /* 先开一局平常的，做到一半 */
    await p.tap('#action'); await p.settle();
    await p.tap(card(3));
    const plain = await cardsOf(p);
    await p.tap('#menuOpen'); await p.settle(); await p.tap('#menuHome'); await p.settle();
    await audit();
    assert.equal(await p.js('document.getElementById("home").scrollHeight <= document.getElementById("home").clientHeight + 1'), true, '首页一屏放得下');
    await p.shot('100-home-day');
    await p.tap('#dayOpen'); await p.settle();
    assert.equal(await p.js('document.querySelectorAll("#days button").length'), 4, '从第 1 期到今天');
    assert.match(await p.text('#dayNote'), /1月2日，第 4 期。还没做$/);
    await audit();
    await p.shot('101-days-new');
    await p.tap('#dayGo'); await p.settle();
    assert.notEqual(await cardsOf(p), plain);
    await p.tap('#menuOpen'); await p.settle();
    assert.equal(await p.js('document.getElementById("menuAgain").hidden'), true, '头一遍不能从头再来');
    assert.match(await p.text('#menuLevel'), /1月2日的每日一题，走完这一遍就记成绩/);
    await audit();
    await p.tap('#menuBack'); await p.settle();
    await pickAndLock(p, 1, 5);
    await p.tap('#sealedGo'); await p.settle();
    await finishRound(p);
    await p.tap('#action'); await p.settle();
    const second = await cardsOf(p);
    await p.reload(); await p.settle();
    assert.equal(await cardsOf(p), second, '刷新后回到刚才玩的每日一题');
    /* 回去玩平常那局，再回来接着做 */
    await p.tap('#menuOpen'); await p.settle(); await p.tap('#menuHome'); await p.settle();
    assert.equal(await p.text('#dayOpen'), '接着做今天的题（第 2 轮）');
    await p.tap('#resume'); await p.settle();
    assert.deepEqual([await cardsOf(p), await p.picked()], [plain, '3']);
    await p.reload(); await p.settle();
    assert.equal(await cardsOf(p), plain, '刷新后回到最后玩的那局');
    await p.tap('#menuOpen'); await p.settle(); await p.tap('#menuHome'); await p.settle();
    await p.tap('#dayOpen'); await p.settle();
    assert.equal(await p.text('#dayGo'), '接着做');
    await p.tap('#dayGo'); await p.settle();
    assert.equal(await cardsOf(p), second);
    for (let n = 2; n <= 4; n++) {
      await pickAndLock(p, 2, 4, 7);
      await p.tap('#sealedGo'); await p.settle();
      await finishRound(p);
      await p.tap('#action'); await p.settle();
    }
    await audit();
    assert.deepEqual([await p.text('#second'), await p.text('#action')], ['回首页', '复制成绩']);
    const total = Number((await p.text('#hint')).match(/(\d+) 星/)[1]);
    await p.shot('102-day-final');
    await p.tap('#action'); await p.settle();
    const copied = await p.js('window.copied');
    assert.match(copied, new RegExp(`1月2日，每日一题第 4 期\\n${total} 星，四席里第 [1-4] 名`));
    assert.match(copied, /\?day=20270102$/);
    assert.match(await p.text('#hint'), /已复制/);
    await p.tap('#second'); await p.settle();
    assert.match(await p.text('#dayOpen'), new RegExp(`今天的题：${total} 星，第`));
    assert.equal(await p.js('document.getElementById("resume").hidden'), false, '平常的牌局还在');
    await audit();
    assert.equal(await p.js('document.getElementById("home").scrollHeight <= document.getElementById("home").clientHeight + 1'), true);
    assert.equal(await p.js('new Set([...document.querySelectorAll(".links button")].map(b => b.offsetTop)).size'), 1, '三个链接排成一行');
    await p.shot('103-home-done');
    /* 再玩一遍不改成绩 */
    await p.tap('#dayOpen'); await p.settle();
    await audit();
    await p.shot('104-days-done');
    await p.tap('#dayGo'); await p.settle();
    await p.tap('#menuOpen'); await p.settle();
    assert.equal(await p.js('document.getElementById("menuAgain").hidden'), false);
    await p.tap('#menuBack'); await p.settle();
    for (let n = 1; n <= 4; n++) {
      await pickAndLock(p, 9);
      await p.tap('#sealedGo'); await p.settle();
      await finishRound(p);
      await p.tap('#action'); await p.settle();
    }
    assert.match(await p.text('.daybox'), new RegExp(`成绩按第一次算：${total} 星`));
    await p.tap('#action'); await p.settle();
    assert.equal(await p.js('window.copied'), copied);
    /* 第二天 */
    await p.js('localStorage.setItem("test-day", "2027-01-03T12:00:00")');
    await p.tap('#second'); await p.settle();
    assert.equal(await p.text('#dayOpen'), '每日一题，1月3日');
    await p.close();
  });
}

test('每日一题：补做前几天、换题要再点一次、连续天数；朋友发来的链接同一局；复制不了时可手动', async () => {
  const p = await openPage(390, 844, { seed: '', start: null, before: onDay('2027-01-20', true) });
  await p.tap('#dayOpen'); await p.settle();
  assert.equal(await p.js('document.querySelectorAll("#days button").length'), 10);
  await p.tap('#dayGo'); await p.settle();
  const today = await cardsOf(p);
  await p.tap(card(1));
  await p.tap('#menuOpen'); await p.settle(); await p.tap('#menuHome'); await p.settle();
  await p.tap('#dayOpen'); await p.settle();
  await p.tap('[data-day="d20270118"]');
  assert.match(await p.text('#dayNote'), /现在做算补做/);
  await p.tap('#dayGo'); await p.settle();
  assert.equal(await p.isOpen('day'), true, '另一天做到一半，要再点一次');
  assert.match(await p.text('#dayNote'), /1月20日的题做到一半/);
  assert.deepEqual(await p.js(AUDIT), []);
  await p.shot('105-days-swap');
  await p.tap('#dayGo'); await p.settle();
  assert.notEqual(await cardsOf(p), today);
  await p.close();

  /* 朋友发来今天的题 */
  const q = await openPage(320, 568, { seed: '', query: '&day=20270120', start: null, before: onDay('2027-01-20', true) });
  assert.match(await q.text('#invite'), /朋友发来1月20日的每日一题/);
  assert.equal(await q.text('#action'), '做这一题');
  assert.deepEqual(await q.js(AUDIT), []);
  await q.shot('106-day-invite');
  await q.tap('#action'); await q.settle();
  assert.equal(await cardsOf(q), today);
  for (let n = 1; n <= 4; n++) {
    await pickAndLock(q, 1, 6);
    await q.tap('#sealedGo'); await q.settle();
    await finishRound(q);
    await q.tap('#action'); await q.settle();
  }
  await q.tap('#action'); await q.settle();
  assert.match(await q.text('#hint'), /没能自动复制/);
  assert.equal(await q.js('document.activeElement.id'), 'shareUrl');
  await q.reload(); await q.settle();
  assert.equal(await q.text('#action'), '复制成绩', '刷新后还在成绩页');
  await q.close();

  /* 未来的、写错的日期 */
  for (const day of ['20270125', '20261201', 'abc']) {
    const x = await openPage(390, 844, { seed: '', query: `&day=${day}`, start: null, before: onDay('2027-01-20') });
    assert.match(await x.text('#invite'), /还没到，或者链接写错了/);
    assert.equal(await x.text('#action'), '一个人玩');
    await x.close();
  }
});

test('备份与合并：复制、贴到另一个浏览器、残缺的说明、再贴一次不重复', async () => {
  const book = '{"games":[{"key":"solo|hard|1","kind":"solo","level":"hard","score":20,"won":1}],"album":{"p03":["归途"],"p80":["邻居"]}}';
  const p = await openPage(390, 844, { seed: '', start: null, before: `${onDay('2027-01-20')};localStorage.setItem('xinzhao-book', ${JSON.stringify(book)})` });
  await p.tap('#albumOpen'); await p.settle();
  await p.js('document.getElementById("backupCopy").scrollIntoView({ block: "center" })');
  await p.tap('#backupCopy'); await p.settle();
  const text = await p.js('window.copied');
  assert.match(text, /^XZ2\./);
  assert.match(await p.text('#backupNote'), /已复制/);
  await p.close();
  const q = await openPage(320, 568, { seed: '', start: null, before: onDay('2027-01-20', true) });
  await q.tap('#albumOpen'); await q.settle();
  const merge = async value => {
    await q.js('document.getElementById("backupOpen").scrollIntoView({ block: "center" })');
    await q.tap('#backupOpen'); await q.settle();
    await q.js(`document.getElementById("backupText").value = ${JSON.stringify(value)}; document.getElementById("backupMerge").scrollIntoView({ block: "center" })`);
    await q.tap('#backupMerge'); await q.settle();
    return q.text('#backupNote');
  };
  assert.match(await merge(text.slice(0, -9)), /不完整/);
  await q.shot('107-backup-bad');
  assert.equal(await merge(`备份 ${text}`), '合并好了：多了 1 局，图鉴新收 2 张');
  assert.equal(await q.js('document.querySelectorAll("#albumGrid button").length'), 2);
  await q.shot('108-backup-done');
  assert.match(await merge(text), /这里都有了/);
  await q.tap('#backupCopy'); await q.settle();
  assert.equal(await q.js('document.getElementById("backupText").value'), text, '复制不了时给出原文');
  await q.tap('#albumClose'); await q.settle();
  assert.match(await q.text('#albumOpen'), /2 \/ 150/);
  await q.reload(); await q.settle();
  assert.match(await q.text('#albumOpen'), /2 \/ 150/);
  await q.close();
});

for (const [w, h] of [[320, 568], [390, 844], [430, 932]]) {
  test(`${w}×${h}：挑主题：四个词都在主题里，换题再来仍是这个主题，刷新后记得；可改回不限`, async () => {
    const p = await openPage(w, h, { seed: '', start: null });
    const wordsOf = () => p.js('JSON.parse(JSON.parse(localStorage.getItem("xinzhao-save")).data).seed');
    assert.equal(await p.text('#themeOpen'), '主题：不限');
    await p.tap('#themeOpen'); await p.settle();
    assert.deepEqual(await p.js(AUDIT), []);
    assert.equal(await p.js('document.querySelectorAll("#themeList button").length'), 5);
    assert.ok(await p.js('(() => { const b = document.querySelector("#themeList b"), r = document.createRange(); r.selectNodeContents(b); return r.getBoundingClientRect().left < innerWidth / 2; })()'), '打勾后主题名仍靠左');
    await p.shot('110-themes');
    await p.tap('[data-theme="2"]'); await p.settle();
    assert.equal(await p.text('#themeOpen'), '主题：奇遇');
    assert.deepEqual(await p.js(AUDIT), []);
    assert.equal(await p.js('document.getElementById("home").scrollHeight <= document.getElementById("home").clientHeight + 1'), true);
    await p.shot('111-home-theme');
    await p.reload(); await p.settle();
    assert.equal(await p.text('#themeOpen'), '主题：奇遇');
    await p.tap('#action'); await p.settle();
    const seen = [], words = [];
    for (let n = 1; n <= 4; n++) {
      seen.push(...await p.js('[...document.querySelectorAll(".pick")].map(b => b.dataset.card)'));
      words.push(await p.text('#word'));
      if (n === 1) {
        await p.tap('#menuOpen'); await p.settle();
        assert.match(await p.text('#menuLevel'), /主题“奇遇”。难度标准/);
        assert.deepEqual(await p.js(AUDIT), []);
        await p.shot('112-menu-theme');
        await p.tap('#menuBack'); await p.settle();
      }
      await pickAndLock(p, 1, 5);
      await p.tap('#sealedGo'); await p.settle();
      await finishRound(p);
      await p.tap('#action'); await p.settle();
    }
    assert.equal(new Set(seen).size, 36);
    assert.ok(await p.js(`${JSON.stringify(words)}.every(w => XZThemes[2].words.includes(w))`), words.join());
    assert.deepEqual(await p.js(AUDIT), []);
    assert.match(await p.text('.filed'), /“奇遇”对上 \d \/ 9 个词/);
    await p.js('document.querySelector(".filed").scrollIntoView({ block: "center" })');
    await p.shot('114-filed-theme');
    await p.tap('.filed'); await p.settle();
    assert.equal(await p.text('#albumTabs [aria-pressed=true]'), '奇遇', '直接翻到这个主题');
    assert.match(await p.text('#albumRows'), /一个人玩，标准1 局/);
    await p.tap('#albumClose'); await p.settle();
    await p.tap('#action'); await p.settle();
    assert.match(await wordsOf(), /^t3g-/, '换题再来');
    assert.ok(!words.includes(await p.text('#word')), '没有马上碰到刚玩过的词');
    await p.tap('#menuOpen'); await p.settle(); await p.tap('#menuHome'); await p.settle();
    await p.tap('#themeOpen'); await p.settle();
    await p.tap('[data-theme="-1"]'); await p.settle();
    await p.tap('#action'); await p.settle();
    assert.match(await wordsOf(), /^[123]e-/);
    await p.close();
  });
}

for (const [w, h] of [[320, 568], [390, 844], [430, 932]]) {
  test(`${w}×${h}：图鉴按主题翻看：各词收了几张、这类词的战绩；挑主题时看得到进度；清空后归零`, async () => {
    const game = (seed, score, won) => ({ key: `solo|normal|${seed}`, kind: 'solo', level: 'normal', score, won });
    const heart = '离开 勇气 寂静 选择 回忆 变化 力量 开始 遗忘'.split(' ');
    const book = { games: [game('t3-1', 20, 1), game('t3c-1', 30, 0), game('1b-1', 40, 1)],
      album: { p03: ['冒险', '归途'], p05: ['冒险'], p80: ['好奇'], ...Object.fromEntries(heart.map((x, i) => [`p${40 + i}`, [x]])) } };
    const p = await openPage(w, h, { seed: '', start: null, before: `if (!localStorage.getItem('xinzhao-book')) localStorage.setItem('xinzhao-book', ${JSON.stringify(JSON.stringify(book))})` });
    const heads = () => p.js('[...document.querySelectorAll("#albumGrid h3")].map(e => e.textContent)');
    const fits = () => p.js('[...document.querySelectorAll("#albumTabs button")].every(b => b.offsetWidth >= 44 && b.offsetHeight >= 44 && b.scrollWidth <= b.clientWidth && b.getBoundingClientRect().right <= innerWidth) && document.getElementById("albumBody").scrollWidth <= document.getElementById("albumBody").clientWidth');
    await p.tap('#themeOpen'); await p.settle();
    assert.deepEqual(await p.js(AUDIT), []);
    assert.equal(await p.text('[data-theme="2"] i'), '对上过 2 个词');
    assert.equal(await p.text('[data-theme="3"] i'), '九个词都对上过');
    assert.equal(await p.js('document.querySelectorAll("#themeList i").length'), 3, '不限和一个都没对上的不写');
    await p.shot('115-themes-met');
    await p.tap('#themesBack'); await p.settle();
    await p.tap('#albumOpen'); await p.settle();
    assert.equal(await p.text('#albumTabs [aria-pressed=true]'), '全部');
    assert.match(await p.text('#albumRows'), /标准3 局。得第一 2 次，最高 40 星/);
    assert.equal(await fits(), true);
    await p.tap('[data-shelf="2"]'); await p.settle();
    assert.deepEqual(await heads(), ['冒险2 张', '好奇1 张', '还没对上']);
    assert.match(await p.text('#albumGrid .note'), /九个词对上了 2 个/);
    assert.match(await p.text('#albumGrid .rest'), /梦境、迷路/);
    assert.equal(await p.text('#albumRecord'), '“奇遇”的战绩');
    assert.match(await p.text('#albumRows'), /标准2 局。得第一 1 次，最高 30 星/, '新旧两种种子都算');
    assert.equal(await fits(), true);
    await p.tap('#albumGrid [data-leaf="p03"]'); await p.settle();
    assert.match(await p.text('#albumNote'), /对上过：冒险、归途/);
    await p.shot('116-shelf');
    await p.tap('[data-shelf="3"]'); await p.settle();
    assert.match(await p.text('#albumGrid .note'), /全都对上过/);
    assert.match(await p.text('#albumRows'), /还没有走完这个主题的牌局/);
    assert.equal(await fits(), true);
    await p.shot('117-shelf-full');
    await p.js('document.getElementById("albumClear").scrollIntoView()');
    await p.tap('#albumClear'); await p.settle(); await p.tap('#albumClear'); await p.settle();
    await p.tap('#albumOpen'); await p.settle();
    await p.tap('[data-shelf="3"]'); await p.settle();
    assert.deepEqual(await heads(), ['还没对上']);
    assert.equal(await fits(), true);
    await p.close();
  });
}

test('主题局发给朋友：首页说明主题，词图相同；两人默契与异地也按主题出题', async () => {
  const p = await openPage(320, 568, { seed: 't1-9', start: null, query: '&level=hard' });
  assert.match(await p.text('#invite'), /四个词都属于“人与人”/);
  assert.equal(await p.js('document.getElementById("themeOpen").hidden'), true);
  assert.deepEqual(await p.js(AUDIT), []);
  await p.shot('113-theme-invite');
  await p.tap('#action'); await p.settle();
  assert.equal(await p.js('[...document.querySelectorAll(".pick")].map(b => b.dataset.card).join()'), await p.js('XZDeal.plan("t1-9", [1,2,3], undefined, "hard")[0].cards.join()'));
  await p.close();
  const q = await openPage(390, 844, { seed: '', start: null, before: 'try { localStorage.setItem("xinzhao-theme", "heart") } catch {}' });
  const seedOf = () => q.js('JSON.parse(JSON.parse(localStorage.getItem("xinzhao-save")).data).seed');
  for (const way of ['#waysHere', '#waysFar']) {
    await q.tap('#third'); await q.settle();
    await q.tap(way); await q.settle();
    assert.match(await seedOf(), /^t4g-/);
    await q.tap('#menuOpen'); await q.settle();
    assert.equal(await q.text('#menuLevel'), '主题“心事”。');
    await q.tap('#menuHome'); await q.settle();
  }
  await q.close();
  const r = await openPage(390, 844, { seed: '', start: null, before: 'try { localStorage.setItem("xinzhao-theme", "junk") } catch {}' });
  assert.equal(await r.text('#themeOpen'), '主题：不限');
  await r.close();
});

test('自动揭图与逐步手点，最后的星数和存档里的指图次序完全一样；总榜重点展示最难得的一张', async () => {
  const play = async auto => {
    const p = await openPage(390, 844, { auto });
    await pickAndLock(p, 1, 5);
    await p.tap('#sealedGo'); await p.settle();
    for (let i = 0; i < 300 && await p.text('#action') !== '看结算'; i++) {
      if (await p.text('#action') === '点一张你选过的图') {
        await p.tap(card(await p.js('[...document.querySelectorAll(".pick")].findIndex(b => b.getAttribute("aria-disabled") === "false") + 1')));
        await p.tap('#action'); await p.settle();
      } else if (auto) await sleep(100);
      else { await p.tap('#action'); await p.settle(); }
    }
    const out = [await seatStars(p), (await saved(p)).log[0].moves];
    if (!auto) {
      await p.settle(); await p.tap('#action'); await p.settle(); await p.tap('#action'); await p.settle();
      for (let n = 2; n <= 4; n++) { await pickAndLock(p, 1, 5); await p.tap('#sealedGo'); await p.settle(); await finishRound(p); await p.tap('#action'); await p.settle(); }
      assert.match(await p.text('.treasure'), /这局最难得的.*第 \d 轮“.+”/);
      assert.deepEqual(await p.js(AUDIT), []);
      await p.shot('99-treasure');
    }
    await p.close();
    return out;
  };
  assert.deepEqual(await play(true), await play(false));
});

/* 两人默契一路快进到图鉴。hands 是每轮两人的选图，按先手、后手的次序 */
async function rushPair(p, hands = [[1, 2, 3, 4], [2, 3, 4, 5]]) {
  for (let i = 0; i < 4; i++) {
    await pairPicks(p, [hands[0], 2], [hands[1], 1]);
    await p.tap('#second'); await p.settle();
    await p.tap('#action'); await p.settle();
  }
  assert.equal(await p.text('#word'), '图鉴');
}
const drawn = async p => { for (let i = 0; i < 100 && !(await p.js('!!document.querySelector("#posterArt img")?.naturalWidth')); i++) await sleep(50); };
const bring = (p, sel) => p.js(`document.querySelector(${JSON.stringify(sel)}).scrollIntoView({ block: "center" })`);
for (const [w, h] of [[320, 568], [390, 844], [430, 932]]) {
  test(`${w}×${h}：默契图片：写名字、保存、发送；两人图鉴按人翻看、改名、刷新后还在`, async () => {
    const p = await openPage(w, h, { seed: '1b-7', start: '#third', query: '&mode=pair' });
    const check = async () => assert.deepEqual(await p.js(AUDIT), []);
    await rushPair(p);
    await check();
    await p.shot('140-pair-final');
    assert.match(await p.text('#matesBox'), /还没写和谁玩的，两人图鉴里一起收了 12 张/);
    await bring(p, '#posterOpen');
    await p.tap('#posterOpen'); await drawn(p); await p.settle();
    await check();
    assert.deepEqual(await p.js('(() => { const i = document.querySelector("#posterArt img"), r = i.getBoundingClientRect(); return [i.naturalWidth, i.src.slice(0, 22), r.width > 150, r.right <= innerWidth && r.bottom <= innerHeight] })()'), [1080, 'data:image/png;base64,', true, true]);
    assert.match(await p.js('document.querySelector("#posterArt img").alt'), /我们俩，心照不宣，20 分，放了 12 张图/);
    assert.equal(await p.js('document.getElementById("posterSend").hidden'), true, '不能直接发送时不露按钮');
    /* 不是一张空白图：取几处像素，颜色要够多 */
    assert.ok(await p.js(`(() => { const i = document.querySelector("#posterArt img"), c = document.createElement("canvas"); c.width = 108; c.height = 150; const x = c.getContext("2d"); x.drawImage(i, 0, 0, 108, 150); const d = x.getImageData(0, 0, 108, 150).data, s = new Set(); for (let k = 0; k < d.length; k += 4) s.add(d[k] >> 4 << 8 | d[k + 1] >> 4 << 4 | d[k + 2] >> 4); return s.size; })()`) > 60);
    if (process.env.SHOTS && w === 390) fs.writeFileSync(path.join(process.env.SHOTS, 'poster.png'), Buffer.from((await p.js('document.querySelector("#posterArt img").src')).split(',')[1], 'base64'));
    await p.shot('141-poster');
    /* 写名字后重画 */
    await p.tap('#posterWho'); await p.settle();
    await check(); await p.shot('142-mate');
    await p.js('document.getElementById("mateName").value = "  <b>小雨 "');
    await p.tap('#mateSave'); await sleep(100); await drawn(p); await p.settle();
    assert.match(await p.js('document.querySelector("#posterArt img").alt'), /我和<b>小雨/);
    assert.equal(await p.js('document.querySelectorAll("#matesBox b").length'), 0);
    /* 保存 */
    await p.js('HTMLAnchorElement.prototype.click = function () { window.saved = [this.download, this.href.slice(0, 5)]; }');
    await p.tap('#posterSave');
    assert.deepEqual(await p.js('window.saved'), ['心照图鉴-默契.png', 'blob:']);
    await p.tap('#posterClose'); await p.settle();
    assert.equal(await p.js('document.querySelectorAll("#posterArt img").length'), 0);
    /* 能发文件的手机：主按钮是发送 */
    await p.js('navigator.canShare = d => d.files.length === 1; navigator.share = async d => { window.shared = [d.files[0].type, d.files[0].size > 20000, Object.keys(d).join()]; }');
    await bring(p, '#posterOpen'); await p.tap('#posterOpen'); await drawn(p); await p.settle();
    await check(); await p.shot('143-poster-send');
    await p.tap('#posterSend'); await sleep(50);
    assert.deepEqual(await p.js('window.shared'), ['image/png', true, 'files']);
    await p.tap('#posterClose'); await p.settle();

    /* 接着再来一局，名字沿用；图是另外一册 */
    await p.reload(); await p.settle();
    assert.match(await p.text('#matesBox'), /记在“<b>小雨”名下/);
    await p.tap('#action'); await p.settle();
    await rushPair(p, [[1, 2, 3, 4], [4, 5, 6, 7]]);
    assert.match(await p.text('#matesBox'), /记在“<b>小雨”名下，两人图鉴里一起收了 16 张/);
    /* 这局改记到别人名下，再翻两人图鉴 */
    await bring(p, '[data-mate]'); await p.tap('[data-mate]'); await p.settle();
    await p.js('document.getElementById("mateName").value = "名字正好有八个字"');
    await p.tap('#mateSave'); await p.settle();
    await bring(p, '.pairup [data-ours]'); await p.tap('.pairup [data-ours]'); await p.settle();
    await check();
    assert.equal(await p.js('document.getElementById("bookOurs").getAttribute("aria-pressed")'), 'true');
    assert.deepEqual(await p.js('[...document.querySelectorAll("#albumTabs button")].map(b => b.textContent + b.getAttribute("aria-pressed"))'), ['和名字正好有八个字true', '和<b>小雨false']);
    assert.equal(await p.js('document.querySelectorAll("#albumGrid button").length'), 4);
    assert.equal(await p.js('[...document.querySelectorAll("#albumBody button, .pairup button")].every(b => !b.offsetWidth || (b.offsetWidth >= 44 && b.offsetHeight >= 44)) && document.getElementById("albumBody").scrollWidth <= document.getElementById("albumBody").clientWidth'), true);
    await p.shot('144-ours');
    await p.tap('#albumTabs button:last-child'); await p.settle();
    assert.equal(await p.js('document.querySelectorAll("#albumGrid button").length'), 12);
    await p.tap('#albumGrid button:first-child');
    assert.match(await p.text('#albumNote'), /\d{4}年\d+月\d+日，为“.+”想到一处/);
    assert.match(await p.text('#albumRows'), /一起想到 12 张不同的图最高 20 分，平均 20 分/);
    await p.shot('145-ours-old');
    /* 改名并到一起 */
    await bring(p, '#mateRename'); await p.tap('#mateRename'); await p.settle();
    await check();
    await p.tap('#mateList button'); await p.settle();
    assert.equal(await p.js('document.getElementById("albumTabs").hidden'), true, '只剩一个人就不用分页');
    assert.equal(await p.js('document.querySelectorAll("#albumGrid button").length'), 16);
    assert.match(await p.text('#albumRecord'), /和名字正好有八个字的 2 局/);
    await p.tap('#bookMine'); await p.settle();
    await check();
    assert.equal(await p.text('#albumCount'), '16 / 150');
    assert.equal(await p.js('document.querySelectorAll("#albumTabs button").length'), 5);
    await p.reload(); await p.settle();
    assert.match(await p.text('#matesBox'), /记在“名字正好有八个字”名下/);
    /* 同题重玩：图片照样能做，但不另收 */
    await p.tap('#second'); await p.settle();
    await rushPair(p, [[1, 2, 3, 4], [6, 7, 8, 9]]);
    assert.match(await p.text('#matesBox'), /这一题以前记过/);
    await bring(p, '#posterOpen'); await p.tap('#posterOpen'); await drawn(p); await p.settle();
    await check(); await p.shot('146-poster-none');
    assert.equal(await p.js('document.getElementById("posterWho").hidden'), true);
    await p.close();
  });
}

test('默契图片：微信里只教长按；画不出来时说明；断网也能做；空的两人图鉴有说明', async () => {
  const p = await openPage(390, 844, { seed: '1b-7', start: '#third', query: '&mode=pair', before: 'Object.defineProperty(navigator, "userAgent", { value: "x MicroMessenger/8.0" })' });
  await p.s('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await rushPair(p);
  await bring(p, '#posterOpen'); await p.tap('#posterOpen'); await drawn(p); await p.settle();
  assert.deepEqual(await p.js('["posterSave", "posterSend", "posterWho"].map(i => document.getElementById(i).hidden)'), [true, true, false]);
  assert.match(await p.text('#posterNote'), /^长按图片，就能保存或发给朋友/);
  assert.deepEqual(await p.js(AUDIT), []);
  await p.tap('#posterClose'); await p.settle();
  await p.js('HTMLCanvasElement.prototype.toDataURL = () => "data:,"');
  await p.tap('#posterOpen'); await sleep(300);
  assert.match(await p.text('#posterNote'), /截屏/);
  await p.close();

  const q = await openPage(320, 568, { seed: '', start: null });
  await q.tap('#albumOpen'); await q.settle();
  await q.tap('#bookOurs'); await q.settle();
  assert.match(await q.text('#albumNote'), /每个人单独一份/);
  assert.deepEqual(await q.js(AUDIT), []);
  await q.shot('147-ours-empty');
  await q.close();
});

const byKey = (a, b) => a - b;
for (const [w, h] of [[320, 568], [390, 844], [430, 932]]) {
  test(`${w}×${h}：两人对战抢先一次：问清是谁、不露另一位的暗选、切后台收起、刷新一致`, async () => {
    const p = await openPage(w, h, { query: '&level=normal&rush=1', start: '#second' });
    const state = async () => JSON.parse((await p.js('JSON.parse(localStorage.getItem("xinzhao-save")).data')));
    const check = async () => { assert.deepEqual(await p.js(AUDIT), []); assert.deepEqual(await p.js(FITS), []); };
    assert.equal((await state()).rush, true);
    const seen = new Set();
    let both = 0;
    for (let i = 0; i < 160 && (await state()).rushed.length < 2; i++) {
      const text = await p.text('#action');
      if (/开始选图$/.test(text)) {
        const who = text[2];
        await p.tap('#action'); await p.settle();
        await pickAndLock(p, ...(who === '甲' ? [1, 5, 7, 8] : [1, 5, 7, 9]));
        if (who === '乙') { await p.tap('#sealedGo'); await p.settle(); }
      } else if (await p.text('#second') === '抢先一次' && await p.js('!document.getElementById("second").hidden')) {
        assert.equal(await p.js(LEAKS), 0);
        const before = await state(), turn = await p.js('document.querySelector(".seat.turn .badge").textContent');
        await p.tap('#second'); await p.settle();
        assert.equal(await p.isOpen('rushAsk'), true);
        assert.equal(await p.js(LEAKS), 0, '问是谁时还不露暗选');
        await check();
        const can = await p.js('[...document.querySelectorAll("[data-rusher]")].map(b => Number(b.dataset.rusher))');
        if (can.length === 2) both++;
        const seat = can.find(s => !seen.has(s)), name = seat ? '乙' : '甲', picks = before.log.at(-1).sealed[seat];
        if (!seen.size) {
          await p.shot('150-rush-ask');
          await p.tap('#rushBack'); await p.settle();
          assert.equal(await p.js(LEAKS), 0);
          await p.tap('#second'); await p.settle();
        } else assert.match(await p.text('#rushList'), /这局已经抢过了/);
        await p.tap(`[data-rusher="${seat}"]`); await p.settle();
        assert.match(await p.text('#hint'), new RegExp(`^${name}，抢在.*前面`));
        const at = await p.js('[...document.querySelectorAll(".pick")].map(b => b.dataset.card)');
        assert.equal(await p.picked(), picks.map(c => at.indexOf(c) + 1).sort(byKey).join(), '只标抢先的人自己的勾选');
        await check();
        if (!seen.size) {
          /* 切到后台：收起暗选，也不再算在抢 */
          await p.js('window.dispatchEvent(new Event("pagehide"))');
          assert.equal(await p.js(LEAKS), 0);
          assert.equal(await p.text('#second'), '抢先一次');
          await p.tap('#second'); await p.settle();
          await p.tap(`[data-rusher="${seat}"]`); await p.settle();
          await p.tap('#second'); await p.settle();
          assert.equal(await p.js(LEAKS), 0, '不抢了也收起');
          await p.tap('#second'); await p.settle();
          await p.tap(`[data-rusher="${seat}"]`); await p.settle();
        }
        const pick = await ownCard(p);
        await p.tap(card(pick));
        assert.match(await p.text('#action'), /^抢先指第 \d 张$/);
        await check();
        await p.shot(`151-rush-${name}`);
        await p.tap('#action'); await p.settle();
        const after = await state();
        assert.deepEqual(after.rushed.at(-1), [after.roundNo - 1, before.log.at(-1).moves.length, seat]);
        assert.match(await p.text('#hint'), new RegExp(`^${name}抢先指第 ${pick} 张`));
        if (after.stage === 'reveal' && after.actor !== seat) assert.equal(await p.js(LEAKS), 0, '指完就收起');
        assert.ok('陶顾'.includes(turn));
        await check();
        await p.shot(`152-rushed-${name}`);
        seen.add(seat);
        const seats = await p.text('.seats');
        await p.reload(); await p.settle();
        assert.equal(await p.text('.seats'), seats);
        assert.equal(await p.js(LEAKS), 0);
      } else {
        if (/^点一张/.test(text)) await p.tap(card(await ownCard(p)));
        await p.tap('#action'); await p.settle();
      }
    }
    assert.deepEqual([...seen].sort(), [0, 2]);
    assert.ok(both >= 1);
    await p.close();
  });

  test(`${w}×${h}：成绩图片：单人局与每日一题都能做，不提词；链接带来的星数当场比`, async () => {
    const finish = async p => {
      const words = [];
      for (let n = 1; n <= 4; n++) {
        words.push(await p.text('#word'));
        await pickAndLock(p, 1, 5, 7);
        await p.tap('#sealedGo'); await p.settle();
        await finishRound(p);
        await p.tap('#action'); await p.settle();
      }
      return words;
    };
    const make = async (p, name) => {
      await p.js('document.getElementById("posterOpen").scrollIntoView({ block: "center" })');
      await p.shot(`${name}-box`);
      await p.tap('#posterOpen'); await drawn(p); await p.settle();
      assert.deepEqual(await p.js(AUDIT), []);
      assert.equal(await p.text('#posterTitle'), '成绩图片');
      assert.equal(await p.js('document.getElementById("posterWho").hidden'), true);
      assert.match(await p.text('#posterNote'), /没有这局的词和图，扫码玩的是同一局/);
      await p.shot(name);
      if (process.env.SHOTS && w === 390) fs.writeFileSync(path.join(process.env.SHOTS, `${name}-full.png`), Buffer.from((await p.js('document.querySelector("#posterArt img").src')).split(',')[1], 'base64'));
      const alt = await p.js('document.querySelector("#posterArt img").alt');
      await p.tap('#posterClose'); await p.settle();
      return alt;
    };
    const p = await openPage(w, h, { query: '&level=normal&star=1', start: '#action' });
    const words = await finish(p);
    const mine = Number((await p.text('.versus b')));
    assert.equal(await p.text('.versus p'), mine > 1 ? `你多 ${mine - 1} 星` : mine ? '一样多' : '朋友多 1 星');
    assert.deepEqual(await p.js(AUDIT), []);
    await p.shot('160-versus');
    const alt = await make(p, '161-score');
    assert.match(alt, new RegExp(`^成绩图片：标准难度，${mine} 星，四席里第 \\d 名`));
    assert.ok(words.every(x => !alt.includes(x)));
    await p.close();

    const q = await openPage(w, h, { seed: '', start: null, query: '&day=20270102&star=99', before: onDay('2027-01-02') });
    assert.doesNotMatch(await q.text('#invite'), /朋友得了/, '不可能的星数不理会');
    await q.tap('#action'); await q.settle();
    await finish(q);
    assert.equal(await q.js('!!document.querySelector(".versus")'), false);
    assert.match(await make(q, '162-score-day'), /^成绩图片：1月2日，每日一题第 4 期，/);
    await q.close();
  });
}

/* 战绩里先放三局：一局没说坐哪一席、一局坐甲席、一局是以前的。小雨只认摆法，手机主人只认物件 */
for (const [w, h] of [[320, 568], [390, 844], [430, 932]]) {
  test(`${w}×${h}：几局合起来看：沿用名字与席位、补席位、改席位，两人的说法对得上，刷新后还在`, async () => {
    const { play, LEANERS } = require('../tools/pairs.js');
    for (const f of ['daily', 'pack', 'record']) require(`../js/${f}.js`);
    const { XZRecord: B, XZLean: L } = globalThis, [thing, look] = ['只认物件，杂念五成', '只认摆法，杂念五成'].map(k => LEANERS[k]);
    const at = hours => (Date.now() - hours * 36e5).toString(36);
    let book = B.empty();
    book = B.add(book, { ...play('1c-1', [look, thing]), id: at(30) }, '小雨').book;
    book = B.add(book, { ...play('3c-2', [thing, look]), id: at(1) }, '小雨', 0).book;
    book.games.unshift({ key: 'pair|normal|9', kind: 'pair', score: 12, who: '小雨' });
    const p = await openPage(w, h, { seed: '2c-7', start: '#third', query: '&mode=pair', before: `if (!localStorage.getItem('xinzhao-book')) localStorage.setItem('xinzhao-book', ${JSON.stringify(JSON.stringify(book))})` });
    const check = async () => assert.deepEqual(await p.js(AUDIT), []);
    const saved = async () => B.read(await p.js('localStorage.getItem("xinzhao-book")'));
    const fitsIn = () => p.js('[...document.querySelectorAll("#albumBody button")].every(b => !b.offsetWidth || (b.offsetWidth >= 44 && b.offsetHeight >= 44)) && document.getElementById("albumBody").scrollWidth <= document.getElementById("albumBody").clientWidth');
    /* 页面上的说法与另算的一致 */
    const agree = async n => {
      const sum = B.together(B.mates(await saved()).find(m => m.who === '小雨'));
      assert.equal(sum.count, n);
      assert.match(await p.text('#albumLean h2'), new RegExp(`^${n} 局合起来`));
      assert.deepEqual(await p.js('[...document.querySelectorAll("#albumLean .lean li")].map(e => [e.querySelector("b").textContent, ...[...e.querySelectorAll("span")].map(s => s.textContent)])'),
        ['你 你', '友 小雨'].map((name, i) => { const y = L.say(L.read(sum.rounds[i])); return [name + y.head, ...(y.count ? [y.count + '。', y.why + '。'] : [])]; }));
      assert.match(await p.text('#albumLean .albumrows'), new RegExp(`各押 ${n * 4} 次：你押中 ${sum.hits[0]} 次，小雨押中 ${sum.hits[1]} 次`));
      return sum.rounds.map(r => L.read(r).group);
    };
    await rushPair(p);
    assert.match(await p.text('#matesBox'), /记在“小雨”名下.*你坐甲席。/, '接着玩，名字和席位都沿用');
    assert.equal(await p.text('#leanMore'), '和小雨的 2 局合起来看');
    await bring(p, '#leanMore'); await check(); await p.shot('150-lean-more');
    await p.tap('#leanMore button'); await p.settle();
    await check();
    assert.ok(await p.js('(() => { const r = document.querySelector("#albumLean h2").getBoundingClientRect(), b = document.getElementById("albumBody").getBoundingClientRect(); return r.top >= b.top - 1 && r.bottom < b.bottom; })()'), '直接翻到合起来看的那段');
    await agree(2);
    assert.match(await p.text('#albumLean > p:last-child'), /有 1 局还没说你坐哪一席.*1 局是以前走完的/);
    assert.equal(await fitsIn(), true);
    await p.shot('151-lean-over');
    /* 补上那一局的席位：点一下是甲席，再点一下是乙席，按钮留在手指下 */
    const seatOf = '[data-reseat="pair|normal|1c-1"]';
    assert.match(await p.text(seatOf), /还没说你坐哪一席点一下补上/);
    await bring(p, seatOf); await p.shot('152-reseat');
    const y = (await p.centre(seatOf))[1];
    await p.tap(seatOf); await p.settle();
    assert.match(await p.text(seatOf), /你坐甲席点一下改/);
    assert.ok(Math.abs((await p.centre(seatOf))[1] - y) < 3, '按钮没有跑开');
    await p.tap(seatOf); await p.settle();
    assert.match(await p.text(seatOf), /你坐乙席/);
    await agree(3);
    assert.equal(await p.text('#leanMore'), '和小雨的 3 局合起来看', '背后的总结页也跟着改');
    await bring(p, '#albumLean .lean'); await p.shot('153-lean-three');
    assert.equal(await fitsIn(), true);
    await p.tap('#albumClose'); await p.settle();
    /* 面板里改席位；没写名字就无从合起来 */
    await bring(p, '[data-mate]'); await p.tap('[data-mate]'); await p.settle();
    await check(); await p.shot('154-seat-ask');
    assert.deepEqual(await p.js('[...document.querySelectorAll("#mateSeat button")].map(b => b.getAttribute("aria-pressed"))'), ['true', 'false']);
    await p.tap('#mateSeat [data-seat="1"]');
    await p.tap('#mateSave'); await p.settle();
    assert.match(await p.text('#matesBox'), /你坐乙席。/);
    await p.reload(); await p.settle();
    assert.match(await p.text('#matesBox'), /你坐乙席。/);
    assert.deepEqual((await saved()).games.map(g => g.me), [undefined, 1, 0, 1]);
    await bring(p, '[data-mate]'); await p.tap('[data-mate]'); await p.settle();
    await p.js('document.getElementById("mateName").value = ""');
    await p.tap('#mateSave'); await p.settle();
    assert.match(await p.text('#matesBox'), /还没写和谁玩的/);
    assert.equal(await p.text('#leanMore'), '');
    await bring(p, '.pairup [data-ours]'); await p.tap('.pairup [data-ours]'); await p.settle();
    assert.match(await p.text('#albumLean'), /写上名字/);
    await p.tap('#albumTabs button:last-child'); await p.settle();
    /* 只剩那两局时，两人各认一样，应当看得出来 */
    assert.deepEqual(await agree(2), ['thing', 'view']);
    await p.shot('155-lean-clear');
    await p.close();
  });
}

/* 直接从第四轮揭完接着走：前面的由替身打完 */
for (const [w, h] of [[320, 568], [390, 844], [430, 932]]) {
  test(`${w}×${h}：两人对战合起来看：写名字与席位、沿用上一局、补席位、改名，数字与另算的一致，刷新后还在`, async () => {
    const { playDuel } = require('../tools/balance.js');
    for (const f of ['pair', 'daily', 'pack', 'record', 'duels', 'lean']) require(`../js/${f}.js`);
    const { XZRecord: B, XZDuels: D, XZGame: G } = globalThis, at = hours => (Date.now() - hours * 36e5).toString(36);
    const near = { ...playDuel('2d-7', { rush: false }), id: at(0) }, save = JSON.stringify({ link: '2d-7&normal', data: G.pack({ ...near, over: false }) });
    let past = B.add(B.empty(), { ...playDuel('1c-3', { key: 3 }), id: at(30) }, '小雨').book;
    past = B.add(past, { ...playDuel('3d-4', { key: 4 }), id: at(1) }, '小雨', 0).book;
    past.games.unshift({ key: 'duo|normal|9', kind: 'duo', score: 12, won: 2, who: '小雨' });
    const start = book => openPage(w, h, { seed: '2d-7', start: null, query: '&level=normal', before: `if (!localStorage.getItem('xinzhao-save')) { localStorage.setItem('xinzhao-save', ${JSON.stringify(save)}); localStorage.setItem('xinzhao-book', ${JSON.stringify(JSON.stringify(book))}); }` });
    const check = async p => { assert.deepEqual(await p.js(AUDIT), []); assert.deepEqual(await p.js(FITS), []); };
    const bookOf = async p => B.read(await p.js('localStorage.getItem("xinzhao-book")'));
    const roomy = p => p.js('[...document.querySelectorAll("#albumBody button")].every(b => !b.offsetWidth || (b.offsetWidth >= 44 && b.offsetHeight >= 44)) && document.getElementById("albumBody").scrollWidth <= document.getElementById("albumBody").clientWidth');
    const finish = async p => { await p.tap('#action'); await p.settle(); await p.tap('#action'); await p.settle(); assert.equal(await p.text('#word'), '总榜'); };
    /* 页面上的数与另算的一致 */
    const agree = async (p, who, n) => {
      const sum = D.read(B.mates(await bookOf(p)).find(m => m.who === who).duels), [a, b] = sum.wins, text = await p.text('#albumDuel');
      assert.equal(sum.count, n);
      assert.ok(text.includes(a === b ? `${a} 比 ${b}，不分上下` : a > b ? `你 ${a} 比 ${b} 领先` : `${who} ${b} 比 ${a} 领先`), text);
      assert.ok(text.includes(`你 ${(sum.stars[0] / n).toFixed(1)} 星，${who} ${(sum.stars[1] / n).toFixed(1)} 星`) && text.includes(`${sum.both} 张图想到一处`), text);
      if (sum.only.length) assert.ok(text.includes(`${sum.only.length} 张只有你们俩想到`), text);
    };

    /* 没有以前的局：先写名字、选席位 */
    const q = await start(B.empty());
    await finish(q);
    assert.match(await q.text('#duelBox'), /写上和谁玩的/);
    await bring(q, '#duelBox'); await check(q); await q.shot('210-duel-box');
    await q.tap('#duelBox [data-mate]'); await q.settle();
    assert.match(await q.text('#mateNote'), /对战合起来算/);
    await check(q);
    await q.tap('#mateSeat [data-seat="1"]');
    await q.js('document.getElementById("mateName").value = "<b>阿青"');
    await q.tap('#mateSave'); await q.settle();
    assert.match(await q.text('#duelBox'), /记在“<b>阿青”名下。你坐乙席。/);
    await bring(q, '#duelBox [data-ours]'); await q.tap('#duelBox [data-ours]'); await q.settle();
    await check(q);
    await agree(q, '<b>阿青', 1);
    assert.equal(await q.text('#albumRecord'), '', '没有默契局就不写默契的战绩');
    assert.match(await q.text('#albumNote'), /还没玩过两人默契/);
    assert.equal(await roomy(q), true);
    await q.shot('211-duel-one');
    await q.close();

    /* 一小时前和小雨玩过：名字席位沿用 */
    const p = await start(past);
    await finish(p);
    assert.match(await p.text('#duelBox'), /记在“小雨”名下。你坐甲席。/);
    assert.equal(await p.text('#duelBox [data-ours]'), '2 局合起来看');
    await bring(p, '#duelBox [data-ours]'); await p.tap('#duelBox [data-ours]'); await p.settle();
    await check(p);
    await agree(p, '小雨', 2);
    assert.match(await p.text('#albumDuel > .note'), /有 1 局还没说你坐哪一席.*1 局没记下选图/);
    assert.equal(await roomy(p), true);
    await p.shot('212-duel-over');
    const seatOf = '[data-reseat="duo|normal|1c-3|rush"]';
    await bring(p, seatOf); await p.shot('213-duel-rows');
    const y = (await p.centre(seatOf))[1];
    await p.tap(seatOf); await p.settle();
    assert.match(await p.text(seatOf), /你坐甲席点一下改/);
    assert.ok(Math.abs((await p.centre(seatOf))[1] - y) < 3, '按钮没有跑开');
    await p.tap(seatOf); await p.settle();
    await agree(p, '小雨', 3);
    assert.equal(await p.text('#duelBox [data-ours]'), '3 局合起来看', '背后的总榜也跟着改');
    await p.tap('#albumClose'); await p.settle();
    await p.reload(); await p.settle();
    assert.equal(await p.text('#duelBox [data-ours]'), '3 局合起来看');
    await bring(p, '#duelBox [data-ours]'); await p.tap('#duelBox [data-ours]'); await p.settle();
    await agree(p, '小雨', 3);
    await bring(p, '#mateRename'); await p.tap('#mateRename'); await p.settle();
    await p.js('document.getElementById("mateName").value = "阿青"');
    await p.tap('#mateSave'); await p.settle();
    await agree(p, '阿青', 3);
    await p.tap('#albumClose'); await p.settle();
    assert.match(await p.text('#duelBox'), /记在“阿青”名下/);
    await p.close();
  });
}

/* 一小时前和小雨玩过第一册的另一局，这局会再碰到其中的图 */
for (const [w, h] of [[320, 568], [390, 844], [430, 932]]) {
  test(`${w}×${h}：再见到同一幅画：换一句打头，比一比上回配的词，刷新后不变；没见过的照常`, async () => {
    const { play, LEANERS } = require('../tools/pairs.js');
    for (const f of ['daily', 'pack', 'record', 'asks', 'talk']) require(`../js/${f}.js`);
    const { XZRecord: B, XZPair: P, XZAsks } = globalThis, look = LEANERS['只认摆法，杂念五成'];
    const past = { ...play('1c-1', [look, look]), id: (Date.now() - 36e5).toString(36) };
    const book = B.add(B.empty(), past, '小雨', 0).book;
    const met = new Map(past.rounds.flatMap(t => P.pages(t).map(x => [x.card, t.topic.word])));
    const run = async text => {
      const p = await openPage(w, h, { seed: '1c-2', start: '#third', query: '&mode=pair', before: `if (!localStorage.getItem('xinzhao-book')) localStorage.setItem('xinzhao-book', ${JSON.stringify(text)})` });
      await pairPicks(p, [[1, 2, 3, 4], 1], [[2, 5, 6, 7], 2]);
      await p.tap('#second'); await p.settle();
      if (await p.text('#action') === '看这轮的默契') { await p.tap('#action'); await p.settle(); }
      return p;
    };
    const firstOf = async (p, id) => {
      await bring(p, `.tile[data-talk=${id}]`);
      await p.tap(`.tile[data-talk=${id}]`); await p.settle();
      assert.deepEqual(await p.js(AUDIT), []);
      const list = [];
      for (let i = 0; i < 4; i++) { list.push(await p.text('#chatAsk')); await p.tap('#chatNext'); }
      return list;
    };
    const shut = async p => { await p.tap('#chatClose'); await p.settle(); };
    const p = await run(JSON.stringify(book)), q = await run('{"games":[],"album":{}}');
    const ids = await p.js('[...document.querySelectorAll("#result .tile")].map(e => e.dataset.talk)');
    assert.equal(ids.length, 7);
    const again = ids.filter(id => met.has(id));
    assert.ok(again.length && again.length < 7, `${again.length} 张见过`);
    let shot = false;
    for (const id of [again[0], again.at(-1), ids.find(id => !met.has(id))]) {
      const a = await firstOf(p, id);
      if (met.has(id) && !shot) { shot = true; await p.shot('170-again'); }
      await shut(p);
      const b = await firstOf(q, id); await shut(q);
      const body = list => list.find(s => XZAsks[id].split('|').some(k => s.endsWith(k)));
      if (!met.has(id)) { assert.deepEqual(a, b); continue; }
      assert.notEqual(body(a), body(b), '换了一句');
      assert.ok(a.some(s => s.includes(met.get(id)) && s.startsWith('上回')), a.join());
      assert.ok(!b.some(s => s.startsWith('上回')));
      if (id === again[0]) {
        await p.reload(); await p.settle();
        if (await p.text('#action') === '看这轮的默契') { await p.tap('#action'); await p.settle(); }
        assert.deepEqual(await firstOf(p, id), a, '刷新后还是这几句');
        await shut(p);
      }
    }
    await p.close(); await q.close();
  });
}

test('三百局的备份：复制只有几千字，贴到另一边全都在；以前复制的旧备份也能贴', async () => {
  for (const f of ['daily', 'pack', 'record']) require(`../js/${f}.js`);
  const { XZRecord: B } = globalThis, { play, LEANERS } = require('../tools/pairs.js'), look = LEANERS['只认摆法，杂念五成'];
  let book = B.empty();
  for (let i = 0; i < 300; i++) book = B.add(book, { ...play(`${i % 3 + 1}c-${4e9 + i}`, [look, look]), id: (Date.now() - (300 - i) * 36e5).toString(36) }, i % 2 ? '小雨' : '阿青', i % 2).book;
  const p = await openPage(390, 844, { seed: '', start: null, before: `${onDay('2027-01-20')};localStorage.setItem('xinzhao-book', ${JSON.stringify(JSON.stringify(book))})` });
  await p.tap('#albumOpen'); await p.settle();
  await bring(p, '#backupCopy'); await p.tap('#backupCopy'); await p.settle();
  const text = await p.js('window.copied'), note = await p.text('#backupNote');
  assert.ok(text.length < 10000, `${text.length} 字`);
  assert.ok(note.includes(`共 ${text.length} 个字符`) && /先刷新/.test(note), note);
  await p.shot('171-backup-long');
  await p.close();
  const q = await openPage(320, 568, { seed: '', start: null });
  await q.tap('#albumOpen'); await q.settle();
  const merge = async value => {
    await bring(q, '#backupOpen'); await q.tap('#backupOpen'); await q.settle();
    await q.js(`document.getElementById("backupText").value = ${JSON.stringify(value)}`);
    await bring(q, '#backupMerge'); await q.tap('#backupMerge'); await q.settle();
    return q.text('#backupNote');
  };
  assert.match(await merge(text), /多了 300 局/);
  assert.deepEqual(JSON.parse(await q.js('localStorage.getItem("xinzhao-book")')).games, book.games);
  const source = require('node:fs').readFileSync(path.join(__dirname, 'pack.test.js'), 'utf8');
  assert.match(await merge(/XZ1\.[\w-]+\.\w+/.exec(source)[0]), /多了 1 局/);
  assert.deepEqual(await q.js(AUDIT), []);
  await q.close();
});

for (const [w, h] of [[320, 568], [390, 844], [430, 932]]) {
  test(`${w}×${h}：和三位对手合起来看：选图前提一句、总榜能翻过去，数字与另算的一致，按主题也能看，刷新后还在`, async () => {
    const { career } = require('../tools/rivals.js'), { LEANERS } = require('../tools/pairs.js');
    const { XZRecord: B, XZRivals: V, XZSeats, XZThemes } = globalThis;
    const past = career(LEANERS['只认感觉，杂念五成'], 3);
    past.games.unshift({ key: 'solo|easy|5', kind: 'solo', level: 'easy', score: 12, won: 0 });
    const p = await openPage(w, h, { seed: '2c-7', before: `if (!localStorage.getItem('xinzhao-book')) localStorage.setItem('xinzhao-book', ${JSON.stringify(JSON.stringify(past))})` });
    const check = async () => assert.deepEqual(await p.js(AUDIT), []);
    const saved = async () => B.read(await p.js('localStorage.getItem("xinzhao-book")'));
    const wide = () => p.js('document.getElementById("albumBody").scrollWidth <= document.getElementById("albumBody").clientWidth && [...document.querySelectorAll("#albumLean .lean li, #albumLean .stars li")].every(e => e.scrollWidth <= e.clientWidth)');
    const agree = async (book, theme) => {
      const sum = V.read(book, theme?.words), of = s => XZSeats.solo[s].name;
      const rows = await p.js('[...document.querySelectorAll("#albumLean .lean:first-of-type li")].map(e => e.textContent.replace(/\\s+/g, ""))');
      assert.equal(rows.length, 3);
      for (const b of sum.bots) {
        const row = rows.find(r => r.includes(of(b.seat) + (b.seat === sum.closest ? '最合拍你' : '你')));
        assert.ok(row && row.includes(`你选的${sum.picks}张里，${b.same}张和${of(b.seat)}想到一处；闭着眼选约${Math.round(b.luck)}张`), rows.join('\n'));
        assert.equal(b.only.length ? row.includes(`${b.only.length}张只有你们俩想到`) : !row.includes('只有你们俩'), true);
      }
      assert.deepEqual(await p.js('[...document.querySelectorAll("#albumLean .stars li")].map(e => e.textContent)'), sum.stars.map(s => `${s.name}平均每轮 ${s.mean.toFixed(1)} 星，${s.rounds} 轮`));
      assert.equal(await wide(), true);
      return sum;
    };
    assert.equal(await p.text('#hint'), '最近和你最合拍的是小满，爱看情绪');
    await check(); await p.shot('180-close-hint');
    await p.tap(card(1));
    assert.match(await p.text('#hint'), /^挑出别人也会想到的图/, '选了图就换回平常的说明');
    await p.tap(card(1));
    for (let i = 0; i < 4; i++) {
      for (const n of [1, 2, 3, 4]) await p.tap(card(n));
      await p.tap('#action'); await p.settle(); await p.tap('#confirmLock'); await p.settle(); await p.tap('#sealedGo'); await p.settle();
      await finishRound(p);
      await p.tap('#action'); await p.settle();
    }
    assert.equal(await p.text('#word'), '总榜');
    assert.equal(await p.text('[data-rivals]'), '和他们的 4 局合起来看');
    await bring(p, '[data-rivals]'); await check(); await p.shot('181-rival-more');
    await p.tap('[data-rivals]'); await p.settle();
    await check();
    assert.ok(await p.js('(() => { const r = document.querySelector("#albumLean h2").getBoundingClientRect(), b = document.getElementById("albumBody").getBoundingClientRect(); return r.top >= b.top - 1 && r.bottom < b.bottom; })()'), '直接翻到那段');
    const book = await saved(), last = book.games.at(-1);
    assert.equal(last.key, 'solo|normal|2c-7');
    assert.deepEqual(last.p, ['0123', '0123', '0123', '0123']);
    const all = await agree(book);
    assert.equal(all.count, 4);
    assert.match(await p.text('#albumLean > p:last-child'), /有 1 局是以前走完的/);
    await p.shot('182-rivals');
    await bring(p, '#albumLean .stars'); await p.shot('183-stars');
    /* 翻到一个主题：只算那九个词，得星按词列 */
    const at = XZThemes.findIndex(t => V.read(book, t.words).count > 1);
    await p.tap(`[data-shelf="${at}"]`); await p.settle();
    await agree(book, XZThemes[at]);
    await p.tap('#rivalJump'); await p.settle(); await p.shot('184-rivals-theme');
    await p.reload(); await p.settle();
    await bring(p, '[data-rivals]'); await p.tap('[data-rivals]'); await p.settle();
    assert.deepEqual(await agree(await saved()), all);
    await p.tap('#bookOurs'); await p.settle();
    assert.equal(await p.js('document.getElementById("rivalJump").hidden && !document.querySelector("#albumLean .stars")'), true, '两人图鉴里没有这段');
    await p.close();
  });
}

test('和三位对手：没有单人局时不提；只有旧局或只走完一局时说明还不够', async () => {
  const { career } = require('../tools/rivals.js'), { LEANERS } = require('../tools/pairs.js');
  const old = { key: 'solo|easy|5', kind: 'solo', level: 'easy', score: 12, won: 0 }, one = career(LEANERS['乱选'], 1);
  for (const [games, want] of [[[], /^$/], [[old], /再走完一两局.*有 1 局是以前走完的/], [one.games, /再走完一两局/]]) {
    const p = await openPage(320, 568, { seed: '', start: null, before: `localStorage.setItem('xinzhao-book', ${JSON.stringify(JSON.stringify({ games, album: {} }))})` });
    await p.tap('#albumOpen'); await p.settle();
    assert.match(await p.text('#albumLean'), want);
    assert.equal(await p.js('document.getElementById("rivalJump").hidden'), true);
    assert.deepEqual(await p.js(AUDIT), []);
    await p.close();
  }
});

/* 放在最后，前面每一项都管得到。每一份都要查自己跑过的页面 */
nodeTest('全程无控制台错误，也没有站外请求', () => {
  assert.deepEqual(problems, []);
  assert.ok(requests.length);
  assert.deepEqual(requests.filter(u => !u.startsWith(origin + BASE) && !u.startsWith('data:') && u !== 'about:blank'), []);
});
