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
      "asset": null,
      "diagram": null
    },
    {
      "title": "少しずつ入れて混ぜる",
      "focus": "同じ物質を使い、待つ時間をそろえて、とけ残りを見よう。",
      "original": "同じ物質を少量ずつ加え、よくかき混ぜ、一定の時間を待ってとけ残りを調べる。",
      "asset": null,
      "diagram": null
    },
    {
      "title": "とけ残りを記録する",
      "focus": "初めてとけ残りが見られたときの量を記録しよう。温度の比較は先生と。",
      "original": "加えた量と、とけ残りが初めて見られた量を記録する。温度比較は水量をそろえて先生と行う。",
      "asset": null,
      "diagram": null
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
      "asset": null,
      "diagram": null
    },
    {
      "title": "右のおもりを動かす",
      "focus": "左側はそのまま。右のおもりの位置だけを1目盛りずつ変えよう。",
      "original": "左側の質量と距離を決め、右側のおもりの位置だけを1目盛りずつ変える。",
      "asset": null,
      "diagram": null
    },
    {
      "title": "水平になる位置を記録",
      "focus": "左右の質量と支点からの距離を記録しよう。",
      "original": "水平になる位置を記録し、左右の質量×距離を計算する。",
      "asset": null,
      "diagram": null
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
function illustration(id,guide,index){
 const row=get(id,guide,index),a=row&&getAsset(row.asset);if(!a)return '';
 return '<div class="ux-step-scenes"><figure class="ux-step-scene"><img data-step-scene="'+escape(a.id)+'" src="./'+escape(a.path)+'" alt="'+escape(a.alt)+'（生成イラスト）" width="'+a.width+'" height="'+a.height+'" loading="lazy" decoding="async"><figcaption>生成イラスト・器具や場面の参考。目盛りや振れ幅は手順文に従おう。</figcaption></figure>'+(row.diagram==='pendulum-length'?'<figure class="ux-step-measure"><canvas data-step-diagram="pendulum-length" width="480" height="360" role="img" aria-label="支点から球形のおもりの中心までの長さをはかる模式図。おもりの下端までは測らない。"></canvas><figcaption>はかる場所：支点からおもりの中心まで。数値や実寸は示しません。</figcaption></figure>':'')+'</div>';
}
function navigation(id,guide,mode,index,read=escape){
 if(!guide||!Array.isArray(guide.steps)||!guide.steps.length)return '';
 return '<div class="ux-step-jump-wrap no-print" id="guide-jump-wrap" '+(mode==='one'?'':'hidden')+'><div class="ux-step-jump" role="group" aria-label="手順を選ぶ">'+guide.steps.map((_,i)=>{const row=get(id,guide,i),a=row&&getAsset(row.asset);return '<button type="button" data-guide-jump="'+i+'" aria-pressed="'+(mode==='one'&&i===index)+'" '+(mode==='one'&&i===index?'aria-current="step"':'')+'>'+(a?'<img src="./'+escape(a.path)+'" data-step-thumb alt="" width="'+a.width+'" height="'+a.height+'" loading="lazy" decoding="async">':'')+'<span class="ux-step-jump-copy"><span class="ux-step-jump-number">'+(i+1)+'</span><b>'+read(row?.title||'手順 '+(i+1))+'</b></span></button>'}).join('')+'</div><small>見たい手順を選べます。実験の完了を表すものではありません。</small></div>';
}
function draw(canvas,key){
 if(!canvas||key!=='pendulum-length')return false;const ctx=canvas.getContext('2d');if(!ctx)return false;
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
return{ASSETS,STEPS,getAsset,get,illustration,navigation,draw};
});