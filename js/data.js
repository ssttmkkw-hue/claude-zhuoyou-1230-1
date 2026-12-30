/* 题库。cards 为九宫格从左到右、从上到下的图号。
   rivals 是三名对手预设的勾选，依次对应 seats 的第 2–4 席，每席按把握从大到小排。第 3 轮改为按特征计算。 */
(function (root) {
  'use strict';
  const cards = ['p01', 'p02', 'p03', 'p04', 'p05', 'p06', 'p07', 'p08', 'p09'];
  root.XZSeats = [
    { name: '你', mark: '你' },
    { name: '阿陶', mark: '陶' },
    { name: '小满', mark: '满' },
    { name: '老顾', mark: '顾' }
  ];
  root.XZTopics = [
    { word: '归途', cards, rivals: [['p03', 'p01', 'p08'], ['p04', 'p03', 'p01', 'p06'], ['p05', 'p01', 'p09']] },
    { word: '离开', cards, rivals: [['p05', 'p01', 'p07'], ['p07', 'p06', 'p02'], ['p05', 'p02', 'p09', 'p06']] },
    { word: '归途', cards, rivals: [['p01', 'p09', 'p03', 'p08', 'p04'], ['p03', 'p04'], ['p05', 'p06', 'p01']] },
    { word: '离开', cards, rivals: [['p05', 'p01'], ['p06', 'p07', 'p04', 'p02'], ['p02', 'p05', 'p09', 'p01', 'p06']] }
  ];
})(globalThis);
