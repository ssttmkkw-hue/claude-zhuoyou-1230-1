(function () {
  'use strict';
  const { MAX_PICKS, remaining, pointProblem, scores, standings } = XZRules;
  const G = XZGame;
  const SEATS = [0, 1, 2, 3];
  const $ = id => document.getElementById(id);
  const LENS = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="6.5" cy="6.5" r="4.5"/><path d="M10 10l4.5 4.5"/></svg>';
  const GUIDE = `挑出别人也会想到的图，1–${MAX_PICKS} 张`;
  const FULL = `最多 ${MAX_PICKS} 张，先取消一张再选`;

  /* 网址带 ?seed=… 时第一局用指定的种子，同一种子的题目和对手完全一样 */
  const link = new URLSearchParams(location.search).get('seed') || '';
  let game = null;          // 整局状态，只经 G.act 改变
  let page = 'home';        // home 首页；table 牌桌；result 本轮结算或总榜
  let veiled = true;        // 双人局：还没有人确认接手，不渲染任何人的暗选
  let aim = null;           // 轮到自己时已点中、还没确认的图
  let notice = null;        // 临时提示，下一次有效动作后消失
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

  /* ---- 存档 ---- */
  const KEY = 'xinzhao-save';
  let canSave = true;
  function store(text) {
    try { localStorage.setItem(KEY, text); } catch { canSave = false; }
  }
  function save() {
    if (!canSave) return;
    store(JSON.stringify({ link, data: G.pack(game) }));
    if (!canSave) notice = { text: '进度存不下来了，本局无法续玩，请不要刷新', warn: true };
  }
  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      const restored = saved && G.unpack(saved.data);
      return restored && { link: saved.link, game: restored };
    } catch { return null; }
  }
  try { localStorage.setItem(KEY + '-test', '1'); localStorage.removeItem(KEY + '-test'); } catch { canSave = false; }

  /* ---- 取用当前局面 ---- */
  const now = () => G.current(game);
  const seatOf = s => XZSeats[game.mode][s];
  const seatName = s => seatOf(s).name;
  const badge = s => `<i class="badge s${s}">${seatOf(s).mark}</i>`;
  const names = list => list.map(seatName).join('、');
  const nth = (card, entry = now()) => entry.topic.cards.indexOf(card) + 1;
  const duo = () => game.mode === 'duo';

  /* 屏幕前是谁。双人局里只有确认接手的行动者才算，其余时候为 null，画面只剩公开信息。 */
  function viewer() {
    if (!duo()) return 0;
    const seat = G.actor(game);
    return !veiled && seat !== null && G.isHuman(game, seat) ? seat : null;
  }
  const waiting = () => duo() && veiled && G.isHuman(game, G.actor(game));
  const picksOf = seat => seat === null ? [] : now().round ? now().round.picks[seat] : now().desk.picks;

  function say(text, warn) { notice = { text, warn }; }

  function act(action, seq) {
    const before = G.actor(game), at = G.stage(game);
    const result = G.act(game, action, seq);
    if (!result.ok) return result;
    game = result.game;
    notice = null;
    aim = null;
    /* 换了行动者或阶段就收起暗选，等下一位确认 */
    if (action.type !== 'toggle' && (G.actor(game) !== before || G.stage(game) !== at || action.type === 'point')) veiled = true;
    save();
    return result;
  }

  function begin(mode, seed) {
    game = G.create({ id: Date.now().toString(36), seed, mode });
    enter();
    save();
    render();
  }
  function enter() {
    page = 'table';
    veiled = true;
    aim = notice = null;
    $('grid').innerHTML = '';
    settle();
  }
  const roll = () => String(crypto.getRandomValues(new Uint32Array(1))[0]);
  /* 换题：换到四个词都不一样的路线 */
  function freshSeed() {
    const old = game.topics.map(t => t.word);
    let seed = roll();
    for (let i = 0; i < 60 && XZDeal.plan(seed).some(t => old.includes(t.word)); i++) seed = roll();
    return seed;
  }

  /* ---- 渲染 ---- */

  function button(id, text, off) {
    $(id).hidden = !text;
    $(id).textContent = text || '';
    $(id).setAttribute('aria-disabled', !!off);
    if (game) $(id).dataset.seq = game.seq;
  }

  function render() {
    const home = page === 'home';
    const at = game && G.stage(game);
    const gate = page === 'table' && at === 'pick' && waiting();
    document.body.classList.toggle('athome', home);
    document.body.classList.toggle('revealing', !home && at !== 'pick');
    $('home').hidden = !home;
    $('gate').hidden = !gate;
    $('grid').hidden = page !== 'table' || gate;
    $('result').hidden = page !== 'result';
    button('second', '');
    if (home) return renderHome();
    if (gate || page === 'result') $('grid').innerHTML = '';
    $('word').textContent = at === 'final' ? '总榜' : now().topic.word;
    $('previewWord').textContent = now().topic.word;
    $('seats').hidden = at === 'pick' || at === 'final';
    $('minds').hidden = at !== 'pick' || gate;
    $('count').innerHTML = at === 'final' ? '四轮结束' : `第 ${game.rounds.length} / ${G.ROUNDS} 轮`;
    if (gate) renderGate();
    else if (page === 'table') {
      buildGrid();
      (at === 'pick' ? renderPick : renderReveal)();
    } else renderResult(at);
    $('hint').textContent = notice ? notice.text : $('hint').dataset.text;
    $('hint').classList.toggle('warn', !!(notice && notice.warn));
  }
  const hint = text => { $('hint').dataset.text = text; };

  function renderHome() {
    $('homeArt').innerHTML = ['p03', 'p27', 'p21'].map(XZArt).join('');
    $('noSave').hidden = canSave;
    const saved = game ? { game } : load();
    $('resume').hidden = !saved;
    if (saved) {
      const g = saved.game;
      $('resume').textContent = g.over ? '看上一局总榜' : `继续上一局（${g.mode === 'duo' ? '双人' : '单人'}，第 ${g.rounds.length} 轮）`;
    }
    button('second', '两人同机');
    button('action', '一个人玩');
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
    $('count').innerHTML += `<span>已选 <b>${n}</b> / ${MAX_PICKS}</span>`;
    $('minds').innerHTML = SEATS.filter(s => !G.isHuman(game, s)).map(s => `<span>${badge(s)}${seatName(s)}看${XZAI.favours(s)}</span>`).join('');
    now().topic.cards.forEach((id, i) => {
      const b = $('grid').children[i].querySelector('.pick');
      b.setAttribute('aria-pressed', picks.includes(id));
      b.setAttribute('aria-label', `第 ${i + 1} 张，${XZScenes[id].alt}`);
    });
    hint(duo() ? `${seatName(viewer())}，${GUIDE}` : GUIDE);
    button('action', n ? `锁定 ${n} 张` : '先选一张图', !n);
  }

  /* ---- 揭图 ---- */

  const WHY = {
    unpicked: '你没选这张，只能指自己选过的图',
    revealed: '这张已经揭开了'
  };

  function renderSeats(round) {
    const last = round.ledger.at(-1);
    $('seats').innerHTML = scores(round).map(({ seat: s, total }) => {
      const gain = last && last.gains[s];
      const status = round.fallen[s] ? '坠落' : `剩 ${remaining(round, s).length} 张`;
      return `<li class="seat${round.turn === s ? ' turn' : ''}${round.fallen[s] ? ' fallen' : ''}"${round.turn === s ? ' aria-current="true"' : ''}>
        <span class="who">${badge(s)}<b>${total}</b>${gain ? `<em>+${gain}</em>` : '<small>星</small>'}</span>
        <span class="status">${round.dark === s ? '<u aria-hidden="true">☾</u><span class="sr">黑暗，</span> ' : ''}${status}</span></li>`;
    }).join('');
  }

  function renderReveal() {
    const { round, topic } = now(), me = viewer(), mine = picksOf(me);
    const done = round.phase === 'done';
    const human = !done && G.isHuman(game, round.turn);
    const myTurn = human && me === round.turn;
    const last = round.ledger.at(-1);
    renderSeats(round);
    topic.cards.forEach((id, i) => {
      const cell = $('grid').children[i];
      const pick = cell.querySelector('.pick');
      const entry = round.ledger.find(e => e.card === id);
      pick.setAttribute('aria-pressed', mine.includes(id));
      pick.setAttribute('aria-disabled', me === null || !!pointProblem(round, me, id));
      pick.setAttribute('aria-label', `第 ${i + 1} 张，${XZScenes[id].alt}` +
        (mine.includes(id) ? '，你选过' : '') + (entry ? `，已揭开，${names(entry.who)}选了` : '') + (aim === id ? '，准备指这张' : ''));
      cell.classList.toggle('open', !!entry);
      cell.classList.toggle('aim', aim === id);
      cell.classList.toggle('last', !!last && last.card === id && aim === null);
      cell.querySelector('.hits')?.remove();
      if (entry) pick.insertAdjacentHTML('beforeend',
        `<span class="hits" aria-hidden="true">${entry.who.map(badge).join('')}${entry.fell ? '<i class="fell">坠落</i>' : ''}</span>`);
    });
    /* 双人局没人接手时不标暗选，未揭的图也就不压暗 */
    $('grid').classList.toggle('public', me === null);
    hint(aim ? `准备指第 ${nth(aim)} 张，点下面的按钮确认` : narrate(round, myTurn));
    if (G.canSkip(game)) button('second', '跳到结算');
    button('action', done ? '看结算' : !human ? `看${seatName(round.turn)}指图`
      : !myTurn ? `我是${seatName(round.turn)}，看我的图`
      : aim ? `指第 ${nth(aim)} 张` : '点一张你选过的图', myTurn && !aim);
  }

  function narrate(round, myTurn) {
    const last = round.ledger.at(-1);
    if (duo() && myTurn) return `${seatName(round.turn)}，点一张自己选的图`;
    const parts = last ? [describe(last)] : [];
    if (round.phase === 'done') parts.push('没有人能再指图了');
    else {
      if (round.passed.length) parts.push(`${names(round.passed)}没有图可指，跳过`);
      if (myTurn) parts.push(last ? '轮到你了' : '你先指，点一张自己选的图');
      else if (G.isHuman(game, round.turn)) parts.push(`请把手机交给${seatName(round.turn)}`);
      else if (!last) parts.push(`这轮${seatName(round.turn)}先指`);
    }
    return parts.join('。');
  }

  function describe(entry, table = now()) {
    const head = `${seatName(entry.seat)}指第 ${nth(entry.card, table)} 张`;
    if (entry.fell) return `${head}，没有别人选，坠落`;
    const star = entry.who.length === 2 ? 3 : 2;
    const out = entry.who.filter(s => !entry.gains[s]);
    return `${head}，${names(entry.who)}都选了，各得 ${star} 星` + (out.length ? `（${names(out)}已坠落，不得星）` : '');
  }

  /* 揭开后才调用：对手各自看到了什么。只有一人选时，再说说别人为什么没选。 */
  function reasons(card, who, fell, table = now()) {
    const word = table.topic.word;
    const alone = who.length === 1;
    const lines = SEATS.filter(s => !G.isHuman(game, s) && (alone || who.includes(s))).map(s => {
      const { group, found, seen } = XZAI.outlook(word, card, s);
      const head = `${seatName(s)}看${group}`;
      if (who.includes(s)) {
        if (found.length) return `${head}：${found.join('、')}${alone ? '，选了' : ''}`;
        const other = XZAI.whyPicked(word, card, s);
        return other.length ? `${head}没有收获，靠的是${other.join('、')}` : `${head}没有收获，只是挑了最接近的`;
      }
      if (!found.length) return `${head}：${seen.join('、')}，不搭题`;
      return XZAI.score(word, card, s) > XZAI.BAR + XZAI.NOISE ? `${head}：${found.join('、')}，但有更想选的` : `${head}：只有${found.join('、')}，把握不够`;
    });
    if (!lines.length) return '';
    return `<small>${fell ? '<b>误判在哪</b>' : ''}${lines.map(l => `<span>${l}</span>`).join('')}</small>`;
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

  function renderResult(at) {
    const key = `${game.id}.${game.seq}`;
    const sums = G.totals(game);
    if (at === 'final') {
      hint(verdict(sums, '四轮共得'));
      button('second', '同题重玩');
      button('action', '换题再来');
    } else {
      hint(verdict(standings(now().round), '得'));
      button('action', game.rounds.length < G.ROUNDS ? `开始第 ${game.rounds.length + 1} 轮` : '看总榜');
    }
    if ($('result').dataset.key === key) return;
    $('result').dataset.key = key;
    if (at === 'final') {
      $('result').innerHTML = `<ol class="board">${sums.map(r => boardRow(r, r.each.join('＋'))).join('')}</ol><h2>逐轮回看</h2>` +
        game.rounds.map((table, i) => {
          const { rows, log } = roundReport(table);
          const mine = G.humans(game).map(h => `${seatName(h)} ${scores(table.round)[h].total} 星`).join('，');
          return `<details><summary>第 ${i + 1} 轮 <b>${table.topic.word}</b> ${mine}</summary><ol class="board">${rows}</ol><h3>逐图得星</h3><ol class="log">${log}</ol></details>`;
        }).join('') + '<p class="note">“同题重玩”的词、图和机器对手的勾选都与这局相同。</p>';
    } else {
      const { rows, log } = roundReport(now());
      const sofar = game.rounds.length > 1 ? `<p class="sofar">前 ${game.rounds.length} 轮合计：${sums.map(r => `${seatName(r.seat)} ${r.total}`).join('，')}</p>` : '';
      $('result').innerHTML = `<ol class="board">${rows}</ol>${sofar}<h2>逐图得星</h2><ol class="log">${log}</ol>
        <p class="note">机器对手先在图里找和提示词有关的东西，把握够了才选。情绪是预先标注的，和你的感受不同很正常。</p>`;
    }
    $('result').scrollTop = 0;
  }

  /* ---- 操作 ---- */

  function toggle(card) {
    if (viewer() === null) return { ok: false, reason: 'veiled' };
    const result = act({ type: 'toggle', card });
    if (result.reason === 'full') say(FULL, true);
    render();
    return result;
  }

  /* 点中一张自己的图作为准备，底部按钮再确认 */
  function aimAt(card) {
    const { round } = now(), me = viewer();
    if (round.phase === 'done') return;
    if (round.turn !== me) {
      say(waiting() ? `先交给${seatName(round.turn)}，由${seatName(round.turn)}点下面的按钮` : `现在轮到${seatName(round.turn)}，点下面的按钮继续`, true);
      return render();
    }
    const problem = pointProblem(round, me, card);
    if (problem) say(WHY[problem], true);
    else { aim = card; notice = null; }
    render();
  }

  function showResult() {
    page = 'result';
    render();
    settle();
  }

  /* 主按钮。seq 取自按钮渲染时的动作序号，过期的点击不生效。 */
  function advance(seq) {
    if (page === 'home') return begin('solo', link || roll());
    const at = G.stage(game);
    if (at === 'final') return begin(game.mode, freshSeed());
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
    if (!G.isHuman(game, G.actor(game))) act({ type: 'ai' }, seq);
    else if (aim) act({ type: 'point', card: aim }, seq);
    else {
      say('先点一张你选过、还没揭开的图', true);
      return render();
    }
    render();
    settle();
  }

  function second(seq) {
    if (page === 'home') return begin('duo', link || roll());
    if (G.stage(game) === 'final') return begin(game.mode, game.seed);
    if (act({ type: 'skip' }, seq).ok) showResult();
  }

  function askLock() {
    const { picks } = now().desk;
    if (!picks.length) {
      say('至少选 1 张才能锁定', true);
      return render();
    }
    notice = null;
    render();
    $('confirmTitle').textContent = `锁定这 ${picks.length} 张？`;
    $('confirmThumbs').innerHTML = now().topic.cards.filter(id => picks.includes(id)).map(XZArt).join('');
    $('confirmLock').dataset.seq = game.seq;
    open($('confirm'));
  }

  function showSealed() {
    const { round } = now();
    $('sealedTally').innerHTML = SEATS.map(s =>
      `<li${round.dark === s ? ' class="dark"' : ''}>${badge(s)}<span>${seatName(s)}</span><b>${round.picks[s].length} 张</b></li>`).join('');
    $('sealedDark').textContent = round.dark === null
      ? '最多的不止一人，这轮没有人在黑暗里。'
      : `☾ ${seatName(round.dark)}选得最多，在黑暗里。`;
    open($('sealed'));
  }

  function renderPreview(message) {
    const { round, topic } = now(), me = viewer();
    const id = topic.cards[previewAt];
    const picked = picksOf(me).includes(id);
    const entry = round && round.ledger.find(e => e.card === id);
    $('previewArt').innerHTML = XZArt(id);
    $('previewCaption').textContent = message || `${previewAt + 1} / ${topic.cards.length}　${entry ? describe(entry) : XZScenes[id].alt}`;
    if (entry) $('previewCaption').insertAdjacentHTML('beforeend', reasons(id, entry.who, entry.fell));
    const problem = round && (me === null || pointProblem(round, me, id));
    $('previewPick').textContent = round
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
    aim = notice = null;
    $('confirmThumbs').innerHTML = '';
    for (const id of ['preview', 'confirm']) if ($(id).open) $(id).close();
    render();
    $('previewPick').textContent = '';
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) cover(); });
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
    if (pick) (now().round ? aimAt : toggle)(pick.dataset.card);
  });

  $('previewPick').addEventListener('click', () => {
    const { round, topic } = now(), card = topic.cards[previewAt];
    if (round) {
      if (viewer() === null || pointProblem(round, viewer(), card)) return;
      aimAt(card);
      $('preview').close();
      return;
    }
    renderPreview(toggle(card).reason === 'full' ? FULL : '');
  });
  $('previewPrev').addEventListener('click', () => stepPreview(-1));
  $('previewNext').addEventListener('click', () => stepPreview(1));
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
  $('confirmBack').addEventListener('click', () => $('confirm').close());
  $('confirm').addEventListener('click', e => {
    if (e.target !== $('confirm')) return;
    const r = $('confirm').getBoundingClientRect();
    if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) $('confirm').close();
  });
  $('confirmLock').addEventListener('click', () => {
    const result = act({ type: 'lock' }, Number($('confirmLock').dataset.seq));
    $('confirm').close();
    $('confirmThumbs').innerHTML = '';
    if (!result.ok) return;
    render();
    settle();
    if (now().round) showSealed();
  });
  $('sealedGo').addEventListener('click', () => $('sealed').close());
  for (const id of ['sealed', 'confirm', 'menu']) $(id).addEventListener('close', settle);

  /* ---- 菜单与首页 ---- */
  $('menuOpen').addEventListener('click', () => {
    $('menuAgain').textContent = '这一局从头再来';
    $('menuAgain').dataset.sure = '';
    open($('menu'));
  });
  $('menuBack').addEventListener('click', () => $('menu').close());
  $('menuAgain').addEventListener('click', e => {
    if (!e.target.dataset.sure) {
      e.target.dataset.sure = '1';
      e.target.textContent = '再点一次，四轮进度清零';
      return settle();
    }
    $('menu').close();
    begin(game.mode, game.seed);
  });
  $('menuHome').addEventListener('click', () => {
    $('menu').close();
    page = 'home';
    veiled = true;
    aim = notice = null;
    render();
    settle();
  });
  $('resume').addEventListener('click', () => {
    game = game || load()?.game;
    if (!game) return render();
    enter();
    if (game.over) page = 'result';
    render();
  });

  /* 刷新后直接回到最后一次有效动作；从另一个种子链接进来则先停在首页 */
  const saved = load();
  if (saved && saved.link === link) {
    game = saved.game;
    enter();
    if (game.over) page = 'result';
  }
  render();
  settleUntil = 0;
})();
