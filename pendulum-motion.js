// Ideal pendulum from rest. Use sin(theta/2) = sin(amplitude/2)*sin(u)
// to remove the endpoint singularity in the energy integral.
const SwingMotion = (() => {
  const cache = new Map(), N=512;
  function trajectory(degrees) {
    if(cache.has(degrees))return cache.get(degrees);
    const k=Math.sin(degrees*Math.PI/360), du=Math.PI/(2*N);
    const t=new Float64Array(N+1);
    for(let i=1;i<=N;i++){
      const s=k*Math.sin((i-.5)*du);
      t[i]=t[i-1]+du/Math.sqrt(1-s*s);
    }
    const path={k,t,du};
    cache.set(degrees,path);
    return path;
  }
  function period({length,angle}){
    return 4*Math.sqrt(length/100/9.8)*trajectory(angle).t[N];
  }
  function position(degrees,cycles){
    const {k,t,du}=trajectory(degrees);
    const phase=4*(cycles%1);
    const part=Math.abs(phase<2?1-phase:phase-3);
    const target=part*t[N];
    let lo=0,hi=N;
    while(hi-lo>1){
      const mid=(lo+hi)>>1;
      if(t[mid]<target)lo=mid;else hi=mid;
    }
    const u=(lo+(target-t[lo])/(t[hi]-t[lo]))*du;
    return (phase>1&&phase<3?-1:1)*360/Math.PI*Math.asin(k*Math.sin(u));
  }
  return {period,position};
})();
if(typeof module!=='undefined')module.exports=SwingMotion;
