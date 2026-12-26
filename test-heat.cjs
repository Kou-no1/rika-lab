'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const H = require('./heat-model.js');

const erf = (x) => {
  // 級数展開。このテストで使う範囲(0〜4)では倍精度で十分に収束する。
  let term = x, sum = x;
  for (let n = 1; n < 80; n++) {
    term *= (-x * x) / n;
    sum += term / (2 * n + 1);
  }
  return (2 / Math.sqrt(Math.PI)) * sum;
};
const alpha = (m) => H.MATERIALS[m].k / (H.MATERIALS[m].rho * H.MATERIALS[m].c);

test('temperatures stay between room and heater temperature', () => {
  for (const material of Object.keys(H.MATERIALS)) {
    for (const heat of ['end', 'middle']) {
      const rod = H.createRod({ material, heat });
      for (let t = 5; t <= H.DURATION; t += 5) {
        rod.advance(t);
        for (const v of rod.cells()) assert.ok(v >= 20 - 1e-9 && v <= 80 + 1e-9, `${material} ${heat} ${t} ${v}`);
      }
    }
  }
});

test('transient matches the semi-infinite solution (h=0, 30 s)', () => {
  for (const material of ['copper', 'aluminum', 'stainless']) {
    const rod = H.createRod({ material, h: 0 });
    rod.advance(30);
    for (const cm of [2, 5, 8]) {
      const z = cm / 100 / (2 * Math.sqrt(alpha(material) * rod.time));
      const exact = 20 + 60 * (1 - erf(Math.min(z, 4)));
      assert.ok(Math.abs(rod.at(1 + cm) - exact) <= 0.15, `${material} ${cm}cm ${rod.at(1 + cm)} ${exact}`);
    }
  }
});

test('steady state matches the insulated-tip fin solution', () => {
  for (const [material, seconds] of [['copper', 6000], ['stainless', 40000]]) {
    const rod = H.createRod({ material });
    rod.advance(seconds);
    const m = Math.sqrt((4 * 10) / (H.MATERIALS[material].k * 0.008)), L = 0.19;
    for (const cm of [2, 5, 10, 15]) {
      const exact = 20 + (60 * Math.cosh(m * (L - cm / 100))) / Math.cosh(m * L);
      assert.ok(Math.abs(rod.at(1 + cm) - exact) <= 0.05, `${material} ${cm}cm`);
    }
  }
});

test('stored heat equals heat from the heater when there is no loss', () => {
  for (const heat of ['end', 'middle']) {
    const rod = H.createRod({ material: 'copper', heat, h: 0 });
    rod.advance(60);
    const { stored, input } = rod.energy();
    assert.ok(Math.abs(stored - input) / input < 1e-6, `${stored} ${input}`);
  }
});

test('time to reach 40 C at 5, 10 and 15 cm from the rod end', () => {
  const expected = {
    copper: [7.4, 38.3, 74.1], aluminum: [8.9, 47.3, 92.9],
    stainless: [280, null, null], wood: [null, null, null],
  };
  for (const [material, times] of Object.entries(expected)) {
    const got = H.reachTimes({ material, heat: 'end', sensors: [5, 10, 15], duration: 900 });
    times.forEach((t, i) => {
      if (t === null) return assert.equal(got[i], null, material);
      assert.ok(Math.abs(got[i] - t) <= t * 0.03, `${material} ${i} ${got[i]}`);
    });
  }
});

test('middle heating is symmetric', () => {
  const rod = H.createRod({ material: 'aluminum', heat: 'middle' });
  rod.advance(60);
  for (let d = 0.5; d <= 9.5; d += 0.5) assert.ok(Math.abs(rod.at(10 - d) - rod.at(10 + d)) < 1e-9, String(d));
});

test('the order of materials does not depend on the assumed heat loss', () => {
  for (const h of [5, 10, 25]) {
    const rise = Object.keys(H.MATERIALS).map((material) => {
      const rod = H.createRod({ material, h });
      rod.advance(60);
      return rod.at(5);
    });
    rise.slice(1).forEach((v, i) => assert.ok(v < rise[i], `${h} ${rise}`));
  }
});

test('the order of 40 C arrival times does not depend on the assumed heat loss', () => {
  // とどかない場合は、いちばん遅いものとして数える。
  for (const h of [5, 10, 25]) {
    const times = Object.keys(H.MATERIALS).map((material) =>
      H.reachTimes({ material, heat: 'end', sensors: [5], duration: 900, h })[0] ?? Infinity);
    assert.ok(times[0] < times[1] && times[1] < times[2] && times[2] <= times[3], `${h} ${times}`);
    assert.ok(Number.isFinite(times[1]), `${h} ${times}`);
  }
});

test('results do not depend on how often the screen asks', () => {
  const a = H.createRod({ material: 'copper' }), b = H.createRod({ material: 'copper' });
  a.advance(60);
  for (let t = 0; t <= 60; t += 0.083) b.advance(t);
  b.advance(60);
  assert.deepEqual(a.cells(), b.cells());
});

test('missions and the class-mode view of the core', () => {
  assert.deepEqual(H.achieved({ heat: 'end', tilt: 'flat' }, [5, 10, 15], [7, 38, 74]), ['heatrod-order']);
  assert.deepEqual(H.achieved({ heat: 'end', tilt: 'flat' }, [5, 6, 15], [7, 9, 74]), []);
  assert.deepEqual(H.achieved({ heat: 'end', tilt: 'flat' }, [5, 10, 15], [7, 38, null]), []);
  assert.deepEqual(H.achieved({ heat: 'middle', tilt: 'tilted' }, [6, 14, 18], [9, 9, null]), ['heatrod-tilt']);
  assert.deepEqual(H.achieved({ heat: 'middle', tilt: 'flat' }, [6, 14, 18], [9, 9, 30]), []);
  const Core = require('./core.js'), ClassMode = require('./class-mode.js'), all = H.extend(Core);
  assert.equal(all.ids.length, Core.ids.length + 1);
  assert.equal(Core.ids.includes('heatrod'), false);
  const url = ClassMode.build(all, { id: 'heatrod', conditions: all.defaults('heatrod'), lock: ['material'], hide: true });
  assert.equal(url, '#class=heatrod&material=copper&heat=end&tilt=flat&lock=material&hide=1');
  assert.equal(ClassMode.parse(all, url).conditions.material, 'copper');
  assert.equal(ClassMode.parse(all, '#class=heatrod&material=gold'), null);
  assert.equal(ClassMode.parse(Core, url), null);
});
