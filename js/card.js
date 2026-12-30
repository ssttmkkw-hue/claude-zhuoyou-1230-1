/* 默契图片：把两人默契的结果排成一张竖图，返回独立的 SVG 文字，由页面转成 PNG。
   两人想到一处的图和聊来的图都放进去；最难得的一张放大。图里带首页的二维码。纯函数，不碰页面。 */
(function (root) {
  'use strict';
  const W = 1080, EDGE = 72, INNER = W - 2 * EDGE, GAP = 24, CAP = 58;
  const HERO = [432, 540], TOP = 160;
  const SONG = "'Songti SC','STSong','Noto Serif CJK SC','Source Han Serif SC',SimSun,serif";
  const SANS = "-apple-system,'PingFang SC','Noto Sans CJK SC','Microsoft YaHei',sans-serif";
  const INK = { ground: '#17352f', raised: '#234a42', text: '#f1f5ee', soft: '#b6cdc4', mark: '#ffc23d', dark: '#2a1d00' };
  const safe = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const text = (x, y, size, fill, t, more = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${more}>${safe(t)}</text>`;
  const song = `font-family="${SONG}" font-weight="700"`, mid = 'text-anchor="middle"';

  /* 要放的图，最难得的在最前：押中多的优先，再挑平常最不容易想到的。
     一张都没重合时，用聊来的；连聊来的也没有，就用两人第一轮押的。 */
  function items(game) {
    const P = root.XZPair, pages = game.rounds.map(t => ({ word: t.topic.word, keep: t.keep, all: P.pages(t) }));
    const both = pages.flatMap(({ word, all }) => all.filter(x => x.points).map(x => ({ card: x.card, word, tag: ['', '押中', '都押中'][x.bets.length], bets: x.bets.length })));
    const kept = pages.filter(p => p.keep).map(p => ({ card: p.keep, word: p.word, tag: '聊来的', bets: 0, kept: true }));
    const best = both.slice().sort((a, b) => b.bets - a.bets || root.XZAI.common(a.word, a.card) - root.XZAI.common(b.word, b.card))[0];
    const list = best ? [best, ...both.filter(x => x !== best), ...kept] : kept;
    return list.length ? list : pages[0].all.filter(x => x.bets.length).map(x => ({ card: x.card, word: pages[0].word, tag: '各押各的', bets: 0, kept: true }));
  }

  /* 剩下的图最多排几列：越少越大 */
  const columns = n => n <= 3 ? 3 : n === 4 ? 4 : n <= 6 ? 3 : n <= 8 ? 4 : 5;

  /* who 是对方的名字，没写就叫“我们俩”；day 是那天的写法；url 是二维码里的网址 */
  function build(game, { who = '', day = '', url = '' } = {}) {
    const [hero, ...rest] = items(game), sum = root.XZPair.total(game), met = game.rounds.reduce((n, t) => n + root.XZPair.pages(t).filter(x => x.points).length, 0);
    const defs = [], out = [];
    const picture = (x, y, w, h, it, r) => {
      const id = `c${defs.length}`;
      defs.push(`<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/></clipPath>`);
      out.push(`<g clip-path="url(#${id})"><svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 160 200">${root.XZScenes[it.card].art}</svg></g>`,
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="${it.kept ? INK.soft : INK.mark}" stroke-width="${it.bets ? 8 : it.kept ? 3 : 4}"/>`);
      if (!it.tag) return;
      const size = w > 300 ? 30 : 24, wide = it.tag.length * size + 24;
      out.push(`<rect x="${x + w - wide - 10}" y="${y + 10}" width="${wide}" height="${size + 16}" rx="${(size + 16) / 2}" fill="${it.kept ? INK.text : INK.mark}"/>`,
        text(x + w - wide / 2 - 10, y + 10 + size + 3, size, INK.dark, it.tag, `${mid} font-weight="700"`));
    };

    out.push(text(EDGE, 108, 40, INK.soft, '心照图鉴', song), text(W - EDGE, 106, 28, INK.soft, day, 'text-anchor="end"'));
    picture(EDGE, TOP, ...HERO, hero, 18);
    const x = EDGE + HERO[0] + 48;
    out.push(text(x, TOP + 48, 40, INK.text, who ? `我和${who}` : '我们俩', 'font-weight="600"'),
      text(x, TOP + 146, 72, INK.mark, root.XZPair.title(sum), song),
      `<text x="${x}" y="${TOP + 268}" fill="${INK.text}" font-weight="700" font-size="96">${sum}<tspan font-size="30" font-weight="400" fill="${INK.soft}" dx="12">分，满分 ${root.XZPair.MOST}</tspan></text>`,
      text(x, TOP + 330, 32, INK.text, met ? `四个词，${met} 张想到一处` : '没有重合，正好聊聊'),
      `<path d="M${x} ${TOP + 376}h${W - EDGE - x}" stroke="${INK.raised}" stroke-width="3"/>`,
      text(x, TOP + 458, 60, INK.text, `“${hero.word}”`, `${song} dx="-22"`),
      text(x, TOP + 516, 28, INK.soft, met ? (hero.bets === 2 ? '两人都把宝押在这张上' : hero.bets ? '有人押了它，押中了' : '这张最难得') : hero.tag === '聊来的' ? '聊过之后一起收下的' : '两个人看见两种样子'));

    let y = TOP + HERO[1] + 48;
    if (rest.length) {
      const cols = columns(rest.length), w = (INNER - GAP * (cols - 1)) / cols, h = w * 1.25;
      /* 各行张数尽量平均，不留只有一张的末行 */
      const rows = Math.ceil(rest.length / cols);
      for (let i = 0, k = 0; k < rows; k++) {
        const row = rest.slice(i, i += Math.ceil((rest.length - i) / (rows - k))), left = (W - row.length * w - (row.length - 1) * GAP) / 2;
        row.forEach((it, k) => {
          const at = left + k * (w + GAP);
          picture(at, y, w, h, it, 12);
          out.push(text(at + w / 2, y + h + 42, 30, INK.text, it.word, `${mid} ${song}`));
        });
        y += h + CAP + 14;
      }
      y += 14;
    }

    /* 底栏：一句话和二维码。对齐到整像素，码才清楚 */
    y = Math.round(y);
    const code = url ? root.XZQR.encode(url) : null, CELL = 5, size = code ? (code.length + 8) * CELL : 0, foot = code ? size + 56 : 150;
    out.push(`<path d="M0 ${y}H${W}V${y + foot}H0Z" fill="${INK.raised}"/>`,
      text(EDGE, y + foot / 2 - 14, 36, INK.text, '看一个词，挑四张图', 'font-weight="600"'),
      text(EDGE, y + foot / 2 + 38, 30, INK.soft, code ? '扫码试试，你们会想到一处吗' : '你们会想到一处吗'));
    if (code) {
      const qx = W - EDGE - size, qy = y + 28;
      const cells = code.flatMap((row, r) => row.map((on, c) => on ? `M${c + 4} ${r + 4}h1v1h-1z` : '')).join('');
      out.push(`<rect x="${qx}" y="${qy}" width="${size}" height="${size}" fill="#fff"/><path transform="translate(${qx} ${qy}) scale(${CELL})" d="${cells}" fill="#000" shape-rendering="crispEdges"/>`);
    }
    const H = Math.round(y + foot);
    return { width: W, height: H, count: 1 + rest.length,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${SANS}"><defs>${defs.join('')}</defs><rect width="${W}" height="${H}" fill="${INK.ground}"/>${out.join('')}</svg>` };
  }

  root.XZCard = { items, build, columns };
})(globalThis);
