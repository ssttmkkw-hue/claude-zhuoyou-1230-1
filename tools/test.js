/* 跑全部测试：规则测试一份，界面测试分几份并行，各开一个浏览器。
   用法：node tools/test.js [份数，默认 4]。有失败时打印详情并以非零退出。 */
'use strict';
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const DIR = path.join(__dirname, '..', 'tests');
const parts = Number(process.argv[2] || 4);
if (!Number.isInteger(parts) || parts < 1) { console.error('份数要是正整数'); process.exit(2); }
const rules = fs.readdirSync(DIR).filter(f => f.endsWith('.test.js') && f !== 'ui.test.js').map(f => path.join(DIR, f));

function run(name, files, env) {
  const began = Date.now();
  return new Promise(resolve => {
    const child = spawn(process.execPath, ['--test', '--test-reporter=tap', ...files], { env: { ...process.env, ...env } });
    let log = '';
    child.stdout.on('data', d => { log += d; });
    child.stderr.on('data', d => { log += d; });
    child.on('error', e => resolve({ name, ok: false, pass: 0, fail: 1, log: String(e) }));
    child.on('close', code => {
      const of = key => Number(log.match(new RegExp(`^# ${key} (\\d+)`, 'm'))?.[1] || 0);
      const r = { name, ok: code === 0 && of('pass') > 0, pass: of('pass'), fail: of('fail') + of('cancelled'), log };
      console.log(`${r.ok ? '通过' : '失败'}　${name}：${r.pass} 项通过，${r.fail} 项失败，${Math.round((Date.now() - began) / 1000)} 秒`);
      resolve(r);
    });
  });
}

(async () => {
  const jobs = [run('规则', rules, {})];
  for (let i = 1; i <= parts; i++) jobs.push(run(`界面 ${i}/${parts}`, [path.join(DIR, 'ui.test.js')], { UI_PART: `${i}/${parts}` }));
  const all = await Promise.all(jobs), bad = all.filter(r => !r.ok);
  for (const r of bad) console.log(`\n==== ${r.name} ====\n${r.log}`);
  console.log(`\n合计 ${all.reduce((n, r) => n + r.pass, 0)} 项通过，${all.reduce((n, r) => n + r.fail, 0)} 项失败`);
  process.exit(bad.length ? 1 : 0);
})();
