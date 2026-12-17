document.querySelectorAll('.banner-demo').forEach(demo => {
  const banner = demo.querySelector('.maintenance-banner');
  const close = demo.querySelector('.banner-close');
  const reset = demo.querySelector('.banner-reset');

  function setBannerVisible(visible) {
    banner.hidden = !visible;
    reset.hidden = visible;
    (visible ? close : reset).focus();
  }

  close.addEventListener('click', () => setBannerVisible(false));
  reset.addEventListener('click', () => setBannerVisible(true));
});
