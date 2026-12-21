const LabBench={
 mount(root,core,reduced){
  const labs={
    pulley:['滑車','ひもを引くと？','赤い取っ手を上下に引こう','引く力','N',4],
    buoyancy:['浮力','手をはなすと？','箱を水にしずめよう','浮力','N',3.1],
    reflection:['反射','光はどこへ進む？','黄色い光源を動かそう','反射角','°',90],
    refraction:['屈折','光はどう曲がる？','黄色い光源を動かそう','屈折角','°',90],
    lens:['凸レンズ','像はどこにできる？','黄色い矢印とピンクの予想線を動かそう','レンズから像まで','cm',30],
    rgb:['光の色','重ねると何色？','R・G・Bを中央の丸に重ねよう','中央の色','',7]
  };
  const get=id=>root.querySelector('#bx-'+id);
  root.innerHTML=`<div class="bx-tabs">${Object.entries(labs).map(([id,l])=>`<button data-lab3="${id}">${l[0]}</button>`).join('')}</div>
  <section>
    <div class="lv-scene">
      <div class="sw-caption"><b id="bx-name"></b><span id="bx-kind">3D</span></div>
      <div id="bx-stage"><canvas id="bx-canvas"></canvas><canvas id="bx-plan" hidden></canvas><div id="bx-labels"></div></div>
      <div id="bx-tip" class="lv-tip"></div>
    </div>
    <div class="sw-controls">
      <h1 id="bx-title"></h1><div id="bx-fields"></div>
      <label for="bx-pin" id="bx-guess"></label>
      <input type="range" id="bx-pin" min="0">
      <button id="bx-run">確かめる</button>
      <p id="bx-result" role="status"></p>
      <details hidden id="bx-record"><summary>くらべた記録</summary><div id="bx-log"></div></details>
    </div>
  </section>
  <details><summary>おとなの方へ</summary><p id="bx-note"></p></details>`;
  const stage=get('stage'),canvas=get('canvas'),pin=get('pin');
  let model,id,c,lab,result,shown=false,frame,progress=0,items,labels,drag;
  const logs={};
  const silver='#d1e5ef',gold='#ffc342',cyan='#49e4fc',red='#ff694c',dark='#193650';
  const rad=a=>a*Math.PI/180;
  const fmt=x=>Number(x.toFixed(3));
  function shape(kind,x,y,z,width,height,depth,color,a=0,glow=false){
    items.push({kind,x,y,z,width,height,depth,color,a,glow});
  }
  const box=(x,y,w,h,color,z=0)=>shape('box',x,y,z,w,h,.5,color);
  const disc=(x,y,r,color,z=1)=>shape('disc',x,y,z,2*r,2*r,.55,color);
  function line(x,y,X,Y,color,w=.19,z=3,glow=false){
    shape('rod',(x+X)/2,(y+Y)/2,z,Math.hypot(X-x,Y-y),w,w,color,Math.atan2(Y-y,X-x),glow);
  }
  function arrow(x,y,X,Y,color,width=.23){
    line(x,y,X,Y,color,width,color===cyan?4.3:4,true);
    const a=Math.atan2(Y-y,X-x);
    for(const b of [a-.5,a+.5])line(X,Y,X-Math.cos(b),Y-Math.sin(b),color,width,4,true);
  }
  function label(x,y,t,tone='white'){
    labels.push(`<span style="left:${(x+18)/36*100}%;top:${(15-y)/30*100}%;color:${tone}">${t}</span>`);
  }
  function plan(){
    const p=get('plan');p.width=1080;p.height=900;
    const g=p.getContext('2d');g.translate(540,450);g.scale(30,-30);
    for(const o of [...items].sort((a,b)=>a.z-b.z)){
      g.save();g.translate(o.x,o.y);g.rotate(o.a);g.fillStyle=o.color;
      if(o.kind==='spot')g.globalCompositeOperation='lighter';
      if(o.kind==='lens'){
        g.beginPath();g.ellipse(0,0,o.width/2,o.height/2,0,0,2*Math.PI);g.fill();
      }else if(['disc','ball','spot'].includes(o.kind)){
        g.beginPath();g.arc(0,0,o.width/2,0,Math.PI*2);g.fill();
      }else g.fillRect(-o.width/2,-o.height/2,o.width,o.height);
      g.restore();
    }
  }
  function wheel(x,y,t){
    disc(x,y,2.5,silver);disc(x,y,2.15,'#327ca5',1.4);
    for(let i=0;i<4;i++){
      const b=i*Math.PI/2+t;
      line(x,y,x+1.96*Math.cos(b),y+1.96*Math.sin(b),silver,.34,2);
    }
    disc(x,y,.53,dark,2.45);
  }
  function arc(x,y,r,a,b,color,z=3){
    for(let k=0;k<24;k++){
      const f=a+(b-a)*k/24,g=a+(b-a)*(k+1)/24;
      line(x+r*Math.cos(f),y+r*Math.sin(f),x+r*Math.cos(g),y+r*Math.sin(g),color,.22,z,true);
    }
  }
  function pulley(){
    const mov=c.type==='movable',rise=c.height*.35,end=6-rise*result.strands;
    const x=mov?-1:1.5,y=-5+rise;
    box(0,13.6,26,.8,silver);
    box(4,11.5,.48,4,silver);wheel(4,10,-rise*result.strands/2.5);
    arc(4,10,2.5,0,Math.PI,gold);
    line(1.5,10,1.5,y,gold,.24);
    if(mov){
      line(-3.5,13.5,-3.5,y,gold,.24);
      wheel(-1,y,rise/2.5);arc(-1,y,2.5,Math.PI,2*Math.PI,gold);
    }
    line(x,y,x,y-3.55,silver,.24,3.5);
    box(x,y-5,4.5,3,'#168ed6',2);
    label(x,y-5,c.mass+'g');
    line(6.5,10,6.5,end,gold,.24);
    box(6.5,end,4.6,1.2,red,2);
    arrow(10,6,10,end,red);
    label(12.7,(6+end)/2,result.distance+'cm');
    label(-9,y-5,'↑ '+c.height+'cm',cyan);
    for(let d=0;d<=20;d+=5)line(-14,-10+d*.35,-12.7,-10+d*.35,d===c.height?cyan:silver,.12);
    line(-14,-10,-14,-3,silver,.12);
    label(-9,10,mov?'支える糸 2本':'支える糸 1本');
  }
  function water(){
    const L=8*Math.cbrt(c.volume/200);
    const held=1+L*(.5-c.immersed/100);
    const final=result.freeFraction!=null?1+L*(.5-result.freeFraction):result.objectDensity>c.density?-12+L/2:1-L/2;
    const y=held+(final-held)*progress;
    box(0,-5.5,30,13,c.density===1?'#136197':'#176b78',-6);
    box(0,-12.4,31,.8,silver);
    for(const x of [-15,15])box(x,-1,.5,22,silver);
    shape('box',0,y,0,L,L,L,'#ffab39');
    const sub=Math.max(0,Math.min(L,1-y+L/2));
    if(sub>.001)box(0,y-L/2+sub/2,L,sub,'#bf772a',5);
    line(-15,1,15,1,cyan,.16,6,true);
    label(0,y+(y>1?1:-1),c.mass+'g',dark);
    label(-10,-9,c.density===1?'水':'食塩水');
    if(!shown){
      arrow(-7,y,-7,y+result.value*2,cyan);
      arrow(7,y,7,y-result.weight*2,red);
      label(-10.6,y+1,'浮力',cyan);label(10.6,y-1,'重力','#ffb7ae');
    }else label(0,11,result.freeFraction!=null?'浮く':result.objectDensity>c.density?'沈む':'水中でつり合う',gold);
  }
  function optics(){
    const mirror=id==='reflection',side=mirror?1:-1,a=rad(c.angle),b=rad(result.value);
    if(!mirror)box(0,-7.5,36,15,c.medium==='water'?'#0f6490':'#526c89',-3);
    box(0,-.23,35,.46,silver,-1);
    label(-13,-3,mirror?'鏡':c.medium==='water'?'水':'ガラス');
    label(-13,12,'空気');
    for(let k=-13;k<=13;k+=2)line(0,k,0,k+.9,silver,.08,1);
    label(0,13.8,'法線');
    for(let i=-75;i<=75;i+=15){
      const t=rad(i),dir=i>0?side:1;
      line(8*Math.sin(t),dir*8*Math.cos(t),8.6*Math.sin(t),dir*8.6*Math.cos(t),silver,.11);
    }
    const x=-12*Math.sin(a),y=12*Math.cos(a);
    shape('ball',x,y,3,2.7,2.7,2.7,gold);
    arrow(x,y,0,0,gold);
    arc(0,0,4,Math.PI/2,Math.PI/2+a,gold);
    label(-12,9,'入射 '+c.angle+'°',gold);
    const pred=rad(+pin.value);
    for(let k=1;k<13;k+=1.3)line(k*Math.sin(pred),side*k*Math.cos(pred),(k+.7)*Math.sin(pred),side*(k+.7)*Math.cos(pred),'#ed9ee9',.15,3,true);
    if(shown){
      arrow(0,0,12*Math.sin(b),side*12*Math.cos(b),cyan,mirror&&b===0?.11:.23);
      arc(0,0,5,side*Math.PI/2,side*(Math.PI/2-b),cyan);
      label(12,side*10,(mirror?'反射 ':'屈折 ')+Number(result.value.toFixed(1))+'°',cyan);
    }
  }
  // A thin lens is fixed at x=0. One centimetre is half a scene unit.
  function lens(){
    const u=c.distance/2,f=c.focal/2,v=result.value/2,h=4.5,H=-h*result.magnification;
    line(-17,0,17,0,silver,.09,-1);
    for(let x=-15;x<=15;x+=2.5)line(x,-.25,x,.25,silver,.09);
    shape('lens',0,0,0,1.8,15,1.8,'#78d8f4');
    label(0,9,'凸レンズ');
    for(const x of [-f,f]){
      disc(x,0,.29,gold,3);label(x,-1.45,'F',gold);
    }
    arrow(-u,0,-u,h,gold,.45);
    label(-u,h+2,'物体',gold);
    label(-10,-8,c.distance+' cm',gold);
    line(-u,-6.5,0,-6.5,gold,.1);
    for(const x of [-u,0])line(x,-7,x,-6,gold,.12);
    const x=Number(pin.value)/2;
    for(let y=-10;y<6;y+=1.15)line(x,y,x,y+.68,'#ffa3f3',.15,3,true);
    label(Math.min(x,13),7,'予想','#ffb1ee');
    if(shown){
      // A ray parallel to the axis passes F. A central ray goes straight.
      line(-u,h,0,h,'#ffb363',.15,2,true);
      line(0,h,v,H,'#ffb363',.15,2,true);
      line(-u,h,v,H,'#eeffff',.14,2,true);
      arrow(v,0,v,H,cyan,.36);
      label(Math.min(v,13),H-1.8,'像',cyan);
    }
    label(0,-13,'太陽をレンズで見ない・光を集めない',gold);
  }
  const channels=['red','green','blue'],colors=['#ff0000','#00ff00','#0000ff'],letters=['R','G','B'];
  const home=[[-11,4],[11,4],[0,-9]],joined=[[-3,2],[3,2],[0,-3]];
  let spots=[];
  function rgb(){
    shape('box',0,0,-2,36,30,.2,'#000000',0,true);
    spots.forEach(([x,y],i)=>{
      shape('spot',x,y,0,11,11,.1,colors[i],0,true);
      const a=Math.atan2(joined[i][1],joined[i][0]);
      const tx=x+4.6*Math.cos(a),ty=y+4.6*Math.sin(a);
      disc(tx,ty,1.12,dark,2);
      label(tx,ty,letters[i]);
    });
    for(let i=0;i<8;i++)arc(0,0,1.3,i*Math.PI/4,i*Math.PI/4+.42,'#888888',3);
    label(0,12.5,'中央の丸で色を調べよう');
  }
  function draw(){
    if(!stage.clientWidth)return;
    items=[];labels=[];
    if(id==='pulley')pulley();else if(id==='buoyancy')water();else if(id==='lens')lens();else if(id==='rgb')rgb();else optics();
    get('labels').innerHTML=labels.join('');
    if(model)model.draw(items);else plan();
  }
  function reset(){
    cancelAnimationFrame(frame);shown=false;progress=0;
    result=core.calculate(id,c);get('run').disabled=false;
    get('result').textContent='';
    get('guess').textContent=lab[3]+'の予想　'+pin.value+' '+lab[4];
    root.querySelectorAll('[data-bx]').forEach(el=>el.setAttribute('aria-pressed',String(String(c[el.dataset.bx])===el.dataset.val)));
    draw();
  }
  function select(key){
    id=key;lab=labs[id];c=core.defaults(id);drag=null;
    const ex=core.experiments[id];
    if(id==='rgb'){
      c={red:0,green:0,blue:0};spots=home.map(v=>v.slice());
    }
    pin.hidden=get('guess').hidden=id==='rgb';
    get('fields').classList.toggle('bx-rgb',id==='rgb');
    get('name').textContent=lab[0];get('title').textContent=lab[1];get('tip').textContent=lab[2];
    get('run').textContent=id==='buoyancy'?'手をはなす':'確かめる';
    get('note').textContent=ex.advanced+' '+ex.assumption+(id==='pulley'?' 動滑車では引く向きを変える定滑車も使います。':id==='buoyancy'?' 水位は一定。動きは静止位置までの模式表示です。浮力の数値は手をはなす前のものです。':id==='rgb'?' 赤・緑・青の光を中央の丸に入れたときの色を調べます。':id==='lens'?' Fは焦点です。黄色い矢印の先から出た光が集まる位置に、上下が逆の像ができます。':' 角度は法線から測ります。ピンクの点線は予想です。');
    get('fields').innerHTML=ex.variables.map(v=>`<b>${v.name}</b><div class="bx-choices">${v.values.map((x,n)=>`<button data-bx="${v.id}" data-val="${x}">${id==='rgb'?(x?'中央に重ねる':'外に戻す'):v.labels?.[n]||x+v.unit}</button>`).join('')}</div>`).join('');
    root.querySelectorAll('[data-bx]').forEach(b=>b.onclick=()=>{
      c[b.dataset.bx]=typeof c[b.dataset.bx]==='string'?b.dataset.val:Number(b.dataset.val);
      if(id==='rgb'){
        const i=channels.indexOf(b.dataset.bx);
        spots[i]=(c[b.dataset.bx]?joined:home)[i].slice();
      }
      reset();
    });
    root.querySelectorAll('[data-lab3]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lab3===id)));
    pin.max=lab[5];pin.min=id==='lens'?1:0;pin.step=lab[4]==='°'?1:.1;pin.value=id==='lens'?12:lab[4]==='°'?30:1;
    logs[id]??=[];history();reset();
  }
  function history(){
    get('record').hidden=!logs[id].length;
    get('log').innerHTML=logs[id].join('<br>');
  }
  get('run').onclick=()=>{
    shown=true;get('run').disabled=true;
    const answer=id==='rgb'?result.color:fmt(result.value)+' '+lab[4];
    const extra=id==='lens'?'　上下が逆・大きさは約'+fmt(result.magnification)+'倍':id==='buoyancy'?'　→ '+result.freeState:id==='pulley'?'　引く距離 '+result.distance+' cm':'';
    get('result').textContent=(id==='buoyancy'?'はなす前の':'')+lab[3]+' '+answer+extra;
    const row=id==='rgb'?channels.map((ch,i)=>c[ch]?letters[i]:'').join('')||'なし':core.experiments[id].variables.map(v=>v.labels?.[v.values.indexOf(c[v.id])]||c[v.id]+v.unit).join('・');
    logs[id].unshift(row+' → '+answer);logs[id].length=Math.min(6,logs[id].length);history();
    const start=performance.now();
    function animate(now){
      progress=reduced||id!=='buoyancy'?1:Math.max(0,Math.min(1,(now-start)/700));
      draw();if(progress<1)frame=requestAnimationFrame(animate);
    }
    animate(start);
  };
  function point(e){
    const r=stage.getBoundingClientRect();return [(e.clientX-r.left)/r.width*36-18,15-(e.clientY-r.top)/r.height*30];
  }
  stage.onpointerdown=e=>{
    if(drag||e.button!==0)return;
    const [x,y]=point(e);
    drag={id:e.pointerId,y,original:c.immersed};
    if(id==='lens')drag.pin=x>0;
    if(id==='rgb'){
      drag.i=spots.map(([a,b],i)=>[i,Math.hypot(x-a,y-b)]).sort((a,b)=>a[1]-b[1])[0][0];
    }
    stage.setPointerCapture(e.pointerId);
    if(shown&&id==='buoyancy')reset();
  };
  stage.onpointermove=e=>{
    if(e.pointerId!==drag?.id)return;
    const [x,y]=point(e);
    if(id==='rgb'){
      const i=drag.i;
      const dx=Math.max(-12,Math.min(12,x)),dy=Math.max(-9,Math.min(9,y));
      spots[i]=[dx,dy];
      c[channels[i]]=Number(Math.hypot(dx,dy)<=5.5);
      reset();return;
    }
    if(id==='lens'&&drag.pin){pin.value=(2*x).toFixed(1);reset();return}
    const key=id==='lens'?'distance':id==='pulley'?'height':id==='buoyancy'?'immersed':'angle';
    const n=id==='lens'?-2*x:id==='pulley'?(6-y)/(.35*result.strands):id==='buoyancy'?drag.original+(drag.y-y)*100/(8*Math.cbrt(c.volume/200)):Math.atan2(Math.max(0,-x),Math.max(0,y))*180/Math.PI;
    const target=core.experiments[id].variables.find(v=>v.id===key).values.reduce((best,v)=>Math.abs(n-v)<Math.abs(n-best)?v:best);
    if(c[key]!==target){
      const follow=shown&&id==='lens';
      c[key]=target;reset();
      if(follow){
        shown=true;
        get('result').textContent='像まで '+fmt(result.value)+' cm　上下が逆・大きさは約'+fmt(result.magnification)+'倍';
        draw();
      }
    }
  };
  stage.onlostpointercapture=()=>{
    if(drag&&id==='rgb'){
      const i=drag.i;
      spots[i]=(c[channels[i]]?joined:home)[i].slice();
      draw();
    }
    drag=null;
  };
  function fallback(){
    canvas.hidden=true;get('plan').hidden=false;get('kind').textContent='2D';
    model?.dispose();model=null;if(id)draw();
  }
  try{model=window.createBench?.(canvas,fallback)}catch{}
  if(!model)fallback();
  pin.oninput=reset;
  root.querySelectorAll('[data-lab3]').forEach(b=>b.onclick=()=>select(b.dataset.lab3));
  select('pulley');
  const observer=new ResizeObserver(draw);observer.observe(stage);
  return {redraw:draw,dispose(){observer.disconnect();cancelAnimationFrame(frame);model?.dispose()}};
 }
};
