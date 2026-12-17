document.querySelectorAll('.steps-demo').forEach(demo => {
  const steps = [...demo.querySelectorAll('.steps-track li')];
  const description = demo.querySelector('.steps-description');
  const back = demo.querySelector('[data-steps-back]');
  const next = demo.querySelector('[data-steps-next]');
  let activeIndex = 0;

  function render() {
    steps.forEach((step, index) => {
      if (index === activeIndex) step.setAttribute('aria-current', 'step');
      else step.removeAttribute('aria-current');
      const complete = index < activeIndex;
      step.classList.toggle('is-complete', complete);
      step.querySelector('.step-mark').textContent = complete ? '✓' : String(index + 1);
    });
    description.textContent = steps[activeIndex].dataset.description;
    back.disabled = activeIndex === 0;
    next.disabled = activeIndex === steps.length - 1;
  }

  back.addEventListener('click', () => {
    activeIndex -= 1;
    render();
    if (back.disabled) next.focus();
  });

  next.addEventListener('click', () => {
    activeIndex += 1;
    render();
    if (next.disabled) back.focus();
  });
});
