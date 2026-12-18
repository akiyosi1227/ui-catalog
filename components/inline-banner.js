document.querySelectorAll('.banner-demo').forEach(demo => {
  const banner = demo.querySelector('.maintenance-banner');
  const close = demo.querySelector('.banner-close');
  const reset = demo.querySelector('.banner-reset');

  // 閉じると再表示ボタンを出し、再表示すると閉じるボタンに戻す。非表示の要素にフォーカスを残さない。
  function setBannerVisible(visible) {
    banner.hidden = !visible;
    reset.hidden = visible;
    (visible ? close : reset).focus();
  }

  close.addEventListener('click', () => setBannerVisible(false));
  reset.addEventListener('click', () => setBannerVisible(true));
});
