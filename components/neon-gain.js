// HTMLの後で一度読み込み、操作した部品の中だけを更新する。
document.querySelectorAll('.neon-gain').forEach(root => {
  const slider = root.querySelector('input');
  // 初回とつまみの移動時に、表示値と読み上げ用の単位をそろえる。
  function update() {
    const value = slider.value + '%';
    root.querySelector('output').value = value;
    slider.setAttribute('aria-valuetext', value);
  }
  slider.addEventListener('input', update);
  update();
});
