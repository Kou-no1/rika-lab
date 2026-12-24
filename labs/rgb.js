BenchLabs.define('rgb', (kit, shell) => {
  const { red, dark, shape, box, disc, label, arc } = kit;
  const channels = ['red', 'green', 'blue'],
    colors = ['#ff0000', '#00ff00', '#0000ff'],
    letters = ['R', 'G', 'B'];
  const home = [
      [-11, 4],
      [11, 4],
      [0, -9],
    ],
    joined = [
      [-3, 2],
      [3, 2],
      [0, -3],
    ];
  let spots = [];
  return {
    meta: {
      tab: '光の色',
      title: '重ねると何色？',
      tip: 'R・G・Bを中央の丸に重ねよう',
      metric: '中央の色',
      unit: '',
      pinMax: 7,
    },
    animationMs: 0,
    note: ' 赤・緑・青の光を中央の丸に入れたときの色を調べます。',
    draw() {
      const { shown } = shell;
      shape('box', 0, 0, -2, 36, 30, 0.2, '#000000', 0, true);
      spots.forEach(([x, y], i) => {
        if (shown) shape('spot', x, y, 0, 11, 11, 0.1, colors[i], 0, true);
        else shape('disc', x, y, 0, 3.6, 3.6, 0.2, colors[i], 0, true);
        const a = Math.atan2(joined[i][1], joined[i][0]);
        const tx = x + (shown ? 4.6 : 0) * Math.cos(a),
          ty = y + (shown ? 4.6 : 0) * Math.sin(a);
        disc(tx, ty, 1.12, dark, 2);
        label(tx, ty, letters[i]);
      });
      for (let i = 0; i < 8; i++)
        arc(0, 0, 1.3, (i * Math.PI) / 4, (i * Math.PI) / 4 + 0.42, '#888888', 3);
      label(0, 12.5, '中央の丸で色を調べよう');
    },
    grips() {
      const { shown } = shell;
      return spots.map(([x, y]) => [x, y, shown ? 11 : 4, shown ? 11 : 4]);
    },
    select() {
      const { c } = shell;
      Object.assign(c, { red: 0, green: 0, blue: 0 });
      spots = home.map((v) => v.slice());
    },
    dragStart(x, y, index) {
      const { drag } = shell;
      drag.i = spots
        .map(([a, b], i) => [i, Math.hypot(x - a, y - b)])
        .sort((a, b) => a[1] - b[1])[0][0];
    },
    drag(x, y) {
      const { c, drag, reset } = shell;
      const i = drag.i;
      if (shell.locked(channels[i])) return;
      const dx = Math.max(-12, Math.min(12, x)),
        dy = Math.max(-9, Math.min(9, y));
      spots[i] = [dx, dy];
      c[channels[i]] = Number(Math.hypot(dx, dy) <= 5.5);
      reset();
      return;
    },
    answer() {
      const { result } = shell;
      return result.color;
    },
    colorChoices: true,
    change(key) {
      const { c } = shell;
      const i = channels.indexOf(key);
      spots[i] = (c[key] ? joined : home)[i].slice();
    },
    cancel() {
      const { c, drag, draw } = shell;
      const i = drag.i;
      spots[i] = (c[channels[i]] ? joined : home)[i].slice();
      draw();
    },
    row() {
      const { c } = shell;
      return channels.map((ch, i) => (c[ch] ? letters[i] : '')).join('') || 'なし';
    },
  };
});
