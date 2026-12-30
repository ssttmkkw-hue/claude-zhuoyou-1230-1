(function () {
  'use strict';
  const { MAX_PICKS, createRound, togglePick, lockPicks, sealRound, remaining, pointProblem, pointCard, scores, standings, seatView } = XZRules;
  const ME = 0;
  const $ = id => document.getElementById(id);
  const LENS = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="6.5" cy="6.5" r="4.5"/><path d="M10 10l4.5 4.5"/></svg>';
  const GUIDE = `挑出别人也会想到的图，1–${MAX_PICKS} 张`;
  const FULL = `最多 ${MAX_PICKS} 张，先取消一张再选`;

  /* 网址带 ?seed=… 时用指定的种子，同一种子的题目和对手完全一样 */
  const seed = new URLSearchParams(location.search).get('seed') || String(crypto.getRandomValues(new Uint32Array(1))[0]);
  let topic = null;     // 当前题：词、九宫格、三名对手的勾选
  let roundNo = 0;      // 从 0 起，决定题目和首位指图的人
  let state;            // 选图阶段
  let round = null;     // 锁定后的四席局面
  let aim = null;       // 轮到自己时已点中、还没确认的图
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

  function hint(text, warn) {
    $('hint').textContent = text;
    $('hint').classList.toggle('warn', !!warn);
  }

  const seatName = s => XZSeats[s].name;
  const badge = s => `<i class="badge s${s}">${XZSeats[s].mark}</i>`;
  const nth = card => state.cards.indexOf(card) + 1;
  const names = list => list.map(seatName).join('、');

  function start(index) {
    roundNo = index;
    round = null;
    aim = null;
    topic = XZDeal.deal(seed, index, topic ? topic.cards : []);
    state = createRound(topic);
    $('result').hidden = true;
    $('grid').hidden = false;
    $('word').textContent = state.word;
    $('previewWord').textContent = state.word;
    $('grid').innerHTML = state.cards.map((id, i) => `
      <div class="card">
        <button type="button" class="pick" data-card="${id}" aria-label="第 ${i + 1} 张，${XZScenes[id].alt}">${XZArt(id)}</button>
        <button type="button" class="zoom" data-zoom="${i}" aria-label="放大第 ${i + 1} 张"><span>${LENS}</span></button>
      </div>`).join('');
    hint(GUIDE);
    render();
    settle();
  }

  function render() {
    $('seats').hidden = !round;
    $('minds').hidden = !!round;
    document.body.classList.toggle('revealing', !!round);
    if (round) return renderRound();
    const n = state.picks.length;
    $('count').innerHTML = `已选 <b>${n}</b> / ${MAX_PICKS}`;
    for (const b of $('grid').querySelectorAll('.pick')) {
      b.setAttribute('aria-pressed', state.picks.includes(b.dataset.card));
    }
    $('action').textContent = n ? `锁定 ${n} 张` : '先选一张图';
    $('action').setAttribute('aria-disabled', !n);
  }

  /* ---- 揭图 ---- */

  const WHY = {
    unpicked: '你没选这张，只能指自己选过的图',
    revealed: '这张已经揭开了'
  };

  function renderSeats() {
    const last = round.ledger.at(-1);
    $('seats').innerHTML = scores(round).map(({ seat: s, total }) => {
      const gain = last && last.gains[s];
      const status = round.fallen[s] ? '坠落' : `剩 ${remaining(round, s).length} 张`;
      return `<li class="seat${round.turn === s ? ' turn' : ''}${round.fallen[s] ? ' fallen' : ''}"${round.turn === s ? ' aria-current="true"' : ''}>
        <span class="who">${badge(s)}<b>${total}</b>${gain ? `<em>+${gain}</em>` : '<small>星</small>'}</span>
        <span class="status">${round.dark === s ? '<u aria-hidden="true">☾</u><span class="sr">黑暗，</span> ' : ''}${status}</span></li>`;
    }).join('');
  }

  function renderRound() {
    const done = round.phase === 'done';
    const myTurn = round.turn === ME;
    const last = round.ledger.at(-1);
    $('count').innerHTML = `第 <b>${roundNo + 1}</b> 轮`;
    renderSeats();
    state.cards.forEach((id, i) => {
      const cell = $('grid').children[i];
      const pick = cell.querySelector('.pick');
      const entry = round.ledger.find(e => e.card === id);
      const mine = round.picks[ME].includes(id);
      pick.setAttribute('aria-pressed', mine);
      pick.setAttribute('aria-disabled', !!pointProblem(round, ME, id));
      pick.setAttribute('aria-label', `第 ${i + 1} 张，${XZScenes[id].alt}` +
        (mine ? '，你选过' : '') + (entry ? `，已揭开，${names(entry.who)}选了` : '') + (aim === id ? '，准备指这张' : ''));
      cell.classList.toggle('open', !!entry);
      cell.classList.toggle('aim', aim === id);
      cell.classList.toggle('last', !!last && last.card === id && aim === null);
      cell.querySelector('.hits')?.remove();
      if (entry) pick.insertAdjacentHTML('beforeend',
        `<span class="hits" aria-hidden="true">${entry.who.map(badge).join('')}${entry.fell ? '<i class="fell">坠落</i>' : ''}</span>`);
    });
    const text = done ? '看结算' : myTurn ? (aim ? `指第 ${nth(aim)} 张` : '点一张你选过的图') : `看${seatName(round.turn)}指图`;
    $('action').textContent = text;
    $('action').setAttribute('aria-disabled', myTurn && !aim);
  }

  function describe(entry) {
    const head = `${seatName(entry.seat)}指第 ${nth(entry.card)} 张`;
    if (entry.fell) return `${head}，没有别人选，坠落`;
    const star = entry.who.length === 2 ? 3 : 2;
    const out = entry.who.filter(s => !entry.gains[s]);
    return `${head}，${names(entry.who)}都选了，各得 ${star} 星` + (out.length ? `（${names(out)}已坠落，不得星）` : '');
  }

  /* 揭开后才调用：对手各自看到了什么。没人附和时，再说说别人为什么没选。 */
  function reasons(card, who, fell) {
    const word = state.word;
    const lines = XZSeats.map((_, s) => s).filter(s => s !== ME && (fell || who.includes(s))).map(s => {
      const { group, found, seen } = XZAI.outlook(word, card, s);
      const head = `${seatName(s)}看${group}`;
      if (who.includes(s)) {
        if (found.length) return `${head}：${found.join('、')}${fell ? '，选了' : ''}`;
        const other = XZAI.whyPicked(word, card, s);
        return other.length ? `${head}没有收获，靠的是${other.join('、')}` : `${head}没有收获，只是挑了最接近的`;
      }
      if (!found.length) return `${head}：${seen.join('、')}，不搭题`;
      return XZAI.score(word, card, s) > XZAI.BAR + XZAI.NOISE ? `${head}：${found.join('、')}，但有更想选的` : `${head}：只有${found.join('、')}，把握不够`;
    });
    return `<small>${fell ? '<b>误判在哪</b>' : ''}${lines.map(l => `<span>${l}</span>`).join('')}</small>`;
  }

  function narrate() {
    const last = round.ledger.at(-1);
    const parts = last ? [describe(last)] : [];
    if (round.phase === 'done') parts.push('没有人能再指图了');
    else {
      if (round.passed.length) parts.push(`${names(round.passed)}没有图可指，跳过`);
      if (round.turn === ME) parts.push(last ? '轮到你了' : '你先指，点一张自己选的图');
      else if (!last) parts.push(`这轮${seatName(round.turn)}先指`);
    }
    hint(parts.join('。'));
  }

  function seal() {
    round = sealRound({
      word: state.word, cards: state.cards,
      picks: [state.picks, ...topic.rivals],
      first: roundNo % XZSeats.length
    });
    $('sealedTally').innerHTML = XZSeats.map((seat, s) =>
      `<li${round.dark === s ? ' class="dark"' : ''}>${badge(s)}<span>${seat.name}</span><b>${round.picks[s].length} 张</b></li>`).join('');
    $('sealedDark').textContent = round.dark === null
      ? '最多的不止一人，这轮没有人在黑暗里。'
      : `☾ ${seatName(round.dark)}选得最多，在黑暗里。`;
    narrate();
    render();
    open($('sealed'));
  }

  function play(seat, card, seq) {
    const result = pointCard(round, seat, card, seq);
    if (!result.ok) return;
    round = result.state;
    aim = null;
    narrate();
    render();
    settle();
  }

  /* 点中一张自己的图作为准备，底部按钮再确认 */
  function aimAt(card) {
    if (round.phase === 'done') return;
    if (round.turn !== ME) return hint(`现在轮到${seatName(round.turn)}，点下面的按钮继续`, true);
    const problem = pointProblem(round, ME, card);
    if (problem) return hint(WHY[problem], true);
    aim = card;
    hint(`准备指第 ${nth(card)} 张，点下面的按钮确认`);
    render();
  }

  function advance() {
    if (round.phase === 'done') return $('result').hidden ? showResult() : start(roundNo + 1);
    if (round.turn !== ME) return play(round.turn, XZAI.choosePoint(seatView(round, round.turn)), round.seq);
    if (aim) return play(ME, aim, round.seq);
    hint('先点一张你选过、还没揭开的图', true);
  }

  function showResult() {
    const table = standings(round);
    const me = table.find(r => r.seat === ME);
    const tied = table.filter(r => r.rank === me.rank).length > 1;
    hint(`你得 ${me.total} 星，${tied ? '并列' : ''}第 ${me.rank} 名`);
    const rows = table.map(r => {
      const sum = r.got.length ? r.got.join('＋') : '没有得星';
      const note = r.penalty ? `，黑暗坠落 −${r.penalty}`
        : round.dark === r.seat ? (round.fallen[r.seat] ? '，黑暗坠落 −0' : '，黑暗但没坠落，不扣')
        : round.fallen[r.seat] ? '，坠落' : '';
      return `<li${r.seat === ME ? ' class="me"' : ''}><span class="rank">${r.rank}</span>${badge(r.seat)}
        <span class="sum"><b>${seatName(r.seat)}</b><small>${sum}${note}</small></span><span class="total">${r.total} 星</span></li>`;
    }).join('');
    const log = round.ledger.map(e => `<li${e.fell ? ' class="miss"' : ''}>${XZArt(e.card)}<span>${describe(e)}${reasons(e.card, e.who, e.fell)}</span></li>`).join('');
    const shut = state.cards.filter(c => !round.revealed.includes(c) && round.picks.some(p => p.includes(c)))
      .map(c => {
        const who = [0, 1, 2, 3].filter(s => round.picks[s].includes(c));
        return `<li class="shut">${XZArt(c)}<span>第 ${nth(c)} 张没人揭开。${names(who)}选过，不计星${reasons(c, who, false)}</span></li>`;
      }).join('');
    $('result').innerHTML = `<ol class="board">${rows}</ol><h2>逐图得星</h2><ol class="log">${log}${shut}</ol>
      <p class="note">对手先在图里找和提示词有关的东西，把握够了才选。情绪是预先标注的，和你的感受不同很正常。</p>`;
    $('grid').hidden = true;
    $('result').hidden = false;
    $('result').scrollTop = 0;
    $('action').textContent = '再来一轮';
    settle();
  }

  function toggle(card) {
    const result = togglePick(state, card);
    state = result.state;
    if (result.ok) hint(GUIDE);
    else if (result.reason === 'full') hint(FULL, true);
    render();
    return result;
  }

  function renderPreview(message) {
    const id = state.cards[previewAt];
    const picked = state.picks.includes(id);
    const entry = round && round.ledger.find(e => e.card === id);
    $('previewArt').innerHTML = XZArt(id);
    $('previewCaption').textContent = message || `${previewAt + 1} / ${state.cards.length}　${entry ? describe(entry) : XZScenes[id].alt}`;
    if (entry) $('previewCaption').insertAdjacentHTML('beforeend', reasons(id, entry.who, entry.fell));
    const problem = round && pointProblem(round, ME, id);
    $('previewPick').textContent = round
      ? (!problem ? '准备指这张' : entry ? '已揭开' : picked ? '✓ 你选过' : '你没选这张')
      : picked ? '✓ 已选，点此取消' : '选这张';
    $('previewPick').setAttribute('aria-disabled', !!problem);
  }

  function stepPreview(delta) {
    previewAt = (previewAt + delta + state.cards.length) % state.cards.length;
    renderPreview();
  }

  function open(dialog) {
    dialog.showModal();
    settle();
  }

  $('grid').addEventListener('click', e => {
    const zoom = e.target.closest('.zoom');
    if (zoom) {
      previewAt = Number(zoom.dataset.zoom);
      renderPreview();
      open($('preview'));
      return;
    }
    const pick = e.target.closest('.pick');
    if (pick) (round ? aimAt : toggle)(pick.dataset.card);
  });

  $('previewPick').addEventListener('click', () => {
    if (round) {
      if (pointProblem(round, ME, state.cards[previewAt])) return;
      aimAt(state.cards[previewAt]);
      $('preview').close();
      return;
    }
    const result = toggle(state.cards[previewAt]);
    renderPreview(result.reason === 'full' ? FULL : '');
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
    $('grid').querySelector(`[data-zoom="${previewAt}"]`).focus({ preventScroll: true });
  });

  $('action').addEventListener('click', () => {
    if (round) {
      advance();
      return;
    }
    if (!state.picks.length) {
      hint('至少选 1 张才能锁定', true);
      return;
    }
    hint(GUIDE);
    $('confirmTitle').textContent = `锁定这 ${state.picks.length} 张？`;
    $('confirmThumbs').innerHTML = state.cards.filter(id => state.picks.includes(id)).map(XZArt).join('');
    open($('confirm'));
  });
  $('confirmBack').addEventListener('click', () => $('confirm').close());
  $('confirm').addEventListener('click', e => {
    if (e.target !== $('confirm')) return;
    const r = $('confirm').getBoundingClientRect();
    if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) $('confirm').close();
  });
  $('confirmLock').addEventListener('click', () => {
    const result = lockPicks(state);
    state = result.state;
    $('confirm').close();
    if (result.ok) seal();
  });
  $('sealedGo').addEventListener('click', () => $('sealed').close());
  $('sealed').addEventListener('close', settle);
  $('confirm').addEventListener('close', settle);

  $('minds').innerHTML = XZSeats.map((seat, s) => s === ME ? '' : `<span>${badge(s)}${seat.name}看${XZAI.favours(s)}</span>`).join('');
  start(0);
  settleUntil = 0;
})();
