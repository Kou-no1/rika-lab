BenchLabs.define('echo', (kit, shell) => {
  const { silver, gold, cyan, dark, fmt, box, label, nearest, bead } = kit;
  return {
    meta: {
      tab: '反響',
      title: '何秒で音がもどる？',
      tip: '壁を左右に動かそう。音の往復をゆっくり表示するよ',
      metric: '往復時間',
      unit: '秒',
      pinMax: 0.5,
      pinStep: 0.001,
    },
    animationMs: 1250,
    draw() {
      const { c, result, shown, progress } = shell;
      const wall = -12 + 0.32 * c.distance;
      box(wall + 0.65, 0, 1.3, 15, gold);
      for (let j = -6; j <= 6; j += 2) box(wall + 0.65, j, 1.3, 0.12, dark, 1);
      box(-14, 0, 1.6, 3, silver);
      box(-12.6, 0, 0.8, 5, cyan);
      label(0, 11, '壁まで ' + c.distance + ' m');
      if (shown) {
        const p = 1 - Math.abs(2 * progress - 1),
          x = -12 + p * (wall + 12);
        for (let i = -2; i <= 2; i++)
          bead(x - 0.12 * i * i, i * 0.95, progress < 0.5 ? gold : cyan, 0.76);
        label(
          0,
          -10,
          progress < 0.5
            ? '音が進む →'
            : progress < 1
              ? '← はね返る'
              : 'もどった！ ' + fmt(result.value) + ' 秒',
          cyan, progress === 1,
        );
      } else label(0, -10, '← 壁を動かそう →', gold);
    },
    grips() {
      const { c } = shell;
      return [[-11.35 + 0.32 * c.distance, 0, 1.3, 15]];
    },
    drag(x, y) {
      const { c, reset } = shell;
      c.distance = nearest('distance', (x + 12) / 0.32);
      reset();
    },
    detail() {
      const { result } = shell;
      return '　往復 ' + result.roundTrip + ' m';
    },
  };
});
