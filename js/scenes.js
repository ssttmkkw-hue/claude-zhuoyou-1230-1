/* 原创插画，画布 160×200。同一张图会在页面里出现多次，所以不使用带 id 的渐变或裁剪。
   alt 只描述画面里看得见的东西，不写情绪，也不提示词。 */
(function (root) {
  'use strict';
  const rain = Array.from({ length: 26 }, (_, i) => {
    const x = (i * 47) % 170, y = (i * 31) % 120;
    return `M${x} ${y}l-4 13`;
  }).join('');
  const bird = (x, y, s, c) =>
    `<path transform="translate(${x} ${y}) scale(${s} ${Math.abs(s)})" d="M-16-7Q-6-9 0 0Q7-10 18-8Q8-3 3 5L10 8L0 7Q-7 0-16-7Z" fill="${c}"/>`;
  const steps = [[78, 150, 4.2], [91, 158, 4.8], [79, 169, 5.4], [95, 178, 6], [80, 191, 6.8]]
    .map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r * .62}" ry="${r}" fill="#7f9fb5"/>`).join('');

  const scenes = {
    p01: { alt: '雨里的站台，亮灯的列车，铁轨间开着花', art: `
      <rect width="160" height="200" fill="#3c5a70"/>
      <path d="M0 92L30 66L58 86L96 54L160 90V130H0Z" fill="#2c4659"/>
      <path d="M22 74H132Q152 76 160 96V140H22Z" fill="#c9503c"/><path d="M22 118H160V126H22Z" fill="#8f3329"/>
      <g fill="#ffd97a"><rect x="32" y="86" width="20" height="20" rx="2"/><rect x="59" y="86" width="20" height="20" rx="2"/><rect x="113" y="86" width="20" height="20" rx="2"/></g>
      <rect x="86" y="84" width="20" height="54" fill="#6f251e"/><rect x="90" y="89" width="12" height="18" fill="#ffd97a"/>
      <path d="M0 140H160V200H0Z" fill="#26343c"/>
      <path d="M0 152H160M0 176H160" stroke="#93a5ad" stroke-width="4"/>
      <path d="M12 146V184M40 146V184M68 146V184M96 146V184M124 146V184M152 146V184" stroke="#54453b" stroke-width="7" opacity=".75"/>
      <g stroke="#6fb07b" stroke-width="2.5"><path d="M54 190V160M82 194V166M110 188V158"/></g>
      <g fill="#ffe9ef"><circle cx="54" cy="158" r="7"/><circle cx="82" cy="164" r="8"/><circle cx="110" cy="156" r="7"/></g>
      <g fill="#f0a63c"><circle cx="54" cy="158" r="2.6"/><circle cx="82" cy="164" r="3"/><circle cx="110" cy="156" r="2.6"/></g>
      <path d="M0 0H12V140H0Z" fill="#1c2a33"/><path d="M0 34H74L64 46H0Z" fill="#1c2a33"/>
      <path d="${rain}" stroke="#b9d2df" stroke-width="1.6" opacity=".7"/>` },

    p02: { alt: '半开的门，门后是海，海水流到地板上', art: `
      <rect width="160" height="200" fill="#e2a08a"/>
      <path d="M0 152H160V200H0Z" fill="#8c4f45"/><path d="M0 146H160V153H0Z" fill="#f3c6b4"/>
      <rect x="46" y="28" width="76" height="126" fill="#f6ddcf"/>
      <rect x="53" y="35" width="62" height="119" fill="#bfe6ec"/>
      <circle cx="96" cy="62" r="9" fill="#fff6d8"/>
      <path d="M53 88H115V154H53Z" fill="#2b8c9e"/>
      <path d="M58 100h16M84 96h20M70 114h24M96 128h16M60 132h18" stroke="#a8e0e2" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M53 35L20 22V172L53 154Z" fill="#7c2f35"/>
      <path d="M46 44L28 38V88L46 90ZM46 102L28 104V154L46 146Z" fill="#96434a"/>
      <circle cx="26" cy="97" r="3.4" fill="#ffcf5c"/>
      <path d="M53 153H115Q124 166 146 172Q158 184 130 188Q100 184 84 194Q58 200 54 184Q34 178 53 153Z" fill="#2b8c9e"/>
      <path d="M66 164q12-5 24 0M82 178q14-5 28 0" stroke="#a8e0e2" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M118 180q8-8 17-1q-9 7-17 1l-6-5v9z" fill="#ffb43c"/>` },

    p03: { alt: '小船背着一座冒烟的房子，水下垂着树根', art: `
      <rect width="160" height="200" fill="#f7c873"/>
      <circle cx="122" cy="46" r="20" fill="#fff1c4"/>
      <path d="M0 96Q40 78 84 92T160 84V130H0Z" fill="#e79d5b"/>
      <path d="M0 122H160V200H0Z" fill="#2f7376"/>
      <path d="M94 44q-8-8 0-15t-2-16" stroke="#fff8e4" stroke-width="6" fill="none" stroke-linecap="round"/>
      <rect x="88" y="46" width="12" height="22" fill="#7d3b33"/>
      <rect x="48" y="74" width="62" height="40" fill="#fbf0dc"/>
      <path d="M40 77L79 45L118 77Z" fill="#b8442f"/>
      <rect x="57" y="84" width="16" height="14" fill="#f39c2d"/><path d="M65 84v14M57 91h16" stroke="#fbf0dc" stroke-width="2"/>
      <rect x="84" y="86" width="15" height="28" fill="#2f5d60"/>
      <path d="M22 112H138Q132 142 112 144H50Q28 142 22 112Z" fill="#6a3a2c"/><path d="M22 112H138L136 120H24Z" fill="#8f523b"/>
      <path d="M0 136q10-6 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0V152H0Z" fill="#2f7376"/>
      <path d="M0 136q10-6 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0" stroke="#a5d3c6" stroke-width="2.5" fill="none"/>
      <path d="M80 144V184M80 156L58 178M80 160L104 182M66 170L62 192M96 174L100 194" stroke="#c98f5f" stroke-width="3.5" fill="none" stroke-linecap="round"/>` },

    p04: { alt: '夜里一扇亮灯的窗，窗台停着纸飞机', art: `
      <rect width="160" height="200" fill="#1e2b4d"/>
      <path d="M0 24H160M0 60H160M0 96H160M0 132H160M0 168H160M30 0V24M110 0V24M10 24V60M146 24V60M24 60V96M140 60V96M12 96V132M148 96V132M26 168V200M90 168V200M136 168V200" stroke="#2b3b64" stroke-width="2.5"/>
      <rect x="32" y="30" width="96" height="112" fill="#0f1830"/>
      <rect x="39" y="37" width="82" height="98" fill="#ffd36b"/>
      <path d="M39 37H62Q58 88 39 112ZM121 37H98Q102 88 121 112Z" fill="#e8743b"/>
      <path d="M80 37V68" stroke="#7a4a22" stroke-width="2.5"/><path d="M64 84L72 66H88L96 84Z" fill="#a83c2b"/><circle cx="80" cy="87" r="5" fill="#fffbe6"/>
      <path d="M52 135V118H108V135Z" fill="#8a4b2a"/><path d="M84 118v-10h10v10z" fill="#fdf5dc"/><path d="M94 110q6 0 0 6" stroke="#fdf5dc" stroke-width="2" fill="none"/>
      <rect x="22" y="140" width="116" height="12" fill="#53659a"/>
      <path d="M30 140L82 116L58 144Z" fill="#fff"/><path d="M58 144L82 116L66 148Z" fill="#b9c6e4"/>
      <path d="M22 152H138L160 200H0Z" fill="#ffd36b" opacity=".13"/>` },

    p05: { alt: '打开的旅行箱，一条路从箱里通向远山', art: `
      <rect width="160" height="200" fill="#cfe3d0"/>
      <path d="M0 74L34 36L62 68L98 26L160 78V120H0Z" fill="#7fa99a"/><path d="M98 26L112 38L100 44L90 36Z" fill="#fff"/>
      <path d="M0 88Q80 64 160 90V200H0Z" fill="#5c8a54"/>
      <path d="M96 82Q128 92 92 104T84 142H122Q112 122 128 106T104 82Z" fill="#f4e2b0"/>
      <path d="M99 86q20 8 0 20t0 32" stroke="#c9a962" stroke-width="2.5" stroke-dasharray="6 6" fill="none"/>
      <path d="M26 140L38 118H140L148 140Z" fill="#51301f"/>
      <path d="M84 142Q86 128 86 118H124Q118 130 122 142Z" fill="#f4e2b0"/>
      <rect x="22" y="138" width="130" height="46" rx="5" fill="#bd5a33"/>
      <path d="M42 138V184M132 138V184" stroke="#7a341e" stroke-width="9"/>
      <rect x="74" y="146" width="26" height="8" rx="4" fill="#7a341e"/>
      <rect x="54" y="160" width="20" height="14" fill="#f2d15e" transform="rotate(-8 64 167)"/><circle cx="112" cy="168" r="8" fill="#3d7d8c"/>
      <path d="M22 142L6 98L20 92L40 138Z" fill="#8f4124"/>
      <g fill="#35603a"><path d="M20 90l10-26l10 26z"/><path d="M134 104l9-24l9 24z"/></g>` },

    p06: { alt: '一群鸟飞向右边，一只朝左，枝上有空巢', art: `
      <rect width="160" height="200" fill="#e9785a"/>
      <circle cx="58" cy="82" r="38" fill="#ffd08a"/>
      <path d="M0 150Q50 136 100 148T160 142V200H0Z" fill="#8e3a45"/>
      ${bird(40, 34, .8, '#4a1f33')}${bird(74, 24, .9, '#4a1f33')}${bird(108, 36, .8, '#4a1f33')}${bird(136, 22, .7, '#4a1f33')}${bird(92, 56, .85, '#4a1f33')}${bird(130, 62, .75, '#4a1f33')}
      ${bird(62, 88, -1.5, '#fff6e6')}
      <path d="M160 128Q110 136 74 158Q50 170 28 168M118 136Q112 118 122 104M92 148Q80 138 66 140" stroke="#33182a" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M92 134H142Q138 158 117 158Q96 158 92 134Z" fill="#7b4a2b"/>
      <ellipse cx="117" cy="134" rx="26" ry="6.5" fill="#3d2117"/>
      <path d="M92 138l50 8M96 148l40-12M100 153l34-3M90 132l-8-5M143 134l9-6" stroke="#c48b52" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M40 188q4-12 18-12q-4 13-18 12z" fill="#ffd08a"/>` },

    p07: { alt: '沙漠里搁着一条空船，船边长着仙人掌', art: `
      <rect width="160" height="200" fill="#a9c4c9"/>
      <circle cx="36" cy="38" r="14" fill="#f5f1df"/>
      <path d="M0 104Q48 76 96 100T160 90V200H0Z" fill="#cbb48a"/>
      <path d="M0 140Q60 112 160 138V200H0Z" fill="#b2966b"/>
      <path d="M76 40L84 128" stroke="#4b4038" stroke-width="5"/>
      <path d="M80 46L122 98L85 104Z" fill="#ded6c3"/><path d="M96 66l10 4l-8 8l12 6l-20 6z" fill="#a9c4c9"/>
      <path d="M20 118L142 134Q128 164 100 164L52 158Q28 148 20 118Z" fill="#5d6a6c"/><path d="M20 118L142 134L139 143L23 127Z" fill="#7f8e8f"/>
      <path d="M48 134l8 18M78 140l4 18M108 144l-2 16" stroke="#475254" stroke-width="3"/>
      <path d="M0 164Q50 142 100 160T160 154V200H0Z" fill="#98794f"/>
      <path d="M30 184V146M30 170H18V158M30 164H42V152" stroke="#3f6b52" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="30" cy="141" r="4.5" fill="#e0567a"/>
      <path d="M92 184q10-6 20 0M120 176q9-5 18 0" stroke="#7a5f3b" stroke-width="3" fill="none"/>` },

    p08: { alt: '挂满钥匙的树，树干上有锁孔，树下有秋千', art: `
      <rect width="160" height="200" fill="#f1e3b7"/>
      <path d="M0 164Q80 146 160 166V200H0Z" fill="#7d9a4a"/>
      <path d="M66 172Q74 130 66 88H98Q92 130 102 172Z" fill="#6b4630"/>
      <g fill="#2f6b52"><circle cx="44" cy="62" r="32"/><circle cx="84" cy="42" r="36"/><circle cx="122" cy="66" r="30"/><circle cx="84" cy="78" r="28"/></g>
      <g fill="none" stroke="#ffc940" stroke-width="3.6"><circle cx="36" cy="56" r="6"/><path d="M36 62v18m0-1h6m-6-6h5"/><circle cx="70" cy="34" r="6"/><path d="M70 40v18m0-1h6m-6-6h5"/><circle cx="106" cy="50" r="6"/><path d="M106 56v18m0-1h6m-6-6h5"/><circle cx="134" cy="70" r="6"/><path d="M134 76v18m0-1h6m-6-6h5"/></g>
      <circle cx="83" cy="128" r="7" fill="#1f130d"/><path d="M80 130L77 148H89L86 130Z" fill="#1f130d"/>
      <path d="M116 88V160M142 86V160" stroke="#54382a" stroke-width="2.5"/><rect x="110" y="158" width="38" height="6" rx="2" fill="#c9503c"/>
      <path d="M20 184l5-12l5 12M44 190l4-10l4 10" stroke="#4f6b2b" stroke-width="3" fill="none"/>` },

    p09: { alt: '雪地里的邮筒，一串脚印从筒下开始', art: `
      <rect width="160" height="200" fill="#8fb0c4"/>
      <path d="M0 96L28 60L50 90L78 50L110 92L134 66L160 94V130H0Z" fill="#6c8fa6"/>
      <path d="M0 118Q80 98 160 120V200H0Z" fill="#eef4f6"/>
      <path d="M0 160Q30 146 52 200H0Z" fill="#d7e4ea"/>
      <rect x="58" y="62" width="44" height="78" fill="#c43d32"/><path d="M58 64Q58 42 80 42Q102 42 102 64Z" fill="#d95446"/>
      <rect x="54" y="136" width="52" height="8" fill="#7f231d"/>
      <rect x="65" y="72" width="30" height="6" rx="3" fill="#3a0f0d"/><rect x="68" y="92" width="24" height="26" fill="#f6e9d2"/><path d="M72 99h16M72 105h16M72 111h10" stroke="#c43d32" stroke-width="2"/>
      <path d="M54 58Q56 34 80 34Q104 34 106 58Q94 50 80 54Q66 50 54 58Z" fill="#fff"/>
      ${steps}
      <g fill="#fff"><circle cx="20" cy="24" r="3"/><circle cx="44" cy="44" r="2.4"/><circle cx="122" cy="28" r="3"/><circle cx="146" cy="52" r="2.4"/><circle cx="26" cy="82" r="2.6"/><circle cx="128" cy="96" r="3"/><circle cx="98" cy="16" r="2.2"/></g>
      <path d="M124 170q-2-16 8-24q2 14-8 24zm0 0q8-10 18-10q-6 10-18 10z" fill="#3f8a57"/>` },

    p10: { alt: '夜里的空站台，长椅上放着红帽子，列车尾灯在远处', art: `
      <rect width="160" height="200" fill="#26304f"/>
      <path d="M0 78L40 60L76 74L120 54L160 76V110H0Z" fill="#1a2240"/>
      <path d="M88 84H106L160 200H34Z" fill="#3b4260"/>
      <path d="M92 84L62 200M102 84L142 200" stroke="#a7b3cf" stroke-width="3"/>
      <path d="M88 100h20M84 114h30M78 132h43M70 154h60M60 182h84" stroke="#6b5a55" stroke-width="5"/>
      <rect x="84" y="56" width="26" height="30" rx="4" fill="#121830"/><rect x="90" y="61" width="14" height="9" fill="#56648f"/>
      <circle cx="89" cy="79" r="3.6" fill="#ff5a4a"/><circle cx="105" cy="79" r="3.6" fill="#ff5a4a"/>
      <path d="M0 98L82 90L50 200H0Z" fill="#7b86a3"/><path d="M82 90L50 200H42L78 90Z" fill="#e6d28a"/>
      <path d="M22 20V104" stroke="#10162b" stroke-width="4"/><path d="M12 20H40L34 30H16Z" fill="#10162b"/>
      <path d="M6 128H50V136H6ZM6 142H50V150H6Z" fill="#4a3630"/><path d="M4 156H54V163H4Z" fill="#634940"/><path d="M10 163V180M47 163V180" stroke="#2c1f1b" stroke-width="4"/>
      <path d="M18 156q1-15 12-15t12 15z" fill="#e2453c"/><path d="M12 155h36v5H12z" fill="#b22f2a"/>` },

    p11: { alt: '一把倒放的伞接满雨水，里面游着两条鱼', art: `
      <rect width="160" height="200" fill="#6f9a96"/>
      <path d="M0 158Q80 144 160 158V200H0Z" fill="#456d6a"/>
      <path d="${rain}" transform="translate(-6 -14)" stroke="#d6ebe6" stroke-width="1.8" opacity=".75"/>
      <path d="M80 104V46Q80 34 90 34T100 46" stroke="#5a3422" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M14 92Q24 164 80 168Q136 164 146 92Z" fill="#e8a33a"/>
      <path d="M14 92Q24 164 80 168Q46 146 46 92ZM114 92Q114 146 80 168Q136 164 146 92Z" fill="#cf7f28"/>
      <ellipse cx="80" cy="93" rx="66" ry="15" fill="#2b7c98"/><ellipse cx="80" cy="92" rx="66" ry="14" fill="none" stroke="#ffd58a" stroke-width="3"/>
      <path d="M36 92q8-8 18-1l7-5v11l-7-4q-10 7-18-1z" fill="#ff6e52"/><path d="M124 94q-7-7-16-1l-6-4v10l6-4q9 6 16-1z" fill="#fff"/>
      <ellipse cx="80" cy="174" rx="34" ry="5" fill="#345654"/><path d="M80 168v8" stroke="#5a3422" stroke-width="5"/>` },

    p12: { alt: '木板钉住的窗，藤从缝里伸出来', art: `
      <rect width="160" height="200" fill="#8d8a86"/>
      <path d="M0 40H42M118 40H160M0 84H34M126 84H160M0 128H34M126 128H160M0 172H160M20 0V40M140 40V84M16 84V128M144 128V172M70 172V200" stroke="#75726e" stroke-width="3"/>
      <rect x="30" y="26" width="100" height="128" fill="#5e5b58"/><rect x="38" y="34" width="84" height="112" fill="#121416"/>
      <path d="M80 34V146M38 90H122" stroke="#3b3a3a" stroke-width="5"/>
      <path d="M22 46L136 34L138 54L24 66Z" fill="#a08766"/><path d="M24 80L138 92L136 112L22 100Z" fill="#8a7154"/><path d="M22 124L138 112L139 131L24 144Z" fill="#a08766"/>
      <g fill="#33302d"><circle cx="32" cy="56" r="2.4"/><circle cx="128" cy="44" r="2.4"/><circle cx="32" cy="90" r="2.4"/><circle cx="128" cy="102" r="2.4"/><circle cx="32" cy="134" r="2.4"/><circle cx="130" cy="122" r="2.4"/></g>
      <rect x="22" y="152" width="116" height="10" fill="#6b6864"/>
      <path d="M96 72Q110 78 104 96T116 128T104 166T112 194" stroke="#4d8a4a" stroke-width="4" fill="none" stroke-linecap="round"/>
      <g fill="#5fa65a"><path d="M106 84q14-10 20 0q-10 10-20 0z"/><path d="M110 116q-16-6-18 6q12 6 18-6z"/><path d="M112 146q16-8 20 4q-14 8-20-4z"/><path d="M106 172q-16-6-18 6q12 6 18-6z"/></g>` },

    p13: { alt: '鸟笼里关着一弯月亮，笼门开着', art: `
      <rect width="160" height="200" fill="#4a2f5e"/>
      <path d="M0 160H160V200H0Z" fill="#331f45"/><circle cx="80" cy="98" r="70" fill="#5f3f77"/>
      <path d="M80 0V24" stroke="#d9b36a" stroke-width="3"/><circle cx="80" cy="28" r="6" fill="none" stroke="#d9b36a" stroke-width="3"/>
      <path d="M92 70A34 34 0 1 0 104 122A28 28 0 1 1 92 70Z" fill="#fff0b0"/>
      <path d="M34 150V88Q34 36 80 36T126 88V150M34 90H126M50 150V60M66 150V40M80 150V36M94 150V40" stroke="#d9b36a" stroke-width="2.8" fill="none"/>
      <rect x="28" y="148" width="104" height="12" rx="4" fill="#b98a3e"/>
      <path d="M126 104L152 94V142L126 146ZM135 101V145M144 97V143" stroke="#d9b36a" stroke-width="2.8" fill="#4a2f5e"/>
      <path d="M50 178q10-8 22-2q-10 8-22 2z" fill="#e9e0f2"/>
      <g fill="#fff0b0"><circle cx="16" cy="30" r="1.8"/><circle cx="140" cy="24" r="2"/><circle cx="22" cy="118" r="1.6"/><circle cx="142" cy="66" r="1.6"/></g>` },

    p14: { alt: '楼梯伸进云里，尽头是一扇开着的门，台阶下放着鞋', art: `
      <rect width="160" height="200" fill="#8cc7e8"/>
      <g fill="#fff"><circle cx="22" cy="74" r="18"/><circle cx="46" cy="80" r="15"/><circle cx="140" cy="66" r="20"/><circle cx="118" cy="78" r="14"/><rect x="4" y="78" width="56" height="17" rx="8"/><rect x="104" y="76" width="56" height="17" rx="8"/></g>
      <path d="M70 82H98L128 200H24Z" fill="#e7795b"/>
      <path d="M68 90H100M63 103H104M58 118H107M52 135H111M45 154H116M36 176H122" stroke="#a74936" stroke-width="5"/>
      <rect x="62" y="22" width="44" height="64" fill="#fff"/><rect x="68" y="28" width="32" height="58" fill="#ffd84f"/>
      <path d="M68 28L50 20V92L68 86Z" fill="#2f5f8f"/><circle cx="54" cy="58" r="2.6" fill="#ffd84f"/>
      <g fill="#f3fafd"><circle cx="54" cy="96" r="10"/><circle cx="112" cy="96" r="11"/><circle cx="124" cy="100" r="8"/></g>
      <path d="M58 182q10-4 20 0l4 8H54z" fill="#5b3a7a"/><path d="M84 178q10-4 20 0l3 8H81z" fill="#5b3a7a"/>` },

    p15: { alt: '吊灯下的圆桌摆着热汤，近处的红凳空着', art: `
      <rect width="160" height="200" fill="#7a3b2e"/>
      <path d="M80 34L10 200H150Z" fill="#f3b557" opacity=".45"/>
      <path d="M80 0V24" stroke="#2b1511" stroke-width="3"/><path d="M52 46Q56 22 80 22T108 46Z" fill="#f6d36a"/><ellipse cx="80" cy="46" rx="28" ry="5" fill="#fff6cf"/>
      <path d="M14 78H40V146H14ZM120 78H146V146H120Z" fill="#4c2119"/><path d="M20 86H34V108H20ZM126 86H140V108H126Z" fill="#7a3b2e"/>
      <ellipse cx="80" cy="128" rx="60" ry="24" fill="#f7e6c8"/><path d="M20 128Q20 156 80 156T140 128Q132 151 80 152T20 128Z" fill="#c99e6a"/>
      <path d="M58 122H102Q100 140 80 140T58 122Z" fill="#2f6f73"/><ellipse cx="80" cy="122" rx="22" ry="6" fill="#ef8b3c"/>
      <path d="M70 112q-6-8 0-15t0-15M82 110q-6-8 0-15t0-15M94 112q-6-8 0-15t0-15" stroke="#fff6e0" stroke-width="3" fill="none" stroke-linecap="round"/>
      <g fill="#fff"><ellipse cx="38" cy="130" rx="10" ry="4.6"/><ellipse cx="122" cy="130" rx="10" ry="4.6"/><ellipse cx="80" cy="147" rx="10" ry="3.6"/></g>
      <ellipse cx="80" cy="176" rx="24" ry="8" fill="#e2453c"/><path d="M62 180L58 200M98 180L102 200" stroke="#2b1511" stroke-width="5"/>` },

    p16: { alt: '海边的灯塔照出一道光，光里有一只小纸船', art: `
      <rect width="160" height="200" fill="#1c3f5e"/>
      <path d="M0 112H160V200H0Z" fill="#12293f"/>
      <path d="M42 48L160 92V146Z" fill="#ffe9a0" opacity=".75"/>
      <path d="M30 62H54L60 156H24Z" fill="#f4efe2"/><path d="M29 80H55L56.5 98H27.5ZM26.5 118H57.5L59 138H25Z" fill="#d8483c"/>
      <rect x="30" y="40" width="24" height="18" fill="#ffd84f"/><path d="M26 58H58V64H26ZM28 40L42 26L56 40Z" fill="#5b1f1c"/>
      <path d="M0 160Q20 142 44 148T84 176L92 200H0Z" fill="#3d4a4c"/>
      <path d="M118 118H146L139 130H125Z" fill="#fff"/><path d="M122 118L132 102L142 118Z" fill="#dfe8ef"/>
      <path d="M104 134q8-5 16 0t16 0t16 0M92 158q8-5 16 0t16 0t16 0M112 182q8-5 16 0t16 0" stroke="#5f8cab" stroke-width="2.6" fill="none"/>
      <g fill="#dbe7f0"><circle cx="86" cy="20" r="1.8"/><circle cx="120" cy="34" r="1.6"/><circle cx="146" cy="16" r="2"/><circle cx="14" cy="22" r="1.6"/></g>` },

    p17: { alt: '沙滩上的玻璃瓶，瓶里有一封信和一朵花', art: `
      <rect width="160" height="200" fill="#ffd9a0"/>
      <circle cx="116" cy="40" r="17" fill="#ff9a5c"/>
      <path d="M0 58H160V104Q120 92 80 104T0 100Z" fill="#3b9aa0"/><path d="M0 100Q40 90 80 104T160 104" stroke="#fff" stroke-width="5" fill="none"/>
      <path d="M12 76h22M52 70h26M100 80h30" stroke="#a9dedb" stroke-width="2.6" stroke-linecap="round"/>
      <g transform="rotate(-20 80 144)"><rect x="24" y="118" width="88" height="50" rx="16" fill="#d8f0e6"/><path d="M108 128L128 134V152L108 158Z" fill="#d8f0e6"/><rect x="126" y="132" width="15" height="22" rx="3" fill="#a3683d"/>
      <rect x="38" y="128" width="42" height="28" fill="#fff"/><path d="M38 128L59 145L80 128" stroke="#d8483c" stroke-width="3" fill="none"/><circle cx="59" cy="146" r="4.5" fill="#d8483c"/>
      <path d="M84 150L98 138" stroke="#3f8a57" stroke-width="3"/><circle cx="99" cy="137" r="7" fill="#e96a9a"/><circle cx="99" cy="137" r="2.6" fill="#ffd84f"/>
      <rect x="24" y="118" width="88" height="50" rx="16" fill="none" stroke="#5fae9f" stroke-width="3"/><path d="M36 124H84" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>
      <path d="M124 184l4-9l4 9l9 0l-7 6l3 9l-9-5l-9 5l3-9l-7-6z" fill="#e8743b"/>` },

    p18: { alt: '黑树林里一条发白的路，路上有个红斗篷，树后有许多双眼睛', art: `
      <rect width="160" height="200" fill="#2d4a4a"/>
      <circle cx="82" cy="40" r="17" fill="#e6efd8"/>
      <path d="M0 96Q80 84 160 96V200H0Z" fill="#162a2a"/>
      <path d="M78 92H88Q70 112 96 130T120 200H42Q82 164 66 134T78 92Z" fill="#c8cfb8"/>
      <g fill="#0b1616"><path d="M0 0H22L18 200H0ZM138 0H160V200H144ZM34 0H48L46 146H34ZM112 0H124L126 150H112Z"/><path d="M58 20H64V108H58ZM98 14H104V110H98Z"/></g>
      <path d="M18 44L36 26M46 60L62 44M112 56L96 40M140 40L122 22M18 98L34 84M142 96L126 80" stroke="#0b1616" stroke-width="5"/>
      <g fill="#ffd84f"><ellipse cx="26" cy="72" rx="3" ry="4.5"/><ellipse cx="33" cy="72" rx="3" ry="4.5"/><ellipse cx="51" cy="94" rx="2.4" ry="3.6"/><ellipse cx="57" cy="94" rx="2.4" ry="3.6"/><ellipse cx="128" cy="112" rx="3" ry="4.5"/><ellipse cx="136" cy="112" rx="3" ry="4.5"/><ellipse cx="107" cy="78" rx="2.4" ry="3.6"/><ellipse cx="113" cy="78" rx="2.4" ry="3.6"/><ellipse cx="24" cy="128" rx="3" ry="4.5"/><ellipse cx="32" cy="128" rx="3" ry="4.5"/></g>
      <path d="M85 160q7 2 7 9l5 19H73l5-19q0-7 7-9z" fill="#d8483c"/>` }
  };

  root.XZScenes = scenes;
  root.XZArt = id =>
    `<svg viewBox="0 0 160 200" aria-hidden="true" focusable="false">${scenes[id].art}</svg>`;
})(globalThis);
