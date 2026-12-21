const assert=require('node:assert/strict');
const test=require('node:test');
const motion=require('./pendulum-motion.js');
for(const angle of [10,20,30,40,50,60]){
  test('period, extremes and symmetry '+angle+' degrees',()=>{
    const p=mass=>motion.period({length:40,angle,mass});
    // Independent complete elliptic integral via arithmetic-geometric mean.
    let a=1,b=Math.cos(angle*Math.PI/360);
    for(let i=0;i<8;i++) [a,b]=[(a+b)/2,Math.sqrt(a*b)];
    assert.ok(Math.abs(p(50)-2*Math.PI*Math.sqrt(.4/9.8)/a)<1e-10);
    assert.equal(p(50),p(200));
    for(const [i,target] of [angle,0,-angle,0,angle].entries())
      assert.ok(Math.abs(motion.position(angle,i/4)-target)<1e-8);
    for(let i=0;i<1000;i++){
      const x=motion.position(angle,i/1000);
      assert.ok(Math.abs(x)<=angle+1e-9);
      assert.ok(Math.abs(x+motion.position(angle,i/1000+.5))<1e-8);
    }
  });
}
