/* 把战绩压成一串二进制，给备份用。种子算得出来的（每轮的词、九张图、一起想到哪几张）都不写，只写选了哪几个位置。
   每一局写完都当场解回来核对，有一点不同就改写原文，所以不会丢东西。
   PREFIX、词和图的次序就是编号，只能往后添，不能调换，否则旧备份会读错。 */
(function (root) {
  'use strict';
  const DIGITS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const PREFIX = ['2', '3', '1b', '2b', '3b', '1c', '2c', '3c', ...['', 'b', 'c', 'd', 'e'].flatMap(v => [1, 2, 3, 4].map(n => `t${n}${v}`)), '2d', '3d', 't2f', 't3f', 't4f', '1e', '2e', '3e', 't1g', 't2g', 't3g', 't4g'];
  /* 种子的写法共 6 位：不足 60 的是前缀号，其余四种另算 */
  const DAY = 61, PLAIN = 62, OTHER = 63;
  const LEVELS = ['easy', 'normal', 'hard'];
  const RAW = 0, SOLO = 1, DUO = 2, DAILY = 3, PAIR = 4, FAR = 5, PICKED = 6, MORE = 7;   // PICKED：记了选图的单人局和每日一题。MORE 后面再跟一位：0 是记了选图的两人对战，1 留着给以后
  const NONE = 0, SPOTS = 1, CARDS = 2;

  function writer() {
    let out = '', held = 0, size = 0;
    const bit = b => { held = held * 2 + b; if (++size === 6) { out += DIGITS[held]; held = size = 0; } };
    const w = {
      /* 定长：n 必须放得下，放不下就报错，由上一层改写原文 */
      put(n, width) {
        if (!Number.isInteger(n) || n < 0 || n >= 2 ** width) throw new Error('放不下');
        for (let i = width - 1; i >= 0; i--) bit(Math.floor(n / 2 ** i) % 2);
      },
      /* 不定长：每 step 位一节，前面一位说后面还有没有 */
      num(n, step = 4) {
        if (!Number.isSafeInteger(n) || n < 0) throw new Error('不是自然数');
        const base = 2 ** step, parts = [];
        do { parts.push(n % base); n = Math.floor(n / base); } while (n);
        parts.forEach((p, i) => { bit(i < parts.length - 1 ? 1 : 0); w.put(p, step); });
      },
      int: (n, step) => w.num(n < 0 ? -n * 2 - 1 : n * 2, step),
      text(s) { const bytes = new TextEncoder().encode(s); w.num(bytes.length); bytes.forEach(b => w.put(b, 8)); },
      end() { while (size) bit(0); return out; }
    };
    return w;
  }
  function reader(body) {
    let at = 0;
    const bit = () => {
      const d = DIGITS.indexOf(body[Math.floor(at / 6)] || ' ');
      if (d < 0) throw new Error('读过头了');
      return d >> (5 - at++ % 6) & 1;
    };
    const r = {
      put(width) { let n = 0; for (let i = 0; i < width; i++) n = n * 2 + bit(); return n; },
      num(step = 4) { let n = 0, unit = 1, more; do { more = bit(); n += r.put(step) * unit; unit *= 2 ** step; } while (more); return n; },
      int(step) { const n = r.num(step); return n % 2 ? -(n + 1) / 2 : n / 2; },
      text() { const bytes = new Uint8Array(r.num()); for (let i = 0; i < bytes.length; i++) bytes[i] = r.put(8); return new TextDecoder().decode(bytes); }
    };
    return r;
  }

  const FOURS = [];
  for (let a = 0; a < 9; a++) for (let b = a + 1; b < 9; b++) for (let c = b + 1; c < 9; c++) for (let d = c + 1; d < 9; d++) FOURS.push(`${a}${b}${c}${d}`);
  const cardNo = c => Object.keys(root.XZFeatures).indexOf(c), cardAt = n => Object.keys(root.XZFeatures)[n];
  const wordNo = w => root.XZWords.findIndex(x => x.word === w), wordAt = n => root.XZWords[n].word;
  const must = (ok, what) => { if (!ok) throw new Error(what); };

  function putSeed(w, seed) {
    const [, head, digits] = /^(?:(\w+)-)?(0|[1-9]\d*)$/.exec(seed) || [], no = root.XZDaily.no(seed);
    const kind = no !== null ? DAY : digits === undefined || digits >= 2 ** 32 ? OTHER : head === undefined ? PLAIN : PREFIX.includes(head) ? PREFIX.indexOf(head) : OTHER;
    w.put(kind, 6);
    if (kind === DAY) w.num(no); else if (kind === OTHER) w.text(seed); else w.put(Number(digits), 32);
  }
  function takeSeed(r) {
    const kind = r.put(6);
    if (kind === OTHER) return r.text();
    if (kind === DAY) return root.XZDaily.shift('d20261230', r.num() - 1);
    must(kind === PLAIN || PREFIX[kind], '不认得的种子');
    return `${kind === PLAIN ? '' : `${PREFIX[kind]}-`}${r.put(32)}`;
  }

  /* 选了哪几个位置，九位里每位一张 */
  const mask = s => [...s].reduce((n, at) => n + 2 ** Number(at), 0);
  const takeMask = r => { const n = r.put(9); return [...'012345678'].filter(at => n >> at & 1).join(''); };

  /* ctx：names 是名字表；last 是上一局默契的开局时刻，后一局只写差多少；topics 免得同一题算几遍 */
  function putGame(w, g, ctx) {
    const [mode, level, seed, rush] = g.key.split('|');
    if (g.kind === 'duo' && g.p) {   // 总分和胜负由各轮净分推出，不必写
      w.put(MORE, 3); w.put(0, 1);
      putSeed(w, seed);
      w.put(LEVELS.indexOf(level), 2); w.put(rush ? 1 : 0, 1);
      w.num(g.who ? ctx.names.indexOf(g.who) + 1 : 0, 3); w.put(g.me === undefined ? 0 : g.me + 1, 2);
      const at = parseInt(g.at, 36);
      w.int(at - ctx.last, 6);
      ctx.last = at;
      g.p.flat().forEach(s => w.put(mask(s), 9));
      return g.each.flat().forEach(n => w.int(n, 3));
    }
    const type = { solo: SOLO, duo: DUO, day: DAILY, pair: PAIR, far: FAR }[g.kind];
    if (g.p) { w.put(PICKED, 3); w.put(g.kind === 'day' ? 1 : 0, 1); } else w.put(type, 3);
    putSeed(w, seed);
    if (g.p) g.p.forEach(s => w.put(mask(s), 9));
    if (g.p && type === SOLO) {   // 总分就是四轮之和，不必写
      w.put(LEVELS.indexOf(level), 2); w.put(rush ? 1 : 0, 1); w.put(g.won, 1);
      return g.each.forEach(n => w.int(n, 3));
    }
    if (type === SOLO || type === DUO) {
      w.put(LEVELS.indexOf(level), 2); w.put(rush ? 1 : 0, 1); w.num(g.score, 5); w.put(g.won, 2);
    } else if (type === DAILY) {
      g.each.forEach(n => w.int(n, 3)); w.put(g.rank - 1, 2); w.put(g.won, 1); w.put(g.late ? 1 : 0, 1);
      g.marks.forEach(m => { w.put(m.length, 3); [...m].forEach(n => w.put(Number(n), 2)); });
    } else {
      w.num(g.score, 5);
      w.num(g.who ? ctx.names.indexOf(g.who) + 1 : 0, 3);
      w.put(g.me === undefined ? 0 : g.me + 1, 2);
      const how = !g.met ? NONE : g.met[0].p ? SPOTS : CARDS;
      w.put(how, 2);
      if (how === NONE) return;
      const at = parseInt(g.at, 36);
      w.int(at - ctx.last, 6);
      ctx.last = at;
      const topics = how === SPOTS && ctx.topics(seed);
      g.met.forEach((m, i) => {
        const spot = c => { const n = topics[i].cards.indexOf(c); must(n >= 0, '图对不上'); return n; };
        if (how === SPOTS) m.p.forEach(p => { const at = [...p].sort().join(''); w.put(FOURS.indexOf(at) * 4 + at.indexOf(p[0]), 9); });
        else { w.num(wordNo(m.w), 6); w.put(m.c.length, 3); m.c.forEach(c => w.num(cardNo(c), 7)); }
        w.put(m.k ? 1 : 0, 1);
        if (m.k) how === SPOTS ? w.put(spot(m.k), 4) : w.num(cardNo(m.k), 7);
      });
    }
  }
  function takeGame(r, ctx) {
    let type = r.put(3);
    if (type === RAW) return JSON.parse(r.text());
    if (type === MORE) {
      must(r.put(1) === 0, '不认得的玩法');
      const seed = takeSeed(r), level = LEVELS[r.put(2)], rush = !!r.put(1), who = ctx.names[r.num(3) - 1], me = r.put(2) - 1;
      ctx.last += r.int(6);
      const p = [0, 1, 2, 3].map(() => [takeMask(r), takeMask(r)]), each = [0, 1].map(() => [0, 1, 2, 3].map(() => r.int(3)));
      const [a, b] = each.map(list => list.reduce((x, y) => x + y));
      return { key: ['duo', level, seed, ...(rush ? ['rush'] : [])].join('|'), kind: 'duo', score: Math.max(a, b), won: a === b ? 0 : a > b ? 1 : 2, at: ctx.last.toString(36), each, p, ...(who && { who }), ...(me >= 0 && { me }) };
    }
    const picked = type === PICKED;
    if (picked) type = r.put(1) ? DAILY : SOLO;
    const seed = takeSeed(r);
    const p = picked && [0, 1, 2, 3].map(() => takeMask(r));
    if (picked && type === SOLO) {
      const level = LEVELS[r.put(2)], rush = !!r.put(1), won = r.put(1), each = [0, 1, 2, 3].map(() => r.int(3));
      return { key: ['solo', level, seed, ...(rush ? ['rush'] : [])].join('|'), kind: 'solo', level, score: each.reduce((a, b) => a + b), won, ...(rush && { rush }), each, p };
    }
    if (type === SOLO || type === DUO) {
      const level = LEVELS[r.put(2)], rush = !!r.put(1), score = r.num(5), won = r.put(2), kind = type === SOLO ? 'solo' : 'duo';
      const key = [kind, level, seed, ...(rush ? ['rush'] : [])].join('|');
      return type === DUO ? { key, kind, score, won } : { key, kind, level, score, won, ...(rush && { rush }) };
    }
    if (type === DAILY) {
      const each = [0, 1, 2, 3].map(() => r.int(3)), rank = r.put(2) + 1, won = r.put(1), late = !!r.put(1);
      const marks = each.map(() => Array.from({ length: r.put(3) }, () => r.put(2)).join(''));
      return { key: `solo|normal|${seed}`, kind: 'day', won, day: seed, score: each.reduce((a, b) => a + b), rank, each, marks, ...(late && { late }), ...(p && { p }) };
    }
    const score = r.num(5), who = ctx.names[r.num(3) - 1], me = r.put(2) - 1, how = r.put(2);
    const g = { key: `pair|normal|${seed}`, kind: type === FAR ? 'far' : 'pair', score };
    if (how !== NONE) {
      ctx.last += r.int(6);
      g.at = ctx.last.toString(36);
      const topics = how === SPOTS && ctx.topics(seed);
      g.met = [0, 1, 2, 3].map(i => {
        if (how === CARDS) {
          const m = { w: wordAt(r.num(6)), c: Array.from({ length: r.put(3) }, () => cardAt(r.num(7))) };
          return r.put(1) ? { ...m, k: cardAt(r.num(7)) } : m;
        }
        const p = [0, 1].map(() => { const n = r.put(9), at = FOURS[Math.floor(n / 4)], bet = at[n % 4]; return bet + at.replace(bet, ''); });
        const topic = topics[i], keep = r.put(1) && topic.cards[r.put(4)];
        const sealed = p.map(s => ({ picks: [...s].map(n => topic.cards[n]), bet: topic.cards[s[0]] }));
        return { w: topic.word, c: root.XZPair.pages({ topic, sealed }).filter(x => x.points).map(x => x.card), ...(keep && { k: keep }), p };
      });
    }
    return { ...g, ...(who && { who }), ...(me >= 0 && { me }) };
  }

  const context = names => {
    const known = new Map();
    return { names, last: 0, topics: seed => { if (!known.has(seed)) known.set(seed, root.XZPair.topicsOf(seed)); return known.get(seed); } };
  };
  /* 字段先后不算不同，met 里的先后算 */
  const plain = g => JSON.stringify(Object.keys(g).sort().map(k => [k, g[k]]));

  function pack({ games, album }) {
    const w = writer(), names = [...new Set(games.map(g => g.who).filter(Boolean))], ctx = context(names);
    w.num(names.length); names.forEach(w.text);
    w.num(games.length);
    for (const g of games) {
      const { last } = ctx, trial = writer();
      let same = false;
      try {
        putGame(trial, g, ctx);
        same = plain(takeGame(reader(trial.end()), { ...ctx, last })) === plain(g);
      } catch { /* 改写原文 */ }
      ctx.last = same ? ctx.last : last;
      if (same) putGame(w, g, { ...ctx, last });
      else { w.put(RAW, 3); w.text(JSON.stringify(g)); }
    }
    const cards = Object.keys(root.XZFeatures);
    w.num(cards.length, 7);
    for (const c of cards) { const words = album[c] || []; w.num(words.length, 2); words.forEach(x => w.num(wordNo(x), 6)); }
    return w.end();
  }
  function unpack(body) {
    const r = reader(body), names = Array.from({ length: r.num() }, r.text), ctx = context(names);
    const games = Array.from({ length: r.num() }, () => takeGame(r, ctx)), album = {};
    for (let i = 0, n = r.num(7); i < n; i++) {
      const words = Array.from({ length: r.num(2) }, () => wordAt(r.num(6)));
      if (words.length) album[cardAt(i)] = words;
    }
    return { games, album };
  }

  root.XZPack = { pack, unpack };
})(globalThis);
