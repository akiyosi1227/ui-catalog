// HTMLの後で一度読み込み、操作した部品の中だけを更新する。
document.querySelectorAll('.sauna-checkin').forEach(root => {
  const button = root.querySelector('button');
  // 押すたびに選択状態を反転し、表示も同期する。外部サービスには送信しない。
  button.addEventListener('click', () => {
    const active = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(active));
    button.textContent = active ? '✓ 受付済み' : '入館する　→';
  });
});
