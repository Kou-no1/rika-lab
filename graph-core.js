(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.GraphCore=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){'use strict';
const KEY='manabitane.s04.graph.v1',KIND='rika-lab-graph',MAX=12,MAX_ROWS=12,TRIALS=3;
const SOURCES={actual:'実測値（観察・測定）',model:'モデル計算値（仮想実験）',practice:'練習用データ（実測ではない）'};
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const str=(v,n)=>{if(typeof v!=='string'||v.length>n)throw Error('文字の形式が不正です');return v};
const date=s=>typeof s==='string'&&s.length<=40&&Number.isFinite(Date.parse(s));
const blankRow=(x='')=>({x,values:['','','']});
function create(id,now,preset='free'){
 const bases={free:['実験結果','変える条件','','測定値','','bar',['','','']],pendulum:['ふりこの実験','ふりこの長さ','cm','10往復の時間','秒','line',['20','40','60']],friction:['摩擦の実験','床材','','動摩擦力','N','bar',['木の板','布','紙']],reflection:['光の反射','入射角','°','反射角','°','line',['30','45','60']],density:['物体の密度','物体','','密度','g/cm³','bar',['','','']],dissolution:['物のとけ方','水の温度','℃','とけた量','g','line',['20','40','60']]};
 if(!own(bases,preset))throw Error('テーマが不正です');const [title,xLabel,xUnit,yLabel,yUnit,type,xs]=bases[preset];
 return{id,updatedAt:now,title,xLabel,xUnit,yLabel,yUnit,type,source:'actual',provenance:'',rows:xs.map(blankRow)}
}
function normalizeSheet(s){
 if(!s||typeof s.id!=='string'||!s.id||s.id.length>100||!date(s.updatedAt)||!['bar','line'].includes(s.type)||!own(SOURCES,s.source)||!Array.isArray(s.rows)||s.rows.length<1||s.rows.length>MAX_ROWS)throw Error('グラフ記録の形式が不正です');
 return{id:s.id,updatedAt:s.updatedAt,title:str(s.title,100),xLabel:str(s.xLabel,40),xUnit:str(s.xUnit,16),yLabel:str(s.yLabel,40),yUnit:str(s.yUnit,16),type:s.type,source:s.source,provenance:str(s.provenance??'',300),rows:s.rows.map(r=>{if(!r||!Array.isArray(r.values)||r.values.length!==TRIALS)throw Error('測定表が不正です');return{x:str(r.x,40),values:r.values.map(v=>str(v,24))}})}
}
const empty=()=>({schemaVersion:1,kind:KIND,sheets:[]});
function normalize(d){if(!d||d.schemaVersion!==1||d.kind!==KIND||!Array.isArray(d.sheets)||d.sheets.length>MAX)throw Error('対応していないグラフバックアップです');const sheets=d.sheets.map(normalizeSheet);if(new Set(sheets.map(s=>s.id)).size!==sheets.length)throw Error('記録IDの重複');return{schemaVersion:1,kind:KIND,sheets}}
function parse(s){const t=String(s??'').normalize('NFKC').replace(/−/g,'-').trim();if(t==='')return{kind:'blank',value:null};if(!/^[+-]?(?:\d+(?:\.\d{1,6})?|\.\d{1,6})$/.test(t)||t.length>24)return{kind:'invalid',value:null};const v=Number(t);return Number.isFinite(v)&&Math.abs(v)<=1000000?{kind:'number',value:v}:{kind:'invalid',value:null}}
const fmt=n=>n===null||n===undefined?'—':String(Number(n.toFixed(8)));
const axisFmt=n=>Math.abs(n)>0&&Math.abs(n)<0.001?Number(n.toPrecision(3)).toString():String(Number(n.toPrecision(13)));
function stats(row){
 const parsed=row.values.map(parse),values=parsed.filter(p=>p.kind==='number').map(p=>p.value),invalid=parsed.some(p=>p.kind==='invalid'),n=values.length;
 return{n,invalid,values,mean:n&&!invalid?values.reduce((a,b)=>a+b,0)/n:null,min:n&&!invalid?Math.min(...values):null,max:n&&!invalid?Math.max(...values):null}
}
function analyze(sheet){
 const rows=sheet.rows.map((row,i)=>({row:i,x:row.x.trim(),xValue:sheet.type==='line'?parse(row.x):null,...stats(row)}));
 const errors=[],eligible=[],seen=new Map();
 for(const r of rows){
  if(r.invalid)errors.push((r.row+1)+'行目：数値でない測定値があります。');
  if(sheet.type==='line'&&r.xValue.kind==='invalid')errors.push((r.row+1)+'行目：横軸は数値を入力してください。');
  if(r.x===''&&(r.n||r.invalid))errors.push((r.row+1)+'行目：条件を入力してください。');
  if(r.x==='')continue;
  if(sheet.type==='line'&&r.xValue.kind!=='number')continue;
  const key=sheet.type==='line'?r.xValue.value:r.x;
  if(seen.has(key))errors.push((r.row+1)+'行目：条件が重複しています（'+(seen.get(key)+1)+'行目と同じ）。同じ条件の測定は同じ行にまとめよう。');else seen.set(key,r.row);
  eligible.push(r);
 }
 if(sheet.type==='line')eligible.sort((a,b)=>a.xValue.value-b.xValue.value);
 const valid=eligible.filter(r=>r.mean!==null);
 return{rows,eligible,valid,errors,ready:errors.length===0&&valid.length>0};
}
function domain(s,a=analyze(s)){
 const values=a.valid.flatMap(r=>[r.min,r.max]);if(!values.length)return{min:0,max:1,step:.2};
 let lo=Math.min(0,...values),hi=Math.max(0,...values);
 if(lo===hi){hi=1;lo=0}
 const raw=(hi-lo)/5,pow=10**Math.floor(Math.log10(raw)),step=[1,2,2.5,5,10].map(n=>n*pow).find(v=>v>=raw)||10*pow;
 let min=Math.floor(lo/step+1e-10)*step,max=Math.ceil(hi/step-1e-10)*step;
 if(max<=min)max=min+step;return{min,max,step};
}
const withUnit=(label,unit)=>(label.trim()||'未設定')+(unit.trim()?'（'+unit.trim()+'）':'');
function tableRows(s){return analyze(s).rows.map((r,i)=>[s.rows[i].x,...s.rows[i].values,r.invalid?'入力確認':String(r.n),r.invalid?'入力確認':r.mean===null?'':fmt(r.mean)])}
function reportText(s){const a=analyze(s);return [s.title,SOURCES[s.source],s.provenance,withUnit(s.xLabel,s.xUnit)+' ｜ '+withUnit(s.yLabel,s.yUnit)+'（1回目 / 2回目 / 3回目 / 回数 / 平均）',...tableRows(s).filter(r=>r.slice(0,4).some(v=>v.trim())).map(r=>r.map(x=>x||'未入力').join(' ｜ ')),a.errors.length?'入力に未解決のエラーあり':'平均は入力済みの測定値のみ。空欄は0として扱わない。'].filter(Boolean).join('\n')}
function csvCell(v,numeric=false){let s=String(v);if(!numeric&&/^[\s]*[=+\-@\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
function csv(s){const a=analyze(s);if(a.errors.length)throw Error('先に入力エラーを直してください');const lines=[[withUnit(s.xLabel,s.xUnit),...Array.from({length:TRIALS},(_,i)=>withUnit((i+1)+'回目',s.yUnit)),'回数',withUnit('平均',s.yUnit),'データの種類','出典・メモ'].map(x=>csvCell(x)).join(',')];for(const row of tableRows(s)){if(!row.slice(0,4).some(x=>x.trim()))continue;const cells=row.map((x,i)=>csvCell(x,i>0||s.type==='line'));cells.push(csvCell(SOURCES[s.source]),csvCell(s.provenance));lines.push(cells.join(','))}return '\uFEFF'+lines.join('\r\n')}
const IMPORTS={pendulum:{preset:'pendulum',values:[1,2,3],note:'10往復の時間。手入力の平均欄は転記しません。'},friction:{preset:'friction',values:[1,2,3],note:'床材ごとの力。'},reflection:{preset:'reflection',values:[1],note:'入射角に対する反射角。'},density:{preset:'density',values:[3],note:'記録済みの密度欄。空欄からは計算しません。'}};
function importActual(id,now,r){
 if(!r||!own(IMPORTS,r.experimentId)||!Array.isArray(r.rows)||!date(r.date))throw Error('この実測記録は自動転記に対応していません');
 const m=IMPORTS[r.experimentId],s=create(id,now,m.preset);s.provenance='実物の研究ノート：'+r.date+'。'+m.note;
 s.rows=r.rows.map(row=>{const x=String(row[0]??''),values=m.values.map(i=>String(row[i]??''));while(values.length<TRIALS)values.push('');return{x,values}});
 return normalizeSheet(s);
}
function attachment(s){const v=normalizeSheet(s);if(!analyze(v).ready)throw Error('条件と測定値を入力し、エラーを直してください');return v}
return{KEY,KIND,MAX,MAX_ROWS,TRIALS,SOURCES,IMPORTS,blankRow,create,normalizeSheet,empty,normalize,parse,fmt,axisFmt,stats,analyze,domain,withUnit,tableRows,reportText,csv,importActual,attachment};
});
