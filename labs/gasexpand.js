BenchLabs.define('gasexpand', (kit, shell) => {
  const { fmt, nearest } = kit;
  return {
    meta: [
      '空気の体積',
      '温めるとふくらむ？',
      '温度計を上下に動かそう。圧力は一定だよ',
      '空気の体積',
      'mL',
      220,
      1,
    ],
    animationMs: 1250,
    draw() {
      drawPiston(kit, shell, false);
    },
    grips() {
      const { c } = shell;
      return [[14, (c.temperature - 25) / 2]];
    },
    beforeReset() {
      const { c, pin } = shell;
      if (Number(pin.min) !== Math.floor(c.initialVolume * 0.95)) {
        pin.min = Math.floor(c.initialVolume * 0.95);
        pin.max = Math.ceil(c.initialVolume * 1.08);
        pin.step = 0.1;
        pin.value = c.initialVolume;
      }
    },
    drag(x, y) {
      const { c, reset } = shell;
      c.temperature = nearest('temperature', 25 + 2 * y);
      reset();
    },
    detail() {
      const { result } = shell;
      return '　20℃からの変化 ' + fmt(result.delta) + ' mL';
    },
  };
});
