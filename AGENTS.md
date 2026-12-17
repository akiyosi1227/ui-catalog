# UIカタログの使用方針

- 画面を作る前にREADME.mdと既存部品を確認する。
- 使用した部品名とパスを報告する。
- 既存部品が適合する場合は再利用する。
- 用途に合う部品がなければ、追加・変更する理由を説明する。
- 見た目に加え、画面全体の文字サイズ、余白、情報の優先順位を整える。
- ボタンや入力欄はキーボード操作、フォーカス、無効状態を確認する。
- 外部の部品を追加するときは出典と利用条件を記録する。
- 説明用のサンプルと動作する機能を明確にする。
- カタログ画面と各UI部品にグラデーションを使用しない。背景や装飾は単色で構成する。

## 部品選択の入口

最初にcatalog.jsonを読み、componentsにある部品のpurposeとbehaviorから用途に合う部品を選ぶ。パスはcatalog.jsonの親フォルダを基準に解決する。選んだHTMLとCSS、js_pathがあればJavaScriptも読んでから組み込み、dependenciesも確認する。見た目はpreview_pathで確認し、使ったidと選定理由を報告する。

### Reactプロジェクトに組み込む

1. `catalog.json` の `components` から、`category`、`purpose`、`behavior` が依頼に合い、`react_path` を持つ項目を探す。
2. `react_path` のJSXと `css_path` のCSSを読む。`react_usage` がある項目は、書き出し形式・部品名・props・使用例も確認する。`react_usage` の記載がない場合はJSXから読み取る。
3. JSXとCSSをアプリの構成に合わせて組み込む。該当するReact版が見つからない場合は、`html_path`、`css_path`、`js_path` の見本と動作を読み、Reactのコンポーネントとして実装する。外部コードの出典と利用条件が記録されていれば確認する。
