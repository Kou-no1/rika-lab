const LabBench={
 mount(root,core,reduced,playTone,stopTone,record){
  const labs={
    pulley:['滑車','ひもを引くと？','赤い取っ手を上下に引こう','引く力','N',4],
    buoyancy:['浮力','手をはなすと？','箱を水にしずめよう','浮力','N',3.1],
    reflection:['反射','光はどこへ進む？','黄色い光源を動かそう','反射角','°',90],
    refraction:['屈折','光はどう曲がる？','黄色い光源を動かそう','屈折角','°',90],
    lens:['凸レンズ','像はどこにできる？','黄色い矢印とピンクの予想線を動かそう','レンズから像まで','cm',30],
    rgb:['光の色','重ねると何色？','R・G・Bを中央の丸に重ねよう','中央の色','',7],
    dissolution:['物の溶け方','何 g とける？','黄色い皿をビーカーへ運ぼう。粒の数はイメージだよ','とけた量','g',100],
    sound:['音の振動','同じ時間に何回ふるえる？','波形をドラッグしよう。音はボタンを押したときだけ鳴るよ','約9.09ミリ秒間の振動','回',8],
    conduction:['熱の伝わり方','この場所は何度？','温度計を左右に動かそう。材料を変えて熱の流れもくらべよう','温度','℃',40],
    filtration:['ろ過','砂は何 g 残る？','砂と食塩水の容器をろうとの上へ運ぼう。粒と目の大きさは模式図だよ','残った砂','g',20],
    recrystal:['再結晶','結晶は何 g 出る？','温度を変えて「確かめる」を押そう。粒の数や形はイメージだよ','結晶の量','g',93],
    density:['密度','浮くかな？ 沈むかな？','黄色のブロックを水へ運ぼう。密度は質量を体積で割った値だよ','密度','g/cm³',16],
    friction:['摩擦','引く力はどれくらい？','黄色の箱を右に引こう。一定の速さで動かすときの力を調べるよ','引く力','N',2,.01],
    echo:['反響','何秒で音がもどる？','壁を左右に動かそう。音の往復をゆっくり表示するよ','往復時間','秒',.5,.001],
    compression:['空気の圧縮','押すと圧力は？','ピストンを左右に動かそう。温度は一定だよ','絶対圧','kPa',210,1],
    gasexpand:['空気の体積','温めるとふくらむ？','温度計を上下に動かそう。圧力は一定だよ','空気の体積','mL',220,1],
    condensation:['結露','コップに水滴がつく？','温度計でコップの表面温度を変えよう','水滴','',1,1,['つかない','つく']],
    cloud:['雲のでき方','雲ができ始める？','空気のかたまりを上へ。雲ができ始めた高さで止まるよ','雲','',1,1,['できない','でき始める']],
    convection:['水の対流','下の水は上がる？','上下の水をそれぞれ左右になぞって温度を変えよう','下からの対流','',1,1,['起きにくい','起きやすい']],
    heatmix:['水を混ぜる','混ぜたら何度？','左右の容器の水面を上下に動かし、水の量を変えよう','混ぜた温度','℃',40,.1],
    melting:['氷がとける','氷は何 g とける？','下のつまみで0℃の氷に与える熱量を変えよう','とける量','g',100,1],
    reactionheat:['発熱と吸熱','周りの水は何度？','熱の矢印を外か内に動かそう。最初の水は20℃だよ','周りの水温','℃',30,.1],
    circuit:['電気回路','どれだけ電流が流れる？','黄色のスイッチを上下に動かそう。矢印は電流の向きだよ','回路全体の電流','A',.6,.005],
    chemicalcell:['化学電池','電子は何個移動する？','上の導線を上下に動かし、イオンの通り道も変えてみよう','移動する電子','個',8,1],
    ph:['水溶液の性質','BTB液は何色に？','スポイトを調べたい試料の上に動かそう。値は一例だよ','BTB液の色','',2,1,['黄','緑付近','青']],
    masschange:['質量保存','気体が出ると軽くなる？','黄色の枠の右端を動かし、質量を数える範囲を変えよう','範囲内の質量','g',100,1]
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
    if(shown)arrow(10,6,10,end,red);
    if(shown)label(12.7,(6+end)/2,result.distance+'cm');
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
    if(shown){
      arrow(-7,y,-7,y+result.value*2,cyan);
      arrow(7,y,7,y-result.weight*2,red);
      label(-10.6,y+1,'浮力',cyan);label(10.6,y-1,'重力','#ffb7ae');
    }
    if(shown)label(0,11,result.freeFraction!=null?'浮く':result.objectDensity>c.density?'沈む':'水中でつり合う',gold);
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
    if(chosen)for(let k=1;k<13;k+=1.3)line(k*Math.sin(pred),side*k*Math.cos(pred),(k+.7)*Math.sin(pred),side*(k+.7)*Math.cos(pred),'#ed9ee9',.15,3,true);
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
      if(shown)shape('spot',x,y,0,11,11,.1,colors[i],0,true);
      else shape('disc',x,y,0,3.6,3.6,.2,colors[i],0,true);
      const a=Math.atan2(joined[i][1],joined[i][0]);
      const tx=x+(shown?4.6:0)*Math.cos(a),ty=y+(shown?4.6:0)*Math.sin(a);
      disc(tx,ty,1.12,dark,2);
      label(tx,ty,letters[i]);
    });
    for(let i=0;i<8;i++)arc(0,0,1.3,i*Math.PI/4,i*Math.PI/4+.42,'#888888',3);
    label(0,12.5,'中央の丸で色を調べよう');
  }
  let probe=50;
  const clip=(n,min,max)=>Math.min(max,Math.max(min,n));
  const hotWidth=()=>c.length*1.3;
  const temperature=()=>20+c.delta*(1-probe/100);
  function dissolve(){
    const level=c.water*.065;
    box(0,-10+level/2,15,level,'#2185ba');
    line(-7.5,-10+level,7.5,-10+level,cyan);
    for(const x of [-7.8,7.8])line(x,-10,x,5,silver,.42);
    line(-7.9,-10,7.9,-10,silver,.42);
    for(let n=1;n<=4;n++)line(-7.7,-10+n*3.25,-6.2,-10+n*3.25,silver);
    label(0,-12.4,'水 '+c.water+' g ・ '+c.temperature+' ℃',cyan);
    const x=drag?.x??-10,y=drag?.sy??8;
    if(!shown){
      box(x,y,5,1.1,gold,4);
      shape('ball',x,y+.7,3,4.4,1+c.added*.02,2,'#ffffff');
      label(x,y+3,c.added+' g',gold);
      label(5,10,'皿を水へ ↓');
    }else{
      const count=Math.ceil(result.residue*.8);
      for(let i=0;i<count;i++){
        const t=clip(progress*1.5-(i%6)*.1,0,1);
        shape('ball',(i%20-9.5)*.66*t,4-(13.45-Math.floor(i/20)*.52)*t,4,.58,.58,.58,'#ffffff');
      }
      if(progress<1)for(let i=0;i<16;i++){
        const t=(progress+.04*i)%1;
        disc(4*Math.sin(i*13)*t,4-12*t,.24*(1-progress),'#ffffff',4);
      }
      label(0,10,'とけた量　'+fmt(result.value)+' g',cyan);
      label(0,6.9,'とけ残り　'+fmt(result.residue)+' g',gold);
    }
  }
  function sound(){
    const waves=c.frequency/110,A=2.1*c.amplitude;
    label(0,12,'横に動かすと音の高さが変わる');
    label(0,9,'上下で音の大きさを変えよう',gold);
    for(let i=0;i<=8;i++)line(-14+i*3.5,-7,-14+i*3.5,7,'#35617b',.09,0);
    line(-14,0,14,0,silver,.1,1);
    const wave=t=>A*Math.sin(2*Math.PI*t*waves);
    if(shown)for(let i=0;i<160;i++)line(-14+i*.175,wave(i/160),-14+(i+1)*.175,wave((i+1)/160),cyan,.18,2,true);
    const t=shown?progress:.5;
    line(-14+28*t,-7,-14+28*t,7,gold,.13,3);
    shape('ball',-14+28*t,wave(t),4,1.5,1.5,1.5,gold);
    label(0,-9,'時間 →　約 9.09 ミリ秒分');
    label(0,-12,shown?'振動 '+waves+' 回 ・ スロー表示':'黄色の丸を動かそう',gold);
  }
  function heat(){
    const w=hotWidth(),h=2*Math.sqrt(c.area),x=w*(probe/100-.5);
    const colors={wood:'#d9a574',steel:'#8da6b2',aluminum:'#dceaf7',copper:'#ee9259'};
    line(-w/2,0,w/2,0,colors[c.material],h,0);
    for(const s of [-1,1]){
      box(s*(w/2+1),0,2,7,s<0?red:cyan,2);
      label(s*12,-6,(s<0?20+c.delta:20)+' ℃',s<0?'#ffa58b':cyan);
    }
    if(shown)for(let i=0;i<48;i++){
      const f=c.delta/20*(1-i/47);
      box(w*((i+.5)/48-.5),0,w/48+.02,h*.36,'rgb('+Math.round(55+200*f)+','+Math.round(206-111*f)+','+Math.round(255-182*f)+')',3);
    }
    line(x,0,x,6,silver,.45,4);
    disc(x,0,.6,gold,5);disc(x,6,1.15,gold,5);
    label(0,11,shown?'温度計　'+fmt(temperature())+' ℃':'黄色の温度計を動かそう',gold);
    label(0,-9,'左から '+fmt(probe*c.length/100)+' cm ／ 全長 '+c.length+' cm');
    label(0,-12,'両端の温度を保ち、十分に待ったよ',cyan);
  }
  function vessel(x,y,w,h,fill){
    if(fill>0){
      box(x,y+fill/2,w,fill,'#217fb3',0);
      line(x-w/2,y+fill,x+w/2,y+fill,cyan,.16,1);
    }
    for(const side of [-1,1])line(x+side*w/2,y,x+side*w/2,y+h,silver,.3,2);
    line(x-w/2,y,x+w/2,y,silver,.35,2);
  }
  function filterLab(){
    const t=progress;
    vessel(3,-10,13,8,6*t);
    for(const s of [-1,1])line(3+8*s,5,3+s,-.4,silver,.35);
    box(3,-.9,1.7,1.4,silver);
    const gap=c.filter===1?1.7:c.filter===.5?.85:.35;
    for(let x=-2;x<=8;x+=gap)box(x,3,.26,.8,gold,3);
    line(-2,3,8,3,gold,.13);
    label(3,-12.5,shown?'下に出た砂 '+result.passed+' g':'下のビーカー',cyan);
    if(!shown){
      const x=drag?.x??-11,y=drag?.sy??7;
      if(!drag)label(4,12,'食塩水と砂を注ごう');
      vessel(x,y-3,6,6,4);
      for(let i=0;i<c.sand;i++)disc(x+(i%5-2),y-2.5+Math.floor(i/5)*.59,.26,gold,4);
      label(x,y+4.6,c.sand+' g の砂',gold);
      if(!drag)label(4,7,'↓ ここへ');
    }else{
      if(t<1)line(3,11,3,-9+t*6,cyan,.55,2);
      for(let i=0;i<c.sand;i++){
        const u=clip(1.6*t-i*.027,0,1),r=.17+.21*c.grain;
        const end=result.passed?-9.4:3.65;
        const spread=result.passed?1.6:1.25;
        disc(3+(i%5-2)*spread*(result.passed?clip((u-.6)*2.5,0,1):u),10+(end+Math.floor(i/5)*r*2-10)*u,r,gold,4);
      }
      label(3,12,'残った砂 '+result.value+' g',gold);
      label(3,9,'食塩 10 g は水と通る');
    }
  }
  function crystals(){
    const level=3+c.water*.053;
    vessel(-4,-10,16,16,level);
    line(10,-7,10,7,silver,.55);
    for(const n of [20,40,60]){
      const y=(n-40)*.35;
      line(9,y,11,y,silver);
      label(14,y,n+'℃');
    }
    disc(10,(c.finalTemp-40)*.35,1.3,gold,4);
    label(-4,12,'60℃で限度までとかしたよ');
    label(-4,9,'はじめに '+fmt(result.initial)+' g',cyan);
    label(0,-12.4,shown?'出てきた結晶 '+fmt(result.value)+' g':'黄色のつまみで温度を選ぼう',gold);
    if(shown&&progress>0){
      const count=Math.ceil(result.value*1.4);
      for(let i=0;i<count;i++){
        const a=clip(progress*1.7-(i%8)*.095,0,1);
        if(!a)continue;
        const x=-11+(i*7%17)*.88,y=-9.45+Math.floor(i/17)*.8;
        shape('box',x,y+(-10+level-y)*(1-a),3,.62*a,.62*a,.62*a,'#fffada',c.solute==='salt'?0:.785);
      }
    }
  }
  const size=()=>5*Math.cbrt(c.volume/100);
  function density(){
    const d=size(),ratio=result.value,t=progress;
    const end=ratio>1?-10+d/2:ratio===1?-4:2+d*(.5-ratio);
    const x=shown?5:drag?.x??-10,y=shown?7+(end-7)*t:drag?.sy??5;
    vessel(5,-10,16,15,12);
    shape('box',x,y,5,d,d,d,gold,.0);
    line(-3,2,13,2,cyan,.16,9,true);
    label(x,y,c.mass+' g',dark);
    label(0,12,c.volume+' cm³ のブロック');
    label(0,-12.4,'水の密度を 1 g/cm³ とする',cyan);
    if(!shown&&!drag)label(5,7,'水へ ↓');
    if(shown&&t===1)label(4,8,ratio<1?'浮く':ratio>1?'沈む':'水中で止まる',gold);
  }
  // Every position maps to an existing, selectable model condition.
  const values=k=>core.experiments[id].variables.find(v=>v.id===k).values;
  function nearest(k,n){
    return values(k).reduce((a,b)=>Math.abs(b-n)<Math.abs(a-n)?b:a);
  }
  const experiments39={
    friction(x){slide=clip(x,-11,7)},
    echo(x){c.distance=nearest('distance',(x+12)/.32)},
    compression(x){c.volume=nearest('volume',(x+14)/.75)},
    gasexpand(x,y){c.temperature=nearest('temperature',25+2*y)},
    condensation(x,y){c.surface=nearest('surface',17.5+1.5*y)},
    cloud(x,y){c.altitude=nearest('altitude',(y+9)*80)},
    convection(x){const key=drag.y>0?'top':'bottom';c[key]=nearest(key,25+x*1.5)},
    heatmix(x,y){const key=drag.x0<0?'warmMass':'coolMass';c[key]=nearest(key,(y+2)*25)},
    melting(x){c.energy=values('energy')[clip(Math.round((x+12)/4.8),0,5)]},
    reactionheat(x){c.process=Math.abs(x)>6?'exo':'endo'},
    circuit(x,y){c.closed=y<8},
    chemicalcell(x,y){if(drag.y>4)c.wire=y<8?'closed':'open';else c.ionpath=y<1?'present':'absent'},
    ph(x){c.sample=values('sample')[clip(Math.round((x+12)/6),0,4)]},
    masschange(x){c.scope=x>6?'total':'remaining'}
  };
  let slide=-10;
  function bead(x,y,color=gold,d=1.7,z=6){shape('ball',x,y,z,d,d,d,color)}
  const waterColor=t=>t>=40?'#e45446':t>=30?'#f59951':t>=20?'#26abc4':'#3675d2';
  function thermometer(x,y,n){
    line(x,-9,x,9,silver,1,3);
    line(x,-9,x,y,red,.55,4);
    disc(x,-9,1,red,4);bead(x,y,gold,2.2);
    label(x,11,n+'℃',gold);
  }
  function slideBox(){
    const w=c.face==='wide'?7:4,h=28/w;
    const x=shown?Math.max(-9,slide)+(7-Math.max(-9,slide))*progress:slide;
    for(let j=-16;j<=16;j+=1)box(j,-6,.9,.55+c.surface*(j%2===0?2:0),silver);
    line(-16,-5.2,16,-5.2,silver,.3);
    box(x,-5+h/2,w,h,gold,2);
    label(x,-5+h/2,c.mass+' g',dark);
    if(shown){
      const span=2+result.value*3;
      arrow(x,4,x+span,4,cyan);arrow(x,-8,x-span,-8,red);
      label(0,7,'引く力 → '+fmt(result.value)+' N',cyan);
      label(0,-11,'← 摩擦力 '+fmt(result.value)+' N','#ffaf99');
    }else label(0,-10,'箱を右へ →',gold);
    label(0,11,'動摩擦係数 '+c.surface);
  }
  function echoScene(){
    const wall=-12+.32*c.distance;
    box(wall+.65,0,1.3,15,gold);
    for(let j=-6;j<=6;j+=2)box(wall+.65,j,1.3,.12,dark,1);
    box(-14,0,1.6,3,silver);box(-12.6,0,.8,5,cyan);
    label(0,11,'壁まで '+c.distance+' m');
    if(shown){
      const p=1-Math.abs(2*progress-1),x=-12+p*(wall+12);
      for(let i=-2;i<=2;i++)bead(x-.12*i*i,i*.95,progress<.5?gold:cyan,.76);
      label(0,-10,progress<.5?'音が進む →':progress<1?'← はね返る':'もどった！ '+fmt(result.value)+' 秒',cyan);
    }else label(0,-10,'← 壁を動かそう →',gold);
  }
  function piston(){
    const compressed=id==='compression';
    const len=compressed ? .75*c.volume:(shown?c.initialVolume+progress*result.delta:c.initialVolume)*.107;
    const x=-14+len;
    for(const y of [-4,4])line(-14,y,10,y,silver,.36);
    box(-14,0,.6,8,silver);
    box(-14+len/2,0,len,7.6,'#21597d');
    for(let j=0;j<24;j++)bead(-14+len*((j%6+.5)/6),-2.7+Math.floor(j/6)*1.8,cyan,.53);
    box(x,0,.95,7.8,gold,4);box((x+13)/2,0,13-x,1,silver,3);
    if(compressed){
      label(0,10,'空気 '+c.volume+' mL');
      for(const n of values('volume'))line(-14+n*.75,-4,-14+n*.75,-5,silver);
      label(0,-9,shown?'圧力 '+fmt(result.value)+' kPa':'← 押す　引く →',gold);
    }else{
      thermometer(14,(c.temperature-25)/2,c.temperature);
      line(-14+.107*c.initialVolume,-6,-14+.107*c.initialVolume,6,'#ffb8d4',.15,5);
      label(-3,10,'20℃で '+c.initialVolume+' mL');
      label(-3,-10,shown?'体積 '+fmt(result.value)+' mL':'ピンクは最初の位置','#ffb8d4');
    }
  }
  function dewScene(){
    vessel(-3,-8,14,14,9);
    thermometer(12,(c.surface-17.5)/1.5,c.surface);
    label(-4,11,'室温 '+c.air+'℃ ・ 湿度 '+c.humidity+'%');
    if(shown&&result.margin>0)for(let i=0;i<14*progress;i++){
      bead(i%2?4.6:-10.6,4-Math.floor(i/2)*1.7,cyan,.65+(i%3)*.21);
    }
    label(-2,-11,shown?'露点 '+fmt(result.dew)+'℃':'コップの外側を見よう',cyan);
  }
  function cloudScene(){
    const z=shown?result.height*progress:c.altitude,y=-9+z/80;
    box(0,-10.7,32,1,'#69b98c');
    for(const n of values('altitude'))line(-14,-9+n/80,-12,-9+n/80,silver);
    line(-11,-9,-11,-9+c.altitude/80,gold,.24);
    if(shown&&progress===1&&result.saturated){
      for(let i=-3;i<=3;i++)bead(i*1.55,y+(i%2)*.45,'#f4fcff',2.8+progress,3);
    }else bead(0,y,gold,3.8);
    label(0,13,'目標 '+c.altitude+' m');
    label(0,-13,shown&&progress===1?'到達 '+Math.round(z)+' m ・ '+fmt(result.temperature)+'℃':shown?'上昇中 '+Math.round(z)+' m':'空気を上に動かそう ↑',cyan);
  }
  function circulation(){
    vessel(0,-9,24,19,0);
    for(const side of [1,-1]){
      const t=side>0?c.top:c.bottom,y=side*4.5;
      box(0,y,23.6,8.9,waterColor(t));
      line(-10,y,10,y,silver,.15);
      bead((t-25)/1.5,y);
      label(0,y+2,t+'℃');
    }
    label(0,12,'← 冷たく　温かく →');
    if(shown&&result.unstable){
      arrow(-5,-6,-5,6,gold,.5);arrow(5,6,5,-6,cyan,.5);
      bead(-5,-5+9*progress,gold,1.2);bead(5,5-9*progress,cyan,1.2);
    }
    label(0,-12,shown?(result.unstable?'下の軽い水が上がる':'上下の入れ替わりは起きにくい'):'上と下の温度を変えよう');
  }
  function mixing(){
    for(const sign of [-1,1]){
      const m=sign<0?c.warmMass:c.coolMass,t=sign<0?c.warmTemp:c.coolTemp,x=sign*9;
      vessel(x,-2,9,10,0);
      const h=m/25*(1-progress);
      if(h>.01)box(x,-2+h/2,8.6,h,waterColor(t));
      label(x,11,t+'℃ ・ '+m+' g');
      if(!shown)bead(x,h-2);
      if(progress>0&&progress<1)line(x,-2,sign*4,-8,waterColor(t),.55);
    }
    vessel(0,-11,18,7,0);
    const fill=result.totalMass/65*progress;
    if(fill>0)box(0,-11+fill/2,17.6,fill,waterColor(result.value));
    label(0,-13,shown?'混ぜると '+fmt(result.value)+'℃':'水面の丸を上下に動かそう',gold);
  }
  function ice(){
    vessel(0,-4,20,12,0);
    const water=progress*result.value;
    if(water>0)box(0,-4+water*.04,19.6,water*.08,'#2583c3');
    for(let i=0;i<(c.mass-water-1e-7)/10;i++){
      shape('box',-7.2+i%5*3.6,-2.1+Math.floor(i/5)*3.5+water*.074,3,3,3,3,'#a8efff',.07);
    }
    label(0,11,shown?'残った氷 '+fmt(result.remaining)+' g':'0℃の氷 '+c.mass+' g');
    line(-12,-8,12,-8,silver);
    values('energy').forEach((v,i)=>bead(i*4.8-12,-8,v===c.energy?gold:silver,v===c.energy?2:.65));
    label(0,-12,'与える熱 '+c.energy+' kJ',gold);
  }
  function reaction(){
    vessel(0,-8,26,16,0);
    const t=20+result.delta*progress;
    box(0,-1,25.5,13.6,t===20?'#2787a9':t>20?'#bd6440':'#2856b4');
    disc(0,0,3.8,dark,2);
    label(0,0,'反応');
    const out=c.process==='exo',a=out?4:11,b=15-a;
    for(const s of [-1,1]){
      arrow(s*a,0,s*b,0,gold,.45);
      bead(s*(a+(b-a)*(.16+.52*progress)),0,gold,1.3);
    }
    label(0,11,'周りの水 '+c.mass+' g ・ '+fmt(t)+'℃');
    label(0,-11,(out?'反応から水へ ':'水から反応へ ')+c.energy+' J',gold);
  }
  function switchWire(closed){
    line(-11,6,-3,6,silver,.4);line(3,6,11,6,silver,.4);
    disc(-3,6,.5,silver);disc(3,6,.5,silver);
    line(-3,6,closed?3:1,closed?6:10,gold,.48);
    bead(closed?3:1,closed?6:10);
  }
  function circuit(){
    switchWire(c.closed);
    const parallel=c.connection==='parallel',series=c.connection==='series';
    for(const s of [-1,1])line(11*s,6,11*s,-7,silver,.36);
    box(-11,0,2.5,6,dark,4);box(-11,1.8,2.5,2,red,5);
    label(-11,1.8,'＋');label(-11,-1.6,'−');label(-6,0,c.voltage+' V');
    for(const y of parallel?[-7,-1]:[-7]){
      line(-4,y,11,y,silver,.34);
      for(const x of series?[0,7]:[4]){
        box(x,y,5.6,2.5,'#ccaa76',4);label(x,y,c.resistance+'Ω',dark);
      }
      if(shown&&c.closed)arrow(10,y,7.5,y,cyan);
    }
    line(-11,-7,-4,-7,silver,.36);
    if(parallel)line(-4,-7,-4,-1,silver,.36);
    if(shown&&c.closed){arrow(-10,6,-6,6,cyan);bead(-10+20*progress,6,cyan,.95)}
    label(0,13,c.closed?'スイッチを閉じたよ':'スイッチを開いたよ',gold);
    label(0,-11,shown?'電流 '+fmt(result.value)+' A':'スイッチを上下に動かそう',cyan);
  }
  function cell(){
    switchWire(c.wire==='closed');
    for(const s of [-1,1]){
      vessel(s*10,-9,10,10,7);
      line(s*11,6,s*11,-6,silver,.38);
      box(s*11,-3,2,10,s<0?silver:'#eb9755',4);
      label(s*11,-11,s<0?'亜鉛':'銅');
    }
    if(c.ionpath==='present'){
      for(const s of [-1,1])line(7*s,1,7*s,-4,'#92efc9',.9);
      line(-7,1,7,1,'#92efc9',.9);
    }
    label(0,-5,c.ionpath==='present'?'通り道あり':'通り道なし');
    if(shown&&result.active){
      for(let i=0;i<result.value;i++){
        const t=clip(progress*1.6-i*.08,0,1);
        if(t>0&&t<1)bead(-11+22*t,6,cyan,.8);
      }
      for(let i=0;i<result.pairs*progress;i++)bead(9.7,-3-i*1.25,'#eb9755',1);
    }
    label(0,13,shown?'電子 '+result.value+' 個'+(result.active?'　亜鉛 → 銅':''):'導線をつなごう',cyan);
  }
  function indicator(){
    const index=values('sample').indexOf(c.sample),x=index*6-12;
    for(let i=0;i<5;i++){
      const a=i*6-12;
      vessel(a,-6,4,8,0);
      const selected=i===index;
      box(a,-3.5,3.6,4.6,shown&&selected&&progress>.55?['#ffe342','#48ba72','#3280ff'][result.category]:'#afdcec');
      label(a,-8,['食酢','水','重曹水','レモン水','食塩水'][i],selected?gold:silver);
    }
    box(x,7,1,5,silver);bead(x,9,gold,2.6);
    if(shown&&progress<.6)bead(x,4-9*progress,cyan,.8);
    label(0,13,'BTB液のスポイト',gold);
    label(0,-12,shown?result.property+' ・ '+result.indicator+' ・ pH '+result.value:'スポイトを左右に動かそう');
  }
  function balance(){
    const right=c.scope==='total'?14:1;
    vessel(-7,-6,10,11,6);
    for(const y of [-8,9])line(-14,y,right,y,gold,.25);
    for(const x of [-14,right])line(x,-8,x,9,gold,.25);
    bead(right,0);
    for(let i=0;i<c.gas;i++){
      const t=clip(progress*1.5-i*.12,0,1);
      bead(-10+i*1.4+13*t, -3+8*t+5*Math.sin(t*Math.PI)-i*.6,cyan,1);
    }
    label(0,12,'はじめの質量 100 g');
    label(7,-4,'気体 '+c.gas+' g');
    label(0,-12,shown?'枠の中 '+result.value+' g':'黄色の枠を広げよう',gold);
  }
  const scenes39={friction:slideBox,echo:echoScene,compression:piston,gasexpand:piston,condensation:dewScene,
    cloud:cloudScene,convection:circulation,heatmix:mixing,melting:ice,reactionheat:reaction,circuit,chemicalcell:cell,ph:indicator,masschange:balance};
  function detail39(){
    switch(id){
      case 'friction':return '　一定の速さで引く力と摩擦力の大きさは同じ';
      case 'echo':return '　往復 '+result.roundTrip+' m';
      case 'compression':return '　外の気圧との差 '+fmt(result.gauge)+' kPa';
      case 'gasexpand':return '　20℃からの変化 '+fmt(result.delta)+' mL';
      case 'condensation':return '　露点 '+fmt(result.dew)+'℃ ・ '+result.state;
      case 'cloud':return result.saturated?'　約 '+Math.round(result.height)+' m で湿度100%':'　湿度 '+fmt(result.value)+'%';
      case 'convection':return '　上 '+fmt(result.topDensity)+'、下 '+fmt(result.bottomDensity)+' kg/m³';
      case 'heatmix':return '　合計 '+result.totalMass+' g';
      case 'melting':return '　残った氷 '+fmt(result.remaining)+' g'+(result.excess>0?'（余った熱での温度変化は省略）':'');
      case 'reactionheat':return '　水温の変化 '+fmt(result.delta)+'℃';
      case 'circuit':return '　合成抵抗 '+fmt(result.resistance)+' Ω'+(c.connection==='parallel'?' ・ 各枝 '+fmt(result.branchCurrent)+' A':'');
      case 'chemicalcell':return result.active?'　亜鉛から銅へ':'　導線とイオンの通り道の両方が必要';
      case 'ph':return '　'+result.property+' ・ pH '+result.value;
      case 'masschange':return '　容器内 '+result.remaining+' g ＋ 気体 '+result.escaped+' g ＝ 100 g';
    }
  }
  function answer39(){
    if(id==='ph')return result.indicator;
    if(id==='condensation')return lab[7][Number(result.margin>0)];
    if(id==='convection')return lab[7][Number(result.unstable)];
    if(id==='cloud')return lab[7][Number(result.saturated)];
    return fmt(result.value)+' '+lab[4];
  }
  // Only these parts claim a touch gesture. The rest of the stage scrolls.
  function grips(){
    const L=8*Math.cbrt(c.volume/200);
    switch(id){
      case 'pulley':return [[6.5,6-c.height*.35*result.strands,4.6,1.2]];
      case 'buoyancy':return [[0,1+L*(.5-c.immersed/100),L,L]];
      case 'reflection':case 'refraction':return [[-12*Math.sin(rad(c.angle)),12*Math.cos(rad(c.angle))]];
      case 'lens':return [[-c.distance/2,2.25,1,4.5],[+pin.value/2,-2,1,16]];
      case 'rgb':return spots.map(([x,y])=>[x,y,shown?11:4,shown?11:4]);
      case 'sound':return [[0,0,28,4.2*c.amplitude]];
      case 'conduction':return [[hotWidth()*(probe/100-.5),3,2,8]];
      case 'dissolution':return shown?[]:[[-10,8,5,4]];
      case 'filtration':return shown?[]:[[-11,7,6,6]];
      case 'density':return shown?[]:[[-10,5,size(),size()]];
      case 'recrystal':return [[10,(c.finalTemp-40)*.35]];
      case 'friction':return [[shown?7:slide,-5+(c.face==='wide'?2:3.5),c.face==='wide'?7:4,c.face==='wide'?4:7]];
      case 'echo':return [[-11.35+.32*c.distance,0,1.3,15]];
      case 'compression':return [[-14+.75*c.volume,0,1,8]];
      case 'gasexpand':return [[14,(c.temperature-25)/2]];
      case 'condensation':return [[12,(c.surface-17.5)/1.5]];
      case 'cloud':return [[0,-9+(shown?result.height:c.altitude)/80]];
      case 'convection':return [[(c.top-25)/1.5,4.5],[(c.bottom-25)/1.5,-4.5]];
      case 'heatmix':return [[-9,shown?-2:c.warmMass/25-2],[9,shown?-2:c.coolMass/25-2]];
      case 'melting':return [[values('energy').indexOf(c.energy)*4.8-12,-8]];
      case 'reactionheat':return [[-7.5,0,7,1],[7.5,0,7,1]];
      case 'circuit':return [c.closed?[3,6]:[1,10]];
      case 'chemicalcell':return [c.wire==='closed'?[3,6]:[1,10],[0,c.ionpath==='present'?1:-2,14,1]];
      case 'ph':return [[values('sample').indexOf(c.sample)*6-12,7,2,6]];
      case 'masschange':return [[c.scope==='total'?14:1,0]];
    }
  }
  const handles=document.createElement('div');
  stage.append(handles);
  function syncHandles(){
    if(drag)return;
    const targets=grips();
    const unit=stage.clientWidth/36;
    targets.forEach(([x,y,w=0,h=0],i)=>{
      const el=handles.children[i]||handles.appendChild(document.createElement('span'));
      el.className='bx-grip';
      const width=Math.max(48,w*unit),height=Math.max(48,h*unit);
      el.style.cssText='left:'+((x+18)*unit-width/2)+'px;top:'+((15-y)*unit-height/2)+'px;width:'+width+'px;height:'+height+'px;border-radius:'+(width===48&&height===48?'50%':'8px');
    });
    while(handles.children.length>targets.length)handles.lastChild.remove();
  }
  let inFrame=true;
  function draw(){
    if(!stage.clientWidth)return;
    items=[];labels=[];
    const scenes={pulley,buoyancy:water,lens,rgb,sound,dissolution:dissolve,conduction:heat,filtration:filterLab,recrystal:crystals,density};
    (scenes[id]||scenes39[id]||optics)();
    get('labels').innerHTML=labels.join('');
    syncHandles();
    if(model)model.draw(items);else plan();
  }
  let chosen=false,colorGuess='';
  function reset(selected=false){
    chosen=selected===true;
    if(!chosen)colorGuess='';
    get('colors').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(colorGuess===b.textContent)));
    cancelAnimationFrame(frame);shown=false;progress=0;
    if(id==='gasexpand'&&Number(pin.min)!==Math.floor(c.initialVolume*.95)){
      pin.min=Math.floor(c.initialVolume*.95);pin.max=Math.ceil(c.initialVolume*1.08);pin.step=.1;pin.value=c.initialVolume;
    }
    if(id==='melting')pin.max=c.mass;
    if(id==='friction'&&!drag)slide=-10;
    if(id==='filtration')pin.max=c.sand;
    if(id==='recrystal')pin.max=Math.ceil(core.calculate(id,c).initial);
    if(id==='dissolution')pin.max=c.added;
    if(id==='conduction'){
      pin.max=20+c.delta;
      get('probe').setAttribute('aria-valuetext',fmt(probe*c.length/100)+' cm');
    }
    if(id==='sound')stopTone();
    result=core.calculate(id,c);get('run').disabled=!chosen;
    get('result').textContent='';
    const guess=id==='rgb'?colorGuess:lab[7]?.[Number(pin.value)]??(pin.value+' '+lab[4]);
    pin.setAttribute('aria-valuetext',chosen?guess:'未選択');
    get('guess').textContent=chosen?lab[3]+'の予想　'+guess:id==='rgb'?'色を予想しよう':'予想を動かそう（'+lab[3]+'）';
    root.querySelectorAll('[data-bx]').forEach(el=>el.setAttribute('aria-pressed',String(String(c[el.dataset.bx])===el.dataset.val)));
    draw();
  }
  function select(key){
    stop();
    probe=50;get('probe').value=probe;
    get('hear').hidden=key!=='sound';get('distance').hidden=key!=='conduction';
    id=key;lab=labs[id];c=core.defaults(id);drag=null;
    const ex=core.experiments[id];
    if(id==='rgb'){
      c={red:0,green:0,blue:0};spots=home.map(v=>v.slice());
    }
    pin.hidden=id==='rgb';
    get('colors').hidden=id!=='rgb';
    get('colors').replaceChildren();
    if(id==='rgb')for(const color of core.LIGHT_COLORS){
      const b=document.createElement('button');b.textContent=color;
      b.onclick=()=>{colorGuess=color;reset(true)};
      get('colors').append(b);
    }
    get('fields').classList.toggle('bx-rgb',id==='rgb');
    get('name').textContent=lab[0];get('title').textContent=lab[1];get('tip').textContent=lab[2];
    get('run').textContent=id==='buoyancy'?'手をはなす':'確かめる';
    get('note').textContent=ex.advanced+' '+ex.assumption+(id==='pulley'?' 動滑車では引く向きを変える定滑車も使います。':id==='buoyancy'?' 水位は一定。動きは静止位置までの模式表示です。浮力の数値は手をはなす前のものです。':id==='rgb'?' 赤・緑・青の光を中央の丸に入れたときの色を調べます。':id==='lens'?' Fは焦点です。黄色い矢印の先から出た光が集まる位置に、上下が逆の像ができます。':isMore(id)?'':' 角度は法線から測ります。ピンクの点線は予想です。');
    get('fields').innerHTML=ex.variables.map(v=>`<b>${v.name}</b><div class="bx-choices">${v.values.map((x,n)=>`<button data-bx="${v.id}" data-val="${x}">${id==='rgb'?(x?'中央に重ねる':'外に戻す'):v.labels?.[n]||x+v.unit}</button>`).join('')}</div>`).join('');
    root.querySelectorAll('[data-bx]').forEach(b=>b.onclick=()=>{
      c[b.dataset.bx]=values(b.dataset.bx).find(x=>String(x)===b.dataset.val);
      if(id==='rgb'){
        const i=channels.indexOf(b.dataset.bx);
        spots[i]=(c[b.dataset.bx]?joined:home)[i].slice();
      }
      reset();
    });
    root.querySelectorAll('[data-lab3]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lab3===id)));
    pin.max=lab[5];pin.min=id==='lens'?1:0;pin.step=lab[4]==='°'?1:.1;pin.value=id==='lens'?12:lab[4]==='°'?30:1;
    if(lab[6]){
      pin.step=lab[6];pin.min=id==='masschange'?95:0;
      pin.value=lab[7]?0:id==='masschange'?100:lab[5]/2;
    }
    if(id==='compression')pin.value=101;
    if(id==='heatmix'){pin.min=10;pin.value=25}
    if(id==='reactionheat'){pin.min=12;pin.value=20}
    if(id==='density'){pin.step=.125;pin.value=1}
    if(id==='filtration'){pin.step=1;pin.value=5}
    if(id==='recrystal'){pin.step=.05;pin.value=10}
    if(id==='sound'){pin.step=1;pin.value=4}
    if(id==='conduction'){pin.min=20;pin.value=25}
    logs[id]??=[];history();reset();
  }
  function history(){
    get('record').hidden=!logs[id].length;
    get('log').innerHTML=logs[id].join('<br>');
  }
  get('run').onclick=()=>{
    if(!chosen||shown)return;
    shown=true;get('run').disabled=true;
    const answer=scenes39[id]?answer39():id==='sound'?c.frequency/110+' 回':id==='conduction'?fmt(temperature())+' ℃':id==='rgb'?result.color:fmt(result.value)+' '+lab[4];
    const detail={
      filtration:'　通った砂 '+result.passed+' g ・ 食塩 10 g は水にとけたまま通る',
      recrystal:'　水にとけている量 '+(id==='recrystal'?fmt(result.remaining):0)+' g',
      density:'　密度は'+result.waterRelation
    };
    const extra=detail39()||detail[id]|| (id==='dissolution'?'　とけ残り '+fmt(result.residue)+' g':id==='sound'?'　1回に約 '+fmt(result.periodMs)+' ミリ秒':id==='conduction'?'　熱の流れ '+Number(result.value.toFixed(6))+' W（1秒あたりの熱量）':id==='lens'?'　上下が逆・大きさは約'+fmt(result.magnification)+'倍':id==='buoyancy'?'　→ '+result.freeState:id==='pulley'?'　引く距離 '+result.distance+' cm':'');
    get('result').textContent=(id==='buoyancy'?'はなす前の':'')+lab[3]+' '+answer+extra;
    const row=id==='rgb'?channels.map((ch,i)=>c[ch]?letters[i]:'').join('')||'なし':core.experiments[id].variables.map(v=>v.labels?.[v.values.indexOf(c[v.id])]||c[v.id]+v.unit).join('・');
    const prediction=pin.getAttribute('aria-valuetext');
    const delta=Math.abs(parseFloat(answer)-Number(pin.value));
    get('result').textContent+='　'+(id==='rgb'||lab[7]?
      (prediction===answer?'予想どおり':'予想とちがった'):'予想との差 '+fmt(delta)+' '+lab[4]);
    record(id,id==='conduction'?{...c,probe}:c,prediction,get('result').textContent);
    logs[id].unshift(row+'（予想 '+prediction+'）'+(id==='conduction'?' 左から'+fmt(probe*c.length/100)+'cm':'')+' → '+answer+(isMore(id)?extra:''));logs[id].length=Math.min(6,logs[id].length);history();
    const start=performance.now();
    function animate(now){
      progress=!inFrame||reduced||!scenes39[id]&&!['buoyancy','sound','dissolution','density','filtration','recrystal'].includes(id)?1:clip((now-start)/(id==='sound'?3200:scenes39[id]?1250:700),0,1);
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
    if(!e.target.classList.contains('bx-grip'))return;
    drag={id:e.pointerId,y,original:c.immersed,x0:x,...c};
    if(id==='dissolution'){drag.x=-10;drag.sy=8}
    if(id==='filtration'){drag.x=-11;drag.sy=7}
    if(id==='density'){drag.x=-10;drag.sy=5}
    if(id==='lens')drag.pin=e.target===handles.children[1];
    if(id==='rgb'){
      drag.i=spots.map(([a,b],i)=>[i,Math.hypot(x-a,y-b)]).sort((a,b)=>a[1]-b[1])[0][0];
    }
    stage.setPointerCapture(e.pointerId);
    if(shown&&id==='buoyancy')reset();
  };
  stage.onpointermove=e=>{
    if(e.pointerId!==drag?.id)return;
    const [x,y]=point(e);
    if(experiments39[id]){
      experiments39[id](x,y);reset(id==='friction'&&chosen&&!shown);return;
    }
    if(id==='recrystal'){
      const n=y>3.5?60:y< -3.5?20:40;
      if(c.finalTemp!==n){c.finalTemp=n;reset()}
      return;
    }
    if(id==='density'||id==='filtration'){
      drag.x=clip(x,-14,14);drag.sy=clip(y,-9,9);draw();return;
    }
    if(id==='dissolution'){
      drag.x=clip(x,-13,13);drag.sy=clip(y,-7,9);draw();return;
    }
    if(id==='conduction'){
      get('probe').value=Math.round(100*(.5+x/hotWidth()));moveProbe();return;
    }
    if(id==='sound'){
      const freqs=core.experiments.sound.variables[0].values;
      c.frequency=freqs[clip(freqs.indexOf(drag.frequency)+Math.round((x-drag.x0)/5),0,4)];
      c.amplitude=clip(drag.amplitude+Math.round((y-drag.y)/4),1,3);
      reset();return;
    }
    if(id==='rgb'){
      const i=drag.i;
      const dx=Math.max(-12,Math.min(12,x)),dy=Math.max(-9,Math.min(9,y));
      spots[i]=[dx,dy];
      c[channels[i]]=Number(Math.hypot(dx,dy)<=5.5);
      reset();return;
    }
    if(id==='lens'&&drag.pin){pin.value=(2*x).toFixed(1);reset(true);return}
    const key=id==='lens'?'distance':id==='pulley'?'height':id==='buoyancy'?'immersed':'angle';
    const n=id==='lens'?-2*x:id==='pulley'?(6-y)/(.35*result.strands):id==='buoyancy'?drag.original+(drag.y-y)*100/(8*Math.cbrt(c.volume/200)):Math.atan2(Math.max(0,-x),Math.max(0,y))*180/Math.PI;
    const target=core.experiments[id].variables.find(v=>v.id===key).values.reduce((best,v)=>Math.abs(n-v)<Math.abs(n-best)?v:best);
    if(c[key]!==target){
      c[key]=target;reset();
    }
  };
  stage.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    if(id==='friction'&&slide>0)get('run').click();
    if(id==='filtration'&&Math.abs(drag.x-3)<=8&&drag.sy>=2)get('run').click();
    if(id==='density'&&Math.abs(drag.x-5)<=8&&drag.sy<=6)get('run').click();
    if(id==='dissolution'&&drag?.id===e.pointerId&&Math.abs(drag.x)<7.8&&drag.sy<=5)get('run').click();
  };
  stage.onlostpointercapture=()=>{
    if(drag&&id==='rgb'){
      const i=drag.i;
      spots[i]=(c[channels[i]]?joined:home)[i].slice();
      draw();
    }
    drag=null;
    draw();
  };
  function moveProbe(){
    probe=Number(get('probe').value);
    get('probe').setAttribute('aria-valuetext',fmt(probe*c.length/100)+' cm');
    reset();
  }
  get('probe').oninput=moveProbe;
  get('hear').onclick=()=>playTone({...c});
  function stop(){cancelAnimationFrame(frame);stopTone();drag=null;if(shown)progress=1}
  const groups={
    labs:['pulley','buoyancy','reflection','refraction','lens','rgb'],
    morelab:['dissolution','sound','conduction'],
    matter:['filtration','recrystal','density'],
    forces:['friction','echo','compression','gasexpand'],
    weather:['condensation','cloud','convection'],
    thermal:['heatmix','melting','reactionheat'],
    chemistry:['circuit','chemicalcell','ph','masschange']
  };
  const isMore=k=>!groups.labs.includes(k);
  function group(tab){
    const keys=groups[tab];
    root.querySelector('.bx-tabs').classList.toggle('four',keys.length===4);
    root.querySelector('.bx-tabs').classList.toggle('more',keys.length===3);
    root.querySelectorAll('[data-lab3]').forEach(b=>b.hidden=!keys.includes(b.dataset.lab3));
    if(!keys.includes(id))select(keys[0]);
  }
  function fallback(){
    canvas.hidden=true;get('plan').hidden=false;get('kind').textContent='2D';
    model?.dispose();model=null;if(id)draw();
  }
  try{model=window.createBench?.(canvas,fallback)}catch{}
  if(!model)fallback();
  pin.oninput=pin.onpointerup=()=>reset(true);
  pin.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();reset(true)}};
  root.querySelectorAll('[data-lab3]').forEach(b=>b.onclick=()=>select(b.dataset.lab3));
  group('labs');
  const watch=new IntersectionObserver(entries=>{
    inFrame=entries.at(-1).isIntersecting;
    if(!inFrame){cancelAnimationFrame(frame);if(shown)progress=1}
    else draw();
  });
  watch.observe(stage);
  const observer=new ResizeObserver(draw);observer.observe(stage);
  return {group,stop,redraw:draw,dispose(){watch.disconnect();stop();observer.disconnect();cancelAnimationFrame(frame);model?.dispose()}};
 }
};
