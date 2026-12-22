BenchLabs.define('condensation', (kit, shell) => {
  const { cyan, fmt, label, vessel, nearest, bead, thermometer } = kit;
  return {
    meta: [
      '結露',
      'コップに水滴がつく？',
      '温度計でコップの表面温度を変えよう',
      '水滴',
      '',
      1,
      1,
      ['つかない', 'つく'],
    ],
    animationMs: 1250,
    draw() {
      const { c, result, shown, progress } = shell;
      vessel(-3, -8, 14, 14, 9);
      thermometer(12, (c.surface - 17.5) / 1.5, c.surface);
      label(-4, 11, '室温 ' + c.air + '℃ ・ 湿度 ' + c.humidity + '%');
      if (shown && result.margin > 0)
        for (let i = 0; i < 14 * progress; i++) {
          bead(i % 2 ? 4.6 : -10.6, 4 - Math.floor(i / 2) * 1.7, cyan, 0.65 + (i % 3) * 0.21);
        }
      label(-2, -11, shown ? '露点 ' + fmt(result.dew) + '℃' : 'コップの外側を見よう', cyan);
    },
    grips() {
      const { c } = shell;
      return [[12, (c.surface - 17.5) / 1.5]];
    },
    drag(x, y) {
      const { c, reset } = shell;
      c.surface = nearest('surface', 17.5 + 1.5 * y);
      reset();
    },
    answer() {
      const { result, lab } = shell;
      return lab[7][Number(result.margin > 0)];
    },
    detail() {
      const { result } = shell;
      return '　露点 ' + fmt(result.dew) + '℃ ・ ' + result.state;
    },
  };
});
BenchLabs.define('cloud', (kit, shell) => {
  const { silver, gold, cyan, fmt, box, line, label, values, nearest, bead } = kit;
  return {
    meta: [
      '雲のでき方',
      '雲ができ始める？',
      '空気のかたまりを上へ。雲ができ始めた高さで止まるよ',
      '雲',
      '',
      1,
      1,
      ['できない', 'でき始める'],
    ],
    animationMs: 1250,
    draw() {
      const { c, result, shown, progress } = shell;
      const z = shown ? result.height * progress : c.altitude,
        y = -9 + z / 80;
      box(0, -10.7, 32, 1, '#69b98c');
      for (const n of values('altitude')) line(-14, -9 + n / 80, -12, -9 + n / 80, silver);
      line(-11, -9, -11, -9 + c.altitude / 80, gold, 0.24);
      if (shown && progress === 1 && result.saturated) {
        for (let i = -3; i <= 3; i++)
          bead(i * 1.55, y + (i % 2) * 0.45, '#f4fcff', 2.8 + progress, 3);
      } else bead(0, y, gold, 3.8);
      label(0, 13, '目標 ' + c.altitude + ' m');
      label(
        0,
        -13,
        shown && progress === 1
          ? '到達 ' + Math.round(z) + ' m ・ ' + fmt(result.temperature) + '℃'
          : shown
            ? '上昇中 ' + Math.round(z) + ' m'
            : '空気を上に動かそう ↑',
        cyan,
      );
    },
    grips() {
      const { c, result, shown } = shell;
      return [[0, -9 + (shown ? result.height : c.altitude) / 80]];
    },
    drag(x, y) {
      const { c, reset } = shell;
      c.altitude = nearest('altitude', (y + 9) * 80);
      reset();
    },
    answer() {
      const { result, lab } = shell;
      return lab[7][Number(result.saturated)];
    },
    detail() {
      const { result } = shell;
      return result.saturated
        ? '　約 ' + Math.round(result.height) + ' m で湿度100%'
        : '　湿度 ' + fmt(result.value) + '%';
    },
  };
});
BenchLabs.define('convection', (kit, shell) => {
  const { silver, gold, cyan, fmt, box, line, arrow, label, vessel, nearest, bead, waterColor } =
    kit;
  return {
    meta: [
      '水の対流',
      '下の水は上がる？',
      '上下の水をそれぞれ左右になぞって温度を変えよう',
      '下からの対流',
      '',
      1,
      1,
      ['起きにくい', '起きやすい'],
    ],
    animationMs: 1250,
    draw() {
      const { c, result, shown, progress } = shell;
      vessel(0, -9, 24, 19, 0);
      for (const side of [1, -1]) {
        const t = side > 0 ? c.top : c.bottom,
          y = side * 4.5;
        box(0, y, 23.6, 8.9, waterColor(t));
        line(-10, y, 10, y, silver, 0.15);
        bead((t - 25) / 1.5, y);
        label(0, y + 2, t + '℃');
      }
      label(0, 12, '← 冷たく　温かく →');
      if (shown && result.unstable) {
        arrow(-5, -6, -5, 6, gold, 0.5);
        arrow(5, 6, 5, -6, cyan, 0.5);
        bead(-5, -5 + 9 * progress, gold, 1.2);
        bead(5, 5 - 9 * progress, cyan, 1.2);
      }
      label(
        0,
        -12,
        shown
          ? result.unstable
            ? '下の軽い水が上がる'
            : '上下の入れ替わりは起きにくい'
          : '上と下の温度を変えよう',
      );
    },
    grips() {
      const { c } = shell;
      return [
        [(c.top - 25) / 1.5, 4.5],
        [(c.bottom - 25) / 1.5, -4.5],
      ];
    },
    drag(x, y) {
      const { c, drag, reset } = shell;
      const key = drag.y > 0 ? 'top' : 'bottom';
      c[key] = nearest(key, 25 + x * 1.5);
      reset();
    },
    answer() {
      const { result, lab } = shell;
      return lab[7][Number(result.unstable)];
    },
    detail() {
      const { result } = shell;
      return '　上 ' + fmt(result.topDensity) + '、下 ' + fmt(result.bottomDensity) + ' kg/m³';
    },
  };
});
BenchLabs.define('heatmix', (kit, shell) => {
  const { gold, fmt, box, line, label, vessel, nearest, bead, waterColor } = kit;
  return {
    meta: [
      '水を混ぜる',
      '混ぜたら何度？',
      '左右の容器の水面を上下に動かし、水の量を変えよう',
      '混ぜた温度',
      '℃',
      40,
      0.1,
    ],
    animationMs: 1250,
    draw() {
      const { c, result, shown, progress } = shell;
      for (const sign of [-1, 1]) {
        const m = sign < 0 ? c.warmMass : c.coolMass,
          t = sign < 0 ? c.warmTemp : c.coolTemp,
          x = sign * 9;
        vessel(x, -2, 9, 10, 0);
        const h = (m / 25) * (1 - progress);
        if (h > 0.01) box(x, -2 + h / 2, 8.6, h, waterColor(t));
        label(x, 11, t + '℃ ・ ' + m + ' g');
        if (!shown) bead(x, h - 2);
        if (progress > 0 && progress < 1) line(x, -2, sign * 4, -8, waterColor(t), 0.55);
      }
      vessel(0, -11, 18, 7, 0);
      const fill = (result.totalMass / 65) * progress;
      if (fill > 0) box(0, -11 + fill / 2, 17.6, fill, waterColor(result.value));
      label(
        0,
        -13,
        shown ? '混ぜると ' + fmt(result.value) + '℃' : '水面の丸を上下に動かそう',
        gold,
      );
    },
    grips() {
      const { c, shown } = shell;
      return [
        [-9, shown ? -2 : c.warmMass / 25 - 2],
        [9, shown ? -2 : c.coolMass / 25 - 2],
      ];
    },
    select() {
      const { pin } = shell;
      {
        pin.min = 10;
        pin.value = 25;
      }
    },
    drag(x, y) {
      const { c, drag, reset } = shell;
      const key = drag.x0 < 0 ? 'warmMass' : 'coolMass';
      c[key] = nearest(key, (y + 2) * 25);
      reset();
    },
    detail() {
      const { result } = shell;
      return '　合計 ' + result.totalMass + ' g';
    },
  };
});
BenchLabs.define('melting', (kit, shell) => {
  const { silver, gold, fmt, shape, box, line, label, clip, vessel, values, bead } = kit;
  return {
    meta: [
      '氷がとける',
      '氷は何 g とける？',
      '下のつまみで0℃の氷に与える熱量を変えよう',
      'とける量',
      'g',
      100,
      1,
    ],
    animationMs: 1250,
    draw() {
      const { c, result, shown, progress } = shell;
      vessel(0, -4, 20, 12, 0);
      const water = progress * result.value;
      if (water > 0) box(0, -4 + water * 0.04, 19.6, water * 0.08, '#2583c3');
      for (let i = 0; i < (c.mass - water - 1e-7) / 10; i++) {
        shape(
          'box',
          -7.2 + (i % 5) * 3.6,
          -2.1 + Math.floor(i / 5) * 3.5 + water * 0.074,
          3,
          3,
          3,
          3,
          '#a8efff',
          0.07,
        );
      }
      label(0, 11, shown ? '残った氷 ' + fmt(result.remaining) + ' g' : '0℃の氷 ' + c.mass + ' g');
      line(-12, -8, 12, -8, silver);
      values('energy').forEach((v, i) =>
        bead(i * 4.8 - 12, -8, v === c.energy ? gold : silver, v === c.energy ? 2 : 0.65),
      );
      label(0, -12, '与える熱 ' + c.energy + ' kJ', gold);
    },
    grips() {
      const { c } = shell;
      return [[values('energy').indexOf(c.energy) * 4.8 - 12, -8]];
    },
    beforeReset() {
      const { c, pin } = shell;
      pin.max = c.mass;
    },
    drag(x, y) {
      const { c, reset } = shell;
      c.energy = values('energy')[clip(Math.round((x + 12) / 4.8), 0, 5)];
      reset();
    },
    detail() {
      const { result } = shell;
      return (
        '　残った氷 ' +
        fmt(result.remaining) +
        ' g' +
        (result.excess > 0 ? '（余った熱での温度変化は省略）' : '')
      );
    },
  };
});
BenchLabs.define('reactionheat', (kit, shell) => {
  const { gold, dark, fmt, box, disc, arrow, label, vessel, bead } = kit;
  return {
    meta: [
      '発熱と吸熱',
      '周りの水は何度？',
      '熱の矢印を外か内に動かそう。最初の水は20℃だよ',
      '周りの水温',
      '℃',
      30,
      0.1,
    ],
    animationMs: 1250,
    draw() {
      const { c, result, progress } = shell;
      vessel(0, -8, 26, 16, 0);
      const t = 20 + result.delta * progress;
      box(0, -1, 25.5, 13.6, t === 20 ? '#2787a9' : t > 20 ? '#bd6440' : '#2856b4');
      disc(0, 0, 3.8, dark, 2);
      label(0, 0, '反応');
      const out = c.process === 'exo',
        a = out ? 4 : 11,
        b = 15 - a;
      for (const s of [-1, 1]) {
        arrow(s * a, 0, s * b, 0, gold, 0.45);
        bead(s * (a + (b - a) * (0.16 + 0.52 * progress)), 0, gold, 1.3);
      }
      label(0, 11, '周りの水 ' + c.mass + ' g ・ ' + fmt(t) + '℃');
      label(0, -11, (out ? '反応から水へ ' : '水から反応へ ') + c.energy + ' J', gold);
    },
    grips() {
      return [
        [-7.5, 0, 7, 1],
        [7.5, 0, 7, 1],
      ];
    },
    select() {
      const { pin } = shell;
      {
        pin.min = 12;
        pin.value = 20;
      }
    },
    drag(x, y) {
      const { c, reset } = shell;
      c.process = Math.abs(x) > 6 ? 'exo' : 'endo';
      reset();
    },
    detail() {
      const { result } = shell;
      return '　水温の変化 ' + fmt(result.delta) + '℃';
    },
  };
});
BenchLabs.define('circuit', (kit, shell) => {
  const { silver, gold, cyan, red, dark, fmt, box, line, arrow, label, bead, switchWire } = kit;
  return {
    meta: [
      '電気回路',
      'どれだけ電流が流れる？',
      '黄色のスイッチを上下に動かそう。矢印は電流の向きだよ',
      '回路全体の電流',
      'A',
      0.6,
      0.005,
    ],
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
      label(0, -11, shown ? '電流 ' + fmt(result.value) + ' A' : 'スイッチを上下に動かそう', cyan);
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
BenchLabs.define('chemicalcell', (kit, shell) => {
  const { silver, cyan, box, line, label, clip, vessel, bead, switchWire } = kit;
  return {
    meta: [
      '化学電池',
      '電子は何個移動する？',
      '上の導線を上下に動かし、イオンの通り道も変えてみよう',
      '移動する電子',
      '個',
      8,
      1,
    ],
    animationMs: 1250,
    draw() {
      const { c, result, shown, progress } = shell;
      switchWire(c.wire === 'closed');
      for (const s of [-1, 1]) {
        vessel(s * 10, -9, 10, 10, 7);
        line(s * 11, 6, s * 11, -6, silver, 0.38);
        box(s * 11, -3, 2, 10, s < 0 ? silver : '#eb9755', 4);
        label(s * 11, -11, s < 0 ? '亜鉛' : '銅');
      }
      if (c.ionpath === 'present') {
        for (const s of [-1, 1]) line(7 * s, 1, 7 * s, -4, '#92efc9', 0.9);
        line(-7, 1, 7, 1, '#92efc9', 0.9);
      }
      label(0, -5, c.ionpath === 'present' ? '通り道あり' : '通り道なし');
      if (shown && result.active) {
        for (let i = 0; i < result.value; i++) {
          const t = clip(progress * 1.6 - i * 0.08, 0, 1);
          if (t > 0 && t < 1) bead(-11 + 22 * t, 6, cyan, 0.8);
        }
        for (let i = 0; i < result.pairs * progress; i++) bead(9.7, -3 - i * 1.25, '#eb9755', 1);
      }
      label(
        0,
        13,
        shown
          ? '電子 ' + result.value + ' 個' + (result.active ? '　亜鉛 → 銅' : '')
          : '導線をつなごう',
        cyan,
      );
    },
    grips() {
      const { c } = shell;
      return [c.wire === 'closed' ? [3, 6] : [1, 10], [0, c.ionpath === 'present' ? 1 : -2, 14, 1]];
    },
    drag(x, y) {
      const { c, drag, reset } = shell;
      if (drag.y > 4) c.wire = y < 8 ? 'closed' : 'open';
      else c.ionpath = y < 1 ? 'present' : 'absent';
      reset();
    },
    detail() {
      const { result } = shell;
      return result.active ? '　亜鉛から銅へ' : '　導線とイオンの通り道の両方が必要';
    },
  };
});
BenchLabs.define('ph', (kit, shell) => {
  const { silver, gold, cyan, box, label, clip, vessel, values, bead } = kit;
  return {
    meta: [
      '水溶液の性質',
      'BTB液は何色に？',
      'スポイトを調べたい試料の上に動かそう。値は一例だよ',
      'BTB液の色',
      '',
      2,
      1,
      ['黄', '緑付近', '青'],
    ],
    animationMs: 1250,
    draw() {
      const { c, result, shown, progress } = shell;
      const index = values('sample').indexOf(c.sample),
        x = index * 6 - 12;
      for (let i = 0; i < 5; i++) {
        const a = i * 6 - 12;
        vessel(a, -6, 4, 8, 0);
        const selected = i === index;
        box(
          a,
          -3.5,
          3.6,
          4.6,
          shown && selected && progress > 0.55
            ? ['#ffe342', '#48ba72', '#3280ff'][result.category]
            : '#afdcec',
        );
        label(a, -8, ['食酢', '水', '重曹水', 'レモン水', '食塩水'][i], selected ? gold : silver);
      }
      box(x, 7, 1, 5, silver);
      bead(x, 9, gold, 2.6);
      if (shown && progress < 0.6) bead(x, 4 - 9 * progress, cyan, 0.8);
      label(0, 13, 'BTB液のスポイト', gold);
      label(
        0,
        -12,
        shown
          ? result.property + ' ・ ' + result.indicator + ' ・ pH ' + result.value
          : 'スポイトを左右に動かそう',
      );
    },
    grips() {
      const { c } = shell;
      return [[values('sample').indexOf(c.sample) * 6 - 12, 7, 2, 6]];
    },
    drag(x, y) {
      const { c, reset } = shell;
      c.sample = values('sample')[clip(Math.round((x + 12) / 6), 0, 4)];
      reset();
    },
    answer() {
      const { result } = shell;
      return result.indicator;
    },
    detail() {
      const { result } = shell;
      return '　' + result.property + ' ・ pH ' + result.value;
    },
  };
});
BenchLabs.define('masschange', (kit, shell) => {
  const { gold, cyan, line, label, clip, vessel, bead } = kit;
  return {
    meta: [
      '質量保存',
      '気体が出ると軽くなる？',
      '黄色の枠の右端を動かし、質量を数える範囲を変えよう',
      '範囲内の質量',
      'g',
      100,
      1,
    ],
    animationMs: 1250,
    draw() {
      const { c, result, shown, progress } = shell;
      const right = c.scope === 'total' ? 14 : 1;
      vessel(-7, -6, 10, 11, 6);
      for (const y of [-8, 9]) line(-14, y, right, y, gold, 0.25);
      for (const x of [-14, right]) line(x, -8, x, 9, gold, 0.25);
      bead(right, 0);
      for (let i = 0; i < c.gas; i++) {
        const t = clip(progress * 1.5 - i * 0.12, 0, 1);
        bead(-10 + i * 1.4 + 13 * t, -3 + 8 * t + 5 * Math.sin(t * Math.PI) - i * 0.6, cyan, 1);
      }
      label(0, 12, 'はじめの質量 100 g');
      label(7, -4, '気体 ' + c.gas + ' g');
      label(0, -12, shown ? '枠の中 ' + result.value + ' g' : '黄色の枠を広げよう', gold);
    },
    grips() {
      const { c } = shell;
      return [[c.scope === 'total' ? 14 : 1, 0]];
    },
    select() {
      const { pin } = shell;
      pin.min = 95;
      pin.value = 100;
    },
    drag(x, y) {
      const { c, reset } = shell;
      c.scope = x > 6 ? 'total' : 'remaining';
      reset();
    },
    detail() {
      const { result } = shell;
      return '　容器内 ' + result.remaining + ' g ＋ 気体 ' + result.escaped + ' g ＝ 100 g';
    },
  };
});
const LabBench = {
  mount(root, core, reduced, playTone, stopTone, record) {
    const get = (id) => root.querySelector('#bx-' + id);
    let model,
      id,
      c,
      lab,
      result,
      shown = false,
      frame,
      progress = 0,
      items,
      labels,
      drag;
    const logs = {};
    let chosen = false,
      colorGuess = '';

    let active;
    const { fmt, clip } = BenchLabs;
    const labs = BenchLabs.mount({
      core,
      get,
      reset,
      draw,
      stopTone,
      get c() {
        return c;
      },
      get result() {
        return result;
      },
      get shown() {
        return shown;
      },
      get progress() {
        return progress;
      },
      get chosen() {
        return chosen;
      },
      get pin() {
        return pin;
      },
      get drag() {
        return drag;
      },
      get lab() {
        return lab;
      },
      get items() {
        return items;
      },
      get labels() {
        return labels;
      },
      get experiment() {
        return core.experiments[id];
      },
    });
    root.innerHTML = `<div class="bx-tabs">${Object.entries(labs)
      .map(([id, l]) => `<button data-lab3="${id}">${l.meta[0]}</button>`)
      .join('')}</div>
  <section>
    <div class="lv-scene">
      <div class="sw-caption"><b id="bx-name"></b><span id="bx-kind">3D</span></div>
      <div id="bx-stage"><canvas id="bx-canvas"></canvas><canvas id="bx-plan" hidden></canvas><div id="bx-labels"></div></div>
      <div id="bx-tip" class="lv-tip"></div>
    </div>
    <div class="sw-controls">
      <h1 id="bx-title"></h1><div id="bx-fields"></div>
      <button hidden id="bx-hear">音を聞く</button>
      <label hidden id="bx-distance">温度計の位置<input type="range" id="bx-probe" min="0" max="100"></label>
      <label for="bx-pin" id="bx-guess"></label>
      <input type="range" id="bx-pin" min="0">
      <div id="bx-colors" class="bx-choices" hidden></div>
      <button id="bx-run">確かめる</button>
      <p id="bx-result" role="status"></p>
      <details hidden id="bx-record"><summary>くらべた記録</summary><div id="bx-log"></div></details>
    </div>
  </section>
  <details><summary>おとなの方へ</summary><p id="bx-note"></p></details>`;
    const stage = get('stage'),
      canvas = get('canvas'),
      pin = get('pin');
    function plan() {
      const p = get('plan');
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
    const handles = document.createElement('div');
    stage.append(handles);
    function syncHandles() {
      if (drag) return;
      const targets = active.grips();
      const unit = stage.clientWidth / 36;
      targets.forEach(([x, y, w = 0, h = 0], i) => {
        const el = handles.children[i] || handles.appendChild(document.createElement('span'));
        el.className = 'bx-grip';
        const width = Math.max(48, w * unit),
          height = Math.max(48, h * unit);
        el.style.cssText =
          'left:' +
          ((x + 18) * unit - width / 2) +
          'px;top:' +
          ((15 - y) * unit - height / 2) +
          'px;width:' +
          width +
          'px;height:' +
          height +
          'px;border-radius:' +
          (width === 48 && height === 48 ? '50%' : '8px');
      });
      while (handles.children.length > targets.length) handles.lastChild.remove();
    }
    let inFrame = true;
    function draw() {
      if (!stage.clientWidth) return;
      items = [];
      labels = [];
      active.draw();
      get('labels').innerHTML = labels.join('');
      syncHandles();
      if (model) model.draw(items);
      else plan();
    }
    function reset(selected = false) {
      chosen = selected === true;
      if (!chosen) colorGuess = '';
      get('colors')
        .querySelectorAll('button')
        .forEach((b) => b.setAttribute('aria-pressed', String(colorGuess === b.textContent)));
      cancelAnimationFrame(frame);
      shown = false;
      progress = 0;
      active.beforeReset?.();
      result = core.calculate(id, c);
      get('run').disabled = !chosen;
      get('result').textContent = '';
      const guess = !!active.colorChoices
        ? colorGuess
        : (lab[7]?.[Number(pin.value)] ?? pin.value + ' ' + lab[4]);
      pin.setAttribute('aria-valuetext', chosen ? guess : '未選択');
      get('guess').textContent = chosen
        ? lab[3] + 'の予想　' + guess
        : !!active.colorChoices
          ? '色を予想しよう'
          : '予想を動かそう（' + lab[3] + '）';
      root
        .querySelectorAll('[data-bx]')
        .forEach((el) =>
          el.setAttribute('aria-pressed', String(String(c[el.dataset.bx]) === el.dataset.val)),
        );
      draw();
    }
    function select(key) {
      stop();

      id = key;
      active = labs[id];
      lab = active.meta;
      c = core.defaults(id);
      drag = null;
      get('probe').value = 50;
      get('hear').hidden = !active.audio;
      get('distance').hidden = !active.moveProbe;
      const ex = core.experiments[id];
      pin.hidden = !!active.colorChoices;
      get('colors').hidden = !active.colorChoices;
      get('colors').replaceChildren();
      if (!!active.colorChoices)
        for (const color of core.LIGHT_COLORS) {
          const b = document.createElement('button');
          b.textContent = color;
          b.onclick = () => {
            colorGuess = color;
            reset(true);
          };
          get('colors').append(b);
        }
      get('fields').classList.toggle('bx-rgb', !!active.colorChoices);
      get('name').textContent = lab[0];
      get('title').textContent = lab[1];
      get('tip').textContent = lab[2];

      get('run').textContent = active.runText || '確かめる';
      get('note').textContent = ex.advanced + ' ' + ex.assumption + (active.note || '');
      get('fields').innerHTML = ex.variables
        .map(
          (v) =>
            `<b>${v.name}</b><div class="bx-choices">${v.values.map((x, n) => `<button data-bx="${v.id}" data-val="${x}">${!!active.colorChoices ? (x ? '中央に重ねる' : '外に戻す') : v.labels?.[n] || x + v.unit}</button>`).join('')}</div>`,
        )
        .join('');
      root.querySelectorAll('[data-bx]').forEach(
        (b) =>
          (b.onclick = () => {
            c[b.dataset.bx] = ex.variables
              .find((v) => b.dataset.bx === v.id)
              .values.find((x) => String(x) === b.dataset.val);
            active.change?.(b.dataset.bx);
            reset();
          }),
      );
      root
        .querySelectorAll('[data-lab3]')
        .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lab3 === id)));

      pin.max = lab[5];
      pin.min = 0;
      pin.step = lab[4] === '°' ? 1 : 0.1;
      pin.value = lab[4] === '°' ? 30 : 1;
      if (lab[6]) {
        pin.step = lab[6];
        pin.min = 0;
        pin.value = lab[7] ? 0 : lab[5] / 2;
      }
      active.select?.();
      logs[id] ??= [];
      history();
      reset();
    }
    function history() {
      get('record').hidden = !logs[id].length;
      get('log').innerHTML = logs[id].join('<br>');
    }
    get('run').onclick = () => {
      if (!chosen || shown) return;
      shown = true;
      get('run').disabled = true;

      const answer = active.answer?.() ?? fmt(result.value) + ' ' + lab[4];
      const extra = active.detail?.() || '';
      get('result').textContent = (active.prefix || '') + lab[3] + ' ' + answer + extra;
      const row =
        active.row?.() ??
        core.experiments[id].variables
          .map((v) => v.labels?.[v.values.indexOf(c[v.id])] || c[v.id] + v.unit)
          .join('・');
      const prediction = pin.getAttribute('aria-valuetext');
      const delta = Math.abs(parseFloat(answer) - Number(pin.value));
      get('result').textContent +=
        '　' +
        (!!active.colorChoices || lab[7]
          ? prediction === answer
            ? '予想どおり'
            : '予想とちがった'
          : '予想との差 ' + fmt(delta) + ' ' + lab[4]);

      record(id, active.conditions?.() ?? c, prediction, get('result').textContent);
      logs[id].unshift(
        row +
          '（予想 ' +
          prediction +
          '）' +
          (active.position?.() || '') +
          ' → ' +
          answer +
          (isMore(id) ? extra : ''),
      );
      logs[id].length = Math.min(6, logs[id].length);
      history();
      const start = performance.now();
      function animate(now) {
        progress =
          !inFrame || reduced || !active.animationMs
            ? 1
            : clip((now - start) / active.animationMs, 0, 1);
        draw();
        if (progress < 1) frame = requestAnimationFrame(animate);
      }
      animate(start);
    };
    function point(e) {
      const r = stage.getBoundingClientRect();
      return [
        ((e.clientX - r.left) / r.width) * 36 - 18,
        15 - ((e.clientY - r.top) / r.height) * 30,
      ];
    }
    stage.onpointerdown = (e) => {
      if (drag || e.button !== 0) return;
      const [x, y] = point(e);
      if (!e.target.classList.contains('bx-grip')) return;
      drag = { id: e.pointerId, y, x0: x, ...c };
      stage.setPointerCapture(e.pointerId);

      active.dragStart?.(x, y, Array.from(handles.children).indexOf(e.target));
    };
    stage.onpointermove = (e) => {
      if (e.pointerId !== drag?.id) return;
      const [x, y] = point(e);
      active.drag(x, y);
    };
    stage.onpointerup = (e) => {
      if (drag?.id !== e.pointerId) return;
      active.release?.();
    };
    stage.onlostpointercapture = () => {
      if (drag) active.cancel?.();
      drag = null;
      draw();
    };
    get('probe').oninput = () => active.moveProbe?.();
    get('hear').onclick = () => playTone({ ...c });
    function stop() {
      cancelAnimationFrame(frame);
      stopTone();
      drag = null;
      if (shown) progress = 1;
    }
    // prettier-ignore
    const groups={
    labs:['pulley','buoyancy','reflection','refraction','lens','rgb'],
    morelab:['dissolution','sound','conduction'],
    matter:['filtration','recrystal','density'],
    forces:['friction','echo','compression','gasexpand'],
    weather:['condensation','cloud','convection'],
    thermal:['heatmix','melting','reactionheat'],
    chemistry:['circuit','chemicalcell','ph','masschange']
  };
    const isMore = (k) => !groups.labs.includes(k);
    function group(tab) {
      const keys = groups[tab];
      root.querySelector('.bx-tabs').classList.toggle('four', keys.length === 4);
      root.querySelector('.bx-tabs').classList.toggle('more', keys.length === 3);
      root
        .querySelectorAll('[data-lab3]')
        .forEach((b) => (b.hidden = !keys.includes(b.dataset.lab3)));
      if (!keys.includes(id)) select(keys[0]);
    }
    function fallback() {
      canvas.hidden = true;
      get('plan').hidden = false;
      get('kind').textContent = '2D';
      model?.dispose();
      model = null;
      if (id) draw();
    }
    try {
      model = window.createBench?.(canvas, fallback);
    } catch {}
    if (!model) fallback();
    pin.oninput = pin.onpointerup = () => reset(true);
    pin.onkeydown = (e) => {
      if (['Enter', ' '].includes(e.key)) {
        e.preventDefault();
        reset(true);
      }
    };
    root.querySelectorAll('[data-lab3]').forEach((b) => (b.onclick = () => select(b.dataset.lab3)));
    group('labs');
    const watch = new IntersectionObserver((entries) => {
      inFrame = entries.at(-1).isIntersecting;
      if (!inFrame) {
        cancelAnimationFrame(frame);
        if (shown) progress = 1;
      } else draw();
    });
    watch.observe(stage);
    const observer = new ResizeObserver(draw);
    observer.observe(stage);
    return {
      group,
      stop,
      redraw: draw,
      dispose() {
        watch.disconnect();
        stop();
        observer.disconnect();
        cancelAnimationFrame(frame);
        model?.dispose();
      },
    };
  },
};
