const form = document.querySelector('.search');
// フォーム送信による画面遷移を止め、入力した語句を画面内で確認する。外部検索は行わない。
form.addEventListener('submit', event => {
  event.preventDefault();
  const query = form.querySelector('input').value.trim();
  form.querySelector('output').textContent = query
    ? `「${query}」の検索操作の見本です。検索サービスには接続していません。`
    : '検索するキーワードを入力してください。';
});
