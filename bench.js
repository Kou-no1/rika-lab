const LabBench = {
  mount(root, core, reduced, playTone, stopTone, record, classroom) {
    const get = (id) => root.querySelector('#bx-' + id);
    let model,
      id,
      c,
      lab,
      result,
      shown = false,
      frame,
      progress = 0,
      items,
      labels,
      drag;
    const logs = {};
    let chosen = false,
      colorGuess = '';

    let active;
    const { fmt, clip } = BenchLabs;
    const labs = BenchLabs.mount({
      core,
      classroom: !!classroom,
      locked: (key) => classroom?.lock.includes(key),
      get,
      reset,
      draw,
      stopTone,
      get c() {
        return c;
      },
      get result() {
        return result;
      },
      get shown() {
        return shown;
      },
      get progress() {
        return progress;
      },
      get chosen() {
        return chosen;
      },
      get pin() {
        return pin;
      },
      get drag() {
        return drag;
      },
      get lab() {
        return lab;
      },
      get items() {
        return items;
      },
      get labels() {
        return labels;
      },
      get experiment() {
        return core.experiments[id];
      },
    });
    root.innerHTML = `<div class="bx-tabs">${Object.entries(labs)
      .map(([id, l]) => `<button data-lab3="${id}">${l.meta.tab}</button>`)
      .join('')}</div>
  <section>
    <div class="lv-scene">
      <div class="sw-caption"><b id="bx-name"></b><span id="bx-kind">3D</span></div>
      <div id="bx-stage"><canvas id="bx-canvas"></canvas><canvas id="bx-plan" hidden></canvas><div id="bx-labels"></div></div>
      <div id="bx-tip" class="lv-tip"></div>
    </div>
    <div class="sw-controls">
      <h1 id="bx-title"></h1><div id="bx-fields"></div>
      <button hidden id="bx-hear">音を聞く</button>
      <label hidden id="bx-distance">温度計の位置<input type="range" id="bx-probe" min="0" max="100"></label>
      <label for="bx-pin" id="bx-guess"></label>
      <input type="range" id="bx-pin" min="0">
      <div id="bx-colors" class="bx-choices" hidden></div>
      <button id="bx-run">確かめる</button>
      <p id="bx-result" role="status"></p>
      <details hidden id="bx-record"><summary>くらべた記録</summary><div id="bx-log"></div></details>
    </div>
  </section>
  <details><summary>おとなの方へ</summary><p id="bx-note"></p></details>`;
    const stage = get('stage'),
      canvas = get('canvas'),
      pin = get('pin');
    const handles = document.createElement('div');
    stage.append(handles);
    // 小さい画面では結果がボタンより上の装置に出るので、見える位置へもどす。
    function showStage() {
      if (!matchMedia('(max-width: 720px)').matches) return;
      const box = stage.getBoundingClientRect();
      if (Math.min(box.bottom, innerHeight) - Math.max(box.top, 0) < box.height * 0.6) {
        stage.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
      }
    }
    const lesson = classroom && ClassMode.controls(root, classroom, () => select(classroom.id), showStage);
    function syncHandles() {
      if (drag) return;
      const targets = active.grips();
      const unit = stage.clientWidth / 36;
      targets.forEach(([x, y, w = 0, h = 0], i) => {
        const el = handles.children[i] || handles.appendChild(document.createElement('span'));
        el.className = 'bx-grip';
        const width = Math.max(48, w * unit),
          height = Math.max(48, h * unit);
        el.style.cssText =
          'left:' +
          ((x + 18) * unit - width / 2) +
          'px;top:' +
          ((15 - y) * unit - height / 2) +
          'px;width:' +
          width +
          'px;height:' +
          height +
          'px;border-radius:' +
          (width === 48 && height === 48 ? '50%' : '8px');
      });
      while (handles.children.length > targets.length) handles.lastChild.remove();
    }
    let inFrame = true;
    function draw() {
      if (!stage.clientWidth) return;
      items = [];
      labels = [];
      active.draw();
      get('labels').innerHTML = labels.join('');
      syncHandles();
      if (model) model.draw(items);
      else BenchLabs.drawPlan(get('plan'), items);
    }
    function reset(selected = false) {
      lesson?.reset();
      chosen = selected === true;
      if (!chosen) colorGuess = '';
      get('colors')
        .querySelectorAll('button')
        .forEach((b) => b.setAttribute('aria-pressed', String(colorGuess === b.textContent)));
      cancelAnimationFrame(frame);
      shown = false;
      progress = 0;
      active.beforeReset?.();
      result = core.calculate(id, c);
      get('run').disabled = !chosen;
      get('result').textContent = '';
      const guess = !!active.colorChoices
        ? colorGuess
        : (lab.predictions?.[Number(pin.value)] ?? pin.value + ' ' + lab.unit);
      pin.setAttribute('aria-valuetext', chosen ? guess : '未選択');
      get('guess').textContent = chosen
        ? lab.metric + 'の予想　' + guess
        : !!active.colorChoices
          ? '色を予想しよう'
          : '予想を動かそう（' + lab.metric + '）';
      root
        .querySelectorAll('[data-bx]')
        .forEach((el) =>
          el.setAttribute('aria-pressed', String(String(c[el.dataset.bx]) === el.dataset.val)),
        );
      draw();
    }
    let junior;
    const detail = root.querySelector('section');
    const adultPanel = get('note').parentElement;
    const modes = document.createElement('div');
    modes.className='jr-modes';
    const elementary = document.createElement('div');
    detail.before(modes, elementary);
    function select(key, detailed = false) {
      if (!junior) stop();

      junior?.dispose();
      junior = null;
      id = key;
      modes.replaceChildren();
      const available = !classroom && Object.hasOwn(Junior.activities, key);
      modes.hidden = !available;
      if (available) {
        for (const [value, label] of [[false,'小4'],[true,'くわしく']]) {
          const button = document.createElement('input');
          button.type = 'button';
          button.value = label;
          button.dataset.mode = value ? 'detail' : 'grade4';
          button.setAttribute('aria-pressed', String(value === detailed));
          button.onclick = () => select(key, value);
          modes.append(button);
        }
      }
      detail.hidden = adultPanel.hidden = available && !detailed;
      if (detail.hidden) {
        root.querySelectorAll('[data-lab3]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lab3===key)));
        junior = Junior.mount(elementary,key,null,Junior.stores?.[key]);
        return;
      }
      active = labs[id];
      lab = active.meta;
      c = core.defaults(id);
      drag = null;
      get('probe').value = 50;
      get('hear').hidden = !active.audio;
      get('distance').hidden = !active.moveProbe;
      const ex = core.experiments[id];
      pin.hidden = !!active.colorChoices;
      get('colors').hidden = !active.colorChoices;
      get('colors').replaceChildren();
      if (!!active.colorChoices)
        for (const color of core.LIGHT_COLORS) {
          const b = document.createElement('button');
          b.textContent = color;
          b.onclick = () => {
            colorGuess = color;
            reset(true);
          };
          get('colors').append(b);
        }
      get('fields').classList.toggle('bx-rgb', !!active.colorChoices);
      get('name').textContent = lab.tab;
      get('title').textContent = lab.title;
      get('tip').textContent = lab.tip + (classroom && active.safety ? '　' + active.safety : '');

      get('run').textContent = active.runText || '確かめる';
      get('note').textContent = ex.advanced + ' ' + ex.assumption + (active.note || '');
      get('fields').innerHTML = ex.variables
        .map(
          (v) =>
            `<b>${v.name}</b><div class="bx-choices">${v.values.map((x, n) => `<button data-bx="${v.id}" data-val="${x}">${!!active.colorChoices ? (x ? '中央に重ねる' : '外に戻す') : v.labels?.[n] || x + v.unit}</button>`).join('')}</div>`,
        )
        .join('');
      root.querySelectorAll('[data-bx]').forEach(
        (b) =>
          (b.onclick = () => {
            c[b.dataset.bx] = ex.variables
              .find((v) => b.dataset.bx === v.id)
              .values.find((x) => String(x) === b.dataset.val);
            active.change?.(b.dataset.bx);
            reset();
          }),
      );
      root
        .querySelectorAll('[data-lab3]')
        .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lab3 === id)));

      pin.max = lab.pinMax;
      pin.min = 0;
      pin.step = lab.unit === '°' ? 1 : 0.1;
      pin.value = lab.unit === '°' ? 30 : 1;
      if (lab.pinStep) {
        pin.step = lab.pinStep;
        pin.min = 0;
        pin.value = lab.predictions ? 0 : lab.pinMax / 2;
      }
      active.select?.();
      if (classroom) {
        Object.assign(c, classroom.conditions);
        for (const key of Object.keys(c)) active.change?.(key);
        for (const key of classroom.lock) {
          // Drag handlers and controls share the same condition object.
          Object.defineProperty(c, key, { get: () => classroom.conditions[key], set() {} });
          for (const button of root.querySelectorAll('[data-bx="' + key + '"]'))
            button.disabled = true;
        }
      } else if (typeof ClassMode !== 'undefined') {
        root.querySelector('.class-maker')?.remove();
        const adult = get('note').parentElement;
        adult.ontoggle = () => {
          if (adult.open && !root.querySelector('.class-maker'))
            ClassMode.teacher(adult, core, id, () => c);
        };
        adult.ontoggle();
      }
      logs[id] ??= [];
      history();
      reset();
    }
    function history() {
      get('record').hidden = !logs[id].length;
      get('log').innerHTML = logs[id].join('<br>');
    }
    get('run').onclick = () => {
      if (!chosen || shown) return;
      shown = true;
      lesson?.done();
      get('run').disabled = true;

      const answer = active.answer?.() ?? fmt(result.value) + ' ' + lab.unit;
      const extra = active.detail?.() || '';
      get('result').textContent = (active.prefix || '') + lab.metric + ' ' + answer + extra;
      const row =
        active.row?.() ??
        core.experiments[id].variables
          .map((v) => v.labels?.[v.values.indexOf(c[v.id])] || c[v.id] + v.unit)
          .join('・');
      const prediction = pin.getAttribute('aria-valuetext');
      const delta = Math.abs(parseFloat(answer) - Number(pin.value));
      get('result').textContent +=
        '　' +
        (!!active.colorChoices || lab.predictions
          ? prediction === answer
            ? '予想どおり'
            : '予想とちがった'
          : '予想との差 ' + fmt(delta) + ' ' + lab.unit);

      record(id, active.conditions?.() ?? c, prediction, get('result').textContent);
      logs[id].unshift(
        row +
          '（予想 ' +
          prediction +
          '）' +
          (active.position?.() || '') +
          ' → ' +
          answer +
          (isMore(id) ? extra : ''),
      );
      logs[id].length = Math.min(6, logs[id].length);
      history();
      const start = performance.now();
      function animate(now) {
        progress =
          !inFrame || reduced || !active.animationMs
            ? 1
            : clip((now - start) / active.animationMs, 0, 1);
        draw();
        if (progress < 1) frame = requestAnimationFrame(animate);
      }
      animate(start);
      // 結果をかくす授業では「結果を見る」を押すまで動かさない。
      if (!root.classList.contains('conceal')) showStage();
    };
    function point(e) {
      const r = stage.getBoundingClientRect();
      return [
        ((e.clientX - r.left) / r.width) * 36 - 18,
        15 - ((e.clientY - r.top) / r.height) * 30,
      ];
    }
    stage.onpointerdown = (e) => {
      if (drag || e.button !== 0) return;
      const [x, y] = point(e);
      if (!e.target.classList.contains('bx-grip')) return;
      drag = { id: e.pointerId, y, x0: x, ...c };
      stage.setPointerCapture(e.pointerId);

      active.dragStart?.(x, y, Array.from(handles.children).indexOf(e.target));
    };
    stage.onpointermove = (e) => {
      if (e.pointerId !== drag?.id) return;
      const [x, y] = point(e);
      active.drag(x, y);
    };
    stage.onpointerup = (e) => {
      if (drag?.id !== e.pointerId) return;
      active.release?.();
    };
    stage.onlostpointercapture = () => {
      if (drag) active.cancel?.();
      drag = null;
      draw();
    };
    get('probe').oninput = () => active.moveProbe?.();
    get('hear').onclick = () => playTone({ ...c });
    function stop() {
      junior?.stop();
      cancelAnimationFrame(frame);
      stopTone();
      drag = null;
      if (shown) progress = 1;
    }
    // prettier-ignore
    const groups={
    labs:['pulley','buoyancy','reflection','refraction','lens','rgb'],
    morelab:['dissolution','sound','conduction'],
    matter:['filtration','recrystal','density'],
    forces:['friction','echo','compression','gasexpand'],
    weather:['condensation','cloud','convection'],
    thermal:['heatmix','melting','reactionheat'],
    chemistry:['circuit','chemicalcell','ph','masschange']
  };
    const isMore = (k) => !groups.labs.includes(k);
    function group(tab) {
      const keys = groups[tab];
      root.querySelector('.bx-tabs').classList.toggle('four', keys.length === 4);
      root.querySelector('.bx-tabs').classList.toggle('more', keys.length === 3);
      root
        .querySelectorAll('[data-lab3]')
        .forEach((b) => (b.hidden = !keys.includes(b.dataset.lab3)));
      if (!keys.includes(id)) select(keys[0]);
    }
    function fallback() {
      canvas.hidden = true;
      get('plan').hidden = false;
      get('kind').textContent = '2D';
      model?.dispose();
      model = null;
      if (id) draw();
    }
    try {
      model = window.createBench?.(canvas, fallback);
    } catch {}
    if (!model) fallback();
    pin.oninput = pin.onpointerup = () => reset(true);
    pin.onkeydown = (e) => {
      if (['Enter', ' '].includes(e.key)) {
        e.preventDefault();
        reset(true);
      }
    };
    root.querySelectorAll('[data-lab3]').forEach((b) => (b.onclick = () => select(b.dataset.lab3)));
    if (classroom) select(classroom.id);
    else group('labs');
    const watch = new IntersectionObserver((entries) => {
      inFrame = entries.at(-1).isIntersecting;
      if (!inFrame) {
        cancelAnimationFrame(frame);
        if (shown) progress = 1;
      } else draw();
    });
    watch.observe(stage);
    const observer = new ResizeObserver(draw);
    observer.observe(stage);
    return {
      group,
      stop,
      redraw: draw,
      dispose() {
        junior?.dispose();
        watch.disconnect();
        stop();
        observer.disconnect();
        cancelAnimationFrame(frame);
        model?.dispose();
      },
    };
  },
};
