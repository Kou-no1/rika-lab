(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.LabPresentation=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){'use strict';
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function deck(id,g,ST){
 if(!g||!Array.isArray(g.steps)||!g.steps.length||!Array.isArray(g.materials)||!Array.isArray(g.safety))return[];
 return [{kind:'safety',title:'安全を確認する',short:'安全'},{kind:'materials',title:'用意するもの',short:'準備'},{kind:'conditions',title:'変える条件とそろえる条件',short:'条件'},...g.steps.map((_,i)=>({kind:'step',index:i,title:ST.get(id,g,i)?.title||'手順 '+(i+1),short:'手順 '+(i+1)})),{kind:'observe',title:'結果を記録して考えよう',short:'まとめ'}];
}
function clampIndex(i,len){return Math.max(0,Math.min(len-1,Number.isInteger(i)?i:0))}
function keyAction(k){const keys={ArrowRight:'next',PageDown:'next',ArrowLeft:'prev',PageUp:'prev',Home:'first',End:'last'};return Object.prototype.hasOwnProperty.call(keys,k)?keys[k]:null}
function screen(id,name,g,slides,index,opts){
 const {stepMedia:ST,read=escape,materialVisual=()=>'',stepVisual=()=>'',icon=()=>'',lessonFlow:LF,lessonReveal=false}=opts;
 if(!slides.length)return '';const i=clampIndex(index,slides.length),s=slides[i];
 const safety='<section class="presentation-safety" aria-label="安全上の注意"><h3>'+read('安全の注意（全文）')+'</h3><p><b>'+read(g.setting)+'</b> ・ '+read('先生・大人と確認してから実験しよう。')+'</p><ul>'+g.safety.map(v=>'<li>'+read(v)+'</li>').join('')+'</ul><p>'+read('学校では先生の指示、家庭では大人の見守りを優先してください。')+'</p></section>';
 let content='';
 if(s.kind==='safety')content='<div class="presentation-intro">'+icon('real','presentation-intro-art')+'<div><p class="presentation-lead">'+read('まず安全を確認しよう。')+'</p><p>'+read('道具や場所、実験方法は先生・大人が確認します。')+'</p></div></div>';
 if(s.kind==='materials')content='<div class="presentation-materials">'+g.materials.map(x=>'<article>'+materialVisual(x)+'<b>'+read(x)+'</b></article>').join('')+'</div>'+(g.alternatives?.length?'<details><summary>代用品について</summary><ul>'+g.alternatives.map(v=>'<li>'+read(v)+'</li>').join('')+'</ul></details>':'');
 if(s.kind==='conditions')content='<div class="presentation-conditions"><article><h3>'+read('変える条件')+'</h3><p>'+read(g.change)+'</p></article><article><h3>'+read('そろえる条件')+'</h3><p>'+read(g.fixed)+'</p></article></div>';
 if(s.kind==='step'){
   const row=ST.get(id,g,s.index),art=ST.illustration(id,g,s.index);
   const visual=art||stepVisual(g,g.steps[s.index],id,s.index);
   content='<div class="presentation-step'+(visual?' has-visual':'')+'">'+(visual?'<div class="presentation-visual">'+visual+'</div>':'')+'<div class="presentation-step-text">'+(row?'<p class="presentation-focus"><small>見るポイント</small>'+read(row.focus)+'</p>':'')+'<p class="presentation-original">'+read(g.steps[s.index])+'</p>'+(visual?'':'<p class="presentation-note">手順の絵がない場合も、先生と実物の器具を確認しよう。</p>')+'</div></div>';
 }
 if(s.kind==='observe')content='<div class="presentation-intro">'+icon('research','presentation-intro-art')+'<div><p class="presentation-lead">'+read(g.observe)+'</p><p>'+read('実際に観察したこと・測った値を、自分の記録用紙に書こう。')+'</p></div></div><div class="presentation-blank-table"><table><thead><tr>'+g.headers.map(x=>'<th scope="col">'+read(x)+'</th>').join('')+'</tr></thead><tbody><tr>'+g.headers.map(()=>'<td>＿＿</td>').join('')+'</tr></tbody></table><small>記録欄の見本。実測値・個人の記録は表示しません。</small></div>';
 if(s.lesson&&LF){const override=LF.content(id,g,s,opts,lessonReveal);if(override!==null)content=override}
 return '<div class="presentation-shell'+(s.lesson?' lesson-flow-shell':'')+'"><header class="presentation-top"><div><span class="presentation-eyebrow">'+(s.lesson?'授業提示モード・45分授業案':'授業提示モード・実物実験')+'</span><h2 id="presentation-name">'+read(name)+'</h2></div><button type="button" id="presentation-close">提示を閉じる ×</button></header><nav class="presentation-jump" aria-label="提示する場面を選ぶ">'+slides.map((v,j)=>'<button type="button" data-present-jump="'+j+'" aria-pressed="'+(i===j)+'" '+(i===j?'aria-current="step"':'')+'>'+escape(v.short)+'</button>').join('')+'</nav><div class="presentation-status" role="status">場面 '+(i+1)+' / '+slides.length+'　・　'+escape(s.short)+'</div><div class="presentation-scroll"><section class="presentation-content"><h1 id="presentation-heading" tabindex="-1">'+read(s.title)+'</h1>'+content+'</section>'+safety+'</div><footer class="presentation-controls"><button type="button" id="presentation-prev" '+(i===0?'disabled':'')+'>← 前へ</button><button type="button" class="primary" id="presentation-next">'+(i===slides.length-1?'提示を終える':'次へ →')+'</button><small>左右キーでも移動。実験の実施完了・記録保存を意味しません。</small></footer></div>';
}
function create(opt){
 const {document:doc,guideFor,nameFor,stepMedia:ST,lessonFlow:LF,toast=()=>{},before=()=>{},after=()=>{}}=opt;
 let active=null;
 function close(restore=true){
   if(!active)return false;const st=active;active=null;
   try{st.dialog.close()}catch{}st.dialog.remove();after();
   if(restore&&st.trigger?.isConnected!==false)st.trigger?.focus({preventScroll:true});return true
 }
 function show(index,keepReveal=false){
   const st=active;if(!st)return false;if(!keepReveal)st.revealed=false;st.index=clampIndex(index,st.slides.length);const d=st.dialog;
   d.innerHTML=screen(st.id,st.name,st.guide,st.slides,st.index,{...opt,lessonReveal:st.revealed});
   d.querySelectorAll('[data-step-diagram]').forEach(el=>ST.draw(el,el.dataset.stepDiagram));
   d.querySelectorAll('img[data-step-scene],img[data-tool-art]').forEach(img=>{const check=()=>{if(img.complete)img.hidden=img.naturalWidth===0};img.addEventListener('error',()=>{img.hidden=true});img.addEventListener('load',()=>{img.hidden=false});check()});
   const on=(id,fn)=>d.querySelector('#'+id)?.addEventListener('click',fn);
   d.querySelectorAll('[data-present-jump]').forEach(el=>el.addEventListener('click',()=>show(Number(el.dataset.presentJump))));
   on('presentation-close',()=>close());on('presentation-prev',()=>show(st.index-1));on('presentation-next',()=>st.index===st.slides.length-1?close():show(st.index+1));on('lesson-reveal',()=>{if(st.slides[st.index].kind!=='summary')return;st.revealed=!st.revealed;show(st.index,true);d.querySelector('#lesson-reveal')?.focus({preventScroll:true})});
   d.scrollTop=0;const scrolling=d.querySelector('.presentation-scroll');if(scrolling)scrolling.scrollTop=0;d.querySelector('#presentation-heading')?.focus({preventScroll:true});return true
 }
 function open(id,trigger,mode='procedure'){
   const g=guideFor(id),base=deck(id,g,ST),slides=mode==='lesson'?(LF?.deck(id,g,ST,base)||[]):base;if(!slides.length){if(mode==='lesson')toast('この授業の流れは準備中です。実物実験の手順提示をご利用ください。');return false}close(false);
   const dialog=doc.createElement('dialog');if(typeof dialog.showModal!=='function'){toast('この端末では授業提示モードを利用できません。実物ガイドを拡大してご利用ください。');return false}
   before();dialog.className='lesson-presentation';dialog.setAttribute('aria-labelledby','presentation-name');dialog.setAttribute('aria-describedby','presentation-heading');
   doc.body.appendChild(dialog);active={dialog,id,name:nameFor(id),guide:g,slides,index:0,trigger,revealed:false};
   dialog.addEventListener('cancel',e=>{e.preventDefault();close()});dialog.addEventListener('close',()=>{if(active?.dialog===dialog)close()});
   dialog.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;const action=keyAction(e.key);if(!action||!active||active.dialog!==dialog)return;e.preventDefault();const i=active.index;show(action==='next'?i+1:action==='prev'?i-1:action==='first'?0:active.slides.length-1)});
   try{dialog.showModal();show(0);return true}catch{close();toast('提示画面を開けませんでした。実物ガイドを利用してください。');return false}
 }
 return{open,close,show};
}
return{deck,clampIndex,keyAction,screen,create};
});