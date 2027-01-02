const test = require('node:test'),
  assert = require('node:assert/strict');
const m = require('./school-model'),
  log = require('./grade4-log');
const run = (id, c) => m.result(id, { ...m.defaults(id), ...c });
for (const id of m.ids) {
  test(id + ' 全選択肢と不正値', () => {
    function walk(c, i) {
      const f = m.specs[id].fields[i];
      if (!f) {
        const p = m.result(id, c);
        assert.ok(p.options[p.answer]);
        assert.ok(p.rules[p.correct]);
        return;
      }
      for (const v of f.values) walk({ ...c, [f.id]: v }, i + 1);
      assert.throws(() => run(id, { [f.id]: -1 }));
    }
    walk({}, 0);
  });
  test(id + ' 保存、追加復元、上限、破損保護', () => {
    const data = new Map(),
      storage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
    const a = log.open(storage, id, undefined, m);
    for (let i = 0; i < 102; i++)
      a.add({ conditions: m.defaults(id), words: 'わかった', prediction: [0], rule: 1 });
    assert.equal(a.state.records.length, 100);
    assert.equal(a.prepareRestore(a.backup()).records.length, 100);
    assert.equal(log.open(storage, id, undefined, m).state.records.length, 100);
    data.set(a.key, '!');
    const b = log.open(storage, id, undefined, m);
    assert.throws(() => b.replace(a.state));
    assert.deepEqual(b.backup(), {});
    assert.equal(data.get(a.key), '!');
  });
}
test('数値と性質', () => {
  const four = [0, 1, 2, 3];
  assert.deepEqual(
    four.map((paper) => run('magnet', { scene: 2, paper }).clips),
    [8, 4, 2, 0],
  );
  assert.deepEqual(
    four.map((block) => run('weight', { scene: 1, block }).grams),
    [79, 27, 10, 5],
  );
  assert.deepEqual(
    [0, 1, 2].map((wind) => run('windrubber', { wind }).meters),
    [2, 4, 6],
  );
  assert.deepEqual(
    [0, 1, 2].map((stretch) => run('windrubber', { scene: 1, stretch }).meters),
    [2, 5, 8],
  );
  assert.deepEqual(
    four.map((gas) => run('combustion', { scene: 1, gas }).answer),
    [0, 1, 2, 2],
  );
  assert.deepEqual(
    four.flatMap((liquid) => [0, 1].map((metal) => run('metalsolution', { liquid, metal }).dissolves)),
    [true, true, false, true, false, false, false, false],
  );
  assert.equal(run('metalsolution', { scene: 1, metal: 1 }).evidence, false);
});
test('長さと本数の両方を変えたら比較しない', () => {
  const row = (stretch, bands) => ({
    conditions: { ...m.defaults('windrubber'), scene: 1, stretch, bands },
  });
  assert.equal(m.achieved('windrubber', row(1, 1), [row(0, 0)])[1], false);
});
const mode = require('./class-mode'),
  core = require('./core');
for (const id of m.ids)
  test(id + ' 授業リンクと固定、誤った条件の拒否', () => {
    const conditions = Object.fromEntries(m.specs[id].fields.map((f) => [f.id, f.values.at(-1)]));
    const config = { id, conditions, lock: Object.keys(conditions), hide: true };
    const link = mode.build(core, config);
    assert.deepEqual(mode.parse(core, link), config);
    for (const key of Object.keys(conditions))
      assert.equal(mode.parse(core, '#class=' + id + '&' + key + '=999'), null);
    assert.equal(mode.parse(core, link + '&mode=detail'), null);
    assert.equal(mode.parse(core, link + '&words=abc'), null);
  });
