// HTMLの後で一度読み込み、操作した部品の中だけを更新する。
document.querySelectorAll('.sauna-rest').forEach(root => {
  const button = root.querySelector('button');
  const guide = root.querySelector('output');
  // 屋外の初期表示を保存し、切り替えるたびに次の移動先も書き換える。
  const outdoor = guide.value;
  let inside = false;
  button.addEventListener('click', () => {
    inside = !inside;
    guide.value = inside ? guide.dataset.indoor : outdoor;
    button.textContent = inside ? '外気浴へ' : '内気浴へ';
  });
});
