/* 用本机 Chrome 的调试协议发真实触摸，不需要安装依赖。
   运行：node --test tests/*.test.js   可用 CHROME 指定浏览器，SHOTS 指定截图目录。 */
'use strict';
const test = require('node:test');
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
const problems = [], requests = [];

function send(method, params = {}, sessionId) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    waiting.set(id, { resolve, reject });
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
    ['--headless=new', '--no-sandbox', '--disable-gpu', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank']);
  const url = await new Promise((resolve, reject) => {
    let log = '';
    chrome.stderr.on('data', d => { const m = (log += d).match(/ws:\/\/\S+/); if (m) resolve(m[0]); });
    chrome.on('error', reject);
    chrome.on('exit', () => reject(new Error(log)));
  });
  ws = new WebSocket(url);
  await new Promise(r => { ws.onopen = r; });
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

test.after(() => {
  ws?.close(); chrome?.kill(); server?.close();
  server?.closeAllConnections();
});

/* 种子 12：第一题“离开”，三名对手选了 1、6／1、6／1、6、9；第二题“秘密” */
async function openPage(width, height, seed = 12) {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const s = (m, p) => send(m, p, sessionId);
  for (const d of ['Page', 'Runtime', 'Log', 'Network']) await s(`${d}.enable`);
  await s('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: true });
  await s('Emulation.setTouchEmulationEnabled', { enabled: true });
  await s('Page.navigate', { url: `${origin}${BASE}?seed=${seed}` });
  const js = async expression => {
    const r = await s('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description);
    return r.result.value;
  };
  for (let i = 0; i < 100 && !(await js('document.querySelectorAll(".pick").length === 9')); i++) await sleep(30);
  const tapAt = async (x, y) => {
    await s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  const centre = sel => js(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`);
  return {
    s, js, tapAt, centre,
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
    close: () => send('Target.closeTarget', { targetId })
  };
}
const card = n => `.card:nth-child(${n}) .pick`;
const zoom = n => `[data-zoom="${n - 1}"]`;

/* 可见按钮：至少 44×44、在视口内、中心点没被别的东西盖住；页面没有横向滚动 */
const AUDIT = `(()=>{
  const scope = document.querySelector('dialog[open]') || document, bad = [];
  for (const b of scope.querySelectorAll('button')) {
    const r = b.getBoundingClientRect();
    if (!r.width) continue;
    const name = b.getAttribute('aria-label') || b.textContent;
    if (r.width < 44 || r.height < 44) bad.push(name + ' 太小 ' + r.width + 'x' + r.height);
    if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) bad.push(name + ' 超出视口');
    if (!b.contains(document.elementFromPoint(r.left + r.width/2, r.top + r.height/2))) bad.push(name + ' 被遮挡');
  }
  const m = document.querySelector('.minds'), box = m.getBoundingClientRect();
  if (m.offsetWidth && (m.firstChild.getBoundingClientRect().left < box.left - .5 || m.lastChild.getBoundingClientRect().right > box.right + .5)) bad.push('偏好栏超出边距');
  const d = document.documentElement;
  for (const e of document.querySelectorAll('.seat')) if (e.getBoundingClientRect().right > innerWidth) bad.push('席位出屏');
  if (d.scrollWidth > innerWidth) bad.push('横向滚动');
  if (d.scrollHeight > innerHeight) bad.push('纵向滚动');
  return bad;
})()`;

/* 文字没有被格子截掉，提示行没有撑开 */
const FITS = `[...document.querySelectorAll('.minds, .seat, .who, .status, .hits, .hint, .board li, .log li')]
  .filter(e => e.offsetWidth && (e.scrollWidth > e.clientWidth + 1 || (!e.matches('.who') && e.scrollHeight > e.clientHeight + 1))).map(e => e.className + e.textContent)`;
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
    assert.match(await p.text('#sealedDark'), /你选得最多/);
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
    assert.match(await p.text('.log .miss small'), /误判.*阿陶看物件.*小满看情绪.*老顾看构图/);
    await p.shot('10-result');
    await p.js('document.querySelector(".miss").scrollIntoView()');
    await p.shot('10-reasons');

    await p.tap('#action');
    assert.equal(await p.text('#word'), '秘密');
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
  assert.match(await p.text('#sealedDark'), /老顾选得最多/);
  await p.tap('#sealedGo'); await p.settle();
  await p.tap(card(2));
  const at = await p.centre('#action');
  await p.tapAt(...at); await p.tapAt(...at);
  await sleep(50);
  assert.match(await p.text('#hint'), /你指第 2 张，没有别人选，坠落/);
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
  assert.doesNotMatch(await p.text('#previewCaption'), /看物件|看情绪|看构图|都选了/, '没揭开的图不能透露对手');
  await p.tap('#previewClose'); await p.settle();
  await p.tap(card(1));
  await p.tap('#action'); await p.settle();
  await p.tap(zoom(1)); await p.settle();
  assert.match(await p.text('#previewCaption'), /各得 2 星.*阿陶看物件：/);
  assert.deepEqual(await p.js(AUDIT), []);
  await p.shot('13-why');
  await p.close();
  const q = await openPage(320, 568), other = await openPage(320, 568, 13);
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
  assert.equal(await p.text('#word'), '秘密');
  await p.close();
});

test('全程无控制台错误，也没有站外请求', () => {
  assert.deepEqual(problems, []);
  assert.ok(requests.length);
  assert.deepEqual(requests.filter(u => !u.startsWith(origin + BASE) && !u.startsWith('data:') && u !== 'about:blank'), []);
});
