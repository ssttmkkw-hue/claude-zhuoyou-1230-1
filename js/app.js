(function () {
  'use strict';
  const { MAX_PICKS, createRound, togglePick, lockPicks } = XZRules;
  const $ = id => document.getElementById(id);
  const LENS = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="6.5" cy="6.5" r="4.5"/><path d="M10 10l4.5 4.5"/></svg>';
  const GUIDE = `挑出别人也会想到的图，1–${MAX_PICKS} 张`;
  const FULL = `最多 ${MAX_PICKS} 张，先取消一张再选`;

  let topicIndex = 0;
  let state;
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

  function start(index) {
    topicIndex = index % XZTopics.length;
    state = createRound(XZTopics[topicIndex]);
    $('word').textContent = state.word;
    $('previewWord').textContent = state.word;
    $('grid').innerHTML = state.cards.map((id, i) => `
      <div class="card">
        <button type="button" class="pick" data-card="${id}" aria-label="第 ${i + 1} 张，${XZScenes[id].alt}">${XZArt(id)}</button>
        <button type="button" class="zoom" data-zoom="${i}" aria-label="放大第 ${i + 1} 张"><span>${LENS}</span></button>
      </div>`).join('');
    hint(GUIDE);
    render();
  }

  function render() {
    const n = state.picks.length;
    const locked = state.phase === 'locked';
    $('count').innerHTML = `已选 <b>${n}</b> / ${MAX_PICKS}`;
    $('grid').classList.toggle('locked', locked);
    for (const b of $('grid').querySelectorAll('.pick')) {
      b.setAttribute('aria-pressed', state.picks.includes(b.dataset.card));
      b.setAttribute('aria-disabled', locked);
    }
    $('action').textContent = locked ? '换个词再选' : n ? `锁定 ${n} 张` : '先选一张图';
    $('action').setAttribute('aria-disabled', !locked && !n);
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
    $('previewArt').innerHTML = XZArt(id);
    $('previewCaption').textContent = message || `${previewAt + 1} / ${state.cards.length}　${XZScenes[id].alt}`;
    const locked = state.phase === 'locked';
    $('previewPick').textContent = locked ? (picked ? '✓ 已锁定' : '没有选这张') : picked ? '✓ 已选，点此取消' : '选这张';
    $('previewPick').setAttribute('aria-disabled', locked);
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
    if (pick) toggle(pick.dataset.card);
  });

  $('previewPick').addEventListener('click', () => {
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
    if (state.phase === 'locked') {
      start(topicIndex + 1);
      settle();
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
    if (result.ok) hint('已锁定。试玩版到这里，对手和揭图还没开放');
    render();
  });
  $('confirm').addEventListener('close', settle);

  start(0);
})();
