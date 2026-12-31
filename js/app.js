(function () {
  'use strict';
  const { MAX_PICKS, remaining, pointProblem, scores, standings } = XZRules;
  /* 两人默契用另一套规则，接口同名，按这局的玩法转过去 */
  const G = { ...XZGame, unpack: text => XZGame.unpack(text) || XZPair.unpack(text) };
  for (const k of ['act', 'stage', 'actor', 'humans', 'isHuman', 'canSkip', 'pack']) {
    G[k] = (g, ...rest) => (g.mode === 'pair' ? XZPair : XZGame)[k](g, ...rest);
  }
  const SEATS = [0, 1, 2, 3];
  const $ = id => document.getElementById(id);
  const LENS = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="6.5" cy="6.5" r="4.5"/><path d="M10 10l4.5 4.5"/></svg>';
  const GUIDE = `挑出别人也会想到的图，1–${MAX_PICKS} 张`;
  const full = () => pair() ? `正好 ${XZPair.PICKS} 张，先取消一张再选` : `最多 ${MAX_PICKS} 张，先取消一张再选`;

  /* 网址带 ?seed=… 时第一局用指定的种子，同一种子的题目和对手完全一样 */
  const query = new URLSearchParams(location.search);
  /* ?far=… 是异地默契的邀请或回信。解不开就在首页说明，照常可以玩别的。 */
  const farCode = query.get('far') || '';
  const farLetter = farCode ? XZPair.decode(farCode) : null;
  /* ?day=20261230 是某一天的每日一题；写成 ?seed=d20261230 也算 */
  const askedDay = farCode ? '' : query.has('day') ? `d${query.get('day')}` : XZDeal.dayNo(query.get('seed') || '') !== null ? query.get('seed') : '';
  const today = () => XZDaily.seedOf(new Date());
  /* 时区靠前的朋友会早一天发来，再往后的题不给看 */
  const linkDay = askedDay && XZDeal.dayNo(askedDay) !== null && XZDeal.dayNo(askedDay) <= XZDeal.dayNo(today()) + 1 ? askedDay : '';
  const linkSeed = askedDay ? '' : query.get('seed') || '';
  const linkLevel = Object.hasOwn(XZAI.LEVELS, query.get('level') || '') ? query.get('level') : '';
  const linkPair = !!linkSeed && query.get('mode') === 'pair';
  const linkRush = !!linkSeed && !linkPair && query.get('rush') === '1';
  /* &star=22 是发来链接的朋友得了几颗星，走完同一局就比一比。它不是题的一部分，不进存档 */
  const linkStar = (linkDay || linkSeed && !linkPair) && /^\d{1,2}$/.test(query.get('star') || '') && Number(query.get('star')) <= 72 ? Number(query.get('star')) : null;
  const link = farLetter ? `far:${farCode}` : linkDay ? `day:${linkDay}` : linkPair ? `${linkSeed}&pair` : `${linkSeed}${linkLevel && `&${linkLevel}`}${linkRush ? '&rush' : ''}`;   // 存档用它认出是不是同一个链接
  let linkUsed = false;     // 链接里的那局只开一次，之后首页发新题
  let game = null;          // 整局状态，只经 G.act 改变
  let page = 'home';        // home 首页；table 牌桌；result 本轮结算、总榜或寄出邀请
  let veiled = true;        // 双人局：还没有人确认接手，不渲染任何人的暗选
  let rusher = null;        // 谁正在挑抢先要指的图，这时对手先停下
  const rushing = () => rusher !== null;
  let aim = null;           // 轮到自己时已点中、还没确认的图
  let notice = null;        // 临时提示，下一次有效动作后消失
  let aimedAt = 0;
  let previewAt = 0;

  /* 界面刚切换时，连点的第二下会落到新露出的按钮上。短时间内丢弃这类触点，键盘操作不受影响。 */
  const SETTLE_MS = 350;
  let settleUntil = 0;
  const settle = () => { settleUntil = performance.now() + SETTLE_MS; };
  document.addEventListener('click', e => {
    if (e.detail > 0 && performance.now() < settleUntil) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  /* ---- 存档 ----
     每日一题另存一份，和平常的牌局互不覆盖。 */
  const KEY = 'xinzhao-save';
  const KEYS = { main: KEY, day: 'xinzhao-save-day' };
  const slotOf = g => XZDaily.is(g) ? 'day' : 'main';
  const LAST = 'xinzhao-last';   // 最后玩的是哪一份，刷新后回到它
  let canSave = true;
  const kept = {};          // 本页正在玩的牌局，按存档位放
  const known = {};         // 本页最近一次读到或写下的存档原文
  const ousted = {};        // 另一个页面接着存了进度，本页不再写，免得互相覆盖
  /* takeover：新开一局时直接接管存档 */
  function save(takeover) {
    const slot = slotOf(game);
    kept[slot] = game;
    if (takeover) ousted[slot] = false;
    if (!canSave || ousted[slot]) return;
    if (!takeover) {
      const theirs = localStorage.getItem(KEYS[slot]);
      if (theirs !== null && theirs !== known[slot]) {
        ousted[slot] = true;
        notice = { text: '另一个页面也在玩，进度以那边为准，这一页不再保存', warn: true };
        return;
      }
    }
    known[slot] = JSON.stringify({ link, data: G.pack(game) });
    try { localStorage.setItem(KEYS[slot], known[slot]); localStorage.setItem(LAST, slot); } catch { canSave = false; }
    if (!canSave) notice = { text: '进度存不下来了，本局无法续玩，请不要刷新', warn: true };
  }
  function load(slot) {
    try {
      known[slot] = localStorage.getItem(KEYS[slot]);
      const saved = JSON.parse(known[slot]);
      const restored = saved && G.unpack(saved.data);
      return restored && slotOf(restored) === slot ? { link: saved.link, game: restored } : null;
    } catch { return null; }
  }
  const heldIn = slot => kept[slot] || load(slot)?.game || null;
  /* 接着玩某个存档位里的牌局 */
  function resume(slot) {
    game = heldIn(slot);
    if (!game) return render();
    ousted[slot] = false;
    enter();
    if (ended(game)) page = 'result';
    save();                 // 记下最后玩的是这一局，刷新后回到它
    render();
  }
  try { localStorage.setItem(KEY + '-test', '1'); localStorage.removeItem(KEY + '-test'); } catch { canSave = false; }

  /* ---- 取用当前局面 ---- */
  const now = () => G.current(game);
  /* 异地默契里，屏幕前的人不论坐哪一席都叫“你” */
  const tone = s => game.far ? Number(s !== game.far.me) : s;
  const seatOf = s => XZSeats[game.far ? 'far' : game.mode][tone(s)];
  const seatName = s => seatOf(s).name;
  const badge = s => `<i class="badge s${tone(s)}">${seatOf(s).mark}</i>`;
  const names = list => list.map(seatName).join('、');
  const nth = (card, entry = now()) => entry.topic.cards.indexOf(card) + 1;
  const pair = () => game.mode === 'pair';
  const far = () => !!game.far;
  const daily = () => !game.demo && XZDaily.is(game);
  const duo = () => game.mode !== 'solo' && !far();   // 两个人轮流拿手机，要遮屏
  const ended = g => ['final', 'sent'].includes(G.stage(g));

  /* 屏幕前是谁。双人局里只有确认接手的行动者才算，其余时候为 null，画面只剩公开信息。 */
  function viewer() {
    if (!duo()) return far() ? game.far.me : 0;
    if (rushing()) return rusher;
    const seat = G.actor(game);
    return !veiled && seat !== null && G.isHuman(game, seat) ? seat : null;
  }
  const waiting = () => duo() && veiled && G.isHuman(game, G.actor(game));
  const picksOf = seat => seat === null ? [] : now().round ? now().round.picks[seat] : now().desk.picks;

  function say(text, warn) { notice = { text, warn }; }

  function act(action, seq) {
    const before = G.actor(game), at = G.stage(game), by = action.type === 'rush' ? action.seat : null;
    const result = G.act(game, action, seq);
    if (!result.ok) return result;
    game = result.game;
    notice = null;
    aim = rusher = null;
    /* 换了行动者或阶段就收起暗选，等下一位确认。同一个人接着指则不必再交接。 */
    if (action.type !== 'toggle' && (G.actor(game) !== before || G.stage(game) !== at)) veiled = true;
    if (by !== null && G.actor(game) === by) veiled = false;   // 抢完正好又轮到自己
    if (G.stage(game) === 'final') file();
    save();
    return result;
  }

  /* 战绩与图鉴。记的时候重新读一遍，免得盖掉另一个页面刚记下的。 */
  const BOOK_KEY = 'xinzhao-book';
  let book = XZRecord.empty(), filed = null;
  function readBook() {
    try { book = XZRecord.read(localStorage.getItem(BOOK_KEY)); } catch { /* 只有本页的记录 */ }
  }
  function writeBook() {
    try { localStorage.setItem(BOOK_KEY, JSON.stringify(book)); } catch { /* 只在本页有效 */ }
  }
  readBook();
  function file() {
    readBook();
    const last = duo() ? XZRecord.before(book, game) : null, r = XZRecord.add(book, game, last?.who, last?.me);
    book = r.book;
    filed = { id: game.id, ...r };
    if (r.counted) writeBook();
  }
  const collected = () => `${Object.keys(book.album).length} / ${Object.keys(XZFeatures).length}`;
  function filedLine() {
    const text = filed?.id !== game.id ? '图鉴' : !filed.counted ? '这一题以前记过，不重复计。图鉴' : filed.fresh.length ? `图鉴新收 ${filed.fresh.length} 张，现有` : '这局没有新图入册。图鉴';
    const themed = themeNow() >= 0 ? `。“${XZThemes[themeNow()].name}”对上 ${metOf(themeNow())} / ${XZThemes[themeNow()].words.length} 个词` : '';
    return `<button type="button" class="quiet filed" data-album>${text} ${collected()}${themed}</button>`;
  }
  /* 这个主题的词里，有几个已经和别人对上过图 */
  const metOf = t => XZRecord.byWord(book, XZThemes[t].words).filter(w => w.cards.length).length;

  /* 某天的成绩，没走完过则为空 */
  const dayDone = seed => XZDaily.history(book.games, today()).done.get(seed);
  const base = () => location.href.split(/[?#]/)[0];
  const dayText = r => XZDaily.text(r, `${base()}?day=${r.day.slice(1)}`);

  /* 本机寄出过的链接，点开自己寄的那封时能认出来 */
  const SENT_KEY = 'xinzhao-sent';
  let sent = [];
  try {
    const old = JSON.parse(localStorage.getItem(SENT_KEY));
    if (Array.isArray(old)) sent = old.filter(c => typeof c === 'string');
  } catch { /* 没有记录 */ }
  function rememberSent(code) {
    if (sent.includes(code)) return;
    sent = [code, ...sent].slice(0, 30);
    try { localStorage.setItem(SENT_KEY, JSON.stringify(sent)); } catch { /* 只在本页有效 */ }
  }

  /* 难度偏好另存，存不下也不影响玩 */
  const LEVEL_KEY = 'xinzhao-level';
  let level = 'normal';
  try { if (Object.hasOwn(XZAI.LEVELS, localStorage.getItem(LEVEL_KEY) || '')) level = localStorage.getItem(LEVEL_KEY); } catch { /* 用标准 */ }
  if (linkSeed && !farCode) level = linkLevel || 'normal';
  function setLevel(next) {
    level = next;
    try { localStorage.setItem(LEVEL_KEY, level); } catch { /* 只在本页有效 */ }
    render();
  }

  /* 试玩规则“抢先一次”，默认关 */
  let rush = false;
  try { rush = localStorage.getItem('xinzhao-rush') === '1'; } catch { /* 用默认 */ }
  if (linkSeed && !farCode) rush = linkRush;

  /* 两个开关：对手自动揭图、声音，默认都开 */
  const prefs = { auto: true, sound: true };
  for (const k in prefs) try { prefs[k] = localStorage.getItem(`xinzhao-${k}`) !== '0'; } catch { /* 用默认 */ }
  function flip(k) {
    prefs[k] = !prefs[k];
    try { localStorage.setItem(`xinzhao-${k}`, prefs[k] ? '1' : '0'); } catch { /* 只在本页有效 */ }
    showPrefs();
  }
  function showPrefs() {
    for (const [id, k, name] of [['menuAuto', 'auto', '自动揭图'], ['menuSound', 'sound', '声音']]) {
      $(id).textContent = `${name}：${prefs[k] ? '开' : '关'}`;
      $(id).setAttribute('aria-pressed', prefs[k]);
    }
  }

  /* 想玩哪类词，-1 是不限 */
  const THEME_KEY = 'xinzhao-theme';
  let theme = -1;
  try { theme = XZThemes.findIndex(t => t.id === localStorage.getItem(THEME_KEY)); } catch { /* 不限 */ }
  function setTheme(next) {
    theme = next;
    try { localStorage.setItem(THEME_KEY, XZThemes[theme]?.id || ''); } catch { /* 只在本页有效 */ }
    render();
  }

  function beginNew(mode) {
    const seed = !linkUsed && linkSeed || freshSeed(mode, level, theme);
    linkUsed = true;
    begin(mode, seed, level);
  }
  /* 甲出一局异地默契：先自己选完四轮 */
  function beginFar(atTheme = theme) {
    linkUsed = true;
    begin('pair', freshSeed('pair', 'normal', atTheme), 'normal', { me: 0 });
  }
  /* 打开邀请就坐乙席接着选；打开回信坐甲席看结果，除非这封回信是自己寄的 */
  const replying = () => farLetter.hands.length === 1;
  function openLetter() {
    linkUsed = true;
    begin('pair', farLetter.seed, 'normal', { me: replying() || sent.includes(farCode) ? 1 : 0, code: farCode });
  }
  const deal = (mode, seed, atLevel, far, rush) => (mode === 'pair' ? XZPair : G).create({ id: Date.now().toString(36), seed, mode, level: atLevel, far, rush });
  function begin(mode, seed, atLevel, far, withRush = rush) {
    game = deal(mode, seed, atLevel, far, withRush);
    remember();
    enter();
    save(true);
    render();
  }
  /* 做某一天的题：做到一半就接着，否则从头开一局 */
  function playDay(seed) {
    linkUsed = true;
    const old = heldIn('day');
    if (old?.seed === seed && !ended(old)) return resume('day');
    begin('solo', seed, 'normal', null, false);
  }
  function enter() {
    page = 'table';
    veiled = true;
    aim = notice = rusher = null;
    $('grid').innerHTML = '';
    settle();
  }
  const roll = () => String(crypto.getRandomValues(new Uint32Array(1))[0]);
  /* 记住最近几局的种子和词，新开的局换一册图，词也尽量不同。存不下时只在本页有效。 */
  const RECENT_KEY = 'xinzhao-recent';
  let recent = [];
  try {
    const old = JSON.parse(localStorage.getItem(RECENT_KEY));
    if (Array.isArray(old) && old.every(r => typeof r?.seed === 'string' && Array.isArray(r.words))) recent = old;
  } catch { /* 从空的开始 */ }
  function remember() {
    recent = [{ seed: game.seed, words: game.topics.map(t => t.word), cards: game.topics.flatMap(t => t.cards) }, ...recent.filter(r => r.seed !== game.seed)].slice(0, XZDeal.RECALL);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(recent)); } catch { /* 只在本页有效 */ }
  }
  const freshSeed = (mode, atLevel, atTheme) => XZDeal.fresh(recent, roll, seed => deal(mode, seed, atLevel).topics, atTheme);
  const themeNow = () => XZDeal.themeOf(game.seed);   // “换题再来”仍用这局的主题

  /* ---- 渲染 ---- */

  /* note 是按钮里的第二行小字，只在首页用 */
  function button(id, text, off, note = '') {
    $(id).hidden = !text;
    $(id).dataset.note = note;
    $(id).textContent = text || '';
    $(id).setAttribute('aria-disabled', !!off);
    if (game) $(id).dataset.seq = game.seq;
  }

  function render() {
    const home = page === 'home';
    const at = game && G.stage(game);
    const gate = page === 'table' && at === 'pick' && waiting();
    document.body.classList.toggle('athome', home);
    document.body.classList.toggle('demoing', !home && !!game.demo);
    document.body.classList.toggle('revealing', !home && at !== 'pick');
    $('home').hidden = !home;
    $('gate').hidden = !gate;
    $('grid').hidden = page !== 'table' || gate;
    $('result').hidden = page !== 'result';
    button('second', '');
    button('third', '');
    if (home) return renderHome();
    if (gate || page === 'result') $('grid').innerHTML = '';
    $('word').textContent = at === 'sent' ? '寄出' : at === 'final' ? (pair() ? '图鉴' : '总榜') : now().topic.word;
    $('previewWord').textContent = now().topic.word;
    $('seats').hidden = at === 'pick' || ended(game) || pair();
    $('minds').hidden = at !== 'pick' || gate || pair();
    $('stakes').hidden = at !== 'pick' || gate || !!game.demo;
    $('stakes').innerHTML = pair() ? STAKES.pair : STAKES.duel;
    $('count').innerHTML = game.demo ? '示范局' : ended(game) ? '四轮结束' : `第 ${game.rounds.length} / ${G.ROUNDS} 轮`;
    if (gate) renderGate();
    else if (page === 'table') {
      buildGrid();
      (at === 'pick' ? renderPick : pair() ? renderPairReveal : renderReveal)();
      if (game.demo) renderDemo();
    } else (game.demo ? renderDemoResult : at === 'sent' ? renderSent : pair() ? renderPairResult : renderResult)(at);
    $('hint').textContent = notice ? notice.text : $('hint').dataset.text;
    $('hint').classList.toggle('warn', !!(notice && notice.warn));
    if (page === 'result' && at === 'scored' && !pair()) renderSeats(now().round); // 跳到结算时席位栏还停在跳之前
    renderSide(at);
    pace();
  }
  /* 自动揭图：轮到对手时停一会儿再走一步，按钮底边的细条是倒计时。开着面板、切到后台、示范局都不走；
     手指按在底部按钮上时也停住，免得按下去的一刻按钮换了；点按钮可以不等。 */
  const PACE_MS = 1800, FLIP_MS = 1100;
  let paceTimer = 0;
  function pace() {
    clearTimeout(paceTimer);
    $('action').classList.remove('pacing');
    const ready = () => prefs.auto && !pressing && !rushing() && page === 'table' && !game.demo && !document.hidden && !document.querySelector('dialog[open]')
      && G.stage(game) === 'reveal' && (pair() ? now().shown > 0 : !G.isHuman(game, G.actor(game)));
    if (!ready()) return;
    const { id, seq } = game, wait = pair() ? FLIP_MS : PACE_MS;
    $('action').style.setProperty('--pace', `${wait}ms`);
    void $('action').offsetWidth;   // 让倒计时从头走
    $('action').classList.add('pacing');
    paceTimer = setTimeout(() => {
      if (!ready() || game.id !== id) return;
      const watching = G.canSkip(game), before = labels();
      if (!act({ type: pair() ? 'flip' : 'ai' }, seq).ok) return;
      render();
      /* 按钮没变，或只剩旁观、点哪个都是往结算走，就不必丢弃触点 */
      if (!watching && labels() !== before) settle();
    }, wait);
  }
  let pressing = false;
  const labels = () => ['action', 'second'].map(id => $(id).hidden || $(id).textContent).join('|');
  document.querySelector('footer').addEventListener('pointerdown', () => {
    pressing = true;
    clearTimeout(paceTimer);
  });
  for (const type of ['pointerup', 'pointercancel']) window.addEventListener(type, () => {
    if (!pressing) return;
    pressing = false;
    if (game) setTimeout(pace);
  });

  /* 三种短音：得星上行，坠落下行。浏览器不支持就静音。 */
  let audio = null;
  function chime(entry) {
    if (!prefs.sound) return;
    try {
      if (!audio) {
        audio = new AudioContext();
        audio.onerror = () => { audio = null; };   // 声音设备出错，下次重新接
      }
      audio.resume();
      const tones = entry.fell ? [294, 196] : entry.who.length === 2 ? [523, 659, 988] : [523, 659];
      tones.forEach((hz, i) => {
        const t = audio.currentTime + i * .1, o = audio.createOscillator(), g = audio.createGain();
        o.type = entry.fell ? 'sine' : 'triangle';   // 坠落用更闷、更轻的音
        o.frequency.value = hz;
        g.gain.setValueAtTime(.0001, t);
        g.gain.exponentialRampToValueAtTime(entry.fell ? .07 : .12, t + (entry.fell ? .05 : .015));
        g.gain.exponentialRampToValueAtTime(.0001, t + (entry.fell ? .42 : .26));
        o.connect(g).connect(audio.destination);
        o.start(t);
        o.stop(t + .45);
      });
    } catch { /* 静音 */ }
  }

  /* 星星从揭开的图飞到得星的席位，只是装饰，分数早已写好 */
  function flyStars(card, targets) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const mid = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const [x, y] = mid($('grid').children[nth(card) - 1]);
    targets.forEach((target, s) => {
      const [tx, ty] = mid(target);
      const star = document.createElement('i');
      star.className = 'flystar';
      star.textContent = '★';
      star.setAttribute('aria-hidden', 'true');
      star.style.left = `${x}px`;
      star.style.top = `${y}px`;
      document.body.append(star);
      star.animate([
        { transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 },
        { transform: 'translate(-50%,-50%) scale(1.5)', opacity: 1, offset: .3 },
        { transform: `translate(calc(-50% + ${tx - x}px), calc(-50% + ${ty - y}px)) scale(.7)`, opacity: 1 }
      ], { duration: 620, delay: s * 60, easing: 'ease-in-out', fill: 'backwards' }).finished.finally(() => star.remove());
    });
  }

  /* 揭开的一刻，选了这张的人在图上靠到一起。只是装饰，读屏不念。 */
  function burst(card, who, text) {
    document.querySelector('.burst')?.remove();
    if (!text || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cell = $('grid').children[nth(card) - 1];
    cell.insertAdjacentHTML('beforeend', `<span class="burst${who.length === 2 ? ' duet' : ''}" aria-hidden="true"><span>${who.map(badge).join('')}</span><b>${text}</b></span>`);
    const it = cell.lastElementChild;
    it.addEventListener('animationend', e => { if (e.target === it) it.remove(); });
  }

  const STAKES = {
    duel: '两人选中各 3 星，三人以上各 2 星。<br>只有自己选就坠落，已得的星还在，不能再得。<br>张数唯一最多的一席坠落，还要倒扣星。',
    pair: `各选 ${XZPair.PICKS} 张，再押一张最有把握的。<br>两人都选的图得 1 分，押中一次多 1 分。`
  };
  const rules = list => list.map(t => `<li>${t}</li>`).join('');
  const RULES = {
    duel: rules([
      '每轮从九张图里秘密勾选 1–6 张，锁定后四席轮流指图。',
      '正好两人选中，各得 3 星；三人以上，各得 2 星。没揭开的图不计星。',
      '指了只有自己选的图，就坠落：已得的星都保留，本轮不再指图也不再得星。',
      '锁定时，选图张数唯一最多的一席在黑暗里；几席并列最多就没有。黑暗里坠落，每张得过星的图再扣 1 星。',
      '四轮净得星相加，同分同名次。']),
    pair: rules([
      `每轮两人各自秘密选 ${XZPair.PICKS} 张图，再从里面押一张最有把握的。`,
      '两人都选的图得 1 分，收进图鉴。押的图对方也选了，再加 1 分。',
      '揭晓后聊聊不同的图，可以一起收下一张，作纪念，不计分。',
      `四轮合计，满分 ${XZPair.MOST} 分。没有输赢。`])
  };

  RULES.far = RULES.pair + '<li>你们不在一处，先选好的人把链接发给另一位，另一位选完再把结果发回来。</li>';
  const RUSH_RULE = '<li>试玩规则：每人每局有一次，可以在轮到机器对手时抢先指一张自己的图。指完由那名对手接着走。</li>';
  const ruleList = () => far() ? RULES.far : pair() ? RULES.pair : RULES.duel + (game?.rush ? RUSH_RULE : '');

  /* 宽屏右栏：选图时放规则，揭图时放记录，都是公开信息。窄屏不显示。 */
  function renderSide(at) {
    if (page !== 'table' || at === 'pick' || game.demo) {
      $('side').innerHTML = `<h2>${game.demo ? '规则' : '这局的规则'}</h2><ul class="rules">${ruleList()}</ul>`;
      return;
    }
    const lines = pair() ? XZPair.open(now()).map(x => describePair(x)) : now().round.ledger.map(e => describe(e));
    $('side').innerHTML = `<h2>揭图记录</h2><ol class="rules">${lines.map(l => `<li>${l}</li>`).join('') || '<li>还没有揭开的图</li>'}</ol>`;
    $('side').scrollTop = $('side').scrollHeight;
  }

  const hint = text => { $('hint').dataset.text = text; };

  function renderHome() {
    const first = !book.games.length;
    $('homeArt').innerHTML = ['p78', 'p37', 'p99'].map(XZArt).join('');
    $('noSave').hidden = canSave;
    for (const b of $('levels').children) b.setAttribute('aria-pressed', b.dataset.level === level);
    $('levelNote').textContent = `${XZAI.LEVELS[level].note}${rush ? '。每人每局可以抢先指一次' : ''}`;
    $('albumOpen').textContent = `${first ? '我的' : ''}图鉴 ${collected()}`;
    $('rushPref').textContent = `抢先一次：${rush ? '开' : '关'}`;
    $('rushPref').setAttribute('aria-pressed', rush);
    $('themeOpen').textContent = `主题：${XZThemes[theme]?.name || '不限'}`;
    $('demoOpen').textContent = first ? '第一次玩？半分钟上手' : '看示范';
    const letter = !linkUsed && farLetter, dayLetter = !linkUsed && linkDay;
    const invited = !linkUsed && (!!farCode || !!linkSeed || !!askedDay);
    /* 邀请页只讲默契的玩法，不提坠落和难度 */
    $('levels').parentElement.hidden = $('pitch').hidden = $('demoOpen').hidden = $('rushPref').hidden = !!letter;
    if (first && !rush) $('rushPref').hidden = true;   // 还没走完过一局，先不提试玩规则
    if (dayLetter) $('levels').parentElement.hidden = $('rushPref').hidden = true;
    $('themeOpen').hidden = invited;   // 链接里的题是定好的
    $('dayOpen').hidden = !!letter || !!dayLetter;
    $('dayOpen').textContent = todayLine();
    $('invite').classList.toggle('soft', !letter);
    $('invite').hidden = !invited;
    $('about').hidden = invited;
    if (invited) $('invite').textContent = dayLetter ? dayLetterNote() : askedDay ? '这一天的题还没到，或者链接写错了。可以先做今天的。' : letter ? letterNote() : farCode
      ? '这个链接不完整，或者图库已经更新，打不开。请朋友重新发一次；也可以先玩别的。' : linkPair
      ? '这个链接带着一局两人默契的题。选“两人默契”，词和图都与发来的那局相同，看哪一对更合拍。'
      : `这个链接带着一局题。选“${XZAI.LEVELS[linkLevel || 'normal'].name}”一个人玩，词、图和对手的勾选都与发来的那局相同${linkRush ? '，每人可以抢先一次' : ''}。${linkStar === null ? '' : `朋友得了 ${linkStar} 星，走完比一比。`}`;
    const linkTheme = XZThemes[XZDeal.themeOf(linkSeed)];
    if (invited && linkTheme) $('invite').textContent += `四个词都属于“${linkTheme.name}”。`;
    const held = heldIn('main'), saved = held && { game: held };
    if (letter && saved && !ended(saved.game)) $('invite').textContent += '开始后，没玩完的上一局会被替换。';
    $('resume').hidden = !saved;
    if (saved) $('about').hidden = true;   // 回来接着玩的人不必再看介绍，给小屏省出高度
    if (saved) {
      const g = saved.game;
      $('resume').textContent = g.far ? (G.stage(g) === 'sent' ? '再看寄出的邀请' : g.over ? '看上一局的图鉴' : `继续上一局（异地默契，第 ${g.rounds.length} 轮）`)
        : g.over ? (g.mode === 'pair' ? '看上一局的图鉴' : '看上一局总榜') : `继续上一局（${g.mode === 'pair' ? '两人默契' : (g.mode === 'duo' ? '双人' : '单人') + XZAI.LEVELS[g.level].name}，第 ${g.rounds.length} 轮）`;
    }
    if (letter) {
      button('second', '先玩别的');
      return button('action', replying() ? '接着选' : '看结果');
    }
    if (dayLetter) {
      button('second', '先玩别的');
      return button('action', dayDone(linkDay) ? '看我的成绩' : '做这一题');
    }
    button('second', '两人对战', false, '比谁得星多');
    button('third', '两人默契', false, '看看多懂彼此');
    button('action', '一个人玩', false, '和机器斗眼光');
  }

  function todayLine() {
    const day = today(), done = dayDone(day), g = heldIn('day');
    if (done) return `今天的题：${done.score} 星，第 ${done.rank} 名`;
    return g?.seed === day && !ended(g) ? `接着做今天的题（第 ${g.rounds.length} 轮）` : `每日一题，${XZDaily.label(day)}`;
  }
  function dayLetterNote() {
    const done = dayDone(linkDay), name = `${XZDaily.label(linkDay)}的每日一题`;
    return done ? `朋友发来${name}。你做过了，${done.score} 星，第 ${done.rank} 名。`
      : `朋友发来${name}。一个人对三名机器对手，词、图和对手的勾选都和朋友那局一样。${linkStar === null ? '' : `朋友得了 ${linkStar} 星。`}`;
  }

  function letterNote() {
    const mine = sent.includes(farCode);
    if (!replying()) return mine ? '这是你寄给朋友的结果，可以再看一遍。' : '朋友选完了，四轮的结果都在这封回信里。看看你们有几张想到一处。';
    return mine ? '这是你自己寄出的邀请，要发给朋友打开。朋友选完会发回一个新链接，点开就能看结果。'
      : '朋友选好了四轮，等你来对照。每轮选四张朋友也会想到的图，再押一张。选完马上揭晓，最后把结果发回去。';
  }

  function renderGate() {
    const seat = G.actor(game);
    $('gate').innerHTML = `${badge(seat)}<h2>请交给${seatName(seat)}</h2>
      <p>${seatName(seat)}一个人看着屏幕，再点下面的按钮。</p>
      <p class="soft">锁定后勾选会收起来，另一位看不到。切到别的应用再回来，也会先停在这里。</p>`;
    hint('');
    button('action', `我是${seatName(seat)}，开始选图`);
  }

  function buildGrid() {
    const key = `${game.id}.${game.rounds.length}`;
    if ($('grid').dataset.key === key && $('grid').children.length) return;
    $('grid').dataset.key = key;
    $('grid').innerHTML = now().topic.cards.map((id, i) => `
      <div class="card">
        <button type="button" class="pick" data-card="${id}">${XZArt(id)}</button>
        <button type="button" class="zoom" data-zoom="${i}" aria-label="放大第 ${i + 1} 张"><span>${LENS}</span></button>
      </div>`).join('');
  }

  function renderPick() {
    const picks = picksOf(viewer()), n = picks.length;
    $('count').innerHTML += `<span>已选 <b>${n}</b> / ${pair() ? XZPair.PICKS : MAX_PICKS}</span>`;
    if (!pair()) $('minds').innerHTML = SEATS.filter(s => !G.isHuman(game, s)).map(s => `<span>${badge(s)}${seatName(s)}看${XZAI.favours(s)}</span>`).join('');
    now().topic.cards.forEach((id, i) => {
      const b = $('grid').children[i].querySelector('.pick');
      b.setAttribute('aria-pressed', picks.includes(id));
      b.setAttribute('aria-label', `第 ${i + 1} 张，${XZScenes[id].alt}`);
    });
    if (pair()) {
      const short = XZPair.PICKS - n;
      hint(far() ? `选 ${XZPair.PICKS} 张朋友也会想到的图` : `${seatName(viewer())}，选 ${XZPair.PICKS} 张${seatName(1 - viewer())}也会想到的图`);
      return button('action', short ? `还差 ${short} 张` : '选好了，押一张', short);
    }
    const close = duo() || n || game.demo ? null : closeBot();
    hint(duo() ? `${seatName(viewer())}，${GUIDE}` : close ? `最近和你最合拍的是${seatName(close)}，爱看${XZAI.favours(close)}` : GUIDE);
    button('action', n ? `锁定 ${n} 张` : '先选一张图', !n);
  }

  /* ---- 揭图 ---- */

  const WHY = {
    unpicked: '你没选这张，只能指自己选过的图',
    revealed: '这张已经揭开了'
  };

  /* 四席到此刻为止的总分和名次，按席位排。round 不给时只算前面几轮。 */
  function running(round) {
    const sums = SEATS.map(s => [...game.rounds.slice(0, -1).map(t => t.round), ...(round ? [round] : [])].reduce((n, r) => n + scores(r)[s].total, 0));
    return sums.map(total => ({ total, rank: 1 + sums.filter(x => x > total).length }));
  }

  function renderSeats(round) {
    const last = round.ledger.at(-1), sofar = game.demo || game.rounds.length < 2 ? null : running(round);
    $('seats').innerHTML = scores(round).map(({ seat: s, total }) => {
      const gain = last && last.gains[s];
      const status = round.fallen[s] ? '坠落' : `剩 ${remaining(round, s).length} 张`;
      return `<li class="seat${round.turn === s ? ' turn' : ''}${round.fallen[s] ? ' fallen' : ''}"${round.turn === s ? ' aria-current="true"' : ''}>
        <span class="who">${badge(s)}<b>${total}</b>${gain ? `<em>+${gain}</em>` : '<small>星</small>'}</span>
        <span class="status">${round.dark === s ? '<u aria-hidden="true">☾</u><span class="sr">黑暗，</span> ' : ''}${status}</span>${sofar ? `<span class="status tot">共 ${sofar[s].total}，第 ${sofar[s].rank}</span>` : ''}</li>`;
    }).join('');
  }

  let shownBeat = '';
  function renderReveal() {
    const { round, topic } = now(), me = viewer(), mine = picksOf(me);
    const done = round.phase === 'done';
    const human = !done && (rushing() || G.isHuman(game, round.turn));
    const myTurn = human && (rushing() || me === round.turn);
    const last = round.ledger.at(-1);
    /* 刚揭开的那张只播一次动画，重画同一局面时不重播 */
    const beat = `${game.id}.${game.rounds.length}.${round.ledger.length}`;
    const fresh = !!last && beat !== shownBeat;
    shownBeat = beat;
    renderSeats(round);
    $('seats').classList.toggle('fresh', fresh);
    topic.cards.forEach((id, i) => {
      const cell = $('grid').children[i];
      const pick = cell.querySelector('.pick');
      const entry = round.ledger.find(e => e.card === id);
      pick.setAttribute('aria-pressed', mine.includes(id));
      pick.setAttribute('aria-disabled', me === null || !!pointProblem(turnFor(round), me, id));
      pick.setAttribute('aria-label', `第 ${i + 1} 张，${XZScenes[id].alt}` +
        (mine.includes(id) ? '，你选过' : '') + (entry ? `，已揭开，${names(entry.who)}选了` : '') + (aim === id ? '，准备指这张' : ''));
      cell.classList.toggle('open', !!entry);
      cell.classList.toggle('lone', !!entry && entry.fell);
      cell.classList.toggle('aim', aim === id);
      cell.classList.toggle('fresh', fresh && last.card === id);
      cell.classList.toggle('two', !!entry && entry.who.length === 2);
      cell.classList.toggle('many', !!entry && entry.who.length > 2);
      cell.classList.toggle('last', !!last && last.card === id && aim === null);
      cell.querySelector('.hits')?.remove();
      if (entry) pick.insertAdjacentHTML('beforeend',
        `<span class="hits" aria-hidden="true">${entry.who.map(badge).join('')}${entry.fell ? '<i class="fell">坠落</i>' : ''}</span>`);
    });
    if (fresh) {
      chime(last);
      burst(last.card, last.who, last.fell ? '' : `+${last.who.length === 2 ? 3 : 2} 星`);
      flyStars(last.card, [...$('seats').children].filter((_, s) => last.gains[s]));
    }
    /* 双人局没人接手时不标暗选，未揭的图也就不压暗 */
    $('grid').classList.toggle('public', me === null);
    hint(aim ? `准备${rushing() ? '抢先' : ''}指第 ${nth(aim)} 张，再点它一次或点下面的按钮` : rushing() ? `${duo() ? `${seatName(me)}，` : ''}抢在${seatName(round.turn)}前面，点一张自己选的图` : narrate(round, myTurn));
    if (G.canSkip(game)) button('second', '跳到结算');
    else if (rushing()) button('second', '不抢了');
    else if (G.rushers(game).length) button('second', '抢先一次');
    button('action', done ? '看结算' : !human ? `看${seatName(round.turn)}指图`
      : !myTurn ? `我是${seatName(round.turn)}，看我的图`
      : aim ? `${rushing() ? '抢先' : ''}指第 ${nth(aim)} 张` : '点一张你选过的图', myTurn && !aim);
  }

  /* 抢先时，判断能不能指这张要当作轮到自己 */
  const turnFor = round => rushing() ? { ...round, turn: rusher } : round;

  function narrate(round, myTurn) {
    const last = round.ledger.at(-1);
    const again = !!last && last.seat === round.turn;
    if (duo() && myTurn && !again) return `${seatName(round.turn)}，点一张自己选的图`;
    const joined = last && !duo() && last.seat !== 0 && last.gains[0];   // 自己选的图被对手揭开，也要说一声
    const parts = last ? [(joined ? '想到一处！' : '') + describe(last)] : [];
    if (last?.fell && G.isHuman(game, last.seat)) parts.push(aftermath(round, last.seat));
    if (round.phase === 'done') parts.push('没有人能再指图了');
    else {
      if (round.passed.length) parts.push(`${names(round.passed)}没有图可指，跳过`);
      if (myTurn) parts.push(again ? '还是你，接着指' : last ? '轮到你了' : '你先指，点一张自己选的图');
      else if (G.isHuman(game, round.turn)) parts.push(`请把手机交给${seatName(round.turn)}`);
      else if (!last) parts.push(`这轮${seatName(round.turn)}先指`);
    }
    return parts.join('。');
  }

  /* 坠落之后星还剩多少，当场说清 */
  function aftermath(round, seat) {
    const { stars, penalty, total } = scores(round)[seat];
    return penalty ? `在黑暗里，${penalty} 张得星图各扣 1，剩 ${total} 星` : stars ? `已得的 ${stars} 星还在` : '还没得过星，不倒扣';
  }

  function describe(entry, table = now()) {
    const early = game.rushed?.some(([i, n]) => game.rounds[i] === table && table.round.ledger[n] === entry);
    const head = `${seatName(entry.seat)}${early ? '抢先' : ''}指第 ${nth(entry.card, table)} 张`;
    if (entry.fell) return `${head}，没有别人选，坠落`;
    const star = entry.who.length === 2 ? 3 : 2;
    const out = entry.who.filter(s => !entry.gains[s]);
    return `${head}，${names(entry.who)}都选了，各得 ${star} 星` + (out.length ? `（${names(out)}已坠落，不得星）` : '');
  }

  /* 揭开后才调用：对手各自看到了什么。只有一人选时，再说说别人为什么没选。 */
  function reasons(card, who, fell, table = now()) {
    const word = table.topic.word;
    const alone = who.length === 1, bots = who.filter(s => !G.isHuman(game, s));
    const { used, mains } = XZVoices.share(bots.map(s => XZAI.ranked(word, card, s)));
    const lines = SEATS.filter(s => !G.isHuman(game, s) && (alone || who.includes(s))).map(s => {
      const { found, seen } = XZAI.outlook(word, card, s), mine = table.round.picks[s];
      /* 这一席这一轮第几次开口：选了的按自己的勾选数，没选的按牌位数，挨着的不会同一个腔调 */
      const turn = mine.includes(card) ? mine.indexOf(card) : table.topic.cards.filter(c => !mine.includes(c)).indexOf(card);
      if (who.includes(s)) {
        if (XZAI.quirky(word, card, s, mine, game.level)) return seatName(s) + XZVoices.melt(s, word, turn);
        const hits = XZAI.ranked(word, card, s);
        return seatName(s) + (hits.length ? XZVoices.tell(s, word, card, XZAI.favourite(s), hits, used, mains[bots.indexOf(s)], turn) : '没有把握，挑了最接近的');
      }
      if (!found.length) return seatName(s) + XZVoices.blank(s, word, seen, turn);
      return `${seatName(s)}也留意到${found.join('、')}，${XZVoices.almost(s, word, XZAI.nearMiss(word, card, s, game.level), turn)}`;
    });
    if (!lines.length) return '';
    return `<small>${fell ? '<b>为什么没有共鸣</b>' : ''}${lines.map(l => `<span>${l}</span>`).join('')}</small>`;
  }

  /* ---- 结算 ---- */

  function roundReport(table) {
    const { round, topic } = table;
    const rows = standings(round).map(r => {
      const sum = r.got.length ? r.got.join('＋') : '没有得星';
      const note = r.penalty ? `，黑暗坠落 −${r.penalty}`
        : round.dark === r.seat ? (round.fallen[r.seat] ? '，黑暗坠落 −0' : '，黑暗但没坠落，不扣')
        : round.fallen[r.seat] ? '，坠落' : '';
      return boardRow(r, sum + note);
    }).join('');
    const log = round.ledger.map(e => `<li${e.fell ? ' class="miss"' : ''}>${XZArt(e.card)}<span>${describe(e, table)}${reasons(e.card, e.who, e.fell, table)}</span></li>`).join('');
    const shut = topic.cards.filter(c => !round.revealed.includes(c) && round.picks.some(p => p.includes(c)))
      .map(c => {
        const who = SEATS.filter(s => round.picks[s].includes(c));
        return `<li class="shut">${XZArt(c)}<span>第 ${nth(c, table)} 张没人揭开。${names(who)}选过，不计星${reasons(c, who, false, table)}</span></li>`;
      }).join('');
    return { rows, log: log + shut };
  }

  const boardRow = (r, detail) => `<li${G.isHuman(game, r.seat) ? ' class="me"' : ''}><span class="rank">${r.rank}</span>${badge(r.seat)}
    <span class="sum"><b>${seatName(r.seat)}</b><small>${detail}</small></span><span class="total">${r.total} 星</span></li>`;

  /* 每位真人一句：几星、第几名 */
  function verdict(rows, lead) {
    return G.humans(game).map(h => {
      const me = rows.find(r => r.seat === h);
      const tied = rows.filter(r => r.rank === me.rank).length > 1;
      return `${seatName(h)}${lead} ${me.total} 星，${tied ? '并列' : ''}第 ${me.rank} 名`;
    }).join('；');
  }

  /* 谁和真人想到一处。双人局先看两位真人，再各看一名最合拍的机器对手。 */
  function rapportList() {
    const people = G.humans(game), bots = SEATS.filter(s => !G.isHuman(game, s));
    const close = h => bots.map(b => G.rapport(game, h, b)).sort((x, y) => y.shared.length - x.shared.length || y.only.length - x.only.length);
    const pairs = duo() ? [G.rapport(game, ...people), ...people.map(h => close(h)[0])] : close(0);
    return pairs.map(({ a, b, shared, only }) => `<li>${badge(a)}${badge(b)}<span>${seatName(a)}和${seatName(b)}：${shared.length ? `${shared.length} 张选到一起` : '没有选到一起'}${only.length
      ? `<small>其中 ${only.length} 张没有第三个人选</small><span class="pairs">${only.slice(0, 5).map(XZArt).join('')}</span>` : ''}</span></li>`).join('');
  }

  /* 四轮之后说说每名机器对手的习惯，下一局可以拿来用 */
  const tempers = () => SEATS.filter(s => !G.isHuman(game, s)).map(s => {
    const n = game.rounds.reduce((sum, { topic, round }) => sum + round.picks[s].filter(c => XZAI.quirky(topic.word, c, s, round.picks[s], game.level)).length, 0);
    return `<li>${badge(s)}<span>${seatName(s)}${XZVoices.MANNERS[s].bio}<small>偶尔为${XZAI.SOFT[s].name}心软，${n ? `这局有 ${n} 张就是这样多选的` : '这局倒没有'}</small></span></li>`;
  }).join('');

  /* 单人局走完两局以上，可以去图鉴里合起来看 */
  function rivalMore() {
    const { count } = XZRivals.read(book);
    return count > 1 ? `<button type="button" class="quiet" data-rivals>和他们的 ${count} 局合起来看</button>` : '';
  }
  /* 选图前提一句：最近几局里和谁最合拍。同一局只算一次 */
  let mateKey = '', mateBot = null;
  function closeBot() {
    if (mateKey !== game.id) [mateKey, mateBot] = [game.id, XZRivals.read(book).closest];
    return mateBot;
  }

  /* 这轮最难得的共鸣：优先只有两人想到的，再挑大家平均最不容易想到的一张 */
  const rarest = tables => tables.flatMap(({ round, topic }, i) => round.ledger.filter(e => G.humans(game).some(h => e.gains[h])).map(e => ({ ...e, i, word: topic.word })))
    .sort((a, b) => a.who.length - b.who.length || XZAI.common(a.word, a.card) - XZAI.common(b.word, b.card))[0];
  function finest(table) {
    const { round } = table, best = rarest([table]);
    if (!best) return `<p class="finest none">这轮你${duo() ? '们' : ''}选的图没有得星。看看别人都想到了什么。</p>`;
    const two = best.who.length === 2, n = round.picks[0].length;
    const met = round.picks[0].filter(c => round.picks.some((p, s) => s && p.includes(c))).length;
    const all = duo() ? '' : `<small>你选的 ${n} 张，${met === n ? '张张都有人想到' : `有 ${met} 张别人也选了`}</small>`;
    return `<div class="finest">${XZArt(best.card)}<p>${two ? '最难得的共鸣' : '想到一处'}<b>${best.who.map(badge).join('')} +${two ? 3 : 2} 星</b>第 ${nth(best.card)} 张${two ? '，没有第三个人选' : ''}${all}</p></div>`;
  }

  /* 四轮里最难得的一张，放在总榜 */
  function treasure() {
    const best = rarest(game.rounds);
    if (!best) return '';
    const two = best.who.length === 2;
    return `<div class="finest treasure">${XZArt(best.card)}<p>${two ? '这局最难得的共鸣' : '这局最难得的一张'}<b>${best.who.map(badge).join('')} +${two ? 3 : 2} 星</b>第 ${best.i + 1} 轮“${best.word}”，${two ? `只有${names(best.who)}想到了它` : `${names(best.who)}都想到了它`}</p></div>`;
  }

  /* 总分和名次变化，从第二轮起显示 */
  function ladder() {
    if (game.rounds.length < 2) return '';
    const was = running(null), is = running(now().round);
    const rows = SEATS.slice().sort((a, b) => is[a].rank - is[b].rank || a - b).map(s => {
      const up = was[s].rank - is[s].rank;
      return `<li>${badge(s)}<span>${seatName(s)}</span><b>${is[s].total}</b><small>第 ${is[s].rank}${up ? `，${up > 0 ? '升' : '降'} ${Math.abs(up)}` : ''}</small></li>`;
    }).join('');
    return `<h2>前 ${game.rounds.length} 轮总分</h2><ol class="ladder">${rows}</ol>`;
  }

  /* 对手的理由默认收起，点一下全部展开，之后几轮也记得 */
  let whys = false;
  const logHead = tag => `<div class="loghead"><${tag}>逐图得星</${tag}><button type="button" class="quiet" data-why aria-expanded="${whys}">${whys ? '收起理由' : '看对手怎么想'}</button></div>`;
  function showWhys(on) {
    whys = on;
    $('result').classList.toggle('whys', whys);
    for (const b of $('result').querySelectorAll('[data-why]')) {
      b.setAttribute('aria-expanded', whys);
      b.textContent = whys ? '收起理由' : '看对手怎么想';
    }
  }

  /* 单人局的成绩。每日一题按第一次算 */
  const myResult = () => daily() ? dayReport() : XZDaily.report(game);
  /* 带着自己星数的同题链接，不带自己收到的那个 */
  const sameUrl = () => `${base()}?${daily() ? `day=${game.seed.slice(1)}` : `seed=${encodeURIComponent(game.seed)}&level=${game.level}${game.rush ? '&rush=1' : ''}`}&star=${myResult().score}`;
  /* 从朋友的链接来，走完的正是那一局，就比一比 */
  function versus() {
    if (linkStar === null || game.seed !== (linkDay || linkSeed) || !daily() && (game.level !== (linkLevel || 'normal') || game.rush !== linkRush)) return '';
    const mine = myResult().score, gap = mine - linkStar;
    return `<div class="versus"><span>你<b>${mine}</b></span><span>朋友<b>${linkStar}</b></span><p>${gap ? `${gap > 0 ? '你多' : '朋友多'} ${Math.abs(gap)} 星` : '一样多'}</p></div>`;
  }
  const soloBox = () => `<div class="share"><button type="button" id="posterOpen">把成绩做成图片</button><p>词和图都不露。朋友扫码或点链接，玩的是同一局，走完就和你比星数。</p><button type="button" id="share">复制这局的链接</button><input id="shareUrl" readonly aria-label="这局的链接" hidden></div>`;

  function renderResult(at) {
    const key = `${game.id}.${game.seq}`;
    const sums = G.totals(game);
    if (at === 'final') {
      hint(verdict(sums, '四轮共得'));
      button('second', daily() ? '回首页' : '同题重玩');
      button('action', daily() ? '复制成绩' : '换题再来');
    } else {
      hint(verdict(standings(now().round), '得'));
      button('action', game.rounds.length < G.ROUNDS ? `开始第 ${game.rounds.length + 1} 轮` : '看总榜');
    }
    if ($('result').dataset.key === key) return;
    $('result').dataset.key = key;
    if (at === 'final') {
      $('result').innerHTML = `<ol class="board">${sums.map(r => boardRow(r, r.each.join('＋'))).join('')}</ol>${duo() ? '' : versus()}${filedLine()}${treasure()}${daily() ? dayBox() : duo() ? duelBox() : soloBox()}<h2>谁和${duo() ? '谁' : '你'}想到一处</h2><ol class="log rapport">${rapportList()}</ol><h2>对手的脾气</h2><ol class="log tempers">${tempers()}</ol>${duo() ? '' : rivalMore()}<h2>逐轮回看</h2>` +
        game.rounds.map((table, i) => {
          const { rows, log } = roundReport(table);
          const mine = G.humans(game).map(h => `${seatName(h)} ${scores(table.round)[h].total} 星`).join('，');
          return `<details><summary>第 ${i + 1} 轮 <b>${table.topic.word}</b> ${mine}</summary><ol class="board">${rows}</ol>${logHead('h3')}<ol class="log">${log}</ol></details>`;
        }).join('') + (daily() ? '' : '<p class="note">“同题重玩”的词、图和机器对手的勾选都与这局相同。</p>');
    } else {
      const { rows, log } = roundReport(now());
      $('result').innerHTML = `${finest(now())}<ol class="board">${rows}</ol>${ladder()}${logHead('h2')}<ol class="log">${log}</ol>
        <p class="note">机器对手先在图里找和提示词有关的东西，把握够了才选。情绪是预先标注的，和你的感受不同很正常。</p>`;
    }
    $('result').classList.toggle('whys', whys);
    $('result').scrollTop = 0;
  }

  /* 每日一题走完：第一次的成绩，做成可以发出去的一段文字 */
  const dayReport = () => dayDone(game.seed) || XZDaily.report(game);
  function dayBox() {
    const r = dayReport(), mine = XZDaily.report(game), { streak } = XZDaily.history(book.games, today());
    const again = r.score !== mine.score || r.marks.join() !== mine.marks.join();
    return `<div class="share daybox"><p>${again ? `成绩按第一次算：${r.score} 星，第 ${r.rank} 名。` : ''}${!r.late && streak > 1 ? `已经连着做了 ${streak} 天。` : ''}发给朋友比一比，里面不提词和图。</p>
      <textarea class="card-text" id="shareUrl" readonly rows="8" aria-label="可以发给朋友的成绩">${dayText(r)}</textarea>${navigator.share ? '<button type="button" id="farSend">用微信等应用发送</button>' : ''}<button type="button" id="posterOpen">把成绩做成图片</button></div>`;
  }

  /* ---- 两人默契 ---- */

  function describePair({ card, who, bets, points }, table = now()) {
    const head = `第 ${nth(card, table)} 张`;
    if (who.length === 2) return `${head}，两人都选了${bets.length === 2 ? '，还都押了它' : bets.length ? `，${names(bets)}押中` : ''}，得 ${points} 分`;
    return `${head}，只有${names(who)}选${bets.length ? '，还押了它' : ''}`;
  }

  function renderPairReveal() {
    const table = now(), open = XZPair.open(table), last = open.at(-1);
    const done = G.stage(game) === 'scored';
    const beat = `${game.id}.${game.rounds.length}.${open.length}`;
    const fresh = !!last && beat !== shownBeat;
    shownBeat = beat;
    const mine = far() ? table.sealed[game.far.me].picks : [];   // 异地时标出自己选过的，朋友的仍等揭开
    $('grid').classList.add('public');
    $('count').innerHTML += `<span>本轮 <b>${XZPair.points(table)}</b> 分</span>`;
    table.topic.cards.forEach((id, i) => {
      const cell = $('grid').children[i], pick = cell.querySelector('.pick');
      const entry = open.find(x => x.card === id);
      pick.setAttribute('aria-pressed', mine.includes(id));
      pick.setAttribute('aria-label', `第 ${i + 1} 张，${XZScenes[id].alt}${mine.includes(id) ? '，你选过' : ''}${entry ? `，${names(entry.who)}选了` : ''}`);
      cell.classList.toggle('open', !!entry);
      cell.classList.toggle('lone', !!entry && entry.who.length === 1);
      cell.classList.toggle('both', !!entry && entry.who.length === 2);
      cell.classList.toggle('fresh', fresh && last.card === id);
      cell.classList.toggle('last', !!last && last.card === id);
      cell.querySelector('.hits')?.remove();
      if (entry) pick.insertAdjacentHTML('beforeend', `<span class="hits" aria-hidden="true">${entry.who.map(badge).join('')}${entry.bets.length ? `<i class="fell">${'押'.repeat(entry.bets.length)}</i>` : ''}</span>`);
    });
    if (fresh) {
      chime({ fell: last.who.length === 1, who: last.bets.length ? [0, 1] : [0, 1, 2] });
      if (last.points) flyStars(last.card, Array(last.points).fill($('count')));
    }
    hint(!last && far() ? '打勾的是你选的。看看朋友想到一处没有' : !last ? '都选好了。把手机放在中间，两个人一起看' : describePair(last) + (done ? '。都揭开了' : ''));
    if (!done) button('second', '直接看结果');
    button('action', done ? '看这轮的默契' : last ? '揭下一张' : far() ? '揭晓' : '一起揭晓');
  }

  function renderPairPreview() {
    const id = now().topic.cards[previewAt], entry = XZPair.open(now()).find(x => x.card === id);
    $('previewArt').innerHTML = XZArt(id);
    $('previewCaption').textContent = `${previewAt + 1} / 9　${entry ? describePair(entry) : XZScenes[id].alt}`;
    $('previewPick').textContent = entry ? '已揭开' : G.stage(game) === 'scored' ? '你们都没选' : '还没揭开';
    $('previewPick').setAttribute('aria-disabled', true);
  }

  /* 话头：同一局里同一张图从同一句开始，以前的局里见过的就换一句打头 */
  let shownKey = '', shownMap = {};
  function shownBefore(card) {
    const who = mateNow() || XZRecord.carry(book, game), key = `${game.id}|${who}|${book.games.length}`;
    if (key !== shownKey) [shownKey, shownMap] = [key, XZRecord.shown(book, game, who)];
    return shownMap[card];
  }
  const asks = (x, table) => XZTalk.questions(x, { word: table.topic.word, seed: game.seed, names: [0, 1].map(seatName), me: far() ? game.far.me : null, past: shownBefore(x.card) });

  /* 图片墙：上面是两人都选的，下面左右各是一个人的世界。live 是刚揭晓的这轮，点图可以放大了聊。 */
  function pairReport(table, live) {
    const all = XZPair.pages(table), both = all.filter(x => x.points), lone = all.filter(x => !x.points);
    const tile = x => {
      const kept = table.keep === x.card;
      const note = x.points ? `${x.bets.length === 2 ? '都押中' : x.bets.length ? `${names(x.bets)}押中` : ''} ＋${x.points}` : kept ? '✓ 已收下' : x.bets.length ? '押了它' : '';
      const body = `${XZArt(x.card)}${note ? `<span class="tag">${note}</span>` : ''}`;
      return live ? `<button type="button" class="tile${kept ? ' kept' : ''}" data-talk="${x.card}" aria-label="${describePair(x, table)}${kept ? '，已收下' : ''}。放大了聊">${body}</button>`
        : `<div class="tile${kept ? ' kept' : ''}" role="img" aria-label="${describePair(x, table)}">${body}</div>`;
    };
    const first = lone.find(x => x.bets.length) || lone[0] || both[0];
    const worlds = [...(far() ? [game.far.me, 1 - game.far.me] : [0, 1])].map(s => {
      const own = lone.filter(x => x.who[0] === s);
      return `<section><h2>${badge(s)} ${seatName(s)}的世界</h2><div class="wall ${own.length > 2 ? 'w2' : 'w1'}">${own.map(tile).join('')}</div></section>`;
    }).join('');
    return `<h2>心有灵犀${both.length ? `<small>${both.length} 张</small>` : ''}</h2>${both.length ? `<div class="wall ${['', 'solo', 'w2', 'w3', 'w2'][both.length]}">${both.map(tile).join('')}</div>` : '<p class="soft">这轮没有重合。下面这些图正好聊聊。</p>'}`
      + (live ? `<button type="button" class="opener" data-talk="${first.card}">${XZArt(first.card)}<span><b>${asks(first, table)[0]}</b>点开，看着大图聊</span></button>` : '')
      + (lone.length ? `<div class="worlds">${worlds}</div>${live ? `<p class="soft">哪张都能点开聊。${far() ? '只有一个人选的，可以收下一张作纪念，不计分，只留在你这边。' : '只有一个人选的，聊过后可以一起收下一张，作纪念，不计分。'}</p>` : ''}` : '');
  }

  /* 放大了聊：大图、一个问题，可以换着问 */
  let chatting = null, askAt = 0;
  const chatCard = () => XZPair.pages(now()).find(x => x.card === chatting);
  function openChat(card) {
    chatting = card;
    askAt = 0;
    renderChat();
    open($('chat'));
  }
  function renderChat() {
    const x = chatCard(), list = asks(x, now()), kept = now().keep === x.card;
    $('chatWord').textContent = now().topic.word;
    $('chatArt').innerHTML = XZArt(x.card);
    $('chatWho').innerHTML = `${x.who.map(badge).join('')} ${describePair(x)}`;
    $('chatAsk').textContent = list[askAt % list.length];
    $('chatKeep').textContent = x.points ? '聊好了' : kept ? '✓ 已收下，点此放回' : '收下这张';
    if (x.points) $('chatKeep').removeAttribute('aria-pressed'); else $('chatKeep').setAttribute('aria-pressed', kept);
  }
  $('chatNext').addEventListener('click', () => { askAt++; renderChat(); });
  $('chatClose').addEventListener('click', () => $('chat').close());
  $('chatKeep').addEventListener('click', () => {
    if (chatCard().points) return $('chat').close();
    act({ type: 'keep', card: chatting });
    render();
    renderChat();
  });
  $('chat').addEventListener('close', () => {
    settle();
    $('result').querySelector(`.tile[data-talk="${chatting}"]`)?.focus({ preventScroll: true });
  });

  /* 让分数有个参照：两个人都闭着眼选会得多少 */
  function luckLine(sum) {
    const mean = Math.round(XZPair.LUCK), of = XZPair.odds(sum) * 100;
    const base = `两人都闭着眼选，平均约 ${mean} 分`;
    return sum <= mean ? `${base}。` : `${base}；能到 ${sum} 分的，一百对里${of < 1 ? '不到一对' : `约 ${Math.round(of)} 对`}。`;
  }

  /* 某人多半从哪儿想起，举一张图作证。name 已带好标记 */
  const leanRow = (read, name) => {
    const { head, count, why } = XZLean.say(read);
    return `<li>${count ? XZArt(read.proof.card) : ''}<div><b>${name}${head}</b>${count ? `<span>${count}。</span><span>${why}。</span>` : ''}</div></li>`;
  };
  function leanBox() {
    const both = XZLean.ofGame(game), line = XZLean.together(both);
    const rows = (far() ? [game.far.me, 1 - game.far.me] : [0, 1]).map(s => leanRow(both[s], `${badge(s)} ${seatName(s)}`)).join('');
    return `<section id="lean"><h2>这局各从哪儿想起</h2><ul class="lean">${rows}</ul><p class="soft">${line}只按这四轮和画上的标注粗算，换几个词可能就不一样。</p>${leanMore()}</section>`;
  }
  /* 和同一个人玩过几局，可以去图鉴里合起来看 */
  function leanMore() {
    const who = mateNow(), n = who ? XZRecord.together(matesOf(who)).count : 0;
    return `<div id="leanMore">${n > 1 ? `<button type="button" class="quiet" data-ours="lean">和${esc(who)}的 ${n} 局合起来看</button>` : ''}</div>`;
  }

  function renderPairResult(at) {
    const table = now(), box = $('result');
    const key = `${game.id}.${game.rounds.length}.${at}`, again = box.dataset.key === key, top = box.scrollTop;
    const sum = XZPair.total(game);
    if (at === 'final') {
      hint(`四轮共 ${sum} 分，满分 ${XZPair.MOST} 分`);
      const reply = far() && game.far.hands.length === 1;
      button('second', !far() ? '同题重玩' : reply ? '我来出一局' : '回首页');
      button('action', !far() ? '换题再来' : reply ? '把结果发回去' : '再出一局');
      if (again) return;
      if (far()) rememberSent(XZPair.letter(game));
      const album = game.rounds.map(t => {
        const both = XZPair.pages(t).filter(x => x.points);
        const cards = both.map(x => `<figure>${XZArt(x.card)}<figcaption>${x.bets.length === 2 ? '都押了' : x.bets.length ? `${names(x.bets)}押中` : '都选了'}</figcaption></figure>`).join('') +
          (t.keep ? `<figure class="kept">${XZArt(t.keep)}<figcaption>聊来的</figcaption></figure>` : '');
        return `<section class="leaf"><h3>${t.topic.word}<small>${XZPair.points(t)} 分</small></h3>${cards ? `<div>${cards}</div>` : '<p class="soft">这一页还空着</p>'}</section>`;
      }).join('');
      const found = game.rounds.flatMap(t => XZPair.pages(t).filter(x => x.points));
      const hit = found.reduce((n, x) => n + x.bets.length, 0);
      box.innerHTML = `<div class="crest"><b>${XZPair.title(sum)}</b><p>${found.length} 张想到一处，八次押图中了 ${hit} 次。</p><p class="soft">${luckLine(sum)}</p>${filedLine()}</div>${matesBox()}${reply ? farShare('朋友还没看到结果。把链接发回去，对方点开就能看。') : ''}${album}${leanBox()}
        <h2>逐轮回看</h2>${game.rounds.map((t, i) => `<details><summary>第 ${i + 1} 轮 <b>${t.topic.word}</b> ${XZPair.points(t)} 分</summary>${pairReport(t)}</details>`).join('')}
        ${far() ? '' : '<div class="share"><p>发给另一对朋友，看谁更合拍。</p><button type="button" id="share">复制这局的链接</button><input id="shareUrl" readonly aria-label="这局的链接" hidden></div>'}`;
    } else {
      const both = XZPair.pages(table).filter(x => x.points);
      hint(both.length ? `${both.length} 张想到一处，这轮得 ${XZPair.points(table)} 分` : '这轮没有想到一处');
      button('action', game.rounds.length < XZPair.ROUNDS ? `${far() && game.far.hands.length === 2 ? '看' : '开始'}第 ${game.rounds.length + 1} 轮` : '看我们的图鉴');
      box.innerHTML = pairReport(table, true) + (game.rounds.length > 1 ? `<p class="sofar">前 ${game.rounds.length} 轮合计 ${sum} 分</p>` : '');
    }
    box.dataset.key = key;
    box.scrollTop = again ? top : 0;
  }

  /* ---- 和谁玩的、做成图片 ---- */

  const esc = t => t.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const dateOf = at => { const d = new Date(parseInt(at, 36)); return Number.isNaN(d.getTime()) ? '' : `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`; };
  /* 这局在战绩里的那一条；同题重玩的不另记，就没有 */
  const entryNow = () => XZRecord.find(book, game);
  const mateNow = () => entryNow()?.who || '';
  const matesOf = who => XZRecord.mates(book).find(m => m.who === who);
  /* 总结里的一块：做图片、写名字、翻两人图鉴 */
  function matesBox() {
    const entry = entryNow(), who = mateNow(), got = entry && matesOf(who).cards.length;
    return `<div class="share" id="matesBox"><button type="button" id="posterOpen">做成图片，发给朋友</button>${entry ? `<p>${who ? `这局记在“${esc(who)}”名下，` : '还没写和谁玩的，'}两人图鉴里一起收了 ${got} 张。${who && !far() ? seatLine(entry) : ''}</p>
      <div class="pairup"><button type="button" data-mate>${who ? '换个名字' : '写上名字'}</button><button type="button" data-ours>翻两人图鉴</button></div>` : '<p>这一题以前记过，两人图鉴里不重复收。</p>'}</div>`;
  }

  /* 两人对战的总榜：写上和谁玩的，几局合起来看 */
  function duelBox() {
    if (!duo() || pair()) return '';
    const entry = entryNow(), who = mateNow(), n = who ? XZDuels.read(matesOf(who).duels).count : 0;
    return `<div class="share" id="duelBox">${entry ? `<p>${who ? `这局记在“${esc(who)}”名下。${seatLine(entry)}` : '写上和谁玩的，几局对战就能合起来看。'}</p>
      <div class="pairup"><button type="button" data-mate>${who ? '换名字或席位' : '写上名字'}</button>${who ? `<button type="button" data-ours="duel">${n > 1 ? `${n} 局合起来看` : '翻两人图鉴'}</button>` : ''}</div>` : '<p>这一题以前记过，不重复计。</p>'}</div>`;
  }

  const seatLine = g => SEATS.includes(g.me) ? `你坐${'甲乙'[g.me]}席。` : '还没说你坐哪一席。';
  /* 面板问的是哪一处：{ key } 是一局，{ from } 是把一个人名下的全部改名 */
  let naming = null, mySeat = null;   // mySeat：坐在一起的这局里，手机主人坐哪一席
  function openMate(target) {
    naming = target;
    readBook();
    const old = target.key ? mateNow() : target.from, known = XZRecord.mates(book).map(m => m.who).filter(w => w && w !== old);
    $('mateTitle').textContent = target.key ? '这局和谁玩的' : old ? `给“${old}”改名` : '没写名字的都记给谁';
    $('mateNote').textContent = `${target.key ? (pair() ? '同一个人的图收在一起。' : '同一个人的对战合起来算。') : '改成已有的名字，两份就并到一起。'}名字只留在这部手机、你做的图片和备份文字里。`;
    mySeat = target.key ? entryNow()?.me ?? null : null;
    $('mateSeat').hidden = !target.key || far();
    showSeat();
    $('mateList').hidden = !known.length;
    $('mateList').innerHTML = known.map(w => `<button type="button">${esc(w)}</button>`).join('');
    $('mateName').value = old;
    $('mateSave').textContent = '记下';
    open($('mate'));
    if (!known.length) $('mateName').focus();
  }
  function showSeat() {
    for (const b of $('mateSeat').querySelectorAll('button')) b.setAttribute('aria-pressed', Number(b.dataset.seat) === mySeat);
  }
  $('mateSeat').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    mySeat = mySeat === Number(b.dataset.seat) ? null : Number(b.dataset.seat);
    showSeat();
  });
  function nameMate(text) {
    readBook();
    const who = XZRecord.nameOf(text);
    book = naming.key ? XZRecord.seat(XZRecord.assign(book, naming.key, who), naming.key, mySeat) : XZRecord.rename(book, naming.from, who);
    writeBook();
    $('mate').close();
    if ($('album').open) { shelfMate = who; renderAlbum(); }
    refreshMates();
    if ($('poster').open) drawPoster();
  }
  /* 图鉴或面板里改过名字、席位，背后总结页的说法跟着改 */
  function refreshMates() {
    if ($('matesBox')) $('matesBox').outerHTML = matesBox();
    if ($('duelBox')) $('duelBox').outerHTML = duelBox();
    if ($('leanMore')) $('leanMore').outerHTML = leanMore();
  }
  $('mateForm').addEventListener('submit', e => { e.preventDefault(); nameMate($('mateName').value); });
  $('mateList').addEventListener('click', e => { if (e.target.closest('button')) nameMate(e.target.textContent); });
  $('mateBack').addEventListener('click', () => $('mate').close());

  /* 微信里不能下载文件，只能长按图片，所以始终给出真正的图片，按钮只是更快的办法 */
  const inWechat = /MicroMessenger/i.test(navigator.userAgent);
  let posterFile = null, posterNo = 0;
  function openPoster() {
    readBook();
    open($('poster'));
    drawPoster();
  }
  const soloTitle = () => daily() ? `${XZDaily.label(game.seed)}，每日一题第 ${XZDaily.no(game.seed)} 期`
    : `${themeNow() >= 0 ? `主题“${XZThemes[themeNow()].name}”，` : ''}${XZAI.LEVELS[game.level].name}难度${game.rush ? '，可抢先一次' : ''}`;
  async function drawPoster() {
    const mine = ++posterNo, solo = !pair(), who = solo ? '' : mateNow(), web = /^https?:/.test(location.protocol);
    $('posterTitle').textContent = solo ? '成绩图片' : '默契图片';
    posterFile = null;
    $('posterArt').innerHTML = '';
    $('posterNote').textContent = '正在画…';
    $('posterWho').hidden = solo || !entryNow();
    $('posterWho').textContent = who ? '换名字' : '写名字';
    $('posterSave').hidden = $('posterSend').hidden = true;
    try {
      const result = solo && myResult();
      const card = solo ? XZCard.score(game, { result, title: soloTitle(), day: daily() ? '' : dateOf(game.id), url: web ? sameUrl() : '' })
        : XZCard.build(game, { who, day: dateOf(entryNow()?.at || game.id), url: web ? base() : '' });
      const art = new Image();
      art.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(card.svg)}`;
      await art.decode();
      const canvas = document.createElement('canvas');
      canvas.width = card.width;
      canvas.height = card.height;
      canvas.getContext('2d').drawImage(art, 0, 0, card.width, card.height);
      /* 当场转好。toBlob 要等浏览器空下来才做，点完按钮可能迟迟没有图 */
      const url = canvas.toDataURL('image/png');
      if (!url.startsWith('data:image/png')) throw new Error('画不出来');
      const bytes = Uint8Array.from(atob(url.split(',')[1]), c => c.charCodeAt(0));
      if (mine !== posterNo || !$('poster').open) return;
      posterFile = new File([bytes], `心照图鉴-${solo ? '成绩' : '默契'}.png`, { type: 'image/png' });
      const img = new Image();
      img.src = url;
      img.alt = solo ? `成绩图片：${soloTitle()}，${result.score} 星，四席里第 ${result.rank} 名，各轮 ${result.each.join('、')} 星` : `默契图片：${who ? `我和${who}` : '我们俩'}，${XZPair.title(XZPair.total(game))}，${XZPair.total(game)} 分，放了 ${card.count} 张图`;
      $('posterArt').append(img);
      const canSend = !!navigator.canShare?.({ files: [posterFile] });
      $('posterSend').hidden = !canSend;
      $('posterSave').hidden = inWechat;
      $('posterSave').classList.toggle('primary', !canSend);
      $('posterNote').textContent = `${canSend || !inWechat ? '也可以长按图片保存或转发。' : '长按图片，就能保存或发给朋友。'}${!solo ? '图里露出了词和图，想请人做同一题，就先别发。' : card.coded ? '图里没有这局的词和图，扫码玩的是同一局。' : '图里没有这局的词和图。'}`;
    } catch {
      if (mine === posterNo) $('posterNote').textContent = '这个浏览器画不出图片，可以截屏发给朋友';
    }
  }
  $('posterWho').addEventListener('click', () => openMate({ key: entryNow().key }));
  $('posterSave').addEventListener('click', () => {
    if (!posterFile) return;
    const a = document.createElement('a'), url = URL.createObjectURL(posterFile);
    a.href = url;
    a.download = posterFile.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  });
  $('posterSend').addEventListener('click', () => {
    if (posterFile) navigator.share({ files: [posterFile] }).catch(e => { if (e.name !== 'AbortError') $('posterNote').textContent = '没能发出去，请长按图片保存或转发'; });
  });
  $('posterClose').addEventListener('click', () => $('poster').close());
  $('poster').addEventListener('close', () => { posterNo++; posterFile = null; $('posterArt').innerHTML = ''; settle(); });
  $('mate').addEventListener('close', settle);

  /* ---- 异地默契：寄出邀请与回信 ---- */

  const farShare = text => `<div class="share"><p>${text}</p>${navigator.share ? '<button type="button" id="farSend">用微信等应用发送</button>' : ''}<input id="shareUrl" readonly aria-label="要发给朋友的链接" value="${farUrl()}"></div>`;
  const farUrl = () => `${base()}?far=${XZPair.letter(game)}`;
  const farText = () => XZPair.hosting(game) ? `【心照图鉴】我选好了四轮图，看看你和我想到一处的有几张：${farUrl()}`
    : `【心照图鉴】我选完了，我们一共 ${XZPair.total(game)} 分，“${XZPair.title(XZPair.total(game))}”。点开看是哪几张：${farUrl()}`;
  const outText = () => daily() ? dayText(dayReport()) : farText();
  async function sendOut() {
    try {
      await navigator.clipboard.writeText(outText());
      say('已复制，去粘贴给朋友');
    } catch {
      say('没能自动复制，请长按页面里的内容复制', true);
    }
    const at = $('result').scrollTop;
    render();
    $('result').scrollTop = at;
    if (notice.warn) { $('shareUrl').scrollIntoView({ block: 'center' }); $('shareUrl').focus(); $('shareUrl').select(); }
  }

  function renderSent() {
    hint('四轮都选好了，把邀请发给朋友');
    button('second', '回首页');
    button('action', '复制邀请');
    const key = `${game.id}.sent`;
    if ($('result').dataset.key === key) return;
    rememberSent(XZPair.letter(game));
    $('result').dataset.key = key;
    $('result').innerHTML = farShare('朋友点开后，会选同样的四轮，选完再把结果链接发回给你。') +
      `<p class="note">不用守着这一页，可以先去玩别的。朋友发回的链接里带着你们两人的选图，点开就能看。</p><h2>你选的图</h2>` +
      game.rounds.map(({ topic, sealed }) => `<section class="leaf"><h3>${topic.word}</h3><div>${topic.cards.filter(c => sealed[0].picks.includes(c))
        .map(c => `<figure>${XZArt(c)}<figcaption>${sealed[0].bet === c ? '押' : ''}</figcaption></figure>`).join('')}</div></section>`).join('');
    $('result').scrollTop = 0;
  }

  /* ---- 我的图鉴 ---- */

  let leafing = -1;         // 图鉴正翻到哪个主题，-1 是全部
  let ours = false, shelfMate = null;   // 是否在翻两人图鉴；翻的是和谁的那份
  function openAlbum(at = -1, mate = null, spot = '') {
    leafing = at;
    ours = mate !== null;
    shelfMate = mate;
    readBook();
    renderAlbum();
    resetBackup();
    open($('album'));
    $('albumBody').scrollTop = 0;
    if (spot) $(spot).scrollIntoView();
  }
  function renderAlbum() {
    const rows = XZRecord.summary(book, leafing), cards = Object.keys(XZFeatures), got = Object.keys(book.album).length;
    const mates = XZRecord.mates(book);
    $('albumCount').textContent = collected();
    $('oursCount').textContent = new Set(mates.flatMap(m => m.cards.map(c => c.card))).size || '';
    $('bookMine').setAttribute('aria-pressed', !ours);
    $('bookOurs').setAttribute('aria-pressed', ours);
    $('mateRename').hidden = $('albumTabs').hidden = true;
    $('rivalJump').hidden = true;
    $('albumLean').innerHTML = '';
    $('albumClear').hidden = !book.games.length && !got;
    $('albumClear').textContent = '清空战绩与图鉴';
    $('albumClear').dataset.sure = '';
    if (ours) return renderOurs(mates);
    $('albumTabs').hidden = false;
    $('albumNote').textContent = got ? '点一张图，看它对上过哪些词。' : '和别人想到一处的图会收在这里。走完一局就能收进第一批。';
    $('albumTabs').innerHTML = [{ name: '全部' }, ...XZThemes].map((t, i) => `<button type="button" data-shelf="${i - 1}" aria-pressed="${i - 1 === leafing}">${t.name}</button>`).join('');
    $('albumGrid').className = leafing < 0 ? 'albumgrid' : 'albumwords';
    $('albumRecord').textContent = leafing < 0 ? '战绩' : `“${XZThemes[leafing].name}”的战绩`;
    if (leafing >= 0) $('albumGrid').innerHTML = wordShelf();
    else $('albumGrid').innerHTML = cards.sort((a, b) => !book.album[a] - !book.album[b]).map((c, i) => book.album[c]
      ? `<button type="button" data-leaf="${c}" aria-label="${XZScenes[c].alt}">${XZArt(c)}</button>` : `<span role="img" aria-label="第 ${i + 1} 格，还没收到">${i + 1}</span>`).join('');
    $('albumLean').innerHTML = rivalsOver();
    $('rivalJump').hidden = !$('albumLean').querySelector('.lean');
    $('albumRows').innerHTML = rows.map(r => `<li><b>${r.name}</b><span>${r.count} 局。${r.text}</span></li>`).join('') || `<li><span>${leafing < 0 ? '还没有走完的牌局。' : '还没有走完这个主题的牌局。'}</span></li>`;
  }
  /* 单人局合起来看：和三位对手各想到一处几张、哪类词得星多、自己从哪儿想起。翻到某个主题时，只算那九个词，得星按词列 */
  function rivalsOver() {
    const theme = XZThemes[leafing], sum = XZRivals.read(book, theme?.words), n = sum.count;
    if (!n && !sum.unknown) return '';
    const head = `<h2>和三位对手</h2>`, old = sum.unknown ? `有 ${sum.unknown} 局是以前走完的，没记下选图，不算在内。` : '';
    if (n < 2) return `${head}<p class="note">${theme && XZRivals.read(book).count > 1 ? '这类词再多玩一两局，就能合起来看。' : '一个人再走完一两局，就能看出你和谁更常想到一处。'}${old}</p>`;
    const rows = sum.bots.slice().sort((a, b) => b.same - a.same).map(b => {
      const only = b.only.slice().reverse(), kinds = [...new Map(only.map(x => [x.card, x])).values()].slice(0, 4);
      return `<li><div><b><i class="badge s${b.seat}">${XZSeats.solo[b.seat].mark}</i> ${XZSeats.solo[b.seat].name}${b.seat === sum.closest ? '<em>最合拍</em>' : ''}</b>
        <span>你选的 ${sum.picks} 张里，${b.same} 张和${XZSeats.solo[b.seat].name}想到一处；闭着眼选约 ${Math.round(b.luck)} 张。${b.soft ? `${XZSeats.solo[b.seat].name}为${XZAI.SOFT[b.seat].name}心软过 ${b.soft} 次。` : ''}</span>
        ${only.length ? `<span>${only.length} 张只有你们俩想到${kinds.length < only.length ? '，最近的' : ''}：</span><span class="pairs">${kinds.map(x => `<i>${XZArt(x.card)}${x.word}</i>`).join('')}</span>` : ''}</div></li>`;
    }).join('');
    const me = XZLean.read(sum.rounds), like = me.group && [1, 2, 3].find(s => XZAI.favourite(s) === me.group);
    return `${head}<p class="note">${theme ? `“${theme.name}”的 ${sum.rounds.length} 轮` : `最近 ${n} 局、${sum.rounds.length} 轮`}合起来算，三档难度都在内。${sum.closest ? '' : '还看不出和谁最合拍。'}</p><ul class="lean">${rows}</ul>
      <h2>你多半从哪儿想起</h2><ul class="lean">${leanRow(me, '<i class="badge s0">你</i> 你')}</ul><p class="note">${like ? `${XZSeats.solo[like].name}看重的也是${XZAI.favours(like)}。` : ''}只按选过的图和画上的标注粗算。</p>
      <h2>哪${theme ? '个' : '类'}词得星多</h2><ul class="albumrows stars">${sum.stars.map(s => `<li><b>${s.name}</b><span>平均每轮 ${s.mean.toFixed(1)} 星，${s.rounds} 轮</span></li>`).join('')}</ul>${old && `<p class="note">${old}</p>`}`;
  }
  $('rivalJump').addEventListener('click', () => $('albumLean').scrollIntoView());
  /* 两人图鉴：每个人一份，收两个人一起想到的图 */
  const mateLabel = who => who ? `和${who}` : '没写名字';
  function renderOurs(mates) {
    const m = mates.find(x => x.who === shelfMate) || mates[0];
    shelfMate = m?.who ?? null;
    $('albumGrid').className = 'albumgrid';
    $('albumGrid').innerHTML = $('albumRows').innerHTML = $('albumTabs').innerHTML = '';
    if (!m) {
      $('albumNote').textContent = '和朋友走完一局两人默契，一起想到的图会收在这里，每个人单独一份。两人对战写上名字，战绩也按人记在这里。';
      $('albumRecord').textContent = '';
      return;
    }
    $('albumTabs').hidden = mates.length < 2;
    $('albumTabs').innerHTML = mates.map((x, i) => `<button type="button" data-with="${i}" aria-pressed="${x === m}">${esc(mateLabel(x.who))}</button>`).join('');
    $('albumNote').textContent = !m.games.length ? '你们还没玩过两人默契。默契局里一起想到的图，会收在这里。' : m.cards.length ? '点一张图，看它是哪天、为哪个词想到一处的。' : m.blank ? '以前走完的局没记下是哪几张，再玩一局就开始收。' : '还没有一起想到的图。';
    $('albumGrid').innerHTML = m.cards.map(({ card }) => `<button type="button" data-ours="${card}" aria-label="${XZScenes[card].alt}">${XZArt(card)}</button>`).join('');
    const scores = m.games.map(g => g.score), best = XZRecord.closest(m), luck = (XZPair.PICKS ** 2 / 9).toFixed(1);
    $('albumLean').innerHTML = (m.games.length ? leanOver(m) : '') + duelOver(m);
    $('mateRename').hidden = false;
    $('mateRename').textContent = m.who ? '改名或并到别人名下' : '给这些局写上名字';
    if (!m.games.length) return void ($('albumRecord').textContent = '');
    $('albumRecord').textContent = m.who ? `和${m.who}的 ${m.games.length} 局默契` : `没写名字的 ${m.games.length} 局`;
    $('albumRows').innerHTML = `<li><b>一起想到 ${m.cards.length} 张不同的图</b><span>最高 ${Math.max(...scores)} 分，平均 ${Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)} 分${m.blank ? `。其中 ${m.blank} 局是以前走完的，没记下是哪几张` : ''}</span></li>`
      + (best ? `<li><b>最合拍的是“${best.name}”</b><span>平均每轮 ${best.mean.toFixed(1)} 张想到一处；两人都闭着眼选，约 ${luck} 张</span></li>` : '')
      + m.games.slice().reverse().filter((g, i) => i < 10 || unseated(g)).map(g => `<li><b>${g.score} 分，${XZPair.title(g.score)}</b><span>${[g.at && dateOf(g.at), g.kind === 'far' ? '异地' : '坐在一起', g.met?.map(r => r.w).join('、')].filter(Boolean).join('，')}</span>${seatChip(g)}</li>`).join('')
      + (m.games.length > 10 ? '<li><span>只列最近 10 局，图和分数都按全部算。</span></li>' : '');
  }
  /* 坐在一起、写了名字、记下了选图的局，才用得着问坐哪一席 */
  const canSeat = g => !!g.who && (g.kind === 'duo' ? !!XZDuels.rounds(g) : g.kind === 'pair' && !!XZRecord.hands(g));
  const unseated = g => canSeat(g) && !SEATS.includes(g.me);
  /* 几局合起来看：两人各从哪儿想起，各押中几次 */
  function leanOver(m) {
    const sum = XZRecord.together(m), who = esc(m.who), n = sum.count;
    if (!m.who) return m.games.some(XZRecord.hands) ? '<h2>各从哪儿想起</h2><p class="note">写上名字、说好你坐哪一席，就能把几局合起来看。</p>' : '';
    const left = [sum.unseated && `有 ${sum.unseated} 局还没说你坐哪一席，在下面那一局里点一下就能补上`, sum.unknown && `${sum.unknown} 局是以前走完的，没记下选图`].filter(Boolean).join('；');
    if (n < 2) return `<h2>各从哪儿想起</h2><p class="note">${n || !sum.unseated ? '再走完一两局，就能把几局合起来看。' : ''}${left && `${left}。`}</p>`;
    const both = sum.rounds.map(r => XZLean.read(r)), bets = n * XZPair.ROUNDS;
    return `<h2>${n} 局合起来，各从哪儿想起</h2><ul class="lean">${leanRow(both[0], '<i class="badge s0">你</i> 你')}${leanRow(both[1], `<i class="badge s1">友</i> ${who}`)}</ul>
      <p class="note">${XZLean.together(both)}只按选过的图和画上的标注粗算。</p>
      <ul class="albumrows"><li><b>各押 ${bets} 次：你押中 ${sum.hits[0]} 次，${who}押中 ${sum.hits[1]} 次</b><span>押中，就是押的那张对方也选了。闭着眼押，约中 ${Math.round(bets * XZPair.PICKS / 9)} 次</span></li></ul>${left && `<p class="note">${left}。</p>`}`;
  }
  /* 和同一个人的几局对战：输赢、星数、只有两人想到的图，再逐局列出，点一下补上或改席位 */
  const seatChip = g => canSeat(g) ? `<button type="button" data-reseat="${esc(g.key)}">${seatLine(g).slice(0, -1)}<i>${unseated(g) ? '点一下补上' : '点一下改'}</i></button>` : '';
  function duelOver(m) {
    const games = m.duels, sum = XZDuels.read(games), who = esc(m.who), n = sum.count;
    if (!games.length) return '';
    const left = [sum.unseated && `有 ${sum.unseated} 局还没说你坐哪一席，在下面点一下就能补上`, sum.unknown && `${sum.unknown} 局没记下选图`].filter(Boolean).join('；');
    const mean = i => (sum.stars[i] / n).toFixed(1), only = sum.only.slice().reverse(), kinds = [...new Map(only.map(x => [x.card, x])).values()].slice(0, 4);
    const leans = n > 1 ? sum.rounds.map(XZLean.read) : [];
    const [a, b] = sum.wins, score = !n ? '' : `<ul class="lean"><li><div><b>${a === b ? `${a} 比 ${b}，不分上下` : a > b ? `你 ${a} 比 ${b} 领先` : `${who} ${b} 比 ${a} 领先`}</b>
      <span>${sum.ties ? `另有 ${sum.ties} 局打平。` : ''}平均每局，你 ${mean(0)} 星，${who} ${mean(1)} 星。</span></div></li>
      <li><div><b>${sum.both} 张图想到一处</b><span>你共选 ${sum.picks[0]} 张，${who}共选 ${sum.picks[1]} 张；闭着眼选，约 ${Math.round(sum.luck)} 张会碰上。</span>
      ${only.length ? `<span>${only.length} 张只有你们俩想到${kinds.length < only.length ? '，最近的' : ''}：</span><span class="pairs">${kinds.map(x => `<i>${XZArt(x.card)}${x.word}</i>`).join('')}</span>` : ''}</div></li>
      ${leans.map((r, i) => !r.group ? '' : leanRow(r, i ? `<i class="badge s1">友</i> ${who}` : '<i class="badge s0">你</i> 你')).join('')}</ul>`;
    const rows = games.slice().reverse().filter((g, i) => i < 10 || unseated(g)).map(g => {
      const list = XZDuels.rounds(g), [x, y] = (g.each || []).map(e => e.reduce((p, q) => p + q));
      const [, , , rush] = g.key.split('|'), known = SEATS.includes(g.me);
      const head = !list ? `${g.won ? `${'甲乙'[g.won - 1]}胜` : '平局'}，最高 ${g.score} 星` : known ? `你 ${g.me ? y : x} 星，${who} ${g.me ? x : y} 星` : `甲 ${x} 星，乙 ${y} 星`;
      return `<li><b>${head}</b><span>${[g.at && dateOf(g.at), rush && '可抢先', list?.map(r => r.word).join('、')].filter(Boolean).join('，')}</span>${seatChip(g)}</li>`;
    }).join('');
    return `<section id="albumDuel"><h2>和${who}的 ${games.length} 局对战</h2>${score}${left && `<p class="note">${left}。</p>`}${leans.some(r => r.group) ? '<p class="note">从哪儿想起，只按选过的图和画上的标注粗算。</p>' : ''}
      <ul class="albumrows">${rows}${games.length > 10 ? `<li><span>逐局只列最近 10 局，上面按最近 ${XZDuels.LOOK} 局算。</span></li>` : ''}</ul></section>`;
  }
  $('albumBody').addEventListener('click', e => {
    const b = e.target.closest('[data-reseat]');
    if (!b) return;
    readBook();
    const key = b.dataset.reseat, top = b.getBoundingClientRect().top, g = book.games.find(x => x.key === key);
    if (!g) return renderAlbum();
    book = XZRecord.seat(book, key, g.me === 0 ? 1 : 0);
    writeBook();
    renderAlbum();
    refreshMates();
    /* 上面那段长短会变，让手指下的按钮留在原处 */
    const now = [...$('albumBody').querySelectorAll('[data-reseat]')].find(x => x.dataset.reseat === key);
    if (now) { $('albumBody').scrollTop += now.getBoundingClientRect().top - top; now.focus({ preventScroll: true }); }
  });
  $('mateRename').addEventListener('click', () => openMate({ from: shelfMate }));
  for (const [id, on] of [['bookMine', false], ['bookOurs', true]]) $(id).addEventListener('click', () => {
    ours = on;
    renderAlbum();
    $('albumBody').scrollTop = 0;
  });

  /* 按词翻看：收得多的词在前，一张没有的并成一行 */
  function wordShelf() {
    const all = XZRecord.byWord(book, XZThemes[leafing].words), met = all.filter(w => w.cards.length).sort((a, b) => b.cards.length - a.cards.length);
    const rest = all.filter(w => !w.cards.length).map(w => w.word);
    return `<p class="note">${rest.length ? `九个词对上了 ${met.length} 个。别的主题和每日一题里遇到这些词，也算。` : '九个词全都对上过了。'}</p>`
      + met.map(w => `<section><h3>${w.word}<span>${w.cards.length} 张</span></h3><div class="albumgrid">${w.cards.map(c =>
        `<button type="button" data-leaf="${c}" aria-label="${XZScenes[c].alt}">${XZArt(c)}</button>`).join('')}</div></section>`).join('')
      + (rest.length ? `<section><h3>还没对上</h3><p class="rest">${rest.join('、')}</p></section>` : '');
  }
  $('albumTabs').addEventListener('click', e => {
    const m = e.target.closest('[data-with]');
    if (m) {
      shelfMate = XZRecord.mates(book)[m.dataset.with].who;
      renderAlbum();
      $('albumBody').scrollTop = 0;
      return $('albumTabs').querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
    }
    const b = e.target.closest('[data-shelf]');
    if (!b) return;
    leafing = Number(b.dataset.shelf);
    renderAlbum();
    $('albumBody').scrollTop = 0;
    $('albumTabs').querySelector(`[data-shelf="${leafing}"]`).focus({ preventScroll: true });
  });
  $('albumGrid').addEventListener('click', e => {
    const b = e.target.closest('[data-leaf], [data-ours]');
    if (!b) return;
    for (const x of $('albumGrid').querySelectorAll('button')) x.setAttribute('aria-pressed', x === b);
    if (b.dataset.ours) {
      const { times } = matesOf(shelfMate).cards.find(c => c.card === b.dataset.ours);
      $('albumNote').textContent = `${XZScenes[b.dataset.ours].alt}。${times.map(t => `${dateOf(t.at)}，为“${t.word}”想到一处`).join('；')}`;
      return;
    }
    $('albumNote').textContent = `${XZScenes[b.dataset.leaf].alt}。对上过：${book.album[b.dataset.leaf].join('、')}`;
  });
  $('albumClear').addEventListener('click', e => {
    if (!e.target.dataset.sure) {
      e.target.dataset.sure = '1';
      e.target.textContent = '再点一次，全部清空';
      return settle();
    }
    book = XZRecord.empty();
    writeBook();
    $('album').close();
    render();
  });
  /* 备份与合并 */
  function resetBackup() {
    $('backupText').hidden = $('backupMerge').hidden = true;
    $('backupText').value = $('backupNote').textContent = '';
    $('backupCopy').textContent = '复制备份文字';
    $('backupOpen').setAttribute('aria-expanded', false);
  }
  $('backupCopy').addEventListener('click', async () => {
    resetBackup();
    const text = XZRecord.backup(book);
    try {
      await navigator.clipboard.writeText(text);
      $('backupNote').textContent = `已复制，共 ${text.length} 个字符。粘贴到备忘录或发给自己，别删改。另一边若一直开着这个网页，先刷新再贴。`;
    } catch {
      $('backupText').hidden = false;
      $('backupText').readOnly = true;
      $('backupText').value = text;
      $('backupText').focus();
      $('backupText').select();
      $('backupNote').textContent = '没能自动复制，请长按上面的文字，全选后复制';
    }
  });
  $('backupOpen').addEventListener('click', () => {
    resetBackup();
    $('backupText').hidden = $('backupMerge').hidden = $('backupText').readOnly = false;
    $('backupOpen').setAttribute('aria-expanded', true);
    $('backupText').focus();
  });
  function tellBackup(text) {
    $('backupNote').textContent = text;
    $('backupNote').scrollIntoView({ block: 'center' });
  }
  $('backupMerge').addEventListener('click', () => {
    const theirs = XZRecord.restore($('backupText').value);
    if (!theirs) return tellBackup('这段文字不完整，或者不是心照图鉴的备份。请回去重新复制一次');
    readBook();
    const r = XZRecord.merge(book, theirs);
    book = r.book;
    writeBook();
    renderAlbum();
    resetBackup();
    render();
    tellBackup(r.games || r.cards ? `合并好了：多了 ${r.games} 局，图鉴新收 ${r.cards} 张` : '备份里的内容这里都有了');
  });
  $('albumClose').addEventListener('click', () => $('album').close());
  $('album').addEventListener('close', settle);
  $('albumOpen').addEventListener('click', () => openAlbum());

  /* ---- 每日一题 ---- */

  const DAYS = 10;
  let dayAt = null;         // 面板里选中的那天
  const dayGame = seed => { const g = heldIn('day'); return g?.seed === seed && !ended(g) ? g : null; };
  function openDays(seed) {
    readBook();
    dayAt = seed;
    renderDays();
    open($('day'));
  }
  function renderDays() {
    const now = today(), { done, streak } = XZDaily.history(book.games, now);
    const list = Array.from({ length: DAYS }, (_, i) => XZDaily.shift(now, i + 1 - DAYS)).filter(Boolean);
    if (!list.includes(dayAt)) list.push(dayAt);   // 朋友发来的可能是更早的，或时区靠前的明天
    $('dayRule').textContent = `同一天，所有人的词、图和对手都一样。头一遍走完就记成绩。${streak > 1 ? `你已经连着做了 ${streak} 天。` : ''}`;
    $('days').innerHTML = list.map(d => {
      const r = done.get(d), state = r ? `${r.score} 星` : dayGame(d) ? '做到一半' : d === now ? '今天' : '没做';
      return `<button type="button" data-day="${d}" aria-pressed="${d === dayAt}" aria-label="${XZDaily.label(d)}，${state}"${r ? ' class="done"' : ''}><b>${XZDaily.brief(d)}</b><span>${state}</span></button>`;
    }).join('');
    const r = done.get(dayAt), half = dayGame(dayAt);
    $('dayNote').textContent = `${XZDaily.label(dayAt)}，第 ${XZDaily.no(dayAt)} 期。` + (r ? `${r.late ? '补做，' : ''}${r.score} 星，第 ${r.rank} 名` : half ? `做到第 ${half.rounds.length} 轮` : dayAt === now ? '还没做' : '还没做，现在做算补做');
    $('dayText').hidden = $('dayCopy').hidden = !r;
    $('dayText').value = r ? dayText(r) : '';
    $('dayCopy').textContent = '复制成绩';
    $('dayGo').textContent = half ? '接着做' : r ? '再玩一遍' : '开始';
    $('dayGo').classList.toggle('primary', !r);
    $('dayCopy').classList.toggle('primary', !!r);
    $('dayGo').dataset.sure = '';
  }
  $('dayOpen').addEventListener('click', () => openDays(today()));
  $('days').addEventListener('click', e => {
    const b = e.target.closest('[data-day]');
    if (!b) return;
    dayAt = b.dataset.day;
    renderDays();
    $('days').querySelector(`[data-day="${dayAt}"]`).focus({ preventScroll: true });
  });
  $('dayBack').addEventListener('click', () => $('day').close());
  $('dayGo').addEventListener('click', () => {
    const other = heldIn('day');
    if (other && other.seed !== dayAt && !ended(other) && !dayDone(other.seed) && !$('dayGo').dataset.sure) {
      $('dayGo').dataset.sure = '1';
      $('dayGo').textContent = '再点一次开始';
      $('dayNote').textContent = `${XZDaily.label(other.seed)}的题做到一半。先做这一题，那一题就得从头来`;
      return settle();
    }
    $('day').close();
    playDay(dayAt);
  });
  $('dayCopy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('dayText').value);
      $('dayCopy').textContent = '已复制';
    } catch {
      $('dayText').focus();
      $('dayText').select();
      $('dayNote').textContent = '没能自动复制，请长按下面的文字复制';
    }
  });

  /* ---- 示范局 ----
     正在进行的牌局先放在 shelf，看完原样放回。示范局自己不存档，也不改动任何牌局。 */
  let shelf = null;
  let watched = {};         // 看完的路线：先指第几张 → 四席净分

  function openDemo() {
    shelf = { game, page };
    watched = {};
    game = XZDemo.create();
    enter();
    render();
  }
  function closeDemo() {
    game = shelf.game;
    enter();
    page = shelf.page;
    shelf = null;
    render();
  }

  function renderDemo() {
    hint(XZDemo.line(game));
    const { round } = now(), cues = XZDemo.cues(game);
    now().topic.cards.forEach((c, i) => $('grid').children[i].classList.toggle('cue', cues.includes(c)));
    if (!round) {
      $('minds').hidden = true;
      return button('action', cues.length ? `还差 ${cues.length} 张` : '锁定 3 张', !!cues.length);
    }
    if (!game.demo.path) {
      button('second', '先指第 3 张');
      return button('action', '先指第 1 张');
    }
    button('second', '');
    button('action', round.phase === 'done' ? '看结算' : round.turn === 0 ? `指第 ${XZDemo.upcoming(game)} 张` : `看${seatName(round.turn)}指图`);
  }

  /* 从首页进来、也没有存着的牌局，看完可以直接开一局而不覆盖什么 */
  const newcomer = () => shelf.page === 'home' && !shelf.game && !load('main') && !load('day');
  const otherPath = () => [1, 3].find(p => !watched[p]);
  function renderDemoResult() {
    const { path } = game.demo;
    watched[path] = scores(now().round).map(r => r.total);
    const rest = otherPath();
    hint(verdict(standings(now().round), '得'));
    const lines = [1, 3].filter(p => watched[p]).map(p =>
      `<li>先指第 ${p} 张：<br>${watched[p].map((v, s) => `${seatName(s)} ${v}`).join('，')}</li>`).join('');
    $('result').innerHTML = (rest ? '' : `<h2>同样的勾选，只换了先后</h2><ul class="rules">${lines}</ul><p class="lesson">先指有把握的，把冒险的留到后面。</p>`) +
      `<ol class="board">${roundReport(now()).rows}</ol>` +
      (rest ? `<p class="lesson">如果${rest === 3 ? '先冒险指第 3 张' : '先指更稳的第 1 张'}，结果会怎样？</p>` : '');
    $('result').dataset.key = '';
    $('result').scrollTop = 0;
    if (rest) button('second', '试试另一种');
    button('action', shelf.page !== 'home' ? '回到牌局' : newcomer() ? '开始玩' : '回首页');
  }

  /* 照着亮边点图，和按底部按钮一样往下走 */
  function demoTap(card) {
    const { round } = now(), cues = XZDemo.cues(game);
    if (!cues.includes(card)) {
      const mine = now().desk.picks.includes(card);
      say(cues.length ? `${mine && !round ? '这张勾好了，' : ''}先点亮着边的图` : round ? '点下面的按钮，看下一步' : '三张都勾好了，点下面的按钮锁定', true);
      return render();
    }
    if (round) return demoNext(game.seq, !game.demo.path && card === now().topic.cards[2]);
    game = XZDemo.tick(game, card);
    notice = null;
    render();
  }

  function demoNext(seq, aside) {
    if (seq !== game.seq) return;
    const { round } = now();
    if (!round && XZDemo.cues(game).length) {
      say('先点亮着边的图', true);
      return render();
    }
    if (page === 'result') {
      if (!aside) {
        const first = newcomer();
        closeDemo();
        if (first) beginNew('solo');
        return;
      }
      game = XZDemo.choose(game, otherPath());
      page = 'table';
    } else if (!round) game = XZDemo.seal(game);
    else if (!game.demo.path) game = XZDemo.choose(game, aside ? 3 : 1);
    else if (round.phase === 'done') page = 'result';
    else game = XZDemo.step(game);
    notice = null;
    render();
    settle();
  }

  /* ---- 操作 ---- */

  function toggle(card) {
    if (game.demo) return demoTap(card);
    if (viewer() === null) return { ok: false, reason: 'veiled' };
    const result = act({ type: 'toggle', card });
    if (result.reason === 'full') say(full(), true);
    render();
    return result;
  }

  /* 点中一张自己的图作为准备，底部按钮再确认 */
  function aimAt(card) {
    if (game.demo) return demoTap(card);
    const { round } = now(), me = viewer();
    if (round.phase === 'done') return;
    if (round.turn !== me && !rushing()) {
      say(waiting() ? `先交给${seatName(round.turn)}，由${seatName(round.turn)}点下面的按钮` : `现在轮到${seatName(round.turn)}，点下面的按钮继续`, true);
      return render();
    }
    const problem = pointProblem(turnFor(round), me, card);
    if (problem) say(WHY[problem], true);
    else if (aim === card) {
      /* 再点一次等于按下确认；双击太快的不算 */
      if (performance.now() - aimedAt < SETTLE_MS) return;
      act({ type: rushing() ? 'rush' : 'point', card, seat: rusher });
      render();
      return settle();
    } else {
      aim = card;
      aimedAt = performance.now();
      notice = null;
    }
    render();
  }

  function showResult() {
    page = 'result';
    render();
    settle();
  }

  /* 主按钮。seq 取自按钮渲染时的动作序号，过期的点击不生效。 */
  function advance(seq) {
    if (page === 'home') {
      if (linkUsed || !(farLetter || linkDay)) return beginNew('solo');
      return farLetter ? openLetter() : dayDone(linkDay) ? openDays(linkDay) : playDay(linkDay);
    }
    if (game.demo) return demoNext(seq, false);
    const at = G.stage(game);
    if (at === 'sent') return sendOut();
    if (at === 'final' && far()) return game.far.hands.length === 1 ? sendOut() : beginFar(themeNow());
    if (at === 'final' && daily()) return sendOut();
    if (at === 'final') return begin(game.mode, freshSeed(game.mode, game.level, themeNow()), game.level, null, game.rush);
    if (page === 'result') {
      if (!act({ type: 'next' }, seq).ok) return;
      page = G.stage(game) === 'final' ? 'result' : 'table';
      if (page === 'table') $('grid').innerHTML = '';
      render();
      return settle();
    }
    if (at === 'scored') return showResult();
    if (waiting()) {
      veiled = false;
      notice = null;
      render();
      return settle();
    }
    if (at === 'pick') return askLock();
    if (pair()) act({ type: 'flip' }, seq);
    else if (rushing() && aim) act({ type: 'rush', card: aim, seat: rusher }, seq);
    else if (!rushing() && !G.isHuman(game, G.actor(game))) act({ type: 'ai' }, seq);
    else if (aim) act({ type: 'point', card: aim }, seq);
    else {
      say('先点一张你选过、还没揭开的图', true);
      return render();
    }
    render();
    settle();
  }

  function second(seq) {
    if (page === 'home') {
      if (linkUsed || !(farLetter || linkDay)) return beginNew('duo');
      linkUsed = true;
      render();
      return settle();
    }
    if (game.demo) return demoNext(seq, true);
    if (G.stage(game) === 'sent' || (G.stage(game) === 'final' && far())) return game.far.hands.length === 1 ? beginFar(themeNow()) : goHome();
    if (G.stage(game) === 'final' && daily()) return goHome();
    if (G.stage(game) === 'final') return begin(game.mode, game.seed, game.level, null, game.rush);
    if (rushing()) return setRusher(null);
    if (G.rushers(game).length) return duo() ? askRusher() : setRusher(0);
    if (G.stage(game) === 'scored' || act({ type: 'skip' }, seq).ok) showResult();
  }

  function setRusher(seat) {
    rusher = seat;
    aim = notice = null;
    render();
    settle();
  }
  /* 两人对战：先问谁来抢，点了自己才显示自己的勾选，和交接一样 */
  function askRusher() {
    const can = G.rushers(game), { round } = now();
    $('rushNote').textContent = `抢在${seatName(round.turn)}前面，先指一张自己的图。谁来抢，谁一个人看着屏幕，再点自己的名字。`;
    $('rushList').innerHTML = G.humans(game).map(h => can.includes(h) ? `<button type="button" data-rusher="${h}"><b>${badge(h)}我是${seatName(h)}，我来抢</b></button>`
      : `<p class="soft">${seatName(h)}${G.hasRushed(game, h) ? '这局已经抢过了' : round.fallen[h] ? '坠落了，这轮不能抢' : '选的图都揭开了'}</p>`).join('');
    open($('rushAsk'));
  }
  $('rushList').addEventListener('click', e => {
    const b = e.target.closest('[data-rusher]');
    if (!b) return;
    const seat = Number(b.dataset.rusher);
    $('rushAsk').close();
    if (G.rushers(game).includes(seat)) setRusher(seat);
  });
  $('rushBack').addEventListener('click', () => $('rushAsk').close());

  function askLock() {
    const { picks } = now().desk;
    if (pair() ? picks.length < XZPair.PICKS : !picks.length) {
      say(pair() ? `要选满 ${XZPair.PICKS} 张` : '至少选 1 张才能锁定', true);
      return render();
    }
    notice = null;
    render();
    $('confirmTitle').textContent = `锁定这 ${picks.length} 张？`;
    const mine = now().topic.cards.filter(id => picks.includes(id));
    $('confirm').classList.toggle('betting', pair());
    $('confirmNote').textContent = pair() ? `${seatName(1 - viewer())}也选了它，就多得 1 分。${XZPair.hosting(game) ? '锁定后直接进入下一轮，不能再改。' : '锁定后不能再改。'}` : '锁定后不能再改。';
    $('confirmThumbs').innerHTML = pair()
      ? mine.map(id => `<button type="button" data-bet="${id}" aria-pressed="false" aria-label="押第 ${nth(id)} 张，${XZScenes[id].alt}">${XZArt(id)}</button>`).join('')
      : mine.map(XZArt).join('');
    if (pair()) $('confirmTitle').textContent = '押一张最有把握的';
    placeBet(null);
    $('confirmLock').dataset.seq = game.seq;
    open($('confirm'));
  }

  /* 两人默契：锁定前先押一张 */
  let bet = null;
  function placeBet(card) {
    bet = card;
    for (const b of $('confirmThumbs').querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.bet === card);
    $('confirmLock').textContent = !pair() ? '确定锁定' : bet ? `押第 ${nth(bet)} 张并锁定` : '先点一张图';
    $('confirmLock').setAttribute('aria-disabled', pair() && !bet);
  }
  $('confirmThumbs').addEventListener('click', e => {
    const b = e.target.closest('[data-bet]');
    if (b) placeBet(b.dataset.bet);
  });

  function showSealed() {
    const { round } = now();
    $('sealedTally').innerHTML = SEATS.map(s =>
      `<li${round.dark === s ? ' class="dark"' : ''}>${badge(s)}<span>${seatName(s)}</span><b>${round.picks[s].length} 张</b></li>`).join('');
    $('sealedDark').textContent = round.dark === null
      ? '张数最多的不止一席，这轮没有人在黑暗里。'
      : `☾ ${seatName(round.dark)}选的张数最多，在黑暗里。`;
    open($('sealed'));
  }

  function renderPreview(message) {
    if (pair() && G.stage(game) !== 'pick') return renderPairPreview();
    const { round, topic } = now(), me = viewer();
    const id = topic.cards[previewAt];
    const picked = picksOf(me).includes(id);
    const entry = round && round.ledger.find(e => e.card === id);
    $('previewArt').innerHTML = XZArt(id);
    $('previewCaption').textContent = message || `${previewAt + 1} / ${topic.cards.length}　${entry ? describe(entry) : XZScenes[id].alt}`;
    if (entry && !game.demo) $('previewCaption').insertAdjacentHTML('beforeend', reasons(id, entry.who, entry.fell));
    const problem = game.demo ? 'demo' : round && (me === null || pointProblem(turnFor(round), me, id));
    $('previewPick').textContent = round || game.demo
      ? (!problem ? '准备指这张' : entry ? '已揭开' : me === null ? '还没揭开' : picked ? '✓ 你选过' : '你没选这张')
      : picked ? '✓ 已选，点此取消' : '选这张';
    $('previewPick').setAttribute('aria-disabled', !!problem);
  }

  function stepPreview(delta) {
    previewAt = (previewAt + delta + 9) % 9;
    renderPreview();
  }

  function open(dialog) {
    dialog.showModal();
    settle();
  }

  /* 双人局离开前台：先把暗选从页面上卸掉，回来重新确认是谁 */
  function cover() {
    if (page === 'home' || !duo() || viewer() === null) return;
    veiled = true;
    aim = notice = bet = rusher = null;
    $('confirmThumbs').innerHTML = $('confirmLock').textContent = '';
    for (const id of ['preview', 'confirm']) if ($(id).open) $(id).close();
    render();
    $('previewPick').textContent = '';
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return cover();
    if (page === 'home') render();   // 可能已经过了零点
    pace();
  });
  window.addEventListener('pagehide', cover);

  $('grid').addEventListener('click', e => {
    const zoom = e.target.closest('.zoom');
    if (zoom) {
      previewAt = Number(zoom.dataset.zoom);
      renderPreview();
      open($('preview'));
      return;
    }
    const pick = e.target.closest('.pick');
    if (pick && pair() && G.stage(game) !== 'pick') {
      previewAt = nth(pick.dataset.card) - 1;
      renderPreview();
      return open($('preview'));
    }
    if (pick) (now().round ? aimAt : toggle)(pick.dataset.card);
  });

  $('previewPick').addEventListener('click', () => {
    if (game.demo || $('previewPick').getAttribute('aria-disabled') === 'true') return;
    const { round, topic } = now(), card = topic.cards[previewAt];
    if (round) {
      if (viewer() === null || pointProblem(turnFor(round), viewer(), card)) return;
      aimAt(card);
      $('preview').close();
      return;
    }
    renderPreview(toggle(card).reason === 'full' ? full() : '');
  });
  $('previewPrev').addEventListener('click', () => stepPreview(-1));
  $('previewNext').addEventListener('click', () => stepPreview(1));
  /* 大图上左右滑动翻页，竖向或太短的滑动不算 */
  let swipe = null;
  $('previewArt').addEventListener('touchstart', e => {
    swipe = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null;
  }, { passive: true });
  $('previewArt').addEventListener('touchend', e => {
    if (!swipe) return;
    const dx = e.changedTouches[0].clientX - swipe[0], dy = e.changedTouches[0].clientY - swipe[1];
    swipe = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > 2 * Math.abs(dy)) stepPreview(dx < 0 ? 1 : -1);
  });
  $('previewClose').addEventListener('click', () => $('preview').close());
  $('preview').addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') stepPreview(-1);
    if (e.key === 'ArrowRight') stepPreview(1);
  });
  $('preview').addEventListener('close', () => {
    settle();
    $('grid').querySelector(`[data-zoom="${previewAt}"]`)?.focus({ preventScroll: true });
  });

  $('action').addEventListener('click', () => advance(Number($('action').dataset.seq)));
  $('second').addEventListener('click', () => second(Number($('second').dataset.seq)));
  /* 发来的同机题直接开；其余先问两人在不在一处 */
  $('third').addEventListener('click', () => linkPair && !linkUsed ? beginNew('pair') : open($('ways')));
  $('waysHere').addEventListener('click', () => { $('ways').close(); beginNew('pair'); });
  $('waysFar').addEventListener('click', () => { $('ways').close(); beginFar(); });
  $('themeOpen').addEventListener('click', () => {
    readBook();
    const met = i => { const n = i < 0 ? 0 : metOf(i); return n ? `<i>${n === XZThemes[i].words.length ? '九个词都对上过' : `对上过 ${n} 个词`}</i>` : ''; };
    $('themeList').innerHTML = [{ name: '不限', note: '什么词都有，换一局就换一批图' }, ...XZThemes].map((t, i) =>
      `<button type="button" data-theme="${i - 1}" aria-pressed="${i - 1 === theme}"><b>${t.name}${met(i - 1)}</b><span>${t.note}</span></button>`).join('');
    open($('themes'));
  });
  $('themeList').addEventListener('click', e => {
    const b = e.target.closest('[data-theme]');
    if (!b) return;
    $('themes').close();
    setTheme(Number(b.dataset.theme));
  });
  $('themesBack').addEventListener('click', () => $('themes').close());
  $('waysBack').addEventListener('click', () => $('ways').close());
  $('confirmBack').addEventListener('click', () => $('confirm').close());
  $('confirm').addEventListener('click', e => {
    if (e.target !== $('confirm')) return;
    const r = $('confirm').getBoundingClientRect();
    if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) $('confirm').close();
  });
  $('confirmLock').addEventListener('click', () => {
    if (pair() && !bet) return;
    const result = act({ type: 'lock', bet }, Number($('confirmLock').dataset.seq));
    $('confirm').close();
    $('confirmThumbs').innerHTML = $('confirmLock').textContent = '';
    if (!result.ok) return;
    if (G.stage(game) === 'sent') page = 'result';
    render();
    settle();
    if (now().round) showSealed();
  });
  $('sealedGo').addEventListener('click', () => $('sealed').close());
  for (const id of ['sealed', 'confirm', 'menu', 'ways', 'themes', 'day', 'rushAsk']) $(id).addEventListener('close', settle);
  for (const id of ['sealed', 'confirm', 'menu', 'preview', 'rushAsk', 'poster']) $(id).addEventListener('close', pace);

  /* 链接只含种子、难度和自己的星数。剪贴板用不了时，把链接显示出来供长按复制。 */
  $('result').addEventListener('click', async e => {
    const tile = e.target.closest('[data-talk]');
    if (tile) return openChat(tile.dataset.talk);
    if (e.target.closest('[data-why]')) return showWhys(!whys);
    if (e.target.closest('[data-album]')) return openAlbum(themeNow());
    if (e.target.closest('[data-rivals]')) return openAlbum(-1, null, 'albumLean');
    if (e.target.closest('[data-ours]')) return openAlbum(-1, mateNow(), { lean: 'albumLean', duel: 'albumDuel' }[e.target.closest('[data-ours]').dataset.ours] || '');
    if (e.target.closest('[data-mate]')) return openMate({ key: entryNow().key });
    if (e.target.id === 'posterOpen') return openPoster();
    if (e.target.id === 'farSend') return navigator.share({ text: outText() }).catch(() => { /* 取消了 */ });
    if (e.target.id !== 'share') return;
    const url = pair() ? `${base()}?seed=${encodeURIComponent(game.seed)}&mode=pair` : sameUrl();
    try {
      await navigator.clipboard.writeText(url);
      e.target.textContent = '已复制，去粘贴给朋友';
    } catch {
      const box = $('shareUrl');
      box.value = url;
      box.hidden = false;
      box.focus();
      box.select();
      e.target.textContent = '没能自动复制，请长按下面的链接';
    }
  });

  /* ---- 菜单与首页 ---- */
  $('levels').innerHTML = Object.entries(XZAI.LEVELS).map(([id, l]) => `<button type="button" data-level="${id}">${l.name}</button>`).join('');
  $('levels').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) setLevel(b.dataset.level);
  });
  $('menuOpen').addEventListener('click', () => {
    const demo = !!game.demo;
    $('menuDemo').hidden = demo;
    $('menuAgain').hidden = demo || (far() && !XZPair.hosting(game))   // 看过朋友的选图就不能重选
      || (daily() && !dayDone(game.seed));   // 每日一题头一次的成绩算数，不能中途重来
    $('menuBack').textContent = demo ? '继续看示范' : '继续玩';
    $('menuHome').textContent = demo && shelf.page !== 'home' ? '退出示范，回到牌局' : '回首页';
    const themed = demo ? '' : XZThemes[themeNow()]?.name || '';
    $('menuLevel').hidden = demo || (pair() && !themed);
    $('menuRules').innerHTML = ruleList();
    $('menuLevel').textContent = (themed ? `主题“${themed}”。` : '') + (pair() ? '' : `${daily() ? `${XZDaily.label(game.seed)}的每日一题${dayDone(game.seed) ? '，成绩已经记过' : '，走完这一遍就记成绩'}。` : ''}难度${XZAI.LEVELS[game.level].name}：${XZAI.LEVELS[game.level].note}`);
    $('menuAgain').textContent = '这一局从头再来';
    $('menuAgain').dataset.sure = '';
    showPrefs();
    open($('menu'));
  });
  $('menuAuto').addEventListener('click', () => flip('auto'));
  $('menuSound').addEventListener('click', () => flip('sound'));
  $('menuBack').addEventListener('click', () => $('menu').close());
  $('menuAgain').addEventListener('click', e => {
    if (!e.target.dataset.sure) {
      e.target.dataset.sure = '1';
      e.target.textContent = '再点一次，四轮进度清零';
      return settle();
    }
    $('menu').close();
    begin(game.mode, game.seed, game.level, far() ? { me: 0 } : null, game.rush);
  });
  $('menuDemo').addEventListener('click', () => {
    $('menu').close();
    openDemo();
  });
  $('demoOpen').addEventListener('click', openDemo);
  $('rushPref').addEventListener('click', () => {
    rush = !rush;
    try { localStorage.setItem('xinzhao-rush', rush ? '1' : '0'); } catch { /* 只在本页有效 */ }
    render();
  });
  $('menuHome').addEventListener('click', () => {
    $('menu').close();
    if (game.demo) return closeDemo();
    goHome();
  });
  function goHome() {
    if (ousted[slotOf(game)]) delete kept[slotOf(game)];   // 首页改为接着另一个页面存下的进度
    page = 'home';
    veiled = true;
    aim = notice = rusher = null;
    render();
    settle();
  }
  $('resume').addEventListener('click', () => resume('main'));

  /* 刷新后直接回到最后一次有效动作；从另一个种子链接进来则先停在首页 */
  let lastDay = false;
  try { lastDay = localStorage.getItem(LAST) === 'day'; } catch { /* 先看平常的牌局 */ }
  const saved = (lastDay ? ['day', 'main'] : ['main', 'day']).map(load).find(x => x?.link === link);
  if (saved) {
    game = kept[slotOf(saved.game)] = saved.game;
    linkUsed = true;
    if (!daily()) level = game.level;
    enter();
    if (ended(game)) page = 'result';
  }
  render();
  settleUntil = 0;
})();
