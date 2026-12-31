/* 第二、三册的第二批增页：p133–p138 归第二册，p139–p144 归第三册。画法与约束同 scenes.js：画布 160×200，不用 id，alt 只写看得见的东西。
   为了把太容易的“谎言、逃跑、开始”和太难的“寂静、寻找、遗忘”调匀而画，只有第 21 轮起新开的局会用到（见 js/data.js 的 LATER）。 */
(function (root) {
  'use strict';
  const at = (x, y, s, turn, art) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">${art}</g>`;
  const dots = (c, ...list) => `<g fill="${c}">${list.map(([x, y, r = 2.2]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
  const leaf = (x, y, s, c, turn = 0) => at(x, y, s, turn, `<path d="M0 0Q-12-14 0-32Q12-14 0 0Z" fill="${c}"/><path d="M0 4V-24" stroke="#00000033" stroke-width="2"/>`);
  const pine = (x, y, s, c, snow = '#f4f8fb') => at(x, y, s, 0, `<path d="M-3 0H3V-10H-3Z" fill="#4a3a3a"/><path d="M-20-8L0-34L20-8ZM-16-24L0-48L16-24ZM-11-39L0-60L11-39Z" fill="${c}"/><path d="M-6-52L0-60L6-52L0-49ZM-9-36L0-48L9-36L0-33Z" fill="${snow}"/>`);
  const step = (x, y, s, c, turn = 0) => at(x, y, s, turn, `<ellipse cx="-5" cy="0" rx="3.4" ry="5.6" fill="${c}"/><ellipse cx="5" cy="-9" rx="3.4" ry="5.6" fill="${c}"/>`);

  Object.assign(root.XZScenes, {
    p133: { alt: '结冰的湖中央摆着一张没人坐的小凳，四周落满雪', art: `
      <rect width="160" height="200" fill="#a9bccb"/><path d="M0 70L28 44L54 66L88 34L124 64L160 46V100H0Z" fill="#8ba2b6"/><path d="M88 34L104 48L92 52L82 45ZM28 44L38 53L26 56L19 52Z" fill="#eef4f8"/>
      <path d="M0 84Q80 72 160 86V200H0Z" fill="#eef3f7"/>
      ${pine(14, 98, .7, '#55738a')}${pine(34, 90, .5, '#6b889d')}${pine(146, 98, .74, '#55738a')}${pine(124, 90, .5, '#6b889d')}
      <ellipse cx="80" cy="140" rx="70" ry="40" fill="#d2dfe9"/><ellipse cx="80" cy="138" rx="66" ry="36" fill="#7fa5bd"/><path d="M26 124Q50 106 82 105" stroke="#b7d1de" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M80 158L62 168L44 164M62 168L58 173M104 158L120 162L132 156M100 112L116 108" stroke="#b7d1de" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M66 148L62 170M94 148L98 170" stroke="#5f8aa5" stroke-width="5" stroke-linecap="round"/>
      <path d="M69 126L64 149M91 126L96 149M75 126V142M85 126V142" stroke="#7b4331" stroke-width="4.600" stroke-linecap="round"/><path d="M67 138H93" stroke="#7b4331" stroke-width="3"/>
      <ellipse cx="80" cy="124" rx="19" ry="6" fill="#a8583c"/><path d="M61 122Q64 112 80 113Q97 112 99 122Q90 126 80 124Q70 126 61 122Z" fill="#fff"/>
      <path d="M0 184Q44 170 84 186T160 180V200H0Z" fill="#fff"/>
      ${dots('#fff', [16, 22, 2.8], [44, 12], [70, 24, 2.4], [104, 12, 2.8], [134, 26], [150, 8], [54, 50], [118, 46, 2.6], [8, 54], [86, 74], [30, 110, 2.4], [132, 120], [112, 92, 2.4], [52, 88])}` },

    p134: { alt: '小孩提着灯，顺着一串脚印走进树林，前面全是雾', art: `
      <rect width="160" height="200" fill="#5d7480"/><path d="M0 40H160V130H0Z" fill="#7b929b"/>
      <g fill="#6a828c"><path d="M52 0H62L64 118H50ZM98 0H106L110 116H96ZM76 0H82L84 108H74Z"/></g>
      <path d="M0 116Q80 98 160 116V200H0Z" fill="#8d9a86"/><path d="M62 200Q66 150 78 108H86Q96 150 118 200Z" fill="#b7b594"/>
      <g fill="#dbe4e4"><ellipse cx="40" cy="96" rx="58" ry="13" opacity=".75"/><ellipse cx="122" cy="84" rx="56" ry="14" opacity=".75"/><ellipse cx="80" cy="72" rx="66" ry="15" opacity=".8"/><ellipse cx="78" cy="108" rx="50" ry="9" opacity=".8"/></g>
      <path d="M0 0H22Q18 80 30 164Q14 158 0 170ZM138 0H160V174Q148 160 130 166Q142 80 138 0Z" fill="#2f3f45"/><path d="M20 40Q38 34 48 18M140 54Q124 46 116 30" stroke="#2f3f45" stroke-width="6" fill="none" stroke-linecap="round"/>
      <g fill="#24474a"><circle cx="8" cy="6" r="22"/><circle cx="44" cy="4" r="17"/><circle cx="152" cy="8" r="24"/><circle cx="116" cy="8" r="18"/><circle cx="80" cy="-4" r="16"/></g>
      ${step(83, 118, .5, '#6f6d52')}${step(85, 134, .62, '#6f6d52')}
      <circle cx="107" cy="150" r="30" fill="#ffe08a" opacity=".38"/><circle cx="107" cy="150" r="18" fill="#ffe08a" opacity=".5"/>
      <path d="M68 184Q66 150 82 146Q98 150 96 184Z" fill="#c9503c"/><path d="M75 182V192M89 182V192" stroke="#3a2a30" stroke-width="6.500" stroke-linecap="round"/><path d="M82 118L97 142Q82 152 67 142Z" fill="#a83c30"/><circle cx="82" cy="136" r="10" fill="#a83c30"/>
      <path d="M92 156L105 144" stroke="#c9503c" stroke-width="6.500" stroke-linecap="round"/><path d="M106 143V149" stroke="#3a2a30" stroke-width="2.400"/><path d="M100 149H113L115 163H98Z" fill="#3a2a30"/><path d="M102.500 152H110.500L112 160.500H101Z" fill="#fff3b8"/>
      ${step(58, 192, .8, '#6f6d52', 8)}` },

    p135: { alt: '窗边架着望远镜，天上的月亮被云挡去一半，凳子上没有人', art: `
      <rect width="160" height="200" fill="#4a3b5c"/><path d="M0 160H160V200H0Z" fill="#7a4b45"/><path d="M0 154H160V162H0Z" fill="#8f6c86"/><path d="M0 180H160M52 162V180M112 180V200" stroke="#643a37" stroke-width="2.600"/>
      <path d="M44 12H152V136H44Z" fill="#c9a98f"/><path d="M51 19H145V129H51Z" fill="#1c2b50"/>
      <path d="M51 104L74 88L96 106L122 86L145 102V129H51Z" fill="#13203d"/>
      <circle cx="112" cy="52" r="21" fill="#ffe9ae"/><circle cx="106" cy="46" r="4" fill="#ecd08c"/><circle cx="119" cy="42" r="2.600" fill="#ecd08c"/>
      <path d="M78 74Q74 62 86 60Q90 48 104 54Q116 46 126 56Q142 54 145 64V78H84Q78 78 78 74Z" fill="#51658f"/><path d="M78 74Q82 68 92 70Q104 62 116 70Q132 66 145 72V78H84Q78 78 78 74Z" fill="#6f84ad"/>
      ${dots('#fff3d0', [62, 32, 1.8], [78, 44, 1.4], [70, 62, 1.6], [92, 28, 1.4], [138, 28, 1.6], [60, 82, 1.4])}
      <path d="M98 19V129" stroke="#c9a98f" stroke-width="5"/><path d="M38 134H158V144H38Z" fill="#e2c7ad"/>
      <path d="M54 126L36 184M54 126L60 184M54 126L78 180" stroke="#2f2338" stroke-width="5" stroke-linecap="round"/>
      ${at(56, 118, 1, -33, '<path d="M-34-6H-18V6H-34Z" fill="#8a5a2c"/><path d="M-20-9H14V9H-20Z" fill="#d9a441"/><path d="M12-12H44V12H12Z" fill="#b9812c"/><path d="M42-14H49V14H42Z" fill="#ffd97a"/><path d="M-20-9H14V-4H-20Z" fill="#f1cf7d"/><circle cx="0" cy="11" r="5" fill="#2f2338"/>')}
      <path d="M8 168L4 194M30 168L34 194M12 182H28" stroke="#5a2f2c" stroke-width="4.400" stroke-linecap="round"/><ellipse cx="19" cy="166" rx="17" ry="5.600" fill="#c9503c"/><path d="M2 166Q19 176 36 166V170Q19 178 2 170Z" fill="#96382c"/>` },

    p136: { alt: '桌上点着蜡烛，两只手叠在火光前，墙上映出一只展翅的大鸟影子', art: `
      <rect width="160" height="200" fill="#e8a765"/><circle cx="80" cy="82" r="78" fill="#f4c27e"/><circle cx="80" cy="86" r="58" fill="#fbd99a"/>
      <path d="M80 104Q72 92 60 84Q34 78 8 38Q32 44 50 54Q42 38 40 22Q60 42 74 66Q76 54 84 50Q92 46 98 54L108 58L98 62Q96 68 92 74Q110 46 132 26Q128 42 118 56Q136 48 154 44Q130 80 100 88Q90 94 80 104Z" fill="#7b4a4e"/><path d="M72 98L58 116L76 110L84 120L88 98Z" fill="#7b4a4e"/>
      <path d="M0 164H160V200H0Z" fill="#7a3f34"/><path d="M0 160H160V168H0Z" fill="#a8583c"/>
      
      <path d="M14 200Q20 172 44 158L60 172Q46 184 44 200Z" fill="#2f7d86"/><path d="M146 200Q140 172 116 158L100 172Q114 184 116 200Z" fill="#c23f38"/>
      <path d="M44 160Q54 150 68 146L84 134Q88 134 86 139L78 147L92 141Q97 141 94 146L82 153L94 151Q98 153 94 156L80 162Q68 172 58 173Z" fill="#f2c19c"/>
      <path d="M116 160Q106 150 92 146L76 132Q72 131 73 136L80 146L67 139Q62 139 65 144L78 152Q84 164 102 173Z" fill="#e0a680"/><path d="M80 146L86 150M78 152L86 157" stroke="#b97b58" stroke-width="1.800" stroke-linecap="round"/>
      <path d="M72 190H88V196H72Z" fill="#4a2a2a"/><path d="M75 176H85V191H75Z" fill="#fff3d6"/><path d="M80 159Q89 169 80 177Q71 169 80 159Z" fill="#ffb43c"/><path d="M80 166Q84 171 80 176Q76 171 80 166Z" fill="#fff8dc"/>` },

    p137: { alt: '红帘子拉开一道缝，后面的桌上摆着点了蜡烛的蛋糕', art: `
      <rect width="160" height="200" fill="#ffd98a"/><circle cx="82" cy="92" r="44" fill="#ffedb8"/><path d="M40 150H126V200H40Z" fill="#c9784a"/><path d="M40 144H126V154H40Z" fill="#fff3dc"/><path d="M40 154Q50 166 60 154Q70 166 80 154Q90 166 100 154Q110 166 120 154V150H40Z" fill="#fff3dc"/>
      <path d="M52 138H112V146H52Z" fill="#7fb7c4"/><path d="M56 116H108V139H56Z" fill="#fff8ea"/><path d="M56 116H108V122Q104 130 99 122Q94 132 88 122Q82 131 77 122Q71 131 66 122Q61 129 56 122Z" fill="#e8788a"/><path d="M66 98H98V117H66Z" fill="#fff8ea"/><path d="M66 98H98V103Q94 110 90 103Q86 111 82 103Q77 110 74 103Q70 109 66 103Z" fill="#e8788a"/>
      <path d="M74 84V98M82 82V98M90 84V98" stroke="#2f7d86" stroke-width="4"/><path d="M74 72Q80 79 74 84Q68 79 74 72ZM82 70Q88 77 82 82Q76 77 82 70ZM90 72Q96 79 90 84Q84 79 90 72Z" fill="#ff9d2e"/>${dots('#c23f38', [62, 132, 2.4], [74, 134, 2.4], [86, 133, 2.4], [98, 134, 2.4])}
      <path d="M0 0H70Q66 60 52 104Q46 150 58 200H0Z" fill="#a82f35"/><path d="M160 0H88Q96 70 112 108Q122 150 110 200H160Z" fill="#a82f35"/>
      <path d="M14 0Q18 100 8 200M34 0Q36 100 26 200M54 0Q52 70 40 116Q36 160 42 200M146 0Q142 100 152 200M126 0Q124 90 134 130Q138 160 134 200M106 0Q112 60 122 100" stroke="#7d1f2a" stroke-width="5" fill="none"/><path d="M24 0Q26 100 17 200M136 0Q133 100 143 200" stroke="#cf5450" stroke-width="4" fill="none"/>
      <path d="M0 0H160V16Q146 30 133 16Q120 30 107 16Q93 30 80 16Q67 30 53 16Q40 30 27 16Q13 30 0 16Z" fill="#d9a441"/><path d="M0 0H160V6H0Z" fill="#f1cf7d"/>` },

    p138: { alt: '雪里露出半把大钥匙，提灯搁在旁边，照亮一小块地', art: `
      <rect width="160" height="200" fill="#27365a"/><path d="M0 74Q50 56 96 72T160 64V200H0Z" fill="#3f527c"/>${pine(22, 82, .8, '#1c2a48', '#8fa4c6')}${pine(136, 76, .66, '#1c2a48', '#8fa4c6')}${pine(52, 72, .5, '#243356', '#8fa4c6')}
      <path d="M0 104Q70 86 160 106V200H0Z" fill="#6f86b0"/>
      <ellipse cx="88" cy="150" rx="70" ry="38" fill="#c7cfd8"/><ellipse cx="92" cy="150" rx="54" ry="29" fill="#fff0c0"/>
      ${at(74, 150, 1, 24, '<path d="M0-78A22 22 0 1 1-.1-78ZM0-67A11 11 0 1 0 .1-67Z" fill="#e0a13c" fill-rule="evenodd"/><path d="M-5-36H5V14H-5Z" fill="#e0a13c"/><path d="M-10-36H10V-29H-10Z" fill="#f1cf7d"/><path d="M-16-62Q-14-73-3-75" stroke="#fff0b8" stroke-width="3" fill="none" stroke-linecap="round"/>')}
      <path d="M36 160Q50 142 68 149Q84 142 98 158Q88 172 66 170Q44 172 36 160Z" fill="#fff"/><path d="M36 160Q44 172 66 170Q88 172 98 158Q86 164 66 162Q48 164 36 160Z" fill="#dfe3ea"/>
      <path d="M112 116Q122 98 132 116" stroke="#1b2235" stroke-width="3.400" fill="none"/><path d="M108 116H136V122H108ZM106 154H138V161H106Z" fill="#1b2235"/><path d="M111 122H133V154H111Z" fill="#ffd97a"/><path d="M122 130Q130 141 122 149Q114 141 122 130Z" fill="#fff8dc"/><path d="M111 122V154M133 122V154" stroke="#1b2235" stroke-width="3"/>
      ${dots('#fff', [14, 18, 2.6], [38, 36], [66, 14, 2.4], [94, 30], [118, 12, 2.6], [148, 28], [80, 52], [110, 54, 2.4], [8, 60], [152, 92], [26, 122, 2.4], [16, 170], [148, 180, 2.6], [54, 188])}` },

    /* 第三册 */
    p139: { alt: '藤蔓爬满长椅，椅边靠着一把褪色的伞', art: `
      <rect width="160" height="200" fill="#b9bfa6"/><path d="M0 0H160V126H0Z" fill="#c9cbb2"/><path d="M0 30H160M0 62H160M0 94H160M40 0V30M110 0V30M76 30V62M140 30V62M24 62V94M100 62V94M56 94V126M130 94V126" stroke="#b0b399" stroke-width="3"/>
      <path d="M0 126H160V200H0Z" fill="#8a8f72"/><path d="M0 122H160V130H0Z" fill="#a3a688"/>
      <path d="M30 150V184M122 150V184M36 140V174M116 140V174" stroke="#4e4a48" stroke-width="6" stroke-linecap="round"/><path d="M26 82V146M126 82V146" stroke="#4e4a48" stroke-width="6" stroke-linecap="round"/>
      <path d="M20 86H132V96H20ZM20 102H132V112H20ZM20 118H132V128H20Z" fill="#a07a5c"/><path d="M16 142H136V152H16Z" fill="#8a6348"/><path d="M20 134H132V142H20Z" fill="#b08a6a"/>
      <g fill="none" stroke="#4f6f45" stroke-width="4" stroke-linecap="round"><path d="M0 178Q22 160 24 124Q22 90 44 78Q64 72 70 96Q74 122 58 146Q50 162 60 184"/><path d="M40 80Q62 58 92 78Q112 92 98 122"/><path d="M4 120Q18 108 30 112Q46 116 52 132"/></g>
      ${[[24, 128, -70], [26, 112, 60], [30, 92, -40], [44, 80, 10], [58, 80, 60], [70, 98, 100], [70, 116, -80], [60, 142, 110], [54, 158, -70], [60, 178, 80], [66, 70, -20], [80, 72, 30], [96, 84, 70], [102, 104, 120], [98, 120, -150], [16, 164, -60], [8, 176, 40], [40, 114, 20], [50, 128, 130], [14, 112, -20]].map(([x, y, t], i) => leaf(x, y, .56, ['#6a8f55', '#547a48', '#86a566'][i % 3], t)).join('')}
      ${at(130, 184, 1, -14, '<path d="M0 0V-84" stroke="#5a4038" stroke-width="4"/><path d="M0 0Q0 10-8 8" stroke="#5a4038" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-12-26Q-14-60 0-80Q14-60 12-26L6-22L0-27L-6-22Z" fill="#c79a96"/><path d="M0-80Q-5-54-6-22L0-27L6-22Q5-54 0-80Z" fill="#b07f7f"/><path d="M-11-42H11" stroke="#8f6464" stroke-width="3"/><path d="M0-90V-80" stroke="#5a4038" stroke-width="3" stroke-linecap="round"/>')}
      <g fill="#6f7659"><path d="M4 200q4-14 8 0zM12 200q4-20 8 0zM92 200q4-13 8 0zM144 200q4-18 8 0zM152 200q3-12 6 0z"/></g>` },

    p140: { alt: '一部旧电话半埋在落叶堆里，听筒掉在一边', art: `
      <rect width="160" height="200" fill="#c9a27c"/><path d="M0 0H160V96Q80 84 0 100Z" fill="#d9bb98"/><g fill="#a98262"><path d="M14 0H26L30 100H10ZM128 0H142L148 98H124Z"/><path d="M72 0H79L82 92H69Z" opacity=".6"/></g><path d="M0 96Q80 82 160 96V200H0Z" fill="#9a6a45"/>
      <path d="M40 152L50 104Q52 96 62 96H100Q110 96 112 104L122 152Z" fill="#33535c"/><path d="M50 104Q52 96 62 96H100Q110 96 112 104L113 109H49Z" fill="#4b717b"/><path d="M58 96V86H66V96ZM96 96V86H104V96Z" fill="#33535c"/>
      <circle cx="81" cy="126" r="19" fill="#e9dcc0"/><circle cx="81" cy="126" r="7" fill="#33535c"/>${dots('#33535c', [81, 112, 2.6], [91, 116, 2.6], [95, 126, 2.6], [91, 136, 2.6], [71, 136, 2.6], [67, 126, 2.6], [71, 116, 2.6])}
      <path d="M112 146Q126 126 120 142T130 146T134 154" stroke="#263d44" stroke-width="3" fill="none"/>
      ${at(130, 140, .9, 24, '<path d="M-24-6Q0-22 24-6L22 0Q0-10-22 0Z" fill="#33535c"/><path d="M-28-8H-15V6Q-22 10-28 6ZM15-8H28V6Q22 10 15 6Z" fill="#263d44"/>')}
      <path d="M0 160Q20 140 44 146Q64 138 84 148Q106 140 118 158Q140 158 160 168V200H0Z" fill="#b5713a"/>
      ${[[12, 166, 40, 1], [28, 158, -50, .9], [44, 156, 80, 1], [58, 152, -20, .9], [74, 156, 60, 1], [92, 156, -70, .95], [108, 162, 20, .9], [20, 182, 100, 1], [40, 178, -10, 1.1], [62, 176, -80, 1], [84, 180, 30, 1.1], [104, 180, 110, 1], [126, 184, -40, 1], [146, 184, 60, 1], [30, 198, 70, 1], [56, 198, -60, 1], [90, 200, 80, 1], [118, 200, -20, 1], [148, 200, -80, .9], [62, 112, 130, .7], [104, 104, -110, .6], [36, 60, 40, .6], [112, 50, -50, .6], [90, 24, 100, .55]].map(([x, y, t, s], i) => leaf(x, y, s, ['#d98a3a', '#c25a30', '#e2ac4c', '#a04a2c'][i % 4], t)).join('')}` },

    p141: { alt: '倒过来的花伞盛着雨水和叶子，两只小鸟在里面洗澡', art: `
      <rect width="160" height="200" fill="#a9dbe0"/><circle cx="130" cy="34" r="18" fill="#fff4c4"/><path d="M0 128Q46 110 92 124T160 118V200H0Z" fill="#8cc48a"/><path d="M0 154Q80 140 160 156V200H0Z" fill="#6aac74"/>
      <ellipse cx="82" cy="182" rx="50" ry="7" fill="#4f8f60"/>
      <path d="M80 104V52Q80 40 92 42Q100 44 98 54" stroke="#7a4a32" stroke-width="5" fill="none" stroke-linecap="round"/>
      <ellipse cx="80" cy="108" rx="66" ry="15" fill="#a8354a"/><ellipse cx="80" cy="111" rx="58" ry="11" fill="#5fb3cc"/><path d="M36 110Q50 104 64 109M94 114Q110 108 126 112" stroke="#d6f1f4" stroke-width="2.600" fill="none" stroke-linecap="round"/><path d="M80 112V100" stroke="#7a4a32" stroke-width="5"/>
      <path d="M14 108Q18 166 80 182Q142 166 146 108Q138 120 122 120Q112 128 101 122Q90 130 80 124Q70 130 59 122Q48 128 38 120Q22 120 14 108Z" fill="#e8546a"/><path d="M38 120Q44 158 80 182Q56 150 59 122Q48 128 38 120ZM101 122Q104 150 80 182Q116 158 122 120Q112 128 101 122Z" fill="#ffd154"/><path d="M80 182V190" stroke="#7a4a32" stroke-width="4" stroke-linecap="round"/>
      <g><path d="M36 106Q34 88 50 84Q54 74 64 78L71 82L64 86Q64 104 52 108Z" fill="#3a6f8f"/><circle cx="61" cy="81" r="1.700" fill="#fff"/><path d="M38 98L26 84L46 88Z" fill="#285371"/><path d="M44 108Q46 96 58 94Q58 106 50 109Z" fill="#f2e6cc"/></g>
      <g><path d="M126 106Q128 90 114 87Q110 78 101 81L94 86L101 89Q100 104 112 108Z" fill="#e08a3a"/><circle cx="104" cy="85" r="1.700" fill="#3a211a"/><path d="M123 98L137 88L118 90Z" fill="#b5652a"/><path d="M118 108Q116 98 106 97Q106 106 112 109Z" fill="#fff3dc"/></g>
      <g fill="#fff"><path d="M30 70q5 7 0 10q-5-3 0-10zM42 60q5 7 0 10q-5-3 0-10zM132 68q5 7 0 10q-5-3 0-10zM120 60q5 7 0 10q-5-3 0-10zM70 64q4 6 0 9q-4-3 0-9z"/></g>
      ${leaf(84, 120, .5, '#5f9a4a', 80)}${leaf(30, 116, .5, '#8dbb4c', -60)}${leaf(140, 194, .6, '#8dbb4c', 70)}${leaf(20, 188, .6, '#5f9a4a', -50)}` },

    p142: { alt: '窗台上，金鱼从小鱼缸里高高跃起，水花溅到画边', art: `
      <rect width="160" height="200" fill="#f1cdb0"/><path d="M12 0H148V132H12Z" fill="#fff3dc"/><path d="M20 0H140V126H20Z" fill="#79c3d8"/><path d="M20 92Q50 82 80 92T140 88V126H20Z" fill="#2f86a6"/><path d="M30 102h16M62 98h20M104 104h18M44 114h22M88 116h16" stroke="#a5dde6" stroke-width="2.600" stroke-linecap="round"/><path d="M80 0V126" stroke="#fff3dc" stroke-width="6"/>
      <path d="M0 132H160V146H0Z" fill="#fff8ea"/><path d="M0 146H160V200H0Z" fill="#d99a78"/>
      <path d="M44 146Q18 128 24 104Q28 92 40 86H78Q90 92 94 104Q100 128 74 146Z" fill="#d5f0f4" opacity=".9"/><path d="M24 108Q40 102 58 108T94 106Q98 128 74 146H44Q20 130 24 108Z" fill="#5fb3cc"/><path d="M36 84H82V90H36Z" fill="#fff"/><path d="M32 112Q30 124 38 132" stroke="#e8fbff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M76 145Q70 128 78 116M82 144Q90 130 84 120" stroke="#3f8f5f" stroke-width="3.400" fill="none" stroke-linecap="round"/>
      <path d="M54 88Q58 62 78 44" stroke="#fff" stroke-width="4" stroke-dasharray="3 8" fill="none" stroke-linecap="round"/>
      ${at(130, 30, 1.34, -28, '<path d="M-20 2Q-6-16 14-10Q26-6 28 0Q24 8 12 11Q-6 14-20 2Z" fill="#f2702e"/><path d="M-18 2Q-34-14-40-10Q-34-2-36 4Q-40 14-32 18Q-26 10-18 2Z" fill="#ffa24a"/><path d="M-2-12Q4-24 16-20Q14-14 12-10ZM0 11Q0 22 10 22Q10 14 8 11Z" fill="#ffa24a"/><circle cx="19" cy="-3" r="2.800" fill="#fff"/><circle cx="20" cy="-3" r="1.500" fill="#3a211a"/><path d="M10-7Q6 0 10 8" stroke="#c94f1c" stroke-width="2" fill="none"/>')}
      <g fill="#fff"><circle cx="50" cy="72" r="4"/><circle cx="66" cy="76" r="3"/><circle cx="40" cy="62" r="2.600"/><circle cx="74" cy="58" r="3.400"/><circle cx="96" cy="58" r="3"/><circle cx="150" cy="8" r="2.800"/><circle cx="132" cy="58" r="2.600"/><circle cx="24" cy="78" r="3"/><circle cx="4" cy="66" r="3.400"/></g>
      <ellipse cx="116" cy="140" rx="12" ry="2.600" fill="#79c3d8"/><ellipse cx="22" cy="139" rx="8" ry="2" fill="#79c3d8"/>` },

    p143: { alt: '天刚亮，一只小船解开缆绳，顺着河往太阳那边划', art: `
      <rect width="160" height="200" fill="#ffb37a"/><path d="M0 0H160V40Q80 56 0 38Z" fill="#f58f78"/><circle cx="80" cy="82" r="38" fill="#ffd79a"/><circle cx="80" cy="82" r="24" fill="#fff4cf"/>
      <path d="M0 84Q30 62 60 86L68 92H92L104 84Q132 62 160 82V110H0Z" fill="#8a6a86"/>
      <path d="M0 96L66 91H94L160 96V200H0Z" fill="#6f9a6a"/><path d="M69 91H91Q92 112 126 140Q152 166 156 200H4Q8 166 38 140Q68 112 69 91Z" fill="#4f9fb0"/><path d="M74 91H86L98 128Q104 160 92 200H66Q56 160 64 128Z" fill="#ffe0a8" opacity=".75"/>
      <path d="M28 160Q44 154 54 160M108 172Q122 166 134 172M50 186Q62 180 72 186M70 112H88M60 126H72M92 126H104" stroke="#d6f1ee" stroke-width="2.600" fill="none" stroke-linecap="round"/>
      
      <path d="M62 146Q80 154 98 146Q98 168 80 176Q62 168 62 146Z" fill="#8f4a34"/><path d="M62 146Q80 154 98 146L97 153Q80 161 63 153Z" fill="#c4704a"/><path d="M80 132Q92 134 91 150Q80 154 69 150Q68 134 80 132Z" fill="#2f5d7a"/><circle cx="80" cy="125" r="8.500" fill="#4a2a20"/><path d="M69 123Q80 112 91 123L95 126H65Z" fill="#f1cf7d"/>
      <path d="M58 138L40 160M102 138L120 160" stroke="#6b3a28" stroke-width="3.600" stroke-linecap="round"/><path d="M42 154L33 165L39 169L46 158ZM118 154L127 165L121 169L114 158Z" fill="#a8583c"/>
      <path d="M0 176H26V186H0Z" fill="#7a4b34"/><path d="M8 186V200M20 186V200" stroke="#5c3526" stroke-width="6"/><path d="M20 160V178" stroke="#5c3526" stroke-width="7" stroke-linecap="round"/><path d="M22 168Q34 182 30 196" stroke="#f3dcb8" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M22 40q6-7 11 0q6-7 11 0M118 28q5-6 9 0q5-6 9 0" stroke="#7a4a5c" stroke-width="2.600" fill="none" stroke-linecap="round"/>` },

    p144: { alt: '旧鸟笼当了花盆，嫩芽和小花从栏杆间长出来', art: `
      <rect width="160" height="200" fill="#f6dfa8"/><path d="M0 160H160V200H0Z" fill="#c98a5a"/><path d="M0 154H160V163H0Z" fill="#e0a878"/><circle cx="80" cy="96" r="68" fill="#fbecc6"/>
      <path d="M80 28V14M72 14A8 8 0 1 1 88 14" stroke="#4b717b" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M40 128H120V150H40Z" fill="#6b4231"/><path d="M40 130Q50 120 62 126Q74 118 86 126Q100 118 120 130V138H40Z" fill="#7f5340"/>
      <g fill="none" stroke="#5a9a55" stroke-width="4.400" stroke-linecap="round"><path d="M80 128Q82 90 70 62"/><path d="M62 128Q50 104 6 92"/><path d="M98 128Q112 104 156 80"/><path d="M88 128Q98 96 104 74"/><path d="M52 130Q38 126 22 134"/></g>
      ${[[78, 100, -50], [79, 84, 50], [48, 110, -20], [38, 101, -110], [112, 108, 60], [124, 96, -10], [96, 98, 60], [98, 90, -40], [34, 130, 20], [30, 132, -150]].map(([x, y, t], i) => leaf(x, y, .62, i % 2 ? '#6fb35f' : '#8bc873', t)).join('')}
      <g stroke="#4b717b" stroke-width="3.600" fill="none"><path d="M40 150V76Q42 32 80 28Q118 32 120 76V150"/><path d="M58 150V74Q60 40 80 28M102 150V74Q100 40 80 28M80 28V150"/><path d="M40 78H120"/></g><path d="M34 148H126V158H34Z" fill="#33535c"/><path d="M34 148H126V151H34Z" fill="#6b939c"/>
      ${[[68, 58, '#e8546a'], [2, 90, '#f2a03c'], [157, 76, '#e8546a'], [106, 70, '#fff']].map(([x, y, c]) => `<g fill="${c}">${[0, 72, 144, 216, 288].map(a => `<circle cx="${(x + 6.4 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(y + 6.4 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="5"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="3.800" fill="${c === '#f2a03c' ? '#8a4a2a' : '#ffd154'}"/>`).join('')}
      ${leaf(20, 138, .5, '#8bc873', -90)}<ellipse cx="80" cy="180" rx="50" ry="5" fill="#a86f45"/>` }
  });
})(globalThis);
