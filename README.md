# UI部品カタログ

コード・見た目・使い方を一緒に管理する最初のカタログです。

## 起動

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

`catalog.json` に部品の名前・用途・コードの場所・プレビューの場所・使用方法・機能範囲・依存関係を保存します。`index.html` はこの一覧を読み込んで表示します。部品名や用途で検索でき、一覧上部のカテゴリボタンから該当する段へ移動できます。カードの「詳細」を開くと、大きいプレビュー、使い方、コードを確認できます。

AIにはcatalog.jsonと選んだ部品ファイルを参照してもらい、使用idと理由を報告してもらいます。JSON化による選択精度の改善は、比較検証していません。

カードの「選ぶ」にチェックを入れ、画面下の「AIに渡す」を押します。選んだ全ての部品の名前、ID、使い方、ソースの参照先が一つの依頼文にまとまります。選択は検索や絞り込みを切り替えても残ります。AIのチャットに貼り付け、使いたい画面も伝えてください。

## 画面からの部品追加

「部品を追加」を開き、「ソースコード」のHTML・CSS・JavaScript欄へそれぞれ貼り付けます。HTMLは必須です。「HTML一式から取り込む」を使うと、HTMLに含まれるstyleタグと通常のscriptタグを各欄に分けられます。

プレビューで動きを確認したら、「部品の情報」に名前と用途を入力し、機能カテゴリを選んで保存します。カテゴリを選ばない場合は「未分類」になります。「使い方・参考情報」では、定型文を編集したり、参考URLや利用条件を記録したりできます。保存すると `components/` にコードが書き込まれ、`catalog.json` に部品情報が追加されます。

JavaScriptはカタログ画面から分離したプレビュー内で動きます。プレビューから外部の画像やライブラリを読み込むことがあります。Reactなどのコードを取り込む場合は、ブラウザで動く形にビルドしてから貼り付けます。

## 部品の削除

部品の詳細ページで「削除」を押し、確認画面で部品名を確認して「削除する」を押します。削除は `catalog.json` に保存され、再読み込みしても一覧から外れます。復元用に、部品情報は `deleted_components` に移り、コードは `components/` に残ります。

## カタログの見出し書体

サイト名と見出しには [Kaisei Decol Bold](https://github.com/google/fonts/tree/main/ofl/kaiseidecol) を使用しています。Copyright 2020 The Kaisei Project Authors。配布元のフォントを変更せず `fonts/kaisei-decol/` に同梱しています。[SIL Open Font License 1.1](fonts/kaisei-decol/OFL.txt) に従い、再配布時は著作権表示とライセンスを添付してください。フォント単体での販売はできません。
