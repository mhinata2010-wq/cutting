# 草刈りネットワークス / CUTTING

草刈りの活動記録と、神山町の地域共助マップをつなぐモバイルUIプロトタイプです。
前回の静的HTML実装を改修しています。フレームワークの移行は行っていません。

## 起動

Node.js 20以降を使用します。

```sh
npm ci
npm run build
npm run dev
```

http://127.0.0.1:4173/ を開いてください。初期画面はHOMEです。
ソースを変更したときは `npm run build` でプレビュー用のdistを更新します。

## 検証

```sh
npm run lint
npm run test
npm run build
```

`lint`はJavaScriptの構文検査、`test`はNode.js組み込みテストランナーです。
既存のTypeScript/Playwright構成がないため、typecheckやPlaywright CLIを実行したとは報告しません。
実ブラウザの操作確認は利用可能なブラウザツールを使用しています。
結果とスクリーンショットは [visual-review.md](artifacts/visual-review.md) を参照してください。

## 地図

MapLibre GL JS 5.24.2をnpmから取得してdist/vendorへコピーします。
外部CDNのJavaScriptに依存しません。地図表示のAPIキー・ユーザー登録は不要です。
スタイルはOpenFreeMapの https://tiles.openfreemap.org/styles/liberty を使用します。
OpenFreeMap / OpenMapTiles / OpenStreetMapの帰属表示を維持しています。

- [OpenFreeMap公式Quick Start](https://openfreemap.org/quick_start/)
- [OpenFreeMapの提供条件](https://openfreemap.org/)
- [MapLibre公式ドキュメント](https://maplibre.org/maplibre-gl-js/docs/)

募集は架空のデータで、位置は神山町の共有エリアの概略です。個人宅や活動軌跡は登録しません。
検索は地域名・募集タイトル・カテゴリ・お礼を対象とするローカル検索です。住所ジオコーディングは追加していません。
現在地の取得は専用ボタンを押した場合のみブラウザの許可を求めます。
拒否しても神山町の地図と募集一覧を利用できます。位置情報をアプリに永続保存・他の利用者に公開しません。
現在地へ地図を移動すると、その範囲のタイルが地図配信元から取得されます。
地図には外部ネットワークとWebGLが必要です。読み込みに失敗しても募集一覧は利用でき、再試行できます。

## 活動記録とデバイス

初期状態は未登録・0件です。HOMEのM5Stackカードからデモ登録・デモ接続・デモ同期を試せます。
2026年12月9日・12日・15日のサンプル3件（95分・950pt）をブラウザのlocalStorageに保存します。
同じセッションIDの再同期は重複しません。日・週・月のグラフは保存した記録から集計します。
動作選択で同期失敗と再試行を確認できます。オフライン時は同期を停止し、保存済み記録は閲覧できます。

**実機、認証、クラウドAPI、Workers、D1の連携は未実装です。実機同期が完成したものではありません。**
既存ファームウェアや活動判定ロジックは提供されておらず、変更していません。
旧プロトタイプの`cutting-saved`（募集の保存）は引き継ぎます。旧版のハードコードされた活動実績は実データとして移行しません。

## HOMEデザイン

[設計ルール](specs/home-redesign.md)を参照してください。
銀行アプリの参考画像は今回未添付のため、指示書の画面比率と色を基準に実装しています。
キャラクター「こより」はimage_genで独自制作した透過本体と、独自のSVG表情で構成しています。外部作品の画像やロゴは使用していません。

[キャラクター設計](specs/characters/design.md) / [出典・制作・承認情報](assets/characters/LICENSE.md) / [今回の視覚検証](artifacts/characters/review.md)

起動後 `http://127.0.0.1:4173/characters.html` で8状態、背景別、アニメーションを確認できます。現時点では独自制作の提案デザインで、ユーザー承認前です。

`assets/characters/body.png`をマスターとして保持し、8状態のロスレスWebPは`npm run assets:characters`で再現可能に書き出します。生成済みWebPはローカルに保存し、Gitではマスター・表情ソース・SHAマニフェストを管理します。クリーンなチェックアウトでは`npm run build`または`npm test`が不足する素材を自動生成します。AI画像の再生成やAPIキーは不要です。

## 配信

静的配信用の成果物は `npm run build` で生成する `dist/` です。
既存のローカルSites設定 `.openai/hosting.json` は変更せず保持しています。
GitHub側にはCloudflare Pages / Workers / D1の既存設定がなかったため、新たな本番設定・DNS・課金設定は追加していません。
今回の変更の本番デプロイは行っていません。従来の公開サイトは旧版のままです。

[Issue #1](https://github.com/mhinata2010-wq/cutting/issues/1)に関連する、HOME改修と地図復旧のUI範囲です。

## フォント

ユーザー指定のAdobe Fontsキット`roa3ocb`を使用し、ゴシックMB101（CSS名`a-otf-gothic-mb101-pr6n`）をアプリとキャラクター確認画面へ適用しています。
読み込み処理は`src/adobe-fonts.js`です。非同期で取得し、スクリプト読み込みの待機は3000ms。文字を非表示にするCSSは使わず、未読込・エラー時は日本語システムフォントで表示します。
フォントファイルはAdobe Fontsから配信され、リポジトリには同梱していません。
検証記録：`artifacts/fonts/checks.json`。7サイズ×3画面で`wf-active`と横方向のオーバーフローなしを確認しています。

## 探す画面のカード一覧

募集はスマートフォン2列の正方形カードです。カード間12px、左右16px、角丸12px。
1024px以上は3列です。文字拡大時には情報を切らないよう、一覧内の全カードが同じ高さへ広がります。
比較画像・寸法・操作の確認は [グリッドUIの検証記録](artifacts/search-grid/review.md) を参照してください。

### 太字指定

ユーザー指定によりアプリとキャラクター確認画面の文字を`font-weight:700`へ統一しています。
現時点でキット`roa3ocb`に登録されているのは300のみのため、正規のBold配信にはAdobe Fonts側で同じファミリーのBoldをキットへ追加する必要があります。追加までブラウザの擬似太字で表示されます。管理画面のログインはユーザー操作待ちです。
