const test = require('node:test'),
  assert = require('node:assert/strict');
const core = require('./core'),
  mode = require('./class-mode');
for (const id of core.ids.filter((k) => !['lever', 'spring', 'pendulum'].includes(k))) {
  test('class URL ' + id, () => {
    const fields = core.experiments[id].variables;
    for (const v of fields)
      for (const x of v.values) {
        const config = {
          id,
          conditions: { ...core.defaults(id), [v.id]: x },
          lock: [v.id],
          hide: true,
        };
        assert.deepEqual(mode.parse(core, mode.build(core, config)), config);
      }
    assert.deepEqual(mode.parse(core, '#class=' + id).conditions, core.defaults(id));
  });
}
test('Reject unknown, duplicate or out-of-range fields and leave lessons alone', () => {
  for (const hash of [
    '#lesson=rgb',
    '#class=constructor',
    '#class=no',
    '#class=rgb&red=2',
    '#class=rgb&red=0&red=1',
    '#class=rgb&lock=green,green',
    '#class=rgb&lock=x',
    '#class=rgb&hide=0',
    '#class=rgb&name=abc',
    '#class=rgb&__proto__=1',
    '#class=rgb&class=circuit',
    '#class=circuit&closed=1',
  ])
    assert.equal(mode.parse(core, hash), null, hash);
});
