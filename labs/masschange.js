BenchLabs.define('masschange', (kit, shell) => {
  const { gold, cyan, line, label, clip, vessel, bead } = kit;
  return {
    meta: {
      tab: '質量保存',
      title: '気体が出ると軽くなる？',
      tip: '黄色の枠の右端を動かし、質量を数える範囲を変えよう',
      metric: '範囲内の質量',
      unit: 'g',
      pinMax: 100,
      pinStep: 1,
    },
    animationMs: 1250,
    draw() {
      const { c, result, shown, progress } = shell;
      const right = c.scope === 'total' ? 14 : 1;
      vessel(-7, -6, 10, 11, 6);
      for (const y of [-8, 9]) line(-14, y, right, y, gold, 0.25);
      for (const x of [-14, right]) line(x, -8, x, 9, gold, 0.25);
      bead(right, 0);
      for (let i = 0; i < c.gas; i++) {
        const t = clip(progress * 1.5 - i * 0.12, 0, 1);
        bead(-10 + i * 1.4 + 13 * t, -3 + 8 * t + 5 * Math.sin(t * Math.PI) - i * 0.6, cyan, 1);
      }
      label(0, 12, 'はじめの質量 100 g');
      label(7, -4, '気体 ' + c.gas + ' g');
      label(0, -12, shown ? '枠の中 ' + result.value + ' g' : '黄色の枠を広げよう', gold, shown);
    },
    grips() {
      const { c } = shell;
      return [[c.scope === 'total' ? 14 : 1, 0]];
    },
    select() {
      const { pin } = shell;
      pin.min = 95;
      pin.value = 100;
    },
    drag(x, y) {
      const { c, reset } = shell;
      c.scope = x > 6 ? 'total' : 'remaining';
      reset();
    },
    detail() {
      const { result } = shell;
      return '　容器内 ' + result.remaining + ' g ＋ 気体 ' + result.escaped + ' g ＝ 100 g';
    },
  };
});
