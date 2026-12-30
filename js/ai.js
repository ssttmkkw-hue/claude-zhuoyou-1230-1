/* 对手指图。只接收 XZRules.seatView 给出的副本，看不到别人的勾选。
   mine 按把握从大到小排好，这里取还没揭开的第一张。按特征评分留到第 3 轮。 */
(function (root) {
  'use strict';
  const choosePoint = view => view.mine.find(card => !view.revealed.includes(card)) ?? null;
  root.XZAI = { choosePoint };
})(globalThis);
