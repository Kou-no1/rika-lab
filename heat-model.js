/* 金属の温まり方: 一次元の棒の非定常熱伝導 + 側面からの放熱。DOMに依存しない。
 *   ∂T/∂t = α ∂²T/∂x² − (4h/(ρ c d))(T − T∞),  α = k/(ρ c)
 * 物性は 300 K 付近の代表値。
 * 出典: Incropera, Fundamentals of Heat and Mass Transfer 付録A。
 *   金属 https://www.oreilly.com/library/view/thermal-spreading-and/9781394187522/b03.xhtml
 *   針葉樹 https://es.scribd.com/document/398809124/App-AThermophysical-Properties-of-Matter-pdf
 * 加熱は炎ではなく「80℃に保つ加熱器」。先端からの放熱は省略する。
 */
const HeatModel = (() => {
  const ID = 'heatrod';
  const LENGTH = 20, DIAMETER = 0.008, H = 10, AMBIENT = 20, HEATER = 80;
  const DX = 0.25, CELLS = LENGTH / DX; // cm
  const DURATION = 180, MARK = 40; // 観察する秒数と目じるしの温度
  const MATERIALS = Object.freeze({
    copper: Object.freeze({ name: '銅', k: 401, rho: 8933, c: 385 }),
    aluminum: Object.freeze({ name: 'アルミニウム', k: 237, rho: 2702, c: 903 }),
    stainless: Object.freeze({ name: 'ステンレス', k: 14.9, rho: 7900, c: 477 }),
    wood: Object.freeze({ name: '木', k: 0.12, rho: 510, c: 1380 }),
  });
  const HEAT = Object.freeze({ end: [0, 1], middle: [9.5, 10.5] });

  function createRod({ material, heat = 'end', h = H }) {
    const m = MATERIALS[material];
    if (!m || !HEAT[heat]) throw Error('条件が範囲外です');
    const dxm = DX / 100;
    const alpha = m.k / (m.rho * m.c);
    const dt = Math.min(0.3 * dxm * dxm / alpha, 0.5);
    const loss = (4 * h) / (m.rho * m.c * DIAMETER);
    const fourier = alpha / (dxm * dxm);
    const [from, to] = HEAT[heat];
    const heated = Array.from({ length: CELLS }, (_, i) => {
      const x = (i + 0.5) * DX;
      return x > from && x < to;
    });
    let T = Float64Array.from(heated, (on) => (on ? HEATER : AMBIENT));
    let next = Float64Array.from(T);
    let steps = 0, input = 0;
    function step() {
      for (let i = 0; i < CELLS; i++) {
        if (heated[i]) continue;
        const t = T[i];
        // 加熱面までは半セルなので、流入は 2(80 − T)。
        let left = 0, right = 0;
        if (i > 0) {
          if (heated[i - 1]) { left = 2 * (HEATER - t); input += dt * fourier * left; }
          else left = T[i - 1] - t;
        }
        if (i < CELLS - 1) {
          if (heated[i + 1]) { right = 2 * (HEATER - t); input += dt * fourier * right; }
          else right = T[i + 1] - t;
        }
        next[i] = t + dt * (fourier * (left + right) - loss * (t - AMBIENT));
      }
      [T, next] = [next, T];
      steps++;
    }
    function at(cm) {
      const [a, b] = HEAT[heat];
      if (cm >= a && cm <= b) return HEATER;
      const u = Math.min(CELLS - 1, Math.max(0, cm / DX - 0.5));
      const i = Math.min(CELLS - 2, Math.floor(u)), f = u - i;
      return T[i] * (1 - f) + T[i + 1] * f;
    }
    return {
      material, heat, dt,
      get time() { return steps * dt; },
      // 固定刻みだけで進めるので、描画の間隔に結果が左右されない。
      advance(seconds) {
        const goal = Math.floor(seconds / dt + 1e-9);
        while (steps < goal) step();
      },
      step,
      at,
      cells: () => Float64Array.from(T),
      // h=0 のときの収支確認用（単位: セル温度の合計）。
      energy() {
        let stored = 0;
        for (let i = 0; i < CELLS; i++) if (!heated[i]) stored += T[i] - AMBIENT;
        return { stored, input };
      },
    };
  }

  // 温度計ごとの40℃到達時刻（観察時間内に届かなければ null）。
  function reachTimes({ material, heat, sensors, duration = DURATION, h }) {
    const rod = createRod({ material, heat, h });
    const times = sensors.map((x) => (rod.at(x) >= MARK ? 0 : null));
    while (rod.time + rod.dt <= duration && times.includes(null)) {
      rod.step();
      sensors.forEach((x, i) => {
        if (times[i] === null && rod.at(x) >= MARK) times[i] = rod.time;
      });
    }
    return times;
  }

  const experiment = Object.freeze({
    id: ID,
    name: '金属の温まり方',
    grade: '小4',
    room: '熱',
    variables: [
      { id: 'material', name: '棒の材料', unit: '', values: Object.keys(MATERIALS), labels: Object.values(MATERIALS).map((m) => m.name), initial: 'copper' },
      { id: 'heat', name: '温める場所', unit: '', values: ['end', 'middle'], labels: ['はし', 'まん中'], initial: 'end' },
      { id: 'tilt', name: '棒の向き', unit: '', values: ['flat', 'tilted'], labels: ['まっすぐ', 'ななめ'], initial: 'flat' },
    ],
    missions: [
      { id: 'heatrod-order', title: '温まる順番をたしかめよう', text: 'はしを温めます。温度計を3cm以上ずつはなして置き、3本とも40℃になる順番を見よう。' },
      { id: 'heatrod-tilt', title: 'ななめの棒を調べよう', text: 'ななめにして、まん中を温めます。上と下の同じきょりに温度計を置いてくらべよう。' },
    ],
  });

  function validConditions(c) {
    const vars = experiment.variables;
    if (!c || typeof c !== 'object' || Object.keys(c).length !== vars.length ||
        !vars.every((v) => v.values.includes(c[v.id]))) throw Error('条件が範囲外です');
    return Object.fromEntries(vars.map((v) => [v.id, c[v.id]]));
  }

  // 観察し終えた1回の実験で達成したミッション。
  function achieved(conditions, sensors, times) {
    const done = [];
    const heatEdge = conditions.heat === 'end' ? sensors.map((x) => x - 1) : null;
    if (heatEdge && heatEdge.every((d) => d >= 2) && times.every((t) => t !== null) &&
        sensors.every((x, i) => sensors.every((y, j) => i === j || Math.abs(x - y) >= 3))) done.push('heatrod-order');
    if (conditions.heat === 'middle' && conditions.tilt === 'tilted') {
      for (let i = 0; i < sensors.length; i++) for (let j = i + 1; j < sensors.length; j++) {
        const a = sensors[i] - 10, b = sensors[j] - 10;
        if (a * b < 0 && Math.abs(Math.abs(a) - Math.abs(b)) < 1e-9 && Math.abs(a) >= 2 &&
            times[i] !== null && times[j] !== null && !done.includes('heatrod-tilt')) done.push('heatrod-tilt');
      }
    }
    return done;
  }

  // 授業モード(ClassMode)に、この実験を加えた core の見え方を渡す。
  function extend(core) {
    const experiments = { ...core.experiments, [ID]: experiment };
    const defaults = (id) => (id === ID
      ? Object.fromEntries(experiment.variables.map((v) => [v.id, v.initial]))
      : core.defaults(id));
    return {
      ...core,
      experiments,
      ids: [...core.ids, ID],
      defaults,
      validateConditions: (id, c) => (id === ID ? validConditions(c) : core.validateConditions(id, c)),
    };
  }

  return { ID, LENGTH, DURATION, MARK, AMBIENT, HEATER, MATERIALS, HEAT, experiment, createRod, reachTimes, validConditions, achieved, extend };
})();
if (typeof module !== 'undefined') module.exports = HeatModel;
