(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ScaleCore=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){'use strict';
const KEY='manabitane.s04.scale.v1',KIND='rika-lab-scale',COUNT=10;
const LEVELS=[{id:'basic',name:'基礎',description:'大きな目盛り・整数中心'},{id:'standard',name:'標準',description:'細かい目盛りを読む'},{id:'advanced',name:'発展',description:'目分量・途中からの測定'}];
const TOOLS=[
{id:'cylinder',name:'メスシリンダー',unit:'mL',prompt:'水は何mL入っている？',rule:'水平な台に置き、水の液面の中央の最も低いところを真横から読み取る。',settings:[[0,5000,500,1000],[0,5000,100,500],[0,5000,100,500]]},
{id:'thermometer',name:'液柱温度計',unit:'℃',prompt:'液柱の先端は何℃？',rule:'1目盛りを確かめ、液柱の上端の高さを読む。マイナスの温度にも注意。実物の計測は安定した値を読む。',settings:[[0,6000,500,1000],[-1000,5000,100,500],[-1000,5000,100,500]]},
{id:'forcegauge',name:'ばねばかり',unit:'N',prompt:'指標が示す力は何N？',rule:'使う向きでゼロを確認し、指標の中心が合う目盛りを読む。Nは力の単位で、gとは違う。実物は定格を超えない。',settings:[[0,500,50,100],[0,500,10,50],[0,500,10,50]]},
{id:'ruler',name:'ものさし',unit:'cm',prompt:'物体の長さは何cm？',rule:'左端と右端が指す目盛りを読む。左端が0でないときは、右端の値から左端の値を引く。',settings:[[0,1500,100,100],[0,1000,10,100],[0,1000,10,100]]}
];
const getTool=id=>TOOLS.find(x=>x.id===id),getLevel=id=>LEVELS.findIndex(x=>x.id===id);
const fmt=n=>String(Number((n/100).toFixed(2)));
function pool(id,level){
 const t=getTool(id),li=getLevel(level);if(!t||li<0)throw Error('器具・難易度が不正です');
 const [min,max,tick,major]=t.settings[li],out=[];
 if(id==='ruler'){
   const starts=li===2?[100,200,300,400]:[0];
   for(const start of starts)for(let end=start+tick;end<=max-tick;end+=tick){if(li===2&&(end-start<70||end-start>600))continue;out.push({id,level,min,max,tick,major,start,end,value:end-start,step:tick,estimate:false})}
 }else if(li===2){
   for(let n=min+tick;n<max-tick;n+=tick)for(const fraction of [2,5,8]){const value=n+tick*fraction/10;if(!Number.isInteger(value))throw Error('数値精度');out.push({id,level,min,max,tick,major,value,step:tick/10,estimate:true})}
 }else for(let value=min+tick;value<=max;value+=tick)out.push({id,level,min,max,tick,major,value,step:tick,estimate:false});
 return out;
}
function shuffled(a,rng=Math.random){const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.min(i,Math.max(0,Math.floor(rng()*(i+1))));[x[i],x[j]]=[x[j],x[i]]}return x}
function makeRound(id,level,rng=Math.random){const p=pool(id,level);if(p.length<COUNT)throw Error('問題数が不足しています');return shuffled(p,rng).slice(0,COUNT)}
function windowFor(q){
 if(q.id==='ruler')return{lo:q.min,hi:q.max};
 const count=Math.min(12,(q.max-q.min)/q.tick),span=count*q.tick,center=Math.floor(q.value/q.tick)*q.tick;
 const lo=Math.max(q.min,Math.min(q.max-span,center-Math.floor(count/2)*q.tick));
 return{lo,hi:lo+span};
}
function ticks(q){const {lo,hi}=windowFor(q),list=[];for(let n=lo;n<=hi;n+=q.tick)list.push({n,label:n%q.major===0?fmt(n):null,ratio:(n-lo)/(hi-lo)});return list}
function parse(s){const text=String(s??'').normalize('NFKC').replace(/−/g,'-').trim();if(!/^-?(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/.test(text)||text.length>12)return null;const x=Number(text)*100;return Number.isFinite(x)&&Math.abs(x-Math.round(x))<1e-7?Math.round(x):null}
function check(q,input){const n=parse(input);if(n===null)return{valid:false,correct:false};const tolerance=q.estimate?q.step:0;const grid=q.estimate?n%q.step===0:true;return{valid:true,correct:grid&&Math.abs(n-q.value)<=tolerance,entered:n,reference:q.value,tolerance}}
function explain(q){const t=getTool(q.id);if(q.id==='ruler')return '左端 '+fmt(q.start)+' cm、右端 '+fmt(q.end)+' cm。'+fmt(q.end)+' − '+fmt(q.start)+' = '+fmt(q.value)+' cm。';
 const lower=Math.floor(q.value/q.tick)*q.tick;
 return '1目盛りは '+fmt(q.tick)+' '+t.unit+'。'+(q.estimate?'数の小さい側の '+fmt(lower)+' '+t.unit+' から、次の目盛りまでの約 '+Math.round((q.value-lower)/q.tick*10)+'/10 の位置。目安は '+fmt(q.value)+' '+t.unit+'（±'+fmt(q.step)+' '+t.unit+'を許容）。':'指す位置は '+fmt(q.value)+' '+t.unit+'。');
}
function readAssist(q){const t=getTool(q.id);if(q.id==='ruler')return '左端は '+fmt(q.start)+' cm の目盛り。右端は '+fmt(q.end)+' cm の目盛り。差を計算しよう。';
 const base=Math.floor(q.value/q.major)*q.major,whole=Math.floor((q.value-base)/q.tick),fraction=Math.round(((q.value-base)%q.tick)/q.tick*10);
 return '数字のある '+fmt(base)+' '+t.unit+' の目盛りから、数が大きくなる方向に '+whole+' 目盛り'+(fraction?'と、次の目盛りまでの約 '+fraction+'/10':'')+'。1目盛りは '+fmt(q.tick)+' '+t.unit+'。';
}
const empty=()=>({schemaVersion:1,kind:KIND,records:{}});
function modeKey(id,level){if(!getTool(id)||getLevel(level)<0)throw Error('不正な練習モード');return id+':'+level}
function normalize(d){if(!d||d.schemaVersion!==1||d.kind!==KIND||!d.records||typeof d.records!=='object'||Array.isArray(d.records))throw Error('練習記録が不正です');const records={};for(const [k,r] of Object.entries(d.records)){const p=k.split(':');if(p.length!==2||modeKey(p[0],p[1])!==k||!r||!Number.isInteger(r.best)||r.best<0||r.best>COUNT||!Number.isInteger(r.rounds)||r.rounds<1||r.rounds>100000||!Number.isInteger(r.last)||r.last<0||r.last>COUNT||r.last>r.best)throw Error('練習記録が不正です');records[k]={best:r.best,rounds:r.rounds,last:r.last}}return {schemaVersion:1,kind:KIND,records}}
function record(db,id,level,correct){const data=normalize(db),k=modeKey(id,level);if(!Number.isInteger(correct)||correct<0||correct>COUNT)throw Error('得点が不正です');const old=data.records[k];data.records[k]={best:Math.max(old?.best||0,correct),rounds:Math.min(100000,(old?.rounds||0)+1),last:correct};return data}
return {KEY,KIND,COUNT,TOOLS,LEVELS,getTool,getLevel,fmt,pool,makeRound,windowFor,ticks,parse,check,explain,readAssist,empty,modeKey,normalize,record};
});
