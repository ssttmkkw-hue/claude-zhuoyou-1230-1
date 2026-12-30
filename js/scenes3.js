/* 图库第三册，p73–p108。画法与约束同 scenes.js：画布 160×200，不用 id，alt 只写看得见的东西。 */
(function (root) {
  'use strict';
  const stars = (c, ...at) => `<g fill="${c}">${at.map(([x, y, r = 1.8]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
  const at = (x, y, s, turn, art) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">${art}</g>`;
  const rain = (c, n = 26, low = 150) => `<path d="${Array.from({ length: n }, (_, i) => `M${(i * 47) % 168} ${(i * 37) % low}l-4 13`).join('')}" stroke="${c}" stroke-width="1.8" opacity=".75"/>`;
  const leaf = (x, y, s, c, turn = 0, vein = '#00000033') => at(x, y, s, turn, `<path d="M0 0Q-12-14 0-32Q12-14 0 0Z" fill="${c}"/><path d="M0 4V-24" stroke="${vein}" stroke-width="2"/>`);
  const flower = (x, y, r, c, d = '#ffd154') => `<g fill="${c}">${[0, 1, 2, 3, 4].map(i => `<circle cx="${(x + r * Math.sin(i * 1.2566)).toFixed(1)}" cy="${(y - r * Math.cos(i * 1.2566)).toFixed(1)}" r="${(r * .72).toFixed(1)}"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="${(r * .6).toFixed(1)}" fill="${d}"/>`;
  const cloud = (x, y, s, c) => at(x, y, s, 0, `<path d="M-22 8H22Q32 8 32 0Q32-9 22-9Q20-20 8-20Q-2-20-6-12Q-20-14-22-3Q-32-4-32 3Q-32 8-22 8Z" fill="${c}"/>`);
  const bird = (x, y, s, c, turn = 0) => at(x, y, s, turn, `<path d="M-16-7Q-6-9 0 0Q7-10 18-8Q8-3 3 5L10 8L0 7Q-7 0-16-7Z" fill="${c}"/>`);
  const butterfly = (x, y, s, c, d, turn = 0) => at(x, y, s, turn, `<path d="M0 0Q-6-16-18-14Q-22-2-2 2Q-16 4-12 14Q-4 16 0 4Q4 16 12 14Q16 4 2 2Q22-2 18-14Q6-16 0 0Z" fill="${c}"/><circle cx="-12" cy="-7" r="3" fill="${d}"/><circle cx="12" cy="-7" r="3" fill="${d}"/><path d="M0-6V9M0-6l-4-6M0-6l4-6" stroke="#2c1d2e" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);
  /* 大象朝右，原点在脚下正中 */
  const elephant = (x, y, s, c, d) => at(x, y, s, 0, `<path d="M-45-46Q-58-36-53-20" stroke="${d}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-47 0V-36Q-48-68-14-69Q6-71 18-62Q30-76 45-63Q55-52 51-34Q50-12 57-7Q61-4 65-11L71-7Q65 8 53 3Q42-4 40-22Q34-18 27-20V0H8V-16Q-8-12-25-16V0Z" fill="${c}"/><path d="M12-60Q-6-60-4-40Q0-22 17-27Q28-40 22-56Z" fill="${d}"/><circle cx="36" cy="-49" r="2.4" fill="#20202c"/><path d="M41-28Q48-20 57-25Q50-30 43-34Z" fill="#fff8e6"/><path d="M-43-4h12M12-4h12" stroke="${d}" stroke-width="3"/>`);
  /* 坐着的猫，原点在脚下正中 */
  const cat = (x, y, s, c, eyes = '') => at(x, y, s, 0, `<path d="M13-4Q32-2 29-20Q28-26 23-24" stroke="${c}" stroke-width="5.5" fill="none" stroke-linecap="round"/><path d="M-15 0Q-19-22-9-32Q-14-38-12-55L-4-49H6L14-55Q16-38 11-32Q20-22 16 0Z" fill="${c}"/>${eyes && `<g fill="${eyes}"><ellipse cx="-4.5" cy="-41" rx="2.2" ry="2.8"/><ellipse cx="6" cy="-41" rx="2.2" ry="2.8"/></g>`}`);

  Object.assign(root.XZScenes, {
    p73: { alt: '鸟笼的小门开着，笼里只剩一根羽毛，鸟正飞出窗外', art: `
      <rect width="160" height="200" fill="#f0bd8a"/><path d="M0 164H160V200H0Z" fill="#a9583f"/>
      <path d="M8 16H80V108H8Z" fill="#fff6e2"/><path d="M15 23H73V101H15Z" fill="#7cc5dc"/>${cloud(34, 84, .7, '#fff')}${cloud(66, 48, .4, '#dff2f6')}
      <path d="M44 23V101" stroke="#fff6e2" stroke-width="4"/><path d="M4 106H84V114H4Z" fill="#d98a5b"/>
      ${bird(38, 54, 1.35, '#e8483a', -14)}<path d="M66 66l10 7M62 78l9 9" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M112 0V46" stroke="#7b4a2c" stroke-width="3"/><circle cx="112" cy="50" r="5" fill="none" stroke="#7b4a2c" stroke-width="3"/>
      <path d="M74 150V94Q74 56 112 56T150 94V150Z" fill="#ffe3b0"/><path d="M74 150V94Q74 56 112 56T150 94V150M126 57V150M139 66V150M112 56V150M98 58V84M86 66V84M74 100H150" stroke="#b9772c" stroke-width="3.4" fill="none"/>
      <path d="M82 100H104V146H82Z" fill="#f0bd8a"/><path d="M82 100L58 108V156L82 146Z" fill="none" stroke="#b9772c" stroke-width="3.4"/><path d="M70 104V151" stroke="#b9772c" stroke-width="2.8"/>
      <path d="M68 148H156V160H68Z" fill="#8a4b2a"/><path d="M112 146Q124 128 140 130Q138 144 112 146Z" fill="#e8483a"/><path d="M112 146L134 134" stroke="#8a2f2a" stroke-width="1.8"/>` },

    p74: { alt: '砖墙破了一个大洞，洞外是阳光下的海和涌来的浪', art: `
      <rect width="160" height="200" fill="#8b4a48"/><path d="M0 22H160M0 44H160M0 66H160M0 88H160M0 110H160M0 132H160M0 154H160M30 0V22M84 0V22M138 0V22M10 22V44M64 22V44M118 22V44M36 44V66M140 44V66M14 66V88M150 66V88M30 88V110M138 88V110M12 110V132M150 110V132M34 132V154M90 132V154M136 132V154" stroke="#6b3438" stroke-width="3"/>
      <path d="M50 30L78 22L96 34L122 38L118 62L136 78L126 104L132 128L104 136L78 146L56 134L32 128L38 102L22 82L36 60L34 40Z" fill="#c47a62"/>
      <path d="M54 38L78 30L94 42L114 45L110 66L126 80L118 104L122 122L102 128L78 137L60 126L41 122L46 100L31 82L44 62L43 46Z" fill="#aee3ea"/><circle cx="66" cy="58" r="11" fill="#fff3c4"/>
      <path d="M40 92L31 82L36 76H124L126 80L118 104L122 122L102 128L78 137L60 126L41 122L46 100Z" fill="#2f93a6"/>
      <path d="M44 104Q58 78 82 86Q100 94 94 108Q88 98 80 104Q84 118 120 114L122 122L102 128L78 137L60 126L41 122Z" fill="#1d6d87"/><path d="M44 104Q58 78 82 86Q100 94 94 108Q88 98 80 104" stroke="#fff" stroke-width="4.6" fill="none" stroke-linecap="round"/>
      <path d="M0 162H160V200H0Z" fill="#54303a"/><path d="M52 162H110L132 200H28Z" fill="#c98b63"/>
      <path d="M20 170l18-10l10 12l-12 9zM60 176l12-8l14 6l-6 10zM112 172l16-10l14 10l-10 10zM96 188l8-5l8 4l-5 6z" fill="#a85c50"/>` },

    p75: { alt: '一头大象站着，脚上系着细绳，绳子拴在很小的木桩上', art: `
      <rect width="160" height="200" fill="#8595a8"/><path d="M0 104Q50 84 90 100T160 92V200H0Z" fill="#6d7f8f"/><path d="M0 150Q80 136 160 152V200H0Z" fill="#a3a28c"/>
      <circle cx="28" cy="34" r="14" fill="#d8dee4"/>
      <ellipse cx="66" cy="168" rx="62" ry="8" fill="#7d7d6c"/>${elephant(62, 166, 1.24, '#4d5b72', '#3a465b')}
      <path d="M22 158q8 4 14 0" stroke="#e6cf9a" stroke-width="4" fill="none"/><path d="M86 160q8 4 12 0" stroke="#e6cf9a" stroke-width="4" fill="none"/><path d="M97 161Q112 178 134 176" stroke="#e6cf9a" stroke-width="2.6" fill="none"/>
      <path d="M130 170H139V188L134 192L130 188Z" fill="#7a4b34"/><ellipse cx="134.5" cy="170" rx="5" ry="2.4" fill="#d9aa77"/>
      <path d="M12 186l3-9l3 9M110 194l3-10l3 10M148 184l3-8l3 8" stroke="#6b705c" stroke-width="2.6" fill="none"/>` },

    p76: { alt: '月夜的高塔，窗口垂下一条打结的布绳，一直落到塔下', art: `
      <rect width="160" height="200" fill="#2b2f5c"/><circle cx="36" cy="44" r="22" fill="#ffe7a6"/><circle cx="29" cy="38" r="4" fill="#ecca80"/><circle cx="42" cy="52" r="5" fill="#ecca80"/>${stars('#ffe7a6', [12, 90], [60, 18, 2.2], [16, 14, 1.6], [48, 112, 1.6], [150, 70])}
      <path d="M0 170Q24 150 52 166T160 158V200H0Z" fill="#1d3a45"/>
      <path d="M74 60H136V184H70Z" fill="#8a7f96"/><path d="M112 60H136V184H116Z" fill="#6c627c"/><path d="M64 44H76V54H88V44H100V54H112V44H124V54H134V44H146V66H64Z" fill="#9d92a8"/>
      <path d="M76 84h14M118 98h14M76 138h12M118 150h14M120 74h12M76 166h14M116 124h10" stroke="#5a5169" stroke-width="3" stroke-linecap="round"/>
      <path d="M90 112V92Q90 80 102 80T114 92V112Z" fill="#ffc23d"/><path d="M102 80V112M90 98H114" stroke="#5a3a40" stroke-width="2.6"/><path d="M86 110H118V117H86Z" fill="#5a5169"/>
      <g stroke-width="8" fill="none" stroke-linecap="round"><path d="M102 110Q106 120 101 128" stroke="#fff3da"/><path d="M101 128Q96 138 102 146" stroke="#e8708a"/><path d="M102 146Q108 156 101 164" stroke="#fff3da"/><path d="M101 164Q94 174 84 182" stroke="#5fb0c4"/></g>
      <g fill="#2b2f5c"><circle cx="101" cy="128" r="2.6"/><circle cx="102" cy="146" r="2.6"/><circle cx="101" cy="164" r="2.6"/></g>
      <path d="M0 188Q14 172 30 184Q44 170 60 186Q80 178 96 190Q124 174 160 186V200H0Z" fill="#2f6455"/>` },

    p77: { alt: '雪地里一行脚印走到半路，变成一只只鸟飞上天', art: `
      <rect width="160" height="200" fill="#bcd6e6"/><circle cx="38" cy="40" r="20" fill="#fff4d2"/><path d="M0 100L30 78L58 98L98 70L160 104V130H0Z" fill="#8fb0c8"/><path d="M98 70L112 78L102 84L94 78L83 82Z" fill="#fff"/>
      <path d="M0 112Q80 92 160 116V200H0Z" fill="#f4f8fb"/><path d="M0 150Q40 136 76 150" stroke="#d6e3ec" stroke-width="4" fill="none"/>
      <g fill="#7f9fb5"><ellipse cx="44" cy="190" rx="6" ry="9.5" transform="rotate(14 44 190)"/><ellipse cx="64" cy="178" rx="5.5" ry="8.6" transform="rotate(14 64 178)"/><ellipse cx="58" cy="160" rx="5" ry="7.6" transform="rotate(18 58 160)"/><ellipse cx="76" cy="150" rx="4.5" ry="6.8" transform="rotate(22 76 150)"/><ellipse cx="74" cy="136" rx="4" ry="6" transform="rotate(26 74 136)"/></g>
      ${bird(92, 124, .62, '#5d7f99', -20)}${bird(88, 104, .8, '#41637f', -24)}${bird(112, 90, .95, '#2f4d69', -20)}${bird(98, 62, 1.1, '#24405a', -22)}${bird(130, 48, 1.35, '#1b344c', -20)}
      <path d="M18 146V122M18 146l-7-12M18 140l7-10M144 158V136M144 156l7-10" stroke="#6a8296" stroke-width="3" stroke-linecap="round"/>` },

    p78: { alt: '一把茶壶做成的房子，开着门窗，壶嘴冒着热气，门前有花', art: `
      <rect width="160" height="200" fill="#ffdf9e"/><circle cx="82" cy="84" r="72" fill="#ffeec4"/><path d="M0 158Q80 140 160 158V200H0Z" fill="#7fb865"/>
      <path d="M22 66Q12 54 22 44T20 22M34 62Q26 52 34 42" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M42 130Q22 122 26 92L14 78L38 74Q38 100 52 104Z" fill="#c9443a"/><path d="M124 86Q152 80 150 108Q148 134 118 138" stroke="#c9443a" stroke-width="9" fill="none"/>
      <path d="M36 122Q36 74 82 74T128 122Q128 164 104 168H60Q36 164 36 122Z" fill="#e8584a"/><path d="M46 88Q58 74 82 74T118 88Q100 96 82 96T46 88Z" fill="#fff1d8"/><path d="M52 80Q58 58 82 58T112 80Q82 90 52 80Z" fill="#c9443a"/><circle cx="82" cy="53" r="7.5" fill="#ffc23d"/>
      <path d="M70 168V132Q70 118 83 118T96 132V168Z" fill="#7a3a2c"/><path d="M96 168V132Q96 124 92 120L108 128V172Z" fill="#a8553a"/><circle cx="54" cy="122" r="10" fill="#ffe08a" stroke="#fff1d8" stroke-width="4"/><path d="M54 112V132M44 122H64" stroke="#fff1d8" stroke-width="2.6"/><circle cx="117" cy="112" r="7" fill="#ffe08a" stroke="#fff1d8" stroke-width="3.4"/>
      <path d="M70 168H98L108 200H60Z" fill="#f3d9a4"/><path d="M26 192V174M44 196V182M128 194V178M146 188V170" stroke="#3f7a45" stroke-width="3"/>${flower(26, 170, 6, '#ff8fa3')}${flower(44, 180, 5, '#fff')}${flower(128, 176, 6, '#fff')}${flower(146, 168, 5.5, '#ff8fa3')}` },

    p79: { alt: '大象背上驮着一间亮灯的小屋，屋顶冒着炊烟，走在黄昏里', art: `
      <rect width="160" height="200" fill="#e98a5b"/><path d="M0 0H160V60Q80 90 0 60Z" fill="#c9605a"/><circle cx="118" cy="98" r="28" fill="#ffd98a"/><path d="M0 142Q40 118 84 136T160 128V200H0Z" fill="#a9583f"/><path d="M0 172H160V200H0Z" fill="#7d3f3a"/>
      ${stars('#ffe7a6', [16, 18], [96, 14, 2.2], [130, 34], [20, 60, 1.6])}
      ${elephant(68, 180, 1.14, '#6a6f9c', '#4e527c')}
      <path d="M22 106Q48 92 80 104L84 122Q50 112 18 124Z" fill="#ffc23d"/><path d="M20 118Q50 108 83 117" stroke="#d9543f" stroke-width="4" fill="none"/>
      <path d="M28 62H72V104H28Z" fill="#fff1d8"/><path d="M20 66L50 34L80 66Z" fill="#8e3a52"/><path d="M60 38H68V54L60 48Z" fill="#8e3a52"/><path d="M34 72h13v13H34zM54 72h12v32H54z" fill="#ffb52e"/><path d="M40.5 72v13M34 78.500h13" stroke="#fff1d8" stroke-width="2"/>
      <path d="M64 34Q58 26 66 20T64 6" stroke="#ffe3cf" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M76 110V160M86 112V160M76 122h10M76 134h10M76 146h10" stroke="#fff1d8" stroke-width="2.8" stroke-linecap="round"/>` },

    p80: { alt: '两栋楼的窗户面对面，中间的绳子上晾着衣服，一边窗口有猫，一边窗口有人招手', art: `
      <rect width="160" height="200" fill="#9fd8dc"/>${cloud(80, 40, .7, '#fff')}<path d="M0 0H52V200H0Z" fill="#e8895c"/><path d="M108 0H160V200H108Z" fill="#f2c45e"/><path d="M46 0H52V200H46ZM108 0H114V200H108Z" fill="#00000022"/>
      <path d="M52 176H108V200H52Z" fill="#6b8f8a"/>
      <g fill="#5b3a4a"><path d="M8 62H42V108H8ZM118 62H152V108H118ZM10 142H40V182H10ZM120 142H150V182H120ZM10 6H40V32H10ZM120 6H150V32H120Z"/></g><path d="M10 142H40V182H10ZM120 6H150V32H120Z" fill="#ffe08a"/>
      <path d="M4 108H48V115H4ZM112 108H156V115H112ZM6 182H44V188H6ZM116 182H154V188H116ZM6 32H44V38H6ZM116 32H154V38H116Z" fill="#fff1d8"/>
      ${cat(24, 108, .72, '#f7f0e6', '#2c1d2e')}
      <circle cx="136" cy="84" r="9" fill="#f6d5b4"/><path d="M126 84Q126 73 137 73T147 86Q138 78 126 84Z" fill="#43241c"/><path d="M124 108Q124 94 136 94T149 108Z" fill="#d8483c"/><path d="M126 102L116 88" stroke="#d8483c" stroke-width="5" stroke-linecap="round"/><circle cx="114" cy="85" r="4" fill="#f6d5b4"/>
      <path d="M42 112Q80 128 118 112M40 134Q80 150 120 134" stroke="#5b3a4a" stroke-width="2.4" fill="none"/>
      <path d="M56 117l6 2h6l5 3l-3 6l-3-1v15H57V126l-4 0z" fill="#fff"/><path d="M78 122h14v20l-5-1l-2-12l-3 12h-5z" fill="#3c6fa8"/><path d="M97 119h10v18H97z" fill="#e8708a"/><path d="M62 143h12v14H62zM84 144l10-1l2 16q-8 3-14 0z" fill="#fff1d8"/>` },

    p81: { alt: '一堵墙的两边各靠着一只猫，墙头垂下的花伸向两边', art: `
      <path d="M0 0H80V200H0Z" fill="#f6c77d"/><path d="M80 0H160V200H80Z" fill="#46558c"/><circle cx="30" cy="38" r="15" fill="#fff0b8"/><path d="M134 62A15 15 0 1 0 143 86A12 12 0 1 1 134 62Z" fill="#f4f0d2"/>${stars('#f4f0d2', [106, 50], [150, 46, 1.6], [146, 112], [112, 100, 1.6])}
      <path d="M0 170H80V200H0Z" fill="#a8b25c"/><path d="M80 170H160V200H80Z" fill="#2f4a5e"/>
      <path d="M68 40H92V184H68Z" fill="#c97a5c"/><path d="M80 40H92V184H80Z" fill="#8a4c50"/><path d="M68 62H92M68 84H92M68 106H92M68 128H92M68 150H92M68 170H92" stroke="#6b3438" stroke-width="2.6"/><path d="M62 32H98V42H62Z" fill="#e0a07a"/>
      <path d="M80 34Q50 26 46 56M80 34Q108 24 114 60M70 32Q60 40 60 66M92 32Q100 42 100 72" stroke="#3f7a45" stroke-width="3.4" fill="none"/>${flower(46, 60, 5.5, '#e8543f')}${flower(60, 72, 5, '#fff')}${flower(114, 64, 5.5, '#ff9db0')}${flower(100, 77, 5, '#fff')}${flower(80, 30, 6, '#e8543f')}
      <g transform="matrix(-1 0 0 1 94 0)">${cat(48, 184, 1.15, '#4a3030', '#ffd154')}</g>${cat(114, 184, 1.15, '#e9edf4', '#46558c')}
      <path d="M8 178l4-10l3 10M22 194l3-9l4 9M130 196l4-10l3 10M148 180l3-9l4 9" stroke="#00000044" stroke-width="2.6" fill="none"/>` },

    p82: { alt: '盒盖掀开一条缝，里面透出亮光，一只猫凑过去看', art: `
      <rect width="160" height="200" fill="#3a2c56"/><path d="M0 152H160V200H0Z" fill="#54407a"/><path d="M62 104L12 20L150 8L148 96Z" fill="#ffd154" opacity=".22"/><path d="M72 104L52 24L118 14L140 98Z" fill="#ffe894" opacity=".3"/>
      ${stars('#fff3c0', [70, 40, 2.6], [96, 28, 2.2], [88, 66, 3], [116, 52, 2.4], [60, 72, 2], [122, 78, 2.6], [104, 84, 2])}
      <path d="M60 116H150V178H60Z" fill="#d9543f"/><path d="M124 116H150V178H124Z" fill="#b03d38"/><path d="M56 108H154V122H56Z" fill="#fff0a8"/>
      <path d="M56 106L146 78L156 94L62 116Z" fill="#e8694f"/><path d="M56 106L146 78L149 83L58 111Z" fill="#ff9070"/><path d="M92 122H106V178H92Z" fill="#ffc23d"/>
      ${cat(36, 184, 1.42, '#1d1730', '#ffe894')}<path d="M22 124L10 118M22 129L9 130M52 124L62 120M52 129L62 131" stroke="#8a78b0" stroke-width="1.8" stroke-linecap="round"/><path d="M50 158Q60 150 66 140" stroke="#1d1730" stroke-width="8" stroke-linecap="round"/>` },

    p83: { alt: '放大镜对着一片草叶，镜中露出一座亮灯的小房子', art: `
      <rect width="160" height="200" fill="#1f5a48"/>${leaf(14, 90, 2.4, '#2f7f5c', -24)}${leaf(150, 80, 2.3, '#2f7f5c', 26)}${leaf(24, 206, 2.8, '#37906a', -30)}${leaf(78, 212, 1.6, '#2f7f5c', 4)}${leaf(62, 26, 1.4, '#37906a', 60)}${leaf(8, 160, 1.9, '#4aa57a', 34)}
      <path d="M116 132L148 182" stroke="#5b2e24" stroke-width="17" stroke-linecap="round"/><path d="M114 128L122 141" stroke="#ffc23d" stroke-width="17"/>
      <circle cx="76" cy="84" r="60" fill="#d99a35"/><circle cx="76" cy="84" r="51" fill="#c4ecd0"/>
      <path d="M27 98Q76 82 125 98A51 51 0 0 1 27 98Z" fill="#62b56c"/>
      <path d="M56 70H98V112H56Z" fill="#fff1d8"/><path d="M48 74L77 42L106 74Z" fill="#e8543f"/><path d="M88 46H96V62L88 54Z" fill="#a8453a"/><path d="M72 112V92Q72 85 79 85T86 92V112Z" fill="#8a4b2a"/><path d="M59 78h10v11H59zM87 78h9v11h-9z" fill="#ffb52e"/>
      <path d="M76 112Q84 122 74 134" stroke="#f3e0ae" stroke-width="8" fill="none"/><path d="M44 120Q34 90 46 62M112 122Q122 98 112 72" stroke="#2f8f5c" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M38 62Q46 44 62 39" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="42" cy="172" rx="8" ry="6.5" fill="#e8483a"/><path d="M42 166V178" stroke="#20202c" stroke-width="2"/><circle cx="51" cy="172" r="3.6" fill="#20202c"/>` },

    p84: { alt: '黑暗走廊尽头的门开了一条缝，光照出一只猫，影子拖得很长', art: `
      <rect width="160" height="200" fill="#231f38"/><path d="M0 0L46 22V118L0 200ZM160 0L114 22V118L160 200Z" fill="#2f2a4b"/><path d="M46 118H114L160 200H0Z" fill="#1a1729"/><path d="M0 0L46 22H114L160 0Z" fill="#191628"/>
      <path d="M52 32H108V118H52Z" fill="#4e3f5e"/><path d="M58 38H102V118H58Z" fill="#ffdf8a"/><path d="M76 38L104 34V122L76 118Z" fill="#6b4a5c"/><path d="M82 48L98 46V72L82 72ZM82 80L98 81V110L82 107Z" fill="#573b4c"/><circle cx="81" cy="80" r="2.8" fill="#ffc23d"/>
      <path d="M58 118H76L72 200H14Z" fill="#ffdf8a" opacity=".55"/>
      ${cat(62, 142, .74, '#120f1f')}<path d="M52 142H72L60 200H26Z" fill="#120f1f" opacity=".85"/><path d="M26 200l4-14l10 6l12-3l8 11z" fill="#120f1f"/>
      <path d="M12 60L30 64V94L12 98ZM148 60L130 64V94L148 98Z" fill="#231f38" stroke="#4e3f5e" stroke-width="2.6"/>` },

    p85: { alt: '河上漂着一片大叶子，小人坐在上面用树枝划水，河流弯向远处', art: `
      <rect width="160" height="200" fill="#bfe3c4"/><circle cx="46" cy="34" r="16" fill="#fff6cf"/><path d="M0 74L36 44L70 70L112 38L160 72V100H0Z" fill="#7dba94"/><path d="M0 82Q80 66 160 82V200H0Z" fill="#4f9a66"/>
      <path d="M92 78Q62 90 96 104Q134 120 40 144Q0 156 0 170V200H160V164Q140 146 146 128Q148 106 118 98Q92 90 104 78Z" fill="#3b9fb5"/><path d="M98 84Q86 90 104 98M126 112Q128 122 104 132" stroke="#a5dbe2" stroke-width="2.6" fill="none"/>
      <path d="M20 160Q34 134 78 138Q116 138 146 128Q136 170 92 178Q42 186 20 160Z" fill="#2b7f98"/>
      <path d="M14 152Q34 122 80 128Q116 130 150 112Q140 160 94 168Q44 176 14 152Z" fill="#9ccf4e"/><path d="M14 152Q70 156 150 112M58 153L48 134M58 153L56 168M92 144L84 129M92 144L98 164M120 131L116 122M120 131L128 146" stroke="#5f8f2c" stroke-width="3" fill="none"/><path d="M150 112Q154 106 152 100" stroke="#5f8f2c" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M62 146Q60 116 74 114T88 144Z" fill="#e8543f"/><circle cx="74" cy="103" r="10" fill="#f6d5b4"/><path d="M62 101Q64 90 75 90T87 101Z" fill="#ffc23d"/><path d="M58 101H90" stroke="#d99a35" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M50 96L34 184" stroke="#6b4630" stroke-width="4" stroke-linecap="round"/><path d="M68 124L48 122M72 132L46 138" stroke="#f6d5b4" stroke-width="5" stroke-linecap="round"/><path d="M34 184q-10 2-14 8M36 188q10 2 18 0" stroke="#d3f0ee" stroke-width="2.6" fill="none"/>` },

    p86: { alt: '叶子上的毛虫看着镜子，镜子里是一只展翅的蝴蝶', art: `
      <rect width="160" height="200" fill="#c9b4e0"/><path d="M0 0H160V60Q80 90 0 60Z" fill="#dccbee"/>
      <ellipse cx="98" cy="82" rx="52" ry="68" fill="#c9923e"/><ellipse cx="98" cy="82" rx="44" ry="60" fill="#e8f6f4"/><path d="M58 64Q68 34 92 26M62 78Q64 68 68 60" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>
      ${butterfly(98, 80, 1.95, '#f0803a', '#fff3c0', 6)}
      <path d="M76 146L64 176H132L120 146Z" fill="#a8733a"/>
      <path d="M0 160Q36 138 84 158Q120 172 156 160Q134 192 76 192Q24 192 0 176Z" fill="#4f9a4f"/><path d="M0 168Q70 172 156 160M44 166L34 150M44 167L38 186M84 168L80 157M84 169L86 190" stroke="#2f6f3a" stroke-width="3" fill="none"/>
      <g fill="#b5d94c" stroke="#7fa32c" stroke-width="2.4"><circle cx="12" cy="156" r="11"/><circle cx="25" cy="147" r="11.5"/><circle cx="38" cy="150" r="11.5"/><circle cx="50" cy="142" r="12"/></g><circle cx="58" cy="128" r="13.5" fill="#cde860" stroke="#7fa32c" stroke-width="2.4"/><circle cx="62" cy="125" r="2.6" fill="#2c1d2e"/><path d="M60 133q5 3 8-1M52 116l-5-10M61 115l2-11" stroke="#2c1d2e" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="46" cy="104" r="3" fill="#e8543f"/><circle cx="64" cy="102" r="3" fill="#e8543f"/>` },

    p87: { alt: '一棵树，左半边长满绿叶，右半边光秃秃的，叶子落了一地', art: `
      <path d="M0 0H80V200H0Z" fill="#bfe3e6"/><path d="M80 0H160V200H80Z" fill="#a9a6ad"/><path d="M0 160Q40 150 80 156V200H0Z" fill="#7fb865"/><path d="M80 156Q120 150 160 162V200H80Z" fill="#8d8078"/>
      <path d="M80 110Q100 100 112 74M80 92Q92 76 92 46M96 100Q124 98 140 82M108 82L128 60M92 60L108 38M124 95L146 104M92 68L80 46M112 74L108 58" stroke="#54433f" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M70 176Q74 140 70 104H92Q88 140 94 176Z" fill="#6b4a3c"/><path d="M80 104H92Q88 140 94 176H80Z" fill="#54433f"/>
      <path d="M80 22Q58 12 46 30Q22 28 24 52Q4 62 14 84Q12 108 38 108Q54 124 80 112Z" fill="#3f9a5c"/><path d="M80 36Q64 30 56 44Q38 44 42 62Q28 72 40 84Q46 98 62 92Q72 100 80 94Z" fill="#62bb70"/><circle cx="34" cy="66" r="4.5" fill="#e8483a"/><circle cx="60" cy="58" r="4.5" fill="#e8483a"/><circle cx="50" cy="92" r="4.5" fill="#e8483a"/>
      ${leaf(112, 134, .5, '#c9783c', 130)}${leaf(140, 126, .46, '#b5603a', 60)}${leaf(106, 182, .6, '#c9783c', 80)}${leaf(130, 176, .6, '#b5603a', 110)}${leaf(150, 190, .55, '#c9783c', 70)}${leaf(122, 194, .55, '#a8553a', 100)}
      ${flower(20, 178, 5, '#fff')}${flower(44, 186, 5, '#ff9db0')}` },

    p88: { alt: '木桥断在冰冷的河上，两截桥头隔着空隙，对岸没有人', art: `
      <rect width="160" height="200" fill="#9db1c4"/><path d="M0 66L34 34L66 62L104 28L160 70V100H0Z" fill="#7b92aa"/><path d="M104 28L120 42L108 48L94 40ZM34 34L46 45L36 50L26 43Z" fill="#eef4f8"/>
      <path d="M0 88H160V200H0Z" fill="#dde8ee"/><path d="M40 88H120L148 200H12Z" fill="#3f6d8c"/><path d="M54 104l14-4l10 6l-12 6zM88 124l18-5l10 9l-16 6zM44 168l22-8l16 11l-20 9zM96 178l18-6l14 10l-18 8z" fill="#cfe0ea"/>
      <path d="M0 122L58 128L52 138L60 146L0 144Z" fill="#8a5a3c"/><path d="M160 118L108 126L114 134L104 144L160 142Z" fill="#8a5a3c"/><path d="M0 144L60 146L56 152L0 151ZM160 142L104 144L108 150L160 149Z" fill="#54362a"/>
      <path d="M14 123V144M30 125V145M46 127V145M146 120V142M130 122V143M118 125V143" stroke="#54362a" stroke-width="2.4"/>
      <path d="M6 122V96M40 126V100M154 118V92M124 123V98" stroke="#6b4433" stroke-width="5.5" stroke-linecap="round"/><path d="M0 100Q22 108 40 102Q52 112 54 130M160 96Q140 106 124 100Q112 108 112 124" stroke="#e0cfa8" stroke-width="2.8" fill="none"/>
      <path d="M22 150V176M40 151V170M138 149V174M122 150V168" stroke="#54362a" stroke-width="6"/><path d="M76 146l12 5l-2 5l-13-4zM84 158l9-6l3 4l-8 6z" fill="#8a5a3c"/>` },

    p89: { alt: '两座山头上各站着一个小孩，用一根长线连着的纸杯通话', art: `
      <rect width="160" height="200" fill="#8fd3df"/><circle cx="82" cy="40" r="17" fill="#fff3c4"/>${cloud(82, 120, 1, '#fff')}${cloud(56, 142, .7, '#e3f4f7')}${cloud(112, 146, .8, '#e3f4f7')}
      <path d="M0 200V108Q26 88 50 108Q56 150 78 200Z" fill="#e8895c"/><path d="M0 200V128Q24 112 38 130Q44 160 58 200Z" fill="#d06e4a"/><path d="M160 200V98Q132 84 112 102Q108 150 84 200Z" fill="#5fae6e"/><path d="M160 200V122Q138 110 126 126Q120 164 106 200Z" fill="#478f5a"/>
      <path d="M46 78Q82 100 116 72" stroke="#5b3a4a" stroke-width="2.6" fill="none"/>
      <path d="M12 102L16 78H32L36 102Z" fill="#3c6fa8"/><circle cx="24" cy="66" r="12" fill="#f6d5b4"/><path d="M12 66Q11 52 25 52T37 62Q26 60 12 66Z" fill="#43241c"/><path d="M36 70L48 73L47 83L36 80Z" fill="#fff"/><path d="M28 86L40 80" stroke="#3c6fa8" stroke-width="5.5" stroke-linecap="round"/><path d="M19 102v8M30 102v8" stroke="#43241c" stroke-width="5"/>
      <path d="M124 96L129 70H145L150 96Z" fill="#e8543f"/><circle cx="137" cy="58" r="12" fill="#d9a57c"/><path d="M125 56Q124 44 138 44T150 60L152 74L145 68Q148 58 142 52Q134 54 125 56Z" fill="#2c1d2e"/><path d="M125 62L114 66L116 76L126 72Z" fill="#fff"/><path d="M132 78L121 74" stroke="#e8543f" stroke-width="5.5" stroke-linecap="round"/><path d="M131 96v8M143 96v8" stroke="#2c1d2e" stroke-width="5"/>
      ${bird(66, 66, .5, '#4a7f94')}${bird(98, 62, .42, '#4a7f94')}` },

    p90: { alt: '夜雨里亮着灯的电话亭，听筒垂在半空，里面没有人', art: `
      <rect width="160" height="200" fill="#22344c"/><path d="M0 60H26V150H0ZM30 84H44V150H30ZM128 70H160V150H128Z" fill="#1a293d"/><path d="M0 148H160V200H0Z" fill="#2c4059"/>
      <path d="M46 34L20 160H132L108 34Z" fill="#ffd154" opacity=".12"/><ellipse cx="78" cy="184" rx="58" ry="11" fill="#d99a5c" opacity=".55"/>
      <path d="M42 34H114V184H42Z" fill="#c23f38"/><path d="M38 24H118V38H38Z" fill="#a03038"/><path d="M48 16H108V26H48Z" fill="#c23f38"/><path d="M52 27H104V34H52Z" fill="#fff0b8"/>
      <path d="M50 46H106V164H50Z" fill="#ffe08a"/>
      <path d="M62 62H86V96H62Z" fill="#3a3048"/><path d="M66 68H82V74H66Z" fill="#cfd8dc"/><g fill="#cfd8dc"><circle cx="68" cy="81" r="2"/><circle cx="74" cy="81" r="2"/><circle cx="80" cy="81" r="2"/><circle cx="68" cy="88" r="2"/><circle cx="74" cy="88" r="2"/><circle cx="80" cy="88" r="2"/></g>
      <path d="M86 90Q100 98 92 108Q86 116 92 126" stroke="#3a3048" stroke-width="2.8" fill="none"/>${at(93, 136, 1, 14, '<path d="M-5-13Q8-14 6 0Q8 14-5 13V6Q0 6 0 0T-5-6Z" fill="#3a3048"/>')}
      <path d="M78 46V164M50 104H106M50 146H106" stroke="#c23f38" stroke-width="2.6" opacity=".55"/>
      ${rain('#a9c4d8', 26, 150)}<path d="M16 178h14M126 190h18M8 192h10M140 172h12" stroke="#7d9ab5" stroke-width="2.4" stroke-linecap="round"/>` },

    p91: { alt: '一条由黑白琴键铺成的路，穿过田野通向太阳', art: `
      <rect width="160" height="200" fill="#ffc987"/><circle cx="82" cy="72" r="34" fill="#fff0b8"/><circle cx="82" cy="72" r="24" fill="#ffe07a"/><path d="M8 34H52M112 26H150M4 48H34" stroke="#ffe0b5" stroke-width="6" stroke-linecap="round"/>
      <path d="M0 82L30 66L56 80L112 80L136 60L160 76V110H0Z" fill="#c96f7a"/><path d="M0 88Q80 74 160 88V200H0Z" fill="#6fae6a"/><path d="M0 110Q30 100 66 104L20 200H0ZM160 110Q130 100 96 104L142 200H160Z" fill="#58975c"/>
      <path d="M74 82H90L150 200H12Z" fill="#fffaf0"/>
      <path d="M73.3 87H92.500M71 96H97M68 107H102.700M63.5 121H110M58 139H119M50 163H131" stroke="#8d7f86" stroke-width="2.2"/>
      <path d="M71 94.500H84V97.500H70ZM67.6 105H84V109H66.600ZM63 118.500H85V124H61.500ZM56.5 136H86V143H54ZM48.5 159H88V168H45Z" fill="#2c1d2e"/><path d="M36 191H90V200H32Z" fill="#2c1d2e"/>
      <path d="M26 128V104L42 100V122" stroke="#43241c" stroke-width="3" fill="none"/><ellipse cx="22" cy="129" rx="5.5" ry="4" fill="#43241c"/><ellipse cx="38" cy="123" rx="5.5" ry="4" fill="#43241c"/><path d="M136 144V118Q146 122 144 132" stroke="#43241c" stroke-width="3" fill="none"/><ellipse cx="132" cy="145" rx="5.5" ry="4" fill="#43241c"/>` },

    p92: { alt: '立式钢琴打开了盖，里面长出许多花，蝴蝶在上面飞', art: `
      <rect width="160" height="200" fill="#f9d8c4"/><path d="M0 170H160V200H0Z" fill="#c9785a"/><circle cx="76" cy="66" r="58" fill="#fdeadb"/>
      <g stroke="#3f8f55" stroke-width="4" fill="none" stroke-linecap="round"><path d="M44 104Q40 70 26 54M62 104Q62 60 56 34M82 104Q86 70 88 50M100 104Q106 74 122 62M116 104Q128 92 142 92"/></g>
      ${leaf(38, 82, .8, '#58a86b', -58)}${leaf(62, 72, .8, '#58a86b', 52)}${leaf(86, 80, .8, '#58a86b', -48)}${leaf(106, 86, .8, '#58a86b', 66)}
      ${flower(26, 50, 9, '#e8543f')}${flower(56, 30, 11, '#ffb52e', '#8a4b2a')}${flower(88, 46, 10, '#d85f9c')}${flower(122, 60, 9, '#fff')}${flower(142, 92, 7, '#e8543f')}
      ${butterfly(100, 22, .6, '#5f7fd0', '#fff', 16)}${butterfly(28, 22, .5, '#f0803a', '#fff', -16)}
      <path d="M22 98H138V108H22Z" fill="#3f2438"/><path d="M26 106H134V186H26Z" fill="#6b3350"/><path d="M34 112H126V130H34Z" fill="#7f4060"/>
      <path d="M16 136H144V150H16Z" fill="#fffaf0"/><path d="M28 136V150M40 136V150M52 136V150M64 136V150M76 136V150M88 136V150M100 136V150M112 136V150M124 136V150M134 136V150" stroke="#8d7f86" stroke-width="1.6"/><path d="M25 136h6v8h-6zM37 136h6v8h-6zM61 136h6v8h-6zM73 136h6v8h-6zM85 136h6v8h-6zM109 136h6v8h-6zM121 136h6v8h-6z" fill="#2c1d2e"/>
      <path d="M14 150H146V157H14Z" fill="#3f2438"/><path d="M18 157h9v35h-9zM133 157h9v35h-9z" fill="#3f2438"/><path d="M66 184h10M84 184h10" stroke="#ffc23d" stroke-width="4" stroke-linecap="round"/>` },

    p93: { alt: '旧钢琴被藤缠住，缺了几个琴键，琴凳倒在一边', art: `
      <rect width="160" height="200" fill="#76837f"/><path d="M0 0H40V150H0Z" fill="#6a7773"/><path d="M46 14H96V66H46Z" fill="#a5b5b2"/><path d="M71 14V66M46 40H96" stroke="#5a6663" stroke-width="4"/><path d="M80 14L70 30L84 40L74 52" stroke="#5a6663" stroke-width="1.8" fill="none"/><path d="M0 158H160V200H0Z" fill="#5b5550"/>
      <path d="M22 84H140V94H22Z" fill="#3a3230"/><path d="M26 92H136V178H26Z" fill="#5a4a44"/><path d="M34 98H128V118H34Z" fill="#4d3f3a"/>
      <path d="M16 126H146V140H16Z" fill="#d6cfb8"/><path d="M28 126V140M40 126V140M52 126V140M64 126V140M76 126V140M88 126V140M100 126V140M112 126V140M124 126V140M136 126V140" stroke="#8a8272" stroke-width="1.6"/><path d="M41 126H51V140H41ZM89 126H99V140H89ZM101 126H111V140H101Z" fill="#26201f"/><path d="M25 126h6v8h-6zM61 126h6v8h-6zM73 126h6v8h-6zM121 126h6v8h-6z" fill="#26201f"/>
      <path d="M14 140H148V147H14Z" fill="#3a3230"/><path d="M18 147h9v38h-9zM135 147h9v38h-9z" fill="#3a3230"/>
      <g stroke="#3f6b4c" stroke-width="4.5" fill="none" stroke-linecap="round"><path d="M10 200Q0 150 22 120Q40 96 30 70Q26 50 38 34"/><path d="M22 120Q60 104 84 122Q104 136 130 112Q146 96 138 70"/><path d="M84 122Q72 150 86 178M120 118Q140 150 128 170"/></g>
      ${leaf(28, 72, .62, '#5b9a68', -70)}${leaf(36, 42, .62, '#6fae78', 40)}${leaf(24, 108, .7, '#6fae78', 70)}${leaf(10, 146, .7, '#5b9a68', -40)}${leaf(52, 110, .7, '#6fae78', 10)}${leaf(80, 120, .7, '#5b9a68', -26)}${leaf(106, 128, .7, '#6fae78', 160)}${leaf(134, 104, .7, '#5b9a68', 60)}${leaf(139, 76, .62, '#6fae78', -16)}${leaf(77, 146, .66, '#6fae78', -80)}${leaf(84, 172, .66, '#5b9a68', 100)}${leaf(132, 150, .66, '#6fae78', 70)}
      ${at(98, 184, 1, -8, '<path d="M-24-7H24V3H-24Z" fill="#8a4c50"/><path d="M-20 3L-28 12M20 3L26 13M-20-7L-30-15M20-7L30-15" stroke="#3a3230" stroke-width="4" stroke-linecap="round"/>')}` },

    p94: { alt: '裂开的大蛋壳里，藏着一片有山和太阳的小世界', art: `
      <rect width="160" height="200" fill="#3f3a70"/><circle cx="80" cy="96" r="74" fill="#575092"/>${stars('#ffe7a6', [16, 24, 2.2], [48, 12], [142, 58], [12, 130], [150, 140, 2.2], [26, 62, 1.6])}
      <path d="M0 176Q80 158 160 176V200H0Z" fill="#2b2752"/>
      <path d="M80 16Q134 34 134 112Q134 180 80 182T26 112Q26 34 80 16Z" fill="#fff6e2"/><path d="M104 28Q134 56 134 112Q134 180 80 182Q118 160 116 100Q116 54 104 28Z" fill="#e6d3bc"/>
      <path d="M78 42L88 56L102 50L106 70L118 78L110 94L118 112L106 124L104 142L88 140L76 152L64 140L48 144L48 126L36 116L46 100L38 82L52 74L52 56L68 58Z" fill="#9fdcea"/>
      <circle cx="66" cy="80" r="12" fill="#ffc23d"/>
      <path d="M46 100L62 88L80 106L96 76L114 104L118 112L106 124L104 142L88 140L76 152L64 140L48 144L48 126L36 116Z" fill="#6d82ab"/><path d="M96 76L106 92L97 97L88 90Z" fill="#fff"/>
      <path d="M40 118Q78 104 115 114L106 124L104 142L88 140L76 152L64 140L48 144L48 126Z" fill="#5fae6e"/><path d="M80 112Q70 122 80 130T76 150" stroke="#cdeef4" stroke-width="5" fill="none"/>
      <path d="M58 118l5-12l5 12zM94 124l5-13l5 13z" fill="#2f7f55"/><path d="M118 78l8-6M36 116l-7 5M78 42l-2-12" stroke="#b39b84" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M16 178l12-10l8 8l-10 8zM128 184l8-10l12 6l-8 8z" fill="#fff6e2"/>` },

    p95: { alt: '树枝上的鸟巢里有三枚蛋，中间那枚大些，戴着一顶小礼帽', art: `
      <rect width="160" height="200" fill="#8ed0c4"/><circle cx="80" cy="86" r="66" fill="#b5e3d6"/>
      <path d="M0 176Q60 156 160 170V186Q60 172 0 194Z" fill="#6b4630"/><path d="M130 172Q148 150 160 146" stroke="#6b4630" stroke-width="8" fill="none"/>${leaf(18, 172, 1, '#4f9a5c', -40)}${leaf(146, 154, 1, '#4f9a5c', -10)}${leaf(150, 180, 1, '#5fae6e', 130)}${leaf(30, 186, .9, '#5fae6e', 200)}
      <ellipse cx="50" cy="118" rx="19" ry="25" fill="#f7e3c0" transform="rotate(-14 50 118)"/><ellipse cx="112" cy="118" rx="19" ry="25" fill="#f7e3c0" transform="rotate(14 112 118)"/>
      <g fill="#c99a6a"><circle cx="44" cy="108" r="2.6"/><circle cx="54" cy="116" r="2.2"/><circle cx="116" cy="106" r="2.6"/><circle cx="108" cy="116" r="2.2"/></g>
      <ellipse cx="81" cy="106" rx="25" ry="33" fill="#ff9d8a"/><path d="M57 98Q81 110 105 98M56 112Q81 124 106 112" stroke="#fff3da" stroke-width="5" fill="none"/>
      <path d="M66 44H98V74H66Z" fill="#2c2740"/><path d="M66 64H98V73H66Z" fill="#ffc23d"/><path d="M54 72Q81 82 108 72" stroke="#2c2740" stroke-width="6.5" fill="none" stroke-linecap="round"/><path d="M98 60Q112 50 108 38Q98 44 98 60Z" fill="#e8483a"/>
      <path d="M22 130Q80 146 140 130Q136 176 80 178Q26 176 22 130Z" fill="#a8733a"/><path d="M26 140Q80 158 136 138M30 152Q80 168 130 150M40 164Q80 176 120 162M18 128L44 142M144 126L112 144M58 148L72 170M104 148L90 172M34 146L52 168M126 146L112 166" stroke="#7a4b24" stroke-width="3" fill="none" stroke-linecap="round"/>
      ${stars('#fff', [26, 50, 2.6], [44, 28, 2.2], [128, 88, 2.2], [22, 84, 2])}` },

    p96: { alt: '大风吹走了一顶草帽，帽子在空旷的公路上方飞远', art: `
      <rect width="160" height="200" fill="#c9d3c0"/><path d="M0 104Q40 90 84 102T160 98V200H0Z" fill="#c4a65a"/><path d="M0 128Q40 116 70 118L30 200H0ZM160 124Q126 114 100 118L146 200H160Z" fill="#a98a44"/>
      <path d="M78 101H90L136 200H34Z" fill="#6f747a"/><path d="M84 106V112M84 120V130M85 140V154M85 168V190" stroke="#f3e6cf" stroke-width="3.6"/>
      <path d="M0 40Q36 26 58 40T84 30M4 76Q40 64 66 78Q88 88 96 74Q100 62 88 64M96 20Q120 10 150 22" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>
      ${at(66, 54, 1.3, -24, '<ellipse rx="33" ry="10" fill="#e0b252"/><path d="M-18-1Q-18-22 0-22T18-1Q0 7-18-1Z" fill="#f2cb6c"/><path d="M-18-6Q0 3 18-6L18 0Q0 8-18 0Z" fill="#c23f38"/><path d="M16-2Q28 4 34 16L27 14L24 20Q20 8 13 3Z" fill="#c23f38"/>')}
      <ellipse cx="84" cy="150" rx="20" ry="5" fill="#4b5056"/>
      <path d="M8 196Q12 172 28 164M18 198Q22 180 36 174M148 196Q146 170 158 160M138 198Q138 180 152 172M6 134Q10 122 20 118M146 126Q148 116 158 112" stroke="#8a6d30" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M132 98V62M120 68H146" stroke="#6b5a48" stroke-width="3.4"/><path d="M0 84Q80 66 132 68L160 72" stroke="#6b5a48" stroke-width="1.6" fill="none"/>` },

    p97: { alt: '柏油路裂开，一棵小芽顶起一大块路面', art: `
      <rect width="160" height="200" fill="#f6d9a0"/><circle cx="46" cy="44" r="20" fill="#fff6d6"/><path d="M0 74H24V54H44V82H66V62H92V80H118V46H142V70H160V110H0Z" fill="#d9a77a"/><path d="M0 98H160V200H0Z" fill="#6d747c"/><path d="M0 98H160V106H0Z" fill="#8b929a"/>
      <path d="M14 114H44M66 114H94M118 114H148" stroke="#f3e6cf" stroke-width="4"/>
      <path d="M30 168L50 142L78 134L112 144L134 168L112 188L74 194L44 186Z" fill="#3a2f30"/><path d="M44 168L64 156L98 156L120 170L98 184L62 184Z" fill="#5b4033"/>
      <path d="M88 134L144 104L158 128L112 154Z" fill="#8b929a"/><path d="M88 134L112 154L112 164L86 143ZM112 154L158 128V138L112 164Z" fill="#4b5158"/><path d="M118 124l22-11" stroke="#f3e6cf" stroke-width="4"/>
      <path d="M30 168L8 176M44 186L30 198M134 168L156 180M74 194L70 200M50 142L34 128" stroke="#3a2f30" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M82 172Q74 142 84 112Q88 96 80 78" stroke="#4f9a3c" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M80 80Q42 82 34 48Q74 42 80 80Z" fill="#7cc04a"/><path d="M80 80Q86 40 122 46Q118 82 80 80Z" fill="#a4d85c"/><path d="M80 80Q60 70 48 58M80 80Q94 64 108 56" stroke="#4f9a3c" stroke-width="2.8" fill="none"/>
      <path d="M22 156l8-5l7 6l-9 5zM126 186l9-4l6 6l-10 4z" fill="#8b929a"/>` },

    p98: { alt: '一道巨浪高高卷起，浪前有一条很小的帆船', art: `
      <rect width="160" height="200" fill="#e6d9bd"/><path d="M0 28Q50 12 90 26T160 20V0H0Z" fill="#b9b3a8"/><circle cx="128" cy="62" r="13" fill="#e8694f"/>
      <path d="M0 200V60Q14 18 64 16Q116 18 124 62Q104 44 84 58Q64 76 78 110Q96 148 160 146V200Z" fill="#1f5f82"/><path d="M0 200V96Q18 44 60 40Q46 70 58 110Q76 158 160 164V200Z" fill="#17486a"/>
      <path d="M22 200Q4 120 44 60M52 200Q26 130 54 78M90 200Q58 170 56 130" stroke="#5fa5c4" stroke-width="3.6" fill="none"/>
      <path d="M0 60Q14 18 64 16Q116 18 124 62Q104 44 84 58" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/><g fill="#fff"><circle cx="122" cy="64" r="8"/><circle cx="108" cy="54" r="9"/><circle cx="94" cy="56" r="8"/><circle cx="82" cy="64" r="7"/><circle cx="126" cy="80" r="3.6"/><circle cx="110" cy="74" r="4"/><circle cx="96" cy="78" r="3.4"/><circle cx="118" cy="94" r="2.6"/><circle cx="100" cy="94" r="2.6"/></g>
      ${at(120, 146, 1, 9, '<path d="M-20-6H20Q17 8 8 8H-9Q-17 7-20-6Z" fill="#c23f38"/><path d="M0-6V-42" stroke="#43241c" stroke-width="3"/><path d="M-3-38V-10H-18Q-15-26-3-38Z" fill="#fff"/><path d="M3-40Q17-28 17-10H3Z" fill="#fff3da"/>')}
      <path d="M70 158q12-9 22 0t22 0t22 0t24-2" stroke="#cfe6ee" stroke-width="3.6" fill="none"/><path d="M40 182q14-8 26 0t26 0t26 0t30-2" stroke="#3b7fa0" stroke-width="3.6" fill="none"/>` },

    p99: { alt: '大山盖着花被子躺在床上睡觉，头顶有月亮', art: `
      <rect width="160" height="200" fill="#36407a"/><path d="M48 24A20 20 0 1 0 60 56A16 16 0 1 1 48 24Z" fill="#ffe7a6"/>${stars('#ffe7a6', [12, 22, 2.2], [76, 18], [18, 78, 1.6], [104, 30, 2.2], [144, 62], [128, 16, 1.6])}
      <path d="M8 92Q8 82 16 82T24 92V190H8ZM136 92Q136 82 144 82T152 92V190H136Z" fill="#8a5a3c"/><path d="M18 100H142V150H18Z" fill="#a8733a"/>
      <path d="M26 126Q26 108 50 108H112Q134 108 134 126V146H26Z" fill="#fff6e2"/>
      <path d="M24 152L62 76L84 50L104 78L138 152Z" fill="#6f8f86"/><path d="M84 50L104 78L138 152H96Q108 100 84 50Z" fill="#587a74"/><path d="M84 50L99 71L91 80L82 72L72 82L66 71Z" fill="#fff"/>
      <path d="M62 106q6 5 12 0M88 106q6 5 12 0" stroke="#26303c" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M77 118q5 5 10 0" stroke="#26303c" stroke-width="2.8" fill="none" stroke-linecap="round"/><circle cx="60" cy="114" r="4.5" fill="#e89a8a"/><circle cx="104" cy="114" r="4.5" fill="#e89a8a"/>
      <path d="M12 142Q44 124 80 136T148 140V194H12Z" fill="#e8694f"/><path d="M12 142Q44 124 80 136T148 140V152Q116 146 80 148T12 154Z" fill="#fff1d8"/><path d="M12 172Q46 160 80 170T148 172M46 150V192M80 150V194M114 150V194" stroke="#c94a3c" stroke-width="2.6" fill="none"/>
      ${flower(30, 178, 4.5, '#ffd98a', '#c94a3c')}${flower(63, 160, 4.5, '#ffd98a', '#c94a3c')}${flower(97, 182, 4.5, '#ffd98a', '#c94a3c')}${flower(131, 162, 4.5, '#ffd98a', '#c94a3c')}
      <path d="M112 72h9l-9 10h9M126 52h12l-12 13h12" stroke="#ffe7a6" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` },

    p100: { alt: '细雨里，一只旧靴子装满泥土，长出一棵小苗', art: `
      <rect width="160" height="200" fill="#a9cfc6"/><circle cx="76" cy="84" r="62" fill="#c6e2da"/><path d="M0 160Q80 144 160 160V200H0Z" fill="#7d9f6a"/><ellipse cx="86" cy="184" rx="66" ry="9" fill="#5f8350"/>
      ${rain('#5f97a0', 20, 140)}
      <path d="M46 86H96V134Q100 146 122 150Q142 154 142 172V180H46Z" fill="#b8643c"/><path d="M46 86H62V180H46Z" fill="#96492e"/><path d="M42 178H146V188H42Z" fill="#4b2a24"/><path d="M42 80H100V94H42Z" fill="#d98a5b"/><ellipse cx="71" cy="80" rx="28" ry="7" fill="#4b3328"/>
      <path d="M84 108L104 104M84 120L104 116M86 132L106 130M94 142L112 138" stroke="#fff1d8" stroke-width="3.6" stroke-linecap="round"/><path d="M118 164q12-4 22 4" stroke="#96492e" stroke-width="3" fill="none"/>
      <path d="M70 80Q68 58 74 34" stroke="#3f8f45" stroke-width="5.5" fill="none" stroke-linecap="round"/><path d="M71 60Q40 62 30 36Q64 32 71 60Z" fill="#5fae4e"/><path d="M72 48Q80 20 110 26Q104 52 72 48Z" fill="#86c95a"/><path d="M74 36Q64 22 74 8Q86 22 74 36Z" fill="#a4d85c"/><path d="M71 60Q54 54 42 44M72 48Q86 42 98 34" stroke="#2f7f3c" stroke-width="2.4" fill="none"/>
      <path d="M20 184q-2-10 4-16q4 9-4 16zM150 172q-3-10 3-15q5 8-3 15z" fill="#4f7a44"/>` },

    p101: { alt: '公园长椅上靠着一把没人拿的红伞，地上落满叶子', art: `
      <rect width="160" height="200" fill="#c7bba4"/><path d="M0 92Q50 80 100 90T160 86V200H0Z" fill="#a89a7c"/><path d="M18 0H34V104H18ZM132 0H142V96H132Z" fill="#7a6a5c"/><path d="M34 26L58 8M18 44L2 30M132 40L112 24" stroke="#7a6a5c" stroke-width="5" stroke-linecap="round"/><path d="M0 146H160V200H0Z" fill="#8f8066"/>
      <path d="M16 84H146V94H16ZM16 100H146V110H16Z" fill="#8a5434"/><path d="M12 128H150V138H12Z" fill="#a8683f"/><path d="M12 138H150V143H12Z" fill="#6b3f28"/><path d="M26 80V172M136 80V172" stroke="#3a3436" stroke-width="6"/><path d="M18 172H36M128 172H146" stroke="#3a3436" stroke-width="5" stroke-linecap="round"/>
      ${at(96, 134, 1, 24, '<path d="M0 0V-12" stroke="#43241c" stroke-width="4"/><path d="M0-6L-11-66Q0-74 11-66Z" fill="#d8392f"/><path d="M0-6L-3-69H3Z" fill="#a82a28"/><path d="M-9-34Q0-28 9-34" stroke="#fff1d8" stroke-width="3" fill="none"/><path d="M0-70V-86Q0-94-8-94T-15-86" stroke="#43241c" stroke-width="4.5" fill="none" stroke-linecap="round"/>')}
      ${leaf(46, 132, .55, '#d98a3c', 70)}${leaf(66, 60, .6, '#c9603a', 130)}${leaf(100, 24, .55, '#d98a3c', 40)}${leaf(20, 190, .7, '#c9603a', 60)}${leaf(60, 178, .7, '#d98a3c', 100)}${leaf(76, 194, .7, '#b5502f', 70)}${leaf(110, 186, .7, '#d98a3c', 110)}${leaf(148, 194, .7, '#c9603a', 60)}${leaf(94, 164, .55, '#b5502f', 80)}${leaf(48, 160, .5, '#c9603a', 120)}` },

    p102: { alt: '墙上的旧钟被藤蔓盖住了大半，看不清指针指着几点', art: `
      <rect width="160" height="200" fill="#77808c"/><path d="M0 34H160M0 70H160M0 106H160M0 142H160M0 178H160M40 0V34M120 0V34M80 34V70M20 70V106M136 70V106M60 142V178M118 142V178M30 178V200" stroke="#656e7a" stroke-width="3"/>
      <circle cx="80" cy="94" r="60" fill="#4a3f42"/><circle cx="80" cy="94" r="50" fill="#e9e0c8"/><path d="M80 50V58M80 130V138M36 94H44M116 94H124M58 56L62 63M102 56L98 63M42 72L49 76M118 72L111 76" stroke="#4a3f42" stroke-width="4" stroke-linecap="round"/><path d="M80 94L60 78M80 94L92 126" stroke="#2c2428" stroke-width="5" stroke-linecap="round"/><circle cx="80" cy="94" r="5" fill="#2c2428"/>
      <g stroke="#2f5a42" stroke-width="5" fill="none" stroke-linecap="round"><path d="M150 200Q160 150 132 128Q100 106 104 70Q108 44 88 28"/><path d="M132 128Q100 140 72 116Q50 100 28 112Q10 122 8 148"/><path d="M104 200Q92 166 104 136Q112 120 92 100"/><path d="M72 116Q58 142 66 168"/></g>
      ${[[92, 34, -40, '#5b9a68'], [104, 56, 60, '#6fae78'], [106, 78, -60, '#4c8a5c'], [116, 104, 50, '#6fae78'], [98, 104, -30, '#5b9a68'], [92, 122, 100, '#6fae78'], [112, 134, -10, '#4c8a5c'], [78, 120, 20, '#5b9a68'], [62, 108, -20, '#6fae78'], [46, 104, 20, '#4c8a5c'], [32, 110, -40, '#6fae78'], [12, 132, 60, '#5b9a68'], [66, 140, -70, '#4c8a5c'], [64, 160, 80, '#6fae78'], [100, 156, -60, '#5b9a68'], [98, 178, 70, '#6fae78'], [140, 136, 40, '#5b9a68'], [152, 160, -60, '#6fae78'], [150, 184, 60, '#4c8a5c'], [84, 104, -90, '#6fae78'], [124, 122, -50, '#6fae78'], [104, 92, 80, '#5b9a68']].map(([x, y, r, c]) => leaf(x, y, .84, c, r)).join('')}` },

    p103: { alt: '一张床漂在夜晚的海面上，有人盖着被子睡得正香', art: `
      <rect width="160" height="200" fill="#28407a"/><circle cx="48" cy="44" r="25" fill="#fff0c0"/><circle cx="40" cy="38" r="5" fill="#ecd596"/><circle cx="56" cy="54" r="4" fill="#ecd596"/>${stars('#fff', [12, 20], [92, 22, 2.2], [120, 58, 1.6], [16, 84, 1.6], [146, 88, 2]) }
      <path d="M0 108H160V200H0Z" fill="#1f6d8c"/><path d="M26 116h44M34 124h28" stroke="#fff0c0" stroke-width="3" opacity=".7" stroke-linecap="round"/>
      ${at(82, 134, 1, -4, '<path d="M-64-46Q-64-56-56-56T-48-46V22H-64ZM52-24Q52-32 59-32T66-24V22H52Z" fill="#a8683f"/><path d="M-56-40H-48V10H-56Z" fill="#c98a5a"/><path d="M-50-8H56V18H-50Z" fill="#fff6e2"/><path d="M-48-14Q-46-26-32-26T-14-14V-6H-48Z" fill="#fff"/><circle cx="-24" cy="-20" r="11" fill="#f6d5b4"/><path d="M-35-22Q-34-34-22-33T-13-22Q-24-28-35-22Z" fill="#43241c"/><path d="M-26-18q3 3 6 0" stroke="#43241c" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-14-8Q0-30 26-22T58-6V14H-14Z" fill="#e8694f"/><path d="M-14-8Q-10-16-4-20L0 14H-14Z" fill="#fff1d8"/><path d="M12-24L16 14M34-21L38 14" stroke="#c94a3c" stroke-width="3"/>')}
      <path d="M0 154Q12 142 24 154T48 154T72 154T96 154T120 154T144 154T168 154V200H0Z" fill="#17567a"/><path d="M0 154Q12 142 24 154T48 154T72 154T96 154T120 154T144 154T168 154" stroke="#d3f0f4" stroke-width="3.6" fill="none"/><path d="M14 176q10-7 20 0t20 0M92 184q10-7 20 0t20 0" stroke="#4d93b0" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <path d="M110 40h9l-9 10h9M124 22h11l-11 12h11" stroke="#fff0c0" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` },

    p104: { alt: '两棵树之间挂着吊床，猫四脚朝天睡在里面', art: `
      <rect width="160" height="200" fill="#ffe3a0"/><circle cx="80" cy="66" r="26" fill="#fff6d6"/><path d="M0 128Q80 108 160 128V200H0Z" fill="#8fbf5c"/><path d="M0 162Q80 146 160 162V200H0Z" fill="#6ea648"/>
      <path d="M12 186Q20 120 14 40H34Q30 120 40 186ZM120 186Q130 120 126 40H146Q142 120 150 186Z" fill="#8a5434"/>
      <path d="M0 62Q-4 20 26 8Q58 6 58 34Q56 60 34 60Q18 76 0 62Z" fill="#3f8f55"/><path d="M160 62Q164 20 134 8Q102 6 102 34Q104 60 126 60Q142 76 160 62Z" fill="#4fa562"/><circle cx="18" cy="34" r="4" fill="#e8543f"/><circle cx="42" cy="26" r="4" fill="#e8543f"/><circle cx="124" cy="30" r="4" fill="#ffc23d"/><circle cx="146" cy="44" r="4" fill="#ffc23d"/>
      <path d="M58 122Q56 100 74 104Q96 98 106 122Q104 142 80 142T58 122Z" fill="#e8895c"/><path d="M78 104l2 14M88 104l0 14" stroke="#b9603a" stroke-width="3"/><circle cx="58" cy="116" r="14" fill="#e8895c"/><path d="M46 110L40 98L54 103ZM60 103L68 94L70 108Z" fill="#e8895c"/><path d="M50 116q3 3 6 0M61 115q3 3 6 0" stroke="#43241c" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M57 121l3 0l-1.5 2z" fill="#43241c"/>
      <path d="M74 106L70 92M98 108L106 94" stroke="#e8895c" stroke-width="7" stroke-linecap="round"/><path d="M104 124Q124 124 122 144" stroke="#e8895c" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M30 98Q46 156 80 158T130 98L118 116Q104 134 80 134T42 116Z" fill="#fff1d8"/><path d="M40 116Q58 146 80 146T120 116" stroke="#3b9fb5" stroke-width="6" fill="none"/><path d="M24 92L34 106M136 92L126 106" stroke="#fff1d8" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="80" cy="180" rx="38" ry="6" fill="#558a38"/>${flower(20, 192, 4.5, '#fff')}${flower(138, 194, 4.5, '#fff')}${flower(58, 192, 4, '#ff9db0')}` },

    p105: { alt: '月光照进房间，窗下的床空着，被子掀开一角', art: `
      <rect width="160" height="200" fill="#4a5a78"/><path d="M0 150H160V200H0Z" fill="#38445c"/>
      <path d="M34 12H106V84H34Z" fill="#8494ac"/><path d="M41 19H99V77H41Z" fill="#1d2b48"/><circle cx="60" cy="42" r="12" fill="#eef2f0"/>${stars('#eef2f0', [84, 32], [90, 60, 1.6], [48, 66, 1.6])}<path d="M70 19V77M41 50H99" stroke="#8494ac" stroke-width="3.6"/><path d="M28 84H112V90H28Z" fill="#97a7be"/>
      <path d="M41 90H99L142 150H52Z" fill="#cfdbe6" opacity=".22"/>
      <path d="M8 90Q8 80 16 80T24 90V186H8Z" fill="#2b2f42"/><path d="M142 122Q142 114 149 114T156 122V186H142Z" fill="#2b2f42"/><path d="M22 136H146V168H22Z" fill="#dfe6ee"/><path d="M22 160H146V174H22Z" fill="#2b2f42"/>
      <path d="M26 134Q24 118 44 116T64 132Q46 142 26 134Z" fill="#fff"/><path d="M36 126Q46 132 56 125" stroke="#c0cad6" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M78 136Q82 122 100 126L146 132V178Q120 190 92 180Q96 156 78 136Z" fill="#6f86b0"/><path d="M78 136Q104 128 112 152Q100 158 92 180Q96 156 78 136Z" fill="#a9bbd6"/><path d="M122 132Q126 158 120 184" stroke="#5a709a" stroke-width="3" fill="none"/>
      <path d="M44 190q9-5 18 0q-2 6-9 6t-9-6zM68 194q9-5 18 0q-2 5-9 5t-9-5z" fill="#97a7be"/>` },

    p106: { alt: '五根电线横过屋顶上空，鸟高高低低停在上面', art: `
      <rect width="160" height="200" fill="#ffb894"/><circle cx="40" cy="126" r="24" fill="#fff0b8"/>${cloud(120, 24, .7, '#ffd6bd')}${cloud(26, 22, .5, '#ffd6bd')}
      <path d="M0 40Q80 54 160 36M0 58Q80 72 160 54M0 76Q80 90 160 72M0 94Q80 108 160 90M0 112Q80 126 160 108" stroke="#4b2f4a" stroke-width="2.6" fill="none"/>
      <path d="M144 200V20M132 34H158M134 86H156" stroke="#4b2f4a" stroke-width="5" stroke-linecap="round"/>
      ${[[22, 97], [44, 82], [64, 66], [84, 103], [104, 48], [122, 77]].map(([x, y], i) => at(x, y, 1.12, 0, `<path d="M-10-9Q-8-18 1-18Q4-24 10-22L16-19L11-16Q12-4 1-2Q-8-1-18 6Q-16-4-10-9Z" fill="${['#2f2640', '#c23f38', '#2f2640', '#2f2640', '#33708a', '#2f2640'][i]}"/><circle cx="8" cy="-18" r="1.5" fill="#fff"/><path d="M-1-3V3M4-3V3" stroke="#4b2f4a" stroke-width="1.8"/>`)).join('')}
      <path d="M0 200V164L30 140L60 164V200Z" fill="#8e3a52"/><path d="M8 170H52V200H8Z" fill="#d9715a"/><path d="M56 200V172L94 146L132 172V200Z" fill="#6b2f4a"/><path d="M66 176H122V200H66Z" fill="#e8895c"/><path d="M20 176h11v14H20zM78 182h12v14H78zM100 182h12v14h-12z" fill="#ffe08a"/><path d="M106 146H116V164L106 156Z" fill="#6b2f4a"/>` },

    p107: { alt: '小提琴像船一样漂在河上，有人坐在上面用琴弓划水，水里有倒影', art: `
      <rect width="160" height="200" fill="#6f7fae"/><circle cx="42" cy="40" r="18" fill="#ffe9c0"/><path d="M0 76Q30 54 62 74T124 66T160 74V104H0Z" fill="#4b5a88"/><path d="M0 96H160V200H0Z" fill="#33507a"/><path d="M28 104H58M34 112H54" stroke="#ffe9c0" stroke-width="2.8" stroke-linecap="round" opacity=".7"/>
      <g opacity=".4" transform="matrix(1 0 0 -1 0 290)"><path d="M14 132Q10 112 30 112Q44 112 50 120Q58 124 66 118Q78 108 94 114Q104 122 104 132Q104 144 90 148Q76 152 66 144Q58 138 50 143Q42 152 28 150Q14 146 14 132Z" fill="#e8a05c"/><path d="M96 127H142V137H96Z" fill="#e8a05c"/></g>
      <path d="M12 134Q8 112 30 112Q44 112 50 120Q58 124 66 118Q78 108 94 114Q106 122 106 134Q104 150 88 152Q74 152 66 146Q58 141 50 146Q42 154 28 153Q14 150 12 134Z" fill="#8a3f24"/><path d="M12 130Q8 108 30 108Q44 108 50 116Q58 120 66 114Q78 104 94 110Q106 118 106 130Q104 144 88 146Q74 146 66 140Q58 135 50 140Q42 148 28 147Q14 144 12 130Z" fill="#d9783c"/>
      <path d="M62 124H138V133H62Z" fill="#2c1d2e"/><path d="M138 121H146Q156 120 154 129Q152 138 144 134H138Z" fill="#8a3f24"/><path d="M141 116v7M148 115v7M141 134v7M148 134v7" stroke="#2c1d2e" stroke-width="3.4" stroke-linecap="round"/><path d="M22 127H138M22 130H138" stroke="#ffe9c0" stroke-width="1.2"/><path d="M44 121V137" stroke="#ffe9c0" stroke-width="3.6"/><path d="M48 115q6 4 2 9M48 143q6-4 2-9" stroke="#2c1d2e" stroke-width="2.4" fill="none"/>
      <path d="M68 126L73 96H90L96 126Z" fill="#e8d25c"/><circle cx="82" cy="84" r="11" fill="#f6d5b4"/><path d="M70 84Q70 71 83 71T94 85Q84 78 70 84Z" fill="#43241c"/><path d="M76 104L60 108M88 102L66 98" stroke="#e8d25c" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M66 82L46 184" stroke="#5b2e24" stroke-width="4" stroke-linecap="round"/><path d="M61 86L41 180" stroke="#fff6e2" stroke-width="1.8"/><path d="M28 172q9-6 17 0t17 0M104 168q9-6 17 0t17 0M96 188q9-6 17 0" stroke="#8fb0d0" stroke-width="2.8" fill="none" stroke-linecap="round"/>` },

    p108: { alt: '一把倒过来的伞接满了雨水，纸船漂在伞里', art: `
      <rect width="160" height="200" fill="#8fb8d0"/><path d="M0 120L24 100V84H48V104L70 92V120L100 106V78H126V112L160 96V200H0Z" fill="#7aa3bd"/><path d="M0 160H160V200H0Z" fill="#5c7f96"/><ellipse cx="78" cy="182" rx="62" ry="9" fill="#4b6c82"/>
      ${rain('#e3f1f7', 26, 150)}
      <path d="M80 176V54" stroke="#6b3f28" stroke-width="5"/><path d="M80 56V34Q80 22 69 22T58 34" stroke="#6b3f28" stroke-width="6.5" fill="none" stroke-linecap="round"/>
      <path d="M10 96Q80 78 150 96Q142 164 80 178Q18 164 10 96Z" fill="#ffc23d"/><path d="M10 96Q80 78 150 96Q80 116 10 96Z" fill="#b8842a"/><path d="M18 98Q80 84 142 98Q80 112 18 98Z" fill="#4fb3d0"/>
      <path d="M44 103Q50 150 80 178Q18 164 10 96Q26 102 44 103ZM116 103Q110 150 80 178Q142 164 150 96Q134 102 116 103Z" fill="#e8543f"/><path d="M80 178V186" stroke="#6b3f28" stroke-width="5" stroke-linecap="round"/>
      ${at(112, 94, 1.1, 4, '<path d="M-25-13L-12 2H14L26-13L10-9L0-30L-10-9Z" fill="#fff"/><path d="M0-30L10-9L0 2L-10-9Z" fill="#dbe6ec"/>')}
      <path d="M80 66V96" stroke="#6b3f28" stroke-width="5"/><path d="M30 98q8-4 15 0t15 0" stroke="#d3f0f4" stroke-width="2.6" fill="none"/>
      <path d="M20 190h16M118 192h20M66 196h14" stroke="#a9cbdc" stroke-width="2.6" stroke-linecap="round"/>` }
  });
})(globalThis);
