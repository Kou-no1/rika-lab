const test = require('node:test'),
  assert = require('node:assert/strict'),
  M = require('./grade4-model');
test('air and water, same load, release', () => {
  for (const medium of ['air', 'water']) {
    let last = 0;
    for (const force of [1, 2, 3]) {
      const c = { medium, force },
        p = M.press(c);
      assert.equal(p.volume, medium === 'water' ? 20 : [20, 16, 13, 10][force]);
      assert.equal(M.press(c, 0).volume, 20);
      assert.ok(p.resistance > last);
      last = p.resistance;
    }
    assert.equal(last, 1);
  }
});
for (const ice of [100, 200])
  for (const fire of ['low', 'high'])
    test('heating ' + ice + fire, () => {
      const c = { ice, fire },
        scale = ice / (fire === 'low' ? 100 : 200);
      assert.deepEqual(
        M.times(c),
        [21, 355, 773, 973].map((n) => n * scale),
      );
      const at = (q) => M.sample(c, q * scale);
      assert.deepEqual(
        [0, 21, 355, 773, 973].map((q) => at(q).temp),
        [-10, 0, 0, 100, 100],
      );
      assert.equal(at(188).ice, 0.5);
      assert.equal(at(564).temp, 50);
      assert.equal(at(973).vapor, 200 / 2256);
      for (let q = 1; q <= 973; q++) {
        const r = at(q);
        assert.ok(r.temp >= at(q - 1).temp);
        assert.ok(Math.abs(r.water + r.ice + r.vapor - 1) < 1e-9);
      }
      assert.throws(() => at(974));
    });
test('invalid fields rejected', () => {
  assert.throws(() => M.press({ medium: 'water', force: 4 }));
  assert.throws(() => M.times({ ice: 100, fire: 'low', energy: 2 }));
});
test('only controlled comparisons with enough time count', () => {
  const row = (ice, fire, seconds) => ({ conditions: { ice, fire }, seconds });
  const r = row(100, 'low', 800);
  assert.deepEqual(M.achieved('melting', r, [row(200, 'high', 900), row(100, 'high', 120)]), [
    false,
    false,
    false,
  ]);
  assert.deepEqual(M.achieved('melting', r, [row(100, 'high', 200), row(200, 'low', 1600)]), [
    false,
    true,
    true,
  ]);
});
