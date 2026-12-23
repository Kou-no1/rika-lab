const BenchLog=(()=>{
  const KEY='manabitane.s04.bench.v1';
  const empty=()=>({records:[],completed:[]});
  const check=ok=>{if(!ok)throw Error('実験台の記録の形式を確認してください')};
  function conditions(core,id,c){
    if(id==='lever'){
      check(c&&Object.keys(c).length===1&&c.loads&&!Array.isArray(c.loads)&&typeof c.loads==='object');
      for(const [d,list] of Object.entries(c.loads)){
        check(/^-?[1-6]$/.test(d)&&Array.isArray(list)&&list.length>0&&list.length<=12&&list.every(m=>[10,50,100,150,200].includes(m)));
      }
      return {loads:structuredClone(c.loads)};
    }
    if(id==='pendulum'){
      check([5,10,20,30,40,50,60].includes(c.angle));
      return {...core.validateConditions(id,{...c,angle:10}),angle:c.angle};
    }
    if(id==='conduction'){
      const {probe,...rest}=c;
      check(Number.isInteger(probe)&&probe>=0&&probe<=100);
      return {...core.validateConditions(id,rest),probe};
    }
    return core.validateConditions(id,c);
  }
  function normalize(core,obj,{allowRepeatedIds=false}={}){
    check(obj&&Array.isArray(obj.records)&&obj.records.length<=300&&Array.isArray(obj.completed));
    const ids=new Set(),valid=new Set(core.ids.flatMap(k=>core.experiments[k].missions.map(m=>m.id)));
    check(obj.completed.every(m=>valid.has(m)));
    const records=obj.records.map(r=>{
      const {id,date,experimentId,source,modelVersion,prediction,result,changed}=r;
      check(typeof id==='string'&&/^[a-z0-9-]{1,80}$/i.test(id)&&(allowRepeatedIds||!ids.has(id)));
      ids.add(id);
      check(core.ids.includes(experimentId)&&source==='bench'&&modelVersion===core.MODEL);
      check(typeof date==='string'&&new Date(date).toISOString()===date);
      check([prediction,result].every(s=>typeof s==='string'&&s.length>0&&s.length<512));
      const c=conditions(core,experimentId,r.conditions);
      check(Array.isArray(changed)&&changed.length<=Object.keys(c).length&&changed.every(k=>Object.hasOwn(c,k)));
      return {id,date,experimentId,source,modelVersion,conditions:c,prediction,result,changed};
    });
    return {records,completed:[...new Set(obj.completed)]};
  }
  function standard(core,id,c){
    // A notch has no declared length in cm.
    if(id==='lever')return null;
    const {probe,...rest}=c;
    try{return core.validateConditions(id,rest)}catch{return null}
  }
  function add(core,state,experimentId,input,prediction,result){
    const c=conditions(core,experimentId,input);
    const prev=state.records.find(r=>r.experimentId===experimentId)?.conditions;
    const baseline=experimentId==='pendulum'?{...core.defaults('pendulum'),length:40}:prev;
    const changed=baseline?Object.keys(c).filter(k=>JSON.stringify(c[k])!==JSON.stringify(baseline[k])):[];
    const completed=new Set(state.completed);
    const before=prev&&standard(core,experimentId,prev),after=standard(core,experimentId,c);
    if(before&&after&&changed.length===1){
      for(const m of core.experiments[experimentId].missions){
        if(Object.keys(before).every(k=>before[k]===m.baseline[k])&&core.achieved(experimentId,m,after))completed.add(m.id);
      }
    }
    const row={id:globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2),
      date:new Date().toISOString(),experimentId,source:'bench',modelVersion:core.MODEL,conditions:c,prediction,result,changed};
    return {records:[row,...state.records.slice(0,299)],completed:[...completed]};
  }
  function open(core,storage,notify){
    let state=empty(),error='',raw,unreadableAtStart=false;
    function stop(){
      error='実験台の記録を保護するため、自動保存を停止しました。新しい記録は画面を閉じる前にJSONで保存してください。';
      notify(error);
    }
    try{
      raw=storage.getItem(KEY);
      if(raw!==null)state=normalize(core,JSON.parse(raw));
    }catch{unreadableAtStart=true;stop()}
    function write(next){
      if(error)return false;
      try{
        if(storage.getItem(KEY)!==raw)throw Error('別の画面で変更されました');
        const json=JSON.stringify(next);
        storage.setItem(KEY,json);raw=json;return true;
      }catch{stop();return false}
    }
    return {get state(){return state},get error(){return error},
      backup(){
        if(!unreadableAtStart)return {bench:state};
        return state.records.length?{benchAdded:state}:{};
      },
      prepareRestore(obj){
        const full=Object.hasOwn(obj,'bench'),partial=Object.hasOwn(obj,'benchAdded');
        if(!full&&!partial)return null;
        check(!(full&&partial));
        if(error)throw Error(error);
        if(full)return normalize(core,obj.bench);
        const added=normalize(core,obj.benchAdded,{allowRepeatedIds:true});
        // Keep the local copy of any record already imported.
        const byId=new Map(state.records.map(r=>[r.id,r]));
        for(const r of added.records)if(!byId.has(r.id))byId.set(r.id,r);
        const records=[...byId.values()].sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).slice(0,300);
        return {records,completed:[...new Set([...state.completed,...added.completed])]};
      },
      save(...args){
        state=add(core,state,...args);
        if(!write(state))notify(error);
      },
      replace(next){
        next=normalize(core,next);
        if(!write(next))throw Error(error);
        state=next;
      },
      remove(id){this.replace({...state,records:state.records.filter(r=>r.id!==id)})}
    };
  }
  return {KEY,open,normalize,add,empty};
})();
if(typeof module!=='undefined')module.exports=BenchLog;
