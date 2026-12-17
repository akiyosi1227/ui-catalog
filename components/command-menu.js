document.querySelectorAll('[data-command-demo]').forEach(demo => {
  const query = demo.querySelector('input[type="search"]');
  const actions = Array.from(demo.querySelectorAll('li > button'));
  const selection = demo.querySelector('[role="status"]');
  let selectedAction;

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
    action.addEventListener('click', () => {
      selectedAction?.setAttribute('aria-pressed', 'false');
      selectedAction = action;
      action.setAttribute('aria-pressed', 'true');
      updateOptions();
    });
  });
});
