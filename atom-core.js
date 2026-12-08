(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.AtomCore=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){'use strict';
const KEY='manabitane.s04.atom.v1',KIND='rika-lab-atom';
const ELEMENTS={H:{name:'水素',number:1,color:'#edf2f5',ink:'#17313e',radius:21},C:{name:'炭素',number:6,color:'#465562',ink:'#fff',radius:29},N:{name:'窒素',number:7,color:'#326ed4',ink:'#fff',radius:28},O:{name:'酸素',number:8,color:'#d43c40',ink:'#fff',radius:28},Mg:{name:'マグネシウム',number:12,color:'#70a64a',ink:'#18382b',radius:27},S:{name:'硫黄',number:16,color:'#e8c543',ink:'#3d3317',radius:30},Cl:{name:'塩素',number:17,color:'#72b54e',ink:'#1b3c1d',radius:29},Ca:{name:'カルシウム',number:20,color:'#92b8d6',ink:'#193442',radius:28},Fe:{name:'鉄',number:26,color:'#a45b39',ink:'#fff',radius:29}};
const rad=d=>d*Math.PI/180;
const atom=(symbol,x,y,z)=>({symbol,x,y,z});
const di=(s,order)=>({atoms:[atom(s,-.85,0,0),atom(s,.85,0,0)],bonds:[[0,1,order]]});
const center=(s,points)=>({atoms:[atom(s,0,0,0),...points.map(p=>atom('H',...p))],bonds:points.map((_,i)=>[0,i+1,1])});
const molecule=(id,name,formula,shape,angle,description,model)=>({id,name,formula,shape,angle,description,...model});
const MOLECULES=[
 molecule('h2','水素','H2','直線形','—','水素原子2個が結び付いた分子。',di('H',1)),
 molecule('o2','酸素','O2','直線形','—','酸素原子2個。結合を2本の線で表す。',di('O',2)),
 molecule('n2','窒素','N2','直線形','—','窒素原子2個。結合を3本の線で表す。',di('N',3)),
 molecule('cl2','塩素','Cl2','直線形','—','塩素原子2個。実物の塩素は有毒なので、観察は画面内だけ。',di('Cl',1)),
 molecule('h2o','水','H2O','折れ線形','約104.5°','水素2個と酸素1個。原子は一直線には並ばない。',center('O',[[1.25*Math.sin(rad(52.25)),-1.25*Math.cos(rad(52.25)),0],[-1.25*Math.sin(rad(52.25)),-1.25*Math.cos(rad(52.25)),0]])),
 molecule('co2','二酸化炭素','CO2','直線形','180°','中央の炭素に酸素が両側から結び付く。',{atoms:[atom('C',0,0,0),atom('O',-1.5,0,0),atom('O',1.5,0,0)],bonds:[[0,1,2],[0,2,2]]}),
 molecule('nh3','アンモニア','NH3','三角錐形','約107°','窒素1個と水素3個。水素の3点は同じ平面にあり、窒素はその平面の外側にある。',center('N',[0,120,240].map(d=>[1.18*Math.cos(rad(d)),-.473,1.18*Math.sin(rad(d))]))),
 molecule('ch4','メタン','CH4','正四面体形','約109.5°','炭素1個と水素4個。4個の水素は正四面体の頂点に向く。',center('C',[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].map(v=>v.map(x=>x*.77))))
];
const byId=id=>MOLECULES.find(m=>m.id===id);
const REACTIONS=[
 {id:'water-formation',name:'水ができる変化',left:['H2','O2'],right:['H2O'],answer:[2,1,2],hint:'酸素を2個にそろえてから、水素をそろえよう。'},
 {id:'water-breakdown',name:'水の分解',left:['H2O'],right:['H2','O2'],answer:[2,2,1],hint:'生成物の酸素はO₂。水の係数を変えよう。'},
 {id:'carbon-oxidation',name:'炭素と酸素',left:['C','O2'],right:['CO2'],answer:[1,1,1],hint:'両側の炭素と酸素をそれぞれ数えよう。'},
 {id:'methane',name:'メタンの完全燃焼',left:['CH4','O2'],right:['CO2','H2O'],answer:[1,2,1,2],hint:'炭素と水素を先にそろえ、最後に酸素を数えよう。'},
 {id:'ammonia',name:'アンモニアができる変化',left:['N2','H2'],right:['NH3'],answer:[1,3,2],hint:'N₂に合わせてNH₃を2つにし、水素をそろえよう。'},
 {id:'magnesium',name:'マグネシウムの酸化',left:['Mg','O2'],right:['MgO'],answer:[2,1,2],hint:'O₂は酸素原子2個。MgOの係数を考えよう。'},
 {id:'iron-sulfur',name:'鉄と硫黄の化合',left:['Fe','S'],right:['FeS'],answer:[1,1,1],hint:'鉄と硫黄の原子数を別々に数えよう。'},
 {id:'calcium-carbonate',name:'炭酸カルシウムの分解',left:['CaCO3'],right:['CaO','CO2'],answer:[1,1,1],hint:'Ca、C、Oの3種類を数え、右辺の酸素を足そう。'},
 {id:'iron-oxide',name:'鉄と酸素（酸化鉄IIIを生成）',left:['Fe','O2'],right:['Fe2O3'],answer:[4,3,2],hint:'酸素原子数を6にそろえてから鉄を数えよう。'},
 {id:'carbon-monoxide',name:'一酸化炭素の酸化',left:['CO','O2'],right:['CO2'],answer:[2,1,2],hint:'COにも酸素が含まれる。左右を別々に数えよう。'},
 {id:'sulfur-oxide',name:'硫黄と酸素（二酸化硫黄を生成）',left:['S','O2'],right:['SO2'],answer:[1,1,1],hint:'左の酸素原子は2個。右辺も数えよう。'},
 {id:'magnesium-chloride',name:'塩化マグネシウムの生成',left:['Mg','Cl2'],right:['MgCl2'],answer:[1,1,1],hint:'MgCl₂のClは2個。原子数を比較しよう。'}
];
const reaction=id=>REACTIONS.find(r=>r.id===id);
function countFormula(formula){
 if(typeof formula!=='string'||!formula||formula.length>30)throw Error('化学式の形式が不正です');
 const matches=[...formula.matchAll(/([A-Z][a-z]?)([0-9]*)/g)];if(matches.map(m=>m[0]).join('')!==formula)throw Error('対応していない化学式です');
 const result={};for(const [,symbol,num] of matches){if(!Object.prototype.hasOwnProperty.call(ELEMENTS,symbol))throw Error('未収録の元素');const n=num?Number(num):1;if(!Number.isInteger(n)||n<1||n>99||num.startsWith('0'))throw Error('原子数が不正です');result[symbol]=(result[symbol]||0)+n}return result;
}
const formulaText=s=>s.replace(/[0-9]/g,d=>'₀₁₂₃₄₅₆₇₈₉'[Number(d)]);
const builderSymbols=['H','C','N','O','Cl'];
function builderCheck(id,counts){const m=byId(id);if(!m)throw Error('分子が不正です');const target=countFormula(m.formula);if(!counts||Object.keys(counts).some(s=>!builderSymbols.includes(s)))throw Error('原子の種類が不正です');const rows=builderSymbols.map(symbol=>{const n=counts[symbol]??0;if(!Number.isInteger(n)||n<0||n>8)throw Error('原子数が不正です');return {symbol,current:n,expected:target[symbol]||0}});return{correct:rows.every(r=>r.current===r.expected),rows}}
function gcd(a,b){while(b)[a,b]=[b,a%b];return a}
function balance(id,coeff){
 const r=reaction(id);if(!r||!Array.isArray(coeff)||coeff.length!==r.left.length+r.right.length||coeff.some(n=>!Number.isInteger(n)||n<1||n>6))throw Error('係数は1〜6の整数です');
 const sum=(formulas,cs)=>{const o={};formulas.forEach((f,i)=>{for(const [s,n] of Object.entries(countFormula(f)))o[s]=(o[s]||0)+n*cs[i]});return o};
 const l=sum(r.left,coeff.slice(0,r.left.length)),rr=sum(r.right,coeff.slice(r.left.length));
 const rows=[...new Set([...Object.keys(l),...Object.keys(rr)])].sort((a,b)=>ELEMENTS[a].number-ELEMENTS[b].number).map(symbol=>({symbol,left:l[symbol]||0,right:rr[symbol]||0}));
 const balanced=rows.every(x=>x.left===x.right),factor=coeff.reduce(gcd);
 return {rows,balanced,factor,minimal:balanced&&factor===1,correct:balanced&&factor===1};
}
function formulaMarkupText(formulas,coeff){return formulas.map((s,i)=>(coeff[i]===1?'':String(coeff[i]))+formulaText(s)).join(' + ')}
function equation(id,coeff){const r=reaction(id);balance(id,coeff);return formulaMarkupText(r.left,coeff.slice(0,r.left.length))+' → '+formulaMarkupText(r.right,coeff.slice(r.left.length))}
function project(m,yaw=0,pitch=0){
 const a=rad(yaw),b=rad(pitch),c=Math.cos(a),s=Math.sin(a),d=Math.cos(b),e=Math.sin(b);return m.atoms.map((p,index)=>{const x=p.x*c+p.z*s,z=-p.x*s+p.z*c;return{index,symbol:p.symbol,x,y:p.y*d-z*e,z:p.y*e+z*d}})
}
const empty=()=>({schemaVersion:1,kind:KIND,built:[],balanced:[]});
function normalize(d){if(!d||d.schemaVersion!==1||d.kind!==KIND)throw Error('記録の形式が不正です');const clean=(a,valid)=>{if(!Array.isArray(a)||a.some(id=>typeof id!=='string'||!valid.includes(id))||new Set(a).size!==a.length)throw Error('記録のIDが不正です');return [...a]};return{schemaVersion:1,kind:KIND,built:clean(d.built,MOLECULES.map(m=>m.id)),balanced:clean(d.balanced,REACTIONS.map(r=>r.id))}}
function record(d,type,id){const s=normalize(d);if(type!=='built'&&type!=='balanced')throw Error('記録の種類が不正です');const valid=type==='built'?byId(id):reaction(id);if(!valid)throw Error('記録のIDが不正です');if(!s[type].includes(id))s[type].push(id);return s}
return{KEY,KIND,ELEMENTS,MOLECULES,REACTIONS,byId,reaction,countFormula,formulaText,builderSymbols,builderCheck,balance,equation,project,empty,normalize,record};
});