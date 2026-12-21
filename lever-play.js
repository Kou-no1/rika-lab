const LeverPlay=(()=>{
  function mount(root,core,reduced,formal){
    const get=id=>root.querySelector('#lv-'+id);
    const {slots,masses,color,evaluate,move}=LabWeights;
    const name=d=>(d<0?'左':'右')+Math.abs(d);
    const initial=()=>({'-5':100,'-2':200,4:150,6:50});
    const tasks=[{'-3':100,4:50},{'-5':50,'-1':50,2:100},{'-6':100,'-2':50,3:150,1:50},{'-4':200,'-1':50,6:100,2:150}];
    let loads=initial(),selected=50,undo=[],challenge=0;
    root.innerHTML=`
      <section aria-label="てこの仮想実験">
        <div class="lv-scene">
          <div class="sw-caption"><b>てこ実験　<span id="lv-kind">3D</span></b><button id="lv-reset">はじめに戻す</button></div>
          <div id="lv-stage">
            <canvas id="lv-canvas" aria-label="おもりを横に動かして掛け替えます。目盛りボタンでも操作できます。"></canvas>
            <svg id="lv-flat" hidden viewBox="-25 -14 50 28" aria-hidden="true"></svg>
            ${Array.from({length:13},(_,n)=>`<span class="lv-num" id="lv-n${n}">${Math.abs(n-6)}</span>`).join('')}
          </div>
          <div class="lv-tip">おもりを横に動かして、手をはなそう</div>
          <div id="lv-state" role="status"></div>
          <details id="lv-why"><summary>重さ × 目盛りの合計を見る</summary><div id="lv-products"></div></details>
        </div>
        <div class="sw-controls">
          <h1>どこでつり合う？</h1>
          <b>① 重さを選ぶ</b>
          <div class="lv-buttons">${masses.map((m,i)=>`<button data-mass="${m}"><span class="lv-stack" style="--tone:${color(m)};--diam:${20+3*i}px">${'<i></i>'.repeat(i+1)}</span>${m}g</button>`).join('')}</div>
          <div class="lv-tools"><button id="lv-remove">はずす</button><button id="lv-undo">1つ戻す</button><button id="lv-clear">全部はずす</button></div>
          <b>② <span id="lv-action"></span></b>
          ${[-1,1].map(s=>`<div class="lv-key">${s===-1?'左　← 外がわ　　　支点 →':'右　← 支点　　　外がわ →'}</div><div class="lv-row">${slots.filter(d=>d*s>0).map(d=>`<button data-hole="${d}"><b>${Math.abs(d)}</b><small></small></button>`).join('')}</div>`).join('')}
          <button id="lv-new">次の組み合わせに挑戦</button>
        </div>
      </section>
      <div class="sw-bottom"><button id="lv-formal">左右1か所ずつの実験へ</button></div>
      <details><summary>おとなの方へ</summary>小6「てこの規則性」。左右6目盛りずつ、間隔はすべて同じです。1枚50 gで、色と大きさは合計の重さを見分ける印です。左右で「重さ × 支点からの目盛り」をそれぞれ足して比べます。棒の重心は支点にあり、フックの重さや摩擦は無視します。傾きの大きさや速さは模式的に示しています。ドラッグ先に別のおもりがあると入れ替わります。</details>`;
    const canvas=get('canvas'),stage=get('stage');
    let model,angle=0,animation,drag=null;
    function fallback(){
      canvas.hidden=true;get('flat').hidden=false;get('kind').textContent='2D';
      model?.dispose();model=null;draw();
    }
    function draw(){
      if(!stage.clientWidth)return;
      if(model)model.draw(loads,angle);
      const cos=Math.cos(angle),sin=Math.sin(angle);
      for(let d=-6;d<=6;d++){
        const el=get('n'+(6+d));
        el.style.left=(50+7*d*cos)+'%';
        el.style.top=(50-(6.25+d*3.5*sin)*100/28)+'%';
        el.classList.toggle('lv-chosen',!!loads[d]);
      }
      if(!model){
        get('flat').innerHTML=`<path fill="#bbd4e5" d="M-1 -3 H1 V11 H7 V12 H-7 V11 H-1Z"/>
        <g transform="translate(0 -3) rotate(${-angle*180/Math.PI})">
        <rect x="-23" y="-1.3" width="46" height="2.6" fill="#ffefc5"/>
        <circle r="1" fill="#aa5e00"/>
        ${slots.map(d=>`<circle cx="${d*3.5}" r=".38" fill="#153f57"/>`).join('')}
        ${slots.filter(d=>loads[d]).map(d=>`<g transform="translate(${d*3.5} 0) rotate(${angle*180/Math.PI})">
          <path stroke="#a8c3cf" stroke-width=".2" d="M0 0v3.4"/>
          ${Array.from({length:loads[d]/50},(_,k)=>`<rect x="${-1.05-loads[d]*.002}" y="${3+1.28*k}" width="${2.1+loads[d]*.004}" height="1.15" rx=".25" fill="${color(loads[d])}"/>`).join('')}</g>`).join('')}</g>`;
      }
    }
    function toolbar(){
      root.querySelectorAll('[data-mass]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.mass)===selected)));
      get('remove').setAttribute('aria-pressed',String(selected===0));
      get('action').textContent=selected?selected+'g をかける目盛りを押す':'はずす目盛りを押す';
      get('undo').disabled=!undo.length;
      get('clear').disabled=!Object.keys(loads).length;
      root.querySelectorAll('[data-hole]').forEach(b=>{
        const d=Number(b.dataset.hole),m=loads[d];
        b.querySelector('small').textContent=m?m+'g':'＋';
        b.style.setProperty('--tone',m?color(m):'#c6d7dd');
        b.setAttribute('aria-label',name(d)+'、'+(m?m+'グラム':'空き')+'、'+(selected?selected+'グラムにする':'はずす'));
      });
    }
    function render(held=false,immediate=false){
      cancelAnimationFrame(animation);
      const {totals,terms,sign}=evaluate(loads);
      const target=held?0:sign*.16;
      get('state').textContent=held?name(drag.to)+' にかける':!Object.keys(loads).length?'おもりをかけよう':!sign?'つり合った！':sign>0?'左が下がる':'右が下がる';
      get('state').classList.toggle('lv-balanced',!held&&!sign&&totals[0]>0);
      get('products').innerHTML=held?'手をはなして確かめよう':terms.map((t,i)=>`<div>${i?'右':'左'}　${t.join(' ＋ ')||'0'} ＝ <b>${totals[i]}</b></div>`).join('');
      toolbar();
      if(immediate||held||reduced||target===angle){angle=target;draw();return}
      const initialAngle=angle,start=performance.now();
      function animate(now){
        const t=Math.min(1,Math.max(0,(now-start)/420));
        angle=initialAngle+(target-initialAngle)*(.5-.5*Math.cos(t*Math.PI));
        draw();if(t<1)animation=requestAnimationFrame(animate);
      }
      animation=requestAnimationFrame(animate);
    }
    function commit(next){
      if(slots.some(d=>loads[d]!==next[d])){
        undo.push(loads);if(undo.length>40)undo.shift();
        loads=next;
      }
      render();
    }
    function apply(d){
      const next={...loads};
      if(selected)next[d]=selected;else delete next[d];
      commit(next);
    }
    function point(e){
      const r=stage.getBoundingClientRect();
      return [(e.clientX-r.left)*50/r.width-25,14-(e.clientY-r.top)*28/r.height];
    }
    const slot=x=>Math.max(-6,Math.min(6,Math.round(x/3.5)));
    stage.onpointerdown=e=>{
      if(drag||e.button!==0)return;
      const [x,y]=point(e),from=slot(x/Math.cos(angle));
      const top=3+3.5*from*Math.sin(angle);
      if(!from||Math.abs(x)>23.5||y>top+4.7||y<top-(loads[from]?5+loads[from]/50*1.28:1.6))return;
      drag={id:e.pointerId,from,to:from,base:loads,x:e.clientX,moved:false,tap:y>=top-1.6};
      stage.setPointerCapture(e.pointerId);
    };
    stage.onpointermove=e=>{
      if(!drag||drag.id!==e.pointerId||!drag.base[drag.from])return;
      if(!drag.moved&&Math.abs(e.clientX-drag.x)<4)return;
      const to=slot(point(e)[0])||drag.from;
      if(drag.moved&&drag.to===to)return;
      drag.moved=true;drag.to=to;
      stage.classList.add('held');
      loads=move(drag.base,drag.from,to);render(true);
    };
    function release(e){
      if(!drag||drag.id!==e.pointerId)return;
      const {from,moved,tap,base}=drag,next=loads;
      loads=base;drag=null;stage.classList.remove('held');
      if(e.type!=='pointerup')return render();
      if(moved)return commit(next);
      if(tap||!selected)apply(from);
      else{selected=loads[from];toolbar()}
    }
    stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=release;
    root.querySelectorAll('[data-hole]').forEach(b=>b.onclick=()=>apply(Number(b.dataset.hole)));
    root.querySelectorAll('[data-mass]').forEach(b=>b.onclick=()=>{selected=Number(b.dataset.mass);toolbar()});
    get('remove').onclick=()=>{selected=0;toolbar()};
    get('undo').onclick=()=>{if(undo.length){loads=undo.pop();render()}};
    get('clear').onclick=()=>{selected=selected||50;commit({})};
    get('formal').onclick=()=>formal(core.defaults('lever'));
    get('reset').onclick=()=>{challenge=0;selected=50;commit(initial())};
    get('new').onclick=()=>{get('why').open=false;selected=50;commit({...tasks[challenge++%tasks.length]})};
    try{model=window.makeLever3D?.(canvas,fallback)}catch{}
    if(!model)fallback();
    const monitor=new ResizeObserver(draw);monitor.observe(stage);
    render(false,true);
    return {redraw:draw,dispose(){monitor.disconnect();cancelAnimationFrame(animation);model?.dispose()}};
  }
  return {mount};
})();
