(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.LabMedia=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){'use strict';
const cards=Object.freeze({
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
