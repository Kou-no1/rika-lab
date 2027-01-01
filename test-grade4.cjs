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

const log = require('./grade4-log'),
  core = require('./core'),
  mode = require('./class-mode');
for (const id of Object.keys(M.specs)) {
  test(id + ' class mode respects both old URLs and grade 4 locks', () => {
    const base = '#class=' + id;
    assert.deepEqual(mode.parse(core, base), {
      id,
      mode: 'grade4',
      conditions: M.defaults(id),
      lock: [],
      hide: false,
    });
    for (const v of core.experiments[id].variables) {
      for (const value of v.values) {
        const old = base + '&' + v.id + '=' + value;
        assert.deepEqual(mode.parse(core, old), {
          id,
          mode: 'detail',
          conditions: { ...core.defaults(id), [v.id]: value },
          lock: [],
          hide: false,
        });
        assert.equal(mode.parse(core, old + '&mode=grade4'), null);
      }
    }
    for (const v of M.fields(id))
      for (const value of v.values) {
        const config = {
          id,
          mode: 'grade4',
          conditions: { ...M.defaults(id), [v.id]: value },
          lock: [v.id],
          hide: true,
        };
        const hash = mode.build(core, config);
        assert.deepEqual(mode.parse(core, hash), config);
        assert.equal(mode.parse(core, hash.replace('grade4', 'detail')), null);
      }
    for (const suffix of ['&mode=x', '&mode=', '&mode=grade4&mode=grade4', '&lock=volume', '&lock=mass'])
      assert.equal(mode.parse(core, base + suffix), null);
    assert.equal(mode.parse(core, '#class=rgb&mode=grade4'), null);
  });
  test(id + ' log is isolated, newest 100, additive restore, safe on corrupt data', () => {
    const db = new Map([['science-lab.v1', 'unchanged']]),
      storage = { getItem: (k) => db.get(k) ?? null, setItem: (k, v) => db.set(k, v) };
    const a = log.open(storage, id),
      conditions = M.defaults(id);
    const common = { conditions, rule: 0, words: '記録' };
    const row =
      id === 'compression'
        ? { ...common, prediction: [0, 0, 0], ...M.press(conditions) }
        : { ...common, prediction: [1, 1], seconds: 50, temp: 0, state: '氷と水' };
    a.add(row);
    const saved = a.backup(),
      field = id + 'Grade4';
    a.add(row);
    a.replace(a.prepareRestore(saved));
    assert.equal(a.state.records.length, 2);
    assert.deepEqual(log.open(storage, id).state, a.state);
    const newer = structuredClone(saved);
    newer[field].records[0].id = 'later';
    newer[field].records[0].at += 60000;
    for (let i = 0; i < 101; i++) a.add(row);
    a.replace(a.prepareRestore(newer));
    assert.equal(a.state.records.length, 100);
    assert.equal(a.state.records[0].id, 'later');
    assert.deepEqual(a.state.completed, [id + '-g4-' + (id === 'compression' ? 1 : 0)]);
    assert.equal(a.prepareRestore({}), null);
    const bad = structuredClone(saved);
    bad[field].records[0].conditions = {};
    assert.throws(() => a.prepareRestore(bad));
    db.set(a.key, '{');
    assert.throws(() => a.add(row));
    const b = log.open(storage, id);
    assert.deepEqual(b.backup(), {});
    assert.throws(() => b.add(row));
    assert.equal(db.get(a.key), '{');
    assert.equal(db.get('science-lab.v1'), 'unchanged');
  });
}
