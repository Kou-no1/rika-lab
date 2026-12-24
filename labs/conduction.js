BenchLabs.define('conduction', (kit, shell) => {
  const { silver, gold, cyan, red, fmt, box, disc, line, label } = kit;
  let probe = 50;
  const hotWidth = () => shell.c.length * 1.3;
  const temperature = () => 20 + shell.c.delta * (1 - probe / 100);
  function moveProbe() {
    const { c, get, reset } = shell;
    probe = Number(get('probe').value);
    get('probe').setAttribute('aria-valuetext', fmt((probe * c.length) / 100) + ' cm');
    reset();
  }
  return {
    meta: {
      tab: '熱の伝わり方',
      title: 'この場所は何度？',
      tip: '温度計を左右に動かそう。材料を変えて熱の流れもくらべよう',
      metric: '温度',
      unit: '℃',
      pinMax: 40,
    },
    animationMs: 0,
    draw() {
      const { c, shown } = shell;
      const w = hotWidth(),
        h = 2 * Math.sqrt(c.area),
        x = w * (probe / 100 - 0.5);
      const colors = { wood: '#d9a574', steel: '#8da6b2', aluminum: '#dceaf7', copper: '#ee9259' };
      line(-w / 2, 0, w / 2, 0, colors[c.material], h, 0);
      for (const s of [-1, 1]) {
        box(s * (w / 2 + 1), 0, 2, 7, s < 0 ? red : cyan, 2);
        label(s * 12, -6, (s < 0 ? 20 + c.delta : 20) + ' ℃', s < 0 ? '#ffa58b' : cyan);
      }
      if (shown)
        for (let i = 0; i < 48; i++) {
          const f = (c.delta / 20) * (1 - i / 47);
          box(
            w * ((i + 0.5) / 48 - 0.5),
            0,
            w / 48 + 0.02,
            h * 0.36,
            'rgb(' +
              Math.round(55 + 200 * f) +
              ',' +
              Math.round(206 - 111 * f) +
              ',' +
              Math.round(255 - 182 * f) +
              ')',
            3,
          );
        }
      line(x, 0, x, 6, silver, 0.45, 4);
      disc(x, 0, 0.6, gold, 5);
      disc(x, 6, 1.15, gold, 5);
      label(0, 11, shown ? '温度計　' + fmt(temperature()) + ' ℃' : '黄色の温度計を動かそう', gold, shown);
      label(0, -9, '左から ' + fmt((probe * c.length) / 100) + ' cm ／ 全長 ' + c.length + ' cm');
      label(0, -12, '両端の温度を保ち、十分に待ったよ', cyan);
    },
    grips() {
      return [[hotWidth() * (probe / 100 - 0.5), 3, 2, 8]];
    },
    select() {
      const { pin } = shell;
      probe = 50;
      {
        pin.min = 20;
        pin.value = 25;
      }
    },
    beforeReset() {
      const { c, pin, get } = shell;
      pin.max = 20 + c.delta;
      get('probe').setAttribute('aria-valuetext', fmt((probe * c.length) / 100) + ' cm');
    },
    drag(x, y) {
      const { get } = shell;
      get('probe').value = Math.round(100 * (0.5 + x / hotWidth()));
      moveProbe();
      return;
    },
    answer() {
      return fmt(temperature()) + ' ℃';
    },
    detail() {
      const { result } = shell;
      return '　熱の流れ ' + Number(result.value.toFixed(6)) + ' W（1秒あたりの熱量）';
    },
    moveProbe,
    conditions() {
      return { ...shell.c, probe };
    },
    position() {
      return ' 左から' + fmt((probe * shell.c.length) / 100) + 'cm';
    },
  };
});
