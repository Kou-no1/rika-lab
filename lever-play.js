const LeverPlay=(()=>{
  function mount(root,core,reduced,formal,record,classroom){
    const get=id=>root.querySelector('#lv-'+id);
    const {slots,leverMasses:masses,color,evaluate,move}=LabWeights;
    const name=d=>(d<0?'左':'右')+Math.abs(d);
    const initial=()=>({'-5':[100],'-2':[200],4:[150],6:[50,10]});
    const tasks=[{'-3':100,4:50},{'-5':50,'-1':50,2:100},{'-6':100,'-2':50,3:150,1:50},{'-4':200,'-1':50,6:100,2:150}];
    let prediction='',free=false,revealed=false;
    let loads=initial(),selected=10,undo=[],challenge=0;
    root.innerHTML=`
      <section aria-label="てこの仮想実験">
        <div class="lv-scene">
          <div class="sw-caption"><b>てこ実験　<span id="lv-kind">3D</span></b><button id="lv-zoom">全体表示</button><button id="lv-reset">はじめに戻す</button></div>
          <div id="lv-stage">
            <canvas id="lv-canvas" aria-label="おもりを横に動かして掛け替えます。目盛りボタンでも操作できます。"></canvas>
            <svg id="lv-flat" hidden viewBox="-25 -14 50 28" aria-hidden="true"></svg>
            ${Array.from({length:13},(_,n)=>`<span class="lv-num" id="lv-n${n}">${Math.abs(n-6)}</span>`).join('')}
            ${slots.map(d=>`<span class="lv-grip" data-slot="${d}" aria-hidden="true"></span>`).join('')}
          </div>
          <div class="lv-tip">同じ目盛りを押すと追加（最大12個）</div>
          <div id="lv-state" role="status"></div>
          <details id="lv-why"><summary>重さ × 目盛りの合計を見る</summary><div id="lv-products"></div></details>
        </div>
        <div class="sw-controls">
          <h1>どこでつり合う？</h1>
          <b>① 重さを選ぶ</b>
          <div class="lv-buttons">${masses.map((m,i)=>`<button data-mass="${m}"><span class="lv-stack" style="--tone:${color(m)};--diam:${20+3*i}px">${'<i></i>'}</span>${m}g</button>`).join('')}</div>
          <div class="lv-tools"><button id="lv-remove">はずす</button><button id="lv-undo">1つ戻す</button><button id="lv-clear">全部はずす</button></div>
          <b>② <span id="lv-action"></span></b>
          ${[-1,1].map(s=>`<div class="lv-key">${s===-1?'左　← 外がわ　　　支点 →':'右　← 支点　　　外がわ →'}</div><div class="lv-row">${slots.filter(d=>d*s>0).map(d=>`<button data-hole="${d}"><b>${Math.abs(d)}</b><small></small></button>`).join('')}</div>`).join('')}
          <button id="lv-free" aria-pressed="false">自由に動かす</button>
          <div id="lv-choices" class="bx-choices">${['左が下がる','つり合う','右が下がる'].map(t=>`<button data-lv-guess="${t}">${t}</button>`).join('')}</div>
          <button id="lv-run" disabled>手をはなす</button>
          <p id="lv-feedback" role="status"></p><button id="lv-new">次の組み合わせに挑戦</button>
        </div>
      </section>
      <div class="sw-bottom"><button id="lv-formal">左右1か所ずつの実験へ</button></div>
      <details><summary>おとなの方へ</summary>小6「てこの規則性」。左右6目盛りずつ、間隔はすべて同じです。各目盛りに10〜200gを最大12個まで追加できます。色と大きさは1個の重さを表します。はずす操作は下から1個ずつ、ドラッグは列ごと動かします。左右で「重さ × 支点からの目盛り」をそれぞれ足して比べます。棒の重心は支点にあり、フックの重さや摩擦は無視します。傾きの大きさや速さは模式的に示しています。ドラッグ先に別のおもりがあると入れ替わります。</details>`;
    // In class each side has one mass, with 5 cm between notches.
    let settings;
    const side=d=>d<0?'leftDistance':'rightDistance';
    const lesson=classroom&&ClassMode.controls(root,classroom,()=>start(classroom.conditions));
    function start(values){
      settings={...values};
      loads={[-settings.leftDistance/5]:[settings.leftMass],[settings.rightDistance/5]:[settings.rightMass]};
      clearTrial();
      render(false,true);
    }
    if(classroom){
      root.querySelector('.lv-tip').textContent='1目盛りは5 cm。左右に1個ずつかけます。';
      const fields=document.createElement('div');
      fields.className='class-lever';
      get('choices').before(fields);
      for(const v of core.experiments.lever.variables){
        const label=document.createElement('b');
        label.textContent=v.name;
        const row=document.createElement('div');
        row.className='bx-choices';
        fields.append(label,row);
        for(const value of v.values){
          const button=document.createElement('button');
          button.textContent=value+v.unit;
          button.dataset.condition=v.id;
          button.value=value;
          button.disabled=classroom.lock.includes(v.id);
          button.onclick=()=>start({...settings,[v.id]:value});
          row.append(button);
        }
      }
    }else ClassMode.teacher(root.lastElementChild,core,'lever',()=>{
      const c={};
      const fields=core.experiments.lever.variables;
      for(const [sign,prefix] of [[-1,'left'],[1,'right']]){
        const occupied=Object.keys(loads).map(Number).filter(d=>d*sign>0);
        if(occupied.length!==1)continue;
        const d=occupied[0],mass=loads[d].reduce((a,b)=>a+b,0),distance=Math.abs(d)*5;
        if(fields.find(v=>v.id===prefix+'Mass').values.includes(mass)&&
          fields.find(v=>v.id===prefix+'Distance').values.includes(distance)){
          c[prefix+'Mass']=mass;c[prefix+'Distance']=distance;
        }
      }
      return c;
    });
    const canvas=get('canvas'),stage=get('stage');
    const grips=stage.querySelectorAll('.lv-grip');
    let wide=false,scale=1,offset=0,model,angle=0,animation,drag=null;
    function fallback(){
      canvas.hidden=true;get('flat').removeAttribute('hidden');get('kind').textContent='2D';
      model?.dispose();model=null;draw();
    }
    let inFrame=true;
    function draw(){
      if(!stage.clientWidth)return;
      const auto=Object.values(loads).some(list=>list.length>=8);
      scale=wide?.71:auto?.82:1;
      offset=scale===1?0:4;
      get('zoom').textContent=wide?'標準表示':'全体表示';
      get('zoom').setAttribute('aria-pressed',String(wide));
      if(model)model.draw(loads,angle,scale,offset);
      else get('flat').setAttribute('viewBox',[-25/scale,-14/scale+offset,50/scale,28/scale].join(' '));
      const cos=Math.cos(angle),sin=Math.sin(angle);
      for(let d=-6;d<=6;d++){
        const el=get('n'+(6+d));
        el.style.left=(50+7*d*cos*scale)+'%';
        el.style.top=(50-(6.25+d*3.5*sin+offset)*scale*100/28)+'%';
        el.classList.toggle('lv-chosen',!!loads[d]);
      }
      // Align the touch targets with the beam, hooks and hanging columns at every zoom.
      for(const grip of grips){
        const d=Number(grip.dataset.slot),count=loads[d]?.length||0;
        const top=3+3.5*d*sin+offset;
        const bottom=count?4.7+(count-1)*1.28:1.6;
        grip.style.left=(50+7*d*cos*scale)+'%';
        grip.style.width=7*cos*scale+'%';
        grip.style.top=(50-(top+4.7)*scale*100/28)+'%';
        grip.style.height=(4.7+bottom)*scale*100/28+'%';
      }
      if(!model){
        get('flat').innerHTML=`<path fill="#bbd4e5" d="M-1 -3 H1 V11 H7 V12 H-7 V11 H-1Z"/>
        <g transform="translate(0 -3) rotate(${-angle*180/Math.PI})">
        <rect x="-23" y="-1.3" width="46" height="2.6" fill="#ffefc5"/>
        <circle r="1" fill="#aa5e00"/>
        ${slots.map(d=>`<circle cx="${d*3.5}" r=".38" fill="#153f57"/>`).join('')}
        ${slots.filter(d=>loads[d]).map(d=>`<g transform="translate(${d*3.5} 0) rotate(${angle*180/Math.PI})">
          <path stroke="#a8c3cf" stroke-width=".2" d="M0 0v3.4"/>
          ${loads[d].map((m,k)=>`<rect x="${-.85-m*.003}" y="${3+1.28*k}" width="${1.7+m*.006}" height="1.15" rx=".25" fill="${color(m)}"/>`).join('')}</g>`).join('')}</g>`;
      }
    }
    function toolbar(){
      root.querySelectorAll('[data-mass]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.mass)===selected)));
      get('remove').setAttribute('aria-pressed',String(selected===0));
      get('action').textContent=selected?selected+'g をかける目盛りを押す':'はずす目盛りを押す';
      get('undo').disabled=!undo.length;
      get('clear').disabled=!Object.keys(loads).length;
      root.querySelectorAll('[data-hole]').forEach(b=>{
        const d=Number(b.dataset.hole),list=loads[d]||[],m=list.reduce((a,b)=>a+b,0);
        b.querySelector('small').textContent=m?m+'g ・ '+list.length+'個':'＋';
        b.style.setProperty('--tone',m?color(list.at(-1)):'#c6d7dd');
        b.setAttribute('aria-label',name(d)+'、'+(m?m+'グラム、'+list.length+'個':'空き')+'、'+(selected?selected+'グラム追加':'はずす'));
      });
    }
    function render(held=false,immediate=false){
      cancelAnimationFrame(animation);
      const {totals,terms,sign}=evaluate(loads);
      const show=!held&&(free||revealed);
      const target=show?sign*.16:0;
      get('why').hidden=!show;
      if(!show&&!held)get('why').open=false;
      get('free').setAttribute('aria-pressed',String(free));
      get('choices').hidden=get('run').hidden=free;
      get('run').disabled=!prediction||!Object.keys(loads).length||revealed;
      root.querySelectorAll('[data-lv-guess]').forEach(b=>b.setAttribute('aria-pressed',String(prediction===b.dataset.lvGuess)));
      get('state').textContent=held?name(drag.to)+' にかける':!show?(prediction?'予想　'+prediction:'予想を選ぼう'):!Object.keys(loads).length?'おもりをかけよう':!sign?'つり合った！':sign>0?'左が下がる':'右が下がる';
      get('state').classList.toggle('lv-balanced',show&&!sign&&totals[0]>0);
      get('products').innerHTML=!show?'手をはなして確かめよう':terms.map((t,i)=>`<div>${i?'右':'左'}　${t.join(' ＋ ')||'0'} ＝ <b>${totals[i]}</b></div>`).join('');
      toolbar();
      if(classroom)root.querySelectorAll('[data-condition]').forEach(b=>b.setAttribute('aria-pressed',String(settings[b.dataset.condition]===+b.value)));
      if(!inFrame||immediate||!show||reduced||target===angle){angle=target;draw();return}
      const initialAngle=angle,start=performance.now();
      function animate(now){
        const t=!inFrame?1:Math.min(1,Math.max(0,(now-start)/420));
        angle=initialAngle+(target-initialAngle)*(.5-.5*Math.cos(t*Math.PI));
        draw();if(t<1)animation=requestAnimationFrame(animate);
      }
      animation=requestAnimationFrame(animate);
    }
    function commit(next){
      if(slots.some(d=>loads[d]!==next[d])){
        undo.push(loads);if(undo.length>40)undo.shift();
        loads=next;clearTrial();
      }
      render();
    }
    function apply(d){
      const next={...loads};
      const list=loads[d]||[];
      if(selected&&list.length>=12){get('state').textContent=name(d)+' は12個までです';return}
      if(selected)next[d]=[...list,selected];
      else if(list.length>1)next[d]=list.slice(0,-1);
      else delete next[d];
      commit(next);
    }
    function point(e){
      const r=stage.getBoundingClientRect();
      return [((e.clientX-r.left)*50/r.width-25)/scale,(14-(e.clientY-r.top)*28/r.height)/scale-offset];
    }
    const slot=x=>Math.max(-6,Math.min(6,Math.round(x/3.5)));
    stage.onpointerdown=e=>{
      if(drag||e.button!==0||!e.target.classList.contains('lv-grip'))return;
      const [,y]=point(e),from=Number(e.target.dataset.slot);
      if(classroom&&(!loads[from]||classroom.lock.includes(side(from))))return;
      const top=3+3.5*from*Math.sin(angle);
      drag={id:e.pointerId,from,to:from,base:loads,x:e.clientX,moved:false,tap:y>=top-1.6};
      stage.setPointerCapture(e.pointerId);
    };
    stage.onpointermove=e=>{
      if(!drag||drag.id!==e.pointerId||!drag.base[drag.from])return;
      if(!drag.moved&&Math.abs(e.clientX-drag.x)<4)return;
      const to=slot(point(e)[0])||drag.from;
      if(classroom&&(to*drag.from<=0||Math.abs(to)>4))return;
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
      if(classroom){
        if(moved)start({...settings,[side(from)]:Math.abs(+Object.keys(next).find(k=>Number(k)*from>0))*5});
        else render();
        return;
      }
      if(moved)return commit(next);
      if(tap||!selected)apply(from);
      else{selected=loads[from].at(-1);toolbar()}
    }
    stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=release;
    root.querySelectorAll('[data-hole]').forEach(b=>b.onclick=()=>apply(Number(b.dataset.hole)));
    root.querySelectorAll('[data-mass]').forEach(b=>b.onclick=()=>{selected=Number(b.dataset.mass);toolbar()});
    function clearTrial(){
      lesson?.reset();
      prediction='';revealed=false;get('feedback').textContent='';
    }
    get('free').onclick=()=>{
      free=!free;clearTrial();
      get('free').textContent=free?'予想して試す':'自由に動かす';
      render(false,true);
    };
    root.querySelectorAll('[data-lv-guess]').forEach(b=>b.onclick=()=>{
      clearTrial();prediction=b.dataset.lvGuess;render(false,true);
      root.querySelectorAll('[data-lv-guess]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
      get('run').disabled=!Object.keys(loads).length;
    });
    get('run').onclick=()=>{
      if(free||revealed||!prediction||drag||!Object.keys(loads).length)return;
      revealed=true;
      lesson?.done();
      render();
      const right=prediction===get('state').textContent||prediction==='つり合う'&&!evaluate(loads).sign;
      get('feedback').textContent='予想　'+prediction+'　'+(right?'予想どおり':'予想とちがった');
      record('lever',{loads},prediction,get('state').textContent);
      get('run').disabled=true;
    };
    get('remove').onclick=()=>{selected=0;toolbar()};
    get('undo').onclick=()=>{if(undo.length){loads=undo.pop();clearTrial();render()}};
    get('clear').onclick=()=>{selected=selected||10;commit({})};
    get('formal').onclick=()=>formal(core.defaults('lever'));
    get('zoom').onclick=()=>{wide=!wide;draw()};
    get('reset').onclick=()=>{challenge=0;wide=false;selected=10;commit(initial())};
    get('new').onclick=()=>{get('why').open=false;selected=10;commit(Object.fromEntries(Object.entries(tasks[challenge++%tasks.length]).map(([d,m])=>[d,[m]])))};
    if(classroom)start(classroom.conditions);
    try{model=window.makeLever3D?.(canvas,fallback)}catch{}
    if(!model)fallback();
    const watch=new IntersectionObserver(entries=>{inFrame=entries.at(-1).isIntersecting});
    watch.observe(stage);
    const monitor=new ResizeObserver(draw);monitor.observe(stage);
    render(false,true);
    return {redraw:draw,dispose(){watch.disconnect();monitor.disconnect();cancelAnimationFrame(animation);model?.dispose()}};
  }
  return {mount};
})();
