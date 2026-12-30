/* 图库第二册，p37–p72。画法与约束同 scenes.js：画布 160×200，不用 id，alt 只写看得见的东西。 */
(function (root) {
  'use strict';
  const stars = (c, ...at) => `<g fill="${c}">${at.map(([x, y, r = 1.8]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
  const snow = stars('#fff', [18, 22, 2.6], [46, 40, 2.2], [78, 16, 2.6], [112, 34, 2.4], [142, 18, 2.6], [28, 70, 2.2], [132, 66, 2.4], [150, 96, 2.2], [10, 104, 2.4]);
  const butterfly = (x, y, s, c, d, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})"><path d="M0 0Q-6-16-18-14Q-22-2-2 2Q-16 4-12 14Q-4 16 0 4Q4 16 12 14Q16 4 2 2Q22-2 18-14Q6-16 0 0Z" fill="${c}"/><circle cx="-12" cy="-7" r="3" fill="${d}"/><circle cx="12" cy="-7" r="3" fill="${d}"/><path d="M0-6V9M0-6l-4-6M0-6l4-6" stroke="#2c1d2e" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`;
  const lantern = (x, y, s, c = '#e8483a') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-22V-14M0 14V26" stroke="#ffd98a" stroke-width="2.4"/><ellipse rx="17" ry="14" fill="${c}"/><path d="M-7-13Q-13 0-7 13M7-13Q13 0 7 13M0-14V14" stroke="#ffd98a" stroke-width="1.8" fill="none"/><path d="M-8-17H8V-12H-8ZM-8 12H8V17H-8Z" fill="#ffd98a"/></g>`;
  const mask = (x, y, s, c, mouth) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22-22Q0-32 22-22Q26 12 0 28Q-26 12-22-22Z" fill="${c}"/><path d="M-15-7q6-7 12 0q-6 5-12 0zM3-7q6-7 12 0q-6 5-12 0z" fill="#2c1d2e"/><path d="${mouth}" stroke="#2c1d2e" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
  const SMILE = 'M-10 8Q0 19 10 8', FROWN = 'M-9 15Q0 5 9 15';
  const prints = (list, c) => `<g fill="${c}">${list.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r * .62}" ry="${r}"/>`).join('')}</g>`;

  Object.assign(root.XZScenes, {
    p37: { alt: '一只猫撑着伞走在两座屋顶之间的绳索上，身后是大月亮', art: `
      <rect width="160" height="200" fill="#31406e"/><circle cx="82" cy="76" r="50" fill="#ffe7a6"/><circle cx="62" cy="60" r="7" fill="#f3d384"/><circle cx="102" cy="98" r="9" fill="#f3d384"/>
      ${stars('#ffe7a6', [16, 20], [146, 28, 2.2], [12, 84, 1.6], [150, 92])}
      <path d="M0 152L22 122L50 152V200H0ZM118 200V138L142 108L160 130V200Z" fill="#7d3346"/><path d="M0 152L22 122L50 152ZM118 138L142 108L160 130V138Z" fill="#a84a4c"/>
      <path d="M10 164h14v16H10zM132 152h14v16h-14z" fill="#ffc95c"/>
      <path d="M24 124Q80 144 142 110" stroke="#fff3d6" stroke-width="2.6" fill="none"/>
      <path d="M60 131V110Q58 98 72 98H92Q100 98 100 108V129H94V114H68V131Z" fill="#1f1d33"/><path d="M90 101L88 80L96 86H103L110 79L110 98Q104 107 94 105Z" fill="#1f1d33"/><circle cx="98" cy="93" r="1.8" fill="#ffd154"/><circle cx="105" cy="92" r="1.8" fill="#ffd154"/>
      <path d="M61 104Q42 100 46 82Q48 74 54 78" stroke="#1f1d33" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M80 100L74 52" stroke="#1f1d33" stroke-width="2.6"/><path d="M42 62Q46 28 72 26Q98 28 108 52Q98 48 92 55Q84 50 76 57Q66 52 60 60Q50 56 42 62Z" fill="#e8543f"/><path d="M60 60Q58 38 72 26Q88 36 92 55Q84 50 76 57Q66 52 60 60Z" fill="#ff8a66"/>` },

    p38: { alt: '小船上点着一盏灯，船底下有一条比船大许多的鱼影', art: `
      <rect width="160" height="200" fill="#16323f"/><path d="M0 58H160V200H0Z" fill="#1f5560"/><path d="M0 110H160V200H0Z" fill="#194650"/>
      <circle cx="84" cy="34" r="30" fill="#ffd154" opacity=".2"/>
      <path d="M10 138Q24 96 86 98Q128 100 140 126L158 104Q152 134 160 160L138 144Q122 172 78 172Q26 170 10 138Z" fill="#0b242d"/><path d="M70 100Q82 80 104 82L98 102ZM74 170L90 188L98 168Z" fill="#0b242d"/>
      <circle cx="34" cy="130" r="5" fill="#e8f3d0"/><circle cx="35" cy="130" r="2.2" fill="#0b242d"/><path d="M12 142Q26 148 40 144" stroke="#1f5560" stroke-width="3" fill="none"/>
      <path d="M50 46H112Q108 66 94 66H66Q54 64 50 46Z" fill="#c9683d"/><path d="M50 46H112L111 52H52Z" fill="#e99a5c"/>
      <path d="M66 46V38Q66 28 73 28T80 38V46Z" fill="#e6e0cc"/><circle cx="73" cy="23" r="5.6" fill="#f0c79e"/><path d="M66 21q7-9 14 0z" fill="#d8483c"/>
      <path d="M94 46V20" stroke="#e6e0cc" stroke-width="2.6"/><path d="M88 20H100V34H88Z" fill="#ffe894" stroke="#7a4a22" stroke-width="2"/>
      <path d="M0 62q10-6 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0" stroke="#7cb9b4" stroke-width="2.6" fill="none"/>
      <path d="M58 76h20M88 84h26M70 90h12" stroke="#ffd154" stroke-width="2.4" opacity=".6" stroke-linecap="round"/>` },

    p39: { alt: '两只手拢着一支点燃的蜡烛', art: `
      <rect width="160" height="200" fill="#4a2536"/><circle cx="80" cy="76" r="66" fill="#7d3b3a"/><circle cx="80" cy="74" r="46" fill="#b8603b"/><circle cx="80" cy="72" r="28" fill="#eda04b"/>
      <path d="M80 36Q102 66 92 84Q86 94 80 94Q74 94 68 84Q58 66 80 36Z" fill="#fff0b0"/><path d="M80 60Q90 76 85 86Q80 92 75 86Q70 76 80 60Z" fill="#f0803a"/>
      <path d="M80 86V102" stroke="#3a1c22" stroke-width="3"/><path d="M66 102H94V172H66Z" fill="#fff6e0"/><path d="M66 102H94V110Q90 122 86 110Q80 106 76 112Q74 130 70 112L66 110Z" fill="#ecd6b0"/>
      <path d="M0 200V150Q22 136 34 108Q40 92 48 96Q54 102 48 122L60 112Q70 108 72 118Q72 126 62 136L74 134Q80 140 74 148L62 156L72 156Q78 162 70 168Q54 184 36 200Z" fill="#e8b48c"/>
      <path d="M160 200V150Q138 136 126 108Q120 92 112 96Q106 102 112 122L100 112Q90 108 88 118Q88 126 98 136L86 134Q80 140 86 148L98 156L88 156Q82 162 90 168Q106 184 124 200Z" fill="#c9835f"/>
      <path d="M48 122Q44 132 38 138M62 136L48 146M62 156L50 160" stroke="#a9664a" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M112 122Q116 132 122 138M98 136L112 146M98 156L110 160" stroke="#8d4a38" stroke-width="2.6" fill="none" stroke-linecap="round"/>` },

    p40: { alt: '雪山脚下烧着一堆篝火，火两边各有一截木墩，没有人坐', art: `
      <rect width="160" height="200" fill="#39466f"/><path d="M0 112L40 46L66 84L100 28L160 112V140H0Z" fill="#6d82ab"/><path d="M40 46L56 70L46 76L38 68L28 66ZM100 28L122 60L108 68L98 56L84 54Z" fill="#fff"/>
      ${stars('#fff', [18, 24], [66, 22, 1.6], [136, 20, 2], [148, 54, 1.6])}
      <path d="M0 122Q80 104 160 122V200H0Z" fill="#dbe4ef"/><ellipse cx="80" cy="166" rx="66" ry="22" fill="#f7cf97"/>
      <path d="M80 82Q92 106 106 116Q116 142 98 158H62Q44 142 56 118Q64 122 64 128Q64 100 80 82Z" fill="#ec5b36"/><path d="M80 112Q100 134 90 156H70Q60 138 80 112Z" fill="#ffd154"/>
      <path d="M52 152L110 168M108 152L50 168" stroke="#5b3426" stroke-width="9" stroke-linecap="round"/>
      <path d="M6 146H38V176Q22 184 6 176Z" fill="#7a4b34"/><ellipse cx="22" cy="146" rx="16" ry="6.5" fill="#d9aa77"/><ellipse cx="22" cy="146" rx="8" ry="3" fill="none" stroke="#a5744a" stroke-width="2"/>
      <path d="M122 146H154V176Q138 184 122 176Z" fill="#7a4b34"/><ellipse cx="138" cy="146" rx="16" ry="6.5" fill="#d9aa77"/><ellipse cx="138" cy="146" rx="8" ry="3" fill="none" stroke="#a5744a" stroke-width="2"/>
      ${stars('#ffb43c', [66, 74], [96, 68, 2.2], [84, 56, 1.6], [108, 90])}` },

    p41: { alt: '小孩举着玩具剑站在灯前，墙上投出一头大狮子的影子', art: `
      <rect width="160" height="200" fill="#e9a64f"/><circle cx="80" cy="84" r="78" fill="#f7c873"/><path d="M0 162H160V200H0Z" fill="#8f4a34"/>
      <path d="M96 24Q108 14 116 26Q130 24 132 38Q146 44 140 58Q150 70 140 82Q142 96 128 98Q120 110 108 104L112 162H94L92 130H54L50 162H32L34 116Q24 108 26 92Q12 92 10 74Q8 62 18 60Q28 66 20 78Q24 84 32 80Q44 74 76 78Q64 66 72 54Q66 40 78 36Q82 22 96 24Z" fill="#7d3b36"/>
      <circle cx="102" cy="62" r="24" fill="#99504a"/><path d="M92 58h6M108 58h6" stroke="#ffd98a" stroke-width="4" stroke-linecap="round"/><path d="M98 68h10l-5 6zM103 74v5m0 0q-6 5-10 0m10 0q6 5 10 0" fill="#5b2622" stroke="#5b2622" stroke-width="2"/>
      <path d="M70 186L73 160H91L94 186Z" fill="#2f6f73"/><circle cx="82" cy="149" r="11" fill="#f6d5b4"/><path d="M71 147Q72 136 83 136T93 148Q84 142 71 147Z" fill="#43241c"/><path d="M90 164L106 152" stroke="#2f6f73" stroke-width="6" stroke-linecap="round"/><path d="M103 158l7-8m-6 3l18-18" stroke="#fff6e0" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M74 186v8M90 186v8" stroke="#43241c" stroke-width="6"/>
      <path d="M14 192V176H34V192Z" fill="#43241c"/><path d="M12 176L8 158H40L36 176Z" fill="#fff0b0"/>` },

    p42: { alt: '倒放的高礼帽里长出一片树林，兔子探出头，蝴蝶飞了出来', art: `
      <rect width="160" height="200" fill="#7b5aa6"/><circle cx="80" cy="74" r="66" fill="#9a78c2"/>
      <path d="M40 118V74M62 118V54M84 118V40M108 118V60" stroke="#5b3a2c" stroke-width="7"/>
      <g fill="#2f8f6b"><path d="M22 92L40 48L58 92Z"/><path d="M64 78L84 14L104 78Z"/></g><g fill="#58b888"><path d="M44 82L62 28L80 82Z"/><path d="M90 92L108 38L126 92Z"/></g>
      <path d="M98 122Q94 98 104 92Q98 64 106 62Q114 64 112 90H118Q118 64 126 64Q132 68 124 92Q134 100 130 122Z" fill="#fff"/><path d="M106 68q3 8 2 20M124 70q-4 8-3 20" stroke="#f0a0b0" stroke-width="3" fill="none"/><circle cx="109" cy="104" r="2.2" fill="#2c1d2e"/><circle cx="121" cy="104" r="2.2" fill="#2c1d2e"/><path d="M112 110h6l-3 3z" fill="#e8708a"/>
      <ellipse cx="80" cy="120" rx="66" ry="12" fill="#1d1a2b"/><path d="M34 122H126L116 186Q80 196 44 186Z" fill="#2c2740"/><path d="M36 130Q80 142 124 130L122 146Q80 158 38 146Z" fill="#e8543f"/><path d="M14 120Q80 144 146 120Q142 134 80 136Q18 134 14 120Z" fill="#3d3657"/>
      ${butterfly(134, 30, .8, '#ffd154', '#e8543f', 20)}${butterfly(24, 26, .6, '#ffb0c0', '#fff', -18)}` },

    p43: { alt: '空房间里立着一面大镜子，镜中是涌起的海浪，镜前有一把椅子', art: `
      <rect width="160" height="200" fill="#b9a48e"/><path d="M0 0H18V150H0ZM142 0H160V150H142Z" fill="#a9927a"/><path d="M0 150H160V200H0Z" fill="#7c614e"/><path d="M0 166H160M0 184H160M50 150V166M110 166V184" stroke="#6a5140" stroke-width="2.4"/>
      <path d="M36 158V62Q36 14 82 14T128 62V158Z" fill="#c9923e"/><path d="M44 152V64Q44 22 82 22T120 64V152Z" fill="#cdeaf0"/>
      <circle cx="98" cy="48" r="9" fill="#fff6d8"/><path d="M44 92Q56 66 82 70Q104 74 102 92Q94 82 86 90Q92 104 120 100V152H44Z" fill="#2b7f98"/><path d="M44 92Q56 66 82 70Q104 74 102 92Q94 82 86 90" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <path d="M44 122q10-8 19 0t19 0t19 0t19 0V152H44Z" fill="#1d5f7a"/><path d="M50 136h14M78 140h18M100 130h12" stroke="#a5dbe2" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M44 158Q36 172 52 174Q70 170 78 178Q94 182 96 170L104 158Z" fill="#2b7f98"/>
      <path d="M106 112H112V150H138V196H132V166H112V196H106Z" fill="#4b2a24"/><path d="M106 144H140V152H106Z" fill="#d2584a"/>` },

    p44: { alt: '摊开的书上立起一座小村庄，屋里亮着灯，旁边有树', art: `
      <rect width="160" height="200" fill="#26547a"/><circle cx="80" cy="92" r="70" fill="#3a7396"/>${stars('#ffe7a6', [24, 22], [60, 14, 2.4], [118, 20], [146, 48, 2.2], [14, 62, 1.6])}
      <path d="M94 38L108 20L122 38V60H94Z" fill="#fff3da"/><path d="M90 42L108 16L126 42Z" fill="#d8543f"/>
      <path d="M30 86H66V126H30Z" fill="#fff3da"/><path d="M24 88L48 60L72 88Z" fill="#d8543f"/><path d="M92 52H124V126H92Z" fill="#f6e0b8"/><path d="M66 98H94V128H66Z" fill="#e6c48e"/><path d="M61 100L80 80L99 100Z" fill="#8e3a52"/>
      <path d="M36 94h10v12H36zM52 94h9v12h-9zM100 62h8v12h-8zM112 62h7v12h-7zM100 84h8v12h-8zM112 84h7v12h-7zM74 106h12v22H74z" fill="#ffc23d"/>
      <path d="M136 134V96" stroke="#6b4630" stroke-width="5"/><circle cx="136" cy="88" r="16" fill="#58a86b"/><path d="M18 134V108" stroke="#6b4630" stroke-width="4"/><circle cx="18" cy="104" r="12" fill="#58a86b"/>
      <path d="M4 134Q46 112 80 136Q114 112 156 134V178Q114 158 80 184Q46 158 4 178Z" fill="#fff8e6"/><path d="M4 134Q46 112 80 136V184Q46 158 4 178Z" fill="#f1e2c0"/>
      <path d="M4 178Q46 158 80 184Q114 158 156 178V186Q114 168 80 194Q46 168 4 186Z" fill="#b8442f"/><path d="M80 136V184" stroke="#c9ad80" stroke-width="2.6"/>
      <path d="M18 144q24-10 48 2M18 156q24-10 48 2M96 146q22-12 46-2M96 158q22-12 46-2" stroke="#c9ad80" stroke-width="2.4" fill="none"/><path d="M80 128Q76 146 88 152T84 178" stroke="#e6c48e" stroke-width="6" fill="none"/>` },

    p45: { alt: '雪地上摊着一本书，字已经被雪盖去一半，一行脚印走远了', art: `
      <rect width="160" height="200" fill="#8a9db3"/><path d="M0 76L36 52L72 74L112 46L160 76V104H0Z" fill="#74889f"/><path d="M0 90Q80 72 160 92V200H0Z" fill="#e8eef3"/>
      ${snow}
      ${prints([[104, 134, 6.4], [118, 126, 5.6], [112, 114, 4.8], [124, 108, 4.2], [118, 100, 3.4], [127, 95, 3], [122, 90, 2.4]], '#9fb2c6')}
      <path d="M14 142L74 124L84 132L142 138L128 182L70 178L60 184L8 176Z" fill="#4b3a4a"/><path d="M18 138L72 122Q80 124 84 132L70 176Q64 170 54 172L12 174Z" fill="#f4ead6"/><path d="M84 132Q96 126 138 136L126 178L70 176Z" fill="#fffaf0"/>
      <path d="M28 144l36-9M26 152l36-8M24 160l34-6M94 142l32 4M92 150l18 2" stroke="#8d7f86" stroke-width="2.6"/>
      <path d="M12 174Q24 156 46 164Q60 150 76 166Q90 146 112 158Q124 150 132 156L126 180L70 184L60 186Z" fill="#fff"/>
      <path d="M0 188Q40 172 80 186T160 180V200H0Z" fill="#fff"/><path d="M22 190q-3-12 5-20q4 10-5 20zm0 0q7-8 14-8q-4 8-14 8z" fill="#5f7d6c"/>` },

    p46: { alt: '月下结冰的湖，冰面上有一个圆洞，冰下游着几条鱼', art: `
      <rect width="160" height="200" fill="#223a5c"/><circle cx="54" cy="26" r="15" fill="#eaf2f5"/><path d="M0 70L28 40L54 66L88 34L124 66L160 48V90H0Z" fill="#34527a"/><path d="M88 34L100 46L90 52L78 44Z" fill="#dce8f0"/>
      <path d="M14 82V58M14 82L6 70M14 78L22 66M148 84V54M148 80L138 66M148 74L156 62" stroke="#16263f" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M0 82H160V112H0Z" fill="#cfe3ec"/><path d="M0 110H160V200H0Z" fill="#17566f"/><path d="M0 108H160V118H0Z" fill="#9cc6d6"/>
      <ellipse cx="78" cy="98" rx="24" ry="7" fill="#17566f"/><path d="M54 98Q58 90 78 91T102 98" stroke="#fff" stroke-width="2.6" fill="none"/><path d="M102 100l16 6M54 100l-18 4l-10-4M118 106l14-4" stroke="#8fb6c8" stroke-width="2.2" fill="none"/>
      <path d="M70 118L54 200H112L88 118Z" fill="#5fa5b8" opacity=".35"/>
      <path d="M52 146Q68 128 92 142L106 132V160L92 150Q68 164 52 146Z" fill="#f0733f"/><path d="M66 141q-5 6 0 11" stroke="#a83c2b" stroke-width="2.4" fill="none"/><circle cx="60" cy="145" r="2" fill="#17263a"/>
      <path d="M142 176Q130 164 114 174L104 168V186L114 180Q130 188 142 176Z" fill="#cfe3ec"/><path d="M16 180Q28 170 40 178L48 172V188L40 182Q28 190 16 180Z" fill="#cfe3ec"/><path d="M120 132q8-6 16-1l5-4v9l-5-3q-8 5-16-1z" fill="#7fb3c4"/>
      <path d="M8 200q-6-18 3-34M20 200q8-10 2-22M150 200q6-18-3-32" stroke="#0f3f52" stroke-width="4" fill="none" stroke-linecap="round"/>` },

    p47: { alt: '下雪的夜里，窗内一只猫睡在垫子上，旁边点着蜡烛', art: `
      <rect width="160" height="200" fill="#34495f"/><path d="M0 34H22M138 34H160M0 78H22M138 78H160M0 122H22M138 122H160M10 34V78M150 78V122" stroke="#2a3c50" stroke-width="3"/>
      <rect x="20" y="20" width="120" height="136" fill="#f3e6cf"/><rect x="28" y="28" width="104" height="120" fill="#e9933f"/><path d="M28 28H132V80Q80 60 28 80Z" fill="#f2b157"/>
      <circle cx="108" cy="84" r="26" fill="#ffe08a" opacity=".6"/><path d="M102 98H114V130H102Z" fill="#fff6e0"/><path d="M108 76Q117 88 108 97Q99 88 108 76Z" fill="#fff"/><path d="M96 128h24v6H96z" fill="#8a4b2a"/>
      <path d="M34 132Q34 124 46 124H88Q98 124 98 132V148H34Z" fill="#a83c4b"/><path d="M38 128Q34 104 60 102Q90 100 92 122Q92 130 82 130H48Q40 130 38 128Z" fill="#4a3a44"/><path d="M42 118L42 100L50 107H58L66 100V118Q62 128 53 127T42 118Z" fill="#5d4a56"/><path d="M46 116q3 3 6 0M56 116q3 3 6 0" stroke="#f3e6cf" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M90 122Q92 134 74 131" stroke="#5d4a56" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M80 28V100M28 88H36M126 88H132" stroke="#f3e6cf" stroke-width="5"/>
      <path d="M12 156H148V168H12Z" fill="#cdb898"/><path d="M10 160Q24 142 44 152Q70 140 92 152Q118 142 150 158V164H10Z" fill="#fff"/><path d="M20 24Q46 12 80 20T140 24L142 14H18Z" fill="#fff"/>
      <path d="M0 184Q50 170 100 184T160 180V200H0Z" fill="#fff"/>${stars('#fff', [10, 16, 2.6], [150, 40, 2.6], [8, 100, 2.4], [152, 132, 2.6], [40, 178, 2], [70, 8, 2.4], [120, 8, 2.2])}` },

    p48: { alt: '敞开的窗户，帘子被风吹起，窗台上放着一封没拆的信，外面是细月亮', art: `
      <rect width="160" height="200" fill="#6f7f96"/><rect x="30" y="16" width="104" height="132" fill="#dfe5ea"/><rect x="38" y="24" width="88" height="124" fill="#20304c"/>
      <path d="M104 42A17 17 0 1 0 114 68A14 14 0 1 1 104 42Z" fill="#f4f0d2"/>${stars('#f4f0d2', [52, 38], [66, 60, 1.6], [116, 96, 1.8], [80, 34, 1.6])}
      <path d="M38 118L62 104L84 116L104 102L126 116V148H38Z" fill="#16233a"/>
      <path d="M134 16L156 6V162L134 148Z" fill="#c3ccd6"/><path d="M139 26L151 20V80L139 80ZM139 88L151 90V150L139 142Z" fill="#8b9bb0"/>
      <path d="M20 12H140" stroke="#4a5870" stroke-width="5" stroke-linecap="round"/><path d="M22 12H64Q58 52 80 78T104 128Q82 116 66 132Q50 144 34 166Q18 176 10 170Q26 100 22 12Z" fill="#f0f3f5"/><path d="M36 12Q40 70 32 150M50 12Q50 62 60 98T64 128" stroke="#c0cad6" stroke-width="3" fill="none"/>
      <path d="M22 148H146V160H22Z" fill="#eef1f3"/><path d="M22 160H146V166H22Z" fill="#4f5e76"/>
      <path d="M88 134L122 130L126 152L92 156Z" fill="#fffaf0" stroke="#b7a68e" stroke-width="1.8"/><path d="M88 134L108 144L122 130" stroke="#b7a68e" stroke-width="2.2" fill="none"/><circle cx="108" cy="144" r="4" fill="#b8323c"/>
      <path d="M38 166L20 200H146L126 166Z" fill="#8d9cb2"/>` },

    p49: { alt: '山顶上架着一台长望远镜，对着天上的月亮，旁边空无一人', art: `
      <g transform="matrix(-1 0 0 1 160 0)">
      <rect width="160" height="200" fill="#28264f"/><path d="M0 0H160V80Q70 60 0 120Z" fill="#363369"/>${stars('#fff', [16, 24], [46, 14, 2.4], [70, 44, 1.6], [34, 66, 2], [148, 96, 2], [92, 18, 1.6], [12, 104, 1.6])}
      <circle cx="122" cy="40" r="24" fill="#fff0c0"/><circle cx="114" cy="34" r="5" fill="#e6d08e"/><circle cx="130" cy="48" r="6.5" fill="#e6d08e"/><circle cx="128" cy="28" r="3" fill="#e6d08e"/>
      <path d="M0 168L30 138L52 152L90 128L128 156L160 140V200H0Z" fill="#4a4579"/><path d="M0 200Q30 164 74 162Q120 162 160 200Z" fill="#191733"/>
      <path d="M66 126L42 174M68 126L70 176M70 126L96 172" stroke="#c08a4a" stroke-width="5" stroke-linecap="round"/>
      <g transform="rotate(-42 68 122)"><rect x="24" y="114" width="42" height="15" rx="3" fill="#d9a24f"/><rect x="60" y="109" width="52" height="25" rx="3" fill="#f0c05c"/><path d="M106 106h10v31h-10zM56 111h7v21h-7zM18 116h8v11h-8z" fill="#8a4b2a"/></g><circle cx="68" cy="125" r="6" fill="#8a4b2a"/>
      <path d="M18 188l3-11l3 11M130 188l4-12l4 12" stroke="#4a4579" stroke-width="3" fill="none"/></g>` },

    p50: { alt: '望远镜的圆圈里，一条帆船驶在海浪上，几只鸟跟在船边', art: `
      <rect width="160" height="200" fill="#2a1f1c"/><circle cx="80" cy="96" r="76" fill="#a8733a"/><circle cx="80" cy="96" r="70" fill="#f8e6b8"/>
      <path d="M10 104A70 70 0 0 0 150 104Z" fill="#2f93a6"/><path d="M19 130A70 70 0 0 0 141 130Z" fill="#1f7288"/>
      <circle cx="42" cy="70" r="10" fill="#ff9a5c"/>
      <path d="M48 98H122Q118 122 102 124H66Q52 118 48 98Z" fill="#8e3a32"/><path d="M48 98H122L120 105H50Z" fill="#c9603f"/><path d="M84 98V38" stroke="#4b2a24" stroke-width="4"/><path d="M80 44V92H50Q56 60 80 44Z" fill="#fff"/><path d="M88 40Q116 58 116 92H88Z" fill="#fff6e0"/><path d="M84 38l16-6l-16-6z" fill="#e8543f"/>
      <path d="M12 118q10-8 19 0t19 0t19 0t19 0t19 0t19 0t22 0" stroke="#d3f0ee" stroke-width="3.4" fill="none"/><path d="M34 142h22M74 148h26M106 138h18" stroke="#8fd0d3" stroke-width="2.8" stroke-linecap="round"/>
      <g fill="none" stroke="#2a1f1c" stroke-width="3" stroke-linecap="round"><path d="M106 52q6-7 10 0q5-7 10 0"/><path d="M118 72q5-6 8 0q4-6 8 0"/><path d="M58 40q4-5 7 0q4-5 7 0"/></g>
      <path d="M80 26v10M80 156v10M10 96h10M140 96h10" stroke="#a8733a" stroke-width="2.6"/>
      <path d="M0 174Q34 158 52 184L46 200H0ZM160 174Q126 158 108 184L114 200H160Z" fill="#d9a57c"/>` },

    p51: { alt: '沙滩上两行脚印，一行大一行小，并排通向落日', art: `
      <rect width="160" height="200" fill="#ffb877"/><circle cx="96" cy="58" r="25" fill="#fff0c0"/><path d="M0 40H54M20 28H70M120 24H160" stroke="#ffd3a3" stroke-width="6" stroke-linecap="round"/>
      <path d="M0 62H160V92H0Z" fill="#d9695a"/><path d="M80 68h34M74 76h46M84 84h26" stroke="#ffe3a8" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M0 88Q50 78 90 90T160 88V200H0Z" fill="#f3cf98"/><path d="M0 92Q50 82 90 94T160 92" stroke="#fff" stroke-width="5" fill="none"/><path d="M0 200V150Q26 110 0 96Z" fill="#d9695a"/><path d="M0 150Q26 118 0 96" stroke="#fff" stroke-width="5" fill="none"/>
      ${prints([[58, 188, 11], [80, 170, 9.6], [68, 150, 8.2], [86, 136, 7], [78, 122, 5.8], [92, 112, 4.8], [87, 103, 3.8]], '#b98050')}
      ${prints([[108, 190, 6.6], [122, 176, 6], [112, 162, 5.4], [122, 150, 4.8], [111, 140, 4.2], [118, 130, 3.8], [108, 121, 3.2], [112, 113, 2.8], [104, 106, 2.4]], '#b98050')}
      <path d="M142 170l4-10l4 10l10 0l-8 7l3 10l-9-6l-9 6l3-10l-8-7z" fill="#d9695a"/>` },

    p52: { alt: '湖面的小船放下一根绳，绳头钩着湖底一把大钥匙，鱼围着它游', art: `
      <rect width="160" height="200" fill="#bfe0cf"/><path d="M0 34Q40 14 80 32T160 26V50H0Z" fill="#7fb59c"/><path d="M0 46H160V200H0Z" fill="#2a8089"/><path d="M0 92H160V200H0Z" fill="#1e6470"/><path d="M0 142H160V200H0Z" fill="#164b58"/>
      <path d="M46 38H104Q100 54 90 54H60Q50 52 46 38Z" fill="#b8442f"/><path d="M46 38H104L103 43H48Z" fill="#e88a5c"/><path d="M64 38V30Q64 24 70 24T76 30V38Z" fill="#f2d15e"/><circle cx="70" cy="19" r="5" fill="#f0c79e"/><path d="M76 32L96 36" stroke="#f2d15e" stroke-width="4" stroke-linecap="round"/>
      <path d="M97 36Q102 80 94 118" stroke="#fff3da" stroke-width="2.4" fill="none"/><path d="M94 116q8 4 3 11q-7 4-9-3" stroke="#fff3da" stroke-width="3" fill="none"/>
      <path d="M0 172Q40 156 84 172T160 166V200H0Z" fill="#c9a262"/>
      <g transform="rotate(24 80 146)" fill="none" stroke="#ffc940" stroke-width="10"><circle cx="86" cy="120" r="17"/><path d="M86 137V190M86 186H106M86 170H102"/></g><path d="M0 184Q40 170 84 182T160 178V200H0Z" fill="#a9824a"/>
      <path d="M18 108q14-12 28 0l10-7v16l-10-6q-14 10-28-3z" fill="#ff8a66"/><circle cx="24" cy="107" r="1.8" fill="#16323f"/><path d="M144 122q-12-10-24 0l-8-6v14l8-5q12 8 24-3z" fill="#bfe0cf"/><circle cx="139" cy="121" r="1.6" fill="#16323f"/><path d="M130 78q-9-7-18 0l-6-4v10l6-4q9 6 18-2z" fill="#7fc4bf"/><path d="M12 148q10-8 20 0l7-5v11l-7-4q-10 7-20-2z" fill="#7fc4bf"/>
      <path d="M150 180q8-18 0-34M142 182q-8-14-2-26" stroke="#4d9a72" stroke-width="4.5" fill="none" stroke-linecap="round"/>` },

    p53: { alt: '小巷上方拉着一串串红灯笼，一直挂到巷子尽头', art: `
      <rect width="160" height="200" fill="#3b2a5c"/><path d="M58 88H102V140H58Z" fill="#ffb95c"/>
      <path d="M0 14L62 84V146L0 200Z" fill="#7a3a50"/><path d="M160 14L98 84V146L160 200Z" fill="#63304a"/>
      <path d="M0 14L62 84V92L0 34ZM160 14L98 84V92L160 34Z" fill="#2a1c42"/><path d="M8 74L30 90V122L8 118ZM40 98L52 106V126L40 124ZM152 74L130 90V122L152 118ZM120 98L108 106V126L120 124Z" fill="#ffd154"/>
      <path d="M0 200L62 144H98L160 200Z" fill="#c9785a"/><path d="M76 144L66 200M84 144L94 200M50 156H110M30 174H130" stroke="#a45a48" stroke-width="2.4"/>
      <path d="M0 14Q80 56 160 14M20 46Q80 76 140 46M42 72Q80 90 118 72" stroke="#ffd98a" stroke-width="2.2" fill="none"/>
      ${lantern(28, 50, 1.25)}${lantern(80, 62, 1.35, '#f0803a')}${lantern(134, 50, 1.25)}${lantern(56, 88, .7)}${lantern(104, 88, .7)}${lantern(80, 98, .6, '#f0803a')}
      <path d="M72 128q0-6 4-6t4 6v16h-8zM84 132q0-5 3-5t3 5v12h-6z" fill="#3b2a5c"/>` },

    p54: { alt: '雨后的空街上掉着一只熄灭的灯笼，水洼旁有几个脚印', art: `
      <rect width="160" height="200" fill="#55606e"/><path d="M0 0H44V94L0 118ZM160 0H116V94L160 118Z" fill="#46505d"/><path d="M8 20h12v20H8zM28 24h8v18h-8zM8 62h12v20H8zM140 20h12v20h-12zM124 24h8v18h-8zM140 62h12v20h-12z" fill="#2f3843"/>
      <path d="M44 0H116V94H44Z" fill="#7b8793"/><path d="M0 14Q80 58 160 10" stroke="#2f3843" stroke-width="2.4" fill="none"/><path d="M36 28v9M92 35v9M126 24v9" stroke="#2f3843" stroke-width="2"/>
      <path d="M0 118L44 94H116L160 118V200H0Z" fill="#69747f"/><ellipse cx="98" cy="170" rx="56" ry="17" fill="#9fb0bb"/><path d="M64 172q12-5 22 0M108 178q12-5 22 0" stroke="#c9d6dd" stroke-width="2.4" fill="none"/>
      <g transform="translate(74 144) rotate(66) scale(1.9)"><path d="M0-22V-14M0 14V27" stroke="#8a7562" stroke-width="2"/><ellipse rx="17" ry="14" fill="#8a4a48"/><path d="M-7-13Q-13 0-7 13M7-13Q13 0 7 13M0-14V14" stroke="#b09a80" stroke-width="1.6" fill="none"/><path d="M-8-17H8V-12H-8ZM-8 12H8V17H-8Z" fill="#b09a80"/><path d="M2-6l9 3l-6 5l5 6l-10-3z" fill="#38303a"/></g>
      ${prints([[24, 186, 6.4], [36, 170, 5.6], [24, 156, 5], [36, 142, 4.2], [28, 132, 3.6]], '#4b5560')}
      <path d="M118 128l5-3l2 5zM138 146l6 1l-4 5zM20 118l5-2l1 5zM104 112l5 0l-3 4z" fill="#c98a6a"/>` },

    p55: { alt: '湖上放着大朵的烟花，水里映着光，一条小船停在中间', art: `
      <rect width="160" height="200" fill="#251f4d"/>
      <g fill="none" stroke-linecap="round" stroke-width="4"><path d="M80 52V22M80 52V82M80 52H50M80 52H110M80 52L59 31M80 52L101 31M80 52L59 73M80 52L101 73" stroke="#ffcf4a"/><path d="M26 40V24M26 40V56M26 40H10M26 40H42M26 40L15 29M26 40L37 29M26 40L15 51M26 40L37 51" stroke="#ff7d6b"/><path d="M134 30V16M134 30V44M134 30H120M134 30H148M134 30L124 20M134 30L144 20M134 30L124 40M134 30L144 40" stroke="#7fe0d0"/></g>
      ${stars('#fff3c0', [80, 14, 3], [42, 52, 3], [118, 52, 3], [52, 24, 3], [108, 24, 3], [52, 80, 3], [108, 80, 3], [80, 90, 3])}
      <path d="M0 108Q24 92 52 104T110 100T160 106V122H0Z" fill="#171334"/><path d="M0 116H160V200H0Z" fill="#3a357a"/>
      <path d="M80 122V196M68 130V184M92 130V184" stroke="#ffcf4a" stroke-width="4" stroke-dasharray="10 7" opacity=".7"/><path d="M26 124V168M18 130V156" stroke="#ff7d6b" stroke-width="4" stroke-dasharray="9 7" opacity=".7"/><path d="M134 122V160M142 130V152" stroke="#7fe0d0" stroke-width="4" stroke-dasharray="9 7" opacity=".7"/>
      <path d="M48 150H114Q108 172 94 172H68Q54 170 48 150Z" fill="#0f0c26"/><path d="M66 150V140Q66 134 72 134T78 140V150ZM82 150V142Q82 137 87 137T92 142V150Z" fill="#0f0c26"/><circle cx="72" cy="129" r="5" fill="#0f0c26"/><circle cx="87" cy="132" r="4.4" fill="#0f0c26"/><path d="M48 150H114" stroke="#ffcf4a" stroke-width="2.4"/>
      <path d="M20 182h24M112 186h30M60 190h16" stroke="#6a64b0" stroke-width="3" stroke-linecap="round"/>` },

    p56: { alt: '长桌上只有一块插着蜡烛的小蛋糕，四周的椅子都空着', art: `
      <rect width="160" height="200" fill="#46586a"/><path d="M52 14H108V62H52Z" fill="#2c3b4b"/><path d="M80 14V62M52 38H108" stroke="#5d7185" stroke-width="3.4"/>
      <g fill="#a07a5c"><path d="M12 66H18V120H38V152H32V126H18V152H12ZM148 66H142V120H122V152H128V126H142V152H148Z"/><path d="M60 70H100V104H60Z"/></g><path d="M66 76v24M80 76v24M94 76v24" stroke="#46586a" stroke-width="4"/>
      <circle cx="80" cy="92" r="26" fill="#f3c274" opacity=".25"/>
      <path d="M44 104H116L146 160H14Z" fill="#cfd8dc"/><path d="M14 160H146V170H14Z" fill="#9aa9b2"/><path d="M24 170V200M136 170V200" stroke="#33424f" stroke-width="7"/>
      <ellipse cx="80" cy="132" rx="27" ry="8" fill="#fff"/><path d="M64 112H96V130Q80 137 64 130Z" fill="#d99a8a"/><path d="M62 110Q80 102 98 110V117Q93 123 89 117Q84 124 79 117Q74 124 70 117Q66 122 62 117Z" fill="#fff6ee"/>
      <path d="M77 92h6v17h-6z" fill="#7fb3c4"/><path d="M80 76Q87 85 80 91Q73 85 80 76Z" fill="#ffd154"/>
      <path d="M50 188Q50 178 80 178T110 188V200H50Z" fill="#a07a5c"/><path d="M58 186H102" stroke="#7c5c44" stroke-width="4"/><path d="M34 148l16 3M112 151l14-3" stroke="#9aa9b2" stroke-width="3" stroke-linecap="round"/>` },

    p57: { alt: '三层大蛋糕像一座房子，开着门，小人踩着梯子往上插旗子', art: `
      <rect width="160" height="200" fill="#7fd0c8"/><circle cx="26" cy="30" r="5" fill="#fff"/><circle cx="140" cy="54" r="5" fill="#ffd154"/><circle cx="18" cy="84" r="4" fill="#e8543f"/><circle cx="148" cy="100" r="4" fill="#fff"/><path d="M36 58l8 4l-7 6zM128 20l9 2l-6 7z" fill="#e8543f"/>
      <path d="M0 176H160V200H0Z" fill="#4a9a98"/><ellipse cx="80" cy="180" rx="74" ry="11" fill="#fff"/>
      <path d="M16 128H144V178Q80 188 16 178Z" fill="#f0a0a8"/><path d="M34 84H126V130H34Z" fill="#fff0c8"/><path d="M52 46H108V86H52Z" fill="#c9705c"/>
      <path d="M14 122H146V138Q138 148 130 138Q122 150 114 138Q106 148 98 138Q90 150 82 138Q74 148 66 138Q58 150 50 138Q42 148 34 138Q24 150 14 138Z" fill="#fff"/><path d="M32 80H128V94Q121 102 114 94Q107 104 99 94Q92 102 85 94Q78 104 70 94Q62 102 55 94Q48 104 41 94L32 92Z" fill="#e8708a"/><path d="M50 42H110V54Q104 62 98 54Q91 63 84 54Q77 62 70 54Q63 63 57 54L50 53Z" fill="#fff"/>
      <circle cx="66" cy="36" r="7" fill="#d23f4e"/><circle cx="94" cy="36" r="7" fill="#d23f4e"/><path d="M80 42V8" stroke="#5b3426" stroke-width="3"/><path d="M80 8l24 7l-24 8z" fill="#ffc23d"/>
      <path d="M66 180V160Q66 148 78 148T90 160V181Z" fill="#6b3a2c"/><path d="M90 160L102 156V184L90 181Z" fill="#a8623f"/><path d="M42 104h12v14H42zM74 104h12v14H74z" fill="#7a4632"/><path d="M26 152h12v14H26z" fill="#fff0c8"/>
      <path d="M140 190L106 44M126 194L96 60M136 176l-13 4M131 156l-13 4M127 136l-13 4M122 116l-13 4M118 96l-13 4M113 76l-13 4M109 58l-11 4" stroke="#8a5a2c" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M106 96L110 76Q118 72 122 80L122 98Z" fill="#2f5f8f"/><circle cx="113" cy="68" r="7" fill="#f6d5b4"/><path d="M106 66q6-10 14-2z" fill="#43241c"/><path d="M110 98l2 10M119 98l2 8" stroke="#43241c" stroke-width="5" stroke-linecap="round"/>` },

    p58: { alt: '蜗牛在岔路口停下，壳上系着三只气球，把它提起了一点', art: `
      <rect width="160" height="200" fill="#ffe2b0"/><path d="M0 116Q50 92 100 108T160 102V200H0Z" fill="#8cbf6a"/>
      <path d="M60 200Q74 160 66 142Q48 118 10 104L22 98Q62 108 80 132Q92 110 132 94L146 98Q108 118 98 144Q100 168 112 200Z" fill="#f6e6bd"/>
      <path d="M12 116V88M6 88h16l5 5l-5 5H6zM146 114V84M152 84h-16l-5 5l5 5h16z" stroke="#7a4a2c" stroke-width="3" fill="#c98a4f"/>
      <path d="M78 134Q66 90 50 66M78 134Q82 80 82 54M78 134Q98 94 114 70" stroke="#7a4a4a" stroke-width="2" fill="none"/>
      <ellipse cx="48" cy="42" rx="20" ry="25" fill="#e8543f"/><ellipse cx="84" cy="28" rx="20" ry="26" fill="#3f9fb0"/><ellipse cx="118" cy="46" rx="19" ry="25" fill="#f5b63c"/><path d="M39 28q4-6 9-6M75 14q4-6 9-6M109 32q4-6 9-6" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <ellipse cx="80" cy="182" rx="38" ry="5" fill="#cdb685"/>
      <path d="M42 172Q60 162 84 164Q104 160 106 140Q108 130 116 132Q126 136 122 154Q114 176 90 176Z" fill="#c9785a"/><path d="M112 134L108 118M119 136L126 120" stroke="#c9785a" stroke-width="3.6" stroke-linecap="round"/><circle cx="108" cy="117" r="3.2" fill="#43241c"/><circle cx="127" cy="119" r="3.2" fill="#43241c"/><path d="M112 148q4 4 7 0" stroke="#43241c" stroke-width="2" fill="none"/>
      <circle cx="76" cy="148" r="23" fill="#8e5aa0"/><path d="M76 148q0-7 7-7t7 9t-14 9t-16-13t18-16" stroke="#ffd9ec" stroke-width="4.4" fill="none" stroke-linecap="round"/>` },

    p59: { alt: '暗红的帘子中间伸出一只手，举着一张微笑的面具', art: `
      <rect width="160" height="200" fill="#1b1220"/><path d="M0 0H72Q60 70 66 124T54 200H0ZM160 0H88Q102 70 96 124T108 200H160Z" fill="#8c2436"/>
      <path d="M14 0Q20 100 8 200M34 0Q40 100 28 200M54 0Q52 90 50 200M146 0Q140 100 152 200M126 0Q120 100 132 200M106 0Q110 90 112 200" stroke="#5f1626" stroke-width="7" fill="none"/><path d="M0 0H160V14Q140 32 120 14Q100 32 80 14Q60 32 40 14Q20 32 0 14Z" fill="#b8384a"/><path d="M0 14Q20 32 40 14Q60 32 80 14Q100 32 120 14Q140 32 160 14" stroke="#f2b84b" stroke-width="3" fill="none"/>
      ${mask(80, 88, 1.75, '#f7ecd8', SMILE)}
      <path d="M52 92q-4 8 2 12M108 92q4 8-2 12" stroke="#e8a0a0" stroke-width="5" stroke-linecap="round" fill="none"/>
      <path d="M66 200L72 164Q62 156 64 142L72 146L76 132Q82 126 84 134V144L92 138Q100 138 96 148Q94 160 90 166L96 200Z" fill="#d9a57c"/><path d="M84 144V152M76 146V154" stroke="#a9704f" stroke-width="2.4" stroke-linecap="round"/><path d="M62 200L66 180H94L98 200Z" fill="#fff"/>` },

    p60: { alt: '亮着灯笼的小摊挂着一排排面具，中间有一格空着', art: `
      <rect width="160" height="200" fill="#4a2a4f"/><path d="M12 44H148V176H12Z" fill="#c98a4f"/><path d="M12 88H148M12 132H148M57 44V176M103 44V176" stroke="#8a5530" stroke-width="4"/>
      <path d="M58 90H102V131H58Z" fill="#6e4026"/><path d="M80 92v8" stroke="#ffd98a" stroke-width="3"/><circle cx="80" cy="101" r="2.6" fill="#ffd98a"/>
      ${mask(34, 68, .68, '#e8543f', SMILE)}${mask(80, 68, .68, '#fff6e0', SMILE)}${mask(126, 68, .68, '#7fd0c8', FROWN)}${mask(34, 112, .68, '#ffd154', SMILE)}${mask(126, 112, .68, '#fff6e0', SMILE)}${mask(34, 156, .68, '#8fc27a', FROWN)}${mask(80, 156, .68, '#f0a0b0', SMILE)}${mask(126, 156, .68, '#e8543f', SMILE)}
      <path d="M22 48l4 8M46 48l-4 8" stroke="#e8543f" stroke-width="6" stroke-linecap="round"/><path d="M68 142l4-7l4 7M84 142l4-7l4 7" fill="#f0a0b0" stroke="#f0a0b0" stroke-width="3"/>
      <path d="M4 44L16 14H144L156 44Z" fill="#fff0d0"/><path d="M16 14H40L32 44H4ZM64 14H88V44H60ZM112 14H136L144 44H116Z" fill="#d8483c"/><path d="M4 44H156V50H4Z" fill="#7a2f2a"/>
      ${lantern(10, 72, .55, '#ff9a3c')}${lantern(150, 72, .55, '#ff9a3c')}
      <path d="M4 176H156V200H4Z" fill="#7a2f2a"/><path d="M4 176H156V182H4Z" fill="#b8503c"/>` },

    p61: { alt: '月光下站着一只羊，身后的影子却是一头狼', art: `
      <rect width="160" height="200" fill="#3f5a6b"/><circle cx="34" cy="36" r="19" fill="#f4f3d8"/><path d="M0 76Q80 58 160 78V200H0Z" fill="#8fa889"/><path d="M0 76Q80 58 160 78V92Q80 72 0 92Z" fill="#6f8c76"/>
      <path d="M52 150L78 142L98 116Q92 104 104 96L106 74L116 86L128 76L130 94L154 108L150 118L130 120Q134 146 116 160L122 190H112L104 168L78 172L76 192H66L64 170Q48 178 34 196Q30 176 52 150Z" fill="#1c2b34"/><path d="M118 98l8 2" stroke="#ffd154" stroke-width="4" stroke-linecap="round"/><path d="M133 111h16m-13 0l2 4l2-4m3 0l2 4l2-4" stroke="#f4f3d8" stroke-width="2" fill="none"/>
      <path d="M30 144V166M42 146V168M62 146V168M72 142V164" stroke="#33283a" stroke-width="5.6" stroke-linecap="round"/>
      <g fill="#fffaf0"><circle cx="34" cy="122" r="13"/><circle cx="48" cy="114" r="15"/><circle cx="64" cy="118" r="14"/><circle cx="70" cy="132" r="12"/><circle cx="54" cy="136" r="15"/><circle cx="36" cy="136" r="13"/></g>
      <path d="M16 116Q18 102 30 104Q40 108 36 122Q32 136 24 136Q14 134 16 116Z" fill="#4a3d4c"/><path d="M34 108q10-4 12 4q-6 4-12 0z" fill="#4a3d4c"/><circle cx="22" cy="116" r="2.2" fill="#fff"/><path d="M20 128q4 3 7 0" stroke="#fff" stroke-width="1.8" fill="none"/><circle cx="30" cy="102" r="7" fill="#fffaf0"/>
      <path d="M10 190l4-11l4 11M138 184l4-11l4 11" stroke="#5f7d66" stroke-width="3" fill="none"/>` },

    p62: { alt: '一枚大蛋裂开，里面长出一棵小树，枝上停着小鸟', art: `
      <rect width="160" height="200" fill="#fbd9a0"/><circle cx="80" cy="72" r="62" fill="#ffeec4"/><path d="M0 164Q80 146 160 164V200H0Z" fill="#a8b86a"/>
      <path d="M80 130V62M80 96L56 74M80 88L106 66M80 74L70 50" stroke="#7a4f34" stroke-width="6" stroke-linecap="round" fill="none"/>
      <g fill="#4f9f62"><path d="M80 62Q62 40 78 18Q96 40 80 62Z"/><path d="M56 74Q32 74 26 52Q52 50 56 74Z"/><path d="M106 66Q108 42 132 38Q134 64 106 66Z"/><path d="M70 50Q50 46 48 28Q70 28 70 50Z"/></g><path d="M80 96Q100 104 114 92Q98 80 80 96Z" fill="#7cc07a"/>
      <path d="M34 124L48 114L60 128L74 112L88 128L102 112L114 126L126 116Q134 178 80 182Q26 178 34 124Z" fill="#fffaf0"/><path d="M114 126L126 116Q134 178 80 182Q112 170 114 126Z" fill="#e9d6b8"/><g fill="#d9a57c"><circle cx="56" cy="146" r="3.4"/><circle cx="74" cy="158" r="4"/><circle cx="96" cy="146" r="3"/><circle cx="62" cy="166" r="2.6"/></g>
      <path d="M128 168Q130 150 144 154L156 172L142 184ZM8 176L18 160L30 168L26 184Z" fill="#fffaf0"/>
      <path d="M96 70Q92 56 106 54Q114 56 114 66L124 72Q112 80 102 78Z" fill="#e8543f"/><circle cx="104" cy="61" r="1.8" fill="#fff"/><path d="M97 61l-8 3l8 3z" fill="#f2a02c"/>` },

    p63: { alt: '两只手从左右伸来，中间牵着一根打了结的红绳', art: `
      <rect width="160" height="200" fill="#f0d3b8"/><circle cx="80" cy="96" r="56" fill="#f8e7d0"/>
      <path d="M0 74L30 76Q46 74 56 82L68 90Q70 98 60 98L46 94L60 106Q62 114 52 114L38 106L48 118Q48 126 40 124L26 116L30 128Q26 134 18 128L0 118Z" fill="#c98763"/><path d="M0 66H14V126H0Z" fill="#2f5f73"/>
      <path d="M160 74L130 76Q114 74 104 82L92 90Q90 98 100 98L114 94L100 106Q98 114 108 114L122 106L112 118Q112 126 120 124L134 116L130 128Q134 134 142 128L160 118Z" fill="#f3bf9a"/><path d="M160 66H146V126H160Z" fill="#8e3a52"/>
      <path d="M46 94L34 90M38 106L28 102M114 94L126 90M122 106L132 102" stroke="#9c5f42" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M22 122Q20 134 27 134Q32 130 28 120M138 122Q140 134 133 134Q128 130 132 120" stroke="#d8293a" stroke-width="4.4" fill="none"/>
      <path d="M26 134Q42 174 76 156M134 134Q118 174 84 156" stroke="#d8293a" stroke-width="4" fill="none"/>
      <path d="M80 156Q58 136 60 152Q62 166 80 156Q98 136 100 152Q98 166 80 156ZM78 158L66 182M82 158L96 184" stroke="#d8293a" stroke-width="4.4" fill="none" stroke-linecap="round"/><circle cx="80" cy="156" r="5" fill="#d8293a"/>
      <path d="M52 34q8-8 16 0t16 0t16 0t12-2" stroke="#e3b492" stroke-width="3" fill="none" stroke-linecap="round"/>` },

    p64: { alt: '云上架起一把长梯子，搭在弯弯的月亮上，有人爬到一半', art: `
      <rect width="160" height="200" fill="#4a6fb5"/><path d="M0 0H160V70Q80 100 0 60Z" fill="#35559a"/>${stars('#fff3c0', [22, 30, 2.4], [54, 14], [148, 88, 2], [26, 88, 1.8], [78, 34, 1.6])}
      <path d="M112 14A42 42 0 1 0 150 82A36 36 0 1 1 112 14Z" fill="#ffe08a"/>
      <path d="M46 170L92 70M62 176L106 76M52 158l15 6M59 142l15 6M66 126l15 6M74 110l14 6M81 94l14 6M88 80l13 6" stroke="#fff3da" stroke-width="4" stroke-linecap="round"/>
      <path d="M66 128L74 108Q84 104 88 114L82 134Z" fill="#e8543f"/><circle cx="85" cy="101" r="7.4" fill="#f6d5b4"/><path d="M78 98q6-10 15 0z" fill="#43241c"/><path d="M84 112L94 102M68 128L62 140M80 134L76 148" stroke="#e8543f" stroke-width="5" stroke-linecap="round"/><path d="M62 140l3 4M76 148l4 3" stroke="#43241c" stroke-width="5" stroke-linecap="round"/>
      <g fill="#fff"><circle cx="24" cy="172" r="20"/><circle cx="56" cy="178" r="22"/><circle cx="98" cy="184" r="20"/><circle cx="134" cy="172" r="22"/><rect y="178" width="160" height="22"/></g><g fill="#d3e0f4"><circle cx="38" cy="194" r="15"/><circle cx="114" cy="196" r="16"/></g><g fill="#fff"><circle cx="26" cy="124" r="8"/><circle cx="38" cy="126" r="9"/><rect x="16" y="126" width="34" height="9" rx="4.5"/></g>` },

    p65: { alt: '从深井底往上看，井口是一小块天，有只鸟飞过，梯子断在半空', art: `
      <rect width="160" height="200" fill="#15191f"/><circle cx="84" cy="66" r="98" fill="#252c35"/><circle cx="84" cy="66" r="74" fill="#333d48"/><circle cx="84" cy="66" r="54" fill="#475461"/><circle cx="84" cy="66" r="38" fill="#a9d4e6"/>
      <path d="M62 78q10-10 20 0t24-4q8 12-22 14t-22-10z" fill="#fff" opacity=".8"/>
      <g stroke="#15191f" stroke-width="2.6" opacity=".8"><path d="M84 12V-8M122 28L140 10M138 66H182M122 104L156 138M84 120V166M46 104L12 138M30 66H-14M46 28L28 10M104 16L112-8M134 46L158 34M134 86L170 104M64 16L56-8M34 46L10 34M34 86L-4 104"/></g>
      <path d="M68 58Q74 48 84 58Q94 48 104 54Q94 56 88 64L84 70L80 64Q76 58 68 58Z" fill="#1d2530"/>
      <path d="M66 98L58 138M94 102L96 134M64 108L94 110M61 124L95 126" stroke="#a5744a" stroke-width="5" stroke-linecap="round"/><path d="M58 138l-3 5M96 134l4 6M60 136l4 6" stroke="#d9aa77" stroke-width="3"/>
      <path d="M34 200L46 176M98 200L102 172M42 186L100 184" stroke="#6b4a34" stroke-width="7" stroke-linecap="round"/><path d="M46 176l-4-6M46 176l5-5M102 172l-4-6M102 172l5-4" stroke="#a5744a" stroke-width="3"/>
      <path d="M124 200q-2-16 8-22q3 13-8 22zM10 172q10-8 20 0q-10 8-20 0z" fill="#3f6b52"/>` },

    p66: { alt: '窗边的玻璃瓶打开了盖，一群蝴蝶从瓶里飞出去', art: `
      <rect width="160" height="200" fill="#f7d9c4"/><rect x="66" y="8" width="104" height="112" fill="#fff"/><rect x="74" y="16" width="90" height="96" fill="#8fd3e8"/><path d="M74 88Q110 70 164 86V112H74Z" fill="#8cc27a"/><path d="M118 16V112" stroke="#fff" stroke-width="5"/>
      <path d="M0 158H160V200H0Z" fill="#b8704f"/><path d="M0 158H160V166H0Z" fill="#d9946c"/>
      <path d="M32 92H82V102Q94 108 94 120V170Q94 180 84 180H30Q20 180 20 170V120Q20 108 32 102Z" fill="#dff3ee" opacity=".85"/><path d="M32 92H82V102Q94 108 94 120V170Q94 180 84 180H30Q20 180 20 170V120Q20 108 32 102Z" fill="none" stroke="#6fb0a8" stroke-width="3.4"/><path d="M28 88H86V96H28Z" fill="#6fb0a8"/><path d="M30 122V160" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
      <path d="M58 176V140M58 160Q44 156 44 144Q58 146 58 160M58 152Q72 148 72 136Q58 138 58 152" stroke="#4f9f62" stroke-width="3" fill="#4f9f62"/>
      ${butterfly(76, 150, .6, '#f0803a', '#fff', 14)}${butterfly(54, 112, .75, '#d2418a', '#ffd9ec', -12)}${butterfly(66, 66, 1, '#f5b63c', '#e8543f', 16)}${butterfly(36, 38, .85, '#5a7fd0', '#fff', -20)}${butterfly(112, 48, 1.05, '#e8543f', '#ffe08a', 24)}${butterfly(144, 24, .7, '#8e5aa0', '#fff', 30)}
      <ellipse cx="122" cy="176" rx="26" ry="8" fill="#6fb0a8"/><ellipse cx="122" cy="173" rx="26" ry="8" fill="#a5d6cd"/>` },

    p67: { alt: '旧照片里的三个人有一个被剪掉了，一只灰蝴蝶停在相框上', art: `
      <g transform="matrix(-1 0 0 1 160 0)">
      <rect width="160" height="200" fill="#6b6472"/><path d="M0 0V200M40 0V200M80 0V200M120 0V200M160 0V200" stroke="#5f5866" stroke-width="10"/>
      <path d="M80 6L40 30M80 6L120 30" stroke="#3b3542" stroke-width="2.6"/><circle cx="80" cy="7" r="4" fill="#c9b890"/>
      <rect x="16" y="28" width="128" height="144" fill="#4b3a32"/><rect x="22" y="34" width="116" height="132" fill="#8d7358"/><rect x="30" y="42" width="100" height="116" fill="#e3d3b4"/>
      <path d="M30 42H130V120Q80 104 30 120Z" fill="#cbb793"/><path d="M96 78L112 56L128 78V112H98Z" fill="#b39d7a"/><path d="M30 120Q80 104 130 120V158H30Z" fill="#a9946f"/>
      <path d="M36 158V118Q36 102 48 102T62 118V158Z" fill="#5f4d3e"/><circle cx="49" cy="91" r="10" fill="#f1e4c8"/><path d="M38 90q2-13 12-12t9 12q-9-7-21 0z" fill="#5f4d3e"/>
      <path d="M100 158V124Q100 110 111 110T124 124V158Z" fill="#7a6650"/><circle cx="112" cy="100" r="9.4" fill="#f1e4c8"/><path d="M102 98q2-12 11-11t8 12q-8-7-19-1z" fill="#7a6650"/>
      <path d="M66 158V112L70 98L66 86L74 74L86 72L94 82L92 98L96 112V158Z" fill="#6b6472"/><path d="M66 158V112L70 98L66 86L74 74L86 72L94 82L92 98L96 112V158" stroke="#fff8e8" stroke-width="2.6" fill="none"/>
      ${butterfly(128, 36, 1.15, '#b9b4c4', '#6b6472', 18)}
      <path d="M28 184h26M100 186h34" stroke="#575060" stroke-width="5" stroke-linecap="round"/></g>` },

    p68: { alt: '一架天平，一头放着小房子，一头放着小帆船，两边一样高', art: `
      <rect width="160" height="200" fill="#3d6a72"/><path d="M80 0H160V166H80Z" fill="#e0a45c"/><path d="M0 166H160V200H0Z" fill="#4b2f33"/>
      <path d="M50 182Q56 164 80 164T110 182ZM42 182H118V192H42Z" fill="#c9923e"/><path d="M75 34H85V168H75Z" fill="#f2cf74"/><circle cx="80" cy="30" r="8" fill="#f2cf74"/>
      <path d="M20 48Q50 40 80 48T140 48" stroke="#f2cf74" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="80" cy="47" r="7" fill="#8a4b2a"/>
      <path d="M22 48L4 118M22 48L62 118M138 48L98 118M138 48L156 118" stroke="#fff3da" stroke-width="2"/>
      <path d="M2 118H66Q60 136 34 136T2 118ZM94 118H158Q152 136 126 136T94 118Z" fill="#f2cf74"/>
      <path d="M18 94H50V118H18Z" fill="#fff3da"/><path d="M12 96L34 74L56 96Z" fill="#d8483c"/><path d="M29 104h10v14H29z" fill="#6b3a2c"/><path d="M42 76h6v12h-6z" fill="#8a3a30"/>
      <path d="M104 104H150Q146 118 138 118H114Q106 116 104 104Z" fill="#7c2f35"/><path d="M126 104V66" stroke="#4b2a24" stroke-width="3"/><path d="M129 68Q148 82 146 100H129ZM123 74V100H106Q110 84 123 74Z" fill="#fff"/>
      <path d="M80 60v20" stroke="#8a4b2a" stroke-width="3"/>` },

    p69: { alt: '树林前路分成两条，左边一扇亮着的门，右边一扇黑洞洞的门', art: `
      <rect width="160" height="200" fill="#5a6f8c"/><g fill="#3d5470"><path d="M-8 110L14 34L36 110ZM30 110L52 20L74 110ZM62 110L82 38L102 110ZM88 110L110 18L132 110ZM124 110L146 36L168 110Z"/></g>
      <path d="M0 106Q80 92 160 106V200H0Z" fill="#6f8a5c"/>
      <path d="M58 200Q76 172 70 156Q58 136 26 128H52Q74 134 82 148Q92 134 110 128H136Q104 136 94 156Q92 176 106 200Z" fill="#e3d3a4"/>
      <path d="M16 62H60V130H16Z" fill="#fff3da"/><path d="M22 68H54V130H22Z" fill="#ffd154"/><path d="M22 68L10 62V136L22 130Z" fill="#b8503c"/><path d="M22 130H54L62 142H18Z" fill="#ffe894" opacity=".7"/><circle cx="14" cy="100" r="2.4" fill="#ffd154"/>
      <path d="M100 62H144V130H100Z" fill="#2b3444"/><path d="M106 68H138V130H106Z" fill="#0c1018"/><path d="M138 68L150 62V136L138 130Z" fill="#43566e"/><circle cx="146" cy="100" r="2.4" fill="#cfd8dc"/>
      <path d="M82 172q7 0 8 9l3 15H71l3-15q1-9 8-9z" fill="#d8483c"/><circle cx="82" cy="166" r="7" fill="#43241c"/>
      <path d="M12 184l4-12l4 12M140 182l4-12l4 12M126 158l3-9l3 9" stroke="#4d6a40" stroke-width="3" fill="none"/>` },

    p70: { alt: '大树根上有一扇亮灯的小门，门边挂着钥匙，门前摆着小鞋', art: `
      <rect width="160" height="200" fill="#274a3d"/><path d="M0 170Q80 152 160 170V200H0Z" fill="#4f7a45"/><g fill="#366650"><circle cx="16" cy="36" r="34"/><circle cx="64" cy="18" r="36"/><circle cx="116" cy="20" r="36"/><circle cx="152" cy="44" r="30"/></g>
      <path d="M44 0H116Q110 80 126 130Q138 160 158 178Q130 176 112 184H48Q28 176 2 180Q26 158 36 128Q50 80 44 0Z" fill="#7a4f34"/><path d="M58 0Q64 50 52 110M100 0Q96 50 110 112M80 0V60" stroke="#5f3a26" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="80" cy="142" r="42" fill="#ffc95c" opacity=".3"/>
      <path d="M56 182V130Q56 104 80 104T104 130V182Z" fill="#4b2a1c"/><path d="M62 182V132Q62 111 80 111T98 132V182Z" fill="#d8543f"/><path d="M80 111V182" stroke="#a83c2b" stroke-width="2.4"/><circle cx="91" cy="152" r="2.8" fill="#ffd154"/><circle cx="80" cy="132" r="9.4" fill="#ffe894"/><path d="M80 122v20M70 132h20" stroke="#a83c2b" stroke-width="2.4"/>
      <path d="M44 104V112" stroke="#2b1a12" stroke-width="3"/><path d="M38 112H50V126H38Z" fill="#ffe894" stroke="#2b1a12" stroke-width="2.4"/>
      <g fill="none" stroke="#ffc940" stroke-width="3.8"><circle cx="118" cy="124" r="6"/><path d="M118 130V150M118 148h7M118 141h6"/></g>
      <path d="M46 184H114V192H46Z" fill="#a9824a"/><path d="M54 188q0-9 9-9q3 5 12 5v4zM78 188q0-9 9-9q3 5 12 5v4z" fill="#7fd0c8"/>
      <path d="M14 194V180" stroke="#fff3da" stroke-width="5"/><path d="M4 182Q6 170 14 170T24 182Z" fill="#e8543f"/><circle cx="11" cy="177" r="1.8" fill="#fff"/><circle cx="18" cy="178" r="1.6" fill="#fff"/>` },

    p71: { alt: '老唱机转着唱片，大喇叭里开出花来，一只小鸟站在喇叭口', art: `
      <g transform="matrix(-1 0 0 1 160 0)">
      <rect width="160" height="200" fill="#e3b05c"/><path d="M0 0H160V60Q80 90 0 70Z" fill="#edc277"/><path d="M0 168H160V200H0Z" fill="#8a4b34"/>
      <path d="M96 128Q124 122 116 96L104 84Q110 110 92 118Z" fill="#a85a2c"/><path d="M118 100Q104 92 92 68L38 58Q20 40 40 16Q74 4 100 34L112 80Z" fill="#c9702f"/><ellipse cx="50" cy="42" rx="20" ry="36" transform="rotate(38 50 42)" fill="#7a3a22"/>
      <g fill="#e8543f"><circle cx="38" cy="38" r="8"/><circle cx="52" cy="30" r="8"/><circle cx="56" cy="46" r="8"/><circle cx="42" cy="52" r="8"/></g><circle cx="47" cy="41" r="6.4" fill="#ffd98a"/><g fill="#fff3da"><circle cx="20" cy="60" r="6"/><circle cx="30" cy="66" r="6"/><circle cx="19" cy="71" r="6"/></g><circle cx="23" cy="66" r="4" fill="#e8543f"/><g fill="#f0a0b0"><circle cx="70" cy="60" r="5"/><circle cx="78" cy="66" r="5"/><circle cx="68" cy="70" r="5"/></g><circle cx="72" cy="65" r="3" fill="#fff3da"/><path d="M26 74Q22 88 30 98M34 60Q30 70 40 76" stroke="#4f8a4a" stroke-width="3.4" fill="none"/><path d="M30 98q-12-2-12-10q10 0 12 10z" fill="#4f8a4a"/>
      <path d="M14 140H136L144 180H6Z" fill="#6b2f28"/><path d="M14 140H136L138 150H12Z" fill="#8e4236"/><ellipse cx="68" cy="136" rx="54" ry="14" fill="#1f1a22"/><ellipse cx="68" cy="136" rx="38" ry="9.6" fill="none" stroke="#4a4250" stroke-width="2"/><ellipse cx="68" cy="136" rx="17" ry="4.8" fill="#e8543f"/><circle cx="68" cy="136" r="1.8" fill="#fff"/>
      <path d="M116 124L92 136" stroke="#f2cf74" stroke-width="4.4" stroke-linecap="round"/><path d="M140 162H152V174" stroke="#f2cf74" stroke-width="4" fill="none"/>
      <path d="M92 30Q88 14 102 10Q112 12 112 22L126 28Q116 40 102 38Z" fill="#2f7f8c"/><circle cx="101" cy="18" r="1.8" fill="#fff"/><path d="M93 18l-9 2l9 4z" fill="#f2f2e0"/>
      <path d="M132 58v18m0-18l12-3v17" stroke="#7a3a22" stroke-width="3" fill="none"/><ellipse cx="128.5" cy="77" rx="5" ry="3.8" fill="#7a3a22"/><ellipse cx="140.5" cy="73" rx="5" ry="3.8" fill="#7a3a22"/></g>` },

    p72: { alt: '灯下的一根细绳上夹着几张照片，有一个夹子是空的', art: `
      <rect width="160" height="200" fill="#8e4f3c"/><circle cx="80" cy="60" r="92" fill="#a8654a"/><path d="M80 0V12" stroke="#3b1f1a" stroke-width="3"/><path d="M62 28Q64 12 80 12T98 28Z" fill="#3b1f1a"/><circle cx="80" cy="30" r="8" fill="#fff0b0"/>
      <path d="M0 52Q80 78 160 48M0 128Q80 152 160 124" stroke="#fff3da" stroke-width="2.4" fill="none"/>
      <g transform="rotate(-5 34 84)"><rect x="12" y="58" width="44" height="52" fill="#fffaf0"/><rect x="16" y="62" width="36" height="36" fill="#7fc6dd"/><path d="M16 86L30 70L42 86L52 78V98H16Z" fill="#4f8a63"/><circle cx="44" cy="70" r="4" fill="#fff0b0"/></g>
      <g transform="rotate(6 124 82)"><rect x="102" y="58" width="44" height="52" fill="#fffaf0"/><rect x="106" y="62" width="36" height="36" fill="#f5b63c"/><path d="M110 98V88Q110 82 116 82T122 88V98ZM126 98V90Q126 85 131 85T136 90V98Z" fill="#8e3a52"/><circle cx="116" cy="77" r="5" fill="#43241c"/><circle cx="131" cy="81" r="4.4" fill="#43241c"/></g>
      <g transform="rotate(4 40 160)"><rect x="18" y="136" width="44" height="50" fill="#fffaf0"/><rect x="22" y="140" width="36" height="34" fill="#f0a0a8"/><path d="M30 174Q28 158 36 156L36 147L41 151H45L50 147V158Q56 166 52 174Z" fill="#4a3a44"/></g>
      <g transform="rotate(-5 120 158)"><rect x="98" y="134" width="44" height="50" fill="#fffaf0"/><rect x="102" y="138" width="36" height="34" fill="#3a7396"/><path d="M106 160H134Q132 168 126 168H114Q108 168 106 160Z" fill="#fff3da"/><path d="M120 160V144L130 158H120" fill="#e8543f" stroke="#fff3da" stroke-width="2"/></g>
      <g fill="#ffd154"><rect x="30" y="52" width="7" height="15" rx="2"/><rect x="121" y="50" width="7" height="15" rx="2"/><rect x="36" y="130" width="7" height="15" rx="2"/><rect x="118" y="127" width="7" height="15" rx="2"/></g><rect x="76" y="60" width="8" height="18" rx="2" fill="#7fd0c8"/><path d="M80 78v6" stroke="#7fd0c8" stroke-width="2"/>` }
  });
})(globalThis);
