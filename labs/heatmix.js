BenchLabs.define('heatmix', (kit, shell) => {
  const { gold, fmt, box, line, label, vessel, nearest, bead, waterColor } = kit;
  return {
    meta: {
      tab: '水を混ぜる',
      title: '混ぜたら何度？',
      tip: '左右の容器の水面を上下に動かし、水の量を変えよう',
      metric: '混ぜた温度',
      unit: '℃',
      pinMax: 40,
      pinStep: 0.1,
    },
    animationMs: 1250,
    draw() {
      const { c, result, shown, progress } = shell;
      for (const sign of [-1, 1]) {
        const m = sign < 0 ? c.warmMass : c.coolMass,
          t = sign < 0 ? c.warmTemp : c.coolTemp,
          x = sign * 9;
        vessel(x, -2, 9, 10, 0);
        const h = (m / 25) * (1 - progress);
        if (h > 0.01) box(x, -2 + h / 2, 8.6, h, waterColor(t));
        label(x, 11, t + '℃ ・ ' + m + ' g');
        if (!shown) bead(x, h - 2);
        if (progress > 0 && progress < 1) line(x, -2, sign * 4, -8, waterColor(t), 0.55);
      }
      vessel(0, -11, 18, 7, 0);
      const fill = (result.totalMass / 65) * progress;
      if (fill > 0) box(0, -11 + fill / 2, 17.6, fill, waterColor(result.value));
      label(
        0,
        -13,
        shown ? '混ぜると ' + fmt(result.value) + '℃' : '水面の丸を上下に動かそう',
        gold, shown,
      );
    },
    grips() {
      const { c, shown } = shell;
      return [
        [-9, shown ? -2 : c.warmMass / 25 - 2],
        [9, shown ? -2 : c.coolMass / 25 - 2],
      ];
    },
    select() {
      const { pin } = shell;
      {
        pin.min = 10;
        pin.value = 25;
      }
    },
    drag(x, y) {
      const { c, drag, reset } = shell;
      const key = drag.x0 < 0 ? 'warmMass' : 'coolMass';
      c[key] = nearest(key, (y + 2) * 25);
      reset();
    },
    detail() {
      const { result } = shell;
      return '　合計 ' + result.totalMass + ' g';
    },
  };
});
