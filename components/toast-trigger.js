document.querySelectorAll('[data-toast-demo]').forEach(demo => {
  const trigger = demo.querySelector('.toast-trigger');
  const toast = demo.querySelector('.toast-card');
  const close = demo.querySelector('.toast-close');
  const announcement = demo.querySelector('[role="status"]');

  trigger.addEventListener('click', () => {
    toast.hidden = false;
    announcement.textContent = '変更を保存しました。設定に反映されました。';
  });

  close.addEventListener('click', () => {
    toast.hidden = true;
    announcement.textContent = '';
    trigger.focus();
  });
});
