/* 本机的战绩与图鉴：走完一局记一笔，和别人想到一处的图收进图鉴。纯函数，存取由页面负责。
   同一种玩法、难度、种子的题只记第一次，重玩或重开链接不会重复计。 */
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
    if (game.mode === 'pair') return { key, kind, score: root.XZPair.total(game) };
    const sums = root.XZGame.totals(game), of = h => sums.find(r => r.seat === h);
    if (kind === 'duo') {
      const [a, b] = root.XZGame.humans(game).map(h => of(h).total);
      return { key, kind, score: Math.max(a, b), won: a === b ? 0 : a > b ? 1 : 2 };
    }
    if (kind === 'day') return { key, kind, won: of(0).rank === 1 ? 1 : 0, ...root.XZDaily.report(game) };
    return { key, kind, level: game.level, score: of(0).total, won: of(0).rank === 1 ? 1 : 0, ...(game.rush && { rush: true }) };
  }

  /* 返回新的记录、这局新收的图；counted 为假表示这题以前记过，什么都没改 */
  function add(book, game) {
    const entry = entryOf(game);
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
    const words = new Set(root.XZWords.map(w => w.word));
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

  root.XZRecord = { empty, add, read, summary, byWord, keyOf, backup, restore, merge };
})(globalThis);
