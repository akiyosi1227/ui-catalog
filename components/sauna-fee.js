// HTMLの後で一度読み込み、操作した部品の中だけを更新する。
document.querySelectorAll('.sauna-fee').forEach(root => {
  const plan = root.querySelector('select');
  // 金額は見本の選択肢から読み取る。実際の決済金額には使わない。
  function showFee() {
    root.querySelector('output').value = Number(plan.value).toLocaleString('ja-JP') + '円';
  }
  plan.addEventListener('change', showFee);
  showFee();
});
