const ClassMode = (() => {
  function parse(core, hash) {
    if (!hash.startsWith('#class=') || hash.includes('&&') || hash.endsWith('&')) return null;
    const params = new URLSearchParams(hash.slice(1)),
      id = params.get('class');
    if (!core.ids.includes(id) || new Set(params.keys()).size !== params.size) return null;
    const conditions = core.defaults(id);
    for (const [k, value] of params) {
      if (['class', 'lock', 'hide'].includes(k)) continue;
      const field = core.experiments[id].variables.find((v) => v.id === k);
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
        conditions: core.validateConditions(id, conditions),
        lock,
        hide: params.has('hide'),
      };
    } catch {
      return null;
    }
  }
  function build(core, { id, conditions, lock = [], hide = false }) {
    const fields = core.validateConditions(id, conditions);
    const params = new URLSearchParams({ class: id, ...fields });
    if (lock.length) params.set('lock', lock.join(','));
    if (hide) params.set('hide', '1');
    const hash = '#' + params.toString().replaceAll('%2C', ',');
    if (!parse(core, hash)) throw Error('授業の条件を確認してください');
    return hash;
  }
  function teacher(container, core, id, values) {
    const panel = document.createElement('details');
    panel.className = 'class-maker';
    panel.innerHTML = '<summary>授業用URLをつくる</summary>';
    container.append(panel);
    panel.ontoggle = () => {
      if (!panel.open) return;
      const c = { ...values() };
      const fields = core.experiments[id].variables;
      panel.innerHTML =
        '<summary>授業用URLをつくる</summary><p>最初の条件を選び、全員でそろえる項目にチェックを入れます。</p>' +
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
          fields.map((v) => [v.id, v.values.includes(c[v.id]) ? c[v.id] : v.initial]),
        );
        for (const b of panel.querySelectorAll('[data-field]')) {
          const f = fields.find((v) => v.id === b.dataset.field);
          b.setAttribute('aria-pressed', String(valid[f.id] === f.values[b.dataset.index]));
          b.onclick = () => {
            c[f.id] = f.values[b.dataset.index];
            refresh();
          };
        }
        url.value =
          location.origin +
          location.pathname +
          build(core, {
            id,
            conditions: valid,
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
    main.querySelector('strong').textContent = core.experiments[config.id].name;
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
  function controls(root, config, again) {
    const bar = document.createElement('div');
    bar.className = 'class-actions';
    bar.innerHTML =
      '<button id="class-show" hidden>結果を見る</button><button id="class-retry">もう一度</button>';
    root.querySelector('.sw-controls').append(bar);
    const show = bar.firstElementChild;
    function mask(hidden) {
      root.classList.toggle('conceal', hidden);
      show.hidden = true;
    }
    show.onclick = () => mask(false);
    bar.lastElementChild.onclick = again;
    mask(true);
    return {
      reset: () => mask(true),
      done() {
        mask(config.hide);
        show.hidden = !config.hide;
      },
    };
  }
  return { parse, build, teacher, screen, controls };
})();
if (typeof module !== 'undefined') module.exports = ClassMode;
