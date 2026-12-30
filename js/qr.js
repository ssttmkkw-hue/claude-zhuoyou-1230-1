/* 二维码：只做字节模式、M 级纠错、版本 1–6（最多 106 个字节），够放一个网址。放不下时返回 null。
   返回由 0、1 组成的方阵，1 是深色。纯函数，不碰页面。 */
(function (root) {
  'use strict';
  /* 每个版本：每块的纠错字节数，各块的数据字节数 */
  const SPEC = [[10, [16]], [16, [28]], [26, [44]], [18, [32, 32]], [24, [43, 43]], [16, [27, 27, 27, 27]]];

  /* 有限域 GF(256)，生成式 0x11d */
  const EXP = [], LOG = [];
  for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x > 255) x ^= 0x11d; }
  const mul = (a, b) => a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0;
  function parity(data, n) {
    let gen = [1];
    for (let i = 0; i < n; i++) {
      const next = [...gen, 0];
      gen.forEach((g, k) => { next[k + 1] ^= mul(g, EXP[i]); });
      gen = next;
    }
    const rest = [...data, ...Array(n).fill(0)];
    data.forEach((_, i) => { const lead = rest[i]; if (lead) gen.forEach((g, k) => { rest[i + k] ^= mul(g, lead); }); });
    return rest.slice(data.length);
  }

  function codewords(bytes, [ecc, blocks]) {
    const room = blocks.reduce((a, b) => a + b, 0), bits = [];
    const put = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push(v >> i & 1); };
    put(4, 4); put(bytes.length, 8);
    for (const b of bytes) put(b, 8);
    put(0, Math.min(4, room * 8 - bits.length));
    while (bits.length % 8) bits.push(0);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    for (let i = 0; data.length < room; i++) data.push(i % 2 ? 0x11 : 0xec);
    let at = 0;
    const parts = blocks.map(n => data.slice(at, at += n)), checks = parts.map(p => parity(p, ecc));
    const weave = list => Array.from({ length: Math.max(...list.map(p => p.length)) }, (_, i) => list.map(p => p[i])).flat();
    return [...weave(parts), ...weave(checks)];
  }

  const MASKS = [(r, c) => (r + c) % 2, r => r % 2, (r, c) => c % 3, (r, c) => (r + c) % 3, (r, c) => ((r >> 1) + Math.floor(c / 3)) % 2,
    (r, c) => r * c % 2 + r * c % 3, (r, c) => (r * c % 2 + r * c % 3) % 2, (r, c) => ((r + c) % 2 + r * c % 3) % 2];

  /* 越难扫的图案扣分越多，八种掩码里取最低的 */
  function penalty(m) {
    const n = m.length, lines = [...m, ...m.map((_, i) => m.map(row => row[i]))];
    let sum = 0;
    for (const line of lines) {
      const s = line.join('');
      for (const run of s.match(/0{5,}|1{5,}/g) || []) sum += run.length - 2;
      for (const p of ['10111010000', '00001011101']) for (let i = s.indexOf(p); i >= 0; i = s.indexOf(p, i + 1)) sum += 40;
    }
    for (let r = 1; r < n; r++) for (let c = 1; c < n; c++) if (m[r][c] === m[r - 1][c] && m[r][c] === m[r][c - 1] && m[r][c] === m[r - 1][c - 1]) sum += 3;
    const dark = m.flat().reduce((a, b) => a + b, 0) / (n * n);
    return sum + Math.floor(Math.abs(dark - .5) * 20) * 10;
  }

  function encode(text) {
    const bytes = [...new TextEncoder().encode(text)];
    const v = SPEC.findIndex(([, blocks]) => bytes.length + 2 <= blocks.reduce((a, b) => a + b, 0)) + 1;
    if (!v) return null;
    const n = 17 + 4 * v, base = Array.from({ length: n }, () => Array(n).fill(null));
    const set = (r, c, on) => { if (r >= 0 && c >= 0 && r < n && c < n) base[r][c] = Number(on); };
    for (const [R, C] of [[3, 3], [3, n - 4], [n - 4, 3]]) for (let r = -4; r <= 4; r++) for (let c = -4; c <= 4; c++) {
      const d = Math.max(Math.abs(r), Math.abs(c));
      set(R + r, C + c, d !== 2 && d !== 4);
    }
    if (v > 1) for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++) set(n - 7 + r, n - 7 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
    for (let i = 8; i < n - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    /* 格式信息的十五格，两处各写一份，先占位 */
    const spots = Array.from({ length: 15 }, (_, i) => [
      i < 6 ? [i, 8] : i < 8 ? [i + 1, 8] : i === 8 ? [8, 7] : [8, 14 - i],
      i < 8 ? [8, n - 1 - i] : [n - 15 + i, 8]
    ]);
    for (const pair of spots) for (const [r, c] of pair) set(r, c, 0);
    set(n - 8, 8, 1);

    const bits = codewords(bytes, SPEC[v - 1]).flatMap(b => [7, 6, 5, 4, 3, 2, 1, 0].map(i => b >> i & 1));
    const path = [];
    for (let right = n - 1, up = true; right > 0; right -= 2, up = !up) {
      if (right === 6) right--;
      for (let i = 0; i < n; i++) for (const c of [right, right - 1]) { const r = up ? n - 1 - i : i; if (base[r][c] === null) path.push([r, c]); }
    }
    const drawn = MASKS.map((mask, k) => {
      const m = base.map(row => row.slice());
      path.forEach(([r, c], i) => { m[r][c] = (bits[i] || 0) ^ Number(mask(r, c) === 0); });
      let rem = k;                                   // M 级的代号是 00，后面接掩码号
      for (let i = 0; i < 10; i++) rem = rem << 1 ^ (rem >> 9) * 0x537;
      const format = (k << 10 | rem) ^ 0x5412;
      spots.forEach((pair, i) => { for (const [r, c] of pair) m[r][c] = format >> i & 1; });
      return m;
    });
    return drawn.map(m => [penalty(m), m]).sort((a, b) => a[0] - b[0])[0][1];
  }

  root.XZQR = { encode };
})(globalThis);
