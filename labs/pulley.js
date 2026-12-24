BenchLabs.define('pulley', (kit, shell) => {
  const { silver, gold, cyan, red, box, line, arrow, label, wheel, arc, nearest } = kit;
  return {
    meta: {
      tab: '滑車',
      title: 'ひもを引くと？',
      tip: '赤い取っ手を上下に引こう',
      metric: '引く力',
      unit: 'N',
      pinMax: 4,
    },
    animationMs: 0,
    note: ' 動滑車では引く向きを変える定滑車も使います。',
    draw() {
      const { c, result, shown } = shell;
      const mov = c.type === 'movable',
        rise = c.height * 0.35,
        end = 6 - rise * result.strands;
      const x = mov ? -1 : 1.5,
        y = -5 + rise;
      box(0, 13.6, 26, 0.8, silver);
      box(4, 11.5, 0.48, 4, silver);
      wheel(4, 10, (-rise * result.strands) / 2.5);
      arc(4, 10, 2.5, 0, Math.PI, gold);
      line(1.5, 10, 1.5, y, gold, 0.24);
      if (mov) {
        line(-3.5, 13.5, -3.5, y, gold, 0.24);
        wheel(-1, y, rise / 2.5);
        arc(-1, y, 2.5, Math.PI, 2 * Math.PI, gold);
      }
      line(x, y, x, y - 3.55, silver, 0.24, 3.5);
      box(x, y - 5, 4.5, 3, '#168ed6', 2);
      label(x, y - 5, c.mass + 'g');
      line(6.5, 10, 6.5, end, gold, 0.24);
      box(6.5, end, 4.6, 1.2, red, 2);
      if (shown) arrow(10, 6, 10, end, red);
      if (shown) label(12.7, (6 + end) / 2, result.distance + 'cm', 'white', true);
      label(-9, y - 5, '↑ ' + c.height + 'cm', cyan);
      for (let d = 0; d <= 20; d += 5)
        line(-14, -10 + d * 0.35, -12.7, -10 + d * 0.35, d === c.height ? cyan : silver, 0.12);
      line(-14, -10, -14, -3, silver, 0.12);
      label(-9, 10, mov ? '支える糸 2本' : '支える糸 1本');
    },
    grips() {
      const { c, result } = shell;
      return [[6.5, 6 - c.height * 0.35 * result.strands, 4.6, 1.2]];
    },
    drag(x, y) {
      const { c, result, reset } = shell;
      const target = nearest('height', (6 - y) / (0.35 * result.strands));
      if (c.height !== target) {
        c.height = target;
        reset();
      }
    },
    detail() {
      const { result } = shell;
      return '　引く距離 ' + result.distance + ' cm';
    },
  };
});
