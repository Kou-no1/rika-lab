(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.PortalUI=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){'use strict';
function create(opt){
 const {core:C,guides:G,media:M,render,nav,openReal,openLearn,start,actualRecords,modelRecords,describeModel,toast,back,escape:esc,openScale}=opt,P=opt.portalCore,$=id=>document.getElementById(id),main=$('main');
 const on=(id,fn)=>$(id)?.addEventListener('click',fn),bind=(sel,fn)=>main.querySelectorAll(sel).forEach(el=>el.addEventListener('click',()=>fn(el)));
 const heading=(k,title,desc)=>'<section class="portal-heading"><span class="eyebrow">'+esc(k)+'</span><h1>'+esc(title)+'</h1><p>'+esc(desc)+'</p></section>';
 const source=(url,label)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>';
 const goButtons=id=>id==='circuit'?'<div class="portal-links"><a class="primary room-link" href="https://kou-no1.github.io/denki-no-hoshi/" target="_blank" rel="noopener noreferrer">でんきのほしへ（別タブ） ↗</a><button data-portal-real="circuit">基本回路の実物ガイド</button></div><small class="muted">電気は専用アプリで学びます。公開先への接続は未確認です。</small>':'<div class="portal-links"><button class="primary" data-portal-start="'+esc(id)+'">画面で実験</button><button data-portal-real="'+esc(id)+'" class="real-entry">実物で試す</button><button data-portal-learn="'+esc(id)+'">しくみを知る</button></div>';
 const wireLinks=()=>{bind('[data-portal-start]',el=>start(el.dataset.portalStart));bind('[data-portal-real]',el=>openReal(el.dataset.portalReal));bind('[data-portal-learn]',el=>openLearn(el.dataset.portalLearn));};
 let gradeId='g3',equipmentGroup='all',equipmentId=null,equipmentQuery='',equipmentMode='list',quizIndex=0,quizAnswers=[],researchId=null,step=0,db=P.empty(),locked=false,saveError='';
 try{const raw=localStorage.getItem(P.KEY);if(raw)db=P.normalize(JSON.parse(raw),C.ids)}catch(err){locked=true;saveError='以前の自由研究データを読み込めませんでした。元データを保護しています。JSONで退避または復元してください。'}
 function grade(focus){
   const g=P.GRADES.find(x=>x.id===gradeId)||P.GRADES[0];
   const item=(id,ext)=>{const e=C.experiments[id];return '<article class="unit-lab"><div class="unit-lab-head"><span class="portal-chip '+(ext?'extension':'')+'">'+(ext?'発展・関連':'授業関連')+'</span><small>'+esc(id==='circuit'?'電気・磁気':e.grade)+'</small></div><h3>'+esc(id==='circuit'?'でんきのほし':e.name)+'</h3><p>'+esc(id==='circuit'?'学年に応じた電気・磁気のミッションを専用アプリで選ぼう。':e.intro)+'</p>'+goButtons(id)+'</article>'};
   render(back()+heading('CURRICULUM / 学年・単元','学年から実験をさがす','今の学習に関係する実験と、もっと深める発展の実験を見つけよう。')+
   '<div class="portal-grade-select" role="group" aria-label="学年・科目を選ぶ">'+P.GRADES.map(x=>'<button data-grade="'+x.id+'" aria-pressed="'+(g.id===x.id)+'"><b>'+esc(x.label)+'</b><small>'+x.units.length+'つの単元</small></button>').join('')+'</div>'+
   '<section class="portal-unit-head"><div><span class="eyebrow">LEARNING PATH</span><h2>'+esc(g.label)+'</h2><p>'+esc(g.aim)+'</p></div><p class="muted">授業関連は題材との対応です。実験内の数式・用語には上の学年の内容もあります。</p></section>'+
   g.units.map((u,i)=>'<section class="portal-unit"><header><span class="portal-step">'+String(i+1).padStart(2,'0')+'</span><h2>'+esc(u.name)+'</h2></header><div class="unit-labs">'+u.main.map(id=>item(id,false)).join('')+u.extension.map(id=>item(id,true)).join('')+'</div></section>').join('')+
   '<aside class="portal-notice"><b>教材の範囲について</b><p>平成29・30年告示の学習指導要領の題材を参考に整理した、現在収録している実験への案内です。全単元を網羅していません。高校は履修科目により学年が異なります。授業時期・教科書の扱いは学校で確認してください。</p><p>'+source(P.SOURCES.curriculum,'文部科学省 学習指導要領・解説')+' ／ '+source(P.SOURCES.elementary,'小学校理科')+' ／ '+source(P.SOURCES.middle,'中学校理科')+' ／ '+source(P.SOURCES.high,'高校理科')+'</p></aside>',focus);
   on('back',()=>nav('home'));bind('[data-grade]',el=>{gradeId=el.dataset.grade;grade(false);main.querySelector('[data-grade="'+gradeId+'"]')?.focus({preventScroll:true})});wireLinks();
 }

 const imageExamples={stand:'pendulum',leverkit:'lever'};
 const scaleIds=['cylinder','thermometer','forcegauge','ruler'];
 const equipmentImage=(id,mode='card')=>{
   const a=M.getEquipment(id);
   const fallback='<span class="equipment-img-fallback"'+(a?' hidden':'')+'>'+(mode==='quiz'?'画像が表示されない場合はヒントで考えよう。':a?'画像を表示できません':'器具単体の画像は準備中')+'</span>';
   return '<span class="equipment-art equipment-art-'+mode+'">'+(a?'<img data-equipment-image="'+esc(id)+'" src="./'+esc(a.path)+'" alt="'+(mode==='card'?'':mode==='quiz'?'器具名クイズの出題イラスト':esc(a.alt)+'（生成イラスト）')+'" width="'+a.width+'" height="'+a.height+'" loading="'+(mode==='card'?'lazy':'eager')+'" decoding="async">':'')+fallback+'</span>';
 };
 function bindEquipmentArt(){main.querySelectorAll('img[data-equipment-image]').forEach(img=>{const fallback=img.nextElementSibling,apply=()=>{if(img.complete){const good=img.naturalWidth>0;img.hidden=!good;if(fallback)fallback.hidden=good}};img.addEventListener('load',()=>{img.hidden=false;if(fallback)fallback.hidden=true});img.addEventListener('error',()=>{img.hidden=true;if(fallback)fallback.hidden=false});apply()})}
 const quizIds=()=>P.EQUIPMENT.filter(e=>M.getEquipment(e.id)).map(e=>e.id);
 function resetEquipmentQuiz(){equipmentMode='quiz';equipmentId=null;quizIndex=0;quizAnswers=[];equipment(true)}
 function openEquipmentDetail(id){equipmentMode='list';equipmentId=id;equipment(true)}
 function renderEquipmentQuiz(focus){
   const ids=quizIds(),q=P.equipmentQuiz(ids,quizIndex),lookup=id=>P.EQUIPMENT.find(e=>e.id===id);
   const listButton='<button class="portal-back" id="equipment-list">← 器具の一覧にもどる</button>';
   if(!q){
     const score=P.equipmentQuizScore(ids,quizAnswers);
     render(back()+heading('EQUIPMENT / PRACTICE','器具名クイズの結果','器具の外観・用途と名前を結びつけよう。')+listButton+
      '<section class="panel stack equipment-quiz-result"><span class="eyebrow">RESULT</span><h2>'+score.correct+' / '+score.total+' 問正解</h2><p>'+esc(score.correct===score.total?'すべての名前を見つけられたね！':'迷った器具を図鑑でもう一度確認しよう。')+'</p>'+
      (score.missed.length?'<div class="equipment-review">'+score.missed.map(id=>'<button data-equipment-review="'+esc(id)+'">'+esc(lookup(id).name)+'を確認 →</button>').join('')+'</div>':'')+
      '<button class="primary" id="equipment-retry">もう一度挑戦する</button></section>',focus);
     on('back',()=>nav('home'));on('equipment-list',()=>{equipmentMode='list';equipmentId=null;equipment(true)});on('equipment-retry',resetEquipmentQuiz);bind('[data-equipment-review]',el=>openEquipmentDetail(el.dataset.equipmentReview));return;
   }
   const e=lookup(q.answer),chosen=quizAnswers[quizIndex],answered=typeof chosen==='string',ok=answered&&chosen===q.answer;
   render(back()+heading('EQUIPMENT / PRACTICE','この器具の名前は？','画像と用途を見て、器具の名前を選ぼう。時間制限はありません。')+listButton+
   '<section class="panel stack equipment-quiz"><div class="label-row"><b>第 '+(quizIndex+1)+' / '+q.total+' 問</b><small class="muted">外観・用途の確認</small></div><div class="equipment-progress" aria-hidden="true"><i style="width:'+((quizIndex+(answered?1:0))/q.total*100)+'%"></i></div>'+
   '<div class="equipment-quiz-main">'+equipmentImage(e.id,'quiz')+'<div class="equipment-quiz-options"><div class="equipment-clue"><b>ヒント・用途</b><p>'+esc(e.what)+'</p></div><div class="equipment-answer-grid" role="group" aria-label="器具名の選択肢">'+q.options.map(id=>'<button data-equipment-answer="'+esc(id)+'" '+(answered?'disabled':'')+' aria-pressed="'+(chosen===id)+'" class="'+(answered&&id===q.answer?'answer-correct':answered&&id===chosen?'answer-incorrect':'')+'">'+(answered&&id===q.answer?'✓ ':answered&&id===chosen?'× ':'')+esc(lookup(id).name)+'</button>').join('')+'</div>'+
   (answered?'<div class="equipment-feedback" role="status"><b>'+esc(ok?'正解！':'答えを確認しよう')+'</b><p>正解：'+esc(e.name)+'</p><p>'+esc(e.what)+'</p><small>安全：'+esc(e.safety)+'</small></div>':'<p class="muted">ヒントだけで答えても大丈夫。</p>')+
   '<button class="primary" id="equipment-next" '+(!answered?'disabled':'')+'>'+(quizIndex+1===q.total?'結果を見る':'次の問題へ')+' →</button></div></div><p class="muted equipment-image-note">生成イラストは外観の参考です。目盛りや数値を読む問題ではありません。学習履歴には記録しません。</p></section>',focus);
   on('back',()=>nav('home'));on('equipment-list',()=>{equipmentMode='list';equipmentId=null;equipment(true)});bindEquipmentArt();
   bind('[data-equipment-answer]',el=>{if(answered||!q.options.includes(el.dataset.equipmentAnswer))return;quizAnswers[quizIndex]=el.dataset.equipmentAnswer;renderEquipmentQuiz(false);$('equipment-next')?.focus({preventScroll:true})});
   on('equipment-next',()=>{if(!answered)return;quizIndex++;renderEquipmentQuiz(true)});
 }
 function equipment(focus){
   if(equipmentMode==='quiz'){renderEquipmentQuiz(focus);return}
   const groups=['all',...new Set(P.EQUIPMENT.map(x=>x.group))];
   const e=P.EQUIPMENT.find(x=>x.id===equipmentId);
   if(e){
     const a=M.getEquipment(e.id),aid=imageExamples[e.id],related=aid&&M.get(aid,false);
     const picture=a?'<figure class="equipment-figure equipment-figure-dedicated">'+equipmentImage(e.id,'detail')+'<figcaption>器具単体の生成イラスト（外観の参考）。画像の目盛り・表示値は読み取り練習に使用しません。製品の仕様は器具ごとに異なります。</figcaption></figure>':related?'<figure class="equipment-figure"><img src="./'+esc(related.path)+'" alt="'+esc(related.alt)+'（関連する実験の生成イラスト）" width="'+related.width+'" height="'+related.height+'"><figcaption>関連実験の紹介用生成イラスト。器具単体の画像は準備中です。</figcaption></figure>':'';
     render(back()+heading('EQUIPMENT / 器具図鑑',e.name,e.what)+'<button class="portal-back" id="equipment-list">← 器具の一覧にもどる</button>'+
     (scaleIds.includes(e.id)?'<button class="primary equipment-scale-link" id="equipment-scale-detail">この器具の目盛りを読む練習 →</button>':'')+'<section class="equipment-detail">'+picture+'<div class="panel stack"><div class="label-row"><span class="portal-chip">'+esc(e.group)+'</span><small>'+esc(e.reading)+'</small></div><h2>使い方の基本</h2><ol class="portal-numbered">'+e.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol><div class="safety-box"><h3>安全上の注意</h3><p>'+esc(e.safety)+'</p><p>実際には器具の説明書・学校のルール・先生や保護者の指示を優先してください。</p></div></div></section>'+
     '<section class="portal-unit"><header><h2>この器具を使う実験・関連する実験</h2></header><div class="unit-labs">'+e.labs.map(id=>'<article class="unit-lab"><h3>'+esc(C.experiments[id].name)+'</h3>'+goButtons(id)+'</article>').join('')+'</div></section><p class="portal-notice muted">器具の基本操作をまとめた独自教材です。参考：'+source(P.SOURCES.guide,'文部科学省 小学校理科の観察・実験の手引き')+'。器具の種類により操作が異なる場合があります。</p>',focus);
     on('back',()=>nav('home'));on('equipment-list',()=>{equipmentId=null;equipment(true)});on('equipment-scale-detail',()=>openScale(e.id));bindEquipmentArt();wireLinks();return;
   }
   const entries=P.findEquipment(equipmentGroup,'');
   const cards=entries.map(x=>'<button class="equipment-card equipment-card-visual" data-equipment="'+esc(x.id)+'">'+equipmentImage(x.id,'card')+'<span class="equipment-card-copy"><span class="portal-chip">'+esc(x.group)+'</span><small class="equipment-reading">'+esc(x.reading)+'</small><strong>'+esc(x.name)+'</strong><span class="equipment-what">'+esc(x.what)+'</span><span class="equipment-open">使い方・注意を見る →</span></span></button>').join('');
   render(back()+heading('EQUIPMENT / 器具図鑑','実験器具をしらべる','名前・使い方・安全上の注意を確認してから実験しよう。')+
   '<section class="equipment-toolbar no-print"><div><label for="equipment-search">器具をさがす</label><div class="equipment-search-row"><input id="equipment-search" type="search" maxlength="80" autocomplete="off" placeholder="例：はかり、温度計" value="'+esc(equipmentQuery)+'"><button id="equipment-clear">クリア</button></div><small class="muted">名前・ひらがな・用途で検索できます。</small></div><div class="equipment-practice-links"><button id="equipment-quiz" class="primary">器具名クイズ（'+quizIds().length+'問） →</button><button id="equipment-scale" class="primary">目盛り読み取りラボ →</button></div></section>'+
   '<div class="portal-filter" role="group" aria-label="器具の種類">'+groups.map((g,i)=>'<button data-equipment-group="'+i+'" aria-pressed="'+(g===equipmentGroup)+'">'+esc(g==='all'?'すべて':g)+'</button>').join('')+'</div><p class="muted" id="equipment-count" aria-live="polite"></p>'+
   '<div class="equipment-grid">'+cards+'</div><p id="equipment-empty" class="callout" hidden>見つかりませんでした。別の名前で検索するか、種類を「すべて」にしてみよう。</p>'+
   '<p class="portal-notice muted">写真風の画像はGPT Imagesによる器具外観の参考イラストで、実物写真ではありません。目盛りや表示値の読み取りには使わないでください。器具の名称・用途はすべて掲載し、未制作の画像は準備中と表示します。参考：'+source(P.SOURCES.guide,'文部科学省 小学校理科の観察・実験の手引き')+'。</p>',focus);
   const apply=()=>{const matches=new Set(P.findEquipment(equipmentGroup,equipmentQuery).map(x=>x.id));let count=0;main.querySelectorAll('[data-equipment]').forEach(el=>{el.hidden=!matches.has(el.dataset.equipment);if(!el.hidden)count++});$('equipment-count').textContent=count+' / '+P.EQUIPMENT.length+' 種類の器具';$('equipment-empty').hidden=count!==0};
   on('back',()=>nav('home'));on('equipment-quiz',resetEquipmentQuiz);on('equipment-scale',()=>openScale());$('equipment-search').addEventListener('input',()=>{equipmentQuery=$('equipment-search').value.slice(0,80);apply()});on('equipment-clear',()=>{equipmentQuery='';$('equipment-search').value='';apply();$('equipment-search').focus()});bind('[data-equipment-group]',el=>{equipmentGroup=groups[Number(el.dataset.equipmentGroup)];equipment(false);main.querySelector('[data-equipment-group="'+el.dataset.equipmentGroup+'"]')?.focus({preventScroll:true})});bind('[data-equipment]',el=>openEquipmentDetail(el.dataset.equipment));bindEquipmentArt();apply();
 }
 const today=()=>new Date().toISOString(),newId=()=>globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);
 function persist(){if(locked)return false;try{localStorage.setItem(P.KEY,JSON.stringify(db));saveError='';return true}catch(e){saveError='端末に保存できません。JSONバックアップを保存してください。';return false}}
 function status(){const el=$('research-status');if(el)el.textContent=saveError||'✓ この端末に下書きを保存しています。'}
 function download(value,name){const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 const chosen=()=>db.projects.find(x=>x.id===researchId);
 function openProject(id){researchId=id;step=0;research(true)}
 function makeProject(labId=''){if(db.projects.length>=P.MAX){toast('研究の上限です。JSONで保存し、不要な研究を整理してください。');return}const now=today(),p=P.create(newId(),now,labId,labId?C.experiments[labId]:null,labId?G[labId]:null);P.normalizeProject(p,C.ids);db.projects.unshift(p);persist();openProject(p.id)}
 function setField(p,k,value){const field=P.FIELDS.find(x=>x[0]===k);if(!field||typeof value!=='string'||value.length>field[2])return;p.fields[k]=value;p.updatedAt=today();persist();status();const pr=P.progress(p),el=$('research-progress');if(el)el.textContent=pr.done+' / '+pr.total+' 項目を記入';const title=$('research-current-title');if(title&&k==='title')title.textContent=value.trim()||'題名未入力の研究'}
 function replaceResult(p,key,value){const lim=P.FIELDS.find(x=>x[0]===key)[2];if(value.length>lim){toast('転記できる長さを超えています。研究ノートを見ながら必要な結果を記入してください。');return}if(p.fields[key].trim()&&!confirm('この欄を選んだ研究ノートの内容で置き換えますか？'))return;setField(p,key,value);const el=$('research-'+key);if(el)el.value=value;toast('研究ノートの内容を転記しました。')}
 const sections=[['疑問と予想',['title','question','prediction']],['実験の計画',['change','fixed','materials','steps','safety']],['観察・結果',['actual','model']],['考察・まとめ',['conclusion','next','sources']]];
 const help={title:'何について調べる？',question:'何を変えると、どうなるのかな？',prediction:'どうなると思う？ そう考えた理由は？',change:'一度に変える条件は一つに絞ろう。観察だけの場合は観察の観点を書こう。',fixed:'同じにする条件や測り方を書こう。',materials:'道具・材料を具体的に。',steps:'順番、測る量、何回測るかを自分で決めよう。',safety:'大人と確認すること、やってはいけないこと。',actual:'実際に観察・測定した結果だけを書く。まだ実験していなければ空欄のまま。',model:'画面の計算結果は実測値と分けて書こう。使わなかったら空欄でよい。',conclusion:'実際の結果を根拠に、予想と同じか、違ったか考えよう。',next:'うまくいかなかったこと、次に確かめたいこと。',sources:'参考にした本・ウェブページ・調べた日など。'};
 function fieldMarkup(p,key){const [k,label,limit]=P.FIELDS.find(x=>x[0]===key);return '<div class="research-field"><label for="research-'+k+'">'+esc(label)+'</label><small>'+esc(help[k])+'</small>'+(k==='title'?'<input type="text" id="research-'+k+'" data-research-field="'+k+'" maxlength="'+limit+'" value="'+esc(p.fields[k])+'">':'<textarea id="research-'+k+'" data-research-field="'+k+'" maxlength="'+limit+'" rows="'+(['steps','actual','model','conclusion'].includes(k)?6:3)+'">'+esc(p.fields[k])+'</textarea>')+'</div>'}
 const dateLabel=date=>new Date(date).toLocaleDateString('ja-JP');
 function evidence(p){const ar=actualRecords().filter(r=>!p.labId||p.labId===r.experimentId).slice(0,5),vr=modelRecords().filter(r=>!p.labId||p.labId===r.experimentId).slice(0,5);
 const list=(rows,kind)=>rows.length?rows.map((r,i)=>'<button class="evidence-card" data-copy-'+kind+'="'+i+'"><b>'+esc(C.experiments[r.experimentId]?.name||r.experimentId)+'</b><small>'+esc(dateLabel(r.date))+'</small><span>この記録を転記 →</span></button>').join(''):'<p class="muted">転記できる関連記録はまだありません。</p>';
 return {ar,vr,html:'<section class="evidence-panel"><h3>研究ノートから転記（任意）</h3><p class="muted">自分で保存した記録だけを転記します。写真はコピーしません。実測とモデルの値は別欄に入ります。</p><h4>実物の実験</h4><div class="evidence-list">'+list(ar,'actual')+'</div><h4>仮想実験</h4><div class="evidence-list">'+list(vr,'model')+'</div></section>'}}
 function report(p,planOnly){const keys=planOnly?['question','prediction','change','fixed','materials','steps','safety','sources']:['question','prediction','change','fixed','materials','steps','safety','actual','model','conclusion','next','sources'];return '<header><small>まなびたね / 理科ラボ</small><h1>'+esc(p.fields.title.trim()||'題名未入力の研究')+'</h1><p>'+(planOnly?'自由研究の計画書':'自由研究レポート')+'　／　日付：＿＿＿＿＿　名前：＿＿＿＿＿（紙に記入）</p></header>'+keys.map((k,i)=>{const f=P.FIELDS.find(x=>x[0]===k);return '<section><h2>'+(i+1)+'. '+esc(f[1])+'</h2><div class="report-answer">'+(p.fields[k].trim()?esc(p.fields[k]):'<span class="muted">未記入</span>')+'</div></section>'}).join('')+'<footer>実測・観察とモデル計算は区別します。安全を事前に大人と確認してください。未記入の欄は結果を示していません。</footer>'}
 function print(p,planOnly){const old=$('research-print-sheet');old?.remove();const el=document.createElement('section');el.id='research-print-sheet';el.className='research-print-sheet';el.innerHTML=report(p,planOnly);main.appendChild(el);document.body.classList.add('print-research');window.print()}
 window.addEventListener('afterprint',()=>{document.body.classList.remove('print-research');$('research-print-sheet')?.remove()});
 function research(focus){
   const p=chosen();
   if(p){
     const [label,keys]=sections[step],pr=P.progress(p),ev=step===2?evidence(p):null;
     render(back()+heading('RESEARCH / 自由研究','自由研究をまとめる','自分で疑問を見つけ、計画し、実際に観察して、結果から考えよう。')+
     '<div class="research-top"><button id="research-list">← 研究の一覧</button><div><b id="research-current-title">'+esc(p.fields.title.trim()||'題名未入力の研究')+'</b><small id="research-progress">'+pr.done+' / '+pr.total+' 項目を記入</small></div><button id="research-single">この研究をJSON保存</button></div>'+
     '<div class="research-steps" role="group" aria-label="研究の段階">'+sections.map(([name],i)=>'<button data-research-step="'+i+'" aria-pressed="'+(i===step)+'"><span>'+String(i+1).padStart(2,'0')+'</span><b>'+esc(name)+'</b></button>').join('')+'</div>'+
     '<p class="save-status" role="status" id="research-status">'+esc(saveError||'この端末に入力内容を自動保存します。')+'</p>'+
     '<section class="panel stack research-editor"><h2>'+esc(label)+'</h2>'+(p.labId?'<div class="research-related"><b>参考にする実験：'+esc(C.experiments[p.labId].name)+'</b><small>計画のひな形は自分の実験に合わせて書き換えてね。予想・結果・考察は自分で記入する。</small>'+goButtons(p.labId)+'</div>':'')+
     keys.map(k=>fieldMarkup(p,k)).join('')+(ev?ev.html:'')+
     '<div class="research-nav"><button id="research-prev" '+(step===0?'disabled':'')+'>← 前へ</button>'+(step<3?'<button class="primary" id="research-next">次の段階へ →</button>':'<button class="primary" id="research-report">レポートを印刷 / PDF</button>')+'</div><div class="actions-row no-print"><button id="research-plan">計画書を印刷 / PDF</button><button id="research-all-print">レポートを印刷 / PDF</button></div></section>'+
     (step===3?'<details class="panel"><summary>レポートの内容をプレビュー</summary><div class="report-preview">'+report(p,false)+'</div></details>':'')+
     '<p class="portal-notice muted">研究は端末内に保存します。氏名・学校名などの個人情報は入力しないでください。入力数は完成度や科学的な正しさを示しません。</p>',focus);
     on('back',()=>nav('home'));on('research-list',()=>{researchId=null;research(true)});on('research-single',()=>download({schemaVersion:1,kind:P.KIND,projects:[p]},'rika-lab-research.json'));
     main.querySelectorAll('[data-research-field]').forEach(el=>el.addEventListener('input',()=>{setField(p,el.dataset.researchField,el.value);const preview=main.querySelector('.report-preview');if(preview)preview.innerHTML=report(p,false)}));
     bind('[data-research-step]',el=>{step=Number(el.dataset.researchStep);research(true)});on('research-prev',()=>{if(step>0){step--;research(true)}});on('research-next',()=>{if(step<3){step++;research(true)}});on('research-plan',()=>print(p,true));on('research-all-print',()=>print(p,false));on('research-report',()=>print(p,false));
     if(ev){bind('[data-copy-actual]',el=>{const r=ev.ar[Number(el.dataset.copyActual)];if(r)replaceResult(p,'actual',P.formatActual(r,G[r.experimentId]))});bind('[data-copy-model]',el=>{const r=ev.vr[Number(el.dataset.copyModel)];if(r)replaceResult(p,'model',describeModel(r))})}wireLinks();return;
   }
   render(back()+heading('RESEARCH / 自由研究','自由研究メーカー','テーマを決めて、予想、計画、実験、考察を一つのレポートにまとめよう。')+
   '<div class="research-home-actions"><button class="primary" id="research-new">＋ 自分のテーマで研究を始める</button><button id="research-backup">全研究をJSON保存</button><button id="research-import">JSONを読み込む</button></div><input id="research-file" type="file" accept="application/json,.json" hidden>'+
   '<p class="save-status" role="status" id="research-status">'+esc(saveError||('端末内に最大'+P.MAX+'件まで研究を保存できます。'))+'</p>'+
   '<section class="portal-unit"><header><h2>続きから研究する</h2></header><div class="research-projects">'+(db.projects.length?db.projects.map((p,i)=>{const pr=P.progress(p);return '<article class="research-project"><b>'+esc(p.fields.title.trim()||'題名未入力の研究')+'</b><small>更新 '+esc(dateLabel(p.updatedAt))+' ／ '+pr.done+' / '+pr.total+' 項目を記入</small><div class="project-meter"><i style="width:'+pr.done/pr.total*100+'%"></i></div><div class="actions-row"><button class="primary" data-project-open="'+i+'">続きを書く →</button><button data-project-delete="'+i+'">削除</button></div></article>'}).join(''):'<p class="callout">まだ研究はありません。新しく作るか、下のテーマから始めよう。</p>')+'</div></section>'+
   '<section class="portal-unit"><header><h2>テーマのヒントから始める</h2></header><p class="muted">家庭で大人と試せる観察・実験の例。準備物や計画のひな形を入れますが、予想・観察結果・考察は空欄です。</p><div class="research-templates">'+P.TEMPLATES.map(id=>'<button data-project-template="'+id+'" class="research-template"><span class="portal-chip">'+esc(C.experiments[id].room||'力と運動')+'</span><b>'+esc(C.experiments[id].name)+'</b><small>'+esc(C.experiments[id].question)+'</small><span>このテーマで始める →</span></button>').join('')+'</div></section>'+
   '<p class="portal-notice muted">学校や大人の安全確認のもとで実施してください。氏名・学校名などを入力せず、共有端末では研究のJSON管理に注意してください。</p>',focus);
   on('back',()=>nav('home'));on('research-new',()=>makeProject());on('research-backup',()=>download(db,'rika-lab-research-backup.json'));on('research-import',()=>$('research-file').click());bind('[data-project-template]',el=>makeProject(el.dataset.projectTemplate));bind('[data-project-open]',el=>{const p=db.projects[Number(el.dataset.projectOpen)];if(p)openProject(p.id)});bind('[data-project-delete]',el=>{const i=Number(el.dataset.projectDelete);if(!db.projects[i]||!confirm('この自由研究を削除しますか？実物・仮想実験の記録は残ります。'))return;db.projects.splice(i,1);persist();research(false)});
   $('research-file').onchange=async ev=>{const f=ev.target.files?.[0];if(!f)return;try{if(f.size>2e6)throw Error('ファイルが大きすぎます');const imported=P.normalize(JSON.parse(await f.text()),C.ids);if($('research-file')!==ev.target)return;const sameIds=new Set(db.projects.map(x=>x.id)),incoming=imported.projects.filter(x=>!sameIds.has(x.id));if(incoming.length+db.projects.length>P.MAX)throw Error('研究件数が上限を超えます');if(locked){if(!confirm('以前の保存データは読めませんでした。現在画面内にある研究も選んだバックアップで置き換えますか？必要なら先にJSONを保存してください。'))return;const next=imported;try{localStorage.setItem(P.KEY,JSON.stringify(next));db=next;locked=false;saveError=''}catch(e){throw Error('復元の保存ができません。元データはそのままです。')}}else{db.projects=[...incoming,...db.projects];persist()}research(false);toast(saveError?'画面に研究を読み込みました。端末に保存できないためJSONに退避してください。':'研究を読み込みました。通常の追加では同じIDの既存研究を上書きしません。')}catch(e){toast('読み込めません：'+e.message)}finally{if($('research-file')===ev.target)ev.target.value=''}};
 }
 return {grade,equipment,research};
}
return {create};
});
