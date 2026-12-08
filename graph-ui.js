(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./graph-core.js'));else root.GraphUI=factory(root.GraphCore);})(typeof globalThis!=='undefined'?globalThis:this,function(G){'use strict';
function draw(canvas,s){
 if(!canvas)return;const ctx=canvas.getContext('2d');if(!ctx)return;const W=900,H=440,L=102,R=850,T=66,B=344;
 canvas.width=W;canvas.height=H;ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);
 const line=(x,y,x2,y2,col='#344d5a',thick=1)=>{ctx.strokeStyle=col;ctx.lineWidth=thick;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke()};
 const text=(s,x,y,size=15,align='center',col='#253f4b')=>{ctx.fillStyle=col;ctx.font='600 '+size+'px sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(String(s),x,y)};
 const dot=(x,y,r,col)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=col;ctx.fill()};
 const trunc=(s,n)=>Array.from(s).length>n?Array.from(s).slice(0,n-1).join('')+'…':s;
 const a=G.analyze(s);text(trunc(s.title||'実験結果',44),W/2,22,22);text(G.SOURCES[s.source]+' ／ 平均・最小〜最大',W/2,48,14);
 if(!a.ready){text(a.errors.length?'入力エラーを直すとグラフが表示されます。':'条件と測定値を入力しよう。',W/2,H/2,20);return}
 const d=G.domain(s,a),Y=n=>B-(B-T)*(n-d.min)/(d.max-d.min);
 const nY=Math.min(12,Math.round((d.max-d.min)/d.step));
 for(let j=0;j<=nY;j++){const n=d.min+j*d.step,yy=Y(n);line(L,yy,R,yy,Math.abs(n)<d.step/1000?'#617985':'#dce6ea',Math.abs(n)<d.step/1000?1.8:1);text(G.axisFmt(Math.abs(n)<d.step/1000?0:n),L-10,yy,14,'right')}
 line(L,T,L,B,'#526d78',1.5);text(trunc(G.withUnit(s.yLabel,s.yUnit),25),L,59,13,'left');
 const color='#216a91',range='#835820';
 function point(x,p,bar=false,width=0){let y=Y(p.mean);if(bar){const zero=Y(0);ctx.fillStyle='#9cc9de';ctx.fillRect(x-width/2,Math.min(y,zero),width,Math.abs(y-zero));line(x-width/2,y,x+width/2,y,color,2)}if(p.n>1){const lo=Y(p.min),hi=Y(p.max);line(x,hi,x,lo,range,2);line(x-6,hi,x+6,hi,range,2);line(x-6,lo,x+6,lo,range,2)}dot(x,y,4.5,color)}
 if(s.type==='bar'){
   const step=(R-L)/a.eligible.length;
   a.eligible.forEach((p,i)=>{const x=L+step*(i+.5);if(p.mean!==null)point(x,p,true,Math.min(58,step*.62));else text('未測定',x,Y(0)-12,11);text(trunc(p.x,Math.max(3,Math.floor(step/13))),x,B+18,12)});
 }else{
   const xs=a.eligible.map(p=>p.xValue.value),lo=Math.min(...xs),hi=Math.max(...xs),span=hi-lo;
   const X=x=>span?L+(R-L)*(x-lo)/span:(L+R)/2;
   if(span>0){for(let j=0;j<=5;j++){const n=lo+span*j/5,x=X(n);line(x,T,x,B,'#e7eef0');line(x,B,x,B+5);text(G.axisFmt(n),x,B+18,13)}}else{const x=X(lo);line(x,B,x,B+5);text(G.axisFmt(lo),x,B+18,13)}
   for(let i=1;i<a.eligible.length;i++){const p=a.eligible[i-1],q=a.eligible[i];if(p.mean!==null&&q.mean!==null)line(X(p.xValue.value),Y(p.mean),X(q.xValue.value),Y(q.mean),color,2.7)}
   for(const p of a.eligible)if(p.mean!==null)point(X(p.xValue.value),p);else text('未測定',X(p.xValue.value),B-12,11);
 }
 line(L,B,R,B,'#526d78',1.5);text(trunc(G.withUnit(s.xLabel,s.xUnit),48),(L+R)/2,B+45,15);line(300,420,328,420,color,2);dot(314,420,4.5,color);text('平均',344,420,13,'left');line(473,414,473,426,range,2);line(467,414,479,414,range,2);line(467,426,479,426,range,2);text('最小〜最大（2回以上）',490,420,13,'left');
}
function table(s,esc){const a=G.analyze(s);return '<div class="table-wrap graph-summary-wrap"><table class="graph-summary"><thead><tr>'+[G.withUnit(s.xLabel,s.xUnit),'1回目','2回目','3回目','回数','平均'+(s.yUnit?'（'+s.yUnit+'）':'')].map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+G.tableRows(s).filter(r=>r.slice(0,4).some(x=>x.trim())).map(r=>'<tr>'+r.map(x=>'<td>'+esc(x||'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><small class="muted">空欄は未測定。平均は入力済みの回数で計算。表示は小数8桁まで丸めています。測定の精度に応じて考察してください。</small>'+(a.errors.length?'<p>入力エラーあり</p>':'')}
function report(s,esc,index=0){return '<section class="graph-attachment"><h3>'+esc(s.title||'実験結果')+'</h3><p><b>'+esc(G.SOURCES[s.source])+'</b>'+(s.provenance?' ／ '+esc(s.provenance):'')+'</p><div class="graph-chart-wrap"><canvas class="report-graph-canvas" data-report-graph="'+index+'" role="img" aria-label="'+esc(s.title+'のグラフ。数値は下の表でも確認できます。')+'"></canvas></div>'+table(s,esc)+'</section>'}
function drawReports(root,sheets){root.querySelectorAll('[data-report-graph]').forEach(el=>{const s=sheets[Number(el.dataset.reportGraph)];if(s)draw(el,s)})}
function create(opt){
 const {render,nav,back,escape:esc,toast,actualRecords,preview,ux}=opt,$=id=>document.getElementById(id),main=$('main');
 let db=G.empty(),id=null,blocked=false,error='';
 try{const raw=localStorage.getItem(G.KEY);if(raw)db=G.normalize(JSON.parse(raw))}catch(e){blocked=true;error='以前のグラフデータを読み込めません。元データを保護して保存を停止しています。'}
 const on=(id,fn)=>$(id)?.addEventListener('click',fn),bind=(sel,fn)=>main.querySelectorAll(sel).forEach(el=>el.addEventListener('click',()=>fn(el)));
 const now=()=>new Date().toISOString(),uid=()=>globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);
 const chosen=()=>db.sheets.find(s=>s.id===id),getSheets=()=>db.sheets.filter(s=>G.analyze(s).ready).map(G.normalizeSheet);
 function persist(){if(blocked)return false;try{localStorage.setItem(G.KEY,JSON.stringify(G.normalize(db)));error='';return true}catch(e){error='端末へ保存できません。JSONでバックアップしてください。';return false}}
 function save(s){s.updatedAt=now();persist();const el=$('graph-status');if(el)el.textContent=error||'✓ この端末に自動保存しています。'}
 function download(value,name,mime){const url=URL.createObjectURL(new Blob([value],{type:mime})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 const backup=()=>download(JSON.stringify(db,null,2),'rika-lab-graphs.json','application/json');
 const title=(head,sub)=>'<section class="portal-heading"><span class="eyebrow">DATA LAB / 実験結果</span><h1>'+esc(head)+'</h1><p>'+esc(sub)+'</p></section>';
 const presets=[['free','自分の実験','条件と単位を自由に決める'],['pendulum','ふりこの実験','長さと10往復の時間'],['friction','摩擦の実験','床材と動摩擦力'],['reflection','光の反射','入射角と反射角'],['density','物体の密度','物体と密度'],['dissolution','物のとけ方','水温ととけた量']];
 function add(s){if(db.sheets.length>=G.MAX){toast('グラフは最大12件です。バックアップ後に不要な記録を整理してください。');return}db.sheets.unshift(G.normalizeSheet(s));id=s.id;persist();show(true)}
 function menu(focus){
   const actual=actualRecords().filter(r=>Object.prototype.hasOwnProperty.call(G.IMPORTS,r.experimentId)).slice(0,12);
   render(back()+title('実験結果・グラフ作成ラボ','繰り返し測った値を表にまとめ、平均とばらつきから科学のきまりを考えよう。')+
   '<div class="graph-menu-actions"><button id="graph-backup">全グラフをJSON保存</button><button id="graph-import">JSONから読み込む</button></div><input type="file" id="graph-file" accept="application/json,.json" hidden><p class="save-status" id="graph-status" role="status">'+esc(error||'最大12件を端末内に保存できます。')+'</p>'+
   '<section class="portal-unit"><header><h2>新しくグラフを作る</h2></header><div class="graph-template-grid">'+presets.map(([key,name,desc])=>'<button data-graph-template="'+key+'">'+(key==='free'?ux?.icon('research')||'':preview?.(key)||'')+'<strong>'+esc(name)+'</strong><small>'+esc(desc)+'</small><span>表を作る →</span></button>').join('')+'</div><p class="muted">テーマ例は条件のひな形だけです。測定値を自動生成しません。</p></section>'+
   '<section class="portal-unit"><header><h2>実物の研究ノートから取り込む</h2></header><p class="muted">振り子・摩擦・反射・密度の保存済み記録に対応。コピーして編集するため、元の記録は変えません。</p><div class="graph-template-grid">'+(actual.length?actual.map((r,i)=>'<button data-graph-actual="'+i+'"><strong>'+esc(presets.find(x=>x[0]===G.IMPORTS[r.experimentId].preset)[1])+'</strong><small>'+esc(new Date(r.date).toLocaleDateString('ja-JP'))+'</small><span>実測表を取り込む →</span></button>').join(''):'<p class="callout">対応する保存済み実測記録はまだありません。</p>')+'</div></section>'+
   '<section class="portal-unit"><header><h2>保存したグラフ</h2></header><div class="graph-template-grid">'+(db.sheets.length?db.sheets.map((s,i)=>'<article class="graph-saved"><strong>'+esc(s.title||'題名未入力')+'</strong><small>'+esc(G.SOURCES[s.source])+' ／ '+G.analyze(s).valid.length+'条件</small><div class="actions-row"><button class="primary" data-graph-open="'+i+'">続きから</button><button data-graph-delete="'+i+'">削除</button></div></article>').join(''):'<p class="muted">まだグラフはありません。</p>')+'</div></section><p class="portal-notice muted">実測値・モデル値・練習データは別々に記録してください。未測定の空欄は0とみなしません。個人情報は入力しないでください。</p>',focus);
   on('back',()=>nav('home'));on('graph-backup',backup);on('graph-import',()=>$('graph-file').click());bind('[data-graph-template]',el=>add(G.create(uid(),now(),el.dataset.graphTemplate)));bind('[data-graph-actual]',el=>{const r=actual[Number(el.dataset.graphActual)];if(r)try{add(G.importActual(uid(),now(),r))}catch(err){toast('取り込めません：'+err.message+'。長い文字のある場合は新規の表に必要な数値を入力してください。')}});bind('[data-graph-open]',el=>{const s=db.sheets[Number(el.dataset.graphOpen)];if(s){id=s.id;show(true)}});bind('[data-graph-delete]',el=>{const i=Number(el.dataset.graphDelete);if(!db.sheets[i]||!confirm('このグラフを削除しますか？自由研究に添付済みのコピーや元の実測記録は残ります。'))return;db.sheets.splice(i,1);persist();show(false)});
   $('graph-file').onchange=async e=>{const target=e.target,f=target.files?.[0];if(!f)return;try{if(f.size>2e6)throw Error('ファイルが大きすぎます');const imported=G.normalize(JSON.parse(await f.text()));if($('graph-file')!==target)return;if(blocked){if(!confirm('読み込めなかった元データと画面内の記録を、選んだバックアップで置き換えますか？'))return;localStorage.setItem(G.KEY,JSON.stringify(imported));db=imported;blocked=false;error=''}else{const seen=new Set(db.sheets.map(x=>x.id)),incoming=imported.sheets.filter(x=>!seen.has(x.id));if(db.sheets.length+incoming.length>G.MAX)throw Error('12件の上限を超えます');db.sheets=[...incoming,...db.sheets];persist()}show(false);toast(error?'画面に読み込みました。端末保存できないためJSONに退避してください。':'グラフを読み込みました。通常の追加で同じIDの記録は上書きしません。')}catch(err){toast('読み込めません：'+err.message)}finally{if($('graph-file')===target)target.value=''}};
 }
 function editor(s,focus){
   const field=(k,label,n)=>'<label class="graph-field">'+esc(label)+'<input data-graph-field="'+k+'" maxlength="'+n+'" value="'+esc(s[k])+'"></label>';
   const rowMarkup=s.rows.map((r,i)=>'<tr><th scope="row">'+(i+1)+'</th><td><input data-graph-x="'+i+'" aria-label="'+(i+1)+'行目の条件" maxlength="40" value="'+esc(r.x)+'" '+(s.type==='line'?'inputmode="decimal"':'')+'></td>'+r.values.map((v,j)=>'<td><input data-graph-value="'+i+':'+j+'" aria-label="'+(i+1)+'行目 '+(j+1)+'回目" inputmode="decimal" maxlength="24" value="'+esc(v)+'"></td>').join('')+'<td id="graph-n-'+i+'">—</td><td id="graph-mean-'+i+'">—</td><td><button class="graph-remove-row" data-graph-remove="'+i+'" aria-label="'+(i+1)+'行目を削除" '+(s.rows.length<=1?'disabled':'')+'>×</button></td></tr>').join('');
   render(back()+title('測定結果をまとめる','条件ごとに測った値を入力し、平均や測定値の範囲を比べよう。')+
   '<div class="graph-editor-top"><button id="graph-menu">← グラフ一覧</button><button id="graph-single">このグラフをJSON保存</button></div><p class="save-status" id="graph-status" role="status">'+esc(error||'この端末に入力を自動保存します。')+'</p>'+
   '<section class="panel stack"><h2>1　条件と単位を決める</h2><div class="graph-label-grid">'+field('title','グラフの題名',100)+field('xLabel','横軸・条件名',40)+field('xUnit','横軸の単位（任意）',16)+field('yLabel','縦軸・測る量',40)+field('yUnit','縦軸の単位（任意）',16)+'</div><b>データの種類</b><div class="graph-mode-buttons">'+Object.entries(G.SOURCES).map(([key,name])=>'<button data-graph-source="'+key+'" aria-pressed="'+(s.source===key)+'">'+esc(name)+'</button>').join('')+'</div>'+field('provenance','出典・測定条件のメモ（任意）',300)+
   '<b>グラフの種類</b><div class="graph-mode-buttons"><button data-graph-type="bar" aria-pressed="'+(s.type==='bar')+'">棒グラフ　条件別に比較</button><button data-graph-type="line" aria-pressed="'+(s.type==='line')+'">折れ線グラフ　数値の変化</button></div><p class="muted">折れ線の横軸は数値のみ。同じ条件の繰り返し測定は同じ行へ。棒グラフは床材などの分類に使います。</p></section>'+
   '<section class="panel stack"><div class="label-row"><h2>2　測定値を記録</h2><button id="graph-add-row" '+(s.rows.length>=G.MAX_ROWS?'disabled':'')+'>＋ 条件を追加</button></div><p class="muted">最大12条件・各3回。空欄は未測定として扱います。負数と小数も入力できます。</p><div class="table-wrap graph-input-wrap"><table class="graph-input-table"><thead><tr><th>行</th><th>条件</th><th>1回目</th><th>2回目</th><th>3回目</th><th>回数</th><th>平均</th><th>削除</th></tr></thead><tbody>'+rowMarkup+'</tbody></table></div><div id="graph-errors" role="status" class="graph-errors" hidden></div></section>'+
   '<section class="panel stack"><h2>3　グラフで比べる</h2><div class="graph-chart-wrap" tabindex="0" aria-label="グラフ。小さい画面では横にスクロールできます。"><canvas id="graph-canvas" role="img" aria-label="条件ごとの平均と測定値の範囲。数値は表で確認できます。"></canvas></div><p class="muted">点・棒は平均、縦線は入力済み測定値の最小〜最大（2回以上）。未測定点を結びません。平均は測定精度に合わせて考察してください。</p><div class="actions-row"><button id="graph-csv">CSV保存</button><button id="graph-png">グラフ画像を保存</button><button id="graph-print" class="primary">印刷 / PDF</button></div><p class="callout">自由研究の「観察・結果」から、入力に問題のない実測・モデルのグラフを添付できます。練習用データは添付対象外です。</p></section>',focus);
   function update(){const a=G.analyze(s);for(const r of a.rows){$('graph-n-'+r.row).textContent=r.invalid?'確認':String(r.n);$('graph-mean-'+r.row).textContent=r.invalid?'確認':G.fmt(r.mean)}const errors=$('graph-errors');errors.hidden=!a.errors.length;errors.textContent=a.errors.join(' ／ ');draw($('graph-canvas'),s);for(const id of ['graph-csv','graph-png','graph-print'])$(id).disabled=!a.ready}
   function edit(){save(s);update()}
   main.querySelectorAll('[data-graph-field]').forEach(el=>el.addEventListener('input',()=>{s[el.dataset.graphField]=el.value;edit()}));
   main.querySelectorAll('[data-graph-x]').forEach(el=>el.addEventListener('input',()=>{s.rows[Number(el.dataset.graphX)].x=el.value;edit()}));
   main.querySelectorAll('[data-graph-value]').forEach(el=>el.addEventListener('input',()=>{const [i,j]=el.dataset.graphValue.split(':').map(Number);s.rows[i].values[j]=el.value;edit()}));
   bind('[data-graph-source]',el=>{const next=el.dataset.graphSource;if(next===s.source)return;if(s.rows.some(r=>r.values.some(v=>v.trim()))){toast('測定値がある記録の種類は変えられません。別のグラフを作ってください。');return}s.source=next;save(s);show(false)});
   bind('[data-graph-type]',el=>{s.type=el.dataset.graphType;save(s);show(false)});
   on('graph-add-row',()=>{if(s.rows.length<G.MAX_ROWS){s.rows.push(G.blankRow());save(s);show(false);main.querySelector('[data-graph-x="'+(s.rows.length-1)+'"]')?.focus()}});
   bind('[data-graph-remove]',el=>{const i=Number(el.dataset.graphRemove),r=s.rows[i];if(!r||s.rows.length<=1)return;if((r.x.trim()||r.values.some(v=>v.trim()))&&!confirm('この条件の測定値を削除しますか？'))return;s.rows.splice(i,1);save(s);show(false)});
   on('back',()=>nav('home'));on('graph-menu',()=>{id=null;show(true)});on('graph-single',()=>download(JSON.stringify({...G.empty(),sheets:[s]},null,2),'rika-lab-graph.json','application/json'));
   on('graph-csv',()=>{if(G.analyze(s).ready)download(G.csv(s),'rika-lab-measurements.csv','text/csv;charset=utf-8')});
   on('graph-png',()=>{if(!G.analyze(s).ready)return;try{const a=document.createElement('a');a.href=$('graph-canvas').toDataURL('image/png');a.download='rika-lab-graph.png';a.click()}catch(e){toast('この端末では画像を保存できません。印刷またはCSVを使ってください。')}});
   on('graph-print',()=>{if(!G.analyze(s).ready)return;$('graph-print-sheet')?.remove();const el=document.createElement('section');el.id='graph-print-sheet';el.className='graph-print-sheet';el.innerHTML='<h1>実験結果・グラフ</h1>'+report(s,esc,0);main.appendChild(el);drawReports(el,[s]);document.body.classList.add('print-graph');window.print()});update();
 }
 window.addEventListener('afterprint',()=>{document.body.classList.remove('print-graph');$('graph-print-sheet')?.remove()});
 function show(focus){const s=chosen();if(s)editor(s,focus);else menu(focus)}
 function open(){id=null;nav('graph')}
 return{show,open,getSheets};
}
return{draw,report,drawReports,create};
});
