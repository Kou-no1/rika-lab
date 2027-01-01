const Junior = (() => {
  const activities = {};
  function mount(root, id, lesson, store) {
    const spec = Grade4.specs[id],
      activity = activities[id];
    const c = { ...(lesson?.conditions || Grade4.defaults(id)) };
    const $ = (s) => root.querySelector(s);
    const choices = (key, title, labels) =>
      `<fieldset><legend>${title}</legend><div>${labels.map((label, i) => `<button type="button" data-choice="${key}" data-index="${i}" aria-pressed="false">${label}</button>`).join('')}</div></fieldset>`;
    root.innerHTML = `<section class="jr"><div class="jr-scene"><div class="jr-title"><strong>${spec.name}</strong><span id="jr-kind">2D</span></div>
 <div class="jr-stage"><canvas id="jr-canvas" hidden></canvas><svg viewBox="0 0 360 260" aria-hidden="true"></svg></div>
 <div id="jr-reading" role="status"></div><div id="jr-tools">${activity.tools}</div><div id="jr-extra"></div>
 <small>${activity.note}</small></div><div class="sw-controls"><h1>${activity.question}</h1>
 ${spec.fields.map((f) => choices(f.id, f.name, f.labels || f.values.map((x) => x + f.unit))).join('')}
 <h2>予想しよう</h2>${activity.guesses.map(([title, ...labels], i) => choices('guess' + i, title, labels)).join('')}
 <button id="jr-run" disabled>${activity.run}</button>
 <div id="jr-reflect" hidden><h2>見つけたきまり</h2>${choices('rule', 'どちらかな？', activity.rules)}
 <label>自分の言葉で書こう<textarea maxlength="300" rows="3" placeholder="実験をして気づいたこと"></textarea></label>
 <button id="jr-save" disabled>研究ノートに記録</button><p role="status" id="jr-saved"></p></div>
 </div></section>${lesson ? '' : '<details class="jr-adult"><summary>おとなの方へ</summary></details><details class="jr-missions"><summary>ミッション</summary><ol></ol></details>'}`;
    const saved = new Set();
    const guesses = [],
      locked = (key) => lesson?.lock.includes(key);
    let rule = null,
      ready = false,
      scene,
      controls,
      activityUI;
    const stage = $('.jr-stage'),
      svg = $('svg');
    function render(state, art) {
      svg.innerHTML = art;
      scene?.draw(state);
    }
    function fallback() {
      scene?.dispose();
      scene = null;
      $('#jr-kind').textContent = '2D';
      stage.classList.remove('has-3d');
    }
    try {
      scene = window.createGrade4?.($('#jr-canvas'), id, fallback);
    } catch {
      fallback();
    }
    if (scene) {
      stage.querySelector('canvas').hidden = false;
      stage.classList.add('has-3d');
      $('#jr-kind').textContent = '3D';
    }
    const buttons = [...root.querySelectorAll('[data-choice]')];
    function sync() {
      for (const b of buttons) {
        const k = b.dataset.choice,
          i = +b.dataset.index,
          f = spec.fields.find((f) => f.id === k);
        b.disabled = !!locked(k);
        b.setAttribute(
          'aria-pressed',
          String(f ? c[k] === f.values[i] : k === 'rule' ? rule === i : guesses[+k.slice(5)] === i),
        );
      }
      ready = activity.guesses.every((_, i) => guesses[i] != null);
      $('#jr-run').disabled = !ready;
      const complete = rule !== null && !!$('textarea').value.trim();
      const duplicate = complete && saved.has(JSON.stringify(observation()));
      $('#jr-save').disabled = !complete || duplicate;
      if (!duplicate) $('#jr-saved').textContent = '';
    }
    function observation() {
      return {
        conditions: { ...c },
        prediction: [...guesses],
        rule,
        words: $('textarea').value.trim(),
        ...activityUI.snapshot(),
      };
    }
    function reflect(on) {
      $('#jr-reflect').hidden = !on;
      if (on) sync();
    }
    function clearReflection() {
      rule = null;
      $('textarea').value = '';
      $('#jr-saved').textContent = '';
      saved.clear();
      sync();
    }
    function reset(clear = false) {
      controls?.reset();
      if (clear) guesses.length = 0;
      clearReflection();
      reflect(false);
      activityUI.reset();
      sync();
    }
    function focusStage() {
      if (innerWidth <= 760 || innerHeight <= 800)
        stage.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
    function run() {
      if (!ready) return;
      reflect(false);
      if (lesson?.hide) {
        activityUI.reset();
        controls.done();
        return;
      }
      controls?.done();
      activityUI.run();
      focusStage();
    }
    function missions() {
      if (!$('.jr-missions')) return;
      $('.jr-missions ol').innerHTML = spec.missions
        .map(
          (s, i) =>
            '<li>' + (store?.state.completed.includes(id + '-g4-' + i) ? '達成　' : '') + s + '</li>',
        )
        .join('');
    }
    activityUI = activity.create({
      root,
      $,
      c,
      stage,
      render,
      reflect,
      clearReflection,
      locked,
      sync,
      ready: () => ready,
      sealed: () => !!lesson?.hide && root.classList.contains('conceal'),
      run,
      store,
    });
    if (lesson)
      controls = ClassMode.controls(
        root,
        lesson,
        () => reset(true),
        () => activityUI.run(),
      );
    for (const b of buttons)
      b.onclick = () => {
        const k = b.dataset.choice,
          i = +b.dataset.index,
          f = spec.fields.find((f) => f.id === k);
        if (f) {
          if (locked(k) || c[k] === f.values[i]) return;
          c[k] = f.values[i];
          reset(true);
        } else if (k === 'rule') {
          rule = i;
          sync();
        } else {
          if (guesses[+k.slice(5)] === i) return;
          guesses[+k.slice(5)] = i;
          reset();
        }
      };
    $('textarea').oninput = sync;
    $('#jr-run').onclick = run;
    $('#jr-save').onclick = () => {
      if (!store || $('#jr-reflect').hidden) return;
      const row = observation();
      const key = JSON.stringify(row);
      if (!row.words || rule === null || saved.has(key)) return;
      try {
        store.add(row);
      } catch (e) {
        $('#jr-saved').textContent = e.message;
        return;
      }
      saved.add(key);
      sync();
      missions();
      activityUI.afterSave?.();
      $('#jr-saved').textContent =
        store.error ||
        '記録しました。' +
          (rule === activity.correct ? 'きまりを見つけたね。' : '観察した結果と、もう一度くらべよう。');
    };
    const adult = $('.jr-adult');
    if (adult)
      adult.ontoggle = () => {
        if (adult.open && !adult.querySelector('.class-maker'))
          ClassMode.teacher(adult, LabCore, id, () => c, 'grade4');
      };
    reset(true);
    missions();
    const observer = new ResizeObserver(() => scene?.resize());
    observer.observe(stage);
    return {
      stop: () => activityUI.stop?.(),
      dispose() {
        observer.disconnect();
        activityUI.stop?.();
        scene?.dispose();
        root.replaceChildren();
      },
    };
  }
  return { activities, mount };
})();
