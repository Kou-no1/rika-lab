// 数値は学習用の例。条件の値は各選択肢の番号。
const SchoolModel = (() => {
  function f(id, name, list, scene) {
    const labels = list.split('|');
    return { id, name, labels, values: labels.map((_, i) => i), unit: '', initial: 0, scene };
  }
  const scene = (list) => f('scene', '場面', list);
  const specs = {
    magnet: {
      grade: 3,
      name: 'じしゃくのせいしつ',
      fields: [
        scene('つく物しらべ|NきょくとSきょく|はなして引く|じしゃくになる'),
        f(
          'item',
          'しらべる物',
          'てつのクリップ|スチールかん|アルミかん|10円玉|木|プラスチック|ガラス',
          0,
        ),
        f('left', '左のじしゃく', 'N → S|S → N', 1),
        f('right', '右のじしゃく', 'N → S|S → N', 1),
        f('paper', 'あつ紙', '0まい|1まい|2まい|3まい', 2),
      ],
      missions: [
        'つくかどうかを3回つづけて当てる',
        'じしゃくをしりぞけ合わせる',
        'てつくぎでクリップを持ち上げる',
      ],
    },
    windrubber: {
      grade: 3,
      name: '風とゴムの力',
      fields: [
        scene('風|ゴム'),
        f('wind', '風の強さ', '弱|中|強', 0),
        f('stretch', 'のばす長さ', '5 cm|10 cm|15 cm', 1),
        f('bands', 'ゴムの数', '1本|2本', 1),
      ],
      missions: ['風の強さだけをかえてくらべる', 'のばす長さだけをかえてくらべる', '4〜6 m に止める'],
    },
    weight: {
      grade: 3,
      name: '物の重さ',
      fields: [
        scene('形をかえる|同じ大きさ'),
        f('shape', 'ねん土の形', '丸める|平らにする|分けてぜんぶのせる', 0),
        f('block', '同じ大きさのさいころ形', 'てつ|アルミニウム|プラスチック|木', 1),
      ],
      missions: [
        '2つの形で重さをくらべる',
        '4つをかるいじゅんに当てる',
        '同じ重さとちがう重さをそれぞれきろくする',
      ],
    },
    combustion: {
      grade: 6,
      name: '燃焼の仕組み',
      fields: [
        scene('空気の通り道|中の気体|燃える前と後'),
        f('vent', 'びん', 'すき間なし＋ふた|下にすき間＋ふた|下にすき間＋ふたなし', 0),
        f('gas', '中の気体', '空気|酸素|ちっ素|二酸化炭素', 1),
      ],
      missions: ['燃え続ける条件を見つける', '燃える前後の気体を記録して比べる', '酸素とちっ素で比べる'],
    },
    metalsolution: {
      grade: 6,
      name: '水溶液と金属',
      fields: [
        scene('金属を入れる|塩酸にとけた後'),
        f('liquid', '液体', 'うすい塩酸|うすい水酸化ナトリウム水溶液|炭酸水|水', 0),
        f('metal', '金属', '鉄|アルミニウム'),
        f('test', '蒸発後の固体と元の金属', '磁石に近づける|水に入れる|塩酸に入れる', 1),
      ],
      missions: [
        'とける組み合わせを2つ見つける',
        '鉄だけがとけない液を見つける',
        '別の物になった証拠を記録する',
      ],
    },
  };
  const ids = Object.keys(specs);
  const fields = (id, c) => specs[id].fields.filter((x) => x.scene === undefined || x.scene === c.scene);
  const defaults = (id) => Object.fromEntries(specs[id].fields.map((x) => [x.id, 0]));
  function validate(id, c) {
    const all = specs[id].fields;
    if (Object.keys(c).length !== all.length || all.some((x) => !x.values.includes(c[x.id])))
      throw Error('条件を確認してください');
    return { ...c };
  }
  const describe = (id, c) =>
    fields(id, c)
      .map((x) => x.labels[c[x.id]])
      .join(' ・ ');
  function result(id, c) {
    validate(id, c);
    const s = c.scene;
    function out(action, options, answer, text, rule, other, data = {}) {
      return {
        action,
        options: options.split('|'),
        answer,
        text,
        rules: answer % 2 ? [other, rule] : [rule, other],
        correct: answer % 2,
        ...data,
      };
    }
    switch (id) {
      case 'magnet':
        if (!s)
          return out(
            'じしゃくを近づける',
            'つく|つかない',
            +(c.item > 1),
            c.item < 2 ? 'ついた！' : 'つかなかった。',
            'てつはつく。アルミやどうはつかない。',
            'かたい物はぜんぶつく。',
          );
        if (s === 1)
          return out(
            '右のじしゃくを近づける',
            '引き合う|しりぞけ合う',
            +(c.left !== c.right),
            c.left === c.right ? '引き合った。' : 'しりぞけ合った。',
            'ちがうきょくは引き合い、同じきょくはしりぞけ合う。',
            '同じきょくは引き合う。',
          );
        if (s === 2)
          return out(
            'じしゃくを下げる',
            '8こ|4こ|2こ|0こ',
            c.paper,
            [8, 4, 2, 0][c.paper] + 'こついた。',
            'はなれても引くが、きょりで力がかわる。',
            'どれだけはなれても力は同じ。',
            { clips: [8, 4, 2, 0][c.paper] },
          );
        return out(
          'くぎをじしゃくに近づける',
          'くぎにつく|つかない',
          0,
          'くぎでクリップを持ち上げた。',
          'てつくぎはじしゃくになる。',
          'くぎはじしゃくにならない。',
          { next: 'くぎをクリップに近づける' },
        );
      case 'windrubber': {
        const meters = s
          ? [
              [2, 5, 8],
              [3, 7, 10],
            ][c.bands][c.stretch]
          : [2, 4, 6][c.wind];
        return out(
          s ? 'ゴムを引いてはなす' : '風をおくる',
          '4 m より手前|4〜6 m|6 m より先',
          meters < 4 ? 0 : meters > 6 ? 2 : 1,
          meters + ' m で止まった。',
          s ? '同じ本数なら、長くのばすと遠くまで走る。' : '風を強くすると遠くまで走る。',
          'いつも同じ所で止まる。',
          { meters },
        );
      }
      case 'weight': {
        if (!s)
          return out(
            'ぜんぶのせる',
            '100 g よりかるい|100 g と同じ|100 g より重い',
            1,
            'ぜんぶで 100 g。',
            '形がかわっても重さは同じ。',
            '分けるとぜんぶの重さがへる。',
            { grams: 100 },
          );
        const grams = [79, 27, 10, 5][c.block];
        return out(
          'はかりにのせる',
          '木→プラスチック→てつ→アルミ|プラスチック→木→アルミ→てつ|木→プラスチック→アルミ→てつ',
          2,
          'やく ' + grams + ' g。',
          '同じ大きさでも、しゅるいで重さがちがう。',
          '同じ大きさなら同じ重さ。',
          { grams },
        );
      }
      case 'combustion':
        if (!s)
          return out(
            'びんをかぶせる',
            '消える|燃え続ける',
            +(c.vent === 2),
            c.vent === 2 ? '下から空気が入り、上から出て、燃え続けた。' : 'しばらくして消えた。',
            '空気が入れかわると燃え続ける。',
            '下にすき間があれば必ず燃え続ける。',
          );
        if (s === 1)
          return out(
            'ろうそくを入れる',
            'ふつうに燃える|激しく燃える|すぐ消える',
            Math.min(c.gas, 2),
            ['ふつうに燃えた。', '激しく燃えた。', 'すぐ消えた。', 'すぐ消えた。'][c.gas],
            '酸素には物を燃やす働きがある。',
            'ちっ素にも酸素と同じ働きがある。',
          );
        return out(
          '燃える前を調べる',
          '酸素が増える|酸素は減って残る|酸素はなくなる',
          1,
          '気体検知管で酸素 約21% → 約17%、二酸化炭素 約0.04% → 約3%。石灰水は透明から白くにごった。',
          '酸素の一部が使われ、二酸化炭素ができる。',
          '酸素を全部使い切る。',
          { next: '燃やしてもう一度調べる' },
        );
      case 'metalsolution': {
        const dissolves = c.liquid === 0 || (c.liquid === 1 && !!c.metal);
        if (!s)
          return out(
            '金属を入れる',
            'あわを出してとける|ほぼ変化なし',
            +!dissolves,
            dissolves
              ? '金属からあわが出てとけた。'
              : c.liquid === 2
                ? '金属に変化はほとんど見えない。'
                : '変化が見えない。',
            '液と金属の組み合わせでとけ方が変わる。',
            'どの液にもとける。',
            { dissolves },
          );
        const evidence = !!c.test || !c.metal;
        return out(
          '液を蒸発させる',
          '違いが見える|同じように見える',
          +!evidence,
          [
            c.metal
              ? 'どちらも磁石につかない。これだけでは判断できない。'
              : '鉄は磁石につき、固体はつかない。',
            '元の金属は水にとけず、固体はとけた。',
            '元の金属はあわを出してとけ、固体はあわを出さずにとけた。',
          ][c.test],
          evidence ? 'とけて別の物になった。' : 'ほかの調べ方も試す必要がある。',
          '取り出した固体は必ず元の金属だ。',
          { evidence, next: '固体と元の金属を調べる' },
        );
      }
    }
  }
  function achieved(id, r, rows) {
    const c = r.conditions,
      s = c.scene,
      p = result(id, c),
      all = [r, ...rows].map((x) => x.conditions);
    const changed = (k) =>
      rows.some(({ conditions: b }) =>
        fields(id, c).every(({ id: key }) => (key === k ? b[key] !== c[key] : b[key] === c[key])),
      );
    const pair = (scene, key, a, b) =>
      [a, b].every((v) => all.some((x) => x.scene === scene && x[key] === v));
    switch (id) {
      case 'magnet':
        return [
          rows.length >= 2 &&
            [r, ...rows.slice(0, 2)].every(
              (x) => !x.conditions.scene && x.prediction[0] === result(id, x.conditions).answer,
            ),
          s === 1 && p.answer === 1,
          s === 3,
        ];
      case 'windrubber':
        return [!s && changed('wind'), s && changed('stretch'), p.answer === 1];
      case 'weight':
        return [
          !s && changed('shape'),
          s && r.prediction[0] === p.answer,
          ['shape', 'block'].every(
            (k, i) => new Set(all.filter((x) => x.scene === i).map((x) => x[k])).size >= 2,
          ),
        ];
      case 'combustion':
        return [!s && c.vent === 2, s === 2, pair(1, 'gas', 1, 2)];
      case 'metalsolution':
        return [
          new Set(
            all.filter((x) => !x.scene && result(id, x).dissolves).map((x) => x.liquid + ':' + x.metal),
          ).size >= 2,
          [0, 1].every((m) => all.some((x) => !x.scene && x.liquid === 1 && x.metal === m)),
          p.evidence === true,
        ];
    }
  }
  return { ids, specs, defaults, fields, validate, describe, result, achieved };
})();
if (typeof module !== 'undefined') module.exports = SchoolModel;
