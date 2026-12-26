/* 金属の温まり方の記録。既存の保存キーには書かず、専用キーだけを使う。
 * v0.42以前は実験idを検査するため、heatrodを既存の記録に混ぜると読めなくなる。
 */
const HeatLog = (() => {
  const KEY = 'manabitane.s04.heatrod.v1';
  const MAX = 100;
  const MODEL = 'heat-1';
  const model = typeof HeatModel !== 'undefined' ? HeatModel : require('./heat-model.js');
  const empty = () => ({ records: [], completed: [] });
  const check = (ok) => { if (!ok) throw Error('金属の温まり方の記録の形式が不正です'); };
  const sensorsOk = (list) => Array.isArray(list) && list.length === 3 &&
    list.every((x) => Number.isInteger(x) && x >= 1 && x <= 19) && new Set(list).size === 3;
  function row(r) {
    check(r && typeof r.id === 'string' && r.id.length > 0 && r.id.length <= 100);
    check(Number.isFinite(Date.parse(r.date)) && r.modelVersion === MODEL);
    const conditions = model.validConditions(r.conditions);
    check(sensorsOk(r.sensors));
    check(r.compare === null || (Object.hasOwn(model.MATERIALS, r.compare) && r.compare !== conditions.material));
    const timesOk = (list) => Array.isArray(list) && list.length === 3 &&
      list.every((t) => t === null || (Number.isFinite(t) && t >= 0 && t <= model.DURATION));
    check(timesOk(r.times));
    // くらべた棒の時間。この項目がない記録も読めるようにする。
    const compareTimes = r.compareTimes ?? null;
    check(compareTimes === null || (r.compare !== null && timesOk(compareTimes)));
    check(Number.isInteger(r.prediction) && r.prediction >= 0 && r.prediction < 3);
    return {
      id: r.id, date: r.date, modelVersion: MODEL, conditions,
      sensors: [...r.sensors], compare: r.compare, times: [...r.times],
      compareTimes: compareTimes && [...compareTimes], prediction: r.prediction,
    };
  }
  function normalize(value) {
    check(value && typeof value === 'object' && Array.isArray(value.records) && value.records.length <= MAX);
    check(Array.isArray(value.completed));
    const records = value.records.map(row);
    check(new Set(records.map((r) => r.id)).size === records.length);
    const known = model.experiment.missions.map((m) => m.id);
    return { records, completed: [...new Set(value.completed.filter((id) => known.includes(id)))] };
  }
  // 復元は追加だけにして、この端末の記録を消さない。
  function merge(local, added) {
    const byId = new Map(local.records.map((r) => [r.id, r]));
    for (const r of added.records) if (!byId.has(r.id)) byId.set(r.id, r);
    const records = [...byId.values()].sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, MAX);
    return { records, completed: [...new Set([...local.completed, ...added.completed])] };
  }
  function open(storage, notify = () => {}) {
    let state = empty(), error = '', raw = null;
    function stop() {
      error = '金属の温まり方の記録を保護するため、この記録の自動保存を停止しました。';
      notify(error);
    }
    try {
      raw = storage.getItem(KEY);
      if (raw !== null) state = normalize(JSON.parse(raw));
    } catch { stop(); }
    function write(next) {
      if (error) return false;
      try {
        if (storage.getItem(KEY) !== raw) throw Error('別の画面で変更されました');
        const json = JSON.stringify(next);
        storage.setItem(KEY, json);
        raw = json;
        return true;
      } catch { stop(); return false; }
    }
    return {
      get state() { return state; },
      get error() { return error; },
      // 記録がないときは何も足さない（以前のバックアップと同じ形を保つ）。
      backup() { return state.records.length || state.completed.length ? { heatrod: state } : {}; },
      prepareRestore(obj) {
        if (!obj || !Object.hasOwn(obj, 'heatrod')) return null;
        if (error) throw Error(error);
        return merge(state, normalize(obj.heatrod));
      },
      add(entry) {
        const record = row({ ...entry, modelVersion: MODEL });
        const missions = model.achieved(record.conditions, record.sensors, record.times);
        state = {
          records: [record, ...state.records].slice(0, MAX),
          completed: [...new Set([...state.completed, ...missions])],
        };
        if (!write(state)) notify(error);
        return missions;
      },
      replace(next) {
        next = normalize(next);
        if (!write(next)) throw Error(error);
        state = next;
      },
      remove(id) { this.replace({ ...state, records: state.records.filter((r) => r.id !== id) }); },
    };
  }
  return { KEY, MAX, MODEL, empty, normalize, merge, open };
})();
if (typeof module !== 'undefined') module.exports = HeatLog;
