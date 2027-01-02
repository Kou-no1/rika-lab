(() => {
  const blue = '#2264a7',
    red = '#cd4339',
    ink = '#22435b',
    steel = '#668099',
    gold = '#ecad43',
    teal = '#147569';
  SchoolPlay.activities.magnet = {
    question: 'どんな力がはたらくかな？',
    middle: 'くぎをじしゃくからはなしたよ。',
    draw({ box, ball, label }, c, p, t, step) {
      function bar(x, y, flip) {
        box(x - 24, y, 48, 34, flip ? blue : red);
        box(x + 24, y, 48, 34, flip ? red : blue);
        label(x - 24, y - 26, flip ? 'S' : 'N');
        label(x + 24, y - 26, flip ? 'N' : 'S');
      }
      function clip(x, y) {
        box(x, y, 23, 12, steel, 6);
        box(x, y, 16, 6, '#e7f5fa', 3);
        box(x + 3, y, 11, 2, steel);
      }
      if (c.scene === 1) {
        const x = 279 - 99 * Math.min(t, 0.7) + (c.left !== c.right ? 210 : -79) * Math.max(0, t - 0.7);
        bar(90, 135, c.left);
        bar(x, 135, c.right);
        return [x, 135, -100, 0];
      }
      if (c.scene === 2) {
        const y = 65 + 65 * t;
        bar(180, y, false);
        for (let i = 0; i < c.paper; i++) box(180, 153 + i * 9, 194, 7, gold);
        for (let i = 0; i < 8; i++) {
          const rise = i < p.clips ? Math.max(0, (t - 0.5) * 2) : 0;
          const row = Math.floor(i / 4);
          const from = 70 + i * 31;
          const target = 180 + ((i % 4) - (Math.min(4, p.clips) - 1) / 2) * 24;
          clip(from + (target - from) * rise, 226 - rise * (73 - c.paper * 9 - row * 12));
        }
        return [180, y, 0, 65];
      }
      if (c.scene === 3) {
        bar(65, 103, false);
        const x = step ? 134 + 146 * Math.min(1, t * 1.5) : 225 - 95 * t,
          y = step ? 103 + 65 * Math.min(1, 1.5 * t) - 140 * Math.max(0, t - 2 / 3) : 103;
        box(x, y, 9, 80, steel);
        box(x, y - 40, 25, 7, ink);
        clip(280, step && t > 2 / 3 ? y + 46 : 214);
        return [x, y, step ? 146 : -95, step ? 65 : 0];
      }
      const x = 76 + 145 * t,
        ox = 305 - (c.item === 0 ? 25 * t : c.item === 1 ? 17 * t : 0);
      bar(x, 125, false);
      if (!c.item) clip(ox, 125);
      else if (c.item === 3) ball(ox, 125, 34, 34, '#b76537');
      else {
        box(ox, 125, 38, 60, ['', steel, '#9abacb', '', '#ad773e', teal, '#99d8df'][c.item], 7);
        box(ox, 106, 38, 4, ink);
      }
      label(273, 196, SchoolModel.specs.magnet.fields[1].labels[c.item]);
      return [x, 125, 145, 0];
    },
  };
  SchoolPlay.activities.windrubber = {
    question: '車はどこで止まるかな？',
    draw({ box, ball, label }, c, p, t) {
      const launch = c.scene ? Math.max(0, (t - 0.32) / 0.68) : t;
      const pull = c.scene ? (1 + c.stretch) * 22 : 0;
      const x = 40 + pull * Math.max(0, 1 - t / 0.32) + p.meters * 28 * (1 - (1 - launch) ** 2);
      box(180, 181, 344, 7, ink);
      for (let i = 0; i <= 10; i++) {
        box(40 + i * 28, 197, 2, 13, ink);
        label(40 + i * 28, 223, i);
      }
      label(323, 246, 'm');
      if (!c.scene) {
        box(x, 120, 5, 75, steel);
        box(x, 99, 34, 43, '#4ca8c5');
        for (let i = 0; i <= c.wind; i++)
          box(x - 22 - Math.min(x - 28, 30), 85 + i * 15, Math.min(56, x - 25), 4, teal);
      } else {
        for (let i = 0; i <= c.bands; i++) {
          const length = pull * Math.min(1, t / 0.32) * Math.max(0, 1 - launch * 6);
          box(40 + pull - length / 2, 100 + i * 10, length + 5, 5, gold);
        }
        label(106, 40, ['5 cm', '10 cm', '15 cm'][c.stretch]);
      }
      box(x, 150, 60, 24, red, 9);
      for (const a of [-18, 18]) {
        ball(x + a, 166, 22, 22, ink);
        ball(x + a, 166, 9, 9, gold);
      }
      box(x, 183, 3, 14, red);
      return [x, 145, c.scene ? -pull / 0.32 : p.meters * 28, 0];
    },
  };
  SchoolPlay.activities.weight = {
    question: 'はかりでくらべよう',
    note: 'プラスチックと木は、しゅるいで重さがかわります。',
    draw({ box, ball, label }, c, p, t) {
      box(240, 189, 165, 55, teal, 9);
      box(240, 155, 182, 12, steel);
      box(240, 188, 125, 32, '#ffffff');
      label(240, 194, (t >= 1 ? p.grams : 0) + ' g');
      const x = 65 + 175 * t,
        y = 79 + 40 * t;
      if (c.scene) {
        box(x, y, 60, 60, [steel, '#aabfcc', gold, '#b47d41'][c.block]);
        label(180, 38, '同じ大きさ（10 cm³）');
      } else {
        label(95, 38, 'ねん土 100 g');
        if (!c.shape) ball(x, y, 60, 60, gold);
        if (c.shape === 1) ball(x, y + 19, 106, 22, gold);
        if (c.shape === 2) for (let i = -1; i <= 1; i++) ball(x + i * 36, y + 13, 34, 34, gold);
      }
      return [x, y, 175, 40];
    },
  };
})();
