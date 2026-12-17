const form = document.querySelector('.search');
form.addEventListener('submit', event => {
  event.preventDefault();
  const query = form.querySelector('input').value.trim();
  form.querySelector('output').textContent = query
    ? `「${query}」の検索操作の見本です。検索サービスには接続していません。`
    : '検索するキーワードを入力してください。';
});
