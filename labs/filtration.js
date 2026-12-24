BenchLabs.define('filtration', (kit, shell) => {
  const { silver, gold, cyan, box, disc, line, label, clip, vessel } = kit;
  return {
    meta: {
      tab: 'ろ過',
      title: '砂は何 g 残る？',
      tip: '砂と食塩水の容器をろうとの上へ運ぼう。粒と目の大きさは模式図だよ',
      metric: '残った砂',
      unit: 'g',
      pinMax: 20,
    },
    animationMs: 700,
    draw() {
      const { c, result, shown, progress, drag } = shell;
      const t = progress;
      vessel(3, -10, 13, 8, 6 * t);
      for (const s of [-1, 1]) line(3 + 8 * s, 5, 3 + s, -0.4, silver, 0.35);
      box(3, -0.9, 1.7, 1.4, silver);
      const gap = c.filter === 1 ? 1.7 : c.filter === 0.5 ? 0.85 : 0.35;
      for (let x = -2; x <= 8; x += gap) box(x, 3, 0.26, 0.8, gold, 3);
      line(-2, 3, 8, 3, gold, 0.13);
      label(3, -12.5, shown ? '下に出た砂 ' + result.passed + ' g' : '下のビーカー', cyan, shown);
      if (!shown) {
        const x = drag?.x ?? -11,
          y = drag?.sy ?? 7;
        if (!drag) label(4, 12, '食塩水と砂を注ごう');
        vessel(x, y - 3, 6, 6, 4);
        for (let i = 0; i < c.sand; i++)
          disc(x + ((i % 5) - 2), y - 2.5 + Math.floor(i / 5) * 0.59, 0.26, gold, 4);
        label(x, y + 4.6, c.sand + ' g の砂', gold);
        if (!drag) label(4, 7, '↓ ここへ');
      } else {
        if (t < 1) line(3, 11, 3, -9 + t * 6, cyan, 0.55, 2);
        for (let i = 0; i < c.sand; i++) {
          const u = clip(1.6 * t - i * 0.027, 0, 1),
            r = 0.17 + 0.21 * c.grain;
          const end = result.passed ? -9.4 : 3.65;
          const spread = result.passed ? 1.6 : 1.25;
          disc(
            3 + ((i % 5) - 2) * spread * (result.passed ? clip((u - 0.6) * 2.5, 0, 1) : u),
            10 + (end + Math.floor(i / 5) * r * 2 - 10) * u,
            r,
            gold,
            4,
          );
        }
        label(3, 12, '残った砂 ' + result.value + ' g', gold, true);
        label(3, 9, '食塩 10 g は水と通る', 'white', true);
      }
    },
    grips() {
      const { shown } = shell;
      return shown ? [] : [[-11, 7, 6, 6]];
    },
    select() {
      const { pin } = shell;
      {
        pin.step = 1;
        pin.value = 5;
      }
    },
    beforeReset() {
      const { c, pin } = shell;
      pin.max = c.sand;
    },
    dragStart(x, y, index) {
      const { drag } = shell;
      drag.x = -11;
      drag.sy = 7;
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
      if (Math.abs(drag.x - 3) <= 8 && drag.sy >= 2) get('run').click();
    },
    detail() {
      const { result } = shell;
      return '　通った砂 ' + result.passed + ' g ・ 食塩 10 g は水にとけたまま通る';
    },
  };
});
