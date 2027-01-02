(() => {
  const glass = '#82bbcc',
    ink = '#204158',
    flame = '#ff7c1f',
    white = '#ffffff',
    water = '#97d7ef',
    green = '#2a806f';
  SchoolPlay.activities.combustion = {
    question: '燃え方や空気はどう変わる？',
    middle: '燃える前は酸素 約21%、二酸化炭素 約0.04%。石灰水は透明。',
    note: '木や紙が燃えるときも二酸化炭素ができます。火は学校で先生とだけ使います。',
    draw({ box, ball, label }, c, p, t, step) {
      const jarY = c.scene ? 126 : 65 + 61 * t;
      const vent = !c.scene && c.vent > 0;
      const bottom = jarY + (vent ? 68 : 91);
      box(182, 227, 320, 14, ink);
      for (const x of [89, 271]) box(x, (jarY - 82 + bottom) / 2, 8, bottom - jarY + 82, glass);
      if (c.scene || c.vent !== 2) box(180, jarY - 81, 194, 11, ink);
      const y = c.scene === 1 ? 99 + t * 81 : 180;
      box(180, y, 29, 75, '#e6bb76');
      box(180, y - 40, 4, 14, ink);
      let h = 37;
      if ((!c.scene && c.vent < 2) || c.scene === 2) h *= Math.min(1, (1 - t) * 3);
      if (c.scene === 1) h *= c.gas === 1 ? 1 + t : c.gas === 0 ? 1 : Math.max(0, 1 - t * 3);
      if (h > 0) {
        ball(180, y - 46 - h / 2, h * 0.56, h, flame);
        ball(180, y - 46 - h * 0.3, h * 0.26, h * 0.6, '#ffe477');
      }
      if (!c.scene) {
        box(49, 195, 6, 44, '#87482b');
        label(46, 155, '線こう');
        for (let i = 0; i < 14; i++) {
          const f = (i / 14 + t) % 1;
          const flow = c.vent === 2 && t > 0;
          ball(
            flow ? Math.min(123, 43 + f * 290) : 41 + 9 * Math.sin(i + t * 7),
            flow ? 207 - Math.max(0, f - 0.28) * 275 : 173 - f * 76,
            9,
            8,
            '#80929e',
          );
        }
        return [180, jarY - 37, 0, 61];
      }
      if (c.scene === 1) {
        label(73, 62, ['空気', '酸素', 'ちっ素', '二酸化炭素'][c.gas]);
        return [180, y, 0, 81];
      }
      const x = step ? 305 : 312 - 66 * t,
        after = step && t === 1;
      box(x, 139, 18, 100, ink);
      box(x, 132, 12, 80, white);
      box(x, 171, 11, after ? 11 : 27, green);
      box(51, 186, 54, 65, glass);
      box(51, 181, 45, 57, after ? white : water);
      label(49, 143, '石灰水');
      if (step || t === 1) {
        label(180, 23, after ? '酸素 17% ／ 二酸化炭素 3%' : '酸素 21% ／ 二酸化炭素 0.04%');
      }
      return step ? [180, 151, 0, 65] : [x, 139, -66, 0];
    },
  };
  SchoolPlay.activities.metalsolution = {
    question: '金属はどうなる？',
    middle: 'うすい塩酸にとけた液を蒸発させ、固体を取り出しました。',
    note: '薬品は学校で先生とだけ使います。',
    draw({ box, ball, label }, c, p, t, step) {
      function cup(x, level) {
        box(x, 218, 114, 7, glass);
        for (const side of [-54, 54]) box(x + side, 140, 6, 161, glass);
        if (level > 0) box(x, 214 - level / 2, 100, level, water, 0, 0.78);
      }
      function metal(x, y, size = 1) {
        if (size > 0) box(x, y, 45 * size, 18 * size, c.metal ? '#aec3ce' : '#55657a');
      }
      function bubbles(x, y, color) {
        for (let i = 0; i < 9; i++)
          ball(x + 24 * Math.sin(i * 8), y - ((t * 3 + i / 9) % 1) * 65, 7, 7, color);
      }
      if (!c.scene) {
        cup(181, 102);
        metal(181, 38 + 158 * Math.min(1, t * 1.8), p.dissolves ? Math.min(1, (1 - t) * 2.1) : 1);
        if (c.liquid === 2) {
          bubbles(178, 179, '#357fa1');
          label(180, 248, 'はじめからあるあわ ・ 二酸化炭素');
        } else if (p.dissolves && t > 0.32) {
          bubbles(181, 192, white);
          label(180, 248, '金属から出たあわ');
        }
        return [181, 38 + 158 * Math.min(1, t * 1.8), 0, 158];
      }
      function crystals(x, y, scale) {
        if (scale > 0)
          for (let i = -2; i <= 2; i++) box(x + i * 10, y - 6 * (i % 2), 9 * scale, 13 * scale, green);
      }
      if (!step) {
        cup(180, 92 * (1 - t));
        crystals(180, 205, t);
        label(180, 246, '塩酸にとけた液');
        return [180, 135, 0, -76];
      }
      label(88, 27, '元の金属');
      label(265, 27, '出てきた固体');
      if (c.test === 0) {
        for (const x of [88, 265]) {
          box(x, 63 + 72 * t, 78, 30, '#ba4641');
          box(x + 20, 63 + 72 * t, 39, 30, '#326caa');
        }
        metal(88, 202 - (c.metal ? 0 : 43 * t));
        crystals(265, 202, 1);
      } else {
        cup(88, 90);
        cup(265, 90);
        const y = 54 + 144 * Math.min(1, t * 1.7),
          scale = Math.min(1, (1 - t) * 2);
        metal(88, y, c.test === 2 ? scale : 1);
        crystals(265, y, scale);
        if (c.test === 2 && t > 0.4) bubbles(88, 192, white);
      }
      label(180, 248, ['磁石', '水', 'うすい塩酸'][c.test]);
      return [265, 60, 0, 104];
    },
  };
})();
