BenchLabs.define('density', (kit, shell) => {
  const { gold, cyan, dark, shape, box, line, label, clip, vessel } = kit;
  const size = () => 5 * Math.cbrt(shell.c.volume / 100);
  return {
    meta: {
      tab: '密度',
      title: '浮くかな？ 沈むかな？',
      tip: '黄色のブロックを水へ運ぼう。密度は質量を体積で割った値だよ',
      metric: '密度',
      unit: 'g/cm³',
      pinMax: 16,
    },
    animationMs: 700,
    draw() {
      const { c, result, shown, progress, drag } = shell;
      const d = size(),
        ratio = result.value,
        t = progress;
      const end = ratio > 1 ? -10 + d / 2 : ratio === 1 ? -4 : 2 + d * (0.5 - ratio);
      const x = shown ? 5 : (drag?.x ?? -10),
        y = shown ? 7 + (end - 7) * t : (drag?.sy ?? 5);
      vessel(5, -10, 16, 15, 12);
      shape('box', x, y, 5, d, d, d, gold, 0.0);
      line(-3, 2, 13, 2, cyan, 0.16, 9, true);
      label(x, y, c.mass + ' g', dark);
      label(0, 12, c.volume + ' cm³ のブロック');
      label(0, -12.4, '水の密度を 1 g/cm³ とする', cyan);
      if (!shown && !drag) label(5, 7, '水へ ↓');
      if (shown && t === 1)
        label(4, 8, ratio < 1 ? '浮く' : ratio > 1 ? '沈む' : '水中で止まる', gold, true);
    },
    grips() {
      const { shown } = shell;
      return shown ? [] : [[-10, 5, size(), size()]];
    },
    select() {
      const { pin } = shell;
      {
        pin.step = 0.125;
        pin.value = 1;
      }
    },
    dragStart(x, y, index) {
      const { drag } = shell;
      drag.x = -10;
      drag.sy = 5;
    },
    drag(x, y) {
      const { drag, draw } = shell;
      drag.x = clip(x, -14, 14);
      drag.sy = clip(y, -9, 9);
      draw();
      return;
    },
    release() {
      const { drag, get } = shell;
      if (Math.abs(drag.x - 5) <= 8 && drag.sy <= 6) get('run').click();
    },
    detail() {
      const { result } = shell;
      return '　密度は' + result.waterRelation;
    },
  };
});
