Junior.activities.compression = {
  question: '押すと、どう変わる？',
  run: '押して、手を放す',
  guesses: [
    ['体積は？', '小さくなる', 'ほぼ同じ', '大きくなる'],
    ['強く押すほど、手ごたえは？', '強まる', '変わらない', '弱まる'],
    ['手を放すと？', '広がってもどる', 'ほぼ動かない'],
  ],
  rules: ['空気も水も同じように縮む', '空気は縮み、水はほとんど縮まない'],
  correct: 1,
  tools:
    '<button id="jr-hold">押したままにする</button><button id="jr-release">手を放す</button><div class="jr-meter">手ごたえ <i><b></b></i></div>',
  note: '模式図です。点は空気の様子を表しています。押す強さは実物の器具の耐圧を示しません。',
  create({ $, c, stage, render, reflect, clearReflection, locked, ready, sealed, run, store }) {
    let level = 0,
      timer,
      drag;
    const grip = document.createElement('button');
    grip.id = 'jr-grip';
    grip.textContent = '↓ 押す';
    stage.append(grip);
    const hold = $('#jr-hold'),
      release = $('#jr-release');
    function draw(n, finished = false) {
      level = n;
      const v = Grade4.press(c, n),
        y = 218 - v.volume * 8;
      const air = c.medium === 'air';
      const dots = Array.from({ length: 24 }, (_, i) => [
        123 + (i % 4) * 24 + (i % 3) * 3,
        y + ((218 - y) * (Math.floor(i / 4) + 0.5)) / 6,
      ]);
      const ticks = Array.from(
        { length: 21 },
        (_, i) =>
          `<path d="M218 ${218 - i * 8}h${i % 5 ? 7 : 15}" stroke="#274861"/>${i % 5 ? '' : `<text x="240" y="${223 - i * 8}">${i}</text>`}`,
      ).join('');
      render(
        { ...v, air, y, dots },
        `<g class="jr-flat"><rect x="104" y="43" width="112" height="178" rx="7" fill="#fff" stroke="#5f8a9c" stroke-width="3"/>
 <rect x="107" y="${y}" width="106" height="${218 - y}" fill="${air ? '#dcf4ff' : '#41add9'}"/>
 ${air ? dots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="#26749b"/>`).join('') : ''}
 <path d="M160 ${y - 8}v-32" stroke="#7593a6" stroke-width="19"/>
 <rect x="106" y="${y - 10}" width="108" height="10" rx="4" fill="#194457"/>
 <rect x="146" y="220" width="28" height="23" rx="5" fill="#cb6f37"/></g>
 ${ticks}<text x="238" y="34">mL</text><text x="22" y="161">${air ? '空気' : '水'}</text><path d="M219 ${y}h13" stroke="#cc4c12" stroke-width="4"/>`,
      );
      grip.style.top = (y - 36) / 2.6 + '%';
      grip.disabled = hold.disabled = !ready();
      release.disabled = !n;
      $('.jr-meter b').style.width = (finished ? Grade4.press(c) : v).resistance * 100 + '%';
      $('.jr-meter').hidden = !n && !finished;
      $('#jr-reading').textContent = finished
        ? `押したとき ${Grade4.press(c).volume} mL → 放した後 20 mL`
        : n
          ? `押したとき ${v.volume} mL`
          : ready()
            ? '下に引くか、ボタンで押そう。'
            : 'はじめは 20 mL。予想を選ぼう。';
    }
    function stop() {
      clearTimeout(timer);
      drag = null;
    }
    function start(n) {
      stop();
      reflect(false);
      draw(n);
    }
    function finish() {
      if (level) {
        stop();
        draw(0, true);
        reflect(true);
        history();
      }
    }
    hold.onclick = () => {
      if (sealed()) return run();
      start(c.force);
    };
    release.onclick = finish;
    grip.onpointerdown = (e) => {
      if (!ready() || !e.isPrimary) return;
      e.preventDefault();
      stop();
      reflect(false);
      grip.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, y: e.clientY };
    };
    grip.onpointermove = (e) => {
      if (drag?.id !== e.pointerId) return;
      const distance = ((e.clientY - drag.y) * 260) / stage.clientHeight;
      if (distance < 4) return;
      if (!locked('force')) {
        const next = distance < 38 ? 1 : distance < 66 ? 2 : 3;
        if (next !== c.force) {
          c.force = next;
          clearReflection();
        }
      }
      if (!sealed()) draw(c.force);
    };
    grip.onpointerup = (e) => {
      if (drag?.id !== e.pointerId) return;
      drag = null;
      if (sealed() || !level) return run();
      finish();
    };
    grip.onpointercancel = () => {
      stop();
      draw(0);
    };
    grip.onclick = (e) => {
      if (e.detail === 0) run();
    };
    grip.onkeydown = (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        hold.click();
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        release.click();
      }
    };
    function history() {
      const other = store?.state.records.find(
        (r) => r.conditions.force === c.force && r.conditions.medium !== c.medium,
      );
      $('#jr-extra').textContent = other
        ? '同じ強さの記録　' +
          (other.conditions.medium === 'air' ? '空気' : '水') +
          ' ' +
          Grade4.press(other.conditions).volume +
          ' mL'
        : '';
    }
    return {
      reset() {
        stop();
        draw(0);
        $('#jr-extra').textContent = '';
      },
      run() {
        start(c.force);
        timer = setTimeout(finish, 1350);
      },
      stop,
      afterSave: history,
      snapshot: () => Grade4.press(c),
    };
  },
};
