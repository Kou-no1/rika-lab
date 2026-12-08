(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.LabClips=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){'use strict';
const data=[
 ['pendulum','ふりこの長さをくらべる','同じおもり・振り幅で、20cmと80cmの周期を比較。','同じ小振幅・理想モデル。20cmは約0.90秒、80cmは約1.80秒。実測ではありません。',19364,10432,'bbfd555d7a744fef1745d616bec45631807471cd','1cab80ec8c161bf6a4d57ff7f44292d4d823016e'],
 ['lever','てこのつり合いを見る','右のおもりの位置だけを変える。','左100g×10cm、右50g×20cmではつり合う。右の距離を10cmにすると左が下がる。傾き・動く速さは模式表現。',16299,11812,'869acf14f2bf95501d4733f5b0cee9fb5a965278','88be0381ac431c632d4890ef7ca535c54c301ace'],
 ['dissolution','水の量ととける量をくらべる','同じ温度・同じ量のミョウバンで比べる。','40℃、60gの結晶ミョウバンを仮定。水50gでは11.9g、水200gでは47.6gがとけるモデル。十分な時間後の平衡値で、溶解の速さ・実物の手順ではない。',16504,13840,'1a4b753a71da9ec66d8317d8b7392eba61df7e2b','3c922e095225e65524e57f8bc4e63d451ffaf954'],
 ['refraction','光のまがり方を見る','水とガラスで光が進む向きをくらべる。','空気から入射角45°。屈折率1.33の水で約32.1°、1.50のガラスで約28.1°。法線からの角度。光線の表示速度は模式表現。',15410,12420,'2d0fedc6231307221affecf5ba60fe705bee61ef','6976394cf0f74e942d970d890c1285c5715e44ac'],
 ['sound','音の高さと振動を見る','同じ時間内の波形をくらべる。','220Hzと440Hzの正弦波。約9.1msに2回・4回の振動。時間軸の圧力変動をゆっくり表示。実際の音は出ません。',49874,15796,'d134c67a1d295f4df3dd7a64d92d956843eeae0f','25466ffe83de785aca754dccceecc32fc113e78e']
];
const CLIPS=Object.freeze(Object.fromEntries(data.map(([id,title,summary,description,bytes,posterBytes,sha,posterSha])=>[id,Object.freeze({id,title,summary,description,src:'assets/clips/'+id+'.mp4',poster:'assets/clips/'+id+'.webp',bytes,posterBytes,sha,posterSha,width:480,height:270,duration:6,kind:'computed-observation',credit:'まなびたね / 数値に基づく模式アニメーション',checkedAt:'2026-12-08',audio:false})])));
const get=id=>Object.prototype.hasOwnProperty.call(CLIPS,id)?CLIPS[id]:null;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function markup(id,context='learn'){const c=get(id);if(!c||!['home','discover','learn','real'].includes(context))return '';const k=context+'-'+id;
 return '<section class="ux-clip '+(context==='home'?'ux-clip-compact':'')+' no-print" data-clip-panel="'+k+'"><button type="button" class="ux-clip-launch" data-clip-open="'+k+'" aria-expanded="false" aria-controls="clip-player-'+k+'"><img data-clip-poster src="./'+c.poster+'" alt="" width="'+c.width+'" height="'+c.height+'" loading="lazy" decoding="async"><span><strong>▶ 6秒の動きを見る</strong><small>'+esc(c.title)+'・無音</small></span></button><div id="clip-player-'+k+'" class="ux-clip-player" hidden><video data-clip-video="'+k+'" width="'+c.width+'" height="'+c.height+'" controls playsinline muted preload="none" aria-label="'+esc(c.title+'の6秒無音アニメーション')+'"></video><p id="clip-status-'+k+'" role="status" class="ux-clip-status"></p><button type="button" data-clip-close="'+k+'">動画を閉じる</button></div><p class="ux-clip-note">'+esc(c.summary)+' <span>モデルの動画・実写ではありません。</span></p><details class="ux-clip-explain"><summary>静止画の説明・モデルの条件</summary><p>'+esc(c.description)+'</p></details></section>';
}
function byteRange(header,size){if(!Number.isSafeInteger(size)||size<=0||typeof header!=='string')return null;const m=/^bytes=(\d*)-(\d*)$/.exec(header.trim());if(!m||(!m[1]&&!m[2]))return null;let a,b;if(!m[1]){const n=Number(m[2]);if(!Number.isSafeInteger(n)||n<=0)return null;a=Math.max(0,size-n);b=size-1}else{a=Number(m[1]);b=m[2]?Number(m[2]):size-1;if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||a<0||a>=size||b<a)return null;b=Math.min(b,size-1)}return{start:a,end:b,length:b-a+1}}
function create(beforePlay=()=>{}){
 let active=null;
 function stop(focus=false){const a=active;if(!a)return;active=null;try{a.video.pause();a.video.removeAttribute('src');a.video.load()}catch{}a.player.hidden=true;a.launch.hidden=false;a.launch.setAttribute('aria-expanded','false');a.status.textContent='';if(focus)a.launch.focus({preventScroll:true})}
 function bind(root){
   root.querySelectorAll('[data-clip-poster]').forEach(el=>{el.addEventListener('error',()=>{el.hidden=true});if(el.complete&&!el.naturalWidth)el.hidden=true});
   root.querySelectorAll('[data-clip-open]').forEach(launch=>{const key=launch.dataset.clipOpen,parts=key.split('-'),c=get(parts.slice(1).join('-'));if(!c)return;const player=root.querySelector('#clip-player-'+key),video=root.querySelector('[data-clip-video="'+key+'"]'),status=root.querySelector('#clip-status-'+key),close=root.querySelector('[data-clip-close="'+key+'"]');if(!player||!video||!status||!close)return;
     launch.addEventListener('click',()=>{stop();beforePlay();const a={launch,player,video,status};active=a;player.hidden=false;launch.hidden=true;launch.setAttribute('aria-expanded','true');video.muted=true;video.poster='./'+c.poster;status.textContent='動画を読み込んでいます…';video.src='./'+c.src;close.focus({preventScroll:true});try{const p=video.play();p?.catch(()=>{if(active===a)status.textContent='再生ボタンを押してください。再生できないときは下の説明を読めます。'})}catch{status.textContent='この端末では動画を再生できません。下の説明を読めます。'}});
     close.addEventListener('click',()=>{if(active?.video===video)stop(true)});
     video.addEventListener('playing',()=>{if(active?.video===video){beforePlay();status.textContent='再生中（無音）'}});
     video.addEventListener('ended',()=>{if(active?.video===video)status.textContent='もう一度見るには再生ボタンを押そう。'});
     video.addEventListener('pause',()=>{if(active?.video===video&&!video.ended)status.textContent='一時停止中'});
     video.addEventListener('error',()=>{if(active?.video===video)status.textContent='動画が読み込めません。下の説明で内容を確認できます。'});
   });
 }
 return {bind,stop};
}
return{CLIPS,get,markup,byteRange,create};
});