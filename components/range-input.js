document.querySelectorAll('.quality-demo').forEach(demo => {
  const slider = demo.querySelector('input[type="range"]');
  const output = demo.querySelector('output');

  // 目で読む数値と読み上げ用の値を同じ百分率にそろえる。画像の変換処理は行わない。
  function showQuality() {
    const percent = `${slider.value}%`;
    output.value = percent;
    slider.setAttribute('aria-valuetext', percent);
  }

  slider.addEventListener('input', showQuality);
  showQuality();
});
