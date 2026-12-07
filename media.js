(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.LabMedia=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){'use strict';
const cards=Object.freeze({
  "lever": {
    "path": "assets/cards/lever.webp",
    "alt": "支点の上に置いた棒と左右のおもり",
    "real": false,
    "bytes": 16512,
    "width": 720,
    "height": 315,
    "kind": "generated-illustration",
    "credit": "まなびたね / GPT Images",
    "source": "generation:b0999fee-6cfb-4eba-b3fc-aeeb86870f77",
    "checkedAt": "2026-12-07"
  },
  "pendulum": {
    "path": "assets/cards/pendulum.webp",
    "alt": "実験スタンドの糸につるした球形のおもり",
    "real": true,
    "bytes": 13416,
    "width": 720,
    "height": 315,
    "kind": "generated-illustration",
    "credit": "まなびたね / GPT Images",
    "source": "generation:b0999fee-6cfb-4eba-b3fc-aeeb86870f77",
    "checkedAt": "2026-12-07"
  },
  "spring": {
    "path": "assets/cards/spring.webp",
    "alt": "スタンドにつるしたばね・おもり・ものさし",
    "real": false,
    "bytes": 18718,
    "width": 720,
    "height": 316,
    "kind": "generated-illustration",
    "credit": "まなびたね / GPT Images",
    "source": "generation:b0999fee-6cfb-4eba-b3fc-aeeb86870f77",
    "checkedAt": "2026-12-07"
  },
  "buoyancy": {
    "path": "assets/cards/buoyancy.webp",
    "alt": "水槽の水につるした金属の立方体",
    "real": false,
    "bytes": 15934,
    "width": 720,
    "height": 316,
    "kind": "generated-illustration",
    "credit": "まなびたね / GPT Images",
    "source": "generation:b0999fee-6cfb-4eba-b3fc-aeeb86870f77",
    "checkedAt": "2026-12-07"
  },
  "friction": {
    "path": "assets/cards/friction.webp",
    "alt": "木片と糸・横向きのばねばかり",
    "real": false,
    "bytes": 20530,
    "width": 720,
    "height": 315,
    "kind": "generated-illustration",
    "credit": "まなびたね / GPT Images",
    "source": "generation:b0999fee-6cfb-4eba-b3fc-aeeb86870f77",
    "checkedAt": "2026-12-07"
  },
  "dissolution": {
    "path": "assets/cards/dissolution.webp",
    "alt": "水の入った二つの容器・白い結晶・電子てんびん・かき混ぜ棒",
    "real": true,
    "bytes": 27850,
    "width": 720,
    "height": 315,
    "kind": "generated-illustration",
    "credit": "まなびたね / GPT Images",
    "source": "generation:b0999fee-6cfb-4eba-b3fc-aeeb86870f77",
    "checkedAt": "2026-12-07"
  },
  "refraction": {
    "path": "assets/cards/refraction.webp",
    "alt": "透明なコップと水、青と白のストロー",
    "real": true,
    "bytes": 23090,
    "width": 615,
    "height": 413,
    "kind": "generated-illustration",
    "credit": "まなびたね / GPT Images",
    "source": "generation:c0431708-26cb-42db-bfc9-27744a879aaa",
    "checkedAt": "2026-12-07"
  },
  "rgb": {
    "path": "assets/cards/rgb.webp",
    "alt": "赤・緑・青の光が白い面で重なるイメージ",
    "real": false,
    "bytes": 12152,
    "width": 615,
    "height": 413,
    "kind": "generated-illustration",
    "credit": "まなびたね / GPT Images",
    "source": "generation:c0431708-26cb-42db-bfc9-27744a879aaa",
    "checkedAt": "2026-12-07"
  },
  "sound": {
    "path": "assets/cards/sound.webp",
    "alt": "机の端で押さえた定規を振動させる様子",
    "real": true,
    "bytes": 15974,
    "width": 615,
    "height": 413,
    "kind": "generated-illustration",
    "credit": "まなびたね / GPT Images",
    "source": "generation:c0431708-26cb-42db-bfc9-27744a879aaa",
    "checkedAt": "2026-12-07"
  },
  "heatmix": {
    "path": "assets/cards/heatmix.webp",
    "alt": "三つの透明な容器、デジタル温度計、はかり",
    "real": true,
    "bytes": 30038,
    "width": 615,
    "height": 413,
    "kind": "generated-illustration",
    "credit": "まなびたね / GPT Images",
    "source": "generation:c0431708-26cb-42db-bfc9-27744a879aaa",
    "checkedAt": "2026-12-07"
  },
  "conduction": {
    "path": "assets/cards/conduction.webp",
    "alt": "ぬるま湯の容器に入れた金属と木のスプーン",
    "real": true,
    "bytes": 26038,
    "width": 615,
    "height": 413,
    "kind": "generated-illustration",
    "credit": "まなびたね / GPT Images",
    "source": "generation:c0431708-26cb-42db-bfc9-27744a879aaa",
    "checkedAt": "2026-12-07"
  }
});
const get=(id,real=false)=>Object.prototype.hasOwnProperty.call(cards,id)&&(!real||cards[id].real)?cards[id]:null;
return {cards,get};
});
