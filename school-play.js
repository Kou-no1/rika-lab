const SchoolPlay = (() => {
  const m = SchoolModel,
    activities = {};
  function mount(root, id, lesson, store) {
    const spec = m.specs[id],
      act = activities[id],
      c = { ...(lesson?.conditions || m.defaults(id)) };
    const $ = (s) => root.querySelector(s);
    const choices = (key, title, list) =>
      `<fieldset><legend>${title}</legend>${list.map((x, i) => `<button data-choice="${key}" data-index="${i}" aria-pressed="false">${x}</button>`).join(' ')}</fieldset>`;
    root.innerHTML = `<section class="jr school"><div class="jr-scene"><div class="jr-title"><strong>${spec.name}</strong><span id="jr-kind">2D</span></div>
<div class="jr-stage"><canvas hidden id="jr-canvas"></canvas><svg viewBox="0 0 360 260" aria-hidden="true"></svg><button class="handle" disabled></button></div>
<div id="jr-tools"><button id="pause" hidden>とめる</button></div><div role="status" id="jr-reading"></div>
<small>数はれい（例）です。${act.note || ''}</small><div id="jr-extra"></div></div>
<div class="sw-controls"><h1>${act.question}</h1>${spec.grade === 3 ? '<button id="read">よみあげる</button>' : ''}
<div class="fields"></div><div class="predict"></div><button id="jr-run" disabled></button>
<div id="jr-reflect" hidden><h2>見つけたきまり</h2><div class="rules"></div>
<label>自分のことばで書こう<textarea maxlength="300" rows="3"></textarea></label>
<button id="jr-save" disabled>けんきゅうノートにきろく</button><p id="jr-saved" role="status"></p></div>
${lesson ? '' : '<button id="again">もう一度</button>'}</div></section>
${lesson ? '' : '<details class="jr-missions"><summary>ミッション</summary><ol></ol></details><details class="jr-adult"><summary>おとなの方へ</summary></details>'}`;
    const stage = $('.jr-stage'),
      grip = $('.handle'),
      run = $('#jr-run'),
      pause = $('#pause'),
      reading = $('#jr-reading'),
      reflect = $('#jr-reflect'),
      words = $('textarea'),
      save = $('#jr-save'),
      saved = new Set();
    let p,
      guess,
      rule,
      t = 0,
      step = 0,
      raf = 0,
      drag,
      controls,
      three,
      waiting = false,
      done = false,
      motion,
      spoken;
    function fallback() {
      three?.dispose();
      three = null;
      stage.classList.remove('has-3d');
      $('#jr-kind').textContent = '2D';
    }
    try {
      three = window.createSchool?.($('#jr-canvas'), fallback);
    } catch {
      fallback();
    }
    if (three) {
      $('canvas').hidden = false;
      stage.classList.add('has-3d');
      $('#jr-kind').textContent = '3D';
    }
    function draw() {
      const shapes = [],
        texts = [];
      const box = (x, y, w, h, color, r = 3, alpha = 1) => shapes.push({ x, y, w, h, color, r, alpha });
      const ball = (x, y, w, h, color) => shapes.push({ x, y, w, h, color, round: true, alpha: 1 });
      const label = (x, y, str) =>
        texts.push(`<text x="${x}" y="${y}" text-anchor="middle">${str}</text>`);
      const hidden = lesson?.hide && !done;
      motion = act.draw({ box, ball, label }, c, p, hidden ? 0 : t, hidden ? 0 : step);
      $('svg').innerHTML =
        '<g class="jr-flat">' +
        shapes
          .map(({ x, y, w, h, color, r, round, alpha }) =>
            round
              ? `<ellipse cx="${x}" cy="${y}" rx="${w / 2}" ry="${h / 2}" fill="${color}"/>`
              : `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" fill="${color}" rx="${r}" opacity="${alpha}"/>`,
          )
          .join('') +
        '</g>' +
        texts.join('');
      three?.draw(shapes);
      grip.style.left = motion[0] / 3.6 + '%';
      grip.style.top = motion[1] / 2.6 + '%';
      grip.hidden = done || waiting || !!raf;
    }
    function entry() {
      return { conditions: { ...c }, prediction: [guess], rule, words: words.value.trim() };
    }
    function sync() {
      for (const b of root.querySelectorAll('[data-choice]')) {
        const k = b.dataset.choice;
        b.disabled = !!lesson?.lock.includes(k);
        b.setAttribute(
          'aria-pressed',
          String((k === 'guess' ? guess : k === 'rule' ? rule : c[k]) === +b.dataset.index),
        );
      }
      run.textContent = step ? p.next : p.action;
      run.disabled = guess == null || waiting || !!raf;
      grip.disabled = run.disabled;
      grip.setAttribute('aria-label', run.textContent);
      save.disabled = rule == null || !words.value.trim() || saved.has(JSON.stringify(entry()));
      pause.hidden = !raf && !(t > 0 && t < 1 && !drag);
      pause.textContent = raf ? 'とめる' : 'つづける';
    }
    function missions() {
      if (lesson) return;
      $('.jr-missions ol').innerHTML = spec.missions
        .map(
          (x, i) =>
            '<li>' + (store.state.completed.includes(id + '-school-' + i) ? '✓ ' : '') + x + '</li>',
        )
        .join('');
    }
    function stop() {
      cancelAnimationFrame(raf);
      raf = 0;
      drag = null;
      if (spoken) window.speechSynthesis?.cancel();
      if (p) sync();
    }
    function reset(clear = true) {
      stop();
      controls?.reset();
      if (clear) guess = null;
      rule = null;
      step = t = 0;
      waiting = done = false;
      reflect.hidden = true;
      words.value = '';
      $('#jr-saved').textContent = '';
      $('#jr-extra').textContent = '';
      p = m.result(id, c);
      $('.fields').innerHTML = m
        .fields(id, c)
        .map((x) => choices(x.id, x.name, x.labels))
        .join('');
      $('.predict').innerHTML = choices(
        'guess',
        id === 'weight' && c.scene ? 'よそう ・ かるいじゅんは？' : 'よそう ・ どうなるかな？',
        p.options,
      );
      $('.rules').innerHTML = '';
      reading.textContent =
        guess == null
          ? 'よそうをえらぼう。'
          : 'てんせんのところを動かそう。「' + p.action + '」ボタンでもできるよ。';
      draw();
      sync();
    }
    function reveal() {
      waiting = false;
      done = true;
      t = 1;
      step = +!!p.next;
      reading.textContent = p.text + (guess === p.answer ? ' よそうどおり！' : ' よそうとくらべよう。');
      const previous = store.state.records.filter(
        (r) =>
          r.conditions.scene === c.scene &&
          m.fields(id, c).filter((f) => r.conditions[f.id] !== c[f.id]).length === 1,
      );
      $('#jr-extra').replaceChildren();
      for (const r of previous.slice(0, 3)) {
        const line = document.createElement('p');
        line.textContent =
          '前のきろく ｜ ' + m.describe(id, r.conditions) + ' → ' + m.result(id, r.conditions).text;
        $('#jr-extra').append(line);
      }
      if (!$('.rules').children.length) $('.rules').innerHTML = choices('rule', 'どちらかな？', p.rules);
      reflect.hidden = false;
      draw();
      sync();
    }
    function finish() {
      raf = 0;
      if (p.next && !step) {
        step = 1;
        t = 0;
        reading.textContent = lesson?.hide ? '次のそうさへ' : act.middle;
        draw();
        sync();
        return;
      }
      waiting = !!lesson?.hide;
      if (waiting) {
        reading.textContent = 'みんなでたしかめよう。';
        draw();
        sync();
      } else reveal();
      controls?.done();
    }
    function start() {
      if (guess == null || waiting || raf) return;
      if (done) {
        step = t = 0;
        done = false;
        controls?.reset();
        reflect.hidden = true;
        $('#jr-extra').textContent = '';
        $('#jr-saved').textContent = '';
      }
      if (spoken) window.speechSynthesis?.cancel();
      reading.textContent = 'かんさつしよう。';
      draw();
      const from = t,
        origin = performance.now();
      function frame(now) {
        t = Math.min(1, from + Math.max(0, now - origin) / 1600);
        draw();
        if (t >= 1) finish();
        else raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame);
      sync();
      if (innerWidth <= 760 || innerHeight <= 800)
        stage.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
    grip.onpointerdown = (e) => {
      if (grip.disabled || drag || e.button !== 0) return;
      grip.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: motion[2], dy: motion[3] };
    };
    grip.onpointermove = (e) => {
      if (drag?.id !== e.pointerId) return;
      const { x, y, dx, dy } = drag;
      const fraction =
        (((e.clientX - x) * dx + (e.clientY - y) * dy) * 360) / stage.clientWidth / (dx * dx + dy * dy);
      t = Math.max(0, Math.min(id === 'windrubber' && c.scene ? 0.32 : 0.94, fraction));
      draw();
    };
    grip.onpointercancel = () => {
      drag = null;
      t = 0;
      draw();
      sync();
    };
    grip.onpointerup = (e) => {
      if (e.pointerId === drag?.id) {
        drag = null;
        start();
      }
    };
    grip.onclick = (e) => {
      if (!e.detail) start();
    };
    pause.onclick = () => (raf ? stop() : start());
    run.onclick = start;
    $('.sw-controls').onclick = (e) => {
      const b = e.target.closest('[data-choice]');
      if (!b || b.disabled || b.getAttribute('aria-pressed') === 'true') return;
      const k = b.dataset.choice,
        i = +b.dataset.index;
      if (k === 'rule') {
        rule = i;
        $('#jr-saved').textContent = '';
        sync();
        return;
      }
      if (k === 'guess') {
        guess = i;
        reset(false);
      } else {
        c[k] = i;
        reset();
      }
    };
    words.oninput = () => {
      $('#jr-saved').textContent = '';
      sync();
    };
    save.onclick = () => {
      try {
        store.add(entry());
        saved.add(JSON.stringify(entry()));
        missions();
        sync();
        $('#jr-saved').textContent =
          'きろくしたよ。' + (rule === p.correct ? 'きまりを見つけたね！' : 'もう一度くらべよう。');
      } catch (e) {
        $('#jr-saved').textContent = e.message;
      }
    };
    if ($('#read'))
      $('#read').onclick = () => {
        if (!window.speechSynthesis) {
          $('#read').textContent = 'よみあげはつかえません';
          return;
        }
        speechSynthesis.cancel();
        spoken = new SpeechSynthesisUtterance(
          [
            spec.name,
            act.question,
            m.describe(id, c),
            $('.predict').innerText,
            run.textContent,
            reading.textContent,
            done ? $('.rules').innerText : '',
          ].join('。'),
        );
        spoken.lang = 'ja-JP';
        speechSynthesis.speak(spoken);
      };
    if (lesson) controls = ClassMode.controls(root, lesson, () => reset(), reveal);
    else {
      $('#again').onclick = () => reset();
      const adult = $('.jr-adult');
      adult.ontoggle = () => {
        if (adult.open && !adult.querySelector('.class-maker'))
          ClassMode.teacher(adult, LabCore, id, () => c);
      };
    }
    reset();
    missions();
    const observer = new ResizeObserver(() => three?.resize());
    observer.observe(stage);
    return {
      stop,
      dispose() {
        stop();
        observer.disconnect();
        three?.dispose();
        root.replaceChildren();
      },
    };
  }
  return { mount, activities };
})();
