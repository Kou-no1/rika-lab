'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const HeatLog = require('./heat-log.js');
const Core = require('./core.js');
const BenchLog = require('./bench-log.js');

const memory = (seed = {}) => {
  const map = new Map(Object.entries(seed));
  return { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, String(v)) };
};
const entry = (id, date = '2027-01-01T00:00:00Z') => ({
  id, date, conditions: { material: 'copper', heat: 'end', tilt: 'flat' },
  sensors: [5, 10, 15], compare: null, times: [7.4, 38.3, 74.1], prediction: 0,
});

test('records and missions stay under their own key', () => {
  const storage = memory(), log = HeatLog.open(storage);
  assert.deepEqual(log.backup(), {});
  assert.deepEqual(log.add(entry('a')), ['heatrod-order']);
  assert.equal(HeatLog.open(storage).state.records.length, 1);
  assert.equal(storage.getItem(BenchLog.KEY), null);
  assert.equal(storage.getItem(Core.KEY), null);
});

test('at most 100 records are kept', () => {
  const log = HeatLog.open(memory());
  for (let i = 0; i < 105; i++) log.add(entry('r' + i));
  assert.equal(log.state.records.length, 100);
  assert.equal(log.state.records[0].id, 'r104');
});

test('unreadable data is left as it is', () => {
  const storage = memory({ [HeatLog.KEY]: '{broken' }), log = HeatLog.open(storage);
  assert.ok(log.error);
  log.add(entry('a'));
  assert.equal(storage.getItem(HeatLog.KEY), '{broken');
  assert.throws(() => log.prepareRestore({ heatrod: HeatLog.empty() }));
});

test('invalid rows are rejected', () => {
  for (const bad of [{ sensors: [5, 5, 15] }, { times: [1, 2, 181] }, { prediction: 3 }, { compare: 'copper' }, { conditions: {} }]) {
    assert.throws(() => HeatLog.normalize({ records: [{ ...entry('a'), modelVersion: 'heat-1', ...bad }], completed: [] }));
  }
});

test('restoring a backup only adds records', () => {
  const a = HeatLog.open(memory()), b = HeatLog.open(memory());
  a.add(entry('a'));
  b.add(entry('b', '2027-02-01T00:00:00Z'));
  const next = b.prepareRestore(JSON.parse(JSON.stringify(a.backup())));
  assert.deepEqual(next.records.map((r) => r.id), ['b', 'a']);
  assert.equal(b.prepareRestore({}), null);
});

// bench-log.js はv0.42から変更せず、core.js の変更は学年表示だけ。追加の項目があっても読めることを確かめる。
test('a v0.43 backup still restores with the unchanged v0.42 readers', () => {
  const log = HeatLog.open(memory());
  log.add(entry('a'));
  const backup = JSON.parse(JSON.stringify({ ...Core.empty(), bench: BenchLog.empty(), ...log.backup() }));
  assert.deepEqual(Core.normalizeSave(backup), Core.empty());
  assert.deepEqual(BenchLog.normalize(Core, backup.bench), BenchLog.empty());
});
