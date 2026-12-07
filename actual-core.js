(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./real-guide.js'));else root.ActualCore=factory(root.RealGuides);})(typeof globalThis!=='undefined'?globalThis:this,function(G){'use strict';
const KEY='manabitane.s04.actual.v1',MAX_RECORDS=80,VERSION=1,kind='rika-lab-actual-backup',MAX_PHOTOS=2,MAX_PHOTO_URL=100000,MAX_PHOTO_TOTAL=1100000;
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const known=id=>typeof id==='string'&&has(G,id);
const validDate=s=>typeof s==='string'&&s.length<=40&&Number.isFinite(Date.parse(s));
const str=(v,n)=>{if(typeof v!=='string'||v.length>n)throw Error('文字の形式が不正です');return v};
const blank=id=>{if(!known(id))throw Error('実験IDが不正です');const g=G[id];return{experimentId:id,checked:g.materials.map(()=>false),prediction:'',rows:g.rows.map(r=>[...r]),conclusion:'',focalCm:'',photos:[]}};
const empty=()=>({schemaVersion:VERSION,kind,drafts:{},records:[]});
function normalizePhoto(p){
 if(!p||typeof p!=='object'||typeof p.dataUrl!=='string'||p.dataUrl.length>MAX_PHOTO_URL||!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(p.dataUrl))throw Error('写真はサイズ制限内のJPEGに限ります');
 const b=p.dataUrl.slice('data:image/jpeg;base64,'.length);if(b.length%4)throw Error('写真のデータ形式が不正です');
 const chars='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
 const decode=s=>{let a=[];for(let i=0;i<s.length;i+=4){const x=chars.indexOf(s[i]),y=chars.indexOf(s[i+1]),z=chars.indexOf(s[i+2]),w=chars.indexOf(s[i+3]);if(x<0||y<0)throw Error('写真のデータ形式が不正です');a.push((x<<2)|(y>>4));if(z>=0)a.push(((y&15)<<4)|(z>>2));if(w>=0)a.push(((z&3)<<6)|w)}return a};
 const first=decode(b.slice(0,4)),last=decode(b.slice(-8));if(first[0]!==255||first[1]!==216||first[2]!==255||last.at(-2)!==255||last.at(-1)!==217)throw Error('写真のJPEGマーカーが不正です');
 return{dataUrl:p.dataUrl,caption:str(p.caption??'',120)};
}
function normalizePhotos(photos){if(photos===undefined)return[];if(!Array.isArray(photos)||photos.length>MAX_PHOTOS)throw Error('写真は2枚までです');return photos.map(normalizePhoto)}
function photoBudget(db){return Object.values(db.drafts||{}).concat(db.records||[]).reduce((n,d)=>n+(d.photos||[]).reduce((s,p)=>s+p.dataUrl.length,0),0)}
function checkPhotoBudget(db){if(photoBudget(db)>MAX_PHOTO_TOTAL)throw Error('写真用容量が上限です。JSONに退避し、不要な写真や記録を整理してください。');return db}
function normalizeDraft(id,d){
 if(!known(id)||!d||typeof d!=='object'||d.experimentId!==id)throw Error('実測記録の実験IDが不正です');const g=G[id];
 if(!Array.isArray(d.checked)||d.checked.length!==g.materials.length||d.checked.some(x=>typeof x!=='boolean'))throw Error('準備物データが不正です');
 if(!Array.isArray(d.rows)||d.rows.length!==g.rows.length||d.rows.some(r=>!Array.isArray(r)||r.length!==g.headers.length))throw Error('記録表の形式が不正です');
 return{experimentId:id,checked:[...d.checked],prediction:str(d.prediction,500),rows:d.rows.map(r=>r.map(v=>str(v,100))),conclusion:str(d.conclusion,1000),focalCm:str(d.focalCm??'',30),photos:normalizePhotos(d.photos)};
}
function normalizeRecord(r){if(!r||typeof r!=='object'||typeof r.id!=='string'||!r.id||r.id.length>100||!validDate(r.date))throw Error('記録のIDまたは日付が不正です');return{id:r.id,date:r.date,...normalizeDraft(r.experimentId,r)}}
function normalize(data){if(!data||data.schemaVersion!==VERSION||data.kind!==kind||!data.drafts||typeof data.drafts!=='object'||Array.isArray(data.drafts)||!Array.isArray(data.records)||data.records.length>MAX_RECORDS)throw Error('対応していない実測バックアップです');const drafts={};for(const id of Object.keys(data.drafts))drafts[id]=normalizeDraft(id,data.drafts[id]);const records=data.records.map(normalizeRecord);if(new Set(records.map(r=>r.id)).size!==records.length)throw Error('記録IDが重複しています');return checkPhotoBudget({schemaVersion:VERSION,kind,drafts,records})}
function changed(d){let b=blank(d.experimentId);return (d.photos?.length||0)>0||d.checked.some(Boolean)||d.prediction.trim()!==''||d.conclusion.trim()!==''||d.focalCm.trim()!==''||d.rows.some((r,i)=>r.some((v,j)=>v.trim()!==b.rows[i][j].trim()))}
function hasObservation(d){let b=blank(d.experimentId);return !!(d.photos?.length||d.prediction.trim()||d.conclusion.trim()||d.focalCm.trim()||d.rows.some((r,i)=>r.some((v,j)=>v.trim()!==b.rows[i][j].trim()&&v.trim()!=='')))}
const same=(a,b)=>JSON.stringify(normalizeDraft(a.experimentId,a))===JSON.stringify(normalizeDraft(b.experimentId,b));
function snapshot(d,id,date){return normalizeRecord({...normalizeDraft(d.experimentId,d),id,date})}
function singleImport(data,id){if(!data||data.schemaVersion!==1||data.kind!=='actual-observation'||!known(data.experimentId)||!validDate(data.date))throw Error('対応していない実測記録です');const e=data.experimentId,g=G[e];if(!Array.isArray(data.headers)||JSON.stringify(data.headers)!==JSON.stringify(g.headers))throw Error('記録表の見出しが一致しません');return normalizeRecord({id,date:data.date,...blank(e),prediction:data.prediction,rows:data.rows,conclusion:data.conclusion,checked:data.checked??blank(e).checked,focalCm:data.focalCm??'',photos:data.photos??[]})}
function singleExport(d,date){return{schemaVersion:VERSION,kind:'actual-observation',date,headers:[...G[d.experimentId].headers],...normalizeDraft(d.experimentId,d)}}
function number(s){if(typeof s!=='string')return null;const v=s.normalize('NFKC').trim();if(!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(v))return null;const n=Number(v);return Number.isFinite(n)?n:null}
const supported=['reflection','pendulum','lens','heatmix'];
function compare(d){
 const id=d.experimentId;let unit='',label='',note='',points=[];
 if(id==='reflection'){unit='°';label='反射角';note='入射角と反射角は鏡の法線から測る。理想的な平面鏡では入射角＝反射角。';d.rows.forEach((r,i)=>{const a=number(r[0]),b=number(r[1]);if(a!==null&&b!==null&&a<90&&b<90)points.push({row:i+1,condition:'入射 '+a+'°',model:a,actual:b,delta:b-a})})}
 if(id==='pendulum'){unit='秒';label='1往復の時間';note='支点からおもりの中心までの長さ、5〜10°の小振幅を想定。実測は10往復3回の平均÷10、モデルは 2π√(L/9.8)。表の手入力平均欄は比較の計算に使わない。';d.rows.forEach((r,i)=>{const l=number(r[0]),t=r.slice(1,4).map(number);if(l!==null&&l>0&&l<=1000&&t.every(x=>x!==null&&x>0&&x<=3600)){const actual=t.reduce((a,b)=>a+b,0)/30,model=2*Math.PI*Math.sqrt(l/100/9.8);points.push({row:i+1,condition:'長さ '+l+' cm',model,actual,delta:actual-model})}})}
 if(id==='lens'){unit='cm';label='像までの距離';note='実物レンズの焦点距離を入力し、物体距離が焦点距離より大きい実像条件だけ比較。理想的な薄レンズの式を使う。';const f=number(d.focalCm);d.rows.forEach((r,i)=>{const u=number(r[0]),v=number(r[1]);if(f!==null&&f>0&&u!==null&&u>f&&u<=10000&&v!==null&&v>0&&v<=10000){const model=f*u/(u-f);if(Number.isFinite(model)&&model<=100000)points.push({row:i+1,condition:'物体 '+u+' cm',model,actual:v,delta:v-model})}})}
 if(id==='heatmix'){unit='℃';label='混ぜた後の温度';note='同じ水を混ぜ、容器や外への熱の移動を無視した質量加重平均。入力条件は液体の水0〜50℃、正の質量、温水≧冷水。モデルとの差は観察の手がかりであり正誤ではない。';d.rows.forEach((r,i)=>{const [mw,tw,mc,tc,actual]=r.map(number);if([mw,tw,mc,tc,actual].every(x=>x!==null)&&mw>0&&mc>0&&mw<=10000&&mc<=10000&&tw<=50&&tc<=tw&&actual<=50){const model=(mw*tw+mc*tc)/(mw+mc);points.push({row:i+1,condition:mw+' g / '+mc+' g',model,actual,delta:actual-model})}})}
 return supported.includes(id)?{unit,label,note,points}:null
}
return{KEY,VERSION,MAX_RECORDS,MAX_PHOTOS,MAX_PHOTO_URL,MAX_PHOTO_TOTAL,photoBudget,checkPhotoBudget,normalizePhotos,kind,blank,empty,normalizeDraft,normalize,changed,hasObservation,same,snapshot,singleImport,singleExport,number,compare,supported};
});
