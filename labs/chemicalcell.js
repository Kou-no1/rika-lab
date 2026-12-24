BenchLabs.define('chemicalcell', (kit, shell) => {
  const { silver, cyan, box, line, label, clip, vessel, bead, switchWire } = kit;
  return {
    meta: {
      tab: '化学電池',
      title: '電子は何個移動する？',
      tip: '上の導線を上下に動かし、イオンの通り道も変えてみよう',
      metric: '移動する電子',
      unit: '個',
      pinMax: 8,
      pinStep: 1,
    },
    animationMs: 1250,
    draw() {
      const { c, result, shown, progress } = shell;
      switchWire(c.wire === 'closed');
      for (const s of [-1, 1]) {
        vessel(s * 10, -9, 10, 10, 7);
        line(s * 11, 6, s * 11, -6, silver, 0.38);
        box(s * 11, -3, 2, 10, s < 0 ? silver : '#eb9755', 4);
        label(s * 11, -11, s < 0 ? '亜鉛' : '銅');
      }
      if (c.ionpath === 'present') {
        for (const s of [-1, 1]) line(7 * s, 1, 7 * s, -4, '#92efc9', 0.9);
        line(-7, 1, 7, 1, '#92efc9', 0.9);
      }
      label(0, -5, c.ionpath === 'present' ? '通り道あり' : '通り道なし');
      if (shown && result.active) {
        for (let i = 0; i < result.value; i++) {
          const t = clip(progress * 1.6 - i * 0.08, 0, 1);
          if (t > 0 && t < 1) bead(-11 + 22 * t, 6, cyan, 0.8);
        }
        for (let i = 0; i < result.pairs * progress; i++) bead(9.7, -3 - i * 1.25, '#eb9755', 1);
      }
      label(
        0,
        13,
        shown
          ? '電子 ' + result.value + ' 個' + (result.active ? '　亜鉛 → 銅' : '')
          : '導線をつなごう',
        cyan, shown,
      );
    },
    grips() {
      const { c } = shell;
      return [c.wire === 'closed' ? [3, 6] : [1, 10], [0, c.ionpath === 'present' ? 1 : -2, 14, 1]];
    },
    drag(x, y) {
      const { c, drag, reset } = shell;
      if (drag.y > 4) c.wire = y < 8 ? 'closed' : 'open';
      else c.ionpath = y < 1 ? 'present' : 'absent';
      reset();
    },
    detail() {
      const { result } = shell;
      return result.active ? '　亜鉛から銅へ' : '　導線とイオンの通り道の両方が必要';
    },
  };
});
