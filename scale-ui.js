(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./scale-core.js'));else root.ScaleUI=factory(root.ScaleCore);})(typeof globalThis!=='undefined'?globalThis:this,function(S){'use strict';
function draw(canvas,q,reveal=false){
 if(!canvas)return;const ctx=canvas.getContext('2d');if(!ctx)return;
 const horizontal=q.id==='ruler',W=horizontal?900:420,H=horizontal?250:480;
 canvas.width=W;canvas.height=H;
 ctx.fillStyle='#f4f8f9';ctx.fillRect(0,0,W,H);
 const rect=(x,y,w,h,col,stroke)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h);if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.5;ctx.strokeRect(x,y,w,h)}};
 const line=(x,y,x2,y2,col='#263c48',thick=1.5)=>{ctx.strokeStyle=col;ctx.lineWidth=thick;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke()};
 const text=(s,x,y,size=16,align='center',col='#193946')=>{ctx.fillStyle=col;ctx.font='600 '+size+'px sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(String(s),x,y)};
 const {lo,hi}=S.windowFor(q),tick=S.ticks(q),r=n=>(n-lo)/(hi-lo);
 const guide=(x,y,x2,y2)=>{ctx.save();ctx.setLineDash([5,4]);line(x,y,x2,y2,'#9d5c1a',1.5);ctx.restore()};
 if(horizontal){
   const L=48,R=852,scale=n=>L+(R-L)*r(n),Y=110;
   rect(L-17,Y,R-L+34,93,'#f4e3b9','#ad976a');
   for(const t of tick){const x=scale(t.n),len=t.label!==null?39:t.n%50===0?28:18;line(x,Y,x,Y+len,'#433c2a',t.label!==null?1.8:1.1);if(t.label!==null)text(t.label,x,Y+61,15)}
   const x1=scale(q.start),x2=scale(q.end);
   rect(x1,54,x2-x1,45,'#387d9c','#234e65');line(x1,51,x1,110,'#193946',2);line(x2,51,x2,110,'#193946',2);text('測る物体',Math.max(70,Math.min(830,(x1+x2)/2)),31,17);line((x1+x2)/2,40,(x1+x2)/2,53,'#335868',1.2);
   text('cm',R+15,Y+80,15,'right');if(reveal){guide(x1,99,x1,204);guide(x2,99,x2,204);text(S.fmt(q.start)+' → '+S.fmt(q.end)+' cm',450,224,18,'center','#88531c')}
   else text('左右の端が合う位置を読む',450,225,17);
   return;
 }
 const top=48,bottom=405,down=q.id==='forcegauge',y=n=>down?top+(bottom-top)*r(n):bottom-(bottom-top)*r(n),at=y(q.value),axisX=260;
 const minText=S.fmt(lo),maxText=S.fmt(hi),zoom=lo!==q.min||hi!==q.max;
 text(zoom?'目盛りの拡大図':'器具の目盛り',210,18,17);text(S.getTool(q.id).unit,310,29,15);
 if(q.id==='cylinder'){
   const x=106,w=154,bodyTop=top-17,bodyBottom=bottom+17;
   rect(x,bodyTop,w,bodyBottom-bodyTop,'#ffffff','#83a9b7');
   // Meniscus center (quadratic midpoint) is exactly at y(value); sides are 9 pixels higher.
   ctx.beginPath();ctx.moveTo(x+5,at-9);ctx.quadraticCurveTo(x+w/2,at+9,x+w-5,at-9);ctx.lineTo(x+w-5,bodyBottom-2);ctx.lineTo(x+5,bodyBottom-2);ctx.closePath();ctx.fillStyle='#a4dbea';ctx.fill();
   ctx.beginPath();ctx.moveTo(x+5,at-9);ctx.quadraticCurveTo(x+w/2,at+9,x+w-5,at-9);ctx.strokeStyle='#246d89';ctx.lineWidth=2;ctx.stroke();
   line(x,bodyTop,x,bodyBottom,'#83a9b7',2);line(x+w,bodyTop,x+w,bodyBottom,'#83a9b7',2);
   if(!zoom||lo===q.min)rect(x-16,bodyBottom,w+32,8,'#c5d7df','#83a9b7');
   if(reveal){guide(x+w/2,at,axisX+70,at);text('液面の底',94,at,13,'right','#88531c')}
 }else if(q.id==='thermometer'){
   rect(157,top-16,102,bottom-top+32,'#fff','#a0b8bf');rect(204,top-9,13,bottom-top+18,'#e4edf0','#9eb2b9');
   rect(207,at,7,bottom+9-at,'#b82d32');
   if(lo===q.min){ctx.beginPath();ctx.arc(210,bottom+15,12,0,2*Math.PI);ctx.fillStyle='#b82d32';ctx.fill()}
   if(reveal){guide(210,at,axisX+70,at);text('液柱の上端',148,at,13,'right','#88531c')}
 }else{
   rect(126,top-15,134,bottom-top+30,'#e9eff2','#7896a2');rect(142,top-6,102,bottom-top+12,'#fff','#aac0c7');
   line(183,top-2,183,bottom+4,'#899da4',6);rect(157,at-4,100,8,'#ba4535','#783729');line(157,at,257,at,'#372b25',1.5);
   if(reveal){guide(183,at,axisX+70,at);text('指標の中心',115,at,13,'right','#88531c')}
 }
 for(const t of tick){const yy=y(t.n),len=t.label!==null?30:17;line(axisX-len,yy,axisX,yy,'#263c48',t.label!==null?1.8:1.1);if(t.label!==null)text(t.label,axisX+13,yy,17,'left')}
 if(reveal)text('読み取る高さを点線で確認',210,454,17,'center','#88531c');
 else text(zoom?'範囲 '+minText+' ～ '+maxText+' '+S.getTool(q.id).unit:'数字と目盛りの間隔に注目',210,454,16);
}
function create(opt){
 const {render,nav,back,escape:esc,toast,media,ux}=opt,$=id=>document.getElementById(id),main=$('main');
 let toolId='cylinder',level='basic',round=[],index=0,answers=[],input='',screen='menu',review=false,zoom=false,assist=false,db=S.empty(),storageError='',blocked=false,notice='';
 try{const raw=localStorage.getItem(S.KEY);if(raw)db=S.normalize(JSON.parse(raw))}catch(e){blocked=true;storageError='前の練習記録が読み込めないため、元データを保護して保存を停止しています。練習はできます。'}
 function persist(){if(blocked)return false;try{localStorage.setItem(S.KEY,JSON.stringify(db));storageError='';return true}catch(e){storageError='この端末に練習記録を保存できません。';return false}}
 const on=(id,fn)=>$(id)?.addEventListener('click',fn),bind=(sel,fn)=>main.querySelectorAll(sel).forEach(el=>el.addEventListener('click',()=>fn(el)));
 const title=(head,sub)=>'<section class="portal-heading"><span class="eyebrow">MEASUREMENT LAB / 読み取り練習</span><h1>'+esc(head)+'</h1><p>'+esc(sub)+'</p></section>';
 const common=()=>'<p class="portal-notice muted">数値から描画した練習用の目盛りです。実物の器具・目盛り・測定限界は製品により異なります。参考：<a href="https://www.edu-c.pref.miyagi.jp/midori/science/jugyo-sien/jugyouan/2015/jugyouan/1_09measuringcylinder.pdf" target="_blank" rel="noopener noreferrer">宮城県総合教育センター メスシリンダーの使い方</a>。</p>';
 function goMenu(id){if(S.getTool(id))toolId=id;screen='menu';round=[];answers=[];index=0;input='';notice='';nav('scale')}
 function safeExit(fn){if(screen==='question'&&index<round.length&&!confirm('途中の練習を終了しますか？完了済みのベスト記録は残ります。'))return;fn()}
 function startRound(missed=null){round=missed||S.makeRound(toolId,level);review=!!missed;index=0;answers=[];input='';notice='';assist=false;zoom=false;screen='question';show(true)}
 function menu(focus){
   const t=S.getTool(toolId),l=S.LEVELS.find(x=>x.id===level),rec=db.records[S.modeKey(toolId,level)];
   render(back()+title('目盛り読み取りラボ','器具の使い方を知って、数値を正しく読み取る練習をしよう。')+
   '<section class="panel stack"><div class="label-row"><h2>1　器具を選ぶ</h2><span class="muted">4種類</span></div><div class="scale-tool-grid">'+S.TOOLS.map(x=>'<button class="scale-tool" data-scale-tool="'+x.id+'" aria-pressed="'+(x.id===toolId)+'">'+(media?.getEquipment(x.id)?'<img class="ux-scale-art" src="./'+esc(media.getEquipment(x.id).path)+'" alt="" loading="lazy">':ux?.icon('tools')||'')+'<span class="scale-unit">'+esc(x.unit)+'</span><strong>'+esc(x.name)+'</strong><small>'+esc(x.prompt)+'</small></button>').join('')+'</div><h2>2　難しさを選ぶ</h2><div class="scale-level-grid">'+S.LEVELS.map(x=>'<button data-scale-level="'+x.id+'" aria-pressed="'+(x.id===level)+'"><strong>'+esc(x.name)+'</strong><small>'+esc(x.id==='advanced'&&toolId==='ruler'?'0以外から測る':x.id==='advanced'?'1目盛りの1/10を目分量で読む':x.description)+'</small></button>').join('')+'</div>'+
   '<div class="scale-ready"><div><b>'+esc(t.name)+'・'+esc(l.name)+'</b><small>ベスト '+(rec?rec.best+' / 10問':'未挑戦')+'　'+(rec?rec.rounds+'回挑戦':'')+'</small></div><button id="scale-start" class="primary">10問スタート →</button></div><div class="callout"><b>読み取りのポイント</b><p>'+esc(t.rule)+'</p><p class="muted">基礎・標準は目盛りに合う値、発展は目分量（ものさしは端の差）。目分量は基準値から最小目盛りの1/10以内の差を許容します。</p></div>'+
   '<p class="muted">時間制限なし。10問を終えると最高点と挑戦回数を端末内に保存します。途中の問題・復習結果は保存しません。</p>'+(storageError?'<p class="notice" role="status">'+esc(storageError)+'</p>':'')+'</section>'+common(),focus);
   on('back',()=>nav('home'));bind('[data-scale-tool]',el=>{toolId=el.dataset.scaleTool;menu(false);main.querySelector('[data-scale-tool="'+toolId+'"]')?.focus()});bind('[data-scale-level]',el=>{level=el.dataset.scaleLevel;menu(false);main.querySelector('[data-scale-level="'+level+'"]')?.focus()});on('scale-start',()=>startRound());
 }
 function question(focus){
   const q=round[index],t=S.getTool(q.id),a=answers[index],answered=!!a,done=answers.filter(x=>x.correct).length;
   const feedback=answered?'<div class="scale-feedback '+(a.correct?'is-correct':'is-wrong')+'" role="status"><b>'+esc(a.correct?'✓ 正解！':'読み方を確認しよう')+'</b><p>あなたの答え：'+esc(S.fmt(a.entered))+' '+esc(t.unit)+'<br>'+esc(q.estimate?'基準となる値：':'正解：')+esc(S.fmt(q.value))+' '+esc(t.unit)+'</p><p>'+esc(S.explain(q))+'</p><p class="muted">'+esc(t.rule)+'</p></div>':'';
   render(back()+title(t.name,t.prompt)+'<div class="scale-round-head"><button id="scale-menu">← 器具・難しさを選ぶ</button><div><b>第 '+(index+1)+' / '+round.length+' 問</b><small>'+done+' 問正解'+(review?' ／ 復習中':'')+'</small></div></div>'+
   '<div class="scale-progress" aria-hidden="true"><i style="width:'+((index+(answered?1:0))/round.length*100)+'%"></i></div><div class="scale-workspace"><section class="panel stack scale-stage"><div class="label-row"><b>目盛り</b><button id="scale-zoom" aria-pressed="'+zoom+'">'+(zoom?'縮小する':'拡大する')+'</button></div><div id="scale-scroller" tabindex="0" aria-label="目盛りの図。拡大時は横にスクロールできます。" class="scale-scroller '+(zoom?'scale-zoomed':'')+' '+(q.id==='ruler'?'scale-horizontal':'')+'"><canvas id="scale-canvas" role="img" aria-label="'+esc(t.name+'の目盛りの問題。文字で読み取る支援も使えます。')+'"></canvas></div><small class="muted">'+esc(q.estimate?'目盛りの間を1/10ずつに分けて考えよう。':'図の指す位置を数値で答えよう。')+'</small><button id="scale-assist" aria-expanded="'+assist+'">'+(assist?'文字のヒントを閉じる':'文字で読み取る支援')+'</button>'+(assist?'<p class="callout" role="status">'+esc(S.readAssist(q))+'</p>':'')+'</section>'+
   '<section class="panel stack scale-answer"><div class="label-row"><h2>答えを入力</h2><span class="portal-chip">'+esc(S.LEVELS.find(x=>x.id===level).name)+'</span></div><label for="scale-answer">数字だけ（単位 '+esc(t.unit)+'）</label><div class="scale-input-row"><input id="scale-answer" type="text" inputmode="decimal" maxlength="12" autocomplete="off" value="'+esc(input)+'" '+(answered?'readonly':'')+' placeholder="例：'+(q.id==='forcegauge'?'1.5':q.id==='ruler'?'3.2':'25')+'"><strong>'+esc(t.unit)+'</strong></div>'+
   '<div class="scale-keypad" role="group" aria-label="数字入力">'+['7','8','9','4','5','6','1','2','3','−','0','.'].map(k=>'<button data-scale-key="'+k+'" '+(answered?'disabled':'')+'>'+k+'</button>').join('')+'<button data-scale-key="clear" '+(answered?'disabled':'')+' class="scale-clear">クリア</button><button data-scale-key="backspace" '+(answered?'disabled':'')+'>1文字消す</button></div>'+
   '<p id="scale-validation" role="status" class="scale-validation">'+esc(notice)+'</p>'+
   (answered?feedback+'<button class="primary scale-submit" id="scale-next">'+(index+1===round.length?'結果を見る':'次の問題へ')+' →</button>':'<button class="primary scale-submit" id="scale-submit">答え合わせ</button>')+'</section></div>'+common(),focus);
   draw($('scale-canvas'),q,answered);
   on('back',()=>safeExit(()=>{screen='menu';nav('home')}));on('scale-menu',()=>safeExit(()=>{screen='menu';show(true)}));
   on('scale-zoom',()=>{zoom=!zoom;$('scale-scroller').classList.toggle('scale-zoomed',zoom);$('scale-zoom').setAttribute('aria-pressed',String(zoom));$('scale-zoom').textContent=zoom?'縮小する':'拡大する'});
   on('scale-assist',()=>{assist=!assist;question(false);$('scale-assist')?.focus()});
   const field=$('scale-answer');field.addEventListener('input',()=>{if(answered)return;input=field.value.slice(0,12);notice='';$('scale-validation').textContent=''});
   function submit(){if(answered||answers[index])return;const res=S.check(q,input);if(!res.valid){notice='数字を入力してね。小数は2桁まで。';$('scale-validation').textContent=notice;field.focus();return}answers[index]=res;notice='';question(false);$('scale-next')?.focus({preventScroll:true})}
   bind('[data-scale-key]',el=>{if(answered)return;const k=el.dataset.scaleKey;if(k==='clear')input='';else if(k==='backspace')input=input.slice(0,-1);else if(k==='−'){if(input.startsWith('-')||input.startsWith('−'))input=input.slice(1);else input='-'+input}else if(input.length<12)input+=k;field.value=input;notice='';$('scale-validation').textContent=''});
   field.addEventListener('keydown',e=>{if(e.key==='Enter'&&!answered){e.preventDefault();submit()}});
   on('scale-submit',submit);on('scale-next',()=>{if(!answers[index])return;if(index+1<round.length){index++;input='';notice='';assist=false;zoom=false;question(true)}else{screen='result';if(!review&&round.length===S.COUNT){db=S.record(db,toolId,level,answers.filter(x=>x.correct).length);persist()}show(true)}});
 }
 function result(focus){
   const good=answers.filter(a=>a.correct).length,missed=round.filter((_,i)=>!answers[i]?.correct),t=S.getTool(toolId),l=S.LEVELS.find(x=>x.id===level),rec=db.records[S.modeKey(toolId,level)];
   render(back()+title('読み取り練習の結果',t.name+'・'+l.name+(review?'（復習）':''))+
   '<section class="panel stack scale-result"><span class="eyebrow">RESULT</span><div class="scale-result-score">'+good+' <small>/ '+round.length+' 問正解</small></div><p>'+esc(good===round.length?'全部正解！ 実物でも目盛りを確かめよう。':'間違えた問題は読み方を確認して、もう一度挑戦しよう。')+'</p><p class="muted">'+(review?'復習の結果は10問のベスト記録に含めません。':storageError?esc(storageError):'ベスト '+rec?.best+' / 10問 ・ '+rec?.rounds+'回挑戦')+'</p>'+
   '<div class="scale-results-list">'+round.map((q,i)=>'<article class="scale-result-row"><b>'+(i+1)+'問目　'+(answers[i]?.correct?'✓ 正解':'× 復習')+'</b><small>入力 '+esc(S.fmt(answers[i].entered))+' '+esc(t.unit)+' ／ '+(q.estimate?'基準 ':'正解 ')+esc(S.fmt(q.value))+' '+esc(t.unit)+'</small><p>'+esc(S.explain(q))+'</p></article>').join('')+'</div>'+
   '<div class="scale-result-actions">'+(missed.length?'<button id="scale-review" class="primary">間違えた '+missed.length+' 問を復習</button>':'')+'<button id="scale-again" '+(!missed.length?'class="primary"':'')+'>新しい10問に挑戦</button><button id="scale-menu">器具を選び直す</button></div></section>'+common(),focus);
   on('back',()=>{screen='menu';nav('home')});on('scale-review',()=>startRound(missed));on('scale-again',()=>startRound());on('scale-menu',()=>{screen='menu';show(true)});
 }
 function show(focus){if(screen==='question')question(focus);else if(screen==='result')result(focus);else menu(focus)}
 return{show,goMenu};
}
return{create,draw};
});
