(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.LabStepMedia=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){'use strict';
const ASSETS=Object.freeze({
  "pendulum-1": {
    "id": "pendulum-1",
    "path": "assets/steps/pendulum-1.webp",
    "width": 384,
    "height": 384,
    "bytes": 5246,
    "sha": "2c6fd3b2d3b97f127547192d343afcd4d581401e",
    "alt": "ものさしを添えたふりこ実験器",
    "kind": "generated-illustration",
    "credit": "まなびたね / GPT Images",
    "source": "generation:f8467ecb-71e8-4002-acfd-ff8f6f4dd295",
    "checkedAt": "2026-12-08",
    "purpose": "器具・観察場面のイメージ。測定値・振れ幅・器具寸法・正確な操作図ではない。"
  },
  "pendulum-2": {
    "id": "pendulum-2",
    "path": "assets/steps/pendulum-2.webp",
    "width": 384,
    "height": 384,
    "bytes": 5308,
    "sha": "22bb0f8a3e15ff434f16c8240b65c665e658526b",
    "alt": "ふりこ実験器とストップウォッチ",
    "kind": "generated-illustration",
    "credit": "まなびたね / GPT Images",
    "source": "generation:f8467ecb-71e8-4002-acfd-ff8f6f4dd295",
    "checkedAt": "2026-12-08",
    "purpose": "器具・観察場面のイメージ。測定値・振れ幅・器具寸法・正確な操作図ではない。"
  },
  "pendulum-3": {
    "id": "pendulum-3",
    "path": "assets/steps/pendulum-3.webp",
    "width": 384,
    "height": 384,
    "bytes": 3744,
    "sha": "8637533cdefcbdaef71c098136674ea6a3e91bf4",
    "alt": "糸の長さが異なる二つのふりこ実験器",
    "kind": "generated-illustration",
    "credit": "まなびたね / GPT Images",
    "source": "generation:f8467ecb-71e8-4002-acfd-ff8f6f4dd295",
    "checkedAt": "2026-12-08",
    "purpose": "器具・観察場面のイメージ。測定値・振れ幅・器具寸法・正確な操作図ではない。"
  },
  "dissolution-1": {
    "id": "dissolution-1",
    "path": "assets/steps/dissolution-1.webp",
    "width": 384,
    "height": 384,
    "bytes": 4614,
    "sha": "4e4a0881e1a0264cec92e25959520502e7207e26",
    "alt": "水入り容器2個と電子てんびん",
    "kind": "generated-illustration",
    "credit": "まなびたね / GPT Images",
    "source": "generation:1763fd2d-bbdf-4947-95d7-db28cea4b570",
    "checkedAt": "2026-12-08",
    "purpose": "器具・観察場面のイメージ。水量・液面・おもりの位置・測定値・振れ幅・器具寸法・正確な操作図ではない。"
  },
  "dissolution-2": {
    "id": "dissolution-2",
    "path": "assets/steps/dissolution-2.webp",
    "width": 384,
    "height": 384,
    "bytes": 5538,
    "sha": "9dfcab20b2bd812609c0e0ca9613e2163bddcece",
    "alt": "透明な容器、白い結晶、計量スプーンとかき混ぜ棒",
    "kind": "generated-illustration",
    "credit": "まなびたね / GPT Images",
    "source": "generation:1763fd2d-bbdf-4947-95d7-db28cea4b570",
    "checkedAt": "2026-12-08",
    "purpose": "器具・観察場面のイメージ。水量・液面・おもりの位置・測定値・振れ幅・器具寸法・正確な操作図ではない。"
  },
  "lever-1": {
    "id": "lever-1",
    "path": "assets/steps/lever-1.webp",
    "width": 384,
    "height": 384,
    "bytes": 2656,
    "sha": "33d14d761577c41343f58ff8f463f6a984996be6",
    "alt": "支点と等間隔の穴がある水平なてこ実験器",
    "kind": "generated-illustration",
    "credit": "まなびたね / GPT Images",
    "source": "generation:1763fd2d-bbdf-4947-95d7-db28cea4b570",
    "checkedAt": "2026-12-08",
    "purpose": "器具・観察場面のイメージ。水量・液面・おもりの位置・測定値・振れ幅・器具寸法・正確な操作図ではない。"
  },
  "lever-2": {
    "id": "lever-2",
    "path": "assets/steps/lever-2.webp",
    "width": 384,
    "height": 384,
    "bytes": 3710,
    "sha": "05cbd5cd305d358666922929ebaed79f2290f962",
    "alt": "左右におもりをつるしたてこ実験器",
    "kind": "generated-illustration",
    "credit": "まなびたね / GPT Images",
    "source": "generation:1763fd2d-bbdf-4947-95d7-db28cea4b570",
    "checkedAt": "2026-12-08",
    "purpose": "器具・観察場面のイメージ。水量・液面・おもりの位置・測定値・振れ幅・器具寸法・正確な操作図ではない。"
  },
  "lever-3": {
    "id": "lever-3",
    "path": "assets/steps/lever-3.webp",
    "width": 384,
    "height": 384,
    "bytes": 7058,
    "sha": "c1222fa7b6879868baa76959603b6ad64b3a6cd8",
    "alt": "水平なてこ実験器と記録用紙",
    "kind": "generated-illustration",
    "credit": "まなびたね / GPT Images",
    "source": "generation:1763fd2d-bbdf-4947-95d7-db28cea4b570",
    "checkedAt": "2026-12-08",
    "purpose": "器具・観察場面のイメージ。水量・液面・おもりの位置・測定値・振れ幅・器具寸法・正確な操作図ではない。"
  }
});
const STEPS=Object.freeze({
  "pendulum": [
    {
      "title": "長さをはかる",
      "focus": "支点からおもりの中心まで。振り幅は手順文の目安に合わせよう。",
      "original": "支点からおもりの中心までの長さを測り、小さな振り幅（目安5〜10°）で振らせる。",
      "asset": "pendulum-1",
      "diagram": "pendulum-length"
    },
    {
      "title": "10往復の時間をはかる",
      "focus": "同じ位置・同じ向きに戻るまでが1往復。10往復の時間を10で割ろう。",
      "original": "同じ位置・同じ向きに戻るまでを1往復とし、10往復の時間を測って10で割る。",
      "asset": "pendulum-2",
      "diagram": null
    },
    {
      "title": "長さだけを変える",
      "focus": "おもりと振り幅をそろえて、各条件で3回ずつ調べよう。",
      "original": "長さだけを変え、各条件を3回ずつ測って比べる。",
      "asset": "pendulum-3",
      "diagram": null
    }
  ],
  "dissolution": [
    {
      "title": "同じ温度の水をはかる",
      "focus": "水を100 gと150 g用意し、水の質量をはかろう。",
      "original": "同じ温度の水を100 gと150 g用意する。水の質量をてんびんで測る。",
      "asset": "dissolution-1",
      "diagram": "water-mass"
    },
    {
      "title": "少しずつ入れて混ぜる",
      "focus": "同じ物質を使い、待つ時間をそろえて、とけ残りを見よう。",
      "original": "同じ物質を少量ずつ加え、よくかき混ぜ、一定の時間を待ってとけ残りを調べる。",
      "asset": "dissolution-2",
      "diagram": null
    },
    {
      "title": "とけ残りを記録する",
      "focus": "初めてとけ残りが見られたときの量を記録しよう。温度の比較は先生と。",
      "original": "加えた量と、とけ残りが初めて見られた量を記録する。温度比較は水量をそろえて先生と行う。",
      "asset": null,
      "diagram": "dissolution-record"
    }
  ],
  "sound": [
    {
      "title": "定規を押さえる",
      "focus": "割れにくい定規を安定した机に置く。顔を近づけない。",
      "original": "定規の一部を机から出して、机の上の部分をしっかり押さえる。",
      "asset": null,
      "diagram": null
    },
    {
      "title": "出す長さを変える",
      "focus": "先端を軽くはじき、音の高さと振動の速さに注目しよう。",
      "original": "先端を軽くはじき、出す長さを変えて音の高さと振動の速さを比べる。",
      "asset": null,
      "diagram": null
    },
    {
      "title": "はじく強さをくらべる",
      "focus": "長さはそろえ、はじく強さを少しだけ変えよう。大きな音にしない。",
      "original": "長さを一定にして、はじく強さを少し変え、振動の幅と音の聞こえ方を記録する。",
      "asset": null,
      "diagram": null
    }
  ],
  "refraction": [
    {
      "title": "空のコップを見る",
      "focus": "ストローをななめに入れて、横から見よう。",
      "original": "空のコップにストローをななめに入れ、横から観察する。",
      "asset": null,
      "diagram": null
    },
    {
      "title": "水を入れて見る",
      "focus": "ストローと見る位置を変えずに観察しよう。",
      "original": "ストローの位置を変えずに水を入れ、横から同じ位置で見る。",
      "asset": null,
      "diagram": null
    },
    {
      "title": "見る向きを変える",
      "focus": "見え方を絵や言葉で記録しよう。",
      "original": "見る方向も変え、見え方を絵や言葉で記録する。",
      "asset": null,
      "diagram": null
    }
  ],
  "lever": [
    {
      "title": "支点と目盛りを確認",
      "focus": "実験器を安定させ、左右の目盛りを確かめよう。",
      "original": "支点と棒を安定させ、棒の左右の腕に同じ間隔の目盛りを確認する。",
      "asset": "lever-1",
      "diagram": "lever-pivot"
    },
    {
      "title": "右のおもりを動かす",
      "focus": "左側はそのまま。右のおもりの位置だけを1目盛りずつ変えよう。",
      "original": "左側の質量と距離を決め、右側のおもりの位置だけを1目盛りずつ変える。",
      "asset": "lever-2",
      "diagram": "lever-change"
    },
    {
      "title": "水平になる位置を記録",
      "focus": "左右の質量と支点からの距離を記録しよう。",
      "original": "水平になる位置を記録し、左右の質量×距離を計算する。",
      "asset": "lever-3",
      "diagram": "lever-record"
    }
  ]
});

const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const getAsset=id=>own(ASSETS,id)?ASSETS[id]:null;
function get(id,guide,index){
 if(!own(STEPS,id)||!guide||!Array.isArray(guide.steps)||!Number.isInteger(index)||index<0)return null;
 const row=STEPS[id][index];return row&&guide.steps[index]===row.original?row:null
}
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DIAGRAMS=Object.freeze({
 'pendulum-length':{alt:'支点から球形のおもりの中心までの長さをはかる模式図。おもりの下端までは測らない。',caption:'はかる場所：支点からおもりの中心まで。数値や実寸は示しません。'},
 'water-mass':{alt:'同じ温度の水を100gと150g用意する。容器を含めず水だけの質量を量る。',caption:'水だけの質量をはかる。100 gと150 g。水の温度をそろえる。'},
 'dissolution-record':{alt:'水100gと150gの加えた量、とけ残りが初めて見られた量を空欄に記録する表。',caption:'表の空欄は実験してから埋めよう。実測値は自動入力しません。'},
 'lever-pivot':{alt:'棒の中央に支点があり、左右同じ間隔に穴が並ぶ模式図。',caption:'支点からの距離を同じ間隔の目盛りで確かめる。'},
 'lever-change':{alt:'左のおもりは固定し、右のおもりの位置だけを変える。棒は水平の位置模式図で、傾きを予測しない。',caption:'右だけを動かす。棒の傾きや実際のつり合いを示す図ではありません。'},
 'lever-record':{alt:'左と右の質量と支点からの距離を、水平になったときに記録する空欄。',caption:'水平になったときの質量と距離を記録し、左右の質量×距離を比べる。'}
});
function illustration(id,guide,index){
 const row=get(id,guide,index),a=row&&getAsset(row.asset),d=row&&own(DIAGRAMS,row.diagram)?DIAGRAMS[row.diagram]:null;if(!a&&!d)return '';
 const note=id==='pendulum'?'目盛りや振れ幅は手順文に従おう。':'液面・水量・おもりの位置は参考表現。実験条件は手順文・模式図に従おう。';
 return '<div class="ux-step-scenes">'+(a?'<figure class="ux-step-scene"><img data-step-scene="'+escape(a.id)+'" src="./'+escape(a.path)+'" alt="'+escape(a.alt)+'（生成イラスト）" width="'+a.width+'" height="'+a.height+'" loading="lazy" decoding="async"><figcaption>生成イラスト・器具や場面の参考。'+note+'</figcaption></figure>':'')+(d?'<figure class="ux-step-measure"><canvas data-step-diagram="'+escape(row.diagram)+'" width="480" height="360" role="img" aria-label="'+escape(d.alt)+'"></canvas><figcaption>'+escape(d.caption)+'</figcaption></figure>':'')+'</div>';
}
function navigation(id,guide,mode,index,read=escape){
 if(!guide||!Array.isArray(guide.steps)||!guide.steps.length)return '';
 return '<div class="ux-step-jump-wrap no-print" id="guide-jump-wrap" '+(mode==='one'?'':'hidden')+'><div class="ux-step-jump" role="group" aria-label="手順を選ぶ">'+guide.steps.map((_,i)=>{const row=get(id,guide,i),a=row&&getAsset(row.asset);return '<button type="button" data-guide-jump="'+i+'" aria-pressed="'+(mode==='one'&&i===index)+'" '+(mode==='one'&&i===index?'aria-current="step"':'')+'>'+(a?'<img src="./'+escape(a.path)+'" data-step-thumb alt="" width="'+a.width+'" height="'+a.height+'" loading="lazy" decoding="async">':'')+'<span class="ux-step-jump-copy"><span class="ux-step-jump-number">'+(i+1)+'</span><b>'+read(row?.title||'手順 '+(i+1))+'</b></span></button>'}).join('')+'</div><small>見たい手順を選べます。実験の完了を表すものではありません。</small></div>';
}
function draw(canvas,key){
 if(!canvas||!own(DIAGRAMS,key))return false;if(key!=='pendulum-length')return drawAdditional(canvas,key);const ctx=canvas.getContext('2d');if(!ctx)return false;
 const W=480,H=360;canvas.width=W;canvas.height=H;ctx.fillStyle='#f3f8fa';ctx.fillRect(0,0,W,H);
 const line=(a,b,c,d,color='#294c5b',w=3)=>{ctx.strokeStyle=color;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke()};
 const text=(s,x,y,size=23,align='left',color='#214653')=>{ctx.font='bold '+size+'px sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(s,x,y)};
 const pivot={x:180,y:64},bob={x:180,y:270},r=32,marker=286;
 line(72,320,240,320,'#789aa5',12);line(104,314,104,46,'#789aa5',10);line(104,46,pivot.x,46,'#789aa5',10);
 line(pivot.x,46,pivot.x,pivot.y,'#335763',4);line(pivot.x,pivot.y,bob.x,bob.y-r,'#335763',3);
 ctx.beginPath();ctx.arc(bob.x,bob.y,r,0,Math.PI*2);ctx.fillStyle='#e2b253';ctx.fill();ctx.strokeStyle='#946e28';ctx.lineWidth=2;ctx.stroke();
 ctx.beginPath();ctx.arc(pivot.x,pivot.y,5,0,Math.PI*2);ctx.fillStyle='#275768';ctx.fill();ctx.beginPath();ctx.arc(bob.x,bob.y,5,0,Math.PI*2);ctx.fillStyle='#275768';ctx.fill();
 ctx.save();ctx.setLineDash([6,4]);line(pivot.x+8,pivot.y,marker+11,pivot.y,'#22697b',2);line(bob.x+8,bob.y,marker+11,bob.y,'#22697b',2);ctx.restore();
 line(marker,pivot.y,marker,bob.y,'#22697b',4);line(marker-9,pivot.y+14,marker,pivot.y,'#22697b',4);line(marker+9,pivot.y+14,marker,pivot.y,'#22697b',4);line(marker-9,bob.y-14,marker,bob.y,'#22697b',4);line(marker+9,bob.y-14,marker,bob.y,'#22697b',4);
 text('支点',310,64,24);text('中心',310,270,24);text('長さ',310,166,28,'left','#176577');text('下端ではない',300,314,18,'left','#5a5660');return true
}

function drawAdditional(canvas,key){
 const ctx=canvas.getContext('2d');if(!ctx)return false;
 canvas.width=640;canvas.height=420;ctx.fillStyle='#f3f8fa';ctx.fillRect(0,0,640,420);
 const line=(a,b,c,d,col='#365b69',w=2)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke()};
 const rect=(x,y,w,h,fill,stroke=null)=>{ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.strokeRect(x,y,w,h)}};
 const text=(s,x,y,size=23,align='center',col='#214653')=>{ctx.fillStyle=col;ctx.font='bold '+size+'px sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(s,x,y)};
 const circle=(x,y,r,col)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=col;ctx.fill()};
 function arrow(x,y,x2,y2,col='#166578'){line(x,y,x2,y2,col,4);const a=Math.atan2(y2-y,x2-x);line(x2,y2,x2-13*Math.cos(a-.5),y2-13*Math.sin(a-.5),col,4);line(x2,y2,x2-13*Math.cos(a+.5),y2-13*Math.sin(a+.5),col,4)}
 function beam(y){rect(64,y,512,18,'#a8b9c1','#6e8b99');for(let i=-5;i<=5;i++)circle(320+i*43,y+9,i===0?8:4,i===0?'#165b72':'#f7fafb');ctx.beginPath();ctx.moveTo(320,y+18);ctx.lineTo(287,y+80);ctx.lineTo(353,y+80);ctx.closePath();ctx.fillStyle='#6794ae';ctx.fill();rect(263,y+80,114,11,'#54768a')}
 function weight(x,y){line(x,y,x,y+26,'#516e7b',3);rect(x-24,y+26,48,34,'#ddb36c','#917343')}
 if(key==='water-mass'){
   text('同じ温度の水',320,40,30);
   for(const [x,n] of [[122,100],[400,150]]){rect(x,90,118,200,'#fff','#779aa9');const h=n*1.15;rect(x+3,287-h,112,h,'#a3d9e9');line(x+3,287-h,x+115,287-h,'#287da0',2);rect(x-18,294,154,21,'#c4d1d7','#779aa9');text(n+' g',x+59,351,32)}
   text('水だけの質量をはかる',320,395,22);
 }else if(key==='dissolution-record'){
   text('実験してから記録する',320,37,30);const xs=[22,150,354,618],ys=[85,166,256,346];rect(22,85,596,261,'#fff','#8ca7b3');rect(22,85,596,81,'#dceef2');xs.forEach(x=>line(x,85,x,346));ys.forEach(y=>line(22,y,618,y));
   text('水の質量',86,126,19);text('加えた量',252,126,21);text('とけ残りが',486,113,20);text('見られた量',486,141,20);text('100 g',86,211,24);text('150 g',86,301,24);for(const y of [211,301]){text('＿＿ g',252,y,26);text('＿＿ g',486,y,26)}
   text('同じ温度・同じ物質で比べる',320,391,22);
 }else if(key==='lever-pivot'){
   text('支点と目盛り',320,42,32);beam(155);arrow(320,83,320,140);text('支点',320,72,24);line(105,280,535,280,'#56818e',2);for(let i=-5;i<=5;i++){const x=320+i*43;line(x,271,x,289,'#56818e',2);if(i!==0)text(Math.abs(i),x,313,18)}
   text('左',105,360,26);text('右',535,360,26);text('左右を同じ間隔に',320,392,22)
 }else if(key==='lever-change'){
   text('右のおもりの位置だけを変える',320,42,28);beam(140);weight(191,158);weight(406,158);rect(125,78,132,40,'#e1ebed','#7597a5');text('左は固定',191,98,22);line(191,118,191,137,'#526f7b',2);arrow(406,107,535,107);text('右を動かす',470,77,21);text('変える：右の距離',320,321,29);text('傾きを表さない位置の模式図',320,383,20);
 }else if(key==='lever-record'){
   text('水平になったら記録',320,38,30);beam(80);weight(191,98);weight(449,98);
   for(const [x,t] of [[32,'左'],[330,'右']]){rect(x,216,278,146,'#fff','#8ca7b3');text(t,x+139,239,24);text('質量　＿＿ g',x+139,281,23);text('距離　＿＿ cm',x+139,325,23)}
   text('質量 × 支点からの距離 を比べる',320,394,22)
 }else return false;return true;
}
return{ASSETS,STEPS,DIAGRAMS,getAsset,get,illustration,navigation,draw};
});