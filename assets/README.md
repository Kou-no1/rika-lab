# 画像制作台帳 / v0.8.0

制作・確認日：2026-12-07。画像生成機能（GPT Images）で独自制作した6コマの素材から5コマを採用・WebP化。画像は実験への興味を引くための紹介用。実測・観測写真・手順を保証する資料・物理計算図ではない。第三者の写真・書籍図版は転載していない。画像生成サービスの適用規約と商用利用条件は公開・販売前に確認する。

| 教材ID | ファイル | 寸法 | バイト | 用途 | 確認 |
|---|---|---:|---:|---|---|
| refraction | `assets/cards/refraction.webp` | 615×413 | 23090 | カード・実物ガイド | 生成イラスト表示、計算図に流用しない |
| rgb | `assets/cards/rgb.webp` | 615×413 | 12152 | カード | 生成イラスト表示、計算図に流用しない |
| sound | `assets/cards/sound.webp` | 615×413 | 15974 | カード・実物ガイド | 生成イラスト表示、計算図に流用しない |
| heatmix | `assets/cards/heatmix.webp` | 615×413 | 30038 | カード・実物ガイド | 生成イラスト表示、計算図に流用しない |
| conduction | `assets/cards/conduction.webp` | 615×413 | 26038 | カード・実物ガイド | 生成イラスト表示、計算図に流用しない |

生成元：c0431708-26cb-42db-bfc9-27744a879aaa。反射のコマは光路が不自然なため不採用。RGBは配線されたライトの描写が実物ガイドの低電圧機材と一致しないためカード紹介限定。別生成のUIモックアップ（fc7684c9-dc8c-47cd-9243-64aae254ecbe）は実験手順図として不採用。表や数値・配線に使用しない。未制作の教材・手順図は従来の模式図と文章を維持。公開前に教員による素材の最終確認を行う。

## v0.9.0 追加素材（2026-12-07）
生成元 b0999fee-6cfb-4eba-b3fc-aeeb86870f77。実験カード用の6コマを切り出し、WebPに変換。数値・目盛り・正確な器具組み立て・実験結果を保証する資料ではない。旧5枚を保持。

| 教材ID | ファイル | 寸法 | バイト | 用途・確認 |
|---|---|---:|---:|---|
| lever | `assets/cards/lever.webp` | 720×315 | 16512 | カードのみ／目盛りと厳密なつり合いを示さないため紹介のみ |
| pendulum | `assets/cards/pendulum.webp` | 720×315 | 13416 | カード・実物ガイドの器具イメージ／器具のイメージ |
| spring | `assets/cards/spring.webp` | 720×316 | 18718 | カードのみ／生成目盛りを測定に使用しない |
| buoyancy | `assets/cards/buoyancy.webp` | 720×316 | 15934 | カードのみ／ばねばかりが描かれていないため紹介のみ |
| friction | `assets/cards/friction.webp` | 720×315 | 20530 | カードのみ／力の数値や測定手順を示さないため紹介のみ |
| dissolution | `assets/cards/dissolution.webp` | 720×315 | 27850 | カード・実物ガイドの器具イメージ／器具のイメージ |

## v0.14.0 実験器具の外観イラスト（2026-12-08）
GPT Imagesで生成した3×3の原画（generation:2f2a08fd-db88-4221-9dc6-2c38fefc8e76）から8枚を切り出し、410×410pxのWebPに変換。外観を知るための参考画像のみ。目盛り・数値・規格・操作手順の正確な資料としては使用しない。分度器は目盛りの不正確さのため除外。別生成の画面イメージ（837a8ff1-dbca-40ac-8bcc-908c72c1abda）は素材として不採用。残り12器具は単体画像準備中。

| ID | ファイル | サイズ（byte） | Git blob SHA |
| --- | --- | ---: | --- |
| balance | `assets/equipment/balance.webp` | 8808 | `14f369469ebf99dd6e4c35689f1e63c5e19aed7d` |
| ruler | `assets/equipment/ruler.webp` | 9004 | `422351497622649187b71264244062f6ef91dda9` |
| stopwatch | `assets/equipment/stopwatch.webp` | 14500 | `a9cd9f4d5894a05243091cdca2d8a27b8e42b532` |
| thermometer | `assets/equipment/thermometer.webp` | 6088 | `541b48c1afc7e5622f782910dad89ce0488cbed8` |
| hygrometer | `assets/equipment/hygrometer.webp` | 9990 | `8d0dcb2eb6cab2632f68eba810e84b99e0888fa0` |
| forcegauge | `assets/equipment/forcegauge.webp` | 7624 | `97b00bf9915130a3d1380e6a050ee70baa7abf77` |
| beaker | `assets/equipment/beaker.webp` | 7712 | `e444e311f8209b19c7b2df0196b6c3d12b49083a` |
| cylinder | `assets/equipment/cylinder.webp` | 7520 | `1a92f81b9fe942c5808cbfc0100d5946ce33c75c` |

合計71,246バイト。生成元・用途・確認日・代替テキストは media.js の equipment に登録。ローカルで計算したGit blobハッシュと登録結果の一致を確認。商用利用は公開・販売前に適用規約を確認する。

## 入口の生成イラスト（v0.20.0）
- assets/navigation/purposes.webp：GPT Imagesで制作した6コマ（画面で実験／実物／学年／道具／研究／原子・分子）。3列×2段のアトラス、288×192、5736バイト、generation:4277ca0c-ac06-4f48-baf0-d99bbc089a2d。元画像から縮小・WebP化。Git blob SHA 67f9ebbfb0f3296abf1e81bb996435d450e312fb と一致を確認。ナビゲーションの概念画で、器具の目盛り・実物の操作図・科学的測定資料として使用しない。
- 既存の実験11画像・器具8画像は維持。画像未制作の器具には分類イメージと未制作表示。個別の正確な器具画像・動画は今後の制作対象。

## v0.21.0 器具外観の参考画像（2026-12-08）
GPT Images 3×2素材 (generation:2dd99c81-51ec-452e-9516-59ec4961fc12) を6分割・WebP化。形状を目視確認。外観の参考のみであり、器具の寸法・測定値・使い方・防護性能の保証ではない。

| ファイル | バイト | Git blob SHA |
|---|---:|---|
| equipment/dropper.webp | 3368 | 7d1adfd75443c6772302c562c12ed03ff61b74f3 |
| equipment/funnel.webp | 3334 | 80bc403d64da50c0d9bec18211a393e6faff7e26 |
| equipment/stand.webp | 4736 | 0f0b944ac87431301af526ce464ad06362b24502 |
| equipment/leverkit.webp | 4834 | feb17b374fe30d594dc7691c316961f3cab52b7b |
| equipment/mirror.webp | 3128 | 2f11404aeb283413259f45929893eb51b19dfbf5 |
| equipment/goggles.webp | 6702 | cf67c93988b8c87e956af319fdc38df3f2d2289a |

## v0.24.0 器具画像追加（2026-12-08）
GPT Images原画 generation:f6451c0c-f2ea-4ef3-a92c-0494a940ca14 から5点切出し。Web用192×192px、384px版は会話内ZIPに保存。目盛り・pH色見本・配線・操作・安全性を示すものではない。圧縮実験器は先端が開いて見えるため不採用。別生成e9c42b46-fb75-434f-8bd7-d3135a26cb48は実装済みでない機能や数値を含む告知風画像のため不採用。

| ID | WebP bytes | Git blob SHA |
|---|---:|---|
| protractor | 2078 | ffc522e4d262eb70e28eaadf33676d17f05a4e6d |
| pulleykit | 1392 | 22d31a1acee6c46e2f1c37afebd07e40a2d7557c |
| lenskit | 1804 | 5728100d1d6a6f3286fb891ce89e4d45b3315d3f |
| phtest | 1438 | 8524d42622e5e1e2f46cf079b6874b0fa178bd4b |
| electric | 2238 | 4d87cac0e2977b93ea121f1829140716cc3f03e1 |
5画像のGit blob SHAはローカル計算結果と一致。元画像・大きい素材は会話内にあり、公開・販売用の元データの永続管理は別工程。

## v0.26.0 振り子の工程場面画像（2026-12-08）
GPT Images 2172×724pxの3コマ原画（generation:f8467ecb-71e8-4002-acfd-ff8f6f4dd295）から各384×384pxのWebPに縮小。原本と派生画像は会話内のZIPに収録。器具・観察場面の参考。目盛り・振れ幅・寸法・実際の測定操作を保証しない。長さを測る位置はstep-media.jsの独立したCanvas模式図と実物ガイド原文で説明する。

|ファイル|bytes|Git blob SHA|
|---|---:|---|
|assets/steps/pendulum-1.webp|5246|2c6fd3b2d3b97f127547192d343afcd4d581401e|
|assets/steps/pendulum-2.webp|5308|22bb0f8a3e15ff434f16c8240b65c665e658526b|
|assets/steps/pendulum-3.webp|3744|8637533cdefcbdaef71c098136674ea6a3e91bf4|

合計14298B。各ファイルのGitハッシュをローカル計算値と照合。generation:9c3e5e6c-258f-4149-810b-abd9efc96768 は既存手順と異なる水量・結果を含む教材画面風画像のため不採用。権利・印刷用途の最終確認と原本の永続管理は別工程。

### v0.27.0 工程別の場面イラスト
- GPT Images generation:1763fd2d-bbdf-4947-95d7-db28cea4b570 / 2026-12-08。`assets/steps/dissolution-{1,2}.webp`、`assets/steps/lever-{1,2,3}.webp`（384×384）。元の6コマから1コマ不採用。正確な測定値や実験操作ではない。識別情報・バイト数・説明は step-media.js。数値・距離・記録の空欄はコード模式図で補完。
