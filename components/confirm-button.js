document.querySelectorAll('.confirm-demo').forEach(demo => {
  const states = demo.querySelectorAll('[data-confirm-state]');

  // 初期・確認・完了のうち一つだけを表示し、新しく見えたボタンにフォーカスを移す。
  function showState(name) {
    for (const state of states) {
      state.hidden = state.dataset.confirmState !== name;
    }
    demo.querySelector(`[data-confirm-state="${name}"] button`).focus();
  }

  demo.querySelector('[data-confirm-open]').addEventListener('click', () => showState('confirm'));
  demo.querySelector('[data-confirm-cancel]').addEventListener('click', () => showState('initial'));
  // 破棄は完了画面に切り替えるだけで、下書きデータは削除しない。
  demo.querySelector('[data-confirm-accept]').addEventListener('click', () => showState('done'));
  demo.querySelector('[data-confirm-reset]').addEventListener('click', () => showState('initial'));
});
