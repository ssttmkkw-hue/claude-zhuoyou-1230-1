/* 第三册的增页，p109–p120。画法与约束同 scenes.js：画布 160×200，不用 id，alt 只写看得见的东西。
   只有新开的局会用到（见 js/data.js 的 MORE），以前的种子不会遇到它们。 */
(function (root) {
  'use strict';
  const at = (x, y, s, turn, art) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">${art}</g>`;
  const star = (x, y, s, c = '#fff3c4') => at(x, y, s, 0, `<path d="M0-8L2-2L8 0L2 2L0 8L-2 2L-8 0L-2-2Z" fill="${c}"/>`);
  const flower = (x, y, r, c, d = '#ffd154') => `<g fill="${c}">${[0, 1, 2, 3, 4].map(i => `<circle cx="${(x + r * Math.sin(i * 1.2566)).toFixed(1)}" cy="${(y - r * Math.cos(i * 1.2566)).toFixed(1)}" r="${(r * .72).toFixed(1)}"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="${(r * .6).toFixed(1)}" fill="${d}"/>`;
  const leaf = (x, y, s, c, turn = 0) => at(x, y, s, turn, `<path d="M0 0Q-12-14 0-32Q12-14 0 0Z" fill="${c}"/><path d="M0 4V-24" stroke="#00000033" stroke-width="2"/>`);
  /* 坐着的猫，原点在脚下正中；没有眼睛就是背影 */
  const cat = (x, y, s, c, eyes = '') => at(x, y, s, 0, `<path d="M13-4Q32-2 29-20Q28-26 23-24" stroke="${c}" stroke-width="5.5" fill="none" stroke-linecap="round"/><path d="M-15 0Q-19-22-9-32Q-14-38-12-55L-4-49H6L14-55Q16-38 11-32Q20-22 16 0Z" fill="${c}"/>${eyes && `<g fill="${eyes}"><ellipse cx="-4.5" cy="-41" rx="2.2" ry="2.8"/><ellipse cx="6" cy="-41" rx="2.2" ry="2.8"/></g>`}`);
  /* 放大镜的框和柄，镜心在原点，半径 r */
  const lens = (x, y, r, turn) => at(x, y, 1, turn, `<path d="M${r + 3} 0H${r + 14}" stroke="#d9a441" stroke-width="8"/><path d="M${r + 14} 0H${r + 52}" stroke="#6b3a2a" stroke-width="13" stroke-linecap="round"/><circle r="${r}" fill="none" stroke="#d9a441" stroke-width="7"/><circle r="${r - 3.5}" fill="none" stroke="#8f6420" stroke-width="1.6"/><path d="M${-r * .72} ${-r * .2}A${r * .75} ${r * .75} 0 0 1 ${-r * .2} ${-r * .72}" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8" transform="rotate(${-turn})"/>`);
  const paw = (x, y, s, c, turn = 0) => at(x, y, s, turn, `<path d="M0-2Q9-2 9 6Q9 12 0 10Q-9 12-9 6Q-9-2 0-2Z" fill="${c}"/><g fill="${c}"><ellipse cx="-10" cy="-5" rx="3.2" ry="4.4" transform="rotate(-24 -10 -5)"/><ellipse cx="-3.6" cy="-10" rx="3.2" ry="4.6"/><ellipse cx="3.6" cy="-10" rx="3.2" ry="4.6"/><ellipse cx="10" cy="-5" rx="3.2" ry="4.4" transform="rotate(24 10 -5)"/></g>`);

  Object.assign(root.XZScenes, {
    p109: { alt: '猫趴在圆鱼缸后面，隔着水看一条红鱼，眼睛显得特别大', art: `
      <rect width="160" height="200" fill="#f2b866"/><path d="M0 0H160V26H0Z" fill="#e39a4a"/><path d="M20 26V150M60 26V150M100 26V150M140 26V150" stroke="#eaa857" stroke-width="6"/>
      <path d="M0 152H160V200H0Z" fill="#8e4a35"/><path d="M0 152H160V160H0Z" fill="#b2654a"/>
      <path d="M34 152Q24 92 40 68L36 22L62 44Q80 38 98 44L124 22L120 68Q136 92 126 152Z" fill="#4a3f5c"/><path d="M42 34L45 56L58 47ZM118 34L115 56L102 47Z" fill="#c9788a"/>
      <path d="M46 60h12M102 60h12M74 46v9M80 45v11M86 46v9" stroke="#322a42" stroke-width="3" stroke-linecap="round"/>
      <circle cx="80" cy="116" r="48" fill="#d9f1f2"/><path d="M35 100Q80 92 125 100A48 48 0 0 1 80 164A48 48 0 0 1 35 100Z" fill="#6cc0cc"/>
      <path d="M44 100Q80 92 116 100Q124 128 104 142Q80 154 56 142Q36 128 44 100Z" fill="#4a3f5c" opacity=".55"/>
      <circle cx="58" cy="112" r="15" fill="#ffe36b"/><circle cx="102" cy="112" r="15" fill="#ffe36b"/><ellipse cx="61" cy="113" rx="6.5" ry="11.5" fill="#20202c"/><ellipse cx="99" cy="113" rx="6.5" ry="11.5" fill="#20202c"/><circle cx="58" cy="107" r="3" fill="#fff"/><circle cx="96" cy="107" r="3" fill="#fff"/>
      <path d="M92 140Q80 126 66 138L56 130V150L66 143Q80 154 92 140Z" fill="#e8483a"/><circle cx="84" cy="138" r="2" fill="#fff"/><path d="M74 134q4 5 0 11" stroke="#a82c26" stroke-width="2" fill="none"/>
      <g fill="none" stroke="#fff" stroke-width="2"><circle cx="100" cy="136" r="2.6"/><circle cx="106" cy="128" r="1.8"/></g>
      <ellipse cx="80" cy="70" rx="30" ry="6" fill="#eefafa"/><ellipse cx="80" cy="70" rx="24" ry="3.6" fill="#4a3f5c"/><path d="M42 98A44 44 0 0 1 56 80" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <ellipse cx="30" cy="158" rx="15" ry="9" fill="#4a3f5c"/><ellipse cx="130" cy="158" rx="15" ry="9" fill="#4a3f5c"/><path d="M25 156v7M32 156v7M125 156v7M132 156v7" stroke="#322a42" stroke-width="2.4" stroke-linecap="round"/>` },

    p110: { alt: '阁楼地上的纸盒掀开一条缝，亮光和小星星从里面漏出来', art: `
      <rect width="160" height="200" fill="#251f45"/><path d="M0 0H160L118 40V146H42V40Z" fill="#30295a"/><path d="M0 0L42 40V146L0 168ZM160 0L118 40V146L160 168Z" fill="#2b2450"/><path d="M80 0V40M42 40H118" stroke="#1b1636" stroke-width="7"/>
      <path d="M0 168L42 146H118L160 168V200H0Z" fill="#4a3358"/><path d="M52 146L28 200M80 146V200M108 146L132 200" stroke="#38264a" stroke-width="3"/>
      <circle cx="80" cy="62" r="15" fill="#1b1636"/><circle cx="80" cy="62" r="11" fill="#6f78b8"/><path d="M80 50V74M68 62H92" stroke="#1b1636" stroke-width="3"/>
      <path d="M32 116L-6 60L36 24L80 108L112 6L160 30L134 104Z" fill="#ffe38a" opacity=".24"/><path d="M36 114L40 40L74 108L104 34L130 104Z" fill="#fff0b8" opacity=".42"/>
      <ellipse cx="82" cy="178" rx="66" ry="9" fill="#2c1c3a"/>
      <path d="M30 116H134V178H30Z" fill="#c47a42"/><path d="M30 116H134V126H30Z" fill="#8a4c2a"/><path d="M34 113L132 99L134 118H30Z" fill="#fff6cf"/>
      <path d="M72 126H92V178H72Z" fill="#e0a262"/><path d="M22 98L134 76L140 98L28 120Z" fill="#e09450"/><path d="M28 120L140 98L139 105L29 127Z" fill="#a35d31"/><path d="M70 89L90 85L96 107L76 111Z" fill="#f0bd7e"/>
      ${star(44, 74, 1.1)}${star(108, 52, 1.5)}${star(74, 30, .9)}${star(140, 66, .8)}${star(22, 46, .8)}${star(124, 26, .7)}<path d="M44 140h14M44 150h9" stroke="#8a4c2a" stroke-width="3.4" stroke-linecap="round"/>` },

    p111: { alt: '雪地上一串小脚印走进树林，放大镜下的那一枚特别大', art: `
      <rect width="160" height="200" fill="#8fa9c2"/><path d="M0 52Q80 38 160 54V200H0Z" fill="#edf3f7"/>
      <g fill="#35536b"><path d="M6 60L20 14L34 60ZM30 58L42 22L54 58ZM100 56L114 10L128 56ZM126 60L142 20L158 60Z"/></g><g fill="#274055"><path d="M52 56L64 24L76 56ZM84 56L94 28L104 56Z"/></g>
      <path d="M0 112Q60 92 160 116" stroke="#d3dfe8" stroke-width="5" fill="none"/>
      ${paw(80, 64, .32, '#6f8aa3', 6)}${paw(90, 72, .38, '#6f8aa3', -8)}${paw(84, 82, .46, '#6f8aa3', 10)}${paw(142, 186, .8, '#6f8aa3', -14)}${paw(116, 192, .74, '#6f8aa3', -6)}
      <circle cx="68" cy="124" r="42" fill="#fbfdff"/><circle cx="68" cy="124" r="42" fill="#bcd7e8" opacity=".35"/>
      ${paw(68, 128, 2.5, '#41607d', -4)}
      ${lens(68, 124, 44, 40)}<path d="M14 190l10-4M30 78l9-2M132 90l12 2" stroke="#c4d4e0" stroke-width="4" stroke-linecap="round"/>` },

    p112: { alt: '挂着链子的门开了一条缝，黑黑的缝里露出一只眼睛', art: `
      <rect width="160" height="200" fill="#6f7f6a"/><path d="M12 0V200M36 0V200M148 0V200" stroke="#63735f" stroke-width="7"/><path d="M0 176H160V200H0Z" fill="#3b3430"/>
      <path d="M40 14H140V178H40Z" fill="#d8cfae"/><path d="M50 24H130V178H50Z" fill="#12131c"/>
      <path d="M82 24H130V178H82Z" fill="#8c2f39"/><path d="M82 24L88 28V178H82Z" fill="#5c1d2a"/><path d="M98 38H122V88H98ZM98 104H122V160H98Z" fill="#a8434a"/><path d="M98 38H122V43H98ZM98 104H122V109H98Z" fill="#6d2430"/>
      <path d="M52 84Q66 68 81 82Q68 98 52 84Z" fill="#fdf7e4"/><circle cx="67" cy="83" r="7.4" fill="#4f9d86"/><circle cx="67" cy="83" r="3.6" fill="#12131c"/><circle cx="69.4" cy="80.4" r="1.7" fill="#fff"/><path d="M51 76Q66 60 82 74" stroke="#4a3b46" stroke-width="4.4" fill="none" stroke-linecap="round"/>
      <path d="M82 112h8v6h-8zM82 121h9v6h-9zM82 130h8v6h-8z" fill="#e3b899"/>
      <circle cx="93" cy="97" r="5.5" fill="#e8b84a"/><circle cx="93" cy="97" r="2.2" fill="#9a7020"/>
      <path d="M44 52H52" stroke="#c9ccd2" stroke-width="7"/><path d="M50 54Q70 70 92 54" stroke="#c9ccd2" stroke-width="4.6" fill="none" stroke-dasharray="6 3.4" stroke-linecap="round"/><path d="M90 48H104V58H90Z" fill="#c9ccd2"/>
      <path d="M34 178H146V188H34Z" fill="#a8764a"/><path d="M44 183h92" stroke="#7d5232" stroke-width="2.4" stroke-dasharray="5 4"/>` },

    p113: { alt: '空房间里只剩一个纸箱，箱口露出半张猫脸和一截尾巴', art: `
      <rect width="160" height="200" fill="#a9b7bd"/><path d="M0 0L30 18V130L0 160ZM160 0L130 18V130L160 160Z" fill="#96a6ad"/><path d="M0 160L30 130H130L160 160V200H0Z" fill="#7b7f86"/><path d="M48 130L22 200M80 130V200M112 130L138 200" stroke="#6c7078" stroke-width="2.6"/>
      <path d="M84 30H118V78H84Z" fill="#dfe7ea"/><path d="M88 34H114V74H88Z" fill="#c5d8e2"/><path d="M101 34V74M88 54H114" stroke="#dfe7ea" stroke-width="3"/><path d="M92 74L88 74L60 150H128Z" fill="#d4e0e6" opacity=".45"/>
      <path d="M40 40H68V74H40Z" fill="#b9c6cb"/><path d="M54 36v4" stroke="#6c7078" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="72" cy="184" rx="54" ry="8" fill="#5d626b"/>
      <path d="M102 132Q120 108 108 92Q100 84 96 92" stroke="#3a3540" stroke-width="7.5" fill="none" stroke-linecap="round"/>
      <path d="M50 134V108L62 118H78L90 108V134Z" fill="#3a3540"/><path d="M54 116L55 126L62 121ZM86 116L85 126L78 121Z" fill="#a5707c"/><ellipse cx="63" cy="129" rx="3.6" ry="4" fill="#ffe36b"/><ellipse cx="77" cy="129" rx="3.6" ry="4" fill="#ffe36b"/><path d="M63 126v6M77 126v6" stroke="#20202c" stroke-width="1.8"/>
      <path d="M28 134H116V184H28Z" fill="#c69a68"/><path d="M28 134L10 148L20 156L36 140ZM116 134L134 148L124 156L108 140Z" fill="#dcb584"/><path d="M28 134H116V140H28Z" fill="#8f6a42"/><path d="M66 140H78V184H66Z" fill="#dcc49a"/><path d="M90 168v-10m-4 4l4-5l4 5M102 168v-10m-4 4l4-5l4 5" stroke="#8f6a42" stroke-width="2.4" fill="none"/>` },

    p114: { alt: '很粗的树干上开着一扇小门，门里亮着灯，小路通到门口', art: `
      <rect width="160" height="200" fill="#1f3a4a"/><circle cx="20" cy="104" r="26" fill="#274a58"/><circle cx="146" cy="96" r="30" fill="#274a58"/><path d="M0 140Q80 122 160 142V200H0Z" fill="#35603f"/>
      <path d="M36 176Q52 132 42 84Q36 56 18 40L30 32Q50 46 58 30L70 34Q74 52 84 52Q98 48 100 26L114 28Q112 52 142 44L146 54Q118 68 116 96Q112 138 128 176Q80 188 36 176Z" fill="#7a4b34"/>
      <path d="M52 84Q62 118 52 164M104 78Q98 104 106 132" stroke="#5c3526" stroke-width="4" fill="none" stroke-linecap="round"/>
      <g fill="#3f7d4e"><circle cx="22" cy="26" r="27"/><circle cx="62" cy="12" r="27"/><circle cx="104" cy="10" r="27"/><circle cx="142" cy="28" r="26"/></g><g fill="#56985c"><circle cx="16" cy="16" r="15"/><circle cx="58" cy="2" r="16"/><circle cx="110" cy="0" r="16"/><circle cx="148" cy="18" r="13"/></g>
      <path d="M68 170Q60 186 30 200H124Q96 190 94 170Z" fill="#cda56b"/>
      <path d="M66 172V142Q66 124 81 124T96 142V172Z" fill="#4a2a20"/><path d="M69 172V143Q69 128 81 128T93 143V172Z" fill="#ffd774"/><path d="M80 128V139" stroke="#7a4b34" stroke-width="2"/><path d="M75 145L78 138H83L86 145Z" fill="#e8543f"/><circle cx="80.5" cy="147" r="2.6" fill="#fff8dc"/>
      <path d="M69 143Q69 131 74 129L57 136V178L69 172Z" fill="#c23f38"/><circle cx="60" cy="158" r="1.8" fill="#ffd774"/><path d="M69 172H93L104 184Q82 192 60 182Z" fill="#ffe7a8" opacity=".75"/>
      <circle cx="88" cy="98" r="8" fill="#4a2a20"/><circle cx="88" cy="98" r="5.4" fill="#ffd774"/><path d="M88 92V104M82 98H94" stroke="#4a2a20" stroke-width="1.8"/>
      ${flower(20, 182, 4, '#fff')}${flower(140, 176, 4, '#fff')}<g fill="#ffeaa0"><circle cx="18" cy="130" r="2"/><circle cx="140" cy="122" r="2.2"/><circle cx="126" cy="150" r="1.8"/><circle cx="34" cy="116" r="1.6"/></g>` },

    p115: { alt: '包着丝带的盒子一层层摞得很高，猫蹲在最上面', art: `
      <rect width="160" height="200" fill="#f7c9b2"/><circle cx="80" cy="70" r="62" fill="#fbe0c8"/><path d="M0 172H160V200H0Z" fill="#d9715a"/><ellipse cx="80" cy="184" rx="66" ry="8" fill="#b8523f"/>
      <path d="M26 142H134V184H26Z" fill="#2f7d86"/><path d="M22 134H138V148H22Z" fill="#3b98a2"/><path d="M70 134H90V184H70Z" fill="#ffd154"/>
      <path d="M40 104H116V136H40Z" fill="#e8b23a"/><path d="M36 97H120V109H36Z" fill="#ffc95a"/><path d="M54 97H64V136H54Z" fill="#c23f38"/><path d="M36 101H120V105H36Z" fill="#c23f38"/>
      <path d="M58 76H110V98H58Z" fill="#a8456a"/><path d="M55 71H113V81H55Z" fill="#c55c82"/><path d="M80 71H88V98H80Z" fill="#fff1d8"/>
      ${cat(82, 72, 1.02, '#3a3540', '#ffe36b')}<path d="M80 34l3 0l-1.5 2.4z" fill="#e89aa8"/>
      <path d="M80 134Q58 118 56 130Q58 140 80 136Q102 140 104 130Q102 118 80 134Z" fill="#ffe08a"/><circle cx="80" cy="134" r="4.6" fill="#e8a52e"/>
      <g fill="#e8543f"><circle cx="18" cy="40" r="3"/><circle cx="140" cy="60" r="3"/></g><g fill="#3b98a2"><circle cx="30" cy="70" r="2.6"/><circle cx="134" cy="26" r="2.8"/></g>${star(22, 102, .8, '#fff')}${star(142, 108, .9, '#fff')}${star(40, 24, .8, '#fff')}` },

    p116: { alt: '放大镜对着泥土里的小芽，镜片里看见叶子上有一座小房子', art: `
      <rect width="160" height="200" fill="#c9e2a6"/><circle cx="130" cy="28" r="17" fill="#fff6c4"/><path d="M0 82Q50 62 100 76T160 70V150H0Z" fill="#a5cc7c"/><path d="M0 150Q80 136 160 152V200H0Z" fill="#6b4231"/><path d="M0 150Q80 136 160 152V159Q80 143 0 157Z" fill="#54882f"/>
      <g fill="#8a5a42"><circle cx="24" cy="180" r="4"/><circle cx="122" cy="188" r="5"/><circle cx="96" cy="172" r="3"/><circle cx="50" cy="192" r="3"/></g>
      <path d="M72 152V132" stroke="#4d8a3a" stroke-width="4"/>
      <circle cx="72" cy="86" r="46" fill="#eef8dc"/><path d="M70 132Q72 112 74 98" stroke="#4d8a3a" stroke-width="8" fill="none" stroke-linecap="round"/>
      <path d="M74 100Q44 110 32 86Q58 70 74 100Z" fill="#5fae46"/><path d="M74 100Q86 72 114 84Q108 108 74 100Z" fill="#7cc458"/><path d="M74 100Q56 92 42 88M74 100Q92 92 104 89" stroke="#3f7a2f" stroke-width="2.2" fill="none"/>
      <path d="M46 62H70V84H46Z" fill="#fff6e2"/><path d="M41 64L58 47L75 64Z" fill="#e8543f"/><path d="M63 48V56L68 60V48Z" fill="#8e3a35"/><path d="M50 68H57V75H50Z" fill="#ffb93c"/><path d="M61 70H67V84H61Z" fill="#7a4b34"/><path d="M66 44q-5-5 0-9" stroke="#b9c9b0" stroke-width="3" fill="none" stroke-linecap="round"/>
      ${lens(72, 86, 46, 48)}` },

    p117: { alt: '木栅栏少了一块板，猫蹲在缺口前看隔壁的花园', art: `
      <rect width="160" height="200" fill="#8fd0e0"/><path d="M92 36L126 8L160 34V60H92Z" fill="#c8503c"/><path d="M100 36H156V70H100Z" fill="#fff1d8"/><path d="M118 42H138V60H118Z" fill="#5aa0b8"/><path d="M128 42V60" stroke="#fff1d8" stroke-width="2.4"/>
      <circle cx="30" cy="40" r="22" fill="#5da25a"/><circle cx="54" cy="50" r="16" fill="#74b768"/>
      <path d="M54 92Q80 76 112 90V166H54Z" fill="#7cc458"/><path d="M54 128Q80 116 112 126V166H54Z" fill="#5fa84a"/><path d="M68 150V112M82 156V100M96 150V116" stroke="#3f7a2f" stroke-width="3"/>${flower(68, 108, 7, '#e8483a')}${flower(82, 92, 8, '#ff8fb0')}${flower(96, 112, 7, '#fff')}<path d="M72 74l-6-5l1 9l-1 6zM72 74l6-5l-1 9l1 6z" fill="#7a5bb0"/>
      ${[-6, 16, 38, 104, 126, 148].map((x, i) => `<path d="M${x} 168V66L${x + 10} 54L${x + 20} 66V168Z" fill="${i % 2 ? '#a56a45' : '#b87a50'}"/><path d="M${x + 6} 84v16M${x + 13} 122v20" stroke="#8a5436" stroke-width="2.4" stroke-linecap="round"/>`).join('')}
      <path d="M0 78H60V88H0ZM104 78H160V88H104ZM0 142H60V152H0ZM104 142H160V152H104Z" fill="#7d4a30"/><path d="M54 78L66 80L60 88H54ZM110 142L98 146L104 152H110Z" fill="#7d4a30"/>
      <path d="M0 164H160V200H0Z" fill="#5c8f3f"/><path d="M12 176l3-8l3 8M136 184l3-9l3 9M30 192l3-7l3 7" stroke="#3f6e2a" stroke-width="2.8" fill="none"/>
      <path d="M112 186L140 176L146 184L118 195Z" fill="#a56a45"/>${cat(80, 190, 1.02, '#3a3540')}` },

    p118: { alt: '雪地上一个敞开的空盒子，丝带散在旁边，脚印越走越远', art: `
      <rect width="160" height="200" fill="#64748f"/><path d="M0 62L36 40L70 60L112 34L160 62V90H0Z" fill="#7b8ba5"/><path d="M0 78Q80 60 160 80V200H0Z" fill="#dce4ec"/><path d="M0 122Q90 98 160 128V200H0Z" fill="#eaf0f5"/>
      <g fill="#fff">${[[12, 20], [40, 12], [66, 30], [92, 14], [124, 22], [148, 12], [26, 50], [104, 52], [142, 50], [80, 48], [54, 66], [128, 72], [18, 92], [150, 100]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 2 : 2.8}"/>`).join('')}</g>
      <g fill="#93a5ba">${[[118, 158, 1], [132, 146, .92], [120, 132, .82], [130, 120, .72], [118, 110, .62], [124, 101, .52], [115, 94, .44], [118, 88, .36]].map(([x, y, s], i) => `<ellipse cx="${x}" cy="${y}" rx="${(4.6 * s).toFixed(1)}" ry="${(8 * s).toFixed(1)}" transform="rotate(${i % 2 ? 12 : -4} ${x} ${y})"/>`).join('')}</g>
      <ellipse cx="58" cy="178" rx="50" ry="7" fill="#c3d0dc"/>
      <path d="M18 130L34 116H98L84 130Z" fill="#4c1f2c"/><path d="M34 116H98V124L84 130H30Z" fill="#6b2c3a"/><path d="M18 130H84V178H18Z" fill="#b04a52"/><path d="M84 130L98 116V164L84 178Z" fill="#8a3540"/><path d="M44 130H58V178H44Z" fill="#e6d3b0"/>
      <path d="M96 176L142 168L150 184L104 194Z" fill="#c25c62"/><path d="M116 172.500L126 171L133 188L122 190Z" fill="#e6d3b0"/><path d="M104 194L150 184V189L105 199Z" fill="#8a3540"/>
      <path d="M58 142Q76 150 70 166Q62 182 82 186Q98 190 92 180Q84 172 72 186Q58 200 36 190Q20 184 8 192" stroke="#e6d3b0" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M22 130Q30 124 38 130ZM64 130Q72 125 80 130Z" fill="#fff"/>` },

    p119: { alt: '一扇旧木门爬满藤，把手只露出一点，门前积着落叶', art: `
      <rect width="160" height="200" fill="#77828a"/><path d="M0 24H28M0 60H24M0 98H26M0 136H24M132 40H160M136 78H160M134 116H160M136 150H160M14 24V60M10 98V136M148 40V78M146 116V150" stroke="#646f78" stroke-width="3"/><path d="M0 172H160V200H0Z" fill="#5b5a58"/>
      <path d="M26 176V74Q26 18 80 18T134 74V176Z" fill="#a8aca6"/><path d="M36 176V76Q36 28 80 28T124 76V176Z" fill="#4f6b74"/><path d="M80 28V176M58 34V176M102 34V176" stroke="#3b535c" stroke-width="3"/><path d="M36 74H70V82H36ZM36 138H70V146H36Z" fill="#2f3b42"/>
      <circle cx="110" cy="112" r="6" fill="#d9a441"/><circle cx="110" cy="112" r="2.8" fill="#8f6420"/><path d="M108 124h4l1.500 10h-7z" fill="#1d262b"/>
      <path d="M30 176Q46 140 34 108Q26 78 52 60Q74 44 60 20M128 176Q112 150 128 126Q140 100 112 86Q92 74 108 44Q114 30 100 14M52 60Q80 70 84 98Q88 130 70 150M112 86Q96 98 98 122" stroke="#33502f" stroke-width="5" fill="none" stroke-linecap="round"/>
      ${[[34, 158, -50], [44, 138, 50], [32, 118, -60], [38, 98, 60], [34, 80, -40], [52, 62, 40], [62, 48, -50], [66, 32, 50], [70, 70, 100], [84, 88, 40], [84, 110, -80], [86, 130, 70], [74, 148, -110], [126, 158, 50], [116, 142, -60], [130, 122, 60], [134, 104, 30], [118, 92, 100], [104, 82, -50], [102, 62, -60], [108, 46, 60], [110, 28, 40], [98, 104, 80], [98, 122, 140], [46, 82, 110], [122, 74, 60]].map(([x, y, t], i) => leaf(x, y, .62, ['#5b8c46', '#47743a', '#6fa052'][i % 3], t)).join('')}
      ${[[20, 188, 70], [44, 184, -60], [66, 192, 90], [88, 184, -80], [112, 190, 60], [138, 186, -70], [56, 180, 40], [122, 180, -30]].map(([x, y, t], i) => leaf(x, y, .62, ['#c8793a', '#a8562f', '#d9a24a'][i % 3], t)).join('')}` },

    p120: { alt: '月光下，猫团成一团，睡在打开的钢琴键上', art: `
      <rect width="160" height="200" fill="#34406e"/><path d="M88 10H146V84H88Z" fill="#56639a"/><path d="M94 16H140V78H94Z" fill="#1e2850"/><circle cx="116" cy="42" r="14" fill="#ffe9b0"/><circle cx="111" cy="38" r="2.6" fill="#ecd08a"/><circle cx="121" cy="47" r="3.200" fill="#ecd08a"/><path d="M117 16V78" stroke="#56639a" stroke-width="3" opacity=".9"/>${star(101, 66, .5)}${star(132, 24, .5)}
      <path d="M94 84H140L118 200H16Z" fill="#8f9fd8" opacity=".16"/>
      <path d="M8 88H152V134H8Z" fill="#6b3a2f"/><path d="M8 88H152V96H8Z" fill="#8a5040"/><path d="M50 100H88V126H50Z" fill="#fff6e2"/><path d="M55 108H83M55 114H83M55 120H76" stroke="#9a8f86" stroke-width="1.8"/><g fill="#43241c"><ellipse cx="62" cy="114" rx="2.6" ry="2"/><ellipse cx="74" cy="110" rx="2.6" ry="2"/></g>
      <path d="M4 134H156V164H4Z" fill="#fff8ea"/><path d="M20 134V164M36 134V164M52 134V164M68 134V164M84 134V164M100 134V164M116 134V164M132 134V164M148 134V164" stroke="#a59c92" stroke-width="2"/><g fill="#251d2c"><path d="M15 134h9v18h-9zM31 134h9v18h-9zM63 134h9v18h-9zM127 134h9v18h-9zM143 134h9v18h-9z"/></g>
      <path d="M0 164H160V178H0Z" fill="#8a5040"/><path d="M0 178H160V200H0Z" fill="#4a2620"/>
      <path d="M44 158Q40 126 78 122Q120 120 122 150Q122 160 112 161H54Q46 162 44 158Z" fill="#e8a05c"/><path d="M82 122q4 9 0 17M94 123q5 9 2 17M106 128q4 7 3 14" stroke="#b9703a" stroke-width="3.6" fill="none" stroke-linecap="round"/>
      <path d="M38 152Q34 134 50 132L48 120L60 129Q68 128 74 132L84 124L82 140Q84 160 60 161Q42 161 38 152Z" fill="#f0ae6a"/><path d="M50 145q4 4 8 0M66 146q4 4 8 0" stroke="#5a2f1e" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M60 151h4l-2 2.600z" fill="#c9605a"/>
      <path d="M120 150Q124 170 94 168Q76 166 70 160" stroke="#d98c48" stroke-width="8" fill="none" stroke-linecap="round"/>
      <g stroke="#cfd6f5" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M36 108h9l-9 10h9M22 78h13l-13 14h13"/></g>` }
  });
})(globalThis);
