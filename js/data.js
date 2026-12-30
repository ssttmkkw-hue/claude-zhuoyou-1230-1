/* 席位与词库。links 是词在三组标注里的关联项；
   十八张图平分成两半，两半对四个词都用 tools/vet.js 预审过。 */
(function (root) {
  'use strict';
  const list = s => s.split(' ');
  const word = (name, thing, mood, view) =>
    ({ word: name, links: { thing: list(thing), mood: list(mood), view: list(view) } });
  root.XZSeats = [
    { name: '你', mark: '你' },
    { name: '阿陶', mark: '陶' },
    { name: '小满', mark: '满' },
    { name: '老顾', mark: '顾' }
  ];
  root.XZWords = [
    word('归途', '列车 房子 灯 路', '温暖 思念', '伸向远处 留着空位'),
    word('离开', '列车 箱子 脚印 船', '自由 冷清', '伸出画外 伸向远处'),
    word('等待', '椅子 信 灯 花', '思念 期待', '留着空位 独在中央'),
    word('秘密', '钥匙 锁孔 信 门', '神秘 不安', '装在里面 遮住一部分')
  ];
  const half = [
    'p01 p02 p03 p04 p05 p06 p07 p11 p14',
    'p01 p02 p03 p04 p08 p10 p13 p14 p15',
    'p01 p02 p03 p05 p07 p09 p13 p15 p16',
    'p01 p02 p04 p05 p07 p08 p10 p12 p17'
  ].map(list);
  const all = Array.from({ length: 18 }, (_, i) => `p${String(i + 1).padStart(2, '0')}`);
  root.XZGrids = half.flatMap(a => [a, all.filter(c => !a.includes(c))]);
})(globalThis);
