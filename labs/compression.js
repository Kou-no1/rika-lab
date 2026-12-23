BenchLabs.define('compression', (kit, shell) => {
  const { fmt, nearest } = kit;
  return {
    meta: {
      tab: '空気の圧縮',
      title: '押すと圧力は？',
      tip: 'ピストンを左右に動かそう。温度は一定だよ',
      metric: '絶対圧',
      unit: 'kPa',
      pinMax: 210,
      pinStep: 1,
    },
    animationMs: 1250,
    draw() {
      drawPiston(kit, shell, true);
    },
    grips() {
      const { c } = shell;
      return [[-14 + 0.75 * c.volume, 0, 1, 8]];
    },
    select() {
      const { pin } = shell;
      pin.value = 101;
    },
    drag(x, y) {
      const { c, reset } = shell;
      c.volume = nearest('volume', (x + 14) / 0.75);
      reset();
    },
    detail() {
      const { result } = shell;
      return '　外の気圧との差 ' + fmt(result.gauge) + ' kPa';
    },
  };
});
