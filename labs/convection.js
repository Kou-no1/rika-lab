BenchLabs.define('convection', (kit, shell) => {
  const { silver, gold, cyan, fmt, box, line, arrow, label, vessel, nearest, bead, waterColor } =
    kit;
  return {
    meta: {
      tab: '水の対流',
      title: '下の水は上がる？',
      tip: '上下の水をそれぞれ左右になぞって温度を変えよう',
      metric: '下からの対流',
      unit: '',
      pinMax: 1,
      pinStep: 1,
      predictions: ['起きにくい', '起きやすい'],
    },
    animationMs: 1250,
    draw() {
      const { c, result, shown, progress } = shell;
      vessel(0, -9, 24, 19, 0);
      for (const side of [1, -1]) {
        const t = side > 0 ? c.top : c.bottom,
          y = side * 4.5;
        box(0, y, 23.6, 8.9, waterColor(t));
        line(-10, y, 10, y, silver, 0.15);
        bead((t - 25) / 1.5, y);
        label(0, y + 2, t + '℃');
      }
      label(0, 12, '← 冷たく　温かく →');
      if (shown && result.unstable) {
        arrow(-5, -6, -5, 6, gold, 0.5);
        arrow(5, 6, 5, -6, cyan, 0.5);
        bead(-5, -5 + 9 * progress, gold, 1.2);
        bead(5, 5 - 9 * progress, cyan, 1.2);
      }
      label(
        0,
        -12,
        shown
          ? result.unstable
            ? '下の軽い水が上がる'
            : '上下の入れ替わりは起きにくい'
          : '上と下の温度を変えよう',
        'white', shown,
      );
    },
    grips() {
      const { c } = shell;
      return [
        [(c.top - 25) / 1.5, 4.5],
        [(c.bottom - 25) / 1.5, -4.5],
      ];
    },
    drag(x, y) {
      const { c, drag, reset } = shell;
      const key = drag.y > 0 ? 'top' : 'bottom';
      c[key] = nearest(key, 25 + x * 1.5);
      reset();
    },
    answer() {
      const { result, lab } = shell;
      return lab.predictions[Number(result.unstable)];
    },
    detail() {
      const { result } = shell;
      return '　上 ' + fmt(result.topDensity) + '、下 ' + fmt(result.bottomDensity) + ' kg/m³';
    },
  };
});
