const core=require('./core.js'),assert=require('node:assert/strict'),test=require('node:test');
for(const id of ['pulley','buoyancy','reflection','refraction']){
 test(id+' full control range',()=>{
  let all=[{}];
  for(const v of core.experiments[id].variables)all=all.flatMap(c=>v.values.map(n=>({...c,[v.id]:n})));
  for(const c of all){
    const r=core.calculate(id,c);
    const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8);
    if(id==='pulley'){
      near(r.distance,c.height*(c.type==='fixed'?1:2));
      near(r.distance*r.value,c.height*c.mass*.0098);
    }else if(id==='buoyancy'){
      near(r.value,c.volume*c.immersed*c.density*.000098);
      if(c.volume*c.density>c.mass)near(r.freeFraction*c.volume*c.density,c.mass);
      else assert.equal(r.freeFraction,null);
    }else if(id==='reflection')near(r.value,c.angle);
    else near(Math.sin(c.angle*Math.PI/180),Math.sin(r.value*Math.PI/180)*(c.medium==='water'?1.33:1.5));
  }
 });
}
