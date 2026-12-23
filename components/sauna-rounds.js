// HTMLの後で一度読み込み、操作した部品の中だけを更新する。
document.querySelectorAll('.sauna-rounds').forEach(root => {
  const [minus, plus] = root.querySelectorAll('button');
  const count = root.querySelector('output');
  // 表示と戻すボタンを同時に更新し、記録がないときの取り消しを防ぐ。
  function update(delta) {
    const next = Math.max(0, Number(count.value) + delta);
    count.value = String(next);
    minus.disabled = next === 0;
  }
  minus.addEventListener('click', () => update(-1));
  plus.addEventListener('click', () => update(1));
  update(0);
});
