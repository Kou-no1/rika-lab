BenchLabs.define('ph', (kit, shell) => {
  const { silver, gold, cyan, box, label, clip, vessel, values, bead } = kit;
  return {
    meta: {
      tab: '水溶液の性質',
      title: 'BTB液は何色に？',
      tip: 'スポイトを調べたい試料の上に動かそう。値は一例だよ',
      metric: 'BTB液の色',
      unit: '',
      pinMax: 2,
      pinStep: 1,
      predictions: ['黄', '緑付近', '青'],
    },
    animationMs: 1250,
    draw() {
      const { c, result, shown, progress } = shell;
      const index = values('sample').indexOf(c.sample),
        x = index * 6 - 12;
      for (let i = 0; i < 5; i++) {
        const a = i * 6 - 12;
        vessel(a, -6, 4, 8, 0);
        const selected = i === index;
        box(
          a,
          -3.5,
          3.6,
          4.6,
          shown && selected && progress > 0.55
            ? ['#ffe342', '#48ba72', '#3280ff'][result.category]
            : '#afdcec',
        );
        label(a, -8, ['食酢', '水', '重曹水', 'レモン水', '食塩水'][i], selected ? gold : silver);
      }
      box(x, 7, 1, 5, silver);
      bead(x, 9, gold, 2.6);
      if (shown && progress < 0.6) bead(x, 4 - 9 * progress, cyan, 0.8);
      label(0, 13, 'BTB液のスポイト', gold);
      label(
        0,
        -12,
        shown
          ? result.property + ' ・ ' + result.indicator + ' ・ pH ' + result.value
          : 'スポイトを左右に動かそう',
        'white', shown,
      );
    },
    grips() {
      const { c } = shell;
      return [[values('sample').indexOf(c.sample) * 6 - 12, 7, 2, 6]];
    },
    drag(x, y) {
      const { c, reset } = shell;
      c.sample = values('sample')[clip(Math.round((x + 12) / 6), 0, 4)];
      reset();
    },
    answer() {
      const { result } = shell;
      return result.indicator;
    },
    detail() {
      const { result } = shell;
      return '　' + result.property + ' ・ pH ' + result.value;
    },
  };
});
