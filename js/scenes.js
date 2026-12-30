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
      <path d="M85 160q7 2 7 9l5 19H73l5-19q0-7 7-9z" fill="#d8483c"/>` },

    p19: { alt: '一只断线的风筝挂在光秃秃的树上，树下有一行脚印', art: `
      <g transform="matrix(-1 0 0 1 160 0)">      <rect width="160" height="200" fill="#b9bfd0"/>
      <path d="M0 150Q70 132 160 152V200H0Z" fill="#8b8fa6"/>
      <path d="M58 164Q66 120 60 84Q56 58 40 40M60 108Q82 92 92 62M92 62Q96 44 88 26M78 84Q104 82 126 66M50 66Q34 66 20 78M62 130Q42 118 24 118" stroke="#3a3244" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M52 168L58 140H66L74 168Z" fill="#3a3244"/>
      <path d="M92 40L128 28L136 74L104 84Z" fill="#d2584a"/><path d="M92 40L118 54L128 28ZM104 84L118 54L136 74Z" fill="#f0c65a"/>
      <path d="M92 40L136 74M128 28L104 84" stroke="#3a3244" stroke-width="2"/>
      <path d="M112 82Q122 98 110 110T116 136" stroke="#3a3244" stroke-width="1.8" fill="none"/>
      <path d="M108 96l12-4l-2 10zM106 116l13 2l-9 8z" fill="#d2584a"/>
      <g fill="#6d7189"><ellipse cx="92" cy="172" rx="4" ry="6"/><ellipse cx="106" cy="178" rx="4" ry="6"/><ellipse cx="118" cy="170" rx="3.6" ry="5.4"/><ellipse cx="134" cy="174" rx="3.6" ry="5.4"/><ellipse cx="146" cy="165" rx="3" ry="4.6"/></g></g>` },

    p20: { alt: '大风筝拉着一座小房子飞过云层，绳梯垂在下面', art: `
      <rect width="160" height="200" fill="#7fc6dd"/>
      <g fill="#fff"><circle cx="20" cy="164" r="22"/><circle cx="52" cy="174" r="24"/><circle cx="92" cy="180" r="22"/><circle cx="134" cy="168" r="26"/><rect y="172" width="160" height="28"/><circle cx="20" cy="54" r="11"/><circle cx="36" cy="58" r="9"/><rect x="8" y="56" width="38" height="11" rx="5"/></g>
      <path d="M84 12L140 30L116 82L70 58Z" fill="#e8543f"/><path d="M84 12L104 46L70 58ZM140 30L104 46L116 82Z" fill="#ffd154"/>
      <path d="M84 12L116 82M140 30L70 58" stroke="#7a2a2a" stroke-width="2.4"/>
      <path d="M104 46Q84 70 62 86M116 82Q96 88 76 92" stroke="#5b3a3a" stroke-width="2" fill="none"/>
      <path d="M116 82Q132 90 126 104T138 124" stroke="#7a2a2a" stroke-width="2" fill="none"/><path d="M120 94l14 0l-7 9zM128 112l13 3l-9 8z" fill="#ffd154"/>
      <g transform="rotate(-9 56 116)"><path d="M28 108L58 82L90 108Z" fill="#8e3a52"/><rect x="34" y="107" width="50" height="34" fill="#fff3da"/><rect x="42" y="114" width="13" height="12" fill="#f39c2d"/><rect x="63" y="116" width="13" height="25" fill="#2f6b73"/><path d="M34 141H84L74 152H46Z" fill="#8a6a45"/></g>
      <path d="M66 146L70 184M76 144L81 182M67 154l11-2M68 163l11-2M69 172l11-2" stroke="#5b3a3a" stroke-width="2.2"/>` },

    p21: { alt: '亮着一圈灯的旋转木马，最前面的一匹跃出了台子', art: `
      <rect width="160" height="200" fill="#5a2a55"/>
      <path d="M0 168H160V200H0Z" fill="#3f1c40"/>
      <path d="M16 62Q80 -4 144 62Z" fill="#f2b84b"/><path d="M16 62Q50 12 80 14Q58 30 52 62ZM80 14Q108 30 108 62H80Z" fill="#e8543f"/>
      <path d="M80 14V2" stroke="#ffe9a8" stroke-width="3"/><path d="M80 2l16 4l-16 6z" fill="#7fd0c8"/>
      <rect x="12" y="60" width="136" height="13" rx="4" fill="#ffe2a0"/>
      <g fill="#fff8d8" stroke="#e08a2c" stroke-width="1.6"><circle cx="24" cy="66" r="4"/><circle cx="46" cy="66" r="4"/><circle cx="68" cy="66" r="4"/><circle cx="90" cy="66" r="4"/><circle cx="112" cy="66" r="4"/><circle cx="136" cy="66" r="4"/></g>
      <path d="M22 73H138V150H22Z" fill="#8a3f6b"/><path d="M66 73H94V150H66Z" fill="#f7d58d"/><path d="M70 80H90V144H70Z" fill="#cf7f8f"/>
      <path d="M36 73V150M126 73V150" stroke="#ffe2a0" stroke-width="3.6"/>
      <path transform="translate(-14 52) scale(.5)" d="M78 136q10-14 34-8q10-20 22-26l1-8l7 7q12 8 12 18l-6 4l-10-4q-2 14-10 22l20 8l-3 6l-26-6q-14 0-22-2l-14 16l12 10l-5 5l-17-14l12-22q-3-3-3-6q-10 2-12 14q-7-16 8-14z" fill="#9fd8d2"/>
      <path d="M12 150H148L140 170H20Z" fill="#f2b84b"/><path d="M12 150H148V157H12Z" fill="#e8543f"/>
      <path d="M112 73V188" stroke="#ffe2a0" stroke-width="3.6"/>
      <path d="M78 136q10-14 34-8q10-20 22-26l1-8l7 7q12 8 12 18l-6 4l-10-4q-2 14-10 22l20 8l-3 6l-26-6q-14 0-22-2l-14 16l12 10l-5 5l-17-14l12-22q-3-3-3-6q-10 2-12 14q-7-16 8-14z" fill="#fff"/>
      <path d="M98 128q12-4 20 0l-2 14h-16z" fill="#e8543f"/><circle cx="143" cy="110" r="2" fill="#3f1c40"/><path d="M133 100q-10 8-16 22l8 2q2-12 12-18z" fill="#f2b84b"/>` },

    p22: { alt: '雪里半埋着一只掉漆的摇摇木马，旁边立着光秃的树', art: `
      <rect width="160" height="200" fill="#7f93a8"/>
      <path d="M0 98Q80 82 160 100V200H0Z" fill="#c4d2dc"/>
      <path d="M132 118V28M132 72L152 46M132 58L112 34M132 88L114 70M152 46V30M112 34L102 34" stroke="#414b5a" stroke-width="5" stroke-linecap="round"/>
      <path d="M20 156Q74 186 128 152L132 160Q74 198 16 164Z" fill="#6e4a3b"/>
      <path d="M44 168L52 132L62 134L56 172ZM92 172L88 134L100 130L108 166Z" fill="#8b6a58"/>
      <path d="M40 120Q34 106 42 96L30 82L34 64L44 58L45 50L52 57Q66 64 66 84L68 98Q88 104 100 100Q114 106 108 128Q100 140 78 138Q50 142 40 120Z" fill="#a98a76"/>
      <path d="M52 57Q70 62 70 86L62 90Q60 70 48 64Z" fill="#5b4038"/><circle cx="43" cy="69" r="2.4" fill="#2a2523"/>
      <path d="M66 100Q82 106 94 101L92 120Q78 124 66 118Z" fill="#5f7d8c"/>
      <path d="M80 126l8 4l-6 5zM52 112l7-3l1 8z" fill="#d9c7b6"/>
      <path d="M108 108Q124 112 118 138" stroke="#5b4038" stroke-width="5" fill="none"/>
      <path d="M0 174Q34 156 70 176T160 168V200H0Z" fill="#eef4f7"/><path d="M64 98Q80 90 96 99Q82 106 64 98Z" fill="#fff"/>
      <g fill="#fff"><circle cx="18" cy="30" r="3"/><circle cx="52" cy="22" r="2.4"/><circle cx="86" cy="40" r="3"/><circle cx="20" cy="78" r="2.4"/><circle cx="92" cy="72" r="2.4"/><circle cx="144" cy="84" r="2.6"/><circle cx="78" cy="10" r="2"/><circle cx="118" cy="16" r="2.4"/></g>` },

    p23: { alt: '沙漏上半是绿树，下半在下雪，雪里有座小房子', art: `
      <rect width="160" height="200" fill="#d9b48c"/><path d="M0 168H160V200H0Z" fill="#a8764f"/>
      <path d="M40 28H120Q122 74 86 100Q122 126 120 172H40Q38 126 74 100Q38 74 40 28Z" fill="#f5efe0"/>
      <path d="M43 66H117Q110 84 86 98H74Q50 84 43 66Z" fill="#6ba657"/>
      <path d="M76 72h8v-22h-8z" fill="#6b4630"/><g fill="#2f7a4f"><circle cx="66" cy="50" r="12"/><circle cx="94" cy="50" r="12"/><circle cx="80" cy="42" r="14"/></g>
      <path d="M43 172Q38 126 74 102H86Q122 126 117 172Z" fill="#4d6f93"/>
      <path d="M80 96V140" stroke="#fff" stroke-width="2.6" stroke-dasharray="3 4"/>
      <path d="M42 160Q80 134 118 160V172H42Z" fill="#fff"/>
      <rect x="66" y="138" width="28" height="20" fill="#7d3b33"/><path d="M60 140L80 122L100 140Z" fill="#fff"/><rect x="75" y="144" width="9" height="9" fill="#ffd154"/>
      <g fill="#fff"><circle cx="60" cy="132" r="2.4"/><circle cx="100" cy="128" r="2.4"/><circle cx="70" cy="118" r="2"/><circle cx="92" cy="114" r="2"/><circle cx="54" cy="146" r="2"/><circle cx="106" cy="144" r="2.2"/></g>
      <path d="M40 28H120Q122 74 86 100Q122 126 120 172H40Q38 126 74 100Q38 74 40 28Z" fill="none" stroke="#fff" stroke-width="3.6"/>
      <path d="M28 16H132V30H28ZM28 170H132V184H28Z" fill="#7a3f2a"/><path d="M34 30V170M126 30V170" stroke="#7a3f2a" stroke-width="5"/>` },

    p24: { alt: '墙上的挂钟门开着，里面是鸟巢，大鸟喂着小鸟', art: `
      <rect width="160" height="200" fill="#f0cf9a"/>
      <path d="M20 0V200M60 0V200M100 0V200M140 0V200" stroke="#e6bd80" stroke-width="7"/>
      <path d="M26 70L80 22L134 70Z" fill="#8f3f2c"/><rect x="36" y="66" width="88" height="96" rx="4" fill="#b8633a"/>
      <circle cx="80" cy="60" r="19" fill="#fff8e4"/><path d="M80 47V60L89 65" stroke="#5b2a1d" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M80 44v3M80 73v3M64 60h3M93 60h3" stroke="#5b2a1d" stroke-width="2.4"/>
      <path d="M50 88H110V150H50Z" fill="#4b2118"/><path d="M50 88L30 80V158L50 150Z" fill="#d98a4f"/><path d="M110 88L130 80V158L110 150Z" fill="#d98a4f"/>
      <path d="M54 128H106Q104 148 80 148T54 128Z" fill="#c99a56"/><path d="M58 134l42 6M62 142l36-10M54 130l-6-4M106 130l8-5" stroke="#7d5526" stroke-width="2.4" stroke-linecap="round"/>
      <g fill="#ffd154"><circle cx="66" cy="124" r="7"/><circle cx="80" cy="126" r="7"/></g><path d="M66 118l-4-5h8zM80 120l-3-6h7z" fill="#e8543f"/>
      <path d="M108 128Q90 132 90 114Q90 100 100 99L110 108Q116 118 124 116Q118 128 108 128Z" fill="#3b7f8c"/><path d="M94 104l-10 7l10 3z" fill="#e88a2c"/><circle cx="99" cy="105" r="1.8" fill="#fff"/>
      <path d="M62 162V182M98 162V174" stroke="#8a6a45" stroke-width="2.4"/><path d="M56 180h12l-2 14h-8zM92 172h12l-2 14h-8z" fill="#5f8a4d"/>` },

    p25: { alt: '打开的礼盒里升起月亮和一座发光的小山', art: `
      <rect width="160" height="200" fill="#f3a48c"/><path d="M0 158H160V200H0Z" fill="#d97b68"/>
      <path d="M34 112Q14 50 80 26Q146 50 126 112Z" fill="#28335f"/>
      <circle cx="98" cy="58" r="14" fill="#fff0b0"/><circle cx="104" cy="54" r="12" fill="#28335f"/>
      <g fill="#fff0b0"><circle cx="60" cy="56" r="2.4"/><circle cx="78" cy="42" r="2"/><circle cx="48" cy="78" r="2"/><circle cx="114" cy="82" r="2.4"/><circle cx="72" cy="68" r="1.8"/></g>
      <path d="M38 114L62 80L78 100L94 86L122 114Z" fill="#5fae9f"/><path d="M62 80L71 92L62 94L54 91Z" fill="#fff"/>
      <rect x="32" y="112" width="96" height="66" fill="#fff3da"/><rect x="26" y="106" width="108" height="14" fill="#fff"/>
      <rect x="72" y="106" width="16" height="72" fill="#d23f4e"/>
      <path d="M8 178L30 134L46 142L26 188Z" fill="#fff"/><path d="M17 160l7-13l15 8l-6 14z" fill="#d23f4e"/>
      <path d="M130 178q-8-18 8-18t2 20t14 6M124 184q10-10 18-2" stroke="#d23f4e" stroke-width="5" fill="none" stroke-linecap="round"/>` },

    p26: { alt: '雨里一个敞开的空盒子，丝带散在水洼中', art: `
      <rect width="160" height="200" fill="#5b6675"/><path d="M0 118H160V200H0Z" fill="#434c59"/>
      <path d="M0 0H26V118H0ZM134 0H160V118H134Z" fill="#4b5563"/><path d="M8 20h10v14H8zM8 56h10v14H8zM142 34h10v14h-10zM142 74h10v14h-10z" fill="#38414d"/>
      <path d="${rain}" stroke="#a9bccb" stroke-width="1.6" opacity=".7"/>
      <ellipse cx="80" cy="172" rx="70" ry="18" fill="#7b8ea0"/><path d="M26 172q14-6 28 0M100 180q14-6 28 0" stroke="#b4c5d2" stroke-width="2" fill="none"/>
      <path d="M42 98L78 86L122 98L84 114Z" fill="#23282f"/>
      <path d="M42 98L84 114V168L46 150Z" fill="#a9907c"/><path d="M84 114L122 98L118 148L84 168Z" fill="#8c7462"/>
      <path d="M42 98L84 114L70 130L24 110ZM84 114L122 98L142 112L100 132Z" fill="#c2ab97"/><path d="M42 98L78 86L64 70L28 84ZM78 86L122 98L136 80L92 68Z" fill="#9c8370"/>
      <path d="M60 134L68 138V160L60 157Z" fill="#7d3f49"/>
      <path d="M64 158Q50 176 34 170T20 184M66 160Q86 186 104 176T140 184" stroke="#a34a58" stroke-width="5" fill="none" stroke-linecap="round"/>` },

    p27: { alt: '云海里游着一头鲸鱼，背上有几座亮灯的小房子', art: `
      <rect width="160" height="200" fill="#2d3a72"/><circle cx="124" cy="36" r="15" fill="#fff0b0"/>
      <g fill="#fff0b0"><circle cx="22" cy="24" r="2"/><circle cx="54" cy="42" r="1.8"/><circle cx="86" cy="18" r="2"/><circle cx="146" cy="74" r="1.8"/><circle cx="14" cy="66" r="1.6"/></g>
      <g fill="#8d94c8"><circle cx="20" cy="158" r="20"/><circle cx="60" cy="166" r="18"/><circle cx="108" cy="160" r="20"/><circle cx="148" cy="154" r="18"/><rect y="160" width="160" height="40"/></g>
      <path d="M8 118Q8 84 52 82Q98 80 120 106Q130 114 138 106L128 84Q142 82 146 94Q154 82 160 88L152 116Q138 144 104 148H44Q8 146 8 118Z" fill="#4f8fb0"/>
      <path d="M10 126Q40 138 100 136Q96 148 80 148H44Q14 146 10 126Z" fill="#dcecf0"/><path d="M26 134v10M40 137v10M54 138v10M68 138v10" stroke="#9dbccb" stroke-width="2"/>
      <circle cx="30" cy="114" r="3.4" fill="#101a38"/><path d="M62 132Q70 152 88 156Q88 138 76 130Z" fill="#3d7594"/>
      <path d="M42 66h16v18H42zM62 58h18v24H62zM84 68h15v18H84z" fill="#f3d9c0"/><path d="M38 68l12-13l12 13zM58 60l13-16l13 16zM80 70l11-12l12 12z" fill="#d8543f"/><path d="M47 71h6v7h-6zM68 65h6v7h-6zM89 73h5v6h-5z" fill="#ffb43c"/>
      <g fill="#e4e6f8"><circle cx="8" cy="182" r="18"/><circle cx="42" cy="188" r="18"/><circle cx="86" cy="186" r="18"/><circle cx="130" cy="184" r="20"/><rect y="188" width="160" height="12"/></g>` },

    p28: { alt: '从山洞里往外看，绳梯垂下来，地上放着一盏提灯', art: `
      <rect width="160" height="200" fill="#ffe0a3"/><path d="M0 110L50 62L84 96L118 56L160 104V160H0Z" fill="#5fa08c"/><circle cx="84" cy="48" r="13" fill="#fff"/>
      <path d="M0 0H160V200H0ZM52 150Q30 118 40 78Q48 34 84 30Q124 32 126 82Q130 124 112 150Z" fill="#33263a" fill-rule="evenodd"/>
      <path d="M40 78L26 60M126 82L146 66M112 150L132 160M52 150L34 164M84 30L90 12" stroke="#4b3952" stroke-width="5" stroke-linecap="round"/>
      <path d="M92 24Q90 90 94 160M112 26Q110 90 114 160M92 44h20M91 64h20M91 84h20M92 104h20M93 124h20M94 144h20" stroke="#b5793f" stroke-width="3.6" fill="none"/>
      <ellipse cx="48" cy="180" rx="44" ry="14" fill="#8a5a34"/>
      <path d="M36 146Q48 126 60 146" stroke="#ffd154" stroke-width="3" fill="none"/><path d="M34 146H62V152H34ZM32 178H64V185H32Z" fill="#c04a35"/><rect x="37" y="152" width="22" height="26" fill="#ffe894"/><path d="M48 158q8 9 0 16q-8-7 0-16z" fill="#f08a2c"/>
      <g fill="#ffd154"><ellipse cx="140" cy="118" rx="3" ry="4"/><ellipse cx="149" cy="118" rx="3" ry="4"/></g>` },

    p29: { alt: '雾里的岔路口，路牌指向四个方向，牌上没有字', art: `
      <rect width="160" height="200" fill="#a3aba6"/>
      <g fill="#8d9692"><path d="M10 110V30L24 20L36 34V110ZM118 106V22L132 36L148 26V106Z"/></g>
      <path d="M0 128Q80 110 160 128V200H0Z" fill="#6e7a6c"/>
      <path d="M58 200Q70 166 0 146V134Q70 140 80 158Q92 138 160 132V146Q98 160 108 200Z" fill="#d2cfbd"/>
      <path d="M76 24H86V164H76Z" fill="#4b3a30"/>
      <path d="M86 34H134L146 44L134 54H86Z" fill="#7b5b45"/><path d="M76 58H28L16 68L28 78H76Z" fill="#8a6850"/><path d="M86 82H126L138 91L126 100H86Z" fill="#6d4f3c"/><path d="M76 104H40L28 112L40 120H76Z" fill="#7b5b45"/>
      <path d="M78 20Q82 8 90 14L98 12L92 20Q92 26 84 26Z" fill="#23262a"/>
      <g fill="#dfe3df" opacity=".75"><rect x="-10" y="92" width="92" height="12" rx="6"/><rect x="84" y="112" width="90" height="13" rx="6"/><rect x="-10" y="126" width="70" height="10" rx="5"/><rect x="100" y="66" width="70" height="9" rx="4"/><rect x="16" y="176" width="150" height="12" rx="6"/></g>` },

    p30: { alt: '大雨里一把红伞立在地上，伞下挤着一只大猫和一只小猫', art: `
      <rect width="160" height="200" fill="#4a6b7c"/><path d="M0 160H160V200H0Z" fill="#36515f"/>
      <path d="${rain}" stroke="#bcd6e0" stroke-width="2" opacity=".8"/>
      <path d="M34 84L16 172H144L128 84Z" fill="#f6c878" opacity=".3"/>
      <path d="M82 36V166Q82 178 92 176" stroke="#5a3422" stroke-width="5" fill="none"/>
      <path d="M10 92Q14 34 82 30Q148 34 152 92Q140 80 128 92Q116 80 104 92Q92 80 82 92Q70 80 58 92Q46 80 34 92Q22 80 10 92Z" fill="#dc4b3e"/><path d="M58 92Q60 48 82 30Q104 48 104 92Q92 80 82 92Q70 80 58 92Z" fill="#f07a5c"/>
      <path d="M34 176Q26 138 44 124L42 104L54 112H64L76 104V126Q90 146 82 176Z" fill="#f2a24a"/><path d="M50 122h3M65 122h3" stroke="#3a2418" stroke-width="4" stroke-linecap="round"/><path d="M56 129l3 3l3-3" stroke="#3a2418" stroke-width="2" fill="none"/><path d="M36 150h12M35 160h12M72 150h11" stroke="#c97726" stroke-width="3"/><path d="M52 176v-20h16v20z" fill="#fff1d8"/>
      <path d="M90 176Q84 156 96 148L95 134L103 140H109L117 134V150Q126 160 120 176Z" fill="#fff"/><path d="M101 147h2M110 147h2" stroke="#3a2418" stroke-width="3.4" stroke-linecap="round"/><path d="M120 174q14 2 12-12" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M6 184q12-5 24 0M118 190q14-5 28 0" stroke="#7d9fae" stroke-width="2.4" fill="none"/>` },

    p31: { alt: '沙漠里斜插着一面大钟，指针掉了，旁边有脚印', art: `
      <rect width="160" height="200" fill="#d8c3b4"/><circle cx="34" cy="36" r="13" fill="#f3e8dc"/>
      <path d="M0 98Q50 72 98 96T160 84V200H0Z" fill="#b99b80"/>
      <g transform="rotate(16 92 104)"><circle cx="92" cy="104" r="52" fill="#5d5560"/><circle cx="92" cy="104" r="43" fill="#ece4da"/><path d="M92 66v10M92 132v10M54 104h10M120 104h10M65 77l6 6M119 77l-6 6" stroke="#5d5560" stroke-width="5"/><circle cx="92" cy="104" r="5" fill="#5d5560"/><path d="M70 72l12 14l-6 8l12 12" stroke="#8b818c" stroke-width="2.4" fill="none"/></g>
      <path d="M0 146Q56 112 104 136T160 128V200H0Z" fill="#a3825f"/><path d="M20 160L62 144L64 150L24 167Z" fill="#5d5560"/><path d="M62 140l12 5l-9 10z" fill="#5d5560"/>
      <g fill="#7b5f43"><ellipse cx="86" cy="190" rx="6" ry="7"/><ellipse cx="102" cy="180" rx="5.4" ry="6.4"/><ellipse cx="110" cy="168" rx="4.8" ry="5.6"/><ellipse cx="126" cy="162" rx="4.2" ry="5"/><ellipse cx="132" cy="151" rx="3.6" ry="4.4"/><ellipse cx="146" cy="147" rx="3" ry="3.8"/></g>` },

    p32: { alt: '摊开的地图上长出真的山，一只小船正驶出纸边', art: `
      <rect width="160" height="200" fill="#6f4632"/><path d="M0 40H160M0 92H160M0 148H160" stroke="#5e3928" stroke-width="3"/>
      <path d="M8 58L52 44L104 58L148 44V166L104 182L52 166L8 182Z" fill="#f3dfae"/><path d="M52 44L104 58V182L52 166Z" fill="#e6cd94"/>
      <path d="M96 118Q118 108 148 114V166L104 182L70 172Q84 128 96 118Z" fill="#6fb6c0"/>
      <path d="M22 166Q34 142 58 146T84 116T64 92" stroke="#c9402f" stroke-width="4" stroke-dasharray="7 6" fill="none"/><path d="M15 160l12 12M27 160l-12 12" stroke="#c9402f" stroke-width="4"/>
      <path d="M18 96L46 34L64 72L80 48L104 98Z" fill="#4f8a63"/><path d="M46 34L55 53L46 60L37 54Z" fill="#fff"/><path d="M80 48L88 64L80 68L73 60Z" fill="#fff"/><path d="M46 34L64 72L58 98H42Z" fill="#3b6e4d" opacity=".6"/>
      <path d="M112 146H158Q154 164 140 164H126Q114 162 112 146Z" fill="#9c3d2a"/><path d="M134 146V104" stroke="#5b2a1d" stroke-width="3.6"/><path d="M137 106L157 138H137ZM131 112L116 138H131Z" fill="#fff"/>
      <g transform="translate(126 76)"><circle r="13" fill="#fff6dc" stroke="#7a4a2c" stroke-width="2.6"/><path d="M0-10L4 0L0 10L-4 0Z" fill="#c9402f"/></g>` },

    p33: { alt: '断开的桥两头各有一把椅子，面对着面', art: `
      <rect width="160" height="200" fill="#c79aa6"/><circle cx="80" cy="66" r="24" fill="#f4d3c4"/>
      <path d="M58 200V150Q80 138 102 150V200Z" fill="#7d8fb0"/><path d="M66 164h12M82 178h14M68 190h10" stroke="#b9c7de" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M0 122H46L40 138L48 150L38 200H0ZM160 122H114L120 138L110 152L122 200H160Z" fill="#5b3f55"/>
      <path d="M0 112H56L60 118L52 124H0ZM160 112H106L99 117L108 124H160Z" fill="#a9744f"/><path d="M14 112v12M28 112v12M42 112v12M146 112v12M132 112v12M118 112v12" stroke="#6b4430" stroke-width="2.4"/>
      <path d="M56 118l5 16M106 118l-5 20" stroke="#6b4430" stroke-width="2.6"/>
      <path d="M18 60V112M18 88H42V112M18 64h0" stroke="#f0e2c8" stroke-width="5" fill="none"/><path d="M15 60h7v26h-7z" fill="#f0e2c8"/>
      <path d="M142 60V112M142 88H118V112" stroke="#33283f" stroke-width="5" fill="none"/><path d="M138 60h7v26h-7z" fill="#33283f"/>
      <path d="M118 84q10-7 22 0v5h-22z" fill="#d2584a"/>` },

    p34: { alt: '月下拱桥的两头，两个提灯的人正走向中间', art: `
      <rect width="160" height="200" fill="#24476b"/><circle cx="80" cy="38" r="18" fill="#fff0c0"/>
      <path d="M0 84L34 62L66 84L102 58L160 88V130H0Z" fill="#1b3654"/>
      <path d="M0 146H160V200H0Z" fill="#2f6480"/>
      <path d="M0 132Q80 66 160 132V160H132Q124 118 80 116T28 160H0Z" fill="#b5654a"/><path d="M0 132Q80 66 160 132" stroke="#e79a6b" stroke-width="6" fill="none"/>
      <g fill="#ffd154" opacity=".35"><circle cx="58" cy="82" r="17"/><circle cx="102" cy="82" r="17"/></g>
      <path d="M40 72q7 0 8 9l4 23H30l3-23q1-9 7-9z" fill="#e8543f"/><circle cx="41" cy="66" r="7" fill="#f6d5b4"/><path d="M46 82L58 78" stroke="#e8543f" stroke-width="4"/>
      <path d="M120 72q-7 0-8 9l-4 23h22l-3-23q-1-9-7-9z" fill="#7fd0c8"/><circle cx="119" cy="66" r="7" fill="#f6d5b4"/><path d="M114 82L102 78" stroke="#7fd0c8" stroke-width="4"/>
      <path d="M53 78h10v13H53zM97 78h10v13H97z" fill="#ffe894" stroke="#8a4a22" stroke-width="2"/>
      <path d="M70 168h20M66 178h28M72 188h16" stroke="#ffe9b0" stroke-width="3" stroke-linecap="round"/><path d="M10 176h22M126 172h24" stroke="#6f9fb5" stroke-width="2.6" stroke-linecap="round"/>` },

    p35: { alt: '三只气球提着一封信，从屋顶上方飞走', art: `
      <rect width="160" height="200" fill="#ffd8b8"/>
      <g fill="#fff"><circle cx="24" cy="98" r="13"/><circle cx="42" cy="104" r="11"/><rect x="10" y="102" width="46" height="13" rx="6"/><circle cx="138" cy="128" r="12"/><rect x="118" y="130" width="50" height="12" rx="6"/></g>
      <path d="M62 68Q80 100 92 116M96 58Q94 90 94 116M130 66Q112 96 96 116" stroke="#8a5a5a" stroke-width="2" fill="none"/>
      <ellipse cx="60" cy="44" rx="21" ry="26" fill="#e8543f"/><ellipse cx="96" cy="30" rx="22" ry="28" fill="#f5b63c"/><ellipse cx="130" cy="42" rx="20" ry="26" fill="#3f9a9c"/>
      <path d="M52 30q4-6 9-6M88 14q4-6 9-5M122 28q4-6 9-6" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <g transform="rotate(-8 94 130)"><rect x="68" y="114" width="52" height="34" fill="#fff" stroke="#c98a6a" stroke-width="2"/><path d="M68 114L94 134L120 114" stroke="#c98a6a" stroke-width="2.6" fill="none"/><circle cx="94" cy="134" r="5" fill="#d23f4e"/></g>
      <path d="M0 200V178L26 158L54 178V200ZM60 200V186L88 166L116 186V200ZM122 200V176L148 160L160 168V200Z" fill="#a8483a"/><path d="M34 152h8v16h-8z" fill="#7a3228"/><path d="M18 182h12v12H18zM82 184h12v10H82z" fill="#ffe894"/>` },

    p36: { alt: '从高处看的树篱迷宫，里面有个戴红帽的人，出口是一扇小门，路上掉着一把钥匙', art: `
      <rect width="160" height="200" fill="#e3d6a6"/>
      <g fill="none" stroke="#2f5a43" stroke-width="11"><path d="M8 194V8H152V194M8 194H60M84 194H152"/><path d="M32 170V32H100M124 32V80M32 170H84V146M56 146V56H100V104M124 104V170H108M56 122H80M80 80V122M100 128V146H124"/></g>
      <g fill="none" stroke="#4d8a5c" stroke-width="4"><path d="M8 192V6H152V192M32 168V30H100M124 30V78M56 144V54H100V102M124 102V168"/></g>
      <path d="M58 200V184Q58 172 71 172T84 184V200Z" fill="#8f3f2c"/><circle cx="79" cy="190" r="2.2" fill="#ffd154"/>
      <g fill="none" stroke="#d8872a" stroke-width="3.6"><circle cx="112" cy="92" r="5"/><path d="M112 97v17m0-1h5m-5-6h5"/></g>
      <circle cx="68" cy="100" r="9" fill="#d23f4e"/><circle cx="68" cy="98" r="4.4" fill="#5b2a1d"/>
      <path d="M44 60v44M112 158h-10" stroke="#b7a670" stroke-width="2.6" stroke-dasharray="3 6"/>` }
  };

  root.XZScenes = scenes;
  root.XZArt = id =>
    `<svg viewBox="0 0 160 200" aria-hidden="true" focusable="false">${scenes[id].art}</svg>`;
})(globalThis);
