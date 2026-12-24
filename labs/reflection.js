BenchLabs.define('reflection', (kit, shell) => {
  const { rad, nearest } = kit;
  return {
    meta: {
      tab: '反射',
      title: '光はどこへ進む？',
      tip: '黄色い光源を動かそう',
      metric: '反射角',
      unit: '°',
      pinMax: 90,
    },
    animationMs: 0,
    note: ' 角度は法線から測ります。ピンクの点線は予想です。',
    draw() {
      drawOptics(kit, shell, true);
    },
    grips() {
      const { c } = shell;
      return [[-12 * Math.sin(rad(c.angle)), 12 * Math.cos(rad(c.angle))]];
    },
    drag(x, y) {
      const { c, reset } = shell;
      const target = nearest(
        'angle',
        (Math.atan2(Math.max(0, -x), Math.max(0, y)) * 180) / Math.PI,
      );
      if (c.angle !== target) {
        c.angle = target;
        reset();
      }
    },
  };
});
