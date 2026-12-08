(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.LabLessonFlow=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){'use strict';
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// One example 45-minute lesson per unit, not a claim to cover the whole unit.
const PLANS=Object.freeze({
 pendulum:{
 grade:'小学校5年',unit:'ふりこの運動',theme:'長さと1往復の時間',question:'ふりこの長さを変えると、1往復の時間はどう変わるだろう？',
 predictions:['短くなる','変わらない','長くなる'],predictWhy:'長さを変えたふりこの動きを思い浮かべて、理由も話し合おう。',
 guideChange:'ふりこの長さ',guideFixed:'おもりの質量、振り幅、測る往復数',
 change:'ふりこの長さ',fixed:'おもりの質量・振り幅（目安5〜10°）・測る往復数',
 conditionHint:'はかる長さは支点からおもりの中心まで。先生と安全な長さを決めよう。',
 recordHeaders:['長さ（cm）','10往復 1回目（秒）','2回目（秒）','3回目（秒）','1往復の平均（秒）'],
 rowLabels:['＿＿','＿＿','＿＿'],recordNote:'10往復の時間を3回測る。3回の平均を10で割ると1往復の平均時間になる。空欄は自分たちの測定で埋めよう。',
 discuss:['長さがちがうと、10往復にかかった時間はどう変わった？','3回の測定値に差があるとき、どう比べるとよい？','ほかの条件はそろっていた？ 予想と結果のどこが同じ・違った？'],
 summary:'同じ場所で小さく振らせると、ふりこが長いほど1往復の時間は長くなる。',
 caveat:'これは今回調べた長さについてのきまり。おもりの質量による違いは、長さと振り幅をそろえた別の実験で確かめよう。測定には人の反応時間などによる誤差もある。',
 reflection:['今日変えた条件と、そろえた条件を説明しよう。','結果のどの数値を根拠に、きまりを見つけた？','次はおもりの質量だけを変えるとどうなるか考えよう。']
 },
 dissolution:{
 grade:'小学校5年',unit:'物のとけ方',theme:'水の質量ととける量',question:'水の量を増やすと、食塩がとける限度の量はどう変わるだろう？',
 predictions:['少なくなる','変わらない','多くなる'],predictWhy:'同じ温度の水100 gと150 gを思い浮かべよう。そう考えた理由も話し合おう。',
 guideChange:'水の質量（別の実験で水温）',guideFixed:'物質の種類、水温（温度比較では水量）、かき混ぜ方',
 change:'水の質量（100 gと150 g）',fixed:'食塩の種類・水温・加え方・かき混ぜ方・待つ時間',
 conditionHint:'今回は常温の食塩を使う水量比較。水温比較やミョウバンは別の授業で、先生が準備する。',
 recordHeaders:['水の質量（g）','水温（℃）','最後に全部とけたときの加えた量（g）','初めてとけ残りが見られたときの加えた量（g）'],
 rowLabels:['100','150'],recordNote:'加えた量と実際にとけた量は同じとは限らない。水温も記録し、とける限度を最後に全部とけた量以上、初めて残った量未満の範囲として考えよう。これは十分に待って平衡に近づいた場合の目安。',
 discuss:['100 gと150 gの水で、とけ残りが見え始めた量はどう違った？','最後に全部とけた量と、最初にとけ残りが見えた量から、限度をどう考えられる？','温度・物質・混ぜ方・待つ時間はそろっていた？'],
 summary:'同じ温度で同じ物質をとかすと、水の量が多いほどとける限度の量も多くなる。',
 caveat:'とける速さや見た目と、とける限度の量は別のもの。食塩の温度比較やミョウバンについては条件を一つずつ変える別の実験で確かめよう。',
 reflection:['水量以外にそろえた条件を説明しよう。','加えた量と実際にとけた量が違うのはどんなとき？','次は水の量をそろえ、水温だけを変えるには何を準備する？ 先生と相談しよう。']
 },
 lever:{
 grade:'小学校6年',unit:'てこのきまり',theme:'支点からの距離とつり合い',question:'右のおもりの位置だけを変えると、てこがつり合う位置はどう見つけられるだろう？',
 predictions:['左のおもりより支点に近い位置','左のおもりと支点から同じ距離','左のおもりより支点から遠い位置'],predictWhy:'先生が示した左右の質量と左の距離を確認し、左のおもりの距離と比べて右の位置を予想しよう。予想した目盛りと理由を紙に書いてもよい。',
 guideChange:'右のおもりの位置',guideFixed:'左側の質量・距離、右の質量',
 change:'右のおもりの位置（支点からの距離）',fixed:'左の質量・距離、右のおもりの質量、使用する実験器',
 conditionHint:'左側を決めたら固定。右のおもりを1目盛りずつ変える。水平になる位置を探せるおもり・距離を先生が耐荷重に合わせて事前に確認する。',
 recordHeaders:['右の距離（cm）','右の質量（g）','つり合い・傾き','右の質量×距離（g·cm）'],
 rowLabels:['＿＿','＿＿','＿＿','＿＿'],recordNote:'最初に左の質量（＿＿ g）と距離（＿＿ cm）を別に記録し、左の質量×距離（＿＿ g·cm）も求める。右の位置を変えるたびに様子を記録する。',
 discuss:['棒が水平になったとき、左と右の質量×支点からの距離はどうなった？','同じ重さのおもりでも、支点から離したときのはたらきはどう違った？','実物で少しずれたときは、棒の重さや支点の摩擦も考えてみよう。'],
 summary:'水平なてこでは、左右の「おもりの質量×支点からの距離」が等しいとつり合う。',
 caveat:'同じ場所で鉛直に重力がはたらき、棒の重さや支点の摩擦を無視したモデルでの関係。実物ではずれることもある。距離は支点から測る。',
 reflection:['どの条件を変えたか、そろえた条件とともに説明しよう。','自分の結果の質量×距離を使って、つり合う理由を説明しよう。','右の位置を固定して、おもりの重さだけを変えるとどうなる？']
 }
});
function get(id,g,ST){if(!own(PLANS,id)||!g||!ST||!Array.isArray(g.steps)||g.steps.length!==3)return null;const p=PLANS[id];if(g.change!==p.guideChange||g.fixed!==p.guideFixed||!g.steps.every((_,i)=>ST.get(id,g,i)))return null;return p}
function deck(id,g,ST,base){
 const p=get(id,g,ST);if(!p||!Array.isArray(base)||base.length!==7)return [];
 const list=[{kind:'question',title:'今日の学習課題',short:'課題'},{kind:'prediction',title:'予想を立てよう',short:'予想'},...base.slice(0,-1),{kind:'lesson-results',title:'実験した結果を記録しよう',short:'結果'},{kind:'discussion',title:'結果から考えよう',short:'考察'},{kind:'summary',title:'きまりをまとめよう',short:'まとめ'},{kind:'reflection',title:'ふり返り・次の学び',short:'ふり返り'}];
 // No automatic timing or completion; estimated groupings, not a timed slide show.
 // Timings are intentionally grouped into a suggested lesson allocation below.
 return list.map(s=>({...s,lesson:true}));
}
const TIME_GROUPS=Object.freeze([{label:'課題・予想',minutes:9},{label:'安全・準備・条件',minutes:9},{label:'実験・記録',minutes:19},{label:'考察・まとめ・ふり返り',minutes:8}]);
function content(id,g,s,opts={},revealed=false){
 const {stepMedia:ST,read=escape,icon=()=>''}=opts,p=get(id,g,ST);if(!p||!s)return null;
 const b=t=>'<b>'+read(t)+'</b>',list=items=>'<ol class="lesson-prompts">'+items.map(x=>'<li>'+read(x)+'</li>').join('')+'</ol>';
 const art=()=>ST.illustration(id,g,0);
 const withArt=(html)=>{const v=art();return '<div class="lesson-prompt-layout'+(v?' has-visual':'')+'">'+(v?'<div class="lesson-prompt-art">'+v+'</div>':'')+'<div class="lesson-prompt-copy">'+html+'</div></div>'};
 if(s.kind==='question')return '<p class="lesson-grade">'+escape(p.grade)+' ／ '+read(p.unit)+'</p>'+withArt('<p class="lesson-big-question">'+read(p.question)+'</p><p class="lesson-instruction">'+read('まず問いを読み、何を調べるのか考えよう。')+'</p>')+'<details class="lesson-teacher-time"><summary>先生用：45分授業の進行目安（変更可）</summary><div>'+TIME_GROUPS.map(t=>'<span>'+read(t.label)+' '+t.minutes+'分</span>').join('')+'</div><p>'+read('実際の実験時間・準備状況・児童の理解に応じて、複数時間に分けてもよい。自動で時間制限はしません。')+'</p></details>';
 if(s.kind==='prediction')return '<p class="lesson-big-question">'+read(p.question)+'</p><p class="lesson-instruction">'+read(p.predictWhy)+'</p><div class="lesson-predictions">'+p.predictions.map((x,i)=>'<article><span aria-hidden="true">'+['A','B','C'][i]+'</span>'+b(x)+'</article>').join('')+'</div><p class="lesson-note">'+read('紙や発表で予想を伝えよう。選択肢は話し合いの例で、ここで正誤判定はしません。')+'</p>';
 if(s.kind==='conditions')return '<div class="presentation-conditions"><article><h3>'+read('変える条件')+'</h3><p>'+read(p.change)+'</p></article><article><h3>'+read('そろえる条件')+'</h3><p>'+read(p.fixed)+'</p></article></div><p class="lesson-instruction">'+read(p.conditionHint)+'</p>'+art();
 if(s.kind==='lesson-results')return '<p class="lesson-instruction">'+read(p.recordNote)+'</p><div class="presentation-blank-table lesson-result-table"><table><thead><tr>'+p.recordHeaders.map(x=>'<th scope="col">'+read(x)+'</th>').join('')+'</tr></thead><tbody>'+p.rowLabels.map(x=>'<tr><th scope="row">'+escape(x)+'</th>'+p.recordHeaders.slice(1).map(()=>'<td>＿＿</td>').join('')+'</tr>').join('')+'</tbody></table></div><p class="lesson-note">'+read('実測値は入っていません。実際に測った結果を紙や各自の研究ノートに記録します。個人の記録は投影しません。')+'</p>';
 if(s.kind==='discussion')return '<div class="lesson-analysis">'+icon('research','lesson-small-art')+'<p class="lesson-big-question">'+read('予想と結果を比べ、数値や観察した事実を根拠に説明しよう。')+'</p></div>'+list(p.discuss)+'<div class="lesson-sentence"><small>'+read('説明の型')+'</small><p>'+read('「＿＿を変えると、＿＿だった。結果の＿＿からそう考えた。」')+'</p></div>';
 if(s.kind==='summary')return revealed?'<section class="lesson-summary-revealed"><p class="lesson-note">'+read('学習のきまり（資料）。自分たちの実測結果とは区別して考えよう。')+'</p><p class="lesson-big-question">'+read(p.summary)+'</p><p class="lesson-instruction">'+read(p.caveat)+'</p><button type="button" id="lesson-reveal" aria-expanded="true">きまりをかくす</button></section>':'<div class="lesson-summary-closed">'+icon('research','lesson-small-art')+'<p class="lesson-big-question">'+read('今日の問いに、自分の言葉で答えよう。')+'</p><p class="lesson-instruction">'+read('まず結果を根拠にまとめを書き、先生が確認するときに学習のきまりを表示します。')+'</p><button type="button" class="primary ux-action" id="lesson-reveal" aria-expanded="false">'+icon('grade','ux-action-art')+'<span>学習のきまりを表示する（先生）</span></button></div>';
 if(s.kind==='reflection')return list(p.reflection)+'<p class="lesson-instruction">'+read('まだ分からなかったことも、次の学びにつなげよう。')+'</p>';
 return null
}
return{PLANS,TIME_GROUPS,get,deck,content};
});