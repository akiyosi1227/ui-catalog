// HTMLの後で一度読み込み、操作した部品の中だけを更新する。
document.querySelectorAll('.neon-alias').forEach(root => {
  const input = root.querySelector('input');
  // 貼り付けや削除でも、ブラウザが確定した入力値から数え直す。
  function count() {
    root.querySelector('output').value = input.value.length + '/' + input.maxLength;
  }
  input.addEventListener('input', count);
  count();
});
