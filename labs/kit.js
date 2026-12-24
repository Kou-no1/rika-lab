const BenchLabs = (() => {
  const fmt = (x) => Number(x.toFixed(3));
  const clip = (n, min, max) => Math.min(max, Math.max(min, n));
  const factories = new Map();
  function define(id, factory) {
    if (factories.has(id)) throw Error('Duplicate lab: ' + id);
    factories.set(id, factory);
  }
  function mount(shell) {
    const kit = createKit(shell);
    return Object.fromEntries([...factories].map(([id, make]) => [id, make(kit, shell)]));
  }
  function createKit(shell) {
    const silver = '#d1e5ef',
      gold = '#ffc342',
      cyan = '#49e4fc',
      red = '#ff694c',
      dark = '#193650';
    const rad = (a) => (a * Math.PI) / 180;
    function shape(kind, x, y, z, width, height, depth, color, a = 0, glow = false) {
      shell.items.push({ kind, x, y, z, width, height, depth, color, a, glow });
    }
    const box = (x, y, w, h, color, z = 0) => shape('box', x, y, z, w, h, 0.5, color);
    const disc = (x, y, r, color, z = 1) => shape('disc', x, y, z, 2 * r, 2 * r, 0.55, color);
    function line(x, y, X, Y, color, w = 0.19, z = 3, glow = false) {
      shape(
        'rod',
        (x + X) / 2,
        (y + Y) / 2,
        z,
        Math.hypot(X - x, Y - y),
        w,
        w,
        color,
        Math.atan2(Y - y, X - x),
        glow,
      );
    }
    function arrow(x, y, X, Y, color, width = 0.23) {
      line(x, y, X, Y, color, width, color === cyan ? 4.3 : 4, true);
      const a = Math.atan2(Y - y, X - x);
      for (const b of [a - 0.5, a + 0.5])
        line(X, Y, X - Math.cos(b), Y - Math.sin(b), color, width, 4, true);
    }
    // Mark results in class mode only, retaining the normal bench markup.
    function label(x, y, t, tone = 'white', result = false, conditionText = '') {
      shell.labels.push(
        `<span${shell.classroom && result ? ' data-result="true"' : ''} style="left:${((x + 18) / 36) * 100}%;top:${((15 - y) / 30) * 100}%;color:${tone}">${t}</span>`,
      );
      if (shell.classroom && result && conditionText)
        shell.labels.push(`<span class="bx-condition-fallback" style="left:${((x + 18) / 36) * 100}%;top:${((15 - y) / 30) * 100}%;color:${tone}">${conditionText}</span>`);
    }
    function wheel(x, y, t) {
      disc(x, y, 2.5, silver);
      disc(x, y, 2.15, '#327ca5', 1.4);
      for (let i = 0; i < 4; i++) {
        const b = (i * Math.PI) / 2 + t;
        line(x, y, x + 1.96 * Math.cos(b), y + 1.96 * Math.sin(b), silver, 0.34, 2);
      }
      disc(x, y, 0.53, dark, 2.45);
    }
    function arc(x, y, r, a, b, color, z = 3) {
      for (let k = 0; k < 24; k++) {
        const f = a + ((b - a) * k) / 24,
          g = a + ((b - a) * (k + 1)) / 24;
        line(
          x + r * Math.cos(f),
          y + r * Math.sin(f),
          x + r * Math.cos(g),
          y + r * Math.sin(g),
          color,
          0.22,
          z,
          true,
        );
      }
    }
    function vessel(x, y, w, h, fill) {
      if (fill > 0) {
        box(x, y + fill / 2, w, fill, '#217fb3', 0);
        line(x - w / 2, y + fill, x + w / 2, y + fill, cyan, 0.16, 1);
      }
      for (const side of [-1, 1])
        line(x + (side * w) / 2, y, x + (side * w) / 2, y + h, silver, 0.3, 2);
      line(x - w / 2, y, x + w / 2, y, silver, 0.35, 2);
    }
    const values = (k) => shell.experiment.variables.find((v) => v.id === k).values;
    function nearest(k, n) {
      return values(k).reduce((a, b) => (Math.abs(b - n) < Math.abs(a - n) ? b : a));
    }
    function bead(x, y, color = gold, d = 1.7, z = 6) {
      shape('ball', x, y, z, d, d, d, color);
    }
    const waterColor = (t) =>
      t >= 40 ? '#e45446' : t >= 30 ? '#f59951' : t >= 20 ? '#26abc4' : '#3675d2';
    function thermometer(x, y, n) {
      line(x, -9, x, 9, silver, 1, 3);
      line(x, -9, x, y, red, 0.55, 4);
      disc(x, -9, 1, red, 4);
      bead(x, y, gold, 2.2);
      label(x, 11, n + '℃', gold);
    }
    function switchWire(closed) {
      line(-11, 6, -3, 6, silver, 0.4);
      line(3, 6, 11, 6, silver, 0.4);
      disc(-3, 6, 0.5, silver);
      disc(3, 6, 0.5, silver);
      line(-3, 6, closed ? 3 : 1, closed ? 6 : 10, gold, 0.48);
      bead(closed ? 3 : 1, closed ? 6 : 10);
    }
    return {
      silver,
      gold,
      cyan,
      red,
      dark,
      rad,
      fmt,
      shape,
      box,
      disc,
      line,
      arrow,
      label,
      wheel,
      arc,
      clip,
      vessel,
      values,
      nearest,
      bead,
      waterColor,
      thermometer,
      switchWire,
    };
  }
  function drawPlan(p, items) {
    p.width = 1080;
    p.height = 900;
    const g = p.getContext('2d');
    g.translate(540, 450);
    g.scale(30, -30);
    for (const o of [...items].sort((a, b) => a.z - b.z)) {
      g.save();
      g.translate(o.x, o.y);
      g.rotate(o.a);
      g.fillStyle = o.color;
      if (o.kind === 'spot') g.globalCompositeOperation = 'lighter';
      if (o.kind === 'lens') {
        g.beginPath();
        g.ellipse(0, 0, o.width / 2, o.height / 2, 0, 0, 2 * Math.PI);
        g.fill();
      } else if (['disc', 'ball', 'spot'].includes(o.kind)) {
        g.beginPath();
        g.arc(0, 0, o.width / 2, 0, Math.PI * 2);
        g.fill();
      } else g.fillRect(-o.width / 2, -o.height / 2, o.width, o.height);
      g.restore();
    }
  }
  return { define, mount, fmt, clip, drawPlan };
})();
