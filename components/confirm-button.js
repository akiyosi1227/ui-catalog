document.querySelectorAll('.confirm-demo').forEach(demo => {
  const states = demo.querySelectorAll('[data-confirm-state]');

  function showState(name) {
    for (const state of states) {
      state.hidden = state.dataset.confirmState !== name;
    }
    demo.querySelector(`[data-confirm-state="${name}"] button`).focus();
  }

  demo.querySelector('[data-confirm-open]').addEventListener('click', () => showState('confirm'));
  demo.querySelector('[data-confirm-cancel]').addEventListener('click', () => showState('initial'));
  demo.querySelector('[data-confirm-accept]').addEventListener('click', () => showState('done'));
  demo.querySelector('[data-confirm-reset]').addEventListener('click', () => showState('initial'));
});
