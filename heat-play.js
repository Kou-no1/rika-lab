/* 金属の温まり方の画面。温度はすべて heat-model.js から読む。 */
const HeatPlay = (() => {
  const NAMES = ['A', 'B', 'C'];
  const LINES = ['', '14 8', '3 6'];
  const INK = ['#14486b', '#8a3f00', '#1d6b3f'];
  const SHORT = { copper: '銅', aluminum: 'アルミ', stainless: 'ステンレス', wood: '木' };
  const DEFAULT_SENSORS = { end: [4, 6, 8], middle: [5, 13, 17] };
  const NEUTRAL = '#b9c4ca';
  // 20〜80℃を全材料で同じ色にする。
  const STOPS = [[20, [96, 135, 190]], [35, [120, 190, 170]], [40, [240, 215, 90]], [60, [232, 130, 40]], [80, [190, 30, 30]]];
  function color(t) {
    const i = Math.max(1, STOPS.findIndex(([v]) => v >= Math.min(80, Math.max(20, t))));
    const [a, x] = STOPS[i - 1], [b, y] = STOPS[i];
    const f = Math.min(1, Math.max(0, (t - a) / (b - a)));
    return 'rgb(' + x.map((v, k) => Math.round(v + (y[k] - v) * f)).join(',') + ')';
  }
  const seconds = (t) => (t === null ? '—' : Math.round(t) + 'びょう');
  const rounded = (list) => list.map((t) => (t === null ? null : Math.round(t * 10) / 10));
  // 予想が当たったかは、最初に40℃になった温度計（同時なら両方）で決める。
  function firsts(times) {
    const reached = times.filter((t) => t !== null);
    if (!reached.length) return [];
    const best = Math.min(...reached);
    return times.map((t, i) => (t !== null && t - best < 0.5 ? i : -1)).filter((i) => i >= 0);
  }

  function mount(root, core, { record, reduced, classroom, completed = () => [] }) {
    const all = HeatModel.extend(core);
    const conditions = classroom ? { ...classroom.conditions } : all.defaults(HeatModel.ID);
    const locked = (key) => !!classroom?.lock.includes(key);
    let sensors = [...DEFAULT_SENSORS[conditions.heat]];
    let compare = null, prediction = null;
    // idle: 条件えらび / sealed: 授業で結果をかくして待つ / run: 観察中・観察後
    let phase = 'idle', time = 0, playing = false, fast = false, recorded = false, hidden = false;
    let rods = [], times = [], samples = [], frame = 0, last = 0, dragging = null;
    const get = (id) => root.querySelector('#ht-' + id);
    // 3Dが使えるときは heat3d、使えなければ同じ座標の2Dの図を描く。
    let views = [], flat = typeof window.createHeat3D !== 'function';
    const choice = (name, key, value, label) =>
      `<button type="button" data-ht-${name}="${value}"${locked(key) ? ' disabled' : ''}>${label}</button>`;
    root.innerHTML = `<section aria-label="金属の温まり方の実験">
      <div class="lv-scene ht-scene">
        <div class="sw-caption"><b>金属の温まり方　<span id="ht-kind">2D</span></b><span id="ht-clock"></span></div>
        <div id="ht-rods"></div>
        <div id="ht-time" class="ht-time" hidden>
          <button type="button" id="ht-pause">いちど 止める</button>
          <button type="button" id="ht-fast" aria-pressed="false">はやおくり</button>
          <button type="button" data-ht-step="10">10びょうまで</button>
          <button type="button" data-ht-step="60">1ぷんまで</button>
          <button type="button" data-ht-step="180">3ぷんまで</button>
          <button type="button" id="ht-again">もう一回</button>
        </div>
        <p id="ht-result" role="status"></p>
        <div id="ht-data" hidden>
          <table class="ht-table"><thead><tr><th scope="col">温度計</th><th scope="col">いま</th><th scope="col">40℃に なった</th></tr></thead><tbody id="ht-rows"></tbody></table>
          <div id="ht-graphs"></div>
        </div>
        <div class="ht-key" aria-hidden="true"><span>20℃</span><i></i><span>80℃</span></div>
        <div class="lv-tip">温度計 A・B・C と 温める場所は、動かせるよ</div>
      </div>
      <div class="sw-controls">
        <h1>どれが さきに あたたまる？</h1>
        <b>ぼうの ざいりょう</b>
        <div class="lv-buttons">${Object.entries(SHORT).map(([v, l]) => choice('material', 'material', v, l)).join('')}</div>
        <p>あたためる ばしょ</p>
        <div class="sw-pair">${choice('heat', 'heat', 'end', 'はし')}${choice('heat', 'heat', 'middle', 'まん中')}</div>
        <p>ぼうの むき</p>
        <div class="sw-pair">${choice('tilt', 'tilt', 'flat', 'まっすぐ')}${choice('tilt', 'tilt', 'tilted', 'ななめにする')}</div>
        <p>温度計の ばしょ（はしから 何cm）</p>
        <div id="ht-moves">${NAMES.map((n, i) => `<div class="ht-move"><b>${n}</b><button type="button" data-ht-move="${i}" data-step="-1" aria-label="温度計${n}を左へ">◀</button><output id="ht-pos${i}"></output><button type="button" data-ht-move="${i}" data-step="1" aria-label="温度計${n}を右へ">▶</button></div>`).join('')}</div>
        <p>よそう：さきに 40℃に なるのは？</p>
        <div class="lv-buttons">${NAMES.map((n, i) => `<button type="button" data-ht-guess="${i}">${n}</button>`).join('')}</div>
        <button type="button" id="ht-run" class="ht-primary">あたためる</button>
        <details id="ht-mission-box"><summary>ミッション</summary><ul id="ht-missions"></ul></details>
        <details id="ht-compare-box"><summary>くらべる（もう1本）</summary>
          <div class="lv-buttons">${[['', 'なし'], ...Object.entries(SHORT)].map(([v, l]) => `<button type="button" data-ht-compare="${v}">${l}</button>`).join('')}</div>
        </details>
        <details><summary>ほんものでも</summary><p>大人と いっしょに、金属の ぼうに ろうや サーモテープを つけて、かわる じゅんを 見よう。火や お湯は 大人が あつかうよ。</p></details>
      </div></section>
      <details class="ht-adult"><summary>おとなの方へ</summary>
        <p>長さ20cm・直径8mmの棒を、幅1cmの80℃の加熱器で温める一次元の模型です。室温は20℃、側面からの放熱係数は10 W/(m²·K)の仮定値、物性は一定とします。炎で熱する実験とは温まる時間が異なります。実物の木は炎に入れると燃えます。</p>
        <p>傾けても固体の熱の伝わり方は変わりません。水や空気では温まった部分が上へ動きます。</p>
        <p>銅とアルミニウムの差は大きくありません。実物では接触のしかたや太さの違いで、順序がはっきりしないことがあります。</p>
        <p>物性の出典：Incropera, Fundamentals of Heat and Mass Transfer 付録A（300 K付近の代表値）。</p>
      </details>`;

    const hiding = () => hidden && phase !== 'run';
    const concealed = () => !!classroom && root.classList.contains('conceal');
    const rodMaterials = () => [conditions.material, ...(compare ? [compare] : [])];

    function build() {
      rods = rodMaterials().map((material) => HeatModel.createRod({ material, heat: conditions.heat }));
      times = rods.map(() => [null, null, null]);
      samples = rods.map((rod) => [[0, ...sensors.map((x) => rod.at(x))]]);
      time = 0;
    }
    // 固定刻みで進め、1秒ごとにグラフの点を残す。
    function advance(to) {
      to = Math.min(HeatModel.DURATION, to);
      rods.forEach((rod, k) => {
        while (rod.time + rod.dt <= to + 1e-9) {
          rod.step();
          sensors.forEach((x, i) => {
            if (times[k][i] === null && rod.at(x) >= HeatModel.MARK) times[k][i] = rod.time;
          });
          if (rod.time >= samples[k].length) samples[k].push([rod.time, ...sensors.map((x) => rod.at(x))]);
        }
      });
      time = to;
      if (time >= HeatModel.DURATION) finish();
    }
    function finish() {
      playing = false;
      cancelAnimationFrame(frame);
      if (recorded) return;
      recorded = true;
      record({
        id: globalThis.crypto?.randomUUID?.() || Date.now() + '-' + Math.random().toString(36).slice(2),
        date: new Date().toISOString(),
        conditions: { ...conditions }, sensors: [...sensors], compare,
        times: rounded(times[0]),
        compareTimes: compare ? rounded(times[1]) : null,
        prediction,
      });
    }
    function tick(now) {
      if (!playing) return;
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      advance(time + dt * (fast ? 20 : 5));
      render();
      if (playing) frame = requestAnimationFrame(tick);
    }
    function play() {
      cancelAnimationFrame(frame);
      playing = !reduced && time < HeatModel.DURATION;
      last = performance.now();
      if (playing) frame = requestAnimationFrame(tick);
    }
    function stop() {
      playing = false;
      cancelAnimationFrame(frame);
      if (phase === 'run') render();
    }
    function reset() {
      stop();
      phase = 'idle';
      prediction = null;
      recorded = false;
      fast = false;
      lesson?.reset();
      build();
      render();
    }

    // 小さい画面では、ボタンを押したあとも棒が見える位置にする。
    function showRod() {
      const box = get('rods').getBoundingClientRect();
      if (!box.height) return;
      const visible = Math.min(box.bottom, innerHeight) - Math.max(box.top, 0);
      if (visible < box.height * 0.99) {
        root.querySelector('.ht-scene').scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
      }
    }

    // ---- 2Dの図 ----
    // 図の座標は幅400・高さ210。ぼうは中心(200,118)、1cmが17。
    function point(cm, lift = 0) {
      const angle = conditions.tilt === 'tilted' ? -12 * Math.PI / 180 : 0;
      const d = (cm - 10) * 17;
      return [200 + d * Math.cos(angle) + lift * Math.sin(angle), 118 + d * Math.sin(angle) - lift * Math.cos(angle)];
    }
    function locate(cm, lift = 0) {
      return views[0] ? views[0].project(conditions.tilt === 'tilted', cm, lift / 17) : point(cm, lift);
    }
    function scene(rod) {
      const show = !hiding() && !concealed();
      const [from, to] = HeatModel.HEAT[conditions.heat];
      const temps = show ? Array.from({ length: 80 }, (_, i) => rod.at((i + 0.5) / 4)) : null;
      return {
        tilted: conditions.tilt === 'tilted', from, to, sensors: [...sensors],
        cells: temps && temps.map(color),
        hot: temps && temps.map((t) => t >= HeatModel.MARK),
        levels: show ? sensors.map((x) => (rod.at(x) - 20) / 60) : null,
      };
    }
    function rodSvg(rod, k) {
      const show = !hiding() && !concealed();
      const tilt = conditions.tilt === 'tilted' ? -12 : 0;
      let cells = '';
      for (let i = 0; i < 80; i++) {
        const cm = (i + 0.5) / 4;
        const t = show ? rod.at(cm) : 0;
        cells += `<rect x="${30 + i * 4.25}" y="110" width="4.5" height="16" fill="${show ? color(t) : NEUTRAL}"/>`;
        if (show && t >= HeatModel.MARK) cells += `<rect x="${30 + i * 4.25}" y="129" width="4.5" height="4" fill="#7a1d00"/>`;
      }
      const [from, to] = HeatModel.HEAT[conditions.heat];
      const heater = `<rect x="${30 + from * 17}" y="127" width="${(to - from) * 17}" height="34" rx="3" fill="#b4472d" stroke="#5d2213"/>`;
      const meters = sensors.map((x, i) => {
        const px = 30 + x * 17, top = 40 + i * 9;
        const level = show ? (110 - top - 8) * (rod.at(x) - 20) / 60 : 0;
        return `<line x1="${px}" y1="110" x2="${px}" y2="${top}" stroke="#eef7fa" stroke-width="7" stroke-linecap="round"/>` +
          (show ? `<line x1="${px}" y1="108" x2="${px}" y2="${108 - level}" stroke="#c0271c" stroke-width="3.5"/>` : '') +
          `<circle cx="${px}" cy="108" r="5" fill="${show ? '#c0271c' : NEUTRAL}" stroke="#163f55"/>`;
      }).join('');
      const label = HeatModel.MATERIALS[rod.material].name + 'の ぼう';
      return `<svg viewBox="0 0 400 210" role="img" aria-label="${label}。${conditions.heat === 'end' ? 'はし' : 'まん中'}を 温めます"><text x="8" y="18" class="ht-name">${label}</text><g transform="rotate(${tilt} 200 118)">${cells}${heater}<text x="${30 + to * 17 + 6}" y="152" class="ht-heater">80℃の加熱器</text>${meters}</g></svg>`;
    }
    function graphSvg(k) {
      const X = (t) => 38 + t / HeatModel.DURATION * 270, Y = (v) => 150 - (v - 20) / 60 * 130;
      const grid = [20, 40, 60, 80].map((v) => `<line x1="38" y1="${Y(v)}" x2="308" y2="${Y(v)}" stroke="${v === 40 ? '#a85a00' : '#d3e0e5'}"/><text x="32" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('') +
        [0, 60, 120, 180].map((t) => `<text x="${X(t)}" y="166" text-anchor="middle">${t / 60}ぷん</text>`).join('');
      const lines = [0, 1, 2].map((i) => {
        const pts = samples[k].map((s) => X(s[0]).toFixed(1) + ',' + Y(s[i + 1]).toFixed(1)).join(' ');
        const end = samples[k].at(-1);
        return `<polyline points="${pts}" fill="none" stroke="${INK[i]}" stroke-width="2.5" stroke-dasharray="${LINES[i]}"/><text x="${316 + i * 14}" y="${Y(end[i + 1]) + 4}" fill="${INK[i]}">${NAMES[i]}</text>`;
      }).join('');
      const name = HeatModel.MATERIALS[rods[k].material].name;
      return `<figure><figcaption>${name}の ぼうの 温度（℃）</figcaption><svg viewBox="0 0 360 172" role="img" aria-label="${name}の ぼうの 時間と 温度の グラフ">${grid}${lines}</svg></figure>`;
    }
    function disposeViews() {
      views.forEach((v) => v?.dispose());
      views = [];
    }
    function useFlat() {
      if (flat) return;
      flat = true;
      disposeViews();
      get('rods').innerHTML = '';
      render();
    }
    function drawRods() {
      const box = get('rods');
      if (box.children.length !== rods.length) {
        disposeViews();
        box.innerHTML = rods.map(() => '<div class="ht-stage"><div class="ht-art"></div></div>').join('');
        box.firstElementChild.insertAdjacentHTML('beforeend',
          NAMES.map((n, i) => `<button type="button" class="ht-grip" data-ht-grip="${i}" role="slider" aria-valuemin="1" aria-valuemax="19">${n}</button>`).join('') +
          '<button type="button" class="ht-grip ht-fire" data-ht-grip="heat" aria-label="加熱器を動かす">↔</button>');
        bindGrips(box.firstElementChild);
        if (!flat) {
          rods.forEach((_, k) => {
            const art = box.children[k].firstElementChild;
            art.innerHTML = `<canvas id="ht-canvas-${root.id}-${k}" role="img"></canvas><span class="ht-tag"></span><span class="ht-tag ht-tag-heater">80℃の加熱器</span>`;
            try { views[k] = window.createHeat3D(art.firstElementChild, useFlat); } catch { views[k] = null; }
          });
          if (rods.some((_, k) => !views[k])) {
            flat = true;
            disposeViews();
          }
        }
      }
      get('kind').textContent = flat ? '2D' : '3D';
      rods.forEach((rod, k) => {
        const art = box.children[k].firstElementChild;
        if (flat) {
          art.innerHTML = rodSvg(rod, k);
          return;
        }
        views[k].draw(scene(rod));
        const name = HeatModel.MATERIALS[rod.material].name + 'の ぼう';
        const [from, to] = HeatModel.HEAT[conditions.heat];
        art.querySelector('canvas').setAttribute('aria-label', name + '。' + (conditions.heat === 'end' ? 'はし' : 'まん中') + 'を 温めます');
        art.querySelector('.ht-tag').textContent = name;
        const [x, y] = views[k].project(conditions.tilt === 'tilted', to, -1.5);
        const label = art.querySelector('.ht-tag-heater');
        label.style.left = x / 4 + 1 + '%';
        label.style.top = y / 2.1 + '%';
      });
    }
    function placeGrips() {
      const stage = get('rods').firstElementChild;
      stage.querySelectorAll('[data-ht-grip]').forEach((grip) => {
        const key = grip.dataset.htGrip;
        const [from, to] = HeatModel.HEAT[conditions.heat];
        const [x, y] = key === 'heat' ? locate((from + to) / 2, -56) : locate(sensors[key], 78 - key * 9);
        grip.style.left = x / 4 + '%';
        grip.style.top = y / 2.1 + '%';
        grip.disabled = phase !== 'idle' || (key === 'heat' && locked('heat'));
        if (key !== 'heat') {
          grip.setAttribute('aria-valuenow', sensors[key]);
          grip.setAttribute('aria-label', '温度計' + NAMES[key]);
          grip.setAttribute('aria-valuetext', 'はしから' + sensors[key] + 'センチ');
        }
      });
    }

    // ---- 操作 ----
    // 温度計どうしは2cm以上、加熱器からは1cm以上はなす。
    function allowed(i, x) {
      const [from, to] = HeatModel.HEAT[conditions.heat];
      return x >= 1 && x <= 19 && !(x > from - 1 && x < to + 1) && sensors.every((y, j) => j === i || Math.abs(x - y) >= 2);
    }
    function moveSensor(i, step) {
      for (let x = sensors[i] + step; x >= 1 && x <= 19; x += step) {
        if (!allowed(i, x)) continue;
        sensors[i] = x;
        reset();
        return;
      }
    }
    function set(key, value) {
      if (locked(key) || conditions[key] === value) return;
      conditions[key] = value;
      if (key === 'heat') sensors = [...DEFAULT_SENSORS[value]];
      if (compare === conditions.material) compare = null;
      reset();
    }
    function bindGrips(stage) {
      const along = (e) => {
        const r = stage.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width * 400, y = (e.clientY - r.top) / r.height * 210;
        const [ax, ay] = locate(0), [bx, by] = locate(20);
        return ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2) * 20;
      };
      stage.querySelectorAll('[data-ht-grip]').forEach((grip) => {
        const key = grip.dataset.htGrip;
        grip.onpointerdown = (e) => {
          if (grip.disabled) return;
          e.preventDefault();
          dragging = key;
          grip.focus({ preventScroll: true });
          grip.setPointerCapture(e.pointerId);
        };
        grip.onpointermove = (e) => {
          if (dragging !== key || key === 'heat') return;
          const x = Math.round(along(e));
          if (x !== sensors[key] && allowed(Number(key), x)) { sensors[key] = x; reset(); }
        };
        grip.onpointerup = (e) => {
          if (dragging === 'heat' && key === 'heat') {
            const x = along(e);
            set('heat', x > 5 && x < 15 ? 'middle' : 'end');
          }
          dragging = null;
        };
        grip.onpointercancel = () => { dragging = null; };
        grip.onkeydown = (e) => {
          const step = ['ArrowLeft', 'ArrowDown'].includes(e.key) ? -1 : ['ArrowRight', 'ArrowUp'].includes(e.key) ? 1 : 0;
          if (!step) return;
          e.preventDefault();
          if (key === 'heat') set('heat', step > 0 ? 'middle' : 'end');
          else moveSensor(Number(key), step);
        };
      });
    }

    // ---- 表示 ----
    function message() {
      if (phase === 'sealed') return 'よそうは ' + NAMES[prediction] + '。「結果を見る」で たしかめよう。';
      if (phase !== 'run' || concealed()) return '';
      if (time < HeatModel.DURATION) return 'よそうは ' + NAMES[prediction] + '。色と 数字の かわり方を 見よう。';
      const best = firsts(times[0]);
      // くらべたときは、2本とも A・B・C の時間を出す。
      const both = compare ? ' 40℃に なった時間：' + rodMaterials().map((material, k) =>
        SHORT[material] + 'の ぼう（' + times[k].map((t, i) => NAMES[i] + ' ' + (t === null ? 'とどかず' : seconds(t))).join('、') + '）').join('、') + '。' : '';
      if (!best.length) {
        return (compare ? SHORT[conditions.material] + 'の ぼうは、' : '') +
          '3ぷん たっても、どれも 40℃に ならなかったよ。' + (compare ? both : '温度計を 近づけると どうかな？');
      }
      let text = 'さきに 40℃に なったのは ' + best.map((i) => NAMES[i]).join('と ') + '。' +
        (best.includes(prediction) ? 'よそうどおり！' : 'よそうは ' + NAMES[prediction] + '。あれ？ もう一回 ためそう。');
      if (conditions.heat === 'middle' && conditions.tilt === 'tilted') text += ' ななめでも、上と下は 同じように あたたまる。水では どうかな？';
      return text + both;
    }
    function render() {
      const running = phase === 'run';
      for (const [name, value] of [['material', conditions.material], ['heat', conditions.heat], ['tilt', conditions.tilt], ['compare', compare || ''], ['guess', String(prediction)]]) {
        root.querySelectorAll(`[data-ht-${name}]`).forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-ht-' + name) === value)));
      }
      root.querySelectorAll('[data-ht-compare]').forEach((b) => {
        b.disabled = !!classroom || b.dataset.htCompare === conditions.material;
      });
      root.querySelectorAll('[data-ht-guess]').forEach((b) => { b.disabled = phase !== 'idle'; });
      sensors.forEach((x, i) => { get('pos' + i).textContent = x + 'cm'; });
      get('run').hidden = phase !== 'idle';
      get('run').disabled = prediction === null;
      get('time').hidden = !running;
      get('pause').hidden = reduced || time >= HeatModel.DURATION;
      get('pause').textContent = playing ? 'いちど 止める' : 'うごかす';
      get('fast').hidden = reduced || time >= HeatModel.DURATION;
      get('fast').setAttribute('aria-pressed', String(fast));
      root.querySelectorAll('[data-ht-step]').forEach((b) => { b.hidden = !reduced || time >= Number(b.dataset.htStep); });
      // 授業モードでは「もう一度」（はじめから）と「もう一回見る」（同じ観察）を分ける。
      get('again').textContent = classroom ? 'もう一回 見る' : 'もう一回';
      get('clock').textContent = running && !concealed() ? 'じかん ' + Math.floor(time) + 'びょう' : '';
      const done = completed();
      const missions = HeatModel.experiment.missions.map((m) =>
        `<li><b>${done.includes(m.id) ? '✓ ' : ''}${m.title}</b><br>${m.text}</li>`).join('');
      if (get('missions').innerHTML !== missions) get('missions').innerHTML = missions;
      drawRods();
      placeGrips();
      const visible = running && !concealed();
      get('data').hidden = !visible;
      if (visible) {
        get('rows').innerHTML = rods.map((rod, k) =>
          (compare ? `<tr><th scope="rowgroup" colspan="3">${SHORT[rod.material]}の ぼう</th></tr>` : '') +
          sensors.map((x, i) => `<tr><th scope="row">${NAMES[i]}</th><td>${Math.round(rod.at(x))}℃</td><td>${times[k][i] === null && time >= HeatModel.DURATION ? 'とどかず' : seconds(times[k][i])}</td></tr>`).join('')).join('');
        get('graphs').innerHTML = rods.map((_, k) => graphSvg(k)).join('');
      } else {
        get('rows').innerHTML = '';
        get('graphs').innerHTML = '';
      }
      const text = message();
      if (get('result').textContent !== text) get('result').textContent = text;
    }

    const lesson = classroom && ClassMode.controls(root, classroom, () => reset(), () => {
      phase = 'run';
      build();
      render();
      play();
      render();
      showRod();
    });
    hidden = !!classroom?.hide;
    for (const key of ['material', 'heat', 'tilt']) {
      root.querySelectorAll(`[data-ht-${key}]`).forEach((b) => (b.onclick = () => set(key, b.getAttribute('data-ht-' + key))));
    }
    root.querySelectorAll('[data-ht-compare]').forEach((b) => (b.onclick = () => { compare = b.dataset.htCompare || null; reset(); }));
    root.querySelectorAll('[data-ht-guess]').forEach((b) => (b.onclick = () => { prediction = Number(b.dataset.htGuess); render(); }));
    root.querySelectorAll('[data-ht-move]').forEach((b) => (b.onclick = () => moveSensor(Number(b.dataset.htMove), Number(b.dataset.step))));
    get('run').onclick = () => {
      if (prediction === null) return;
      build();
      if (classroom?.hide) {
        phase = 'sealed';
        lesson.done();
      } else {
        phase = 'run';
        lesson?.done();
        play();
      }
      render();
      showRod();
    };
    get('pause').onclick = () => { if (playing) stop(); else play(); render(); };
    get('fast').onclick = () => { fast = !fast; render(); };
    root.querySelectorAll('[data-ht-step]').forEach((b) => (b.onclick = () => {
      advance(Math.max(time, Number(b.dataset.htStep)));
      render();
    }));
    get('again').onclick = () => {
      if (!classroom) return reset();
      // 同じ条件と同じ予想で、t=0から見直す。記録は増やさない。
      stop();
      build();
      render();
      play();
      render();
    };
    if (classroom) get('compare-box').hidden = get('mission-box').hidden = true;
    else if (typeof ClassMode !== 'undefined') ClassMode.teacher(root.querySelector('.ht-adult'), all, HeatModel.ID, () => ({ ...conditions }));
    const onHide = () => { if (document.hidden && playing) stop(); };
    document.addEventListener('visibilitychange', onHide);
    build();
    render();
    return {
      stop,
      redraw: render,
      dispose() {
        stop();
        disposeViews();
        document.removeEventListener('visibilitychange', onHide);
      },
    };
  }
  return { mount, color, firsts };
})();
if (typeof module !== 'undefined') module.exports = HeatPlay;
