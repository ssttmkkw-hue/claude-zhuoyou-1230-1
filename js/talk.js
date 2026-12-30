/* 话头：两人默契揭晓后，给每张图配几句可以开口问的话。先按画里具体的东西和这轮的词问（js/asks.js），再按谁选的、押没押问，
   几种穿插着来，不参与计分。
   同一局同一张图每次从同一句开始，“换个问题”按顺序往后翻；隔几局再见到这张图，换一句打头。 */
(function (root) {
  'use strict';
  /* a 是选了它的人，b 是没选的人，w 是提示词 */
  const LONE = [
    (a, b, w) => `${a}，这张哪里让你想到“${w}”？`,
    (a, b) => `${b}先猜猜，${a}为什么选它？`,
    a => `${a}，这张图让你想起过什么事？`,
    (a, b) => `${b}，${a}选了它，你意外吗？`,
    a => `${a}，你先看到的是画里的什么？`,
    (a, b) => `${b}，要是给它换个词，你会写什么？`,
    (a, b) => `${b}，你原以为${a}会选哪张？`
  ];
  const BOTH = [
    () => '你们先看到的，是画里的同一处吗？',
    w => `为什么它像“${w}”？两个人各说一个理由`,
    () => '看到它，会想起哪件一起经历过的事？',
    () => '选的时候，猜到对方也会选它吗？'
  ];
  /* 不在一处时，话头是拿去发给对方的 */
  const FAR_MINE = [
    () => '跟朋友说说，你是怎么想到它的',
    () => '猜猜朋友为什么没选它，再去问',
    () => '告诉朋友，这张让你想起了什么'
  ];
  const FAR_THEIRS = [
    w => `发消息问问朋友：这张哪里像“${w}”？`,
    () => '猜猜朋友先看到的是什么，再去问',
    () => '朋友选了它，你意外吗？回一句过去'
  ];
  const FAR_BOTH = [
    () => '问问朋友：先看到的是画里的什么？',
    w => `各写一句它为什么像“${w}”，再对一对`,
    () => '跟朋友说说，它让你想起了什么'
  ];
  /* 每类词再添一句 */
  const THEME = {
    people: '画里要是你们俩，谁会站在哪儿？',
    days: '最近哪一天，像这张图？',
    wonder: '接下来画里会发生什么？一人编一句',
    heart: '什么时候的你，会第一眼就选它？'
  };

  /* names：两席的称呼；me：不在一处时屏幕前的人坐哪一席，坐在一起则为 null。
     past：这张图以前翻开过几次，和上回同一个人一起看到时配的词（见 XZRecord.shown）。每多见一次就往后换一句打头。 */
  function questions({ card, who, bets }, { word, seed, names, me = null, past }) {
    const far = me !== null, both = who.length === 2, { times = 0, word: before = '' } = past || {};
    const [a, b] = [names[who[0]], names[1 - who[0]]];
    const pool = far ? (both ? FAR_BOTH : who[0] === me ? FAR_MINE : FAR_THEIRS).map(f => f(word))
      : both ? BOTH.map(f => f(word)) : LONE.map(f => f(a, b, word));
    pool.push(THEME[root.XZThemes.find(t => t.words.includes(word)).id]);
    const from = Math.floor(root.XZAI.chance(seed, card) * pool.length);
    const general = [...pool.slice(from), ...pool.slice(0, from)];
    /* 画的三句先问哪句只看是哪张图，再见时才能接着往后换。选图的人先答；都选了就不点名；不在一处时是拿去发给对方的 */
    const turn = (text, ...key) => {
      const list = text.split('|'), at = Math.floor(root.XZAI.chance(card, ...key) * list.length) + times;
      return list.map((_, i) => list[(at + i) % list.length]).map(q => far ? `问问朋友：${q}` : both ? q : `${a}，${q}`);
    };
    const own = turn(root.XZAsks[card], 'own'), about = turn(root.XZWordAsks[word], word);
    const again = !before ? [] : [before === word ? `上回也是“${word}”配它，这回看到的还是同一处吗？` : `上回它配“${before}”，这回配“${word}”，看法变了吗？`];
    const list = [own[0], ...again, about[0], own[1], general[0], own[2], about[1], ...general.slice(1)];
    if (both || !bets.length) return list;
    return [far ? (who[0] === me ? '你最有把握的就是它。发给朋友，问问当时怎么看' : '朋友最有把握的就是它。问问当时看到了什么')
      : `${a}最有把握的就是它。${b}，你当时看到了什么？`, ...list];
  }

  root.XZTalk = { questions };
})(globalThis);
