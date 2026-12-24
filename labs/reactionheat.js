BenchLabs.define('reactionheat', (kit, shell) => {
  const { gold, dark, fmt, box, disc, arrow, label, vessel, bead } = kit;
  return {
    meta: {
      tab: '発熱と吸熱',
      title: '周りの水は何度？',
      tip: '熱の矢印を外か内に動かそう。最初の水は20℃だよ',
      metric: '周りの水温',
      unit: '℃',
      pinMax: 30,
      pinStep: 0.1,
    },
    animationMs: 1250,
    draw() {
      const { c, result, progress, shown } = shell;
      vessel(0, -8, 26, 16, 0);
      const t = 20 + result.delta * progress;
      box(0, -1, 25.5, 13.6, t === 20 ? '#2787a9' : t > 20 ? '#bd6440' : '#2856b4');
      disc(0, 0, 3.8, dark, 2);
      label(0, 0, '反応');
      const out = c.process === 'exo',
        a = out ? 4 : 11,
        b = 15 - a;
      for (const s of [-1, 1]) {
        arrow(s * a, 0, s * b, 0, gold, 0.45);
        bead(s * (a + (b - a) * (0.16 + 0.52 * progress)), 0, gold, 1.3);
      }
      label(0, 11, '周りの水 ' + c.mass + ' g ・ ' + fmt(t) + '℃', 'white', shown, '周りの水 ' + c.mass + ' g ・ 20℃');
      label(0, -11, (out ? '反応から水へ ' : '水から反応へ ') + c.energy + ' J', gold);
    },
    grips() {
      return [
        [-7.5, 0, 7, 1],
        [7.5, 0, 7, 1],
      ];
    },
    select() {
      const { pin } = shell;
      {
        pin.min = 12;
        pin.value = 20;
      }
    },
    drag(x, y) {
      const { c, reset } = shell;
      c.process = Math.abs(x) > 6 ? 'exo' : 'endo';
      reset();
    },
    detail() {
      const { result } = shell;
      return '　水温の変化 ' + fmt(result.delta) + '℃';
    },
  };
});
