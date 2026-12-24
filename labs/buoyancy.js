BenchLabs.define('buoyancy', (kit, shell) => {
  const { silver, gold, cyan, red, dark, shape, box, line, arrow, label, nearest } = kit;
  return {
    meta: {
      tab: '浮力',
      title: '手をはなすと？',
      tip: '箱を水にしずめよう',
      metric: '浮力',
      unit: 'N',
      pinMax: 3.1,
    },
    animationMs: 700,
    note: ' 水位は一定。動きは静止位置までの模式表示です。浮力の数値は手をはなす前のものです。',
    draw() {
      const { c, result, shown, progress } = shell;
      const L = 8 * Math.cbrt(c.volume / 200);
      const held = 1 + L * (0.5 - c.immersed / 100);
      const final =
        result.freeFraction != null
          ? 1 + L * (0.5 - result.freeFraction)
          : result.objectDensity > c.density
            ? -12 + L / 2
            : 1 - L / 2;
      const y = held + (final - held) * progress;
      box(0, -5.5, 30, 13, c.density === 1 ? '#136197' : '#176b78', -6);
      box(0, -12.4, 31, 0.8, silver);
      for (const x of [-15, 15]) box(x, -1, 0.5, 22, silver);
      shape('box', 0, y, 0, L, L, L, '#ffab39');
      const sub = Math.max(0, Math.min(L, 1 - y + L / 2));
      if (sub > 0.001) box(0, y - L / 2 + sub / 2, L, sub, '#bf772a', 5);
      line(-15, 1, 15, 1, cyan, 0.16, 6, true);
      label(0, y + (y > 1 ? 1 : -1), c.mass + 'g', dark);
      label(-10, -9, c.density === 1 ? '水' : '食塩水');
      if (shown) {
        arrow(-7, y, -7, y + result.value * 2, cyan);
        arrow(7, y, 7, y - result.weight * 2, red);
        label(-10.6, y + 1, '浮力', cyan);
        label(10.6, y - 1, '重力', '#ffb7ae');
      }
      if (shown)
        label(
          0,
          11,
          result.freeFraction != null
            ? '浮く'
            : result.objectDensity > c.density
              ? '沈む'
              : '水中でつり合う',
          gold, true,
        );
    },
    grips() {
      const { c } = shell;
      const length = 8 * Math.cbrt(c.volume / 200);
      return [[0, 1 + length * (0.5 - c.immersed / 100), length, length]];
    },
    dragStart(x, y, index) {
      const { c, shown, drag, reset } = shell;
      drag.original = c.immersed;
      if (shown) reset();
    },
    drag(x, y) {
      const { c, drag, reset } = shell;
      const target = nearest(
        'immersed',
        drag.original + ((drag.y - y) * 100) / (8 * Math.cbrt(c.volume / 200)),
      );
      if (c.immersed !== target) {
        c.immersed = target;
        reset();
      }
    },
    detail() {
      const { result } = shell;
      return '　→ ' + result.freeState;
    },
    runText: '手をはなす',
    prefix: 'はなす前の',
  };
});
