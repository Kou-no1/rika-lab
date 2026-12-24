BenchLabs.define('cloud', (kit, shell) => {
  const { silver, gold, cyan, fmt, box, line, label, values, nearest, bead } = kit;
  return {
    meta: {
      tab: '雲のでき方',
      title: '雲ができ始める？',
      tip: '空気のかたまりを上へ。雲ができ始めた高さで止まるよ',
      metric: '雲',
      unit: '',
      pinMax: 1,
      pinStep: 1,
      predictions: ['できない', 'でき始める'],
    },
    animationMs: 1250,
    draw() {
      const { c, result, shown, progress } = shell;
      const z = shown ? result.height * progress : c.altitude,
        y = -9 + z / 80;
      box(0, -10.7, 32, 1, '#69b98c');
      for (const n of values('altitude')) line(-14, -9 + n / 80, -12, -9 + n / 80, silver);
      line(-11, -9, -11, -9 + c.altitude / 80, gold, 0.24);
      if (shown && progress === 1 && result.saturated) {
        for (let i = -3; i <= 3; i++)
          bead(i * 1.55, y + (i % 2) * 0.45, '#f4fcff', 2.8 + progress, 3);
      } else bead(0, y, gold, 3.8);
      label(0, 13, '目標 ' + c.altitude + ' m');
      label(
        0,
        -13,
        shown && progress === 1
          ? '到達 ' + Math.round(z) + ' m ・ ' + fmt(result.temperature) + '℃'
          : shown
            ? '上昇中 ' + Math.round(z) + ' m'
            : '空気を上に動かそう ↑',
        cyan, shown,
      );
    },
    grips() {
      const { c, result, shown } = shell;
      return [[0, -9 + (shown ? result.height : c.altitude) / 80]];
    },
    drag(x, y) {
      const { c, reset } = shell;
      c.altitude = nearest('altitude', (y + 9) * 80);
      reset();
    },
    answer() {
      const { result, lab } = shell;
      return lab.predictions[Number(result.saturated)];
    },
    detail() {
      const { result } = shell;
      return result.saturated
        ? '　約 ' + Math.round(result.height) + ' m で湿度100%'
        : '　湿度 ' + fmt(result.value) + '%';
    },
  };
});
