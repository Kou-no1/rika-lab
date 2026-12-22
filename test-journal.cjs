const test=require('node:test'),assert=require('node:assert/strict'),C=require('./core'),J=require('./bench-log'),fs=require('fs');
function db(raw=null){
 const mem=new Map([[J.KEY,raw],[C.KEY,JSON.stringify(C.empty())]]);
 return {getItem:k=>mem.get(k),setItem:(k,v)=>{assert.equal(k,J.KEY);mem.set(k,v)}};
}
test('29 ids match journal totals, 76 missions',()=>{
 const ids=JSON.parse(fs.readFileSync('app.js','utf8').match(/const localIds=(\[.*?\])/)[1].replaceAll("'",'"')).concat('circuit');
 const menu=Object.values(JSON.parse(fs.readFileSync('bench.js','utf8').match(/const groups=(\{[^}]*\})/)[1].replace(/(\w+):/g,'"$1":').replaceAll("'",'"'))).flat().concat('lever','pendulum','spring');
 assert.deepEqual(ids.sort(),menu.sort());assert.deepEqual(ids,[...C.ids].sort());
 assert.equal(ids.length,29);assert.equal(ids.flatMap(k=>C.experiments[k].missions).length,76);
});
test('corrupt and concurrent writes fail closed',()=>{
 for(const bad of ['','{','{}','{"records":[{}],"completed":[]}']){
  const store=db(bad),j=J.open(C,store,()=>{});
  j.save('circuit',C.defaults('circuit'),'1','0');
  assert.ok(j.error);assert.equal(store.getItem(J.KEY),bad);
 }
 const store=db(),a=J.open(C,store,()=>{}),b=J.open(C,store,()=>{});
 a.save('spring',C.defaults('spring'),'1','2');b.save('spring',C.defaults('spring'),'2','3');
 assert.ok(b.error);
});
test('only model baseline followed by achieved change counts',()=>{
 const store=db(),j=J.open(C,store,()=>{});
 const put=mass=>j.save('spring',{mass,stiffness:20},'1','2');
 put(100);put(100);assert.deepEqual(j.state.completed,[]);
 put(50);put(100);assert.ok(j.state.completed.includes('spring-double'));
 assert.deepEqual(j.state.records[0].changed,['mass']);
 j.save('lever',{loads:{'-2':[10,10],3:[50]}},'左','右');
 j.save('pendulum',{length:40,mass:100,angle:60},'1','2');
 assert.deepEqual(j.state.records[0].changed,['angle']);
 const current=JSON.parse(JSON.stringify({...C.empty(),bench:j.state}));
 assert.deepEqual(C.normalizeSave(current),C.empty());
 const other=J.open(C,db(),()=>{});other.replace(current.bench);
 assert.deepEqual(other.state,j.state);other.remove(other.state.records[0].id);
 assert.equal(other.state.records.length,5);
});
test('only newest 300 records kept',()=>{
 let state=J.empty();
 for(let i=0;i<303;i++)state=J.add(C,state,'echo',C.defaults('echo'),String(i),'test');
 assert.equal(state.records.length,300);assert.equal(state.records.at(-1).prediction,'3');
});
test('v0.39 virtual backup, settings and observations survive bench saves',()=>{
 const A=require('./actual-core'),m=C.experiments.lever.missions[0],date='2026-12-07T00:00:00Z';
 const legacy=C.normalizeSave({...C.empty(),settings:{level:'advanced',contrast:true,reduceMotion:true},
  history:[{id:'r',date,modelVersion:C.MODEL,experimentId:'lever',target:m.target,baseline:m.baseline,
   conditions:{...m.baseline,rightDistance:20},prediction:2,conclusion:'実験結果',missionId:m.id}]});
 const actual=A.normalize({...A.empty(),records:[A.snapshot(A.blank('lever'),'obs',date)]});
 const map=new Map([[C.KEY,JSON.stringify(legacy)],[A.KEY,JSON.stringify(actual)]]);
 const j=J.open(C,{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)},assert.fail);
 j.save('pendulum',{length:40,angle:60,mass:100},'1秒','1.4秒');
 assert.deepEqual(C.normalizeSave(JSON.parse(map.get(C.KEY))),legacy);
 assert.deepEqual(A.normalize(JSON.parse(map.get(A.KEY))),actual);
 assert.equal(legacy.history.length,1);assert.equal(actual.records.length,1);
});
test('unreadable at startup exports only new records and cannot overwrite the damaged journal',()=>{
 const store=db('{'),broken=J.open(C,store,()=>{});
 const backup=()=>JSON.parse(JSON.stringify({...C.empty(),...broken.backup()}));
 const good=J.open(C,db(),assert.fail);
 good.save('circuit',C.defaults('circuit'),'1','2');
 const local=good.state.records[0];
 assert.deepEqual(backup(),C.empty());
 assert.equal(good.prepareRestore(backup()),null);
 broken.save('echo',C.defaults('echo'),'3','4');
 const addition=backup();
 assert.ok(!Object.hasOwn(addition,'bench'));
 assert.deepEqual(addition.benchAdded,broken.state);
 for(let i=0;i<2;i++)good.replace(good.prepareRestore(addition));
 assert.deepEqual(new Set(good.state.records.map(r=>r.id)),new Set([local.id,broken.state.records[0].id]));
 assert.equal(good.state.records.length,2);
 assert.throws(()=>broken.replace(J.empty()));
 assert.throws(()=>broken.prepareRestore(good.backup()));
 assert.equal(store.getItem(J.KEY),'{');
});
test('incremental recovery combines completions and keeps 300 newest distinct rows',()=>{
 const good=J.open(C,db(),assert.fail),sample=J.add(C,J.empty(),'echo',C.defaults('echo'),'1','2').records[0];
 const row=i=>({...sample,id:'row-'+i,date:new Date(1700000000000+i).toISOString()});
 good.replace({records:Array.from({length:300},(_,i)=>row(299-i)),completed:['lever-balance']});
 const patch={benchAdded:{records:[row(300),{...row(100),result:'conflict'},row(301)],completed:['lever-balance','spring-double']}};
 assert.throws(()=>good.prepareRestore({bench:{records:[row(300),row(300)],completed:[]}}));
 patch.benchAdded.records.push(row(300));
 good.replace(good.prepareRestore(patch));
 assert.deepEqual(good.state.records,Array.from({length:300},(_,i)=>row(301-i)));
 assert.deepEqual(good.state.completed,['lever-balance','spring-double']);
 assert.throws(()=>good.prepareRestore({...patch,bench:J.empty()}));
 assert.throws(()=>good.prepareRestore({benchAdded:{records:[{}],completed:[]}}));
 assert.deepEqual(good.prepareRestore({bench:J.empty()}),J.empty());
});
test('a later save conflict still exports a complete journal',()=>{
 const store=db(),a=J.open(C,store,()=>{});
 a.save('spring',C.defaults('spring'),'1','2');
 const b=J.open(C,store,()=>{});
 a.save('echo',C.defaults('echo'),'3','4');
 b.save('circuit',C.defaults('circuit'),'5','6');
 assert.ok(b.error);
 assert.equal(b.state.records.length,2);
 assert.deepEqual(b.backup(),{bench:b.state});
 assert.deepEqual(JSON.parse(store.getItem(J.KEY)),a.state);
});
