const test = require('node:test'),
  assert = require('node:assert/strict');
const core = require('./core'),
  mode = require('./class-mode');
for (const id of core.ids) {
  test('class URL ' + id, () => {
    const legacy = ['compression','melting'].includes(id);
    const fields = mode.fieldsFor(core,id);
    for (const v of fields)
      for (const x of v.values) {
        const config = {
          id,...(legacy?{mode:"detail"}:{}),
          conditions: { ...mode.defaults(core,id), [v.id]: x },
          lock: [v.id],
          hide: true,
        };
        assert.deepEqual(mode.parse(core, mode.build(core, config)), config);
      }
    assert.deepEqual(mode.parse(core, '#class=' + id+(legacy?'&mode=detail':'')).conditions, mode.defaults(core,id));
  });
}
test('Reject unknown, duplicate or out-of-range fields and leave lessons alone', () => {
  for (const hash of [
    '#lesson=rgb',
    '#class=constructor',
    '#class=no',
    '#class=rgb&red=2',
    '#class=rgb&red=0&red=1',
    '#class=rgb&lock=green,green',
    '#class=rgb&lock=x',
    '#class=rgb&hide=0',
    '#class=rgb&name=abc',
    '#class=rgb&__proto__=1',
    '#class=rgb&class=circuit',
    '#class=circuit&closed=1',
  ])
    assert.equal(mode.parse(core, hash), null, hash);
});
test('pendulum: every value combination (including omitted values), and all lock subsets',()=>{
 const base=mode.defaults(core,'pendulum');
 const fields=mode.fieldsFor(core,'pendulum');
 for(const length of [undefined,...fields[0].values])
 for(const mass of [undefined,...fields[1].values])
 for(const angle of [undefined,5,...fields[2].values])
 for(let bits=0;bits<8;bits++){
   const conditions={...base}, params=new URLSearchParams({class:'pendulum'});
   for(const [k,v] of Object.entries({length,mass,angle}))if(v!==undefined){conditions[k]=v;params.set(k,v)}
   const lock=fields.filter((_,i)=>bits&(1<<i)).map(v=>v.id);
   if(lock.length)params.set('lock',lock.join(','));
   const valid=angle!==5&&Object.keys(base).filter(k=>base[k]!==conditions[k]).length<=1;
   const parsed=mode.parse(core,'#'+params);
   if(valid){
     assert.deepEqual(parsed,{id:'pendulum',conditions,lock,hide:false});
     assert.deepEqual(mode.parse(core,mode.build(core,parsed)),parsed);
   }else{
     assert.equal(parsed,null,'#'+params);
     assert.throws(()=>mode.build(core,{id:'pendulum',conditions,lock}));
   }
 }
});
