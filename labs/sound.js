BenchLabs.define('sound', (kit, shell) => {
  const { silver, gold, cyan, fmt, shape, line, label, clip, values } = kit;
  return {
    meta: {
      tab: '音の振動',
      title: '同じ時間に何回ふるえる？',
      tip: '波形をドラッグしよう。音はボタンを押したときだけ鳴るよ',
      metric: '約9.09ミリ秒間の振動',
      unit: '回',
      pinMax: 8,
    },
    animationMs: 3200,
    draw() {
      const { c, shown, progress } = shell;
      const waves = c.frequency / 110,
        A = 2.1 * c.amplitude;
      label(0, 12, '横に動かすと音の高さが変わる');
      label(0, 9, '上下で音の大きさを変えよう', gold);
      for (let i = 0; i <= 8; i++) line(-14 + i * 3.5, -7, -14 + i * 3.5, 7, '#35617b', 0.09, 0);
      line(-14, 0, 14, 0, silver, 0.1, 1);
      const wave = (t) => A * Math.sin(2 * Math.PI * t * waves);
      if (shown)
        for (let i = 0; i < 160; i++)
          line(
            -14 + i * 0.175,
            wave(i / 160),
            -14 + (i + 1) * 0.175,
            wave((i + 1) / 160),
            cyan,
            0.18,
            2,
            true,
          );
      const t = shown ? progress : 0.5;
      line(-14 + 28 * t, -7, -14 + 28 * t, 7, gold, 0.13, 3);
      shape('ball', -14 + 28 * t, wave(t), 4, 1.5, 1.5, 1.5, gold);
      label(0, -9, '時間 →　約 9.09 ミリ秒分');
      label(0, -12, shown ? '振動 ' + waves + ' 回 ・ スロー表示' : '黄色の丸を動かそう', gold, shown);
    },
    grips() {
      const { c } = shell;
      return [[0, 0, 28, 4.2 * c.amplitude]];
    },
    select() {
      const { pin } = shell;
      {
        pin.step = 1;
        pin.value = 4;
      }
    },
    beforeReset() {
      const { stopTone } = shell;
      stopTone();
    },
    drag(x, y) {
      const { c, drag, core, reset } = shell;
      const freqs = core.experiments.sound.variables[0].values;
      c.frequency =
        freqs[clip(freqs.indexOf(drag.frequency) + Math.round((x - drag.x0) / 5), 0, 4)];
      c.amplitude = clip(drag.amplitude + Math.round((y - drag.y) / 4), 1, 3);
      reset();
      return;
    },
    answer() {
      const { c } = shell;
      return c.frequency / 110 + ' 回';
    },
    detail() {
      const { result } = shell;
      return '　1回に約 ' + fmt(result.periodMs) + ' ミリ秒';
    },
    audio: true,
  };
});
