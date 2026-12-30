/* 本机的战绩与图鉴：走完一局记一笔，和别人想到一处的图收进图鉴。纯函数，存取由页面负责。
   同一种玩法、难度、种子的题只记第一次，重玩或重开链接不会重复计。
   两人默契另按对方的名字分开收，名字只存在本机和备份里，不写进链接。 */
(function (root) {
  'use strict';
  const MOST = 500;
  const empty = () => ({ games: [], album: {} });
  const kindOf = game => game.far ? 'far' : root.XZDaily.is(game) ? 'day' : game.mode;
  const keyOf = game => [game.mode, game.level, game.seed, ...(game.rush ? ['rush'] : [])].join('|');

  /* 这一局里想到一处的图：单人是自己得过星的，两人是两位真人都选了的 */
  function matched(game) {
    return game.rounds.flatMap(t => {
      const cards = game.mode === 'pair' ? root.XZPair.pages(t).filter(x => x.points).map(x => x.card)
        : game.mode === 'duo' ? t.round.cards.filter(c => root.XZGame.humans(game).every(h => t.round.picks[h].includes(c)))
        : t.round.ledger.filter(e => e.gains[0]).map(e => e.card);
      return cards.map(card => ({ card, word: t.topic.word }));
    });
  }

  function entryOf(game) {
    const kind = kindOf(game), key = keyOf(game);
    if (game.mode === 'pair') return { key, kind, score: root.XZPair.total(game), at: game.id, met: metOf(game) };
    const sums = root.XZGame.totals(game), of = h => sums.find(r => r.seat === h);
    if (kind === 'duo') {
      const [a, b] = root.XZGame.humans(game).map(h => of(h).total);
      return { key, kind, score: Math.max(a, b), won: a === b ? 0 : a > b ? 1 : 2 };
    }
    if (kind === 'day') return { key, kind, won: of(0).rank === 1 ? 1 : 0, ...root.XZDaily.report(game) };
    return { key, kind, level: game.level, score: of(0).total, won: of(0).rank === 1 ? 1 : 0, ...(game.rush && { rush: true }) };
  }

  /* ---- 两人图鉴 ----
     每局两人默契另记下：at 是开局时刻（即局号），met 是各轮的词、一起想到的图和聊来的图，who 是对方的名字，没写就没有。 */
  const metOf = game => game.rounds.map(t => ({ w: t.topic.word, c: root.XZPair.pages(t).filter(x => x.points).map(x => x.card), ...(t.keep && { k: t.keep }) }));
  const NAME = 8;
  const nameOf = text => [...String(text ?? '').replace(/[\p{C}\s]+/gu, ' ').trim()].slice(0, NAME).join('').trim();
  const paired = g => g.kind === 'pair' || g.kind === 'far';
  /* 这局对应哪条记录。同一题再玩一遍不算；重看同一封回信，选图全都一样，算同一局。 */
  const find = (book, game) => {
    const g = game.mode === 'pair' && book.games.find(x => x.key === keyOf(game));
    return g && JSON.stringify(g.met) === JSON.stringify(metOf(game)) ? g : null;
  };
  const named = (g, who) => { const { who: old, ...rest } = g; return who ? { ...rest, who } : rest; };
  /* 把一局记到某人名下；把一个人名下的全部改名，改成已有的名字就并到一起 */
  const assign = (book, key, who) => ({ ...book, games: book.games.map(g => g.key === key && paired(g) ? named(g, nameOf(who)) : g) });
  const rename = (book, from, to) => ({ ...book, games: book.games.map(g => paired(g) && (g.who || '') === from ? named(g, nameOf(to)) : g) });
  /* 坐在一起刚玩过，接着再开一局，多半还是同一个人。隔了三小时以上就不猜。 */
  const NEAR = 3 * 36e5;
  function carry(book, game) {
    const last = book.games.filter(g => g.kind === 'pair').at(-1), gap = parseInt(game.id, 36) - parseInt(last?.at, 36);
    return !game.far && last?.who && gap >= 0 && gap < NEAR ? last.who : '';
  }
  /* 每个人一份，最近玩过的在前。cards 按第一次想到一处的先后，后面跟着各次的词和日期。
     blank 是升级前走完的局，只有分数，没记下是哪几张。 */
  function mates(book) {
    const all = new Map();
    for (const g of book.games.filter(paired)) {
      const who = g.who || '';
      const m = all.get(who) || { who, games: [], cards: new Map(), blank: 0, themes: root.XZThemes.map(t => ({ name: t.name, rounds: 0, hits: 0 })) };
      all.delete(who); all.set(who, m);
      m.games.push(g);
      if (!g.met) { m.blank++; continue; }
      for (const { w, c } of g.met) {
        const t = m.themes[root.XZThemes.findIndex(x => x.words.includes(w))];
        t.rounds++; t.hits += c.length;
        for (const card of c) m.cards.set(card, [...(m.cards.get(card) || []), { word: w, at: g.at }]);
      }
    }
    return [...all.values()].reverse().map(m => ({ ...m, cards: [...m.cards].map(([card, times]) => ({ card, times })) }));
  }
  /* 最合拍的一类词：至少两类各玩过三轮，而且分得出高下才说 */
  function closest({ themes }) {
    const list = themes.filter(t => t.rounds >= 3).map(t => ({ name: t.name, mean: t.hits / t.rounds })).sort((a, b) => b.mean - a.mean);
    return list.length > 1 && list[0].mean > list[1].mean ? list[0] : null;
  }

  /* 返回新的记录、这局新收的图；counted 为假表示这题以前记过，什么都没改 */
  function add(book, game, who = '') {
    const entry = named(entryOf(game), nameOf(who));
    if (book.games.some(g => g.key === entry.key)) return { book, fresh: [], counted: false };
    const album = { ...book.album }, fresh = [];
    for (const { card, word } of matched(game)) {
      if (!album[card]) { album[card] = []; fresh.push(card); }
      if (!album[card].includes(word)) album[card] = [...album[card], word];
    }
    return { book: { games: [...book.games, entry].slice(-MOST), album }, fresh, counted: true };
  }

  /* 存的内容坏了或混进不认识的东西，只留下认得的部分 */
  function read(text) {
    let d = null;
    try { d = JSON.parse(text); } catch { /* 当作空的 */ }
    const book = empty();
    if (Array.isArray(d?.games)) book.games = d.games.filter(g => g && typeof g.key === 'string' && Number.isFinite(g.score)
      && ['solo', 'duo', 'pair', 'far', 'day'].includes(g.kind) && (g.kind !== 'day' || root.XZDaily.valid(g)) && (g.kind !== 'solo' || Object.hasOwn(root.XZAI.LEVELS, g.level)));
    const words = new Set(root.XZWords.map(w => w.word)), art = c => Object.hasOwn(root.XZFeatures, c);
    const sound = m => Array.isArray(m) && m.length === 4 && m.every(r => r && words.has(r.w) && Array.isArray(r.c) && r.c.length <= 4 && r.c.every(art) && (r.k === undefined || art(r.k)));
    book.games = book.games.map(g => {
      if (!paired(g)) return g;
      const { at, met, who, ...rest } = g;
      return named({ ...rest, ...(/^[0-9a-z]{1,9}$/.test(at) && sound(met) && { at, met }) }, nameOf(who));
    });
    for (const card of Object.keys(root.XZFeatures)) {
      const got = d?.album?.[card];
      const known = Array.isArray(got) ? got.filter(w => words.has(w)) : [];
      if (known.length) book.album[card] = known;
    }
    return book;
  }

  /* 某个主题的局；种子记在 key 里 */
  const ofTheme = (games, theme) => games.filter(g => root.XZDeal.themeOf(g.key.split('|')[2]) === theme);
  /* 这些词各对上过哪些图 */
  const byWord = ({ album }, words) => words.map(word => ({ word, cards: Object.keys(album).filter(c => album[c].includes(word)) }));

  /* 每种玩过的玩法一行；给出主题时只算那个主题的局 */
  function summary({ games }, theme = -1) {
    if (theme >= 0) games = ofTheme(games, theme);
    const of = test => games.filter(test), best = list => Math.max(...list.map(g => g.score));
    const wins = (list, n) => list.filter(g => g.won === n).length;
    const rows = [false, true].flatMap(rush => Object.entries(root.XZAI.LEVELS).map(([id, l]) =>
      [`一个人玩，${l.name}${rush ? '，可抢先' : ''}`, of(g => g.kind === 'solo' && g.level === id && !!g.rush === rush),
        list => `得第一 ${wins(list, 1)} 次，最高 ${best(list)} 星`]));
    const mean = list => `最高 ${best(list)} 分，平均 ${Math.round(list.reduce((n, g) => n + g.score, 0) / list.length)} 分`;
    rows.unshift(['每日一题', of(g => g.kind === 'day'), list => `得第一 ${wins(list, 1)} 次，最高 ${best(list)} 星`]);
    rows.push(['两人对战', of(g => g.kind === 'duo'), list => `甲胜 ${wins(list, 1)}，乙胜 ${wins(list, 2)}，平 ${wins(list, 0)}`],
      ['两人默契', of(g => g.kind === 'pair'), mean], ['异地默契', of(g => g.kind === 'far'), mean]);
    return rows.filter(([, list]) => list.length).map(([name, list, tell]) => ({ name, count: list.length, text: tell(list) }));
  }

  /* ---- 备份：一段文字，带校验。换手机或换浏览器时贴过去，和那边的记录合并。 ---- */
  const HEAD = 'XZ1', SUM = 7;
  const sumOf = body => Math.floor(root.XZAI.chance('backup', body) * 36 ** 6).toString(36).padStart(SUM, '0');
  function backup(book) {
    const bytes = new TextEncoder().encode(JSON.stringify(book));
    let raw = '';
    for (const b of bytes) raw += String.fromCharCode(b);
    const body = btoa(raw).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return `${HEAD}.${body}.${sumOf(body)}`;
  }

  /* 从一段文字里找出备份，前后多了别的话、中间被折行都不要紧；少了字或改了字返回 null */
  function restore(text) {
    const m = new RegExp(`${HEAD}\\.([\\w-]+)\\.([0-9a-z]{${SUM}})`).exec(String(text).replace(/\s+/g, ''));
    if (!m || sumOf(m[1]) !== m[2]) return null;
    try {
      const raw = atob(m[1].replace(/-/g, '+').replace(/_/g, '/'));
      return read(new TextDecoder().decode(Uint8Array.from(raw, c => c.charCodeAt(0))));
    } catch { return null; }
  }

  /* 合并两份记录：同一题以本机的为准，图鉴把两边收的合到一起。合并几次结果都一样。 */
  function merge(mine, theirs) {
    const have = new Set(mine.games.map(g => g.key));
    const extra = theirs.games.filter(g => !have.has(g.key) && have.add(g.key));
    const album = { ...mine.album };
    for (const [card, words] of Object.entries(theirs.album)) album[card] = [...new Set([...(album[card] || []), ...words])];
    const games = [...extra, ...mine.games].slice(-MOST);
    return { book: { games, album }, games: games.length - Math.min(mine.games.length, MOST), cards: Object.keys(album).length - Object.keys(mine.album).length };
  }

  root.XZRecord = { empty, add, read, summary, byWord, keyOf, find, nameOf, NAME, assign, rename, carry, mates, closest, backup, restore, merge };
})(globalThis);
