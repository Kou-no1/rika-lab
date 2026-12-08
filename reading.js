(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.LabReading=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){'use strict';
const KEY='manabitane.s04.reading.v1';
const defaults=()=>({ruby:true,speech:true});
function load(storage){try{const v=JSON.parse(storage.getItem(KEY)||'null');if(v&&v.schemaVersion===1&&typeof v.ruby==='boolean'&&typeof v.speech==='boolean')return{ruby:v.ruby,speech:v.speech}}catch{}return defaults()}
function save(storage,prefs){try{storage.setItem(KEY,JSON.stringify({schemaVersion:1,ruby:!!prefs.ruby,speech:!!prefs.speech}));return true}catch{return false}}
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Curated science vocabulary; do not guess readings of arbitrary text or user input.
const WORDS=Object.freeze({'実験スタンド':'じっけんすたんど','電子てんびん':'でんしてんびん','保護眼鏡':'ほごめがね','計量スプーン':'けいりょうすぷーん','水酸化物イオン':'すいさんかぶついおん','水素イオン':'すいそいおん','水溶液':'すいようえき','塩化物':'えんかぶつ','実験器':'じっけんき','温湿度計':'おんしつどけい','温度計':'おんどけい','湿度計':'しつどけい','記録用紙':'きろくようし','振り幅':'ふりはば','とけ残り':'とけのこり','振り子':'ふりこ','支点':'してん','中心':'ちゅうしん','往復':'おうふく','定規':'じょうぎ','先端':'せんたん','振動':'しんどう','間隔':'かんかく','水滴':'すいてき','水蒸気':'すいじょうき','露点':'ろてん','常温':'じょうおん','室温':'しつおん','氷水':'こおりみず','質量':'しつりょう','物質':'ぶっしつ','食塩':'しょくえん','結晶':'けっしょう','温水':'おんすい','耐熱':'たいねつ','皮膚':'ひふ','薬品':'やくひん','転倒':'てんとう','落下':'らっか','電気器具':'でんききぐ','電気':'でんき','光の':'ひかりの','実験':'じっけん','安全':'あんぜん','用意':'ようい','準備':'じゅんび','手順':'てじゅん','予想':'よそう','観察':'かんさつ','測定':'そくてい','記録':'きろく','結果':'けっか','考察':'こうさつ','条件':'じょうけん','確認':'かくにん','温度':'おんど','湿度':'しつど','容器':'ようき','器具':'きぐ','先生':'せんせい','家庭':'かてい','学校':'がっこう','時間':'じかん','位置':'いち','方向':'ほうこう','比較':'ひかく','部分':'ぶぶん','水量':'すいりょう','熱湯':'ねっとう','加熱':'かねつ','使用':'しよう','危険':'きけん','注意':'ちゅうい','実物':'じつぶつ','模式図':'もしきず','測る':'はかる','氷が':'こおりが','氷を':'こおりを','氷の':'こおりの','皿':'さら','表面':'ひょうめん','計算':'けいさん','法線':'ほうせん','反射':'はんしゃ','屈折':'くっせつ','音の':'おとの','音を':'おとを'});
const terms=Object.keys(WORDS).sort((a,b)=>b.length-a.length);
function ruby(s,enabled=true){const v=String(s);if(!enabled)return escape(v);let out='',i=0;while(i<v.length){const word=terms.find(w=>v.startsWith(w,i));if(word){out+='<ruby>'+escape(word)+'<rp>（</rp><rt>'+escape(WORDS[word])+'</rt><rp>）</rp></ruby>';i+=word.length}else{out+=escape(v[i]);i++}}return out}
const stepIndex=(n,len)=>Math.max(0,Math.min(len-1,Number.isInteger(n)?n:0));
function stageInfo(steps,index){if(!Array.isArray(steps)||steps.length===0)throw Error('手順がありません');const i=stepIndex(index,steps.length);return{index:i,number:i+1,total:steps.length,first:i===0,last:i===steps.length-1,progress:Math.round((i+1)/steps.length*100)}}
// Curated apparatus cues for beginner lessons, checked against the written guide.
// Only apparatus listed in preparation materials. These are not procedure images.
const STEP_CUES=Object.freeze({pendulum:[['ruler'],['stopwatch'],['ruler','stopwatch']],sound:[['ruler'],['ruler'],['ruler']],dissolution:[['balance'],[],['balance']],melting:[['balance'],[],['stopwatch']],condensation:[[],['thermometer','hygrometer'],[]]});
function stepAssets(guide,step,equipmentIds,getEquipment,experimentId,index){if(typeof step!=='string'||!guide||!Array.isArray(guide.materials))return[];const list=s=>{const a=equipmentIds(s);return Array.isArray(a)?a:a?[a]:[]};const allowed=new Set(guide.materials.flatMap(list));const cues=STEP_CUES[experimentId]?.[index]||[];return [...new Set([...cues,...list(step)])].filter(id=>allowed.has(id)&&getEquipment(id)).slice(0,2)}
function localJapanese(voices){return (Array.isArray(voices)?voices:[]).filter(v=>v&&v.localService===true&&/^ja(?:[-_]|$)/i.test(v.lang||'')).sort((a,b)=>Number(!!b.default)-Number(!!a.default))[0]||null}
function createSpeech(synth,Utterance){
 let current=null,generation=0;
 function stop(){generation++;if(current){try{synth.cancel()}catch{}current=null}}
 function speak(text,notify=()=>{}){
  stop();if(!synth||typeof Utterance!=='function'){notify('この端末では読み上げを利用できません。文字で確認してください。');return false}
  let voice;try{voice=localJapanese(synth.getVoices())}catch{}
  if(!voice){notify('端末内の日本語音声が見つかりません。端末の音声設定を確認してください。');return false}
  const token=++generation;try{const value=String(text);if(value.length>12000)throw Error('読み上げ文章が長すぎます');const u=new Utterance(value);u.voice=voice;u.lang='ja-JP';u.rate=.88;u.pitch=1;current=u;u.onstart=()=>{if(token===generation)notify('読み上げ中…')};u.onend=()=>{if(token!==generation)return;current=null;notify('読み上げが終わりました。')};u.onerror=()=>{if(token!==generation)return;current=null;notify('読み上げできませんでした。文字で確認してください。')};synth.speak(u);notify('読み上げを開始します。');return true}catch{current=null;notify('読み上げを利用できません。文字で確認してください。');return false}
 }
 return{stop,speak};
}
return{KEY,defaults,load,save,WORDS,ruby,stageInfo,stepAssets,STEP_CUES,localJapanese,createSpeech};
});