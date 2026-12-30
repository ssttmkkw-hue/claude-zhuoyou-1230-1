/* 前两册的增页：p121–p126 归第一册，p127–p132 归第二册。画法与约束同 scenes.js：画布 160×200，不用 id，alt 只写看得见的东西。
   只有第 17 轮起新开的局会用到（见 js/data.js 的 EXTRA），以前的种子不会遇到它们。 */
(function (root) {
  'use strict';
  const at = (x, y, s, turn, art) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">${art}</g>`;
  const dots = (c, ...list) => `<g fill="${c}">${list.map(([x, y, r = 2.2]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
  const leaf = (x, y, s, c, turn = 0) => at(x, y, s, turn, `<path d="M0 0Q-12-14 0-32Q12-14 0 0Z" fill="${c}"/><path d="M0 4V-24" stroke="#00000033" stroke-width="2"/>`);
  const petal = (x, y, c, turn) => `<ellipse cx="${x}" cy="${y}" rx="3.4" ry="2.2" fill="${c}" transform="rotate(${turn} ${x} ${y})"/>`;
  /* 一朵烟花：n 根光芒，半径 r */
  const burst = (x, y, r, c, n = 12) => `<g stroke="${c}" stroke-width="2.6" stroke-linecap="round">${Array.from({ length: n }, (_, i) => {
    const a = i * 2 * Math.PI / n, f = k => `${(x + Math.cos(a) * r * k).toFixed(1)} ${(y + Math.sin(a) * r * k).toFixed(1)}`;
    return `<path d="M${f(.35)}L${f(i % 2 ? .8 : 1)}"/>`;
  }).join('')}</g><circle cx="${x}" cy="${y}" r="${(r * .16).toFixed(1)}" fill="#fff8dc"/>`;

  Object.assign(root.XZScenes, {
    p121: { alt: '从车窗望出去，对面列车亮灯的窗里也有个小孩在招手', art: `
      <rect width="160" height="200" fill="#27385c"/><path d="M0 20H160V34H0Z" fill="#1c2a48"/>
      <path d="M0 44H160V146H0Z" fill="#c9503c"/><path d="M0 44H160V54H0Z" fill="#8f3329"/><path d="M0 122H160V130H0Z" fill="#ffd97a"/><path d="M0 146H160V156H0Z" fill="#1b2235"/>
      <rect x="44" y="62" width="70" height="52" rx="6" fill="#6f251e"/><rect x="48" y="66" width="62" height="44" rx="4" fill="#ffe08a"/><rect x="-24" y="62" width="54" height="52" rx="6" fill="#6f251e"/><rect x="-20" y="66" width="46" height="44" rx="4" fill="#f3c765"/><rect x="128" y="62" width="54" height="52" rx="6" fill="#6f251e"/><rect x="132" y="66" width="46" height="44" rx="4" fill="#f3c765"/>
      <path d="M62 110Q62 96 78 95Q94 96 94 110Z" fill="#2f7d86"/><circle cx="78" cy="84" r="11.500" fill="#f2c19c"/><path d="M66 83Q66 70 79 70Q91 71 90 82Q80 80 76 75Q73 81 66 83Z" fill="#4a2a20"/><circle cx="74.500" cy="86" r="1.500" fill="#3a211a"/><circle cx="82" cy="86" r="1.500" fill="#3a211a"/><path d="M75 90q3.500 3 6 0" stroke="#3a211a" stroke-width="1.600" fill="none" stroke-linecap="round"/>
      <path d="M91 102L101 86" stroke="#2f7d86" stroke-width="6" stroke-linecap="round"/><circle cx="102.500" cy="81" r="4.600" fill="#f2c19c"/>
      <path d="M0 0H160V200H0ZM16 26Q16 14 28 14H132Q144 14 144 26V150Q144 162 132 162H28Q16 162 16 150Z" fill="#5a4152" fill-rule="evenodd"/><rect x="16" y="14" width="128" height="148" rx="12" fill="none" stroke="#a98a9c" stroke-width="4"/><path d="M0 166H160V178H0Z" fill="#a98a9c"/><path d="M0 178H160V200H0Z" fill="#46313f"/>
      <path d="M16 200Q16 166 46 163Q76 166 76 200Z" fill="#e0a13c"/><circle cx="46" cy="144" r="20" fill="#2c1b22"/><path d="M29 151Q46 160 63 151L62 159Q46 168 30 159Z" fill="#c9503c"/>
      <path d="M68 180L88 146" stroke="#e0a13c" stroke-width="12" stroke-linecap="round"/><path d="M86 146Q82 132 88 130L92 138L95 126L99 138L105 129L102 144Q98 154 86 146Z" fill="#e5ae88"/>
      <path d="M112 24L92 58M126 26L98 72" stroke="#fff" stroke-width="4" opacity=".28" stroke-linecap="round"/>` },

    p122: { alt: '树枝上挂着两只秋千，一只坐着小孩，另一只落满花瓣', art: `
      <rect width="160" height="200" fill="#bfe3dc"/><circle cx="122" cy="84" r="22" fill="#fff4cf"/><path d="M0 134Q44 112 92 128T160 120V200H0Z" fill="#8fc48a"/><path d="M0 158Q80 142 160 160V200H0Z" fill="#6aa86c"/>
      <path d="M0 200V20Q10 30 12 44Q60 34 160 42V54Q70 48 18 62Q14 130 22 200Z" fill="#6b4231"/>
      <g fill="#f2a5b8"><circle cx="10" cy="14" r="24"/><circle cx="44" cy="22" r="22"/><circle cx="80" cy="12" r="24"/><circle cx="116" cy="24" r="21"/><circle cx="150" cy="14" r="25"/></g><g fill="#fbd0da"><circle cx="4" cy="6" r="14"/><circle cx="50" cy="12" r="13"/><circle cx="86" cy="2" r="14"/><circle cx="122" cy="14" r="12"/><circle cx="154" cy="4" r="13"/></g>
      <path d="M44 50L42 140M78 50L76 140M100 48V146M134 48V146" stroke="#fff6e2" stroke-width="3"/>
      <path d="M38 138H80V146H38Z" fill="#a8502f"/><path d="M96 144H138V152H96Z" fill="#a8502f"/>
      <path d="M46 138Q44 106 59 104Q74 106 72 138Z" fill="#e8b23a"/><circle cx="59" cy="92" r="13" fill="#3a2430"/><path d="M47 88Q59 74 71 88L74 96Q59 90 44 96Z" fill="#c23f38"/><path d="M48 116L43 108M70 116L77 108" stroke="#e8b23a" stroke-width="7" stroke-linecap="round"/><circle cx="43" cy="106" r="3.600" fill="#f2c19c"/><circle cx="77" cy="106" r="3.600" fill="#f2c19c"/>
      ${petal(104, 143, '#fbd0da', 10)}${petal(112, 142, '#f2a5b8', -20)}${petal(120, 143, '#fbd0da', 24)}${petal(128, 142, '#f2a5b8', 0)}${petal(116, 138, '#fff', 12)}${petal(124, 138, '#fbd0da', -16)}
      ${petal(112, 176, '#fbd0da', 20)}${petal(134, 170, '#f2a5b8', -30)}${petal(94, 184, '#fff', 8)}${petal(52, 178, '#fbd0da', -12)}${petal(146, 188, '#fbd0da', 14)}${petal(118, 96, '#f2a5b8', 40)}${petal(88, 78, '#f2a5b8', -40)}${petal(148, 110, '#fff', 30)}${petal(32, 100, '#f2a5b8', 60)}
      <ellipse cx="59" cy="184" rx="24" ry="4" fill="#4f8a55"/><ellipse cx="117" cy="188" rx="22" ry="3.600" fill="#4f8a55"/>` },

    p123: { alt: '透过门上很大的锁孔，看见屋里亮着灯，地上有一匹木马', art: `
      <rect width="160" height="200" fill="#ffd98a"/><path d="M30 126H130V180H30Z" fill="#c9784a"/><path d="M40 126L30 180M80 126V180M110 126L124 180" stroke="#a85f38" stroke-width="2.600"/><path d="M36 60H72V96H36Z" fill="#7fb7c4"/><path d="M54 60V96M36 78H72" stroke="#fff3d6" stroke-width="3"/>
      <path d="M96 30V48" stroke="#7a4a22" stroke-width="2.600"/><path d="M82 64L89 47H103L110 64Z" fill="#c23f38"/><circle cx="96" cy="66" r="4.600" fill="#fffbe6"/>
      <path d="M58 144Q82 160 106 143" stroke="#7a3f2a" stroke-width="5.600" fill="none" stroke-linecap="round"/><path d="M68 126L63 147M76 128L74 151M92 128L94 151M98 124L103 146" stroke="#e8e0d0" stroke-width="5.600"/>
      <path d="M64 128Q62 112 76 112H88L92 92Q94 84 102 86L112 96Q112 102 106 102L101 101L102 124Q100 130 92 130H72Q64 132 64 128Z" fill="#fff8ea"/><path d="M90 94Q84 98 86 112L93 110Q92 100 97 88Z" fill="#c23f38"/><path d="M73 111H90V121H73Z" fill="#2f7d86"/><circle cx="101" cy="93" r="1.700" fill="#3a211a"/><path d="M64 120Q54 118 55 132" stroke="#c23f38" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M0 0H160V200H0ZM80 32A40 40 0 0 0 56 104L44 166H116L104 104A40 40 0 0 0 80 32Z" fill="#33253f" fill-rule="evenodd"/>
      <path d="M14 0V200M146 0V200" stroke="#251a30" stroke-width="4"/><path d="M80 12Q124 12 134 60L128 178Q80 196 32 178L26 60Q36 12 80 12ZM80 32A40 40 0 0 0 56 104L44 166H116L104 104A40 40 0 0 0 80 32Z" fill="#c99a45" fill-rule="evenodd"/><path d="M80 32A40 40 0 0 0 56 104L44 166H116L104 104A40 40 0 0 0 80 32Z" fill="none" stroke="#7d5a22" stroke-width="4"/>
      ${dots('#7d5a22', [80, 21, 3.2], [38, 176, 3], [122, 176, 3], [34, 66, 3], [126, 66, 3])}<path d="M40 44Q48 28 62 22M36 100L38 156" stroke="#f1d083" stroke-width="3" fill="none" stroke-linecap="round"/>` },

    p124: { alt: '小孩骑着很大的纸飞机飞过山顶，机头已经冲出画边', art: `
      <rect width="160" height="200" fill="#8ed1e6"/><circle cx="30" cy="34" r="17" fill="#fff4c4"/>
      <path d="M0 150L34 112L62 142L98 100L160 156V200H0Z" fill="#4c8f8a"/><path d="M34 112L46 125L36 130L24 123ZM98 100L112 113L98 120L86 114Z" fill="#fff"/><path d="M0 174L46 146L92 176L132 150L160 168V200H0Z" fill="#36706f"/>
      <g fill="#fff"><ellipse cx="26" cy="152" rx="24" ry="7"/><ellipse cx="38" cy="146" rx="13" ry="7"/><ellipse cx="136" cy="164" rx="26" ry="7"/><ellipse cx="124" cy="158" rx="13" ry="7"/></g>
      <path d="M12 116Q40 110 62 98M4 92Q24 92 44 84" stroke="#fff" stroke-width="3" stroke-dasharray="7 7" fill="none" stroke-linecap="round" opacity=".9"/>
      <path d="M176 20L22 72L74 92Z" fill="#fff"/><path d="M176 20L74 92L86 132Z" fill="#c3d2e6"/><path d="M176 20L86 132L104 100Z" fill="#9db2cf"/><path d="M176 20L104 100L142 118Z" fill="#eef4fa"/><path d="M50 74L150 30" stroke="#d5e0ec" stroke-width="2"/>
      <path d="M78 82Q76 60 90 58Q104 60 101 78L90 90Z" fill="#e8543f"/><path d="M84 80L74 92L79 101" stroke="#2f4a6b" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="92" cy="47" r="11.500" fill="#f2c19c"/><path d="M80 47Q78 34 92 33Q104 35 103 44Q94 44 90 40Q88 47 80 47Z" fill="#4a2a20"/><circle cx="98" cy="48" r="1.700" fill="#3a211a"/><path d="M95 53q4 1 5-2" stroke="#3a211a" stroke-width="1.600" fill="none" stroke-linecap="round"/>
      <path d="M98 66L116 64" stroke="#e8543f" stroke-width="6.500" stroke-linecap="round"/><path d="M84 58Q66 52 52 60L56 50L46 46Q66 42 86 55Z" fill="#ffd154"/>` },

    p125: { alt: '关着的门底下漏进亮光，一封信塞进来一半，门外有两道脚的影子', art: `
      <rect width="160" height="200" fill="#1d2338"/><path d="M0 0H26V116H0ZM134 0H160V116H134Z" fill="#2a3250"/><path d="M26 0H134V112H26Z" fill="#4b3a5e"/><path d="M34 0H126V108H34Z" fill="#6a4a68"/><path d="M44 0H74V38H44ZM86 0H116V38H86ZM44 52H74V96H44ZM86 52H116V96H86Z" fill="#573c58"/><path d="M44 92H74V96H44ZM86 92H116V96H86Z" fill="#83607f"/>
      <circle cx="118" cy="46" r="5.500" fill="#d9a441"/><circle cx="116.500" cy="44.500" r="1.800" fill="#fff0b8"/>
      <path d="M0 118H160V200H0Z" fill="#33283c"/><path d="M0 146H160M0 174H160M40 118L28 146M100 118V146M66 146L56 174M128 146L138 174M94 174V200" stroke="#271e30" stroke-width="2.600"/>
      <path d="M34 108H126V118H34Z" fill="#ffe9a6"/><path d="M34 118H126L156 200H4Z" fill="#ffdf8a" opacity=".5"/>
      <path d="M44 108H58V118L46 196H20ZM102 108H116L140 196H114L102 118Z" fill="#1d1728" opacity=".82"/>
      <path d="M58 114H106L112 164H52Z" fill="#fff8ea"/><path d="M58 114H106L82 140Z" fill="#e6d8c0"/><path d="M52 164L74 134M112 164L90 134" stroke="#d3c2a4" stroke-width="2.600"/><circle cx="82" cy="140" r="7" fill="#c23f38"/><path d="M79 140l2.400 2.600l4.200-5" stroke="#ffb7a4" stroke-width="1.800" fill="none"/>
      <path d="M52 164H112L113 168H51Z" fill="#b8a684"/><path d="M34 104H126V109H34Z" fill="#3a2a40"/>` },

    p126: { alt: '老树的树干上嵌着一面钟，枝叶盖住了一角，小鸟站在上面', art: `
      <rect width="160" height="200" fill="#f0c58a"/><circle cx="26" cy="112" r="24" fill="#f7dcae"/><path d="M0 162Q80 142 160 164V200H0Z" fill="#8c7a3f"/>
      <path d="M30 184Q50 150 40 100Q32 62 6 50L16 38Q42 52 56 40L66 14L84 16L88 42Q108 48 146 30L154 42Q122 60 120 100Q114 152 134 184Q112 176 98 190Q80 178 64 192Q50 178 30 184Z" fill="#7a4b34"/><path d="M50 78Q58 130 48 172M112 78Q104 134 114 172M70 156Q74 172 68 184M92 158Q90 172 96 182" stroke="#5c3526" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="80" cy="104" r="34" fill="#4a2a20"/><circle cx="80" cy="104" r="29" fill="#fff6e2"/><g stroke="#4a2a20" stroke-width="3" stroke-linecap="round"><path d="M80 80v5M80 123v5M56 104h5M99 104h5M63 87l3 3M97 121l-3-3M63 121l3-3M97 87l-3 3"/></g><path d="M80 104L70 90M80 104L95 112" stroke="#c23f38" stroke-width="4.600" stroke-linecap="round"/><circle cx="80" cy="104" r="4" fill="#4a2a20"/>
      <g fill="#6f8f3c"><circle cx="8" cy="22" r="26"/><circle cx="44" cy="12" r="26"/><circle cx="84" cy="4" r="26"/><circle cx="122" cy="10" r="26"/><circle cx="154" cy="22" r="22"/></g><g fill="#8dac4c"><circle cx="2" cy="12" r="15"/><circle cx="50" cy="2" r="15"/><circle cx="116" cy="0" r="15"/><circle cx="150" cy="10" r="13"/></g>
      <path d="M126 58Q112 66 100 84" stroke="#5c3526" stroke-width="4" fill="none"/>${[[118, 66, -140], [110, 74, 160], [106, 82, -110], [98, 88, 200], [112, 86, 130], [122, 74, 110], [100, 96, 150], [92, 82, -100]].map(([x, y, t], i) => leaf(x, y, .62, ['#6f8f3c', '#c8793a', '#8dac4c'][i % 3], t)).join('')}
      <path d="M50 70Q46 56 56 52Q64 50 68 56L75 58L68 61Q66 72 54 73L38 78L44 68Z" fill="#3a6f8f"/><circle cx="63" cy="56" r="1.700" fill="#fff"/><path d="M50 64Q58 60 60 68Q54 72 47 70Z" fill="#285371"/><path d="M56 73v4M61 71v4" stroke="#4a2a20" stroke-width="1.800"/>
      ${leaf(20, 186, .55, '#c8793a', 70)}${leaf(140, 190, .55, '#c8793a', -60)}${leaf(120, 194, .5, '#a8562f', 80)}` },

    p127: { alt: '大雪里一座石狮子，前爪中间躲着一只小猫', art: `
      <rect width="160" height="200" fill="#5f7896"/><path d="M0 60H160V130H0Z" fill="#6f88a5"/><path d="M12 130V52L26 40L40 52V130ZM124 130V58L138 46L152 58V130Z" fill="#54697f"/><path d="M10 54L26 38L42 54ZM122 60L138 44L154 60Z" fill="#eaf1f6"/>
      <path d="M0 138Q80 122 160 140V200H0Z" fill="#e4ecf2"/><path d="M26 160H134V190H26Z" fill="#8a94a0"/><path d="M22 154H138V166H22Z" fill="#a7b0ba"/><path d="M22 154Q50 146 80 152T138 154V158H22Z" fill="#fff"/>
      <path d="M42 156Q34 112 52 90H108Q126 112 118 156Z" fill="#b9bfc4"/><path d="M42 156Q40 128 50 112Q58 130 56 156ZM118 156Q120 128 110 112Q102 130 104 156Z" fill="#9aa2aa"/>
      <path d="M44 156V148Q44 140 54 140Q64 140 64 148V156ZM96 156V148Q96 140 106 140Q116 140 116 148V156Z" fill="#cfd4d8"/><path d="M51 148v8M57 148v8M103 148v8M109 148v8" stroke="#8a94a0" stroke-width="2.200"/>
      <g fill="#8f98a2"><circle cx="80" cy="66" r="34"/><circle cx="48" cy="58" r="11"/><circle cx="52" cy="80" r="12"/><circle cx="66" cy="96" r="12"/><circle cx="94" cy="96" r="12"/><circle cx="108" cy="80" r="12"/><circle cx="112" cy="58" r="11"/><circle cx="60" cy="38" r="11"/><circle cx="100" cy="38" r="11"/></g>
      <path d="M56 60Q58 40 80 40Q102 40 104 60Q104 86 80 90Q56 86 56 60Z" fill="#cfd4d8"/><path d="M60 58Q66 50 74 58M86 58Q94 50 100 58" stroke="#5b636d" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="68" cy="62" r="3.200" fill="#3c434c"/><circle cx="92" cy="62" r="3.200" fill="#3c434c"/><path d="M72 68H88L83 76H77Z" fill="#5b636d"/><path d="M80 76V80Q72 86 66 80M80 80Q88 86 94 80" stroke="#5b636d" stroke-width="2.800" fill="none" stroke-linecap="round"/>
      <path d="M46 40Q58 22 80 24Q104 22 114 40Q100 34 80 36Q60 34 46 40Z" fill="#fff"/><path d="M42 50q5-7 11 0zM107 50q5-7 11 0z" fill="#fff"/>
      <path d="M68 156Q64 138 72 128L70 112L78 118H84L92 112L90 128Q98 140 92 156Z" fill="#d9803c"/><g fill="#2c1d1a"><circle cx="77" cy="124" r="1.900"/><circle cx="85" cy="124" r="1.900"/></g><path d="M79 128h4l-2 2.400z" fill="#8c3a2a"/><path d="M74 142Q80 134 87 142V156H74Z" fill="#f6d9b4"/><path d="M92 152Q104 150 100 138" stroke="#d9803c" stroke-width="5" fill="none" stroke-linecap="round"/>
      ${dots('#fff', [14, 18, 2.8], [40, 14], [70, 10, 2.6], [104, 16], [136, 14, 2.8], [150, 36], [10, 74], [28, 100, 2.8], [146, 84, 2.6], [132, 108], [20, 128], [154, 120, 2.8], [30, 30], [124, 32, 2.4])}` },

    p128: { alt: '帘子底下露出一双小鞋，顶上飘出一只黄气球，地上有影子', art: `<g transform="matrix(-1 0 0 1 160 0)">
      <rect width="160" height="200" fill="#f3dcb8"/><path d="M0 154H160V200H0Z" fill="#c98f5f"/><path d="M0 148H160V156H0Z" fill="#fff3dc"/><path d="M0 178H160M44 156V178M108 178V200" stroke="#b27a4b" stroke-width="2.600"/>
      <path d="M96 66Q108 40 122 34" stroke="#7a5a48" stroke-width="2.200" fill="none"/><path d="M130-6Q156-2 154 20Q148 38 128 38Q110 32 112 12Q116-6 130-6Z" fill="#ffc83c"/><path d="M121 5Q115 12 118 21" stroke="#fff3c4" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M124 37l-6 6l10 1z" fill="#dfa21e"/>
      <path d="M28 168L118 168L152 192H74Z" fill="#8c5a3c" opacity=".55"/>
      <path d="M8 46H140" stroke="#7a4a32" stroke-width="7" stroke-linecap="round"/><circle cx="7" cy="46" r="6" fill="#d9a441"/><circle cx="141" cy="46" r="6" fill="#d9a441"/>
      <path d="M50 158H70V170Q58 176 44 172Q44 162 50 158ZM80 158H100Q106 162 106 172Q92 176 80 170Z" fill="#c23f38"/><path d="M44 170Q58 176 70 169V174Q58 180 44 175ZM80 169Q92 176 106 170V175Q92 180 80 174Z" fill="#fff"/><path d="M53 148H68V160H53ZM82 148H97V160H82Z" fill="#fff8ea"/><path d="M53 152H68M82 152H97" stroke="#5a8fb0" stroke-width="3"/>
      <path d="M16 48H132L128 152Q116 160 104 152Q92 160 80 152Q66 160 54 152Q38 160 22 152Z" fill="#3b7f8c"/><path d="M48 153Q42 118 60 110Q54 78 76 78Q98 78 92 110Q112 118 106 153Q90 159 80 152Q66 160 48 153Z" fill="#52989f"/><path d="M34 48Q30 100 38 154M56 48Q50 80 54 100M78 48Q82 100 78 152M98 48Q104 78 100 96M116 48Q112 104 118 154" stroke="#2a626e" stroke-width="4.600" fill="none" stroke-linecap="round"/>
      <g fill="none" stroke="#d9a441" stroke-width="3">${[26, 48, 70, 92, 114, 128].map(x => `<circle cx="${x}" cy="46" r="5.500"/>`).join('')}</g></g>` },

    p129: { alt: '没开灯的屋里，一把空椅子对着窗，窗外远处放着烟花', art: `
      <rect width="160" height="200" fill="#1a1c34"/><path d="M0 156H160V200H0Z" fill="#12132a"/><path d="M24 14H136V130H24Z" fill="#3a3c62"/><path d="M31 21H129V123H31Z" fill="#232a5c"/>
      ${burst(62, 54, 24, '#ff8f6b', 14)}${burst(104, 44, 17, '#ffd97a')}${burst(94, 80, 13, '#8fd3e0', 10)}<path d="M62 80V104M104 62V104M94 94V108" stroke="#ffd97a" stroke-width="1.600" opacity=".5" stroke-dasharray="3 4"/>
      <path d="M31 106H40V98H50V108H60V100H72V110H84V102H92V108H104V98H114V106H129V123H31Z" fill="#11142e"/>${dots('#ffd97a', [45, 104, 1.4], [66, 106, 1.4], [88, 107, 1.4], [109, 104, 1.4], [122, 112, 1.4], [54, 115, 1.4])}
      <path d="M80 21V123M31 72H129" stroke="#3a3c62" stroke-width="5"/><path d="M16 128H144V138H16Z" fill="#4c4f7c"/>
      <path d="M10 8H44Q40 70 18 134H4ZM150 8H116Q120 70 142 134H156Z" fill="#43305a"/><path d="M22 8Q22 74 12 134M136 8Q138 74 148 134" stroke="#33244a" stroke-width="4" fill="none"/>
      <path d="M34 156H126L150 200H10Z" fill="#6f6aa8" opacity=".32"/>
      <path d="M58 104Q80 94 102 104V150H58Z" fill="#7d3b45"/><path d="M64 109Q80 102 96 109V146H64Z" fill="#96505a"/><path d="M52 148H108L112 164H48Z" fill="#a85f66"/><path d="M52 164L48 194M108 164L112 194M62 164V184M98 164V184" stroke="#5a2a34" stroke-width="6" stroke-linecap="round"/><path d="M58 104Q80 94 102 104" stroke="#ffb59a" stroke-width="3" fill="none" stroke-linecap="round"/>` },

    p130: { alt: '桌上立着一张撇嘴的面具，它在镜子里却是笑着的', art: `
      <rect width="160" height="200" fill="#543049"/><path d="M20 0V200M60 0V200M100 0V200M140 0V200" stroke="#613a55" stroke-width="9"/><path d="M0 158H160V200H0Z" fill="#8a4a34"/><path d="M0 154H160V163H0Z" fill="#b0654a"/>
      <path d="M96 8Q148 8 148 78T96 148T44 78T96 8Z" fill="#d9a441"/><path d="M96 17Q139 17 139 78T96 139T53 78T96 17Z" fill="#8f6420"/><path d="M96 21Q135 21 135 78T96 135T57 78T96 21Z" fill="#a9ccd4"/><path d="M66 58Q72 36 88 28M70 72Q74 60 80 52" stroke="#e8f6f8" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M84 144H108V160H84Z" fill="#b8852f"/>
      <path d="M76 58Q98 46 122 58Q126 96 99 112Q72 96 76 58Z" fill="#fbead2"/><path d="M83 74q7-8 13 0q-6 5-13 0zM102 74q7-8 13 0q-6 5-13 0z" fill="#2c1d2e"/><path d="M86 90Q99 106 112 90Q99 97 86 90Z" fill="#c23f38"/><circle cx="84" cy="86" r="4.600" fill="#f0a08c"/><circle cx="114" cy="86" r="4.600" fill="#f0a08c"/>
      <ellipse cx="46" cy="172" rx="38" ry="7" fill="#5f2f22"/>
      <path d="M12 102Q44 86 78 102Q84 152 46 174Q8 152 12 102Z" fill="#e8dcc8"/><path d="M12 102Q44 86 78 102L77 110Q44 95 13 110Z" fill="#7a5bb0"/><path d="M22 124q9-9 18 0q-9 7-18 0zM51 124q9-9 18 0q-9 7-18 0z" fill="#2c1d2e"/><path d="M20 114L38 119M72 114L54 119" stroke="#2c1d2e" stroke-width="3.400" stroke-linecap="round"/><path d="M31 157Q46 141 61 157" stroke="#2c1d2e" stroke-width="4.600" fill="none" stroke-linecap="round"/><path d="M29 134q-5 8 0 11q5-3 0-11z" fill="#5aa0c8"/>
      <path d="M78 116Q98 124 92 146Q90 160 104 166M12 116Q2 124 4 140" stroke="#7a5bb0" stroke-width="4" fill="none" stroke-linecap="round"/>` },

    p131: { alt: '很高的书架前架着梯子，小孩坐在梯子上看书，手边有盏灯', art: `
      <rect width="160" height="200" fill="#5a3526"/>${[0, 1, 2, 3, 4].map(r => {
        const y = r * 40, tone = ['#c23f38', '#2f7d86', '#e0a13c', '#7a5bb0', '#5f8f4c', '#e8dcc0', '#a8456a'];
        let x = 3, s = `<path d="M0 ${y}H160V${y + 34}H0Z" fill="#3a2018"/>`;
        for (let i = 0; x < 154; i++) { const w = 7 + (i * 5 + r * 3) % 6, h = 22 + (i * 7 + r * 5) % 10; s += `<path d="M${x} ${y + 34 - h}h${w}v${h}h-${w}z" fill="${tone[(i * 3 + r * 2) % 7]}"/><path d="M${x} ${y + 40 - h}h${w}" stroke="#ffffff55" stroke-width="2"/>`; x += w + 1.4; }
        return s;
      }).join('')}<path d="M0 178H160V200H0Z" fill="#8a5236"/><path d="M0 178H160V184H0Z" fill="#6b3a26"/>
      <circle cx="116" cy="82" r="42" fill="#ffe08a" opacity=".32"/><circle cx="112" cy="86" r="28" fill="#ffe08a" opacity=".36"/>
      <path d="M58 200L74-4M104 200L96-4" stroke="#e6bd84" stroke-width="6.500" stroke-linecap="round"/><path d="M73 18H97M71 44H98M69 70H99M66 122H101M64 148H102M61 174H103" stroke="#d3a265" stroke-width="5.600"/>
      <path d="M62 108H110V115H62Z" fill="#c98f52"/><path d="M68 110Q66 84 82 82Q98 84 96 110Z" fill="#2f5d86"/><path d="M76 108L68 128L74 138M90 108L92 130L98 138" stroke="#e8dcc0" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M69 138h10M95 138h10" stroke="#3a2018" stroke-width="6" stroke-linecap="round"/>
      <circle cx="82" cy="70" r="12.500" fill="#f2c19c"/><path d="M69 71Q66 55 82 55Q98 56 95 70Q88 64 82 63Q74 64 69 71Z" fill="#3a211a"/><path d="M75 74q2.400 2 4.600 0M85 74q2.400 2 4.600 0" stroke="#3a211a" stroke-width="1.700" fill="none" stroke-linecap="round"/>
      <path d="M82 96L62 90V105L82 111L102 105V90Z" fill="#fff8ea"/><path d="M82 96V111" stroke="#c9b89a" stroke-width="2"/><path d="M62 105L82 111L102 105V109L82 115L62 109Z" fill="#c23f38"/>
      <path d="M100 64H126" stroke="#3a2018" stroke-width="3"/><path d="M114 64V70" stroke="#d9a441" stroke-width="2.600"/><path d="M107 72H122L124 90H105Z" fill="#fff0b8"/><path d="M104 69H125V74H104ZM104 89H125V94H104Z" fill="#d9a441"/><path d="M114.500 88q-5-5 0-12q5 7 0 12z" fill="#f08a3c"/>` },

    p132: { alt: '一架天平，一头压着大钥匙沉下去，一头系着红气球高高翘起', art: `<g transform="matrix(-1 0 0 1 160 0)">
      <rect width="160" height="200" fill="#cbdff0"/><circle cx="116" cy="60" r="52" fill="#dcebf6"/><path d="M0 170H160V200H0Z" fill="#7d93b8"/><path d="M0 166H160V174H0Z" fill="#9db1d0"/>
      <ellipse cx="82" cy="184" rx="44" ry="6" fill="#64799e"/><path d="M52 184Q54 168 72 166L78 80H88L94 166Q112 168 114 184Z" fill="#b8852f"/><path d="M80 80H84L84 166H76Z" fill="#e8bd62"/>
      <path d="M24 108L140 60" stroke="#b8852f" stroke-width="8" stroke-linecap="round"/><path d="M24 106L140 58" stroke="#e8bd62" stroke-width="2.600" stroke-linecap="round"/><circle cx="82" cy="83" r="8.500" fill="#b8852f"/><circle cx="82" cy="83" r="3.600" fill="#fff0b8"/>
      <path d="M26 108L6 148M26 108L48 148M138 62L118 98M138 62L158 98" stroke="#8f6420" stroke-width="2.400"/><path d="M0 148H54Q48 164 27 164Q6 164 0 148Z" fill="#d9a441"/><path d="M0 148H54L52 153H2Z" fill="#f1d083"/><path d="M112 98H164Q158 112 138 112Q118 112 112 98Z" fill="#d9a441"/><path d="M112 98H164L162 102H114Z" fill="#f1d083"/>
      <g fill="none" stroke="#4a5570"><circle cx="13" cy="136" r="8.500" stroke-width="6"/><path d="M21 138L50 143" stroke-width="6.500"/><path d="M41 142V133M48 143V133" stroke-width="5"/></g>
      <path d="M138 98Q132 78 136 58" stroke="#7a3a3a" stroke-width="2" fill="none"/><path d="M134 4Q158 6 157 30Q152 52 135 54Q116 50 112 30Q112 6 134 4Z" fill="#e8483a"/><path d="M122 16Q116 24 119 34" stroke="#ffb7a4" stroke-width="4.600" fill="none" stroke-linecap="round"/><path d="M135 53l-5 7h10z" fill="#a82c26"/>
      <g fill="#fff"><ellipse cx="34" cy="38" rx="22" ry="7"/><ellipse cx="42" cy="32" rx="12" ry="7"/></g></g>` }
  });
})(globalThis);
