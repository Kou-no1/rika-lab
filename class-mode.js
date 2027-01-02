const ClassMode = (() => {
  const school = typeof module === 'undefined' ? SchoolModel : require('./school-model');
  const added = id => school.ids.includes(id);
  const grade = typeof module === 'undefined' ? Grade4 : require('./grade4-model');
  const dual = id => Object.hasOwn(grade.specs,id);
  const infer = keys => ['volume','mass','energy'].some(k=>keys.includes(k)) ? 'detail' : 'grade4';
  const pendulumBase = { length: 40, mass: 100, angle: 10 };
  function defaults(core, id) {
    if(added(id)) return school.defaults(id);
    return id === 'pendulum' ? { ...pendulumBase } : core.defaults(id);
  }
  function fieldsFor(core, id) {
    if(added(id)) return school.specs[id].fields;
    return core.experiments[id].variables.map(v => id === 'pendulum' && v.id === 'angle'
      ? {...v, initial: 10, values: [10, 20, 30, 40, 50, 60]} : v);
  }
  function validate(core, id, conditions) {
    if(added(id)) return school.validate(id,conditions);
    if (id !== 'pendulum') return core.validateConditions(id, conditions);
    if (!fieldsFor(core,id)[2].values.includes(conditions.angle) ||
        Object.keys(pendulumBase).filter(k => conditions[k] !== pendulumBase[k]).length > 1)
      throw Error('ふりこは1つの条件だけ変えます');
    return {...core.validateConditions(id, {...conditions, angle:10}), angle:conditions.angle};
  }
  function parse(core, hash) {
    if (!hash.startsWith('#class=') || hash.includes('&&') || hash.endsWith('&')) return null;
    const params = new URLSearchParams(hash.slice(1)),
      id = params.get('class');
    if ((!core.ids.includes(id) && !added(id)) || new Set(params.keys()).size !== params.size) return null;
    if (params.has('mode') && (!dual(id) || !['grade4','detail'].includes(params.get('mode')))) return null;
    const mode = dual(id) ? params.get('mode') || infer([...params.keys()]) : null;
    const small = mode==='grade4';
    const conditions = small ? grade.defaults(id) : defaults(core, id);
    for (const [k, value] of params) {
      if (['class', 'lock', 'hide', 'mode'].includes(k)) continue;
      const field = (small ? grade.fields(id) : fieldsFor(core,id)).find((v) => v.id === k);
      if (!field) return null;
      conditions[k] = field.values.find((x) => String(x) === value);
    }
    const lock = params.has('lock') ? params.get('lock').split(',') : [];
    if (lock.some((k) => !Object.hasOwn(conditions, k)) || new Set(lock).size !== lock.length)
      return null;
    if (params.has('hide') && params.get('hide') !== '1') return null;
    try {
      return {
        id,
        ...(mode?{mode}:{}),
        conditions: small ? grade.validate(id,conditions) : validate(core, id, conditions),
        lock,
        hide: params.has('hide'),
      };
    } catch {
      return null;
    }
  }
  function build(core, { id, conditions, mode, lock = [], hide = false }) {
    if (dual(id) && mode === undefined) mode=infer(Object.keys(conditions));
    const fields = mode==='grade4'?grade.validate(id,conditions):validate(core, id, conditions);
    const params = new URLSearchParams({ class: id, ...(mode!==undefined?{mode}:{}), ...fields });
    if (lock.length) params.set('lock', lock.join(','));
    if (hide) params.set('hide', '1');
    const hash = '#' + params.toString().replaceAll('%2C', ',');
    if (!parse(core, hash)) throw Error('授業の条件を確認してください');
    return hash;
  }
  function teacher(container, core, id, values, mode) {
    const panel = document.createElement('details');
    panel.className = 'class-maker';
    panel.innerHTML = '<summary>授業用URLをつくる</summary>';
    container.append(panel);
    panel.ontoggle = () => {
      if (!panel.open) return;
      const c = { ...values() };
      const fields = mode==='grade4'?grade.fields(id):fieldsFor(core, id);
      const incomplete = fields.some(v => !v.values.includes(c[v.id]));
      panel.innerHTML =
        '<summary>授業用URLをつくる</summary><p>最初の条件を選び、全員でそろえる項目にチェックを入れます。</p>' +
        (id === 'pendulum' ? '<p>もとは40cm・100g・10°。変える条件は1つだけです。</p>' :
          incomplete && id === 'lever' ? '<p>授業用は左右1か所ずつです。今の配置から設定できない側は、条件を選び直してください。</p>' : '') +
        fields
          .map(
            (v) =>
              `<fieldset><legend>${v.name}</legend><label><input type="checkbox" value="${v.id}"> 固定する</label><div>${v.values.map((x, i) => `<button type="button" data-field="${v.id}" data-index="${i}">${v.labels?.[i] || x + v.unit}</button>`).join('')}</div></fieldset>`,
          )
          .join('') +
        '<label><input type="checkbox" value="hide" checked> 結果をかくす</label><textarea readonly aria-label="授業用URL"></textarea><button type="button" class="copy">URLをコピー</button><span role="status"></span>';
      const url = panel.querySelector('textarea'),
        status = panel.querySelector('span');
      function refresh() {
        const checked = [...panel.querySelectorAll('input:checked')].map((el) => el.value);
        const valid = Object.fromEntries(
          fields.map((v) => [v.id, v.values.includes(c[v.id]) ? c[v.id] : id === 'lever' ? undefined : v.initial]),
        );
        for (const b of panel.querySelectorAll('[data-field]')) {
          const f = fields.find((v) => v.id === b.dataset.field);
          b.setAttribute('aria-pressed', String(valid[f.id] === f.values[b.dataset.index]));
          b.onclick = () => {
            if (id === 'pendulum') Object.assign(c, pendulumBase);
            c[f.id] = f.values[b.dataset.index];
            refresh();
          };
        }
        const ready = fields.every(v => valid[v.id] !== undefined);
        panel.querySelector('.copy').disabled = project.disabled = !ready;
        if (!ready) {
          url.value = '';
          status.textContent = '左右の重さと距離を選んでください';
          return;
        }
        url.value =
          location.origin +
          location.pathname +
          build(core, {
            id,
            mode, conditions: valid,
            lock: checked.filter((k) => k !== 'hide'),
            hide: checked.includes('hide'),
          });
        status.textContent = '';
      }
      const project = document.createElement('button');
      project.textContent = 'QRコードを表示';
      project.type = 'button';
      panel.append(project);
      project.onclick = () => {
        const qr = qrcode(0, 'M');
        qr.addData(url.value);
        qr.make();
        const dialog = document.createElement('dialog');
        dialog.className = 'class-qr';
        dialog.setAttribute('aria-label', '授業用QRコード');
        dialog.innerHTML = '<button>閉じる</button>' + qr.createSvgTag(6, 24) + '<p></p>';
        dialog.querySelector('p').textContent = url.value;
        dialog.querySelector('button').onclick = () => dialog.close();
        dialog.onclose = () => dialog.remove();
        document.body.append(dialog);
        dialog.showModal();
      };
      panel.onchange = refresh;
      panel.querySelector('.copy').onclick = async () => {
        try {
          await navigator.clipboard.writeText(url.value);
          status.textContent = 'コピーしました';
        } catch {
          url.select();
          status.textContent = '選択したURLをコピーしてください';
        }
      };
      refresh();
    };
  }
  function screen(main, core, config) {
    document.body.classList.add('class-mode');
    main.innerHTML =
      '<div class="class-top"><strong></strong><button id="class-full" hidden>全画面</button><button id="class-exit">ふつうの画面へ</button></div><div id="swing"></div><p role="alert" id="bench-warning"></p>';
    main.querySelector('strong').textContent = (school.specs[config.id] || core.experiments[config.id]).name;
    const full = document.getElementById('class-full');
    if (document.fullscreenEnabled && document.documentElement.requestFullscreen) {
      full.hidden = false;
      full.onclick = () =>
        (document.fullscreenElement
          ? document.exitFullscreen()
          : document.documentElement.requestFullscreen()
        ).catch(() => {
          full.hidden = true;
        });
      document.onfullscreenchange = () =>
        (full.textContent = document.fullscreenElement ? '全画面をやめる' : '全画面');
    }
    document.getElementById('class-exit').onclick = () => {
      location.hash = '';
    };
  }
  function controls(root, config, again, reveal) {
    const bar = document.createElement('div');
    bar.className = 'class-actions';
    bar.innerHTML =
      '<button id="class-show" hidden>結果を見る</button><button id="class-retry">もう一度</button>';
    root.querySelector('.sw-controls').append(bar);
    const show = bar.firstElementChild;
    function mask(hidden) {
      root.classList.toggle('conceal', hidden);
      show.hidden = true;
      bar.classList.remove('waiting');
    }
    // 小さい画面：装置を、下に固定したボタンより上の見える位置にする。
    function showApparatus() {
      if (!root.querySelector(".jr-stage") && !matchMedia('(max-width: 720px), (max-height: 800px)').matches) return;
      const visible = (selector) => [...root.querySelectorAll(selector)]
        .map((el) => el.getBoundingClientRect()).filter((r) => r.height > 0);
      // 2Dのふりこは場面全体ではなく、AとBの図をまとめた範囲を基準にする。
      const rigs = visible('.sw-rig svg');
      let box = ['.jr-stage','#bx-stage', '.ht-stage', '.lv-scene canvas', '.lv-scene svg', '.sw-scene canvas', '.sw-scene', '.lv-scene']
        .flatMap(visible)[0];
      if (rigs.length) {
        const top = Math.min(...rigs.map((r) => r.top)), end = Math.max(...rigs.map((r) => r.bottom));
        box = { top, bottom: end, height: end - top };
      }
      if (!box) return;
      const bottom = bar.classList.contains('waiting') ? bar.getBoundingClientRect().top : innerHeight;
      if (box.top >= 0 && box.bottom <= bottom) return;
      scrollBy({ top: box.top - Math.max(0, (bottom - box.height) / 2), behavior: 'instant' });
    }
    show.onclick = () => {
      mask(false);
      reveal?.();
      requestAnimationFrame(showApparatus);
    };
    bar.lastElementChild.onclick = again;
    mask(true);
    return {
      reset: () => mask(true),
      done() {
        mask(config.hide);
        show.hidden = !config.hide;
        bar.classList.toggle('waiting', config.hide);
        if (config.hide) requestAnimationFrame(showApparatus);
      },
    };
  }
  return { parse, build, teacher, screen, controls, defaults, fieldsFor };
})();
if (typeof module !== 'undefined') module.exports = ClassMode;
