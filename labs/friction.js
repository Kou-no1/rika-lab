BenchLabs.define('friction', (kit, shell) => {
  const { silver, gold, cyan, red, dark, fmt, box, line, arrow, label, clip } = kit;
  let slide = -10;
  return {
    meta: {
      tab: '摩擦',
      title: '引く力はどれくらい？',
      tip: '黄色の箱を右に引こう。一定の速さで動かすときの力を調べるよ',
      metric: '引く力',
      unit: 'N',
      pinMax: 2,
      pinStep: 0.01,
    },
    animationMs: 1250,
    draw() {
      const { c, result, shown, progress } = shell;
      const w = c.face === 'wide' ? 7 : 4,
        h = 28 / w;
      const x = shown ? Math.max(-9, slide) + (7 - Math.max(-9, slide)) * progress : slide;
      for (let j = -16; j <= 16; j += 1)
        box(j, -6, 0.9, 0.55 + c.surface * (j % 2 === 0 ? 2 : 0), silver);
      line(-16, -5.2, 16, -5.2, silver, 0.3);
      box(x, -5 + h / 2, w, h, gold, 2);
      label(x, -5 + h / 2, c.mass + ' g', dark);
      if (shown) {
        const span = 2 + result.value * 3;
        arrow(x, 4, x + span, 4, cyan);
        arrow(x, -8, x - span, -8, red);
        label(0, 7, '引く力 → ' + fmt(result.value) + ' N', cyan, true);
        label(0, -11, '← 摩擦力 ' + fmt(result.value) + ' N', '#ffaf99', true);
      } else label(0, -10, '箱を右へ →', gold);
      label(0, 11, '動摩擦係数 ' + c.surface);
    },
    grips() {
      const { c, shown } = shell;
      return [
        [
          shown ? 7 : slide,
          -5 + (c.face === 'wide' ? 2 : 3.5),
          c.face === 'wide' ? 7 : 4,
          c.face === 'wide' ? 4 : 7,
        ],
      ];
    },
    beforeReset() {
      const { drag } = shell;
      if (!drag) slide = -10;
    },
    drag(x, y) {
      const { shown, chosen, reset } = shell;
      slide = clip(x, -11, 7);
      reset(chosen && !shown);
    },
    release() {
      const { get } = shell;
      if (slide > 0) get('run').click();
    },
    detail() {
      return '　一定の速さで引く力と摩擦力の大きさは同じ';
    },
  };
});
