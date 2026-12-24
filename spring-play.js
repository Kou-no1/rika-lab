const SpringPlay={
 mount(root,core,reduced,record,classroom){
  const get=id=>root.querySelector('#sp-'+id);
  const [m,k]=core.experiments.spring.variables;
  root.innerHTML=`<section aria-label="ばねの実験">
    <div class="lv-scene">
      <div class="sw-caption"><b>ばねの実験　<span id="sp-kind">3D</span></b><button id="sp-reset">おもりを外す</button></div>
      <div id="sp-stage">
        <canvas id="sp-canvas" aria-label="ばねの下の黄色い線でのびを読みます"></canvas>
        <svg id="sp-flat" hidden viewBox="-12 -13 24 26"></svg>
        <div id="sp-scale">${Array.from({length:11},(_,i)=>`<span style="top:${i*10}%">${i}</span>`).join('')}<b>cm</b></div>
        <div id="sp-marker">予想</div>
      </div>
      <div class="lv-tip">予想の線を上下に動かそう</div>
    </div>
    <div class="sw-controls">
      <h1>何cm のびるかな？</h1>
      <b>おもり</b>
      <div class="lv-buttons">${LabWeights.masses.map(n=>`<button data-sp-m="${n}" style="border-top:6px solid ${LabWeights.color(n)}">${n}g</button>`).join('')}</div>
      <p>ばねのかたさ</p>
      <div class="sw-pair sw-variables">${k.values.map((n,i)=>`<button data-sp-k="${n}">${['やわらかい','ふつう','かたい'][i]}</button>`).join('')}</div>
      <label for="sp-pin">のびの予想　<output id="sp-value"></output></label>
      <input id="sp-pin" type="range" min="0" max="10" step=".1" value="3">
      <button id="sp-run">おもりをかける</button>
      <p id="sp-result" role="status"></p>
      <details id="sp-history" hidden><summary>くらべた記録</summary><div id="sp-log"></div></details>
    </div></section>
    <details><summary>おとなの方へ</summary>ものさしの0はおもりを外したときのばねの下端です。やわらかい順に20、40、80 N/m。動きは静止位置への移り変わりを表します。${core.experiments.spring.advanced} ${core.experiments.spring.assumption}</details>`;
  let mass=m.values[2],stiffness=k.values[0],value=0,frame,model,attached=false;
  const pin=get('pin'),canvas=get('canvas'),stage=get('stage'),records=[];
  const lesson=classroom&&ClassMode.controls(root,classroom,()=>{start();reset()});
  function start(){
    ({mass,stiffness}=classroom.conditions);
    for(const [key,attr] of [['mass','m'],['stiffness','k']]){
      root.querySelectorAll('[data-sp-'+attr+']').forEach(b=>b.disabled=classroom.lock.includes(key));
    }
  }
  if(classroom)start();
  else ClassMode.teacher(root.querySelector('details:last-child:not(#sp-history)'),core,'spring',()=>({mass,stiffness}));
  let inFrame=true;
  function draw(){
    if(model)return model.draw(value,attached?mass:0);
    if(!stage.clientHeight)return;
    const half=13*stage.clientWidth/stage.clientHeight;
    get("flat").setAttribute("viewBox",[-half,-13,2*half,26].join(" "));
    const pts=Array.from({length:201},(_,i)=>[-2+Math.cos(i*Math.PI/8),-11+(10+value)*i/200].join(','));
    get('flat').innerHTML=`<path d="M-6 12V-11H0" stroke="#bcdeea" stroke-width=".4" fill="none"/><polyline points="${pts.join(' ')}" stroke="white" fill="none" stroke-width=".25"/><path d="M-2 ${value-1}v1.6" stroke="white" stroke-width=".15"/><rect x="-3.2" y="${value-1.08}" width="5" height=".16" fill="#ffcb4a"/>${attached?`<rect x="-3.5" y="${value+.4}" width="3" height="${.7+mass/200}" rx=".25" fill="${LabWeights.color(mass)}"/>`:''}`;
  }
  function fallback(){
    canvas.hidden=true;get('flat').removeAttribute('hidden');get('kind').textContent='2D';
    model?.dispose();model=null;draw();
  }
  function reset(selected=false){
    lesson?.reset();
    cancelAnimationFrame(frame);value=0;attached=false;
    get('result').textContent='';get('run').disabled=selected!==true;
    get('marker').style.top=(12+Number(pin.value))*100/26+'%';
    get('value').textContent=selected===true?pin.value+' cm':'予想を動かそう';
    pin.setAttribute('aria-valuetext',get('value').textContent);
    root.querySelectorAll('[data-sp-m]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.spM===mass)));
    root.querySelectorAll('[data-sp-k]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.spK===stiffness)));
    draw();
  }
  get('reset').onclick=()=>reset();
  pin.oninput=pin.onpointerup=()=>reset(true);
  pin.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();reset(true)}};
  root.querySelectorAll('[data-sp-m]').forEach(b=>b.onclick=()=>{mass=+b.dataset.spM;reset()});
  root.querySelectorAll('[data-sp-k]').forEach(b=>b.onclick=()=>{stiffness=+b.dataset.spK;reset()});
  function drag(e){
    const r=stage.getBoundingClientRect();
    pin.value=Math.max(0,Math.min(10,(e.clientY-r.top)/r.height*26-12)).toFixed(1);reset(true);
  }
  stage.onpointerdown=e=>{if(e.target!==get('marker'))return;stage.setPointerCapture(e.pointerId);drag(e)};
  stage.onpointermove=e=>{if(stage.hasPointerCapture(e.pointerId))drag(e)};
  get('run').onclick=()=>{
    attached=true;get('run').disabled=true;
    const result=core.calculate('spring',{mass,stiffness});
    const start=performance.now();
    function step(now){
      const t=!inFrame||reduced?1:Math.min(1,Math.max(0,(now-start)/700));
      value=result.value*(1-(1-t)**3);draw();
      if(t<1){frame=requestAnimationFrame(step);return}
      const cm=Number(result.value.toFixed(3));
      get('result').textContent='のび '+cm+' cm　全体の長さ '+Number(result.length.toFixed(3))+' cm';
      get('result').textContent+='　予想との差 '+Number(Math.abs(cm-pin.value).toFixed(3))+' cm';
      lesson?.done();
      record('spring',{mass,stiffness},pin.value+' cm',get('result').textContent);
      records.unshift(mass+' g ／ '+stiffness+' N/m　予想 '+pin.value+' cm → '+cm+' cm');
      get('history').hidden=false;
      get('log').innerHTML=records.slice(0,8).join('<br>');
      records.length=Math.min(records.length,8);
    }
    step(start);
  };
  try{model=window.makeSpring3D?.(canvas,fallback)}catch{}
  if(!model)fallback();
  const watch=new IntersectionObserver(entries=>{inFrame=entries.at(-1).isIntersecting});
  watch.observe(stage);
  const observer=new ResizeObserver(draw);observer.observe(stage);
  reset();
  return {redraw:draw,dispose(){watch.disconnect();cancelAnimationFrame(frame);observer.disconnect();model?.dispose()}};
 }
};
