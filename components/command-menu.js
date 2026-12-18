document.querySelectorAll('[data-command-demo]').forEach(demo => {
  const query = demo.querySelector('input[type="search"]');
  const actions = Array.from(demo.querySelectorAll('li > button'));
  const selection = demo.querySelector('[role="status"]');
  let selectedAction;

  // 表示名と検索用キーワードを合わせて絞り込む。非表示にしても直前の選択は保持する。
  function updateOptions() {
    const term = query.value.trim().toLocaleLowerCase();
    let matches = 0;
    actions.forEach(action => {
      const text = `${action.textContent} ${action.dataset.keywords}`.toLocaleLowerCase();
      const visible = text.includes(term);
      action.parentElement.hidden = !visible;
      if (visible) matches += 1;
    });
    selection.textContent = matches === 0
      ? '一致する移動先はありません。'
      : selectedAction ? `選択中　${selectedAction.textContent}` : '移動先を選択できます。';
  }

  query.addEventListener('input', updateOptions);
  actions.forEach(action => {
    action.setAttribute('aria-pressed', 'false');
    // 選択状態だけを更新する見本。別ページへの移動は行わない。
    action.addEventListener('click', () => {
      selectedAction?.setAttribute('aria-pressed', 'false');
      selectedAction = action;
      action.setAttribute('aria-pressed', 'true');
      updateOptions();
    });
  });
});
