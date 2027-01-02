const SchoolGuide = (() => {
  const content = {
    magnet: [
      'electric',
      'てつをふくむ物にじしゃくの力がはたらきます。ちがうきょくは引き合い、同じきょくはしりぞけ合います。',
      '大人と、ぼうじしゃくをてつのクリップに近づけよう。あつ紙を1まいずつふやすとどうなるかな。',
      'のみこむときけんなので、小さくて強いじしゃくはつかいません。じきカードや時計、パソコンなどに近づけません。',
    ],
    windrubber: [
      'force',
      '風や、のばしたゴムがもどる力で車が動きます。風の強さやゴムの長さなどを1つだけかえてくらべよう。',
      '大人と、ゆかにスタートのしるしをつけ、車にうちわで風をおくろう。止まったところまでの長さをはかろう。',
      'ゴムを人にむけたり、のばしすぎたりしません。',
    ],
    weight: [
      'matter',
      'ねん土の形をかえても、ぜんぶのせれば同じ重さです。同じ大きさでも、木やてつなど、しゅるいで重さはちがいます。',
      '大人と、はかりの目もりを0にして、ねん土を丸めたり、平らにしたりして、重さをくらべよう。',
      'きんぞくのかたまりをおとさないようにしよう。',
    ],
    combustion: [
      'matter',
      '物が燃えると、空気中の酸素の一部が使われ、二酸化炭素ができます。新しい空気が入る道と、出る道を見つけましょう。',
      '先生が用意した装置で、空気の通り道と線こうのけむりを観察します。燃える前後の気体検知管と石灰水の変化を比べます。',
      '保護眼鏡をつけ、ぬれた雑巾を用意します。熱いびんには触れません。',
    ],
    metalsolution: [
      'matter',
      '水溶液の種類によって、金属の変化が違います。塩酸にとけた後に取り出した固体の性質を元の金属と比べると、別の物になったかを調べられます。',
      '先生の指示で、金属を入れる前後の様子を観察します。先生が取り出した固体と元の金属の性質を比べます。',
      '保護眼鏡をつけ、換気します。水素が出るので火を近づけません。蒸発中の気体を吸いません。廃液は先生が集めて処理します。',
    ],
  };
  const icons = {
    magnet:
      '<path d="M70 34v40a40 40 0 0 0 80 0V34" stroke="#c54638" stroke-width="25" fill="none"/><path d="M150 34v41" stroke="#245b99" stroke-width="25"/>',
    windrubber:
      '<path d="M100 75V15l60 60" fill="#3899ad"/><rect x="49" y="78" width="124" height="25" rx="9" fill="#d55234"/><circle cx="75" cy="105" r="15"/><circle cx="148" cy="105" r="15"/>',
    weight:
      '<rect x="45" y="76" width="130" height="40" rx="10"/><rect x="83" y="87" width="54" height="17" fill="white"/><circle cx="110" cy="44" r="32" fill="#eeb24a"/>',
    combustion:
      '<rect x="91" y="70" width="38" height="55" fill="#e7bb78"/><path d="M110 67Q70 50 110 4Q150 50 110 67" fill="#ef742c"/>',
    metalsolution:
      '<path d="M62 20v96h96V20" stroke="#428699" stroke-width="6" fill="none"/><path d="M66 60h88v52H66z" fill="#86cde2"/><circle cx="105" cy="79" r="6"/><circle cx="120" cy="48" r="4"/>',
  };
  function cards(grade) {
    return SchoolModel.ids
      .map((id, i) => {
        const spec = SchoolModel.specs[id];
        if (grade && grade !== 'g' + spec.grade) return '';
        const home = spec.grade === 3;
        return `<article class="${grade ? 'unit-lab' : 'tile room-card'}" data-room="${content[id][0]}" data-experiment="${id}" data-home="${home}">
<div class="tile-preview"><svg width="100%" height="130" viewBox="0 0 220 132" aria-hidden="true" fill="#174862">${icons[id]}</svg><span class="room-index">LAB ${31 + i}</span></div>
<div class="tile-body"><span class="tag">小${spec.grade} ・ ${home ? '家庭・大人と' : '学校・先生と'}</span>
<h2>${spec.name}</h2><p>${SchoolPlay.activities[id].question}</p>
<div class="room-choices"><button class="primary room-action" data-school="${id}">画面で実験</button>
<button data-school="${id}" data-info="1">しくみを知る</button>
<button class="real-entry" data-school="${id}" data-info="2">本物でためす</button></div></div></article>`;
      })
      .join('');
  }
  function guide(id, n) {
    const school = SchoolModel.specs[id].grade === 6;
    return `<section class="panel stack"><h1>${SchoolModel.specs[id].name}</h1><h2>${n === 1 ? 'しくみを知る' : school ? '本物でためす ・ 学校で先生とだけ' : '本物でためす ・ 大人と'}</h2>
${n === 2 ? '<strong>' + (school ? '家庭では行いません。' : '') + content[id][3] + '</strong>' : ''}
<p>${content[id][n]}</p><button class="primary" data-school="${id}">画面で実験</button></section>`;
  }
  return { cards, guide };
})();
