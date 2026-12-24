BenchLabs.define('melting', (kit, shell) => {
  const { silver, gold, fmt, shape, box, line, label, clip, vessel, values, bead } = kit;
  return {
    meta: {
      tab: '氷がとける',
      title: '氷は何 g とける？',
      tip: '下のつまみで0℃の氷に与える熱量を変えよう',
      metric: 'とける量',
      unit: 'g',
      pinMax: 100,
      pinStep: 1,
    },
    animationMs: 1250,
    draw() {
      const { c, result, shown, progress } = shell;
      vessel(0, -4, 20, 12, 0);
      const water = progress * result.value;
      if (water > 0) box(0, -4 + water * 0.04, 19.6, water * 0.08, '#2583c3');
      for (let i = 0; i < (c.mass - water - 1e-7) / 10; i++) {
        shape(
          'box',
          -7.2 + (i % 5) * 3.6,
          -2.1 + Math.floor(i / 5) * 3.5 + water * 0.074,
          3,
          3,
          3,
          3,
          '#a8efff',
          0.07,
        );
      }
      label(0, 11, shown ? '残った氷 ' + fmt(result.remaining) + ' g' : '0℃の氷 ' + c.mass + ' g', 'white', shown, '0℃の氷 ' + c.mass + ' g');
      line(-12, -8, 12, -8, silver);
      values('energy').forEach((v, i) =>
        bead(i * 4.8 - 12, -8, v === c.energy ? gold : silver, v === c.energy ? 2 : 0.65),
      );
      label(0, -12, '与える熱 ' + c.energy + ' kJ', gold);
    },
    grips() {
      const { c } = shell;
      return [[values('energy').indexOf(c.energy) * 4.8 - 12, -8]];
    },
    beforeReset() {
      const { c, pin } = shell;
      pin.max = c.mass;
    },
    drag(x, y) {
      const { c, reset } = shell;
      c.energy = values('energy')[clip(Math.round((x + 12) / 4.8), 0, 5)];
      reset();
    },
    detail() {
      const { result } = shell;
      return (
        '　残った氷 ' +
        fmt(result.remaining) +
        ' g' +
        (result.excess > 0 ? '（余った熱での温度変化は省略）' : '')
      );
    },
  };
});
