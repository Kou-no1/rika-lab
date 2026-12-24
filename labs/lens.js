BenchLabs.define('lens', (kit, shell) => {
  const { silver, gold, cyan, fmt, shape, disc, line, arrow, label, nearest } = kit;
  return {
    meta: {
      tab: '凸レンズ',
      title: '像はどこにできる？',
      tip: '黄色い矢印とピンクの予想線を動かそう',
      metric: 'レンズから像まで',
      unit: 'cm',
      pinMax: 30,
    },
    safety: '太陽をレンズで見ない・光を集めない',
    animationMs: 0,
    note: ' Fは焦点です。黄色い矢印の先から出た光が集まる位置に、上下が逆の像ができます。',
    draw() {
      const { c, result, shown, pin } = shell;
      const u = c.distance / 2,
        f = c.focal / 2,
        v = result.value / 2,
        h = 4.5,
        H = -h * result.magnification;
      line(-17, 0, 17, 0, silver, 0.09, -1);
      for (let x = -15; x <= 15; x += 2.5) line(x, -0.25, x, 0.25, silver, 0.09);
      shape('lens', 0, 0, 0, 1.8, 15, 1.8, '#78d8f4');
      label(0, 9, '凸レンズ');
      for (const x of [-f, f]) {
        disc(x, 0, 0.29, gold, 3);
        label(x, -1.45, 'F', gold);
      }
      arrow(-u, 0, -u, h, gold, 0.45);
      label(-u, h + 2, '物体', gold);
      label(-10, -8, c.distance + ' cm', gold);
      line(-u, -6.5, 0, -6.5, gold, 0.1);
      for (const x of [-u, 0]) line(x, -7, x, -6, gold, 0.12);
      const x = Number(pin.value) / 2;
      for (let y = -10; y < 6; y += 1.15) line(x, y, x, y + 0.68, '#ffa3f3', 0.15, 3, true);
      label(Math.min(x, 13), 7, '予想', '#ffb1ee');
      if (shown) {
        // A ray parallel to the axis passes F. A central ray goes straight.
        line(-u, h, 0, h, '#ffb363', 0.15, 2, true);
        line(0, h, v, H, '#ffb363', 0.15, 2, true);
        line(-u, h, v, H, '#eeffff', 0.14, 2, true);
        arrow(v, 0, v, H, cyan, 0.36);
        label(Math.min(v, 13), H - 1.8, '像', cyan, true);
      }
      label(0, -13, '太陽をレンズで見ない・光を集めない', gold);
    },
    grips() {
      const { c, pin } = shell;
      return [
        [-c.distance / 2, 2.25, 1, 4.5],
        [+pin.value / 2, -2, 1, 16],
      ];
    },
    select() {
      const { pin } = shell;
      pin.min = 1;
      pin.value = 12;
    },
    dragStart(x, y, index) {
      const { pin, drag } = shell;
      drag.pin = index === 1;
    },
    drag(x, y) {
      const { c, pin, drag, reset } = shell;
      if (drag.pin) {
        pin.value = (2 * x).toFixed(1);
        reset(true);
        return;
      }
      const target = nearest('distance', -2 * x);
      if (c.distance !== target) {
        c.distance = target;
        reset();
      }
    },
    detail() {
      const { result } = shell;
      return '　上下が逆・大きさは約' + fmt(result.magnification) + '倍';
    },
  };
});
