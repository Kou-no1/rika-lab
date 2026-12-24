BenchLabs.define('condensation', (kit, shell) => {
  const { cyan, fmt, label, vessel, nearest, bead, thermometer } = kit;
  return {
    meta: {
      tab: '結露',
      title: 'コップに水滴がつく？',
      tip: '温度計でコップの表面温度を変えよう',
      metric: '水滴',
      unit: '',
      pinMax: 1,
      pinStep: 1,
      predictions: ['つかない', 'つく'],
    },
    animationMs: 1250,
    draw() {
      const { c, result, shown, progress } = shell;
      vessel(-3, -8, 14, 14, 9);
      thermometer(12, (c.surface - 17.5) / 1.5, c.surface);
      label(-4, 11, '室温 ' + c.air + '℃ ・ 湿度 ' + c.humidity + '%');
      if (shown && result.margin > 0)
        for (let i = 0; i < 14 * progress; i++) {
          bead(i % 2 ? 4.6 : -10.6, 4 - Math.floor(i / 2) * 1.7, cyan, 0.65 + (i % 3) * 0.21);
        }
      label(-2, -11, shown ? '露点 ' + fmt(result.dew) + '℃' : 'コップの外側を見よう', cyan, shown);
    },
    grips() {
      const { c } = shell;
      return [[12, (c.surface - 17.5) / 1.5]];
    },
    drag(x, y) {
      const { c, reset } = shell;
      c.surface = nearest('surface', 17.5 + 1.5 * y);
      reset();
    },
    answer() {
      const { result, lab } = shell;
      return lab.predictions[Number(result.margin > 0)];
    },
    detail() {
      const { result } = shell;
      return '　露点 ' + fmt(result.dew) + '℃ ・ ' + result.state;
    },
  };
});
