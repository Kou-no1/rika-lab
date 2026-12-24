BenchLabs.define('recrystal', (kit, shell) => {
  const { silver, gold, cyan, fmt, shape, box, disc, line, label, clip, vessel } = kit;
  return {
    meta: {
      tab: '再結晶',
      title: '結晶は何 g 出る？',
      tip: '温度を変えて「確かめる」を押そう。粒の数や形はイメージだよ',
      metric: '結晶の量',
      unit: 'g',
      pinMax: 93,
    },
    animationMs: 700,
    draw() {
      const { c, result, shown, progress } = shell;
      const level = 3 + c.water * 0.053;
      vessel(-4, -10, 16, 16, level);
      line(10, -7, 10, 7, silver, 0.55);
      for (const n of [20, 40, 60]) {
        const y = (n - 40) * 0.35;
        line(9, y, 11, y, silver);
        label(14, y, n + '℃');
      }
      disc(10, (c.finalTemp - 40) * 0.35, 1.3, gold, 4);
      label(-4, 12, '60℃で限度までとかしたよ');
      label(-4, 9, 'はじめに ' + fmt(result.initial) + ' g', cyan);
      label(
        0,
        -12.4,
        shown ? '出てきた結晶 ' + fmt(result.value) + ' g' : '黄色のつまみで温度を選ぼう',
        gold, shown,
      );
      if (shown && progress > 0) {
        const count = Math.ceil(result.value * 1.4);
        for (let i = 0; i < count; i++) {
          const a = clip(progress * 1.7 - (i % 8) * 0.095, 0, 1);
          if (!a) continue;
          const x = -11 + ((i * 7) % 17) * 0.88,
            y = -9.45 + Math.floor(i / 17) * 0.8;
          shape(
            'box',
            x,
            y + (-10 + level - y) * (1 - a),
            3,
            0.62 * a,
            0.62 * a,
            0.62 * a,
            '#fffada',
            c.solute === 'salt' ? 0 : 0.785,
          );
        }
      }
    },
    grips() {
      const { c } = shell;
      return [[10, (c.finalTemp - 40) * 0.35]];
    },
    select() {
      const { pin } = shell;
      {
        pin.step = 0.05;
        pin.value = 10;
      }
    },
    beforeReset() {
      const { c, pin, core } = shell;
      pin.max = Math.ceil(core.calculate('recrystal', c).initial);
    },
    drag(x, y) {
      const { c, reset } = shell;
      const n = y > 3.5 ? 60 : y < -3.5 ? 20 : 40;
      if (c.finalTemp !== n) {
        c.finalTemp = n;
        reset();
      }
    },
    detail() {
      const { result } = shell;
      return '　水にとけている量 ' + fmt(result.remaining) + ' g';
    },
  };
});
