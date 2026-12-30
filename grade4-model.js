// 小4用。従来の計算・単位・記録とは独立した授業用モデル。
const Grade4 = (() => {
  const field = (id, name, values, labels, unit = '') => ({
    id,
    name,
    values,
    labels,
    unit,
    initial: values[0],
  });
  const specs = {
    compression: {
      name: '空気と水の圧し縮め',
      fields: [
        field('medium', '中身', ['air', 'water'], ['空気', '水']),
        field('force', '押す強さ', [1, 2, 3], ['弱く', '中くらい', '強く']),
      ],
      missions: [
        '空気を一番小さくする',
        '手を放した後を予想して当てる',
        '同じ強さで空気と水を記録して比べる',
      ],
    },
    melting: {
      name: '水のすがたと温度',
      fields: [
        field('ice', '氷の量', [100, 200], null, ' g'),
        field('fire', '火の強さ', ['low', 'high'], ['弱い', '強い']),
      ],
      missions: [
        '0℃で氷と水が混ざるところを記録する',
        '火の強さだけ変えて0℃の時間を比べる',
        '氷の量だけ変えて沸騰の温度を比べる',
      ],
    },
  };
  function fields(id) {
    if (!Object.hasOwn(specs, id)) throw Error('実験を選んでください');
    return specs[id].fields;
  }
  const defaults = (id) => Object.fromEntries(fields(id).map((f) => [f.id, f.initial]));
  function validate(id, c) {
    const list = fields(id);
    if (
      !c ||
      Object.keys(c).length !== list.length ||
      list.some((f) => !Object.hasOwn(c, f.id) || !f.values.includes(c[f.id]))
    )
      throw Error('条件を確認してください');
    return { ...c };
  }
  function press(c, level = c.force) {
    validate('compression', c);
    if (!Number.isInteger(level) || level < 0 || level > c.force)
      throw Error('押す強さを確認してください');
    const air = [20, 16, 13, 10][level];
    return { volume: c.medium === 'air' ? air : 20, resistance: 20 / air - 1, level };
  }
  function times(c) {
    validate('melting', c);
    const scale = c.ice / (c.fire === 'low' ? 100 : 200);
    return [21, 355, 773, 973].map((q) => q * scale);
  }
  function sample(c, seconds) {
    const [a, b, d, end] = times(c);
    if (!Number.isFinite(seconds) || seconds < 0 || seconds > end) throw Error('時間を確認してください');
    const q = (seconds * 973) / end;
    const temp = seconds < a ? -10 + q / 2.1 : seconds < b ? 0 : seconds < d ? (q - 355) / 4.18 : 100;
    const ice = seconds < a ? 1 : seconds < b ? (355 - q) / 334 : 0;
    const vapor = Math.max(0, q - 773) / 2256;
    const state = seconds <= a ? '氷' : seconds < b ? '氷と水' : seconds < d ? '水' : '沸騰';
    return { seconds, temp, state, ice, water: 1 - ice - vapor, vapor };
  }
  function achieved(id, r, previous) {
    const c = r.conditions,
      t = r.seconds;
    if (id === 'compression')
      return [
        c.medium === 'air' && c.force === 3,
        r.prediction[2] === (c.medium === 'air' ? 0 : 1),
        previous.some((p) => p.conditions.medium !== c.medium && p.conditions.force === c.force),
      ];
    const [a, b, d] = times(c);
    return [
      t > a && t < b,
      t >= b &&
        previous.some(
          (p) =>
            p.conditions.fire !== c.fire &&
            p.conditions.ice === c.ice &&
            p.seconds >= times(p.conditions)[1],
        ),
      t >= d &&
        previous.some(
          (p) =>
            p.conditions.ice !== c.ice &&
            p.conditions.fire === c.fire &&
            p.seconds >= times(p.conditions)[2],
        ),
    ];
  }
  return { specs, fields, defaults, validate, press, times, sample, achieved };
})();
if (typeof module !== 'undefined') module.exports = Grade4;
