// 日付入力の valueAsDate はUTC基準。端末の時差で前日にずれないよう表示もUTCにそろえる。
const dateLabel = new Intl.DateTimeFormat('ja-JP', { dateStyle: 'long', timeZone: 'UTC' });

document.querySelectorAll('[data-date-demo]').forEach(demo => {
  const input = demo.querySelector('input[type="date"]');
  const selection = demo.querySelector('[role="status"]');
  const clear = demo.querySelector('button');

  // 入力とクリアの両方から呼び、案内文とクリアボタンの有効状態を同期する。
  function showSelection() {
    const date = input.valueAsDate;
    selection.textContent = date ? `${dateLabel.format(date)}に公開予定` : '公開日は未指定です。';
    clear.disabled = !date;
  }

  input.addEventListener('input', showSelection);
  clear.addEventListener('click', () => {
    input.value = '';
    input.focus();
    showSelection();
  });
  showSelection();
});
