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
