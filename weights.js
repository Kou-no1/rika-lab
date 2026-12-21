const LabWeights=(()=>{
  const masses=[50,100,150,200];
  const colors=['#19cba7','#29a6ff','#ff9b19','#e263ae'];
  const slots=Array.from({length:13},(_,i)=>i-6).filter(i=>i!==0);
  const color=m=>colors[masses.indexOf(m)];
  const radius=m=>6.6*Math.cbrt(m/100);
  function evaluate(loads){
    const totals=[0,0],terms=[[],[]];
    for(const [key,m] of Object.entries(loads)){
      const d=Number(key);
      if(!slots.includes(d)||!masses.includes(m))throw RangeError('目盛り・重さを確認してください');
      const i=Number(d>0);
      totals[i]+=Math.abs(d)*m;
      terms[i].push(m+' × '+Math.abs(d));
    }
    return {totals,terms,sign:Math.sign(totals[0]-totals[1])};
  }
  function move(loads,from,to){
    if(!slots.includes(from)||!slots.includes(to)||!loads[from])return loads;
    const next={...loads,[to]:loads[from]};
    if(loads[to])next[from]=loads[to];else delete next[from];
    return next;
  }
  return {masses,slots,color,radius,evaluate,move};
})();
if(typeof module!=='undefined')module.exports=LabWeights;
