BenchLabs.define('dissolution', (kit, shell) => {
  const { silver, gold, cyan, fmt, shape, box, disc, line, label, clip } = kit;
  return {
    meta: {
      tab: '物の溶け方',
      title: '何 g とける？',
      tip: '黄色い皿をビーカーへ運ぼう。粒の数はイメージだよ',
      metric: 'とけた量',
      unit: 'g',
      pinMax: 100,
    },
    animationMs: 700,
    draw() {
      const { c, result, shown, progress, drag } = shell;
      const level = c.water * 0.065;
      box(0, -10 + level / 2, 15, level, '#2185ba');
      line(-7.5, -10 + level, 7.5, -10 + level, cyan);
      for (const x of [-7.8, 7.8]) line(x, -10, x, 5, silver, 0.42);
      line(-7.9, -10, 7.9, -10, silver, 0.42);
      for (let n = 1; n <= 4; n++) line(-7.7, -10 + n * 3.25, -6.2, -10 + n * 3.25, silver);
      label(0, -12.4, '水 ' + c.water + ' g ・ ' + c.temperature + ' ℃', cyan);
      const x = drag?.x ?? -10,
        y = drag?.sy ?? 8;
      if (!shown) {
        box(x, y, 5, 1.1, gold, 4);
        shape('ball', x, y + 0.7, 3, 4.4, 1 + c.added * 0.02, 2, '#ffffff');
        label(x, y + 3, c.added + ' g', gold);
        label(5, 10, '皿を水へ ↓');
      } else {
        const count = Math.ceil(result.residue * 0.8);
        for (let i = 0; i < count; i++) {
          const t = clip(progress * 1.5 - (i % 6) * 0.1, 0, 1);
          shape(
            'ball',
            ((i % 20) - 9.5) * 0.66 * t,
            4 - (13.45 - Math.floor(i / 20) * 0.52) * t,
            4,
            0.58,
            0.58,
            0.58,
            '#ffffff',
          );
        }
        if (progress < 1)
          for (let i = 0; i < 16; i++) {
            const t = (progress + 0.04 * i) % 1;
            disc(4 * Math.sin(i * 13) * t, 4 - 12 * t, 0.24 * (1 - progress), '#ffffff', 4);
          }
        label(0, 10, 'とけた量　' + fmt(result.value) + ' g', cyan, true);
        label(0, 6.9, 'とけ残り　' + fmt(result.residue) + ' g', gold, true);
      }
    },
    grips() {
      const { shown } = shell;
      return shown ? [] : [[-10, 8, 5, 4]];
    },
    beforeReset() {
      const { c, pin } = shell;
      pin.max = c.added;
    },
    dragStart(x, y, index) {
      const { drag } = shell;
      drag.x = -10;
      drag.sy = 8;
    },
    drag(x, y) {
      const { drag, draw } = shell;
      drag.x = clip(x, -13, 13);
      drag.sy = clip(y, -7, 9);
      draw();
      return;
    },
    release() {
      const { drag, get } = shell;
      if (Math.abs(drag.x) < 7.8 && drag.sy <= 5) get('run').click();
    },
    detail() {
      const { result } = shell;
      return '　とけ残り ' + fmt(result.residue) + ' g';
    },
  };
});
