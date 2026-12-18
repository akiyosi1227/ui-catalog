document.querySelectorAll('[data-toast-demo]').forEach(demo => {
  const trigger = demo.querySelector('.toast-trigger');
  const toast = demo.querySelector('.toast-card');
  const close = demo.querySelector('.toast-close');
  const announcement = demo.querySelector('[role="status"]');

  // 通知と読み上げ用メッセージを表示する見本。設定の保存処理は含まない。
  trigger.addEventListener('click', () => {
    toast.hidden = false;
    announcement.textContent = '変更を保存しました。設定に反映されました。';
  });

  // 再表示時に同じ文を通知できるよう、閉じるときに読み上げ用の文字列も消す。
  close.addEventListener('click', () => {
    toast.hidden = true;
    announcement.textContent = '';
    trigger.focus();
  });
});
