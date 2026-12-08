(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.LabUx=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){'use strict';
const KEY='manabitane.s04.navigation.v1';
const ATLAS='assets/navigation/purposes.webp';
const ICONS=['screen','real','grade','tools','research','atom'];
const BEGINNER=['sound','refraction','melting','condensation','pendulum','dissolution'];
const NAMES={sound:['音のひみつ','おとを くらべよう'],refraction:['光のまがり方','水の中で どう見える？'],melting:['氷がとける','こおりを くらべよう'],condensation:['水てきのでき方','つめたいコップを見よう'],pendulum:['ふりこの動き','ゆれる はやさを くらべよう'],dissolution:['もののとけ方','水に とかしてみよう']};
const DISCOVER={"sound":{"target":"frequency","choices":[[220,"ひくい音"],[440,"中くらいの音"],[880,"たかい音"]],"title":"音のひみつ","prompt":"音の高さをえらんで、ふるえ方を見よう。","message":"1秒間のふるえの回数が多いほど、音は高くなるよ。"},"refraction":{"target":"medium","choices":[["water","水"],["glass","ガラス"]],"title":"光のまがり方","prompt":"光が進むものをえらぼう。","message":"同じ角度で空気から入った光は、水よりガラスの方が法線に近い向きに進むよ。"},"melting":{"target":"energy","choices":[[0,"熱なし"],[6.68,"少し熱を受ける"],[13.36,"もっと熱を受ける"]],"title":"氷がとける","prompt":"氷が受け取る熱を変えてみよう。","message":"このモデルでは、氷が受け取る熱が多いほど、とける氷の量が増えるよ。"},"condensation":{"target":"surface","choices":[[25,"つめたくない"],[15,"つめたい"],[5,"もっとつめたい"]],"title":"水てきのでき方","prompt":"コップの表面のつめたさを変えよう。","message":"空気中の水蒸気は、露点より冷たいところで水てきになりやすいよ。"},"pendulum":{"target":"length","choices":[[20,"みじかい"],[40,"中くらい"],[80,"ながい"]],"title":"ふりこの動き","prompt":"ふりこの長さをえらぼう。","message":"同じふり幅なら、長いふりこほど1往復にかかる時間が長くなるよ。"},"dissolution":{"target":"water","choices":[[50,"水が少ない"],[100,"中くらい"],[200,"水が多い"]],"title":"もののとけ方","prompt":"水の量を変えてみよう。","message":"同じ温度なら、水の量が多いほどミョウバンがとける限度は大きくなるよ。"}};
const PURPOSES=[
{id:'first-experiment',icon:'screen',title:'絵で実験をはじめる',sub:'ふりこ・音・光などを ためしてくらべる',label:'えで じっけんを はじめる'},
{id:'first-real',icon:'real',title:'本物でためす',sub:'大人と道具をそろえてためす',label:'ほんもので ためす'},
{id:'portal-grade',icon:'grade',title:'学年からさがす',sub:'授業でならう実験をえらぶ',label:'がくねんから さがす'},
{id:'portal-equipment',icon:'tools',title:'道具をしらべる',sub:'名前を覚え、目盛りを読む',label:'どうぐを しらべる'},
{id:'portal-research',icon:'research',title:'自由研究をつくる',sub:'結果とグラフをまとめる',label:'じゆうけんきゅう'},
{id:'portal-atom',icon:'atom',title:'分子を組み立てる',sub:'中学生から・原子やイオンも学ぶ',label:'げんし・ぶんし'}
];
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(id,cls='')=>ICONS.includes(id)?'<span aria-hidden="true" class="ux-illustration ux-art-'+id+(cls?' '+escape(cls):'')+'"></span>':'';
const buttons=(mode)=>PURPOSES.map(x=>'<button type="button" id="'+x.id+'" class="ux-purpose-card'+(x.id==='first-experiment'?' ux-purpose-primary':'')+'">'+icon(x.icon)+'<span class="ux-purpose-copy">'+(mode==='easy'?'<small class="ux-reading">'+escape(x.label)+'</small>':'')+'<strong>'+escape(x.title)+'</strong><span>'+escape(x.sub)+'</span></span><span class="ux-chevron" aria-hidden="true">›</span></button>').join('');
const shortcuts=()=>'<div class="ux-shortcuts"><button id="portal-scale">'+icon('tools')+'<span><b>目盛りを読む</b><small>めもりの れんしゅう</small></span><span aria-hidden="true">›</span></button><button id="portal-graph">'+icon('research')+'<span><b>表・グラフをつくる</b><small>はかった数を くらべる</small></span><span aria-hidden="true">›</span></button><button id="home-notes">'+icon('research')+'<span><b>研究ノート</b><small>きろくを 見る</small></span><span aria-hidden="true">›</span></button></div>';
function landing(mode,resume=null){return '<section class="ux-landing"><div class="ux-intro"><div><span class="ux-brand">まなびたね・理科ラボ</span><h1>ふしぎを ためそう！</h1><p>絵をえらぶと、理科の実験をはじめられるよ。</p></div><div class="ux-view-choice"><span>表示のしかた</span><div role="group" aria-label="表示のしかた"><button data-ux-mode="easy" aria-pressed="'+(mode==='easy')+'">やさしく</button><button data-ux-mode="all" aria-pressed="'+(mode==='all')+'">すべて</button></div><small>いつでも切り替えられます</small></div></div><div class="ux-purpose-grid" aria-label="やりたいことを選ぶ">'+buttons(mode)+'</div>'+resumeMarkup(resume)+shortcuts()+'<div class="ux-adult"><button id="lesson-home" class="ux-action">'+icon('grade','ux-action-art')+'<span><b>授業セット（3〜6年）</b><small>授業提示・児童用教材・プリント</small></span></button><button id="teacher-home">先生・保護者の準備リスト →</button><span>実物の実験は大人と安全を確認してね。</span></div></section>'}
const safeMode=v=>v==='all'?'all':'easy';
function load(storage){try{return safeMode(storage.getItem(KEY))}catch(e){return 'easy'}}
function save(storage,mode){try{storage.setItem(KEY,safeMode(mode));return true}catch(e){return false}}
function matches(filter,id,room,home){return filter==='all'||filter==='easy'&&BEGINNER.includes(id)||filter==='home'&&home===true||filter===room}
const friendly=(id,name,mode)=>mode==='easy'&&NAMES[id]?NAMES[id][0]:name;
const hint=(id,intro,mode)=>mode==='easy'&&NAMES[id]?NAMES[id][1]:intro;
// Recognize explicit apparatus names, not an arbitrary generic container or lead.
function equipmentIds(material){const s=String(material);const rules=[[/保護眼鏡|保護めがね|ゴーグル/,'goggles'],[/スポイト/,'dropper'],[/漏斗|ろうと|ろ紙|濾紙/,'funnel'],[/てこ実験器|てこの実験器/,'leverkit'],[/実験スタンド|スタンド/,'stand'],[/(?<!眼)鏡(?!筒)/,'mirror'],[/電子てんびん|はかり|秤/,'balance'],[/メスシリンダー/,'cylinder'],[/ばねばかり/,'forcegauge'],[/温度計/,'thermometer'],[/湿度計|温湿度計/,'hygrometer'],[/ストップウォッチ|時計/,'stopwatch'],[/ものさし|定規/,'ruler'],[/ビーカー/,'beaker'],[/分度器/,'protractor'],[/滑車/,'pulleykit'],[/凸レンズ|スクリーン/,'lenskit'],[/pH試験紙|ｐＨ試験紙|試験紙/iu,'phtest'],[/乾電池|豆電球|低電圧電気実験キット/,'electric'],[/空気の圧縮実験器/,'airkit']];return rules.filter(([re])=>re.test(s)).map(([,id])=>id)}
function equipmentId(material){return equipmentIds(material)[0]||null}
const actions={'next':'screen','run':'screen','save':'research','save-actual':'research','view-note':'research','view-actual-notes':'research','learn-start':'screen','learn-real':'real','result-real':'real','real-sim':'screen','again':'screen','real-print':'research','real-blank-print':'grade'};

// Visual settings must depict input conditions, not the predicted measurement.
const VISUAL_INPUTS=Object.freeze({lever:['leftMass','leftDistance','rightMass','rightDistance'],pendulum:['length','mass','angle'],dissolution:['solute','water','temperature','added'],refraction:['angle','medium'],reflection:['angle'],condensation:['air','humidity','surface'],melting:['mass','energy'],density:['mass','volume'],compression:['volume'],gasexpand:['temperature','initialVolume']});
const visualInput=(id,key)=>Object.prototype.hasOwnProperty.call(VISUAL_INPUTS,id)&&VISUAL_INPUTS[id].includes(key);
function choiceText(id,key,value,label){const d=DISCOVER[id],a=d&&d.target===key&&d.choices.find(x=>x[0]===value);return a?{name:a[1],detail:label}:{name:label,detail:''}}
const REAL_STAGES=[{id:'prepare',title:'用意する',reading:'ようい',icon:'tools'},{id:'try',title:'手順をみる',reading:'ためす',icon:'real'},{id:'record',title:'結果をかく',reading:'きろく',icon:'research'}];
const realStage=(stage,mode)=>stage==='all'||REAL_STAGES.some(x=>x.id===stage)?stage:mode==='easy'?'prepare':'all';
function realNavigation(stage){return '<nav class="ux-real-nav no-print" aria-label="実物実験の進め方">'+REAL_STAGES.map((s,i)=>'<button type="button" data-real-stage="'+s.id+'" aria-pressed="'+(stage===s.id)+'">'+icon(s.icon,'ux-action-art')+'<span><small>STEP '+(i+1)+'</small><b>'+s.title+'</b><small class="ux-real-reading">'+s.reading+'</small></span></button>').join('')+'<button type="button" class="ux-real-all" data-real-stage="all" aria-pressed="'+(stage==='all')+'">全部見る</button></nav>'}
function predictionMark(kind,i,colors){if(kind==='color')return /^#[0-9a-f]{6}$/i.test(colors?.[i]||'')?'<span class="ux-prediction-mark ux-prediction-color" aria-hidden="true" style="--prediction-color:'+colors[i]+'"></span>':'';if(kind==='category')return '';return ['↓','＝','↑'][i]?'<span class="ux-prediction-mark" aria-hidden="true">'+['↓','＝','↑'][i]+'</span>':''}

function unfinishedDrafts(actual,A){
 const records=Array.isArray(actual?.records)?actual.records:[];
 return Object.values(actual?.drafts||{}).filter(d=>A.changed(d)&&!records.some(r=>r.experimentId===d.experimentId&&A.same(d,r)));
}
function resumeStage(d,A){return A.hasObservation(d)?'record':d.checked.length&&d.checked.every(Boolean)?'try':'prepare'}
function resumeMarkup(resume){if(!resume||!Number.isInteger(resume.count)||resume.count<1)return '';return '<section class="ux-continue" aria-label="続きから"><button type="button" id="resume-actual" class="ux-action">'+icon('research','ux-action-art')+'<span><b>つづきから：'+(resume.count===1?escape(resume.name):resume.count+'件の実物実験')+'</b><small>'+(resume.count===1?'下書きを開く':'下書きから選ぶ')+' ・ 安全の確認も表示</small></span><span aria-hidden="true">›</span></button></section>'}
function nextState(valid,prediction){if(!valid)return{enabled:false,message:'最初とはちがう条件を1つえらぼう。'};if(prediction===null||prediction===undefined)return{enabled:false,message:'「どうなると思う？」の答えを1つえらぼう。'};return{enabled:true,message:'条件と予想が決まったよ。次へ進もう。'}}
const CTA=Object.freeze([
 ...PURPOSES.map(x=>({id:x.id,screen:'home',role:x.id==='first-experiment'?'primary':'mode',label:x.title,art:x.icon,destination:({'first-experiment':'home/room-list','first-real':'home/real-list','portal-grade':'grade','portal-equipment':'equipment','portal-research':'research','portal-atom':'atom'})[x.id]})),
 {id:'resume-actual',screen:'home',role:'secondary',label:'つづきから',art:'research',destination:'real draft / actual-notes'},
 {id:'discovery-formal',screen:'discover',role:'primary',label:'もっと調べる',art:'screen',destination:'lab phase 0'},
 {id:'discovery-real',screen:'discover',role:'secondary',label:'本物でためす',art:'real',destination:'real prepare'},
 {id:'next',screen:'lab',role:'primary',label:'よそうする / 実験へ',art:'screen',destination:'next phase'},
 {id:'run',screen:'lab',role:'primary',label:'実験スタート',art:'screen',destination:'compare'},
 {id:'save',screen:'result',role:'primary',label:'研究ノートに保存',art:'research',destination:'saved'},
 {id:'save-actual',screen:'real record',role:'primary',label:'研究ノートに記録する',art:'research',destination:'actual record'},
 {id:'back',screen:'shared',role:'secondary',label:'もどる / えらび直す',art:null,destination:'home or room-list'},
 {id:'settings',screen:'header',role:'tertiary',label:'設定',art:null,destination:'settings'}
]);
return{CTA,unfinishedDrafts,resumeStage,resumeMarkup,nextState,KEY,ATLAS,ICONS,BEGINNER,DISCOVER,PURPOSES,NAMES,icon,landing,safeMode,load,save,matches,friendly,hint,equipmentId,equipmentIds,actions,VISUAL_INPUTS,visualInput,choiceText,REAL_STAGES,realStage,realNavigation,predictionMark};
});
