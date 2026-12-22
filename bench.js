BenchLabs.define('dissolution', (kit, shell) => {
  const { silver, gold, cyan, fmt, shape, box, disc, line, label, clip } = kit;
  return {
    meta: [
      '物の溶け方',
      '何 g とける？',
      '黄色い皿をビーカーへ運ぼう。粒の数はイメージだよ',
      'とけた量',
      'g',
      100,
    ],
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
        label(0, 10, 'とけた量　' + fmt(result.value) + ' g', cyan);
        label(0, 6.9, 'とけ残り　' + fmt(result.residue) + ' g', gold);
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
BenchLabs.define('sound', (kit, shell) => {
  const { silver, gold, cyan, fmt, shape, line, label, clip, values } = kit;
  return {
    meta: [
      '音の振動',
      '同じ時間に何回ふるえる？',
      '波形をドラッグしよう。音はボタンを押したときだけ鳴るよ',
      '約9.09ミリ秒間の振動',
      '回',
      8,
    ],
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
      label(0, -12, shown ? '振動 ' + waves + ' 回 ・ スロー表示' : '黄色の丸を動かそう', gold);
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
    meta: [
      '熱の伝わり方',
      'この場所は何度？',
      '温度計を左右に動かそう。材料を変えて熱の流れもくらべよう',
      '温度',
      '℃',
      40,
    ],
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
      label(0, 11, shown ? '温度計　' + fmt(temperature()) + ' ℃' : '黄色の温度計を動かそう', gold);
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
BenchLabs.define('filtration', (kit, shell) => {
  const { silver, gold, cyan, box, disc, line, label, clip, vessel } = kit;
  return {
    meta: [
      'ろ過',
      '砂は何 g 残る？',
      '砂と食塩水の容器をろうとの上へ運ぼう。粒と目の大きさは模式図だよ',
      '残った砂',
      'g',
      20,
    ],
    animationMs: 700,
    draw() {
      const { c, result, shown, progress, drag } = shell;
      const t = progress;
      vessel(3, -10, 13, 8, 6 * t);
      for (const s of [-1, 1]) line(3 + 8 * s, 5, 3 + s, -0.4, silver, 0.35);
      box(3, -0.9, 1.7, 1.4, silver);
      const gap = c.filter === 1 ? 1.7 : c.filter === 0.5 ? 0.85 : 0.35;
      for (let x = -2; x <= 8; x += gap) box(x, 3, 0.26, 0.8, gold, 3);
      line(-2, 3, 8, 3, gold, 0.13);
      label(3, -12.5, shown ? '下に出た砂 ' + result.passed + ' g' : '下のビーカー', cyan);
      if (!shown) {
        const x = drag?.x ?? -11,
          y = drag?.sy ?? 7;
        if (!drag) label(4, 12, '食塩水と砂を注ごう');
        vessel(x, y - 3, 6, 6, 4);
        for (let i = 0; i < c.sand; i++)
          disc(x + ((i % 5) - 2), y - 2.5 + Math.floor(i / 5) * 0.59, 0.26, gold, 4);
        label(x, y + 4.6, c.sand + ' g の砂', gold);
        if (!drag) label(4, 7, '↓ ここへ');
      } else {
        if (t < 1) line(3, 11, 3, -9 + t * 6, cyan, 0.55, 2);
        for (let i = 0; i < c.sand; i++) {
          const u = clip(1.6 * t - i * 0.027, 0, 1),
            r = 0.17 + 0.21 * c.grain;
          const end = result.passed ? -9.4 : 3.65;
          const spread = result.passed ? 1.6 : 1.25;
          disc(
            3 + ((i % 5) - 2) * spread * (result.passed ? clip((u - 0.6) * 2.5, 0, 1) : u),
            10 + (end + Math.floor(i / 5) * r * 2 - 10) * u,
            r,
            gold,
            4,
          );
        }
        label(3, 12, '残った砂 ' + result.value + ' g', gold);
        label(3, 9, '食塩 10 g は水と通る');
      }
    },
    grips() {
      const { shown } = shell;
      return shown ? [] : [[-11, 7, 6, 6]];
    },
    select() {
      const { pin } = shell;
      {
        pin.step = 1;
        pin.value = 5;
      }
    },
    beforeReset() {
      const { c, pin } = shell;
      pin.max = c.sand;
    },
    dragStart(x, y, index) {
      const { drag } = shell;
      drag.x = -11;
      drag.sy = 7;
    },
    drag(x, y) {
      const { drag, draw } = shell;
      drag.x = clip(x, -14, 14);
      drag.sy = clip(y, -9, 9);
      draw();
      return;
    },
    release() {
      const { drag, get } = shell;
      if (Math.abs(drag.x - 3) <= 8 && drag.sy >= 2) get('run').click();
    },
    detail() {
      const { result } = shell;
      return '　通った砂 ' + result.passed + ' g ・ 食塩 10 g は水にとけたまま通る';
    },
  };
});
BenchLabs.define('recrystal', (kit, shell) => {
  const { silver, gold, cyan, fmt, shape, box, disc, line, label, clip, vessel } = kit;
  return {
    meta: [
      '再結晶',
      '結晶は何 g 出る？',
      '温度を変えて「確かめる」を押そう。粒の数や形はイメージだよ',
      '結晶の量',
      'g',
      93,
    ],
    animationMs: 700,
    draw() {
      const { c, result, shown, progress } = shell;
      const level = 3 + c.water * 0.053;
      vessel(-4, -10, 16, 16, level);
      line(10, -7, 10, 7, silver, 0.55);
      for (const n of [20, 40, 60]) {
        const y = (n - 40) * 0.35;
        line(9, y, 11, y, silver);
        label(14, y, n + '℃');
      }
      disc(10, (c.finalTemp - 40) * 0.35, 1.3, gold, 4);
      label(-4, 12, '60℃で限度までとかしたよ');
      label(-4, 9, 'はじめに ' + fmt(result.initial) + ' g', cyan);
      label(
        0,
        -12.4,
        shown ? '出てきた結晶 ' + fmt(result.value) + ' g' : '黄色のつまみで温度を選ぼう',
        gold,
      );
      if (shown && progress > 0) {
        const count = Math.ceil(result.value * 1.4);
        for (let i = 0; i < count; i++) {
          const a = clip(progress * 1.7 - (i % 8) * 0.095, 0, 1);
          if (!a) continue;
          const x = -11 + ((i * 7) % 17) * 0.88,
            y = -9.45 + Math.floor(i / 17) * 0.8;
          shape(
            'box',
            x,
            y + (-10 + level - y) * (1 - a),
            3,
            0.62 * a,
            0.62 * a,
            0.62 * a,
            '#fffada',
            c.solute === 'salt' ? 0 : 0.785,
          );
        }
      }
    },
    grips() {
      const { c } = shell;
      return [[10, (c.finalTemp - 40) * 0.35]];
    },
    select() {
      const { pin } = shell;
      {
        pin.step = 0.05;
        pin.value = 10;
      }
    },
    beforeReset() {
      const { c, pin, core } = shell;
      pin.max = Math.ceil(core.calculate('recrystal', c).initial);
    },
    drag(x, y) {
      const { c, reset } = shell;
      const n = y > 3.5 ? 60 : y < -3.5 ? 20 : 40;
      if (c.finalTemp !== n) {
        c.finalTemp = n;
        reset();
      }
    },
    detail() {
      const { result } = shell;
      return '　水にとけている量 ' + fmt(result.remaining) + ' g';
    },
  };
});
BenchLabs.define('density', (kit, shell) => {
  const { gold, cyan, dark, shape, box, line, label, clip, vessel } = kit;
  const size = () => 5 * Math.cbrt(shell.c.volume / 100);
  return {
    meta: [
      '密度',
      '浮くかな？ 沈むかな？',
      '黄色のブロックを水へ運ぼう。密度は質量を体積で割った値だよ',
      '密度',
      'g/cm³',
      16,
    ],
    animationMs: 700,
    draw() {
      const { c, result, shown, progress, drag } = shell;
      const d = size(),
        ratio = result.value,
        t = progress;
      const end = ratio > 1 ? -10 + d / 2 : ratio === 1 ? -4 : 2 + d * (0.5 - ratio);
      const x = shown ? 5 : (drag?.x ?? -10),
        y = shown ? 7 + (end - 7) * t : (drag?.sy ?? 5);
      vessel(5, -10, 16, 15, 12);
      shape('box', x, y, 5, d, d, d, gold, 0.0);
      line(-3, 2, 13, 2, cyan, 0.16, 9, true);
      label(x, y, c.mass + ' g', dark);
      label(0, 12, c.volume + ' cm³ のブロック');
      label(0, -12.4, '水の密度を 1 g/cm³ とする', cyan);
      if (!shown && !drag) label(5, 7, '水へ ↓');
      if (shown && t === 1)
        label(4, 8, ratio < 1 ? '浮く' : ratio > 1 ? '沈む' : '水中で止まる', gold);
    },
    grips() {
      const { shown } = shell;
      return shown ? [] : [[-10, 5, size(), size()]];
    },
    select() {
      const { pin } = shell;
      {
        pin.step = 0.125;
        pin.value = 1;
      }
    },
    dragStart(x, y, index) {
      const { drag } = shell;
      drag.x = -10;
      drag.sy = 5;
    },
    drag(x, y) {
      const { drag, draw } = shell;
      drag.x = clip(x, -14, 14);
      drag.sy = clip(y, -9, 9);
      draw();
      return;
    },
    release() {
      const { drag, get } = shell;
      if (Math.abs(drag.x - 5) <= 8 && drag.sy <= 6) get('run').click();
    },
    detail() {
      const { result } = shell;
      return '　密度は' + result.waterRelation;
    },
  };
});
BenchLabs.define('friction', (kit, shell) => {
  const { silver, gold, cyan, red, dark, fmt, box, line, arrow, label, clip } = kit;
  let slide = -10;
  return {
    meta: [
      '摩擦',
      '引く力はどれくらい？',
      '黄色の箱を右に引こう。一定の速さで動かすときの力を調べるよ',
      '引く力',
      'N',
      2,
      0.01,
    ],
    animationMs: 1250,
    draw() {
      const { c, result, shown, progress } = shell;
      const w = c.face === 'wide' ? 7 : 4,
        h = 28 / w;
      const x = shown ? Math.max(-9, slide) + (7 - Math.max(-9, slide)) * progress : slide;
      for (let j = -16; j <= 16; j += 1)
        box(j, -6, 0.9, 0.55 + c.surface * (j % 2 === 0 ? 2 : 0), silver);
      line(-16, -5.2, 16, -5.2, silver, 0.3);
      box(x, -5 + h / 2, w, h, gold, 2);
      label(x, -5 + h / 2, c.mass + ' g', dark);
      if (shown) {
        const span = 2 + result.value * 3;
        arrow(x, 4, x + span, 4, cyan);
        arrow(x, -8, x - span, -8, red);
        label(0, 7, '引く力 → ' + fmt(result.value) + ' N', cyan);
        label(0, -11, '← 摩擦力 ' + fmt(result.value) + ' N', '#ffaf99');
      } else label(0, -10, '箱を右へ →', gold);
      label(0, 11, '動摩擦係数 ' + c.surface);
    },
    grips() {
      const { c, shown } = shell;
      return [
        [
          shown ? 7 : slide,
          -5 + (c.face === 'wide' ? 2 : 3.5),
          c.face === 'wide' ? 7 : 4,
          c.face === 'wide' ? 4 : 7,
        ],
      ];
    },
    beforeReset() {
      const { drag } = shell;
      if (!drag) slide = -10;
    },
    drag(x, y) {
      const { shown, chosen, reset } = shell;
      slide = clip(x, -11, 7);
      reset(chosen && !shown);
    },
    release() {
      const { get } = shell;
      if (slide > 0) get('run').click();
    },
    detail() {
      return '　一定の速さで引く力と摩擦力の大きさは同じ';
    },
  };
});
BenchLabs.define('echo', (kit, shell) => {
  const { silver, gold, cyan, dark, fmt, box, label, nearest, bead } = kit;
  return {
    meta: [
      '反響',
      '何秒で音がもどる？',
      '壁を左右に動かそう。音の往復をゆっくり表示するよ',
      '往復時間',
      '秒',
      0.5,
      0.001,
    ],
    animationMs: 1250,
    draw() {
      const { c, result, shown, progress } = shell;
      const wall = -12 + 0.32 * c.distance;
      box(wall + 0.65, 0, 1.3, 15, gold);
      for (let j = -6; j <= 6; j += 2) box(wall + 0.65, j, 1.3, 0.12, dark, 1);
      box(-14, 0, 1.6, 3, silver);
      box(-12.6, 0, 0.8, 5, cyan);
      label(0, 11, '壁まで ' + c.distance + ' m');
      if (shown) {
        const p = 1 - Math.abs(2 * progress - 1),
          x = -12 + p * (wall + 12);
        for (let i = -2; i <= 2; i++)
          bead(x - 0.12 * i * i, i * 0.95, progress < 0.5 ? gold : cyan, 0.76);
        label(
          0,
          -10,
          progress < 0.5
            ? '音が進む →'
            : progress < 1
              ? '← はね返る'
              : 'もどった！ ' + fmt(result.value) + ' 秒',
          cyan,
        );
      } else label(0, -10, '← 壁を動かそう →', gold);
    },
    grips() {
      const { c } = shell;
      return [[-11.35 + 0.32 * c.distance, 0, 1.3, 15]];
    },
    drag(x, y) {
      const { c, reset } = shell;
      c.distance = nearest('distance', (x + 12) / 0.32);
      reset();
    },
    detail() {
      const { result } = shell;
      return '　往復 ' + result.roundTrip + ' m';
    },
  };
});
BenchLabs.define('compression', (kit, shell) => {
  const { fmt, nearest } = kit;
  return {
    meta: [
      '空気の圧縮',
      '押すと圧力は？',
      'ピストンを左右に動かそう。温度は一定だよ',
      '絶対圧',
      'kPa',
      210,
      1,
    ],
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
