Junior.activities.melting = {
  question: '温め続けると、温度は？',
  run: '温める',
  guesses: [
    ['氷がとけている間は？', '上がり続ける', 'ほぼ同じ', '下がる'],
    ['ふっとうしている間は？', '上がり続ける', 'ほぼ同じ', '下がる'],
  ],
  rules: ['とけている間とふっとう中は温度がほぼ変わらない', '温めた分だけ、いつも温度が上がる'],
  correct: 0,
  note: 'かき混ぜて温度はどこも同じとし、熱の逃げと沸騰前の蒸発は計算しません。実際は100℃より少し低い温度で沸騰することがあります。',
  tools:
    '<button id="jr-pause">一時停止</button><button id="jr-next">先送り</button><label class="jr-time">モデルの時間（分）<input type="range" id="jr-time" min="0" step="any"></label>',
  create({ $, stage, c, render, reflect, store, run, ready }) {
    let t = 0,
      frame,
      start,
      compare,
      started = false;
    const pause = $('#jr-pause'),
      next = $('#jr-next'),
      slider = $('#jr-time'),
      extra = $('#jr-extra');
    const heat = document.createElement('button');
    heat.textContent = '点火';
    heat.id = 'jr-fire';
    stage.append(heat);
    heat.onclick = run;
    const mins = (s) => +(s / 60).toFixed(2);
    function graph() {
      const x = (s) => 36 + (314 * s) / 1980,
        y = (temp) => 118 - temp;
      const line = (config, seconds, color, dash = '') => {
        const times = [0, ...Grade4.times(config).filter((s) => s < seconds), seconds];
        return `<polyline points="${times.map((s) => x(s) + ',' + y(Grade4.sample(config, s).temp)).join(' ')}" fill="none" stroke="${color}" stroke-width="3" stroke-dasharray="${dash}"/>`;
      };
      const point = Grade4.sample(c, t);
      $('#jr-graph').innerHTML =
        `<svg viewBox="0 0 368 170" role="img" aria-label="横はモデルの時間、たては温度。今は${mins(t)}分、${+point.temp.toFixed(1)}℃">
 <rect width="368" height="170" rx="10" fill="white"/>
 ${[-10, 0, 50, 100].map((k) => `<path d="M36 ${y(k)}H350" stroke="#b5cbd0"/><text x="32" y="${y(k) + (k === 0 ? -1 : 7)}" text-anchor="end">${k}</text>`).join('')}
 ${[0, 5, 10, 15, 20, 25, 30, 33].map((m) => `<path d="M${x(m * 60)} 18V128" stroke="#d8e6ed"/><text x="${x(m * 60)}" y="146" text-anchor="middle">${m}</text>`).join('')}
 <text x="42" y="15">℃</text><text x="194" y="164" text-anchor="middle">モデルの時間（分）</text>
 ${line(c, t, '#006d77')}${compare ? line(compare.conditions, compare.seconds, '#a24317', '6 4') : ''}
 <circle cx="${x(t)}" cy="${y(point.temp)}" r="4" fill="#006d77"/></svg>`;
    }
    function history() {
      if (!started) return;
      const records =
        store?.state.records.filter((r) => r.conditions.ice !== c.ice || r.conditions.fire !== c.fire) ||
        [];
      const picker = $('#jr-overlay');
      picker.replaceChildren(new Option('重ねない', ''));
      for (const r of records)
        picker.add(
          new Option(
            r.conditions.ice +
              ' g・' +
              (r.conditions.fire === 'low' ? '弱い' : '強い') +
              '・' +
              mins(r.seconds) +
              '分',
            r.id,
          ),
        );
      picker.value = compare?.id || '';
      picker.onchange = () => {
        compare = records.find((r) => r.id === picker.value);
        graph();
      };
      picker.parentElement.hidden = !records.length;
    }
    function paint() {
      const s = Grade4.sample(c, t),
        boil = s.state === '沸騰',
        temp = +s.temp.toFixed(1),
        height = c.ice === 100 ? 64 : 116;
      // 水面は液体に加え、浮いた氷が押しのける水の分も含める。
      const wet = s.water > 0;
      const top = wet ? 202 - height * (s.water + s.ice) : 202;
      const rows = c.ice === 100 ? 2 : 4;
      const side = (height / rows - 2) * Math.cbrt(s.ice);
      const pitch = side + 2;
      // 氷だけのときは底から積む。水があれば最上段の約1割だけ水面に出す。
      const first = wet ? top - side * 0.1 : 202 - rows * pitch + 2;
      const cubes = Array.from({ length: rows * 4 }, (_, i) => [
        100 + (i % 4) * 34,
        first + side / 2 + pitch * Math.floor(i / 4),
      ]);
      const bubbles = Array.from({ length: 12 }, (_, i) => [
        98 + ((i * 17) % 125),
        197 - ((t * 0.65 + i * 17) % (height * s.water || 1)),
      ]);
      const mist = Array.from({ length: 18 }, (_, i) => [
        117 + ((i * 41) % 95),
        52 - ((t * 0.4 + i * 11) % 43),
      ]);
      const level = 186 - 1.42 * (s.temp + 10);
      render(
        { ...s, top, cubes, side, bubbles, mist, boil, level, started },
        `
 <g class="jr-flat"><rect x="75" y="207" width="183" height="33" rx="8" fill="#32526a"/><rect x="86" y="207" width="162" height="7" fill="${started ? '#f87627' : '#648191'}"/>
 <path d="M80 51V202H239V51" fill="#fff" stroke="#5285a2" stroke-width="4"/>
 <rect x="82" y="${top}" width="155" height="${202 - top}" fill="#62c2e6"/>
 ${s.ice ? cubes.map(([x, y]) => `<rect x="${x - side / 2}" y="${y - side / 2}" width="${side}" height="${side}" rx="4" fill="#d2f5ff" stroke="#5299b5"/>`).join('') : ''}
 <path d="M226 185V18" stroke="#afd3df" stroke-width="11" stroke-linecap="round"/><path d="M226 186V${level}" stroke="#ce4319" stroke-width="5"/><circle cx="226" cy="188" r="8" fill="#ce4319"/>
 ${boil ? bubbles.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="none" stroke="white" stroke-width="2"/>`).join('') + mist.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#bbd6df" opacity=".7"/>`).join('') : ''}</g>
 ${[0, 50, 100].map((k) => `<path d="M234 ${186 - 1.42 * (k + 10)}h9" stroke="#123e53"/><text class="jr-scale" x="246" y="${191 - 1.42 * (k + 10)}">${k}℃</text>`).join('')}
 ${boil ? '<text x="4" y="20">湯気</text><text x="4" y="38">水の粒</text><path d="M50 30H135M55 171H113" stroke="#183647"/><text x="4" y="163">あわ</text><text x="4" y="189">水蒸気</text>' : ''}
 <text x="296" y="${level + 5}" style="fill:#b03713">${temp}℃</text>`,
      );
      $('#jr-reading').textContent = started
        ? mins(t) +
          '分　' +
          temp +
          '℃　' +
          s.state +
          (boil ? '　あわは空気ではなく水蒸気。湯気は小さな水の粒。' : '')
        : 'はじめは −10℃ の氷';
      slider.value = t;
      slider.setAttribute('aria-valuetext', mins(t) + '分');
      next.disabled = pause.disabled = t >= slider.max;
      if (started) graph();
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      pause.textContent = '続ける';
    }
    function freeze(value) {
      stop();
      t = value;
      paint();
      reflect(true);
    }
    function play() {
      stop();
      reflect(false);
      heat.hidden = true;
      pause.textContent = '一時停止';
      start = performance.now() - t * 10;
      function tick(now) {
        const value = Math.max(t, (now - start) / 10);
        if (value >= +slider.max) return freeze(+slider.max);
        t = value;
        paint();
        frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    }
    pause.onclick = () => (frame ? freeze(t) : play());
    next.onclick = () => {
      const [a, b, d, end] = Grade4.times(c);
      freeze([(a + b) / 2, b, (b + d) / 2, d, end].find((v) => v > t) ?? end);
    };
    slider.oninput = () => freeze(+slider.value);
    slider.onkeydown = (e) => {
      if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        freeze(Math.max(0, Math.min(+slider.max, t + (e.key === 'ArrowLeft' ? -5 : 5))));
      }
    };
    function reset() {
      stop();
      started = false;
      compare = null;
      t = 0;
      slider.max = Grade4.times(c)[3];
      $('#jr-tools').hidden = true;
      extra.replaceChildren();
      heat.disabled = !ready();
      heat.hidden = false;
      paint();
    }
    return {
      reset,
      stop,
      afterSave() {
        history();
        // 入力を残したまま同じ条件で最初から温め直せるようにする。
        heat.hidden = false;
      },
      run() {
        reset();
        started = true;
        $('#jr-tools').hidden = false;
        extra.innerHTML =
          '<div id="jr-graph"></div><label>記録を重ねる（茶色の破線）<select id="jr-overlay"></select></label>';
        history();
        paint();
        play();
      },
      snapshot() {
        const { temp, state } = Grade4.sample(c, t);
        return { seconds: t, temp, state };
      },
    };
  },
};
