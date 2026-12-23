# UI部品カタログ

コード・見た目・使い方を一緒に管理する最初のカタログです。

## Rails＋Hotwire版（ローカル試作）

Ruby 3.4.2、Rails 8.1、PostgreSQLで動作確認。PostgreSQLを起動し、ローカルの実行ユーザーに開発用とテスト用のDBを作成できる権限がある状態で実行します。

```sh
cd backend
bundle install
bin/rails db:prepare
bin/rails db:seed
bin/rails server -b 127.0.0.1 -p 3000
```

[図鑑を開く](http://localhost:3000/)。「保存」で検索すると、Turbo Frameが候補を最大8件表示します。Stimulusが候補の選択と矢印ボタンを受け取り、共通の `catalog.js` が目的の紙面を開きます。テストは `backend` 内で `bin/rails test` を実行します。

- `db/seeds.rb` は元の `catalog.json` と `components/` から未登録IDを取り込み、既存の部品には欠けているコンセプトだけを補います。再実行で既存IDや削除済みデータを上書きしません。
- Rails版の保存先は `ui_catalog_development` です。1部品が1行で、`html`、`css`、`js`、`react` 列にコードが入ります。削除時には `deleted_at` を記録し、一覧と取得APIから外します。
- Rails版で追加・削除した内容はPython版やGitHubには同期されません。DBは別途バックアップしてください。しおりはブラウザ内にポートごとに保存します。
- 画面用の `/catalog.json` は全件の登録情報をDBから組み立てます。コードは紙面を初めて開くときに読み込みます。大規模な件数での負荷検証は未実施です。
- ローカル専用です。認証、所有者別の権限、公開範囲の管理は未実装です。外部に公開せず、信頼できるコードだけを登録してください。

### AIから読む場合

最優先は、画面の見た目に頼らず、部品の選定から実装までを同じIDでたどれることです。[APIの案内](http://localhost:3000/api/v1)から始めます。候補は `purpose` と `behavior` で比較し、`detail_url` で使い方と制約を確認してから `code_url` で必要な言語だけ取得します。URLは同じサーバーのルート基準です。

例として [React対応の保存ボタンを探す](http://localhost:3000/api/v1/components?category=buttons&react=true&q=保存) → [属性と使用例](http://localhost:3000/api/v1/components/buttons) → [JSXとCSSだけ取得](http://localhost:3000/api/v1/components/buttons/code?languages=react,css)。次の候補は検索条件を維持して `offset` に `next_offset` を指定します。null なら終了です。言語を省略すると全ソース、登録のない言語は応答から省略、未知の言語は400です。

ローカルAPIは同じPCから利用します。外部AIはこのPCのlocalhostへ直接接続できません。GitHubの静的データとローカルDBの内容は異なる場合があります。

| GET | 取得内容 |
|---|---|
| `/api/v1/components?category=buttons&react=true&limit=20&offset=0` | 絞り込んだ候補。名前・用途などは `q` で検索。最大100件 |
| `/api/v1/components/buttons` | 使い方、依存関係、コードへの参照先 |
| `/api/v1/components/buttons/code` | 登録済み言語のソース本文 |

### Rails版の依存先と利用条件

[Rails](https://rubyonrails.org)、[Turbo Rails](https://github.com/hotwired/turbo-rails)、[Stimulus Rails](https://github.com/hotwired/stimulus-rails)、[Minitest](https://github.com/minitest/minitest) はMIT。[pg](https://github.com/ged/ruby-pg) はBSD-2-Clause、[Puma](https://puma.io) はBSD-3-Clause。再配布時は各ライセンスの著作権表示、条件、免責事項を保持し、BSD-3-Clauseでは無断で作者名を推薦に使わないでください。依存パッケージのバージョンは `backend/Gemfile.lock` に記録しています。

## Python版の起動

このフォルダで次のコマンドを実行して、http://localhost:8765 を開きます。

```sh
python3 server.py
```

終了はCtrl+C。追加のパッケージは必要ありません。

## 部品の追加

1. `components/` に部品名のHTMLとCSSを追加する。
2. `catalog.json` にコードのパス、機能カテゴリ、使い方を登録する。プレビューは一覧から自動で作られます。
3. キーボード操作・スマホ幅・無効状態などを確認する。
4. 参考URLと利用条件、変更した点をこの文書に残す。

サンプルのボタンはこのカタログ用に作成したものです。実際の保存処理は含みません。

## AIへの依頼例

「AGENTS.mdとカタログを確認し、components/buttons.htmlとbuttons.cssの部品を使って設定画面を作って。足りない部品があれば追加案を示して。」

別のアプリで使う場合は、このカタログの絶対パスかGitHub URLも伝えます。RailsではHTMLをERBに組み込み、CSSはそのアプリの既存構成に合わせて読み込みます。

## 今後

気に入った部品を少しずつ追加します。

## 追加した10種類

すべてこのカタログ用に作成したオリジナルのHTML/CSSサンプルです。外部サイトからの転載ではありません。

- 入力欄 — `components/field.html` と `field.css`。名前などの短い文字列を入力するときに。
- 検索欄 — `components/search.html` と `search.css`。一覧の絞り込み用。検索の通信処理は組み込み先で実装します。
- コンテンツカード — `components/card.html` と `card.css`。記事や作品の見出しと説明をまとめます。
- 通知メッセージ — `components/notice.html` と `notice.css`。保存完了などの結果を知らせます。これは表示見本です。
- ステータスバッジ — `components/badges.html` と `badges.css`。公開状況などを文字と色で示します。
- アコーディオン — `components/accordion.html` と `accordion.css`。補足情報を必要なときに開きます。
- 進捗表示 — `components/progress.html` と `progress.css`。作業の進行状況を表示します。数値は見本です。
- 切り替えスイッチ — `components/switch.html` と `switch.css`。オン・オフの設定に。変更の保存処理は別途必要です。
- 空の状態 — `components/empty.html` と `empty.css`。データがない画面で、次の行動を案内します。
- パンくずナビ — `components/breadcrumb.html` と `breadcrumb.css`。現在地と上位の場所を示します。カタログ内のリンクです。

ネオンのタブナビゲーションは `components/neon-navigation.html`、`neon-navigation.css`、`neon-navigation.js` を使います。このカタログ用のオリジナルで、外部ライブラリの読み込みは不要です。

## JSONによる部品管理

`catalog.json` に部品の名前・用途・コードの場所・プレビューの場所・使用方法・機能範囲・依存関係を保存します。`index.html` はこの一覧を読み込んで表示します。最初は表紙だけを表示します。「本を開く」でPCは左に目次、右に最初の2部品が並びます。スマホでは目次から順に1ページずつ開きます。本の上の見出しタブから各章へ直接移動できます。付箋を押すと検索語としおりの絞り込みを解除し、コンセプトを維持したまま章を移動します。本文は1ページに上下2部品、見開きで最大4部品です。奇数件なら最終ページは1部品です。検索・しおりでは該当部品を詰め直してページ番号を振ります。幅820px以下では単ページ、それより広い画面では見開きです。ページの外端をつまんで内側にドラッグすると紙がしなります。端のドラッグ、下部の矢印ボタン、左右キーで移動できます。部品名や用途で検索でき、「詳細」から大きいプレビュー、使い方、コードを確認できます。しおりは同じブラウザのローカルストレージに保存されます。

AIにはcatalog.jsonと選んだ部品ファイルを参照してもらい、使用idと理由を報告してもらいます。JSON化による選択精度の改善は、比較検証していません。

各ページの「選ぶ」にチェックを入れ、画面下の「AIに渡す」を押します。選んだ全ての部品の名前、ID、使い方、ソースの参照先が一つの依頼文にまとまります。選択は検索や絞り込みを切り替えても残ります。AIのチャットに貼り付け、使いたい画面も伝えてください。

## コンセプトで探す

本の上部で「カテゴリ」にボタン、「コンセプト」にサウナを指定すると、両方に合う部品だけを表示します。検索語やしおりも併用できます。片方だけ解除するときは「すべて」、全条件を解除するときは「目次」を選びます。

部品追加時はコンセプト名を1つ選ぶか、新しい名前を40文字以内で入力します。空欄の場合は属性を省略し、「未設定」で検索できます。既存のRails版は `cd backend && bin/rails db:seed` で登録情報を更新してください。

AIは `/api/v1` の `concepts` にある表記を使い、[サウナのボタンを取得](http://localhost:3000/api/v1/components?category=buttons&concept=サウナ)のように `concept` で完全一致検索できます。静的版は `catalog.json` の各部品の `concept` を参照します。

## 画面からの部品追加

「部品を追加」を開き、「ソースコード」のHTML・CSS・JavaScript欄へそれぞれ貼り付けます。HTMLは必須です。「HTML一式から取り込む」を使うと、HTMLに含まれるstyleタグと通常のscriptタグを各欄に分けられます。

プレビューで動きを確認したら、「部品の情報」に名前と用途を入力し、機能カテゴリを選んで保存します。カテゴリを選ばない場合は「未分類」になります。「使い方・参考情報」では、定型文を編集したり、参考URLや利用条件を記録したりできます。保存すると `components/` にコードが書き込まれ、`catalog.json` に部品情報が追加されます。

JavaScriptはカタログ画面から分離したプレビュー内で動きます。プレビューから外部の画像やライブラリを読み込むことがあります。Reactなどのコードを取り込む場合は、ブラウザで動く形にビルドしてから貼り付けます。

## 部品の削除

部品の詳細ページで「削除」を押し、確認画面で部品名を確認して「削除する」を押します。削除は `catalog.json` に保存され、再読み込みしても一覧から外れます。復元用に、部品情報は `deleted_components` に移り、コードは `components/` に残ります。

## カタログの見出し書体

サイト名と見出しには [Kaisei Decol Bold](https://github.com/google/fonts/tree/main/ofl/kaiseidecol) を使用しています。Copyright 2020 The Kaisei Project Authors。配布元のフォントを変更せず `fonts/kaisei-decol/` に同梱しています。[SIL Open Font License 1.1](fonts/kaisei-decol/OFL.txt) に従い、再配布時は著作権表示とライセンスを添付してください。フォント単体での販売はできません。

## ネオンとサウナの部品

「ネオン」「サウナ」で検索できます。ネオンの検索結果には既存のタブナビゲーションも含まれます。Rails版の既存DBには `backend` で `bin/rails db:seed` を実行すると未登録分だけ追加されます。

20件ともこのカタログ用のオリジナルで、外部素材・追加ライブラリは使っていません。音量は既存の `range-input` の数値同期、消音は `switch` のチェックボックスとつまみの構造を応用しました。個別に取り出せるよう、部品ごとにCSSを分けています。JSがある部品はHTMLの後で読み込みます。操作はプレビュー内で完結し、予約・決済・実機操作は行いません。

| 部品名 | 固定ID | ファイル | 動作 |
|---|---|---|---|
| ネオンの電源ボタン | `neon-power` | [HTML](components/neon-power.html) [CSS](components/neon-power.css) [JS](components/neon-power.js) | 押すと待機と起動が切り替わります。実機は操作しません。 |
| ネオンのお気に入り | `neon-favorite` | [HTML](components/neon-favorite.html) [CSS](components/neon-favorite.css) [JS](components/neon-favorite.js) | ハートと選択状態を切り替えます。再読み込みで戻ります。 |
| ネオンの音量スライダー | `neon-gain` | [HTML](components/neon-gain.html) [CSS](components/neon-gain.css) [JS](components/neon-gain.js) | ドラッグや矢印キーで数値を更新します。音は出ません。 |
| ネオンのプレイヤー名入力 | `neon-alias` | [HTML](components/neon-alias.html) [CSS](components/neon-alias.css) [JS](components/neon-alias.js) | 入力に合わせて文字数を表示します。送信はしません。 |
| ネオンの通信ステータス | `neon-signal` | [HTML](components/neon-signal.html) [CSS](components/neon-signal.css) | 固定値の通信表示です。ネットワーク計測は行いません。 |
| ネオンの充電メーター | `neon-charge` | [HTML](components/neon-charge.html) [CSS](components/neon-charge.css) | 残量70%の表示見本です。端末情報は読み取りません。 |
| ネオンのイベントチケット | `neon-pass` | [HTML](components/neon-pass.html) [CSS](components/neon-pass.css) | 架空の入場券です。発券や認証機能はありません。 |
| ネオンのハイスコア | `neon-score` | [HTML](components/neon-score.html) [CSS](components/neon-score.css) | スコアと順位は固定の見本です。 |
| ネオンの走行モード選択 | `neon-mode` | [HTML](components/neon-mode.html) [CSS](components/neon-mode.css) | 選んだモードを点灯します。車両の設定は変えません。 |
| ネオンの消音スイッチ | `neon-mute` | [HTML](components/neon-mute.html) [CSS](components/neon-mute.css) | スイッチの状態だけが変わります。マイクへはアクセスしません。 |
| サウナの入館受付 | `sauna-checkin` | [HTML](components/sauna-checkin.html) [CSS](components/sauna-checkin.css) [JS](components/sauna-checkin.js) | 押すと受付済みになり、再度押すと戻ります。施設への送信はありません。 |
| サウナのセット記録 | `sauna-rounds` | [HTML](components/sauna-rounds.html) [CSS](components/sauna-rounds.css) [JS](components/sauna-rounds.js) | 加算と取り消しができます。0未満にはならず、再読み込みで初期化します。 |
| サウナの入館料金計算 | `sauna-fee` | [HTML](components/sauna-fee.html) [CSS](components/sauna-fee.css) [JS](components/sauna-fee.js) | 選択したプランの見本料金を円で表示します。決済は行いません。 |
| サウナの貸切枠選択 | `sauna-slot` | [HTML](components/sauna-slot.html) [CSS](components/sauna-slot.css) | 空き枠だけ選択できます。予約は確定しません。 |
| サウナの混雑案内 | `sauna-capacity` | [HTML](components/sauna-capacity.html) [CSS](components/sauna-capacity.css) | 空き状況は固定の見本です。自動更新しません。 |
| サウナのロウリュ予告 | `sauna-loyly` | [HTML](components/sauna-loyly.html) [CSS](components/sauna-loyly.css) | 開催予定の見本です。時刻は自動で進みません。 |
| サウナの室温と湿度 | `sauna-heat` | [HTML](components/sauna-heat.html) [CSS](components/sauna-heat.css) | 固定値の見本です。温湿度計には接続しません。 |
| サウナの水風呂案内 | `sauna-bath` | [HTML](components/sauna-bath.html) [CSS](components/sauna-bath.css) | 水温と水深は施設情報の見本です。 |
| サウナの休憩場所ガイド | `sauna-rest` | [HTML](components/sauna-rest.html) [CSS](components/sauna-rest.css) [JS](components/sauna-rest.js) | ボタンで屋外と屋内の案内を切り替えます。 |
| サウナの持ち物チェック | `sauna-packing` | [HTML](components/sauna-packing.html) [CSS](components/sauna-packing.css) | 各持ち物を個別にチェックできます。端末への保存はしません。 |
