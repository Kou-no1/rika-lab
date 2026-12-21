const assert=require('node:assert/strict');
const test=require('node:test');
const core=require('./core.js');
test('lever: 256 arrangements, mirrored torques and directions',()=>{
  let count=0;
  for(const leftMass of [50,100,150,200])
  for(const rightMass of [50,100,150,200])
  for(const leftDistance of [5,10,15,20])
  for(const rightDistance of [5,10,15,20]){
    const r=core.calculate('lever',{leftMass,rightMass,leftDistance,rightDistance});
    const sign=Math.sign(leftMass/rightMass-rightDistance/leftDistance);
    assert.equal(Math.sign(r.left-r.right),sign);
    assert.equal(r.balance,sign===0);
    assert.equal(r.state,sign===0?'水平':sign>0?'左が下がる':'右が下がる');
    count++;
  }
  assert.equal(count,256);
});
const W=require('./weights.js');
test('all six positions per side and four distinct weights',()=>{
  assert.equal(W.slots.length,12);
  assert.equal(new Set(W.masses.map(W.color)).size,4);
  assert.equal(new Set(W.masses.map(W.radius)).size,4);
  for(const side of [-1,1])for(let i=1;i<=6;i++)for(const m of W.masses){
    const r=W.evaluate({[i*side]:m});
    assert.equal(r.sign,-side);
    assert.equal(r.totals[side>0?1:0],m*i);
  }
  for(const i of [0,7,-7])assert.throws(()=>W.evaluate({[i]:50}));
});
test('multi-load moments, mirrors and swaps',()=>{
  const loads={'-5':100,'-2':200,4:150,6:50};
  assert.deepEqual(W.evaluate(loads).totals,[900,900]);
  assert.deepEqual(W.evaluate(W.move(loads,-2,-5)).totals,[1200,900]);
  assert.deepEqual(W.evaluate(W.move(loads,4,-4)).totals,[1500,300]);
  assert.equal(W.evaluate({}).sign,0);
  for(let j=0;j<15625;j++){
    const l={},r={};let sum=0;
    for(let d=1;d<=6;d++){
      const m=50*(Math.floor(j/5**(d-1))%5);
      if(m){l[-d]=r[d]=m;for(let k=0;k<m;k+=50)sum+=50*d}
    }
    assert.deepEqual(W.evaluate({...l,...r}).totals,[sum,sum]);
  }
});
test('mixed masses, per-hole limit and full loading',()=>{
  const list=Array(12).fill(10);
  assert.deepEqual(W.evaluate({'-6':list,3:[200,10,10,10,10]}).totals,[720,720]);
  assert.throws(()=>W.evaluate({1:[...list,10]}));
  assert.deepEqual(W.evaluate(Object.fromEntries(W.slots.map(d=>[d,list]))).totals,[2520,2520]);
});
