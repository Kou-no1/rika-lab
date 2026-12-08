(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.IonCore=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){'use strict';
const KEY='manabitane.s04.ion.v1',KIND='rika-lab-ion';
const IONS=[
{id:'na',symbol:'Na',name:'ナトリウム',z:11,charge:1},{id:'mg',symbol:'Mg',name:'マグネシウム',z:12,charge:2},{id:'ca',symbol:'Ca',name:'カルシウム',z:20,charge:2},{id:'al',symbol:'Al',name:'アルミニウム',z:13,charge:3},{id:'cl',symbol:'Cl',name:'塩素',z:17,charge:-1},{id:'o',symbol:'O',name:'酸素',z:8,charge:-2}];
const signs=n=>n===0?'0':(Math.abs(n)===1?'':String(Math.abs(n)))+(n>0?'⁺':'⁻');
const superCharge=n=>n===0?'':(Math.abs(n)===1?'':String(Math.abs(n)).replace(/[0-9]/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]))+(n>0?'⁺':'⁻');
const getIon=id=>IONS.find(x=>x.id===id);
function ion(id,electrons){const el=getIon(id);if(!el||!Number.isInteger(electrons)||electrons<el.z-3||electrons>el.z+3)throw Error('電子数の範囲が不正です');const charge=el.z-electrons;return{protons:el.z,electrons,charge,notation:el.symbol+superCharge(charge),category:charge>0?'陽イオン':charge<0?'陰イオン':'中性の原子',correct:charge===el.charge}}
const SOLUTIONS=[
{id:'water',name:'純水',formula:'H₂O',parts:[],conductive:false,detail:'純水にもわずかなイオンがあるが、電気を非常に通しにくい。画面ではその少量のイオンを省略。'},
{id:'salt',name:'食塩水',formula:'NaCl → Na⁺ + Cl⁻',parts:[['Na⁺',1,1],['Cl⁻',-1,1]],conductive:true,detail:'固体中のイオンが水中で離れ、移動できる。食塩の分子ができるという意味ではない。'},
{id:'calcium',name:'塩化カルシウム水溶液',formula:'CaCl₂ → Ca²⁺ + 2Cl⁻',parts:[['Ca²⁺',2,1],['Cl⁻',-1,2]],conductive:true,detail:'カルシウムイオン1個に対して塩化物イオン2個。電荷の合計は0。'},
{id:'magnesium',name:'塩化マグネシウム水溶液',formula:'MgCl₂ → Mg²⁺ + 2Cl⁻',parts:[['Mg²⁺',2,1],['Cl⁻',-1,2]],conductive:true,detail:'マグネシウムイオン1個に対して塩化物イオン2個。'},
{id:'sugar',name:'砂糖水',formula:'砂糖分子（ほぼ電離しない）',parts:[['砂糖',0,1]],conductive:false,detail:'砂糖は水に溶けてもほぼ分子のまま。水の微小な電離や不純物による伝導は省略。'}];
const getSolution=id=>SOLUTIONS.find(x=>x.id===id);
function solution(id,units){const s=getSolution(id);if(!s||!Number.isInteger(units)||units<1||units>6)throw Error('水溶液の条件が不正です');const parts=s.parts.map(([symbol,charge,n])=>({symbol,charge,count:n*units}));return{parts,units,totalCharge:parts.reduce((a,p)=>a+p.charge*p.count,0),mobileIons:parts.reduce((a,p)=>a+(p.charge?p.count:0),0),conductive:s.conductive}}
const MIXES=[{id:'acid',a:5,b:2},{id:'base',a:2,b:5},{id:'equal',a:4,b:4},{id:'acid2',a:6,b:1},{id:'base2',a:1,b:6}];
function neutralize(a,b){if(![a,b].every(v=>Number.isInteger(v)&&v>=0&&v<=6)||a+b===0)throw Error('中和モデルの範囲が不正です');const water=Math.min(a,b),h=a-water,oh=b-water;return{acid:a,base:b,water,h,oh,na:b,cl:a,charge:h-oh+b-a,category:h?'酸性':oh?'アルカリ性':'中性（理想モデル）'}}
function cards(){return [['H','水素',8],['O','酸素',6],['C','炭素',4],['N','窒素',2],['Cl','塩素',4],['Na','ナトリウム',2],['Mg','マグネシウム',2],['Ca','カルシウム',2],['Fe','鉄',4],['S','硫黄',2]].flatMap(([symbol,name,n])=>Array.from({length:n},()=>({symbol,name})))}
const empty=()=>({schemaVersion:1,kind:KIND,ions:[],solutions:[],mixes:[]});
function normalize(d){if(!d||d.schemaVersion!==1||d.kind!==KIND)throw Error('学習記録の形式が不正です');const valid={ions:IONS,solutions:SOLUTIONS,mixes:MIXES};let result=empty();for(const k of Object.keys(valid)){const a=d[k];if(!Array.isArray(a)||new Set(a).size!==a.length||a.some(id=>!valid[k].some(v=>v.id===id)))throw Error('学習記録のIDが不正です');result[k]=[...a]}return result}
function record(d,k,id){const n=normalize(d);if(!['ions','solutions','mixes'].includes(k))throw Error('記録の種類が不正です');if(!n[k].includes(id))n[k].push(id);return normalize(n)}
return{KEY,KIND,IONS,SOLUTIONS,MIXES,getIon,getSolution,ion,solution,neutralize,cards,empty,normalize,record,superCharge};
});