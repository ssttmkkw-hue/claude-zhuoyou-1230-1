/* 本机的战绩与图鉴：走完一局记一笔，和别人想到一处的图收进图鉴。纯函数，存取由页面负责。
   同一种玩法、难度、种子的题只记第一次，重玩或重开链接不会重复计。
   两人默契另按对方的名字分开收，名字只存在本机和备份里，不写进链接。 */
(function (root) {
  'use strict';
  const MOST = 500, SEATS = [0, 1];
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
    if (game.mode === 'pair') return { key, kind, score: root.XZPair.total(game), at: game.id, met: metOf(game), ...(game.far && { me: game.far.me }) };
    const sums = root.XZGame.totals(game), of = h => sums.find(r => r.seat === h);
    if (kind === 'duo') {
      const [a, b] = root.XZGame.humans(game).map(h => of(h).total);
      return { key, kind, score: Math.max(a, b), won: a === b ? 0 : a > b ? 1 : 2, at: game.id, each: root.XZGame.humans(game).map(h => of(h).each), p: game.rounds.map(t => root.XZGame.humans(game).map(h => placed(t, h))) };
    }
    const p = game.rounds.map(t => placed(t, 0));
    if (kind === 'day') return { key, kind, won: of(0).rank === 1 ? 1 : 0, ...root.XZDaily.report(game), p };
    return { key, kind, level: game.level, score: of(0).total, won: of(0).rank === 1 ? 1 : 0, ...(game.rush && { rush: true }), each: of(0).each, p };
  }
  /* 某一席这轮选了哪几张，写成在九张里的位置，从小到大 */
  const placed = ({ topic, round }, seat) => round.picks[seat].map(c => topic.cards.indexOf(c)).sort((a, b) => a - b).join('');
  /* 单人局的 p 是自己各轮选了哪几张（在九张里的位置，从小到大），each 是各轮净分，给 js/rivals.js 合起来看用。
     不成样子就去掉，分数照留。 */
  const four = (list, ok) => Array.isArray(list) && list.length === 4 && list.every(ok);
  const rising = s => typeof s === 'string' && /^[0-8]{1,6}$/.test(s) && [...s].every((c, i) => !i || c > s[i - 1]);
  function soloed(g) {
    if (g.kind === 'duo' || (g.p === undefined && (g.kind === 'day' || g.each === undefined))) return g;
    if (four(g.p, rising) && four(g.each, Number.isInteger) && g.each.reduce((a, b) => a + b) === g.score) return g;
    const { p, each, ...rest } = g;
    return g.kind === 'day' ? { ...rest, each } : rest;
  }

  /* 两人对战：at 是开局时刻，p 是各轮甲乙各选了哪几张，each 是甲乙各轮净分，给 js/duels.js 合起来看用；who、me 同两人默契。
     三样要齐，还要和总分、胜负对得上，不然只留分数。 */
  const total = list => list.reduce((a, b) => a + b);
  function duelled({ at, p, each, ...g }) {
    const two = (x, ok) => Array.isArray(x) && x.length === 2 && x.every(ok);
    if (!stamped(at) || !four(p, x => two(x, rising)) || !two(each, x => four(x, Number.isInteger))) return g;
    const [a, b] = each.map(total);
    return Math.max(a, b) === g.score && g.won === (a === b ? 0 : a > b ? 1 : 2) ? { ...g, at, p, each } : g;
  }
  const stamped = at => typeof at === 'string' && /^[0-9a-z]{1,9}$/.test(at);

  /* ---- 两人图鉴 ----
     每局两人默契另记下：at 是开局时刻（即局号），met 是各轮的词、一起想到的图和聊来的图，who 是对方的名字，没写就没有。
     met 里的 p 是两席各选了哪四张，写成在九张里的位置，押的那张排第一；词和九张图可由种子重新算出，不必存。
     me 是手机主人坐哪一席：异地的自然知道，坐在一起的要问过才有。 */
  const spots = ({ topic, sealed }) => [0, 1].map(s => {
    const { picks, bet } = sealed[s], at = c => topic.cards.indexOf(c);
    return [at(bet), ...picks.filter(c => c !== bet).map(at).sort((a, b) => a - b)].join('');
  });
  const metOf = game => game.rounds.map(t => ({ w: t.topic.word, c: root.XZPair.pages(t).filter(x => x.points).map(x => x.card), ...(t.keep && { k: t.keep }), p: spots(t) }));
  const bare = met => met?.map(({ p, ...r }) => r);
  const NAME = 8;
  const nameOf = text => [...String(text ?? '').replace(/[\p{C}\s]+/gu, ' ').trim()].slice(0, NAME).join('').trim();
  const paired = g => g.kind === 'pair' || g.kind === 'far';
  /* 坐在一起玩的，要问过才知道手机主人坐哪一席；记在某人名下的，默契和对战都算 */
  const beside = g => g.kind === 'pair' || g.kind === 'duo', mated = g => paired(g) || g.kind === 'duo';
  /* 这局对应哪条记录。同一题再玩一遍不算；重看同一封回信，选图全都一样，算同一局。 */
  const find = (book, game) => {
    if (game.mode === 'duo') {
      const made = entryOf(game), had = book.games.find(x => x.key === made.key);
      return had && JSON.stringify([had.p, had.each]) === JSON.stringify([made.p, made.each]) ? had : null;
    }
    const g = game.mode === 'pair' && book.games.find(x => x.key === keyOf(game));
    return g && JSON.stringify(g.met) === JSON.stringify(g.met?.[0].p ? metOf(game) : bare(metOf(game))) ? g : null;
  };
  /* 没有名字就不知道是谁，坐在一起时谁坐哪一席也就无从说起 */
  const named = (g, who) => {
    const { who: old, me, ...rest } = g, seat = (who || g.kind === 'far') && SEATS.includes(me) ? { me } : {};
    return who ? { ...rest, ...seat, who } : { ...rest, ...seat };
  };
  const seated = (g, me) => { const { me: old, ...rest } = g; return SEATS.includes(me) ? { ...rest, me } : rest; };
  /* 把一局记到某人名下；把一个人名下的全部改名，改成已有的名字就并到一起 */
  const assign = (book, key, who) => ({ ...book, games: book.games.map(g => g.key === key && mated(g) ? named(g, nameOf(who)) : g) });
  /* 记下坐在一起的这局里，手机主人坐哪一席；me 不是 0 或 1 就算不知道 */
  const seat = (book, key, me) => ({ ...book, games: book.games.map(g => g.key === key && beside(g) && g.who ? seated(g, me) : g) });
  /* 没写名字的对战不在两人图鉴里，把没写名字的默契局改名时不能悄悄带上它们 */
  const rename = (book, from, to) => ({ ...book, games: book.games.map(g => (from ? mated(g) : paired(g)) && (g.who || '') === from ? named(g, nameOf(to)) : g) });
  /* 坐在一起刚玩过，接着再开一局，多半还是同一个人。隔了三小时以上就不猜。 */
  const NEAR = 3 * 36e5;
  const carry = (book, game) => before(book, game)?.who || '';
  function before(book, game) {
    const last = book.games.filter(beside).at(-1), gap = parseInt(game.id, 36) - parseInt(last?.at, 36);
    return !game.far && last?.who && gap >= 0 && gap < NEAR ? last : null;
  }
  /* 每个人一份，最近玩过的在前。cards 按第一次想到一处的先后，后面跟着各次的词和日期。
     blank 是升级前走完的局，只有分数，没记下是哪几张。duels 是写了名字的两人对战，另算，不进图和分数。 */
  function mates(book) {
    const all = new Map();
    for (const g of book.games.filter(g => paired(g) || g.kind === 'duo' && g.who)) {
      const who = g.who || '';
      const m = all.get(who) || { who, games: [], duels: [], cards: new Map(), blank: 0, themes: root.XZThemes.map(t => ({ name: t.name, rounds: 0, hits: 0 })) };
      all.delete(who); all.set(who, m);
      if (g.kind === 'duo') { m.duels.push(g); continue; }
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
  /* 从记下的位置还原各轮两人的选图：[{ word, cards, hands: [{ picks, bet }, …] }]。
     没记下的，或和种子算出的题对不上的（图库改过、备份被动过），返回 null。 */
  const opened = new Map();
  function hands(g) {
    const id = JSON.stringify([g.key, g.met]);
    if (!opened.has(id)) opened.set(id, g.met?.every(r => r.p) ? restoreHands(g) : null);
    return opened.get(id);
  }
  function restoreHands(g) {
    let topics;
    try { topics = root.XZPair.topicsOf(g.key.split('|')[2]); } catch { return null; }
    const list = topics.map(({ word, cards }, i) => ({ word, cards, hands: g.met[i].p.map(p => ({ picks: [...p].map(n => cards[n]), bet: cards[p[0]] })) }));
    const fits = ({ word, hands: [a, b] }, { w, c }) => word === w && a.picks.filter(x => b.picks.includes(x)).sort().join() === c.slice().sort().join();
    return list.every((t, i) => fits(t, g.met[i])) ? list : null;
  }
  /* 把和一个人的几局合起来：手机主人与对方各自的选图，和各押中几次。
     count 是用上的局数；unseated 是不知道手机主人坐哪一席的；unknown 是没记下选图的旧局。 */
  function together({ games }) {
    const sum = { count: 0, unseated: 0, unknown: 0, rounds: [[], []], hits: [0, 0] };
    for (const g of games) {
      const list = hands(g);
      if (!list) { sum.unknown++; continue; }
      if (!SEATS.includes(g.me)) { sum.unseated++; continue; }
      sum.count++;
      for (const { word, cards, hands: both } of list) [g.me, 1 - g.me].forEach((s, i) => {
        sum.rounds[i].push({ word, cards, picks: both[s].picks });
        if (both[1 - s].picks.includes(both[s].bet)) sum.hits[i]++;
      });
    }
    return sum;
  }

  /* 这一局以前，两人默契里翻开过哪些图：{ 图: { times 几次, word 上回和 who 一起看到时配的词 } }。
     没写名字就不知道是不是同一个人，word 留空。只看最近的 LOOK 局，免得局数多了要算很久。 */
  const LOOK = 40;
  function shown(book, game, who = '') {
    const began = parseInt(game.id, 36), out = {};
    for (const g of book.games.filter(g => paired(g) && g.met && parseInt(g.at, 36) < began).slice(-LOOK)) {
      const list = hands(g)?.map(t => ({ word: t.word, cards: new Set(t.hands.flatMap(h => h.picks)) }))
        || g.met.map(t => ({ word: t.w, cards: new Set([...t.c, ...(t.k ? [t.k] : [])]) }));
      for (const { word, cards } of list) for (const c of cards) {
        const had = out[c] ||= { times: 0, word: '' };
        had.times++;
        if (who && g.who === who) had.word = word;
      }
    }
    return out;
  }

  /* 最合拍的一类词：至少两类各玩过三轮，而且分得出高下才说 */
  function closest({ themes }) {
    const list = themes.filter(t => t.rounds >= 3).map(t => ({ name: t.name, mean: t.hits / t.rounds })).sort((a, b) => b.mean - a.mean);
    return list.length > 1 && list[0].mean > list[1].mean ? list[0] : null;
  }

  /* 返回新的记录、这局新收的图；counted 为假表示这题以前记过，什么都没改 */
  function add(book, game, who = '', me = null) {
    const made = entryOf(game), entry = mated(made) ? named(beside(made) ? seated(made, me) : made, nameOf(who)) : made;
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
    const spotted = r => Array.isArray(r.p) && r.p.length === 2 && r.p.every(p => typeof p === 'string' && /^[0-8]{4}$/.test(p) && new Set(p).size === 4);
    book.games = book.games.map(g => {
      if (g.kind === 'duo') {
        const { who, me, ...rest } = duelled(g);
        return named({ ...rest, ...(SEATS.includes(me) && { me }) }, nameOf(who));
      }
      if (!paired(g)) return soloed(g);
      const { at, met, who, me, ...rest } = g;
      return named({ ...rest, ...(stamped(at) && sound(met) && { at, met: met.every(spotted) ? met : bare(met) }), ...(SEATS.includes(me) && { me }) }, nameOf(who));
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

  /* ---- 备份：一段文字，带校验。换手机或换浏览器时贴过去，和那边的记录合并。
     XZ2 是压短的（js/pack.js）；第 18 轮以前复制的 XZ1 是整段 JSON，只认不写。 ---- */
  const SUM = 7;
  const sumOf = body => Math.floor(root.XZAI.chance('backup', body) * 36 ** 6).toString(36).padStart(SUM, '0');
  function backup(book) {
    const body = root.XZPack.pack(book);
    return `XZ2.${body}.${sumOf(body)}`;
  }
  const plainOf = body => new TextDecoder().decode(Uint8Array.from(atob(body.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));

  /* 从一段文字里找出备份，前后多了别的话、中间被折行都不要紧；少了字或改了字返回 null */
  function restore(text) {
    const m = new RegExp(`XZ([12])\\.([\\w-]+)\\.([0-9a-z]{${SUM}})`).exec(String(text).replace(/\s+/g, ''));
    if (!m || sumOf(m[2]) !== m[3]) return null;
    try { return read(m[1] === '1' ? plainOf(m[2]) : JSON.stringify(root.XZPack.unpack(m[2]))); } catch { return null; }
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

  root.XZRecord = { empty, add, read, summary, byWord, keyOf, find, nameOf, NAME, assign, seat, rename, carry, before, mates, hands, together, shown, closest, backup, restore, merge };
})(globalThis);
