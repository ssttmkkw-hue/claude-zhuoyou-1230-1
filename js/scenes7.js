/* 第一册的第二批增页：p145–p150。画法与约束同 scenes.js：画布 160×200，不用 id，alt 只写看得见的东西。
   “童年、时间”以前只要认准风筝、木马、钟、沙漏就能得星，这几幅一半是有这些东西、意思却在别处，一半是没有这些东西、意思却说得通。
   只有第 22 轮起新开的局会用到（见 js/data.js 的 LAST）。 */
(function (root) {
  'use strict';
  const dots = (c, ...list) => `<g fill="${c}">${list.map(([x, y, r = 2.2]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
  const lines = (c, w, d, more = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"${more}/>`;

  Object.assign(root.XZScenes, {
    p145: { alt: '戴纸帽的小孩站在灯前，墙上的影子高过屋顶，像戴着王冠', art: `
      <rect width="160" height="200" fill="#f0c274"/><path d="M0 0H160V160H0Z" fill="#f4cf86"/><path d="M20 0V160M60 0V160M100 0V160M140 0V160" stroke="#e8bd6c" stroke-width="8"/>
      <path d="M160 160L18 -6H150L160 20Z" fill="#fbe3a6" opacity=".5"/>
      <path d="M30 160Q26 92 50 78Q38 66 40 50L36 14L52 30L64 4L76 30L92 14L88 50Q90 66 78 78Q102 92 98 160Z" fill="#6d3f63"/><path d="M34 98L4 62L-6 74L30 120ZM94 98L122 66L132 76L98 122Z" fill="#6d3f63"/>
      <path d="M0 158H160V200H0Z" fill="#9c5a3c"/><path d="M0 158H160V164H0Z" fill="#7c4430"/><path d="M0 180H160M40 164L30 200M88 164V200M130 164L140 200" stroke="#84492f" stroke-width="2.4"/>
      <ellipse cx="82" cy="190" rx="24" ry="4" fill="#6b3826"/>
      <path d="M74 176V188M88 176V188" stroke="#34506b" stroke-width="7" stroke-linecap="round"/><path d="M66 178Q66 148 81 147Q96 148 96 178Z" fill="#d8503c"/>
      <path d="M68 156L56 142M94 156L106 142" stroke="#d8503c" stroke-width="6.500" stroke-linecap="round"/><circle cx="55" cy="140" r="3.800" fill="#f2c19c"/><circle cx="107" cy="140" r="3.800" fill="#f2c19c"/>
      <circle cx="81" cy="136" r="12.500" fill="#4a2a20"/><path d="M67 130H95L89 113L81 122L73 113Z" fill="#fff"/><path d="M67 130H95V126H68Z" fill="#c9d8e8"/>
      <path d="M136 200L142 176H156L162 200Z" fill="#33424f"/><path d="M132 160L156 148L164 174L142 180Z" fill="#2f7d86"/><ellipse cx="137" cy="170" rx="5" ry="10.500" transform="rotate(-20 137 170)" fill="#fffbe0"/>` },

    p146: { alt: '雾里的一架秋千断了一边绳子，木板斜垂到地上', art: `
      <rect width="160" height="200" fill="#a9b5b8"/><path d="M0 60Q50 40 90 62T160 54V200H0Z" fill="#97a6aa"/>
      <path d="M14 200V84M10 104L-4 90M16 96L30 80M140 200V92M138 112L124 98M142 104L156 88" stroke="#8a999e" stroke-width="6" stroke-linecap="round"/>
      <path d="M0 150Q80 132 160 152V200H0Z" fill="#76888a"/>
      ${lines('#3d4a50', 7, 'M36 176L50 34M64 176L50 34M116 172L122 34M144 174L122 34')}${lines('#3d4a50', 8, 'M42 34H130')}
      ${lines('#efe6cf', 2.8, 'M70 36L74 152')}${lines('#efe6cf', 2.8, 'M104 36V74Q105 82 101 88')}${lines('#efe6cf', 2, 'M101 88L97 95M101 88L104 96M101 88L101 98')}
      <path d="M69 148L76 144L114 176L108 183Z" fill="#a05a38"/><path d="M69 148L76 144L79 147L72 151Z" fill="#c67a4e"/>${lines('#efe6cf', 2.8, 'M108 176Q120 168 124 178T138 184')}
      <ellipse cx="92" cy="187" rx="34" ry="4.500" fill="#5f7173"/>
      <g fill="#dfe6e6"><path d="M-10 118Q20 100 52 114T116 108T176 116V138Q130 124 92 136T-10 136Z" opacity=".62"/><path d="M-10 62Q30 46 62 58T96 60Q80 74 40 70T-10 80Z" opacity=".5"/><path d="M96 20Q130 4 176 12V34Q140 24 118 30Q100 32 96 20Z" opacity=".5"/><path d="M-10 188Q40 174 84 192T170 184V204H-10Z" opacity=".6"/></g>` },

    p147: { alt: '倒下的沙漏裂了口，流出来的沙铺成一条路，一直通到天边', art: `
      <rect width="160" height="200" fill="#f6b56a"/><path d="M0 0H160V44H0Z" fill="#ef9c5e"/><circle cx="116" cy="66" r="20" fill="#fff0bf"/>
      <path d="M0 86L30 70L58 84L92 74L128 86L160 78V104H0Z" fill="#b5654f"/><path d="M0 92Q80 82 160 92V200H0Z" fill="#3f7a6e"/><path d="M0 128Q70 112 160 130V200H0Z" fill="#33685f"/>
      <path d="M113 90H119Q112 104 92 116Q72 128 96 142Q122 156 82 178L46 200H160V190Q160 160 140 146Q112 132 124 116Q134 102 119 90Z" fill="#f8dc94"/><path d="M116 92Q116 104 104 116Q92 130 114 142Q138 156 116 182" stroke="#dcb563" stroke-width="2.600" stroke-dasharray="7 8" fill="none" stroke-linecap="round"/>
      <path d="M58 168Q86 160 106 172Q92 190 62 200H30Q52 188 58 168Z" fill="#f8dc94"/>
      <g transform="translate(50 134) rotate(-32)"><path d="M-22-40H22Q22-14 5-3V3Q22 14 22 40H-22Q-22 14-5 3V-3Q-22-14-22-40Z" fill="#d6eef0"/><path d="M-20-16Q-14-8-5-3H5Q13-8 18-18Q0-24-20-16Z" fill="#f8dc94"/><path d="M-2-3H2V16H-2Z" fill="#f8dc94"/><path d="M-21 40Q-20 24 0 15Q18 22 21 40Z" fill="#f8dc94"/><path d="M-15-34Q-15-24-10-18M-15 26Q-17 30-17 35" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-29-48H29V-39H-29ZM-29 39H29V48H-29Z" fill="#7a3f2a"/><path d="M-26-40V40M26-40V40" stroke="#7a3f2a" stroke-width="4.500"/><path d="M21 22L12 27L19 31L10 38" stroke="#33685f" stroke-width="3" fill="none"/></g>
      <path d="M66 156Q82 158 92 174L60 186Q66 170 66 156Z" fill="#f8dc94"/>${dots('#fff0c4', [76, 176, 1.8], [88, 172, 1.8], [82, 186, 1.8], [98, 180, 1.8], [112, 168, 1.6])}
      ${lines('#7b3d3b', 2.4, 'M28 34q6-6 10 0q4-6 10 0M58 22q4-5 8 0q4-5 8 0')}` },

    p148: { alt: '门框上刻着一道道身高线，下面放着一只大鞋和一只小鞋', art: `
      <rect width="160" height="200" fill="#8fb9a8"/><path d="M0 0H24V170H0Z" fill="#7da897"/><path d="M58 0H160V166H58Z" fill="#f7dfa9"/><path d="M96 30H146V92H96Z" fill="#fff8df"/><path d="M121 30V92M96 61H146" stroke="#c98d52" stroke-width="4"/><rect x="96" y="30" width="50" height="62" fill="none" stroke="#c98d52" stroke-width="5"/>
      <path d="M100 166L112 112H160V166Z" fill="#fbeec6" opacity=".7"/>
      <path d="M22 0H62V174H22Z" fill="#a4623c"/><path d="M22 0H28V174H22ZM56 0H62V174H56Z" fill="#7f4629"/>
      <g stroke="#ffe9b8" stroke-width="3.400" stroke-linecap="round"><path d="M33 146H50M33 126H46M33 110H50M33 90H46M33 74H50M33 50H46M33 34H50"/></g>
      ${dots('#e8543f', [52, 126, 3], [52, 90, 3], [52, 50, 3])}
      <path d="M0 170H160V200H0Z" fill="#6b4a3e"/><path d="M0 170H160V175H0Z" fill="#553830"/>
      <path d="M72 188V166Q80 160 88 166L92 176Q110 178 112 190V194H72Z" fill="#33424f"/><path d="M72 190H112V195H72Z" fill="#f1ead6"/><path d="M90 173L98 170M94 178L102 175" stroke="#f1ead6" stroke-width="2.400" stroke-linecap="round"/>
      <path d="M122 190V178Q127 174 132 178L134 184Q144 185 145 191V194H122Z" fill="#e8543f"/><path d="M122 191H145V195H122Z" fill="#fff"/><path d="M133 182L138 180" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
      ${lines('#4f8a55', 3, 'M8 170V150')}<path d="M8 154Q-4 148 -2 138Q8 140 8 154ZM8 150Q20 144 18 132Q8 136 8 150Z" fill="#4f8a55"/>` },

    p149: { alt: '夜里，一架折皱的纸飞机一头扎进屋顶的瓦缝，只露出后半截', art: `
      <rect width="160" height="200" fill="#1f2c4d"/><path d="M0 70Q80 46 160 76V150H0Z" fill="#2a3a61"/>
      <circle cx="30" cy="36" r="18" fill="#e9ecd8"/><circle cx="38" cy="31" r="16" fill="#1f2c4d"/>${dots('#c9d3ea', [66, 20, 1.6], [138, 18, 1.8], [150, 46, 1.6], [70, 52, 1.4], [12, 78, 1.5], [52, 74, 1.4])}
      <path d="M118 92H138V130H118Z" fill="#7b4a48"/><path d="M114 86H142V95H114Z" fill="#935a54"/>
      <path d="M22 162H138V200H22Z" fill="#54506e"/><path d="M66 172H94V200H66Z" fill="#2b2c47"/><path d="M80 172V200M66 186H94" stroke="#7d7896" stroke-width="3"/>
      <path d="M46 104H114L160 164H0Z" fill="#8c3f3c"/><path d="M42 100H118V108H42Z" fill="#a9524a"/>
      <g stroke="#6b2b30" stroke-width="2.600" fill="none"><path d="M38 116q6 8 12 0t12 0t12 0t12 0t12 0t12 0t12 0"/><path d="M27 130q6.500 8 13 0t13 0t13 0t13 0t13 0t13 0t13 0t13 0"/><path d="M16 144q7 8 14 0t14 0t14 0t14 0t14 0t14 0t14 0t14 0t14 0"/><path d="M4 158q7.500 8 15 0t15 0t15 0t15 0t15 0t15 0t15 0t15 0t15 0t15 0"/></g><path d="M0 164H160V169H0Z" fill="#6b2b30"/>
      <path d="M66 138L62 54L84 70Z" fill="#fff"/><path d="M66 138L84 70L92 90Z" fill="#8fa1c2"/><path d="M66 138L92 90L120 88Z" fill="#dfe7f2"/><path d="M66 66L74 80L68 90L76 102M84 104L92 100L96 108M104 91L99 100" stroke="#a9b7cf" stroke-width="2" fill="none"/>
      <path d="M50 130q6.500 9 13 0t13 0t13 0L92 146H46Z" fill="#8c3f3c"/><path d="M50 130q6.500 9 13 0t13 0t13 0" stroke="#6b2b30" stroke-width="2.600" fill="none"/>` },

    p150: { alt: '大钟面当桌子，桌边相对摆着两把空椅子，两杯茶冒着热气', art: `
      <rect width="160" height="200" fill="#e9a07c"/><path d="M0 0H160V100H0Z" fill="#efb48c"/><path d="M52 12H108V74H52Z" fill="#fdf0c8"/><path d="M80 12V74M52 43H108" stroke="#b4603f" stroke-width="4"/><rect x="52" y="12" width="56" height="62" fill="none" stroke="#b4603f" stroke-width="5"/><path d="M36 6H52V84Q38 78 36 6ZM124 6H108V84Q122 78 124 6Z" fill="#c9503c"/>
      <path d="M0 112H160V200H0Z" fill="#8d5148"/><ellipse cx="80" cy="180" rx="72" ry="15" fill="#6e3c38"/>
      <path d="M10 84H20V184H10ZM10 134H42V143H10ZM34 140H41V184H34Z" fill="#2f6b72"/><path d="M8 80H22V122H8Z" fill="#3d8790"/>
      <path d="M140 84H150V184H140ZM118 134H150V143H118ZM119 140H126V184H119Z" fill="#2f6b72"/><path d="M138 80H152V122H138Z" fill="#3d8790"/>
      <path d="M74 140H86V182H74ZM60 180H100V187H60Z" fill="#5b3024"/>
      <ellipse cx="80" cy="134" rx="50" ry="24" fill="#7a3f2a"/><ellipse cx="80" cy="129" rx="50" ry="24" fill="#c98d45"/><ellipse cx="80" cy="129" rx="43" ry="19.500" fill="#fffaf0"/>
      <g stroke="#4a2a20" stroke-width="3.200" stroke-linecap="round"><path d="M80 112V116M80 142V146M40 129H46M114 129H120M59 115L62 117.500M101 115L98 117.500M59 143L62 140.500M101 143L98 140.500"/><path d="M80 129L70 119M80 129L96 134" stroke-width="3.600"/></g><circle cx="80" cy="129" r="3" fill="#c9503c"/>
      <path d="M49 118H65V126Q64 133 57 133Q50 133 49 126Z" fill="#e8543f"/><ellipse cx="57" cy="118" rx="8" ry="2.800" fill="#7a3f2a"/><path d="M95 118H111V126Q110 133 103 133Q96 133 95 126Z" fill="#2f7d86"/><ellipse cx="103" cy="118" rx="8" ry="2.800" fill="#7a3f2a"/>
      ${lines('#fffaf0', 3, 'M55 110q-5-6 0-11t0-11M61 108q4-5 0-10M101 110q-5-6 0-11t0-11M107 108q4-5 0-10', ' opacity=".85"')}` }
  });
})(globalThis);
