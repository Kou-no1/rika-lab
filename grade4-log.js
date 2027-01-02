const Grade4Log = (() => {
  const grade4 = typeof module === 'undefined' ? Grade4 : require('./grade4-model');
  function open(storage, id, notify = () => {}, school = null) {
    const model = school || grade4;
    const label = school ? model.specs[id].name : '小4';
    const key = 'manabitane.s04.' + id + (school ? '.school.v1' : '.grade4.v1'),
      field = id + (school ? 'School' : 'Grade4'),
      air = id === 'compression',
      mission = (i) => id + (school ? '-school-' : '-g4-') + i;
    const bad = () => {
      throw Error(label + 'の記録を確認してください');
    };
    function validate(s) {
      if (
        !Array.isArray(s.records) ||
        s.records.length > 100 ||
        !Array.isArray(s.completed) ||
        s.completed.some((m) => !model.specs[id].missions.some((_, i) => m === mission(i)))
      )
        bad();
      const seen = new Set();
      for (const r of s.records) {
        const c = model.validate(id, r.conditions);
        if (
          !r.id ||
          typeof r.id !== 'string' ||
          seen.has(r.id) ||
          !Number.isSafeInteger(r.at) ||
          typeof r.words !== 'string' ||
          !r.words.trim() ||
          r.words.length > 300 ||
          ![0, 1].includes(r.rule) ||
          !Array.isArray(r.prediction) ||
          r.prediction.length !== (school ? 1 : air ? 3 : 2) ||
          r.prediction.some(
            (x, i) =>
              !Number.isInteger(x) ||
              x < 0 ||
              x > (school ? model.result(id, c).options.length - 1 : i === 2 ? 1 : 2),
          )
        )
          bad();
        seen.add(r.id);
        if (school) continue;
        if (air) {
          const p = model.press(c);
          if (r.volume !== p.volume || r.level !== p.level || r.resistance !== p.resistance) bad();
        } else {
          const p = model.sample(c, r.seconds);
          if (p.seconds !== r.seconds || p.temp !== r.temp || p.state !== r.state) bad();
        }
      }
      return s;
    }
    let state = { records: [], completed: [] },
      raw,
      error = '';
    try {
      raw = storage.getItem(key);
      if (raw !== null) state = validate(JSON.parse(raw));
    } catch {
      error = label + 'の記録が読めないため保存を止めました。';
    }
    function replace(next) {
      if (error) throw Error(error);
      if (storage.getItem(key) !== raw)
        throw Error('別の画面で記録が変わりました。開き直してください。');
      const value = JSON.stringify(validate(next));
      storage.setItem(key, value);
      raw = value;
      state = next;
    }
    function merge(other) {
      const rows = new Map();
      for (const r of [...state.records, ...other.records]) if (!rows.has(r.id)) rows.set(r.id, r);
      return {
        records: [...rows.values()].sort((a, b) => b.at - a.at).slice(0, 100),
        completed: [...new Set([...state.completed, ...other.completed])],
      };
    }
    return {
      key,
      get state() {
        return state;
      },
      get error() {
        return error;
      },
      replace,
      add(entry) {
        const r = { ...entry, id: crypto.randomUUID(), at: Date.now() };
        const earned = model.achieved(id, r, state.records).flatMap((ok, i) => (ok ? [mission(i)] : []));
        replace(merge({ records: [r], completed: earned }));
        notify();
      },
      remove(uid) {
        replace({ ...state, records: state.records.filter((r) => r.id !== uid) });
        notify();
      },
      backup: () => (error ? {} : { [field]: state }),
      prepareRestore(obj) {
        if (!Object.hasOwn(obj, field)) return null;
        if (error) throw Error(error);
        return merge(validate(obj[field]));
      },
    };
  }
  return { open };
})();
if (typeof module !== 'undefined') module.exports = Grade4Log;
