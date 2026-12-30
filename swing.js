const LabSwing = (() => {
  const goal = 10;
  function mount(root, core, { record, playTone, stopTone, reduced, formal, leverFormal, real, resume, more, readBar, bindReading, classroom, heatRecord, heatCompleted }) {
    const base = { ...core.defaults('pendulum'), length: 40 };
    const [length, mass] = core.experiments.pendulum.variables;
    const get = id => root.querySelector('#sw-' + id);
    const period = SwingMotion.period;
    const amplitude={id:'angle',name:'振れ幅（片側）',unit:'°',values:[10,20,30,40,50,60]};
    function scaleImage(){
      const disk=document.createElement('canvas');
      disk.width=1024;disk.height=512;
      const g=disk.getContext('2d');
      g.translate(512,0);g.scale(5.1,5.1);
      g.beginPath();g.arc(0,0,99,0,Math.PI);g.fillStyle='#fff8e5';g.fill();
      g.strokeStyle='#9aafbb';g.lineWidth=1;g.stroke();
      for(let deg=-90;deg<=90;deg+=10){
        const a=deg*Math.PI/180,x=Math.sin(a),y=Math.cos(a);
        const ink=deg===0?'#bd3904':'#102d44';
        g.strokeStyle=ink;g.lineWidth=deg===0?1.7:.85;
        g.beginPath();g.moveTo(5*x,5*y);g.lineTo(51*x,51*y);g.stroke();
        g.beginPath();g.moveTo(91*x,91*y);g.lineTo(98*x,98*y);g.stroke();
        if(Math.abs(deg)===90)continue;
        const r=deg%20?61:74;
        g.fillStyle=ink;g.font='bold 13px sans-serif';g.textAlign='center';g.textBaseline='middle';
        g.fillText(deg===0?'0°':Math.abs(deg),r*x,r*y);
      }
      return disk;
    }
    const dial=scaleImage();
    let variable = length, trial, frame, origin, running = false, paused = reduced;
    const history = [];
    const rig = (i, label, color) => `
      <div class="sw-rig"><strong>${label}</strong>
      <svg viewBox="0 0 160 200" aria-hidden="true">
        <defs><radialGradient id="ball${i}" cx=".33" cy=".25" r=".8">
          <stop stop-color="white"/><stop offset=".34" stop-color="${color}"/><stop offset="1" stop-color="${i?'#ab420a':'#00598a'}"/>
        </radialGradient></defs>
        <rect x="14" y="6" width="132" height="8" rx="4" fill="#8aaabb"/>
        <image href="${dial.toDataURL()}" x="1" y="12" width="158" height="79"/>
        <path id="sw-arc${i}" fill="none" stroke="#637e8b" stroke-width="2" stroke-dasharray="3 3"/>
        <g id="sw-arm${i}"><path id="sw-thread${i}" stroke="#be4100" stroke-width="2.5"/>
        <circle id="sw-ball${i}" cx="80" r="13" fill="url(#ball${i})" stroke="#203f54"/></g>
        <circle cx="80" cy="12" r="5" fill="#173e51"/>
      </svg>
      <b id="sw-size${i}"></b><span id="sw-count${i}"></span></div>`;
    root.innerHTML = `
      ${resume?'<button id="sw-resume">実物実験のつづきから →</button>':''}
      <div class="sw-pair sw-tabs"><button id="sw-tab" aria-pressed="true">ふりこを振る</button><button id="sw-lever" aria-pressed="false">てこをつり合わせる</button><button id="sw-spring" aria-pressed="false">ばねをのばす</button><button id="sw-heat" aria-pressed="false">金属の温まり方</button><button id="sw-labs" aria-pressed="false">滑車・浮力・光</button><button id="sw-morelab" aria-pressed="false">水・音・熱</button><button id="sw-matter" aria-pressed="false">物質を調べる</button><button id="sw-forces" aria-pressed="false">力・音・空気</button><button id="sw-weather" aria-pressed="false">天気と対流</button><button id="sw-thermal" aria-pressed="false">熱と変化</button><button id="sw-chemistry" aria-pressed="false">電気・化学</button></div><div id="sw-bench" hidden></div><div id="sw-coil" hidden></div><div id="sw-heat-pane" hidden></div>
      <div id="sw-beam" hidden></div>
      <div id="sw-pane">
      <section aria-label="ふりこの仮想実験">
        <div class="sw-scene">
          <div class="sw-caption"><b>ふりこ実験</b><button id="sw-mode" hidden>2Dにする</button><button id="sw-pause"></button></div>
          <div id="sw-world" hidden>
            <canvas id="sw-model" aria-label="左がA、右がB。下のつまみでも条件を変えられます。"></canvas>
            <div id="sw-tip"></div>
            <div class="sw-views"><button id="sw-zoom" hidden>Bを拡大</button><button id="sw-front">正面</button><button id="sw-side">ななめ</button><button id="sw-high">上から</button></div>
          </div>
          <div class="sw-pair">${rig(0,'A　もと','#43caf6')}${rig(1,'B　変える','#ffaf39')}</div>
        </div>
        <div class="sw-controls">
          <h1>先に10往復するのは？</h1>
          <div class="sw-pair sw-variables"><button id="sw-length">長さ</button><button id="sw-mass">重さ</button><button id="sw-angle">振れ幅</button></div>
          <div id="sw-weights" class="lv-buttons" hidden>${LabWeights.masses.map(m=>`<button type="button" data-grams="${m}"><i style="--tone:${LabWeights.color(m)};--diam:${LabWeights.radius(m)*3}px"></i>${m}g</button>`).join('')}</div>
          <label for="sw-value" id="sw-name"></label>
          <input type="range" min="0" max="3" id="sw-value" class="sw-hint">
          <div class="sw-scale" id="sw-ticks"></div>
          <label for="sw-pin">Bの1<ruby>往復<rt>おうふく</rt></ruby>を予想　<output id="sw-guess"></output></label>
          <input type="range" min="80" max="190" step="5" value="125" id="sw-pin">
          <div class="sw-scale"><span>0.8秒</span><span>1.9秒</span></div>
          <button id="sw-run">10往復をはかる ▶</button>
          <div id="sw-status" role="status"></div>
          <form id="sw-math" hidden>
            <b>10往復の時間 ÷ 10 ＝ 1往復の時間</b>
            ${['A','B'].map((x,i)=>`<label class="sw-division">${x}　<span id="sw-total${i}"></span>秒 ÷ 10 ＝
            <input aria-label="${x}の1往復の秒数" type="text" inputmode="decimal" autocomplete="off" maxlength="10" id="sw-answer${i}"> 秒 <span id="sw-ok${i}"></span></label>`).join('')}
            <p id="sw-feedback" role="status"></p>
            <button id="sw-check" type="submit">答えを確かめる</button>
          </form>
          <div id="sw-result" hidden>
            <b>1往復の時間</b>　<span id="sw-diff"></span>
            ${['A','B'].map((x,i)=>`<div class="sw-row">${x}<div><i id="sw-bar${i}"></i>${i?'<em id="sw-marker" title="予想"></em>':''}</div><b id="sw-sec${i}"></b></div>`).join('')}
            <details><summary>なにがわかった？</summary>変える条件を1つにして、ほかはそろえる。これが「条件をそろえる」。</details>
          </div>
          ${readBar('swing','条件を聞く')}
        </div>
      </section>
      <details id="sw-log" hidden><summary>くらべた記録（この画面の最新10回）</summary>
      <table><thead><tr><th>Bの長さ</th><th>重さ</th><th>片側</th><th>予想</th><th>10往復</th><th>1往復</th></tr></thead><tbody></tbody></table>
      <button id="sw-formal">今のBでくわしく試す</button></details>
      <div class="sw-bottom"><button id="sw-more">ほかの実験をさがす ↓</button><button id="sw-real">大人と実物で試す</button></div>
      <details><summary>おとなの方へ</summary>小5「振り子の運動」。授業では振れ幅を大きくしすぎず、実物は小さく振ってください。3Dは仮想実験です。支点からおもりの中心までの長さを支柱の目盛り（10 cmごと）で確認できます。球の色と大きさは重さを見分けるための表示です。計算では球の中心に質量が集まったものとし、空気抵抗や球の大きさの影響は含めません。長さは支点からおもりの中心まで。真下が0°。片側の角度を振れ幅と表示します。小さく振ると周期はほぼ一定で、大きく振ると長くなります。この画面では重力加速度9.8 m/s²、抵抗なしの単振り子のエネルギー積分から計算します。従来のくわしい実験は小角近似のため、丸めた結果が異なることがあります。 実物では摩擦や計時によるずれがあります。大人が糸の結び目を確認し、周りを空け、顔を離して小さく振ってください。10往復の時間を10で割って比べます。計測は10往復の時間を0.1秒単位に丸め、その表示値を10で割ります。</details></div>`;

    let settings=classroom&&{...classroom.conditions};
    const locked=()=>classroom?.lock.includes(variable.id);
    const fixedDifference=classroom&&Object.keys(base).find(k=>classroom.conditions[k]!==base[k]&&classroom.lock.includes(k));
    const options=[length,mass,amplitude];
    const startVariable=()=>options.find(v=>settings[v.id]!==base[v.id])||
      options.find(v=>!classroom.lock.includes(v.id))||length;
    const lesson=classroom&&ClassMode.controls(get('pane'),classroom,()=>{
      settings={...classroom.conditions};
      select(startVariable());
    });
    if(!classroom)ClassMode.teacher(get('pane').lastElementChild,core,'pendulum',()=>trial);
    let model, visible=false;
    const angles=[10,10];
    let zoomed=false;
    function zoom(on){
      if(!model)return;
      zoomed=on;
      model.focus(on);
      get('zoom').textContent=on?'全体に戻る':'Bを拡大';
      for(const id of ['front','side','high']) get(id).hidden=on;
    }
    function show3d(on){
      if(zoomed && on) zoom(false);
      visible=on;
      root.classList.toggle('sw-3d',on);
      get('world').hidden=!on;
      get('mode').textContent=on?'2Dにする':'3Dにする';
      if(on){model.resize();model.sync([base,trial],angles)}
    }
    function fallback(){
      zoomed=false;show3d(false);
      get('mode').hidden=true;
      model?.dispose();model=null;
    }
    function edit(index){
      if(running||!visible||locked())return false;
      if(index==='release'){paused=!!classroom||reduced;restart();return}
      if(index===undefined){
        cancelAnimationFrame(frame);
        return {index:Number(slider.value),angle:variable===amplitude};
      };
      const next=Math.max(0,Math.min(Number(slider.max),index));
      if(next!==Number(slider.value)){
        slider.value=next;
        paused=true;update();
      }
    }
    const speech = {};
    const pin = get('pin'), slider = get('value');
    function guess() {
      const seconds = (pin.value / 100).toFixed(2) + '秒';
      pin.setAttribute('aria-valuetext', seconds);
      get('guess').textContent = seconds;
    }
    function paint(i, c) {
      const radius = c.length * 2, angle = c.angle * Math.PI / 180;
      const x = radius * Math.sin(angle), y = 12 + radius * Math.cos(angle);
      get('arc'+i).setAttribute('d',`M${80-x} ${y} A${radius} ${radius} 0 0 0 ${80+x} ${y}`);
      get('thread'+i).setAttribute('d','M80 12v'+radius);
      get('ball'+i).setAttribute('cy',12+radius);
      get('ball'+i).setAttribute('r',2*LabWeights.radius(c.mass));
      const stops=root.querySelectorAll('#ball'+i+' stop');
      stops[1].setAttribute('stop-color',LabWeights.color(c.mass));
      stops[2].setAttribute('stop-color',LabWeights.color(c.mass));
      stops[2].setAttribute('stop-opacity','.84');
      get('size'+i).textContent = c.length+' cm ／ '+c.mass+' g ／ '+c.angle+'°';
      get('count'+i).textContent = '';
    }
    function lock(value) {
      running = value;
      root.querySelectorAll('[data-grams]').forEach(b=>b.disabled=value||!!locked());
      get('tip').textContent=value?'背景を動かして見てみよう':variable===amplitude?'Bの球を左右に引いてみよう':variable===length?'Bの球を上下に動かそう':'球を上げると軽く、下げると重くなる';
      for (const el of [slider, pin, get('length'), get('mass'),get('angle')]) el.disabled = value;
      if(locked())slider.disabled=true;
      if(fixedDifference)for(const v of options)get(v.id).disabled=value||v.id!==fixedDifference;
      get('run').textContent = value?'計測をやめる':'10往復をはかる ▶';
    }
    const math=get('math');
    let measured=[];
    function finish() {
      lock(false);
      paused = true;
      get('pause').textContent = '動かす';
      get('pause').hidden = !!classroom || reduced;
      measured=[base,trial].map(c=>Math.round(goal*period(c)*10));
      measured.forEach((tenths,i)=>{
        get('total'+i).textContent=(tenths/10).toFixed(1);
        const input=get('answer'+i);
        input.value='';input.readOnly=false;
        input.removeAttribute('aria-invalid');
        get('ok'+i).textContent='';
      });
      get('status').textContent='10往復できた！';
      get('run').textContent='はかり直す';
      get('check').hidden=false;
      get('feedback').textContent='';
      math.hidden=false;
      lesson?.done();
      speech.swing+='。10往復はAが'+get('total0').textContent+'秒、Bが'+get('total1').textContent+'秒。10で割ってみよう。';
      if(!get('pane').hidden)math.scrollIntoView({block:'nearest'});
    }
    math.onsubmit=e=>{
      e.preventDefault();
      if(math.hidden||get('check').hidden)return;
      let first=null;
      measured.forEach((tenths,i)=>{
        const input=get('answer'+i);
        const v=input.value.normalize('NFKC').trim();
        const correct=/^(?:[0-9]+(?:[.][0-9]*)?|[.][0-9]+)$/.test(v)&&Number(v)===tenths/100;
        input.readOnly=correct;
        input.setAttribute('aria-invalid',String(!correct));
        get('ok'+i).textContent=correct?'✓':'';
        if(!correct&&!first)first=input;
      });
      if(first){
        get('feedback').textContent='小数点を左に1つ動かしてみよう。';
        first.focus();first.select();return;
      }
      get('feedback').textContent='どちらも正解！';
      get('check').hidden=true;
      const [a,b]=measured.map(t=>t/100);
      const message = classroom?(b===a?'同じ時間！':b>a?'Bの方が長い':'Aの方が長い'):variable===amplitude?(Math.abs(measured[1]-measured[0])<2?'ほとんど同じ！':'大きく振ると、少しだけ長い'):b===a?'重さを変えても同じ！':b>a?'Bのほうがゆっくり！':'Bのほうがはやい！';
      get('marker').style.left=(Number(pin.value)/2)+'%';
      get('diff').textContent='予想との差 '+Math.abs(b-pin.value/100).toFixed(2)+'秒';
      get('status').textContent = message+'　予想 '+get('guess').textContent;
      speech.swing += '。'+message+' Aは'+a.toFixed(2)+'秒、Bは'+b.toFixed(2)+'秒。';
      get('result').hidden = get('log').hidden = false;
      get('formal').hidden = variable===amplitude;
      [a,b].forEach((t,i)=>{
        get('sec'+i).textContent = t.toFixed(2)+'秒';
        get('bar'+i).style.width = (t/2*100)+'%';
      });
      record('pendulum',trial,get('guess').textContent,'A '+a.toFixed(2)+'秒 ／ B '+b.toFixed(2)+'秒（10往復 '+get('total1').textContent+'秒）');
      history.unshift([trial.length+' cm',trial.mass+' g',trial.angle+'°',get('guess').textContent,get('total1').textContent+'秒',b.toFixed(2)+'秒']);
      history.length = Math.min(history.length,10);
      get('log').querySelector('tbody').innerHTML = history.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('');
      get('run').textContent = 'もう一回';
      const box = get('run').getBoundingClientRect();
      if (box.bottom>0 && box.top<innerHeight) get('result').scrollIntoView({block:'nearest'});
    };
    let inView=true;
    function tick(now) {
      if(!inView||get('pane').hidden)return;
      const elapsed = Math.max(0, (now-origin)/1000);
      let done = true;
      [base,trial].forEach((c,i)=>{
        const cycles = Math.min(running?goal:Infinity,elapsed/period(c));
        if (cycles < goal) done = false;
        if (running) get('count'+i).textContent = Math.floor(cycles)+' / 10往復';
        const angle = reduced?c.angle:SwingMotion.position(c.angle,cycles);
        angles[i]=angle;
        get('arm'+i).setAttribute('transform',`rotate(${angle} 80 12)`);
      });
      if(visible)model.sync([base,trial],angles);
      if (running && done) return finish();
      if (!paused) frame = requestAnimationFrame(tick);
    }
    function restart() {
      cancelAnimationFrame(frame);
      origin = performance.now();
      get('pause').hidden = !!classroom || running || reduced;
      get('pause').textContent = paused?'動かす':'止める';
      tick(origin);
    }
    function update(keep=false) {
      if(!keep){
        get('guess').textContent='予想を動かそう';
        pin.setAttribute('aria-valuetext','未選択');
      }
      lock(false);
      lesson?.reset();
      if(classroom)paused=true;
      if(classroom){
        if(locked())slider.value=variable.values.indexOf(settings[variable.id]);
        else settings[variable.id]=variable.values[slider.value];
      }
      trial = classroom?{...settings}:{...base,[variable.id]:variable.values[slider.value]};
      get('weights').hidden=variable!==mass;
      root.querySelectorAll('[data-grams]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.grams)===trial.mass)));
      const value = trial[variable.id]+ ' '+variable.unit;
      get('name').textContent = 'Bの'+variable.name+'　'+value;
      slider.setAttribute('aria-valuetext',value);
      paint(0,base);paint(1,trial);
      math.hidden = get('result').hidden = get('formal').hidden = true;
      for(const i of [0,1])get('sec'+i).textContent='';
      get('status').textContent = !classroom&&trial[variable.id]===base[variable.id]?'Bを変えてみよう':'';
      get('run').disabled = !keep||!classroom&&trial[variable.id]===base[variable.id];
      speech.swing = 'Aは'+get('size0').textContent+'。Bは'+get('size1').textContent;
      restart();
    }
    function select(v) {
      if(classroom){
        if(fixedDifference&&v.id!==fixedDifference)return;
        settings={...base,[v.id]:settings[v.id]};
      }
      variable = v;
      get('zoom').hidden=v!==amplitude;
      if(zoomed)zoom(false);
      if(v===amplitude&&model)model.view(0,0);
      for(const item of [length,mass,amplitude]) get(item.id).setAttribute('aria-pressed',String(item===v));
      get('ticks').innerHTML = v.values.map(n=>'<span>'+n+'</span>').join('');
      slider.max = v.values.length-1;
      slider.value = classroom?v.values.indexOf(settings[v.id]):slider.max;
      paused = reduced;
      update();
    }
    get('pause').onclick = () => {
      paused = !paused;
      if (!paused) restart();
      else {cancelAnimationFrame(frame);get('pause').textContent='動かす'}
    };
    get('run').onclick = () => {
      if (running) {paused=reduced;update();return}
      if(zoomed)zoom(false);
      if(!inView)scene.scrollIntoView({block:'center',behavior:'instant'});
      update(true);
      lock(true);
      paused = false;
      get('status').textContent = '計測中…';
      restart();
    };
    get('length').onclick = () => select(length);
    get('angle').onclick = () => select(amplitude);
    get('mass').onclick = () => select(mass);
    slider.oninput = () => {slider.classList.remove('sw-hint');paused=reduced;update()};
    root.querySelectorAll('[data-grams]').forEach((b,i)=>b.onclick=()=>{slider.value=i;slider.oninput()});
    pin.oninput=pin.onpointerup=()=>{
      if(running)return;
      guess();update(true);
    };
    pin.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();pin.oninput()}};
    get('more').onclick = more;
    get('real').onclick = real;
    get('formal').onclick = () => formal({...trial});
    if(resume) get('resume').onclick = resume;
    if(reduced) root.classList.add("sw-reduced");
    guess(); select(classroom?startVariable():length);bindReading(speech);
    try{
      model=window.makeSwing3D?.(get('model'),edit,fallback,dial);
      if(model){
        get('mode').hidden=false;
        get('zoom').onclick=()=>zoom(!zoomed);
        get('mode').onclick=()=>show3d(!visible);
        get('front').onclick=()=>model.view(0,0);
        get('side').onclick=()=>model.view(-.72,.24);
        get('high').onclick=()=>model.view(.12,.65);
        show3d(true);
      }
    }catch(e){fallback()}
    const scene=root.querySelector('.sw-scene');
    const watch=new IntersectionObserver(entries=>{
      const current=entries.at(-1).isIntersecting&&!get('pane').hidden;
      if(current===inView)return;
      inView=current;
      cancelAnimationFrame(frame);
      if(!current&&running){
        paused=reduced;update();
        get('status').textContent='計測を止めたよ。はかり直そう';
      }else if(current){
        if(visible)model.resize();
        if(!paused)restart();else tick(origin);
      }
    });
    watch.observe(scene);
    let beam,spring,bench,heat;
    const benchTabs=['labs','morelab','matter','forces','weather','thermal','chemistry'];
    function switchLab(tab){
      if(get(tab).getAttribute('aria-pressed')==='true')return;
      if(running){paused=reduced;update()}
      for(const [button,panel] of [['tab','pane'],['lever','beam'],['spring','coil'],['heat','heat-pane'],['labs','bench']]){
        get(panel).hidden=tab!==button;
        get(button).setAttribute('aria-pressed',String(tab===button));
      }
      cancelAnimationFrame(frame);
      for(const key of benchTabs)get(key).setAttribute('aria-pressed',String(tab===key));
      bench?.stop();
      heat?.stop();
      if(benchTabs.includes(tab)){
        get("bench").hidden=false;
        if(!bench){
          bench=LabBench.mount(get("bench"),core,reduced,playTone,stopTone,record);
          for(const b of get('bench').querySelectorAll('[data-lab3]')){
            const spec=Grade4.specs[b.dataset.lab3];
            if(spec)b.textContent=spec.name;
          }
        }
        bench.group(tab);
        bench.redraw();
      }else if(tab==='lever'){
        if(!beam)beam=LeverPlay.mount(get('beam'),core,reduced,leverFormal,record);
        beam.redraw();
      }else if(tab==='heat'){
        if(!heat)heat=HeatPlay.mount(get('heat-pane'),core,{reduced,record:heatRecord,completed:heatCompleted});
        heat.redraw();
      }else if(tab==='spring'){
        if(!spring)spring=SpringPlay.mount(get('coil'),core,reduced,record);
        spring.redraw();
      }else{
        if(visible)model.resize();
        if(!paused)restart();
      }
    }
    for(const tab of ['tab','lever','spring','heat',...benchTabs])get(tab).onclick=()=>switchLab(tab);
    return () => {watch.disconnect();cancelAnimationFrame(frame);model?.dispose();beam?.dispose();spring?.dispose();heat?.dispose();bench?.dispose()};
  }
  return {mount};
})();
