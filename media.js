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
const equipment=Object.freeze({
  "balance": {
    "path": "assets/equipment/balance.webp",
    "bytes": 8808,
    "width": 410,
    "height": 410,
    "alt": "ステンレスの計量皿と表示部を備えた電子てんびん",
    "kind": "generated-illustration",
    "credit": "まなびたね / GPT Images",
    "source": "generation:2f2a08fd-db88-4221-9dc6-2c38fefc8e76",
    "checkedAt": "2026-12-08",
    "purpose": "器具の外観を知るための参考イラスト。目盛り・表示値・器具仕様の読み取り練習には使用しない。",
    "sha": "14f369469ebf99dd6e4c35689f1e63c5e19aed7d"
  },
  "ruler": {
    "path": "assets/equipment/ruler.webp",
    "bytes": 9004,
    "width": 410,
    "height": 410,
    "alt": "木製のものさし",
    "kind": "generated-illustration",
    "credit": "まなびたね / GPT Images",
    "source": "generation:2f2a08fd-db88-4221-9dc6-2c38fefc8e76",
    "checkedAt": "2026-12-08",
    "purpose": "器具の外観を知るための参考イラスト。目盛り・表示値・器具仕様の読み取り練習には使用しない。",
    "sha": "422351497622649187b71264244062f6ef91dda9"
  },
  "stopwatch": {
    "path": "assets/equipment/stopwatch.webp",
    "bytes": 14500,
    "width": 410,
    "height": 410,
    "alt": "ひも付きのデジタルストップウォッチ",
    "kind": "generated-illustration",
    "credit": "まなびたね / GPT Images",
    "source": "generation:2f2a08fd-db88-4221-9dc6-2c38fefc8e76",
    "checkedAt": "2026-12-08",
    "purpose": "器具の外観を知るための参考イラスト。目盛り・表示値・器具仕様の読み取り練習には使用しない。",
    "sha": "a9cd9f4d5894a05243091cdca2d8a27b8e42b532"
  },
  "thermometer": {
    "path": "assets/equipment/thermometer.webp",
    "bytes": 6088,
    "width": 410,
    "height": 410,
    "alt": "金属製の測温部がついたデジタル温度計",
    "kind": "generated-illustration",
    "credit": "まなびたね / GPT Images",
    "source": "generation:2f2a08fd-db88-4221-9dc6-2c38fefc8e76",
    "checkedAt": "2026-12-08",
    "purpose": "器具の外観を知るための参考イラスト。目盛り・表示値・器具仕様の読み取り練習には使用しない。",
    "sha": "541b48c1afc7e5622f782910dad89ce0488cbed8"
  },
  "hygrometer": {
    "path": "assets/equipment/hygrometer.webp",
    "bytes": 9990,
    "width": 410,
    "height": 410,
    "alt": "温度と相対湿度の表示部を備えたデジタル温湿度計",
    "kind": "generated-illustration",
    "credit": "まなびたね / GPT Images",
    "source": "generation:2f2a08fd-db88-4221-9dc6-2c38fefc8e76",
    "checkedAt": "2026-12-08",
    "purpose": "器具の外観を知るための参考イラスト。目盛り・表示値・器具仕様の読み取り練習には使用しない。",
    "sha": "8d0dcb2eb6cab2632f68eba810e84b99e0888fa0"
  },
  "forcegauge": {
    "path": "assets/equipment/forcegauge.webp",
    "bytes": 7624,
    "width": 410,
    "height": 410,
    "alt": "透明な筒・ばね・指標・フックを備えたばねばかり",
    "kind": "generated-illustration",
    "credit": "まなびたね / GPT Images",
    "source": "generation:2f2a08fd-db88-4221-9dc6-2c38fefc8e76",
    "checkedAt": "2026-12-08",
    "purpose": "器具の外観を知るための参考イラスト。目盛り・表示値・器具仕様の読み取り練習には使用しない。",
    "sha": "97b00bf9915130a3d1380e6a050ee70baa7abf77"
  },
  "beaker": {
    "path": "assets/equipment/beaker.webp",
    "bytes": 7712,
    "width": 410,
    "height": 410,
    "alt": "注ぎ口と目盛りのある透明なビーカー",
    "kind": "generated-illustration",
    "credit": "まなびたね / GPT Images",
    "source": "generation:2f2a08fd-db88-4221-9dc6-2c38fefc8e76",
    "checkedAt": "2026-12-08",
    "purpose": "器具の外観を知るための参考イラスト。目盛り・表示値・器具仕様の読み取り練習には使用しない。",
    "sha": "e444e311f8209b19c7b2df0196b6c3d12b49083a"
  },
  "cylinder": {
    "path": "assets/equipment/cylinder.webp",
    "bytes": 7520,
    "width": 410,
    "height": 410,
    "alt": "細長い筒と台座のあるメスシリンダー",
    "kind": "generated-illustration",
    "credit": "まなびたね / GPT Images",
    "source": "generation:2f2a08fd-db88-4221-9dc6-2c38fefc8e76",
    "checkedAt": "2026-12-08",
    "purpose": "器具の外観を知るための参考イラスト。目盛り・表示値・器具仕様の読み取り練習には使用しない。",
    "sha": "1a92f81b9fe942c5808cbfc0100d5946ce33c75c"
  }
});
const getEquipment=id=>Object.prototype.hasOwnProperty.call(equipment,id)?equipment[id]:null;
return {cards,get,equipment,getEquipment};
});
