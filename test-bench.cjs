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
test('lens: two principal rays intersect at the inverted image for all 8 cases',()=>{
  for(const distance of [15,20,25,30])for(const focal of [5,10]){
    const r=core.calculate('lens',{distance,focal});
    assert.ok(Math.abs(1/focal-1/distance-1/r.value)<1e-9);
    assert.ok(Math.abs(1-r.value/focal+r.magnification)<1e-9);
    assert.ok(r.value>0&&r.value<=30);
  }
});
test('RGB light: all eight channel combinations',()=>{
  for(let i=0;i<8;i++){
    const r=core.calculate('rgb',{red:i&1,green:i>>1&1,blue:i>>2});
    assert.equal(r.colorIndex,i);
    assert.equal(r.color,['黒（消灯）','赤','緑','黄','青','マゼンタ（赤紫）','シアン（水色）','白'][i]);
    // Legacy flat swatch uses dark slate for unlit. check-optics.py tests actual light pixels.
    assert.equal(r.rgb.toLowerCase(),['#101820','#ff0000','#00ff00','#ffff00','#0000ff','#ff00ff','#00ffff','#ffffff'][i]);
  }
});
for(const id of ['dissolution','sound','conduction']){
 test(id+' model across selectable conditions',()=>{
  let all=[{}];
  for(const v of core.experiments[id].variables)all=all.flatMap(c=>v.values.map(n=>({...c,[v.id]:n})));
  const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
  for(const c of all){
   const r=core.calculate(id,c);
   if(id==='dissolution'){
    const sol={salt:[35.9,36.5,37.2],alum:[11.4,23.8,57.4]}[c.solute][c.temperature/20-1];
    near(r.value,Math.min(c.added,c.water*sol/100));
    near(r.value+r.residue,c.added);
    near(r.solutionMass+r.residue,c.water+c.added);
   }else if(id==='sound'){
    near(r.periodMs*c.frequency,1000);
    near(r.amplitude,c.amplitude);
    assert.ok(Number.isInteger(c.frequency/110));
   }else{
    const k={wood:.12,steel:14,aluminum:220,copper:390}[c.material];
    near(r.value,k*c.delta*c.area/(100*c.length));
   }
  }
 });
}
for(const id of ['filtration','recrystal','density']){
 test(id+' mass balance and comparisons over all settings',()=>{
  let all=[{}];
  for(const v of core.experiments[id].variables)all=all.flatMap(c=>v.values.map(n=>({...c,[v.id]:n})));
  const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
  for(const c of all){
   const r=core.calculate(id,c);
   if(id==='filtration'){
    near(r.value,c.grain>c.filter?c.sand:0);
    near(r.value+r.passed,c.sand);
    near(r.saltPassed,10);near(r.waterPassed,100);
   }else if(id==='recrystal'){
    const loss={salt:[1.3,.7,0],alum:[46,33.6,0]}[c.solute][c.finalTemp/20-1];
    near(r.value,c.water*loss/100);
    near(r.value+r.remaining,r.initial);
   }else{
    near(r.value*c.volume,c.mass);
    assert.equal(r.waterRelation,c.mass===c.volume?'水とほぼ同じ':c.mass<c.volume?'水より小さい':'水より大きい');
   }
  }
 });
}
const remainingLabs=['friction','echo','compression','gasexpand','condensation','cloud','convection','heatmix','melting','reactionheat','circuit','chemicalcell','ph','masschange'];
for(const id of remainingLabs)test('interactive lab model: '+id,()=>{
 let all=[{}];
 for(const v of core.experiments[id].variables)all=all.flatMap(c=>v.values.map(n=>({...c,[v.id]:n})));
 for(const c of all){
  const r=core.calculate(id,c),near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,JSON.stringify({id,c,a,b}));
  assert.ok(Number.isFinite(r.value));
  switch(id){
   case 'friction':near(r.value,9.8*c.mass*c.surface/1000);break;
   case 'echo':near(r.value*r.speed,2*c.distance);break;
   case 'compression':near(r.value*c.volume,2026.5);break;
   case 'gasexpand':near(r.value*293.15,c.initialVolume*(273.15+c.temperature));break;
   case 'condensation':near(r.value,Math.max(0,r.dew-c.surface));break;
   case 'cloud':
    assert.ok(r.height<=c.altitude&&r.value<=100);
    if(r.saturated){near(r.height,r.cloudBase);near(r.value,100)}else near(r.height,c.altitude);
    break;
   case 'convection':assert.equal(r.unstable,c.bottom>c.top);break;
   case 'heatmix':near((r.value-c.coolTemp)*c.coolMass,(c.warmTemp-r.value)*c.warmMass);break;
   case 'melting':near(r.value+r.remaining,c.mass);near(r.value*.334+r.excess,c.energy);break;
   case 'reactionheat':near((r.value-20)*c.mass*4.184,c.process==='exo'?c.energy:-c.energy);break;
   case 'circuit':near(r.value,c.closed?c.voltage/c.resistance*({single:1,parallel:2,series:.5})[c.connection]:0);break;
   case 'chemicalcell':near(r.value,c.wire==='closed'&&c.ionpath==='present'?2*c.pairs:0);break;
   case 'ph':assert.equal(r.indicator,['黄','緑付近','青'][r.category]);break;
   case 'masschange':near(r.value,c.scope==='remaining'?100-c.gas:100);break;
  }
 }
});
