(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./atom-core.js'));else root.AtomUI=factory(root.AtomCore);})(typeof globalThis!=='undefined'?globalThis:this,function(A){'use strict';
function draw(canvas,m,yaw=-25,pitch=15){
 if(!canvas||!m)return;const ctx=canvas.getContext('2d');if(!ctx)return;const W=600,H=340;
 canvas.width=W;canvas.height=H;ctx.fillStyle='#eaf4f7';ctx.fillRect(0,0,W,H);
 const p=A.project(m,yaw,pitch).map(a=>({...a,sx:W/2+a.x*86,sy:H/2-a.y*86,r:A.ELEMENTS[a.symbol].radius*(1+a.z*.07)}));
 const line=(x,y,X,Y,color,w)=>{ctx.strokeStyle=color;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()};
 // Draw far bonds before spheres. Multiple bonds represented by parallel connectors.
 const parts=m.bonds.map(([a,b,order])=>({a:p[a],b:p[b],order,depth:(p[a].z+p[b].z)/2}));
 for(const {a,b,order} of parts.sort((a,b)=>a.depth-b.depth)){
   const dx=b.sx-a.sx,dy=b.sy-a.sy,len=Math.hypot(dx,dy);
   if(len<.001)continue;
   for(let i=0;i<order;i++){const off=(i-(order-1)/2)*8,x=-dy/len*off,y=dx/len*off;line(a.sx+x,a.sy+y,b.sx+x,b.sy+y,'#698894',6);line(a.sx+x-1,a.sy+y-1,b.sx+x-1,b.sy+y-1,'#b8ced6',2)}
 }
 for(const a of [...p].sort((a,b)=>a.z-b.z)){
   const e=A.ELEMENTS[a.symbol],g=ctx.createRadialGradient(a.sx-a.r*.32,a.sy-a.r*.38,1,a.sx,a.sy,a.r);
   g.addColorStop(0,'#ffffff');g.addColorStop(.35,e.color);g.addColorStop(1,e.color);
   ctx.beginPath();ctx.arc(a.sx,a.sy,a.r,0,2*Math.PI);ctx.fillStyle=g;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#516d78';ctx.stroke();
   ctx.fillStyle=e.ink;ctx.font='bold '+(a.symbol.length===1?20:17)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(a.symbol,a.sx,a.sy+1);
 }
 ctx.fillStyle='#315664';ctx.font='600 15px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('回転できる球棒モデル・色と原子の大きさは模式表現',W/2,H-19);
}
function create(opt){
 const {render,nav,back,escape:esc,toast,openReal,openLearn}=opt,$=id=>document.getElementById(id),main=$('main');
 let mode='menu',molId='h2o',rxId='water-formation',counts={},coeff=[],checked=false,showHint=false,yaw=-25,pitch=15,db=A.empty(),locked=false,error='';
 try{const raw=localStorage.getItem(A.KEY);if(raw)db=A.normalize(JSON.parse(raw))}catch(e){locked=true;error='以前の原子・分子の学習記録が読めません。元データを保護し、自動保存を停止しています。'}
 function save(type,id){db=A.record(db,type,id);if(locked)return;try{localStorage.setItem(A.KEY,JSON.stringify(db));error=''}catch(e){error='この端末には学習記録を保存できません。'}}
 const on=(id,fn)=>$(id)?.addEventListener('click',fn),bind=(sel,fn)=>main.querySelectorAll(sel).forEach(el=>el.addEventListener('click',()=>fn(el)));
 const heading=(title,sub)=>'<section class="portal-heading"><span class="eyebrow">ATOM & MOLECULE LAB / 粒子の世界</span><h1>'+esc(title)+'</h1><p>'+esc(sub)+'</p></section>';
 const tabs=()=>'<div class="atom-tabs" role="group" aria-label="学び方"><button data-atom-mode="menu" aria-pressed="'+(mode==='menu')+'">実験室の入口</button><button data-atom-mode="catalog" aria-pressed="'+(mode==='catalog')+'">分子図鑑</button><button data-atom-mode="build" aria-pressed="'+(mode==='build')+'">分子をつくる</button><button data-atom-mode="reaction" aria-pressed="'+(mode==='reaction')+'">化学反応式</button></div>';
 const notice=()=>'<aside class="portal-notice"><b>モデルの約束</b><p>球と棒は原子の種類と結び付きの説明用です。原子の実際の大きさ・色・結合距離や電子の分布を再現したものではありません。化学反応式は原子数の学習用で、反応条件・反応速度・実験操作を示しません。危険な実物の反応は行わないでください。</p><p>参考：<a href="https://openstax.org/books/chemistry/pages/7-6-molecular-structure-and-polarity" target="_blank" rel="noopener noreferrer">OpenStax 分子の形</a> ／ <a href="https://openstax.org/books/chemistry-2e/pages/4-1-writing-and-balancing-chemical-equations" target="_blank" rel="noopener noreferrer">化学反応式と係数</a></p></aside>';
 function wire(){on('back',()=>nav('home'));bind('[data-atom-mode]',el=>change(el.dataset.atomMode))}
 function change(m){mode=m;checked=false;showHint=false;if(m==='build')counts={};if(m==='reaction')coeff=A.reaction(rxId).answer.map(()=>1);show(true)}
 const symbol=s=>'<span class="atom-symbol" style="background:'+A.ELEMENTS[s].color+';color:'+A.ELEMENTS[s].ink+'">'+esc(s)+'</span>';
 const atomsList=m=>Object.entries(A.countFormula(m.formula)).map(([s,n])=>'<span class="atom-count">'+symbol(s)+'<span>'+esc(A.ELEMENTS[s].name)+'</span><b>'+n+'個</b></span>').join('');
 function menu(focus){
   render(back()+heading('原子・分子の実験室','見えない粒子を、見て、数えて、組み合わせよう。')+tabs()+
   '<section class="atom-hero"><div><span class="eyebrow">EXPLORE THE MICRO WORLD</span><h2>小さな原子が、物質をつくる。</h2><p>原子の種類と数、分子の形、化学変化の前後を調べる。</p><div class="atom-hero-progress"><span>分子をつくる '+db.built.length+' / '+A.MOLECULES.length+'</span><span>反応式 '+db.balanced.length+' / '+A.REACTIONS.length+'</span></div></div><canvas id="atom-hero-canvas" role="img" aria-label="メタンの球棒モデル、炭素1個と水素4個"></canvas></section>'+
   '<div class="atom-menu-grid"><button data-atom-mode="catalog"><span class="eyebrow">01 / EXPLORE</span><strong>分子図鑑</strong><small>8種類の分子を回転して観察</small><span>見る →</span></button><button data-atom-mode="build"><span class="eyebrow">02 / BUILD</span><strong>分子をつくる</strong><small>原子を選んで化学式を完成</small><span>組み立てる →</span></button><button data-atom-mode="reaction"><span class="eyebrow">03 / BALANCE</span><strong>化学反応式</strong><small>反応前後の原子数をそろえる8問</small><span>挑戦する →</span></button></div>'+
   '<section class="panel stack"><h2>紙の原子カードで確かめよう</h2><p>色画用紙などに H・O・C などの記号を書き、原子を表すカードを用意する。水などの化学式に合わせて必要な枚数を並べよう。反応式では前後でカードの総数と種類が同じになるか考える。これは物質を実際に作る実験ではありません。</p><div class="actions-row"><button id="atom-mass-real" class="real-entry">質量保存の実物観察（学校・先生と）</button><button id="atom-mass-learn">質量保存のしくみ</button></div></section>'+
   '<section class="panel stack"><h2>元素をもっと調べたいとき</h2><p>118元素の周期表、原子の構造、物性は別アプリ「元素のほし」で学ぶ設計です。公開URLは未確認のため、開発リポジトリへの案内です。</p><a class="room-link" href="https://github.com/Kou-no1/genso-no-hoshi" target="_blank" rel="noopener noreferrer">元素のほし（GitHub） ↗</a></section>'+
   (error?'<p class="notice" role="status">'+esc(error)+'</p>':'')+notice(),focus);
   draw($('atom-hero-canvas'),A.byId('ch4'),-30,20);wire();on('atom-mass-real',()=>openReal('masschange'));on('atom-mass-learn',()=>openLearn('masschange'));
 }
 function selectMolecule(id){molId=id;counts={};checked=false;yaw=-25;pitch=15;show(false);main.querySelector('[data-atom-molecule="'+id+'"]')?.focus({preventScroll:true})}
 const moleculePicker=()=>'<div class="atom-molecule-grid" role="group" aria-label="分子を選ぶ">'+A.MOLECULES.map(m=>'<button data-atom-molecule="'+m.id+'" aria-pressed="'+(m.id===molId)+'"><b>'+esc(A.formulaText(m.formula))+'</b><small>'+esc(m.name)+'</small>'+(db.built.includes(m.id)?'<span>✓ 組立済み</span>':'')+'</button>').join('')+'</div>';
 function rotate(m){const redraw=()=>{draw($('atom-model'),m,yaw,pitch);const e=$('atom-angle-status');if(e)e.textContent='左右 '+yaw+'° ／ 上下 '+pitch+'°'};redraw();bind('[data-atom-rotate]',el=>{const k=el.dataset.atomRotate;if(k==='reset'){yaw=-25;pitch=15}else if(k==='left')yaw-=30;else if(k==='right')yaw+=30;else if(k==='up')pitch+=20;else pitch-=20;yaw=(yaw+540)%360-180;pitch=Math.max(-80,Math.min(80,pitch));redraw()})}
 function modelMarkup(m){return '<div class="atom-model-wrap"><canvas id="atom-model" role="img" aria-label="'+esc(m.name+'、'+m.shape+'、'+Object.entries(A.countFormula(m.formula)).map(([s,n])=>A.ELEMENTS[s].name+n+'個').join('、'))+'"></canvas><div class="atom-rotate" role="group" aria-label="分子を回転"><button data-atom-rotate="left">← 左</button><button data-atom-rotate="right">右 →</button><button data-atom-rotate="up">↑ 上</button><button data-atom-rotate="down">↓ 下</button><button data-atom-rotate="reset">元の向き</button></div><small id="atom-angle-status" class="muted" aria-live="polite"></small></div>'}
 function catalog(focus){const m=A.byId(molId);
   render(back()+heading('分子図鑑','分子の形・原子の数を、向きを変えながら観察しよう。')+tabs()+moleculePicker()+
   '<section class="atom-detail"><div class="panel stack">'+modelMarkup(m)+'</div><div class="panel stack"><span class="eyebrow">MOLECULE</span><h2>'+esc(m.name)+' <span class="atom-big-formula">'+esc(A.formulaText(m.formula))+'</span></h2><div class="atom-count-list">'+atomsList(m)+'</div><div class="atom-facts"><div><small>分子の形</small><b>'+esc(m.shape)+'</b></div><div><small>代表的な結合角</small><b>'+esc(m.angle)+'</b></div></div><p>'+esc(m.description)+'</p><p class="muted">結合角の表示は参考値。電子や孤立電子対は描いていません。</p><button class="primary" id="atom-build-this">この分子を組み立てる →</button></div></section>'+notice(),focus);
   wire();bind('[data-atom-molecule]',el=>selectMolecule(el.dataset.atomMolecule));rotate(m);on('atom-build-this',()=>change('build'));
 }
 function build(focus){const m=A.byId(molId),a=A.builderCheck(m.id,counts),total=A.builderSymbols.reduce((s,k)=>s+(counts[k]||0),0);
   render(back()+heading('分子をつくる','化学式に書かれた原子の種類・数と同じになるように選ぼう。')+tabs()+moleculePicker()+
   '<section class="panel stack"><div class="label-row"><h2>目標：'+esc(m.name)+' <span class="atom-big-formula">'+esc(A.formulaText(m.formula))+'</span></h2><small>'+db.built.length+' / 8 種類達成</small></div><p>小さく書かれた数字は1分子に含まれる原子の数。数字がないときは1個です。</p><div class="atom-builder-grid">'+A.builderSymbols.map(s=>'<div class="atom-counter">'+symbol(s)+'<b>'+esc(A.ELEMENTS[s].name)+'</b><div><button data-atom-count="'+s+':-1" aria-label="'+esc(A.ELEMENTS[s].name)+'を1個減らす" '+((counts[s]||0)===0?'disabled':'')+'>−</button><strong>'+(counts[s]||0)+'</strong><button data-atom-count="'+s+':1" aria-label="'+esc(A.ELEMENTS[s].name)+'を1個増やす" '+((counts[s]||0)>=8?'disabled':'')+'>＋</button></div></div>').join('')+'</div><div class="atom-tray" aria-label="選んだ原子">'+(total?A.builderSymbols.map(s=>Array.from({length:counts[s]||0},()=>symbol(s)).join('')).join(''):'<span class="muted">原子を追加しよう。</span>')+'</div><div class="actions-row"><button class="primary" id="atom-check-build">答え合わせ</button><button id="atom-reset-build">原子をクリア</button></div>'+
   (checked?'<div class="atom-feedback '+(a.correct?'ok':'')+'" role="status"><b>'+(a.correct?'✓ 原子の種類と数が合ったよ！':'原子の種類と数を見直そう。')+'</b><div class="atom-check-rows">'+a.rows.filter(r=>r.current||r.expected).map(r=>'<div>'+symbol(r.symbol)+'<span>'+r.current+'個 / '+r.expected+'個</span><b>'+(r.current===r.expected?'✓':'×')+'</b></div>').join('')+'</div>'+(a.correct?'<p>選んだ原子の組成が合いました。結合の形は下の既知のモデルで確認しよう。</p>':'')+'</div>':'')+
   (checked&&a.correct?modelMarkup(m):'')+(error?'<p class="notice">'+esc(error)+'</p>':'')+'</section>'+notice(),focus);
   wire();bind('[data-atom-molecule]',el=>selectMolecule(el.dataset.atomMolecule));bind('[data-atom-count]',el=>{const [s,n]=el.dataset.atomCount.split(':');counts[s]=Math.max(0,Math.min(8,(counts[s]||0)+Number(n)));checked=false;build(false);const b=main.querySelector('[data-atom-count="'+el.dataset.atomCount+'"]');if(b&&!b.disabled)b.focus({preventScroll:true});else $('atom-check-build')?.focus({preventScroll:true})});
   on('atom-check-build',()=>{checked=true;if(a.correct)save('built',m.id);build(false);$('atom-check-build')?.focus({preventScroll:true})});on('atom-reset-build',()=>{counts={};checked=false;build(false)});if(checked&&a.correct)rotate(m);
 }
 function reactionPage(focus){const r=A.reaction(rxId);if(coeff.length!==r.answer.length)coeff=r.answer.map(()=>1);const result=A.balance(r.id,coeff),num=(f,i)=>'<div class="atom-species"><div class="atom-coeff"><button data-coeff="'+i+':-1" aria-label="'+esc(A.formulaText(f))+'の係数を減らす" '+(coeff[i]===1?'disabled':'')+'>−</button><b>'+coeff[i]+'</b><button data-coeff="'+i+':1" aria-label="'+esc(A.formulaText(f))+'の係数を増やす" '+(coeff[i]===6?'disabled':'')+'>＋</button></div><strong>'+esc(A.formulaText(f))+'</strong><small>係数 × 原子数</small></div>';
   render(back()+heading('化学反応式の係数合わせ','反応前と反応後の原子数を同じにし、最も小さい整数の係数を見つけよう。')+tabs()+
   '<div class="atom-reaction-grid" role="group" aria-label="反応を選ぶ">'+A.REACTIONS.map((x,i)=>'<button data-atom-reaction="'+x.id+'" aria-pressed="'+(rxId===x.id)+'"><small>MISSION '+String(i+1).padStart(2,'0')+'</small><b>'+esc(x.name)+'</b><small>'+(db.balanced.includes(x.id)?'✓ 達成':'未達成')+'</small></button>').join('')+'</div>'+
   '<section class="panel stack"><div class="label-row"><h2>'+esc(r.name)+'</h2><small>'+db.balanced.length+' / 8 問達成</small></div><p>化学式の小さい数字は変えず、上の係数（1〜6）だけを変えよう。</p><div class="atom-equation"><div><small>反応物（左辺）</small><div class="atom-side">'+r.left.map((f,i)=>num(f,i)).join('<span class="atom-plus">＋</span>')+'</div></div><span class="atom-arrow" aria-hidden="true">→</span><div><small>生成物（右辺）</small><div class="atom-side">'+r.right.map((f,i)=>num(f,i+r.left.length)).join('<span class="atom-plus">＋</span>')+'</div></div></div><p class="atom-equation-text">'+esc(A.equation(r.id,coeff))+'</p>'+
   '<h3>原子の数を比べる</h3><table class="atom-balance-table"><thead><tr><th>原子</th><th>反応前</th><th>反応後</th><th>確認</th></tr></thead><tbody>'+result.rows.map(v=>'<tr><th scope="row">'+symbol(v.symbol)+' '+esc(A.ELEMENTS[v.symbol].name)+'</th><td>'+v.left+'個</td><td>'+v.right+'個</td><td class="'+(v.left===v.right?'atom-match':'atom-diff')+'">'+(v.left===v.right?'✓ 同じ':'× 異なる')+'</td></tr>').join('')+'</tbody></table><p class="muted">MgO・FeS・CaCO₃・CaOなどは組成式として扱い、独立した分子とは表示しません。固体のC・Fe・Mg・Sも原子の数の比を数えます。</p>'+
   '<div class="actions-row"><button class="primary" id="atom-check-reaction">答え合わせ</button><button id="atom-reaction-hint" aria-expanded="'+showHint+'">ヒント</button><button id="atom-reset-reaction">係数を1に戻す</button></div>'+
   (showHint?'<p class="callout">'+esc(r.hint)+'</p>':'')+
   (checked?'<div class="atom-feedback '+(result.correct?'ok':'')+'" role="status"><b>'+(result.correct?'✓ 原子の種類・数が保存され、最小の整数比になったよ！':result.balanced?'原子数は合っているよ。係数をすべて '+result.factor+' で割って最小の整数比にしよう。':'原子数が異なる元素を見直そう。')+'</b>'+(result.correct?'<p>'+esc(A.equation(r.id,coeff))+'</p>':'')+'</div>':'')+(error?'<p class="notice">'+esc(error)+'</p>':'')+'</section>'+notice(),focus);
   wire();bind('[data-atom-reaction]',el=>{rxId=el.dataset.atomReaction;coeff=A.reaction(rxId).answer.map(()=>1);checked=false;showHint=false;reactionPage(false);main.querySelector('[data-atom-reaction="'+rxId+'"]')?.focus({preventScroll:true})});bind('[data-coeff]',el=>{const [i,n]=el.dataset.coeff.split(':').map(Number);coeff[i]=Math.max(1,Math.min(6,coeff[i]+n));checked=false;reactionPage(false);const b=main.querySelector('[data-coeff="'+el.dataset.coeff+'"]');if(b&&!b.disabled)b.focus({preventScroll:true});else $('atom-check-reaction')?.focus({preventScroll:true})});
   on('atom-check-reaction',()=>{checked=true;if(result.correct)save('balanced',r.id);reactionPage(false);$('atom-check-reaction')?.focus({preventScroll:true})});on('atom-reaction-hint',()=>{showHint=!showHint;reactionPage(false);$('atom-reaction-hint')?.focus({preventScroll:true})});on('atom-reset-reaction',()=>{coeff=r.answer.map(()=>1);checked=false;reactionPage(false)});
 }
 function show(focus){if(mode==='catalog')catalog(focus);else if(mode==='build')build(focus);else if(mode==='reaction')reactionPage(focus);else menu(focus)}
 function enter(){mode='menu';checked=false;showHint=false;nav('atom')}
 return{show,open:enter};
}
return{create,draw};
});