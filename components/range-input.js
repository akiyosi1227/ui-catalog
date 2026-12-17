document.querySelectorAll('.quality-demo').forEach(demo => {
  const slider = demo.querySelector('input[type="range"]');
  const output = demo.querySelector('output');

  function showQuality() {
    const percent = `${slider.value}%`;
    output.value = percent;
    slider.setAttribute('aria-valuetext', percent);
  }

  slider.addEventListener('input', showQuality);
  showQuality();
});
