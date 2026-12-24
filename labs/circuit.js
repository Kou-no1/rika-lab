BenchLabs.define('circuit', (kit, shell) => {
  const { silver, gold, cyan, red, dark, fmt, box, line, arrow, label, bead, switchWire } = kit;
  return {
    meta: {
      tab: '電気回路',
      title: 'どれだけ電流が流れる？',
      tip: '黄色のスイッチを上下に動かそう。矢印は電流の向きだよ',
      metric: '回路全体の電流',
      unit: 'A',
      pinMax: 0.6,
      pinStep: 0.005,
    },
    animationMs: 1250,
    draw() {
      const { c, result, shown, progress } = shell;
      switchWire(c.closed);
      const parallel = c.connection === 'parallel',
        series = c.connection === 'series';
      for (const s of [-1, 1]) line(11 * s, 6, 11 * s, -7, silver, 0.36);
      box(-11, 0, 2.5, 6, dark, 4);
      box(-11, 1.8, 2.5, 2, red, 5);
      label(-11, 1.8, '＋');
      label(-11, -1.6, '−');
      label(-6, 0, c.voltage + ' V');
      for (const y of parallel ? [-7, -1] : [-7]) {
        line(-4, y, 11, y, silver, 0.34);
        for (const x of series ? [0, 7] : [4]) {
          box(x, y, 5.6, 2.5, '#ccaa76', 4);
          label(x, y, c.resistance + 'Ω', dark);
        }
        if (shown && c.closed) arrow(10, y, 7.5, y, cyan);
      }
      line(-11, -7, -4, -7, silver, 0.36);
      if (parallel) line(-4, -7, -4, -1, silver, 0.36);
      if (shown && c.closed) {
        arrow(-10, 6, -6, 6, cyan);
        bead(-10 + 20 * progress, 6, cyan, 0.95);
      }
      label(0, 13, c.closed ? 'スイッチを閉じたよ' : 'スイッチを開いたよ', gold);
      label(0, -11, shown ? '電流 ' + fmt(result.value) + ' A' : 'スイッチを上下に動かそう', cyan, shown);
    },
    grips() {
      const { c } = shell;
      return [c.closed ? [3, 6] : [1, 10]];
    },
    drag(x, y) {
      const { c, reset } = shell;
      c.closed = y < 8;
      reset();
    },
    detail() {
      const { c, result } = shell;
      return (
        '　合成抵抗 ' +
        fmt(result.resistance) +
        ' Ω' +
        (c.connection === 'parallel' ? ' ・ 各枝 ' + fmt(result.branchCurrent) + ' A' : '')
      );
    },
  };
});
