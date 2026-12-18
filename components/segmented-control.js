// 期間別の固定データを使う見本。実際の閲覧数は取得しない。
const periodViews = {
  day: { count: '468', label: '今日' },
  week: { count: '3,248', label: '過去7日間' },
  month: { count: '14,619', label: '過去30日間' }
};

document.querySelectorAll('[data-period-demo]').forEach(demo => {
  const count = demo.querySelector('[data-period-count]');
  const label = demo.querySelector('[data-period-label]');
  // 選んだ期間をキーにして件数と期間名を一緒に切り替える。
  demo.addEventListener('change', event => {
    const period = periodViews[event.target.value];
    if (!period) return;
    count.textContent = period.count;
    label.textContent = period.label;
  });
});
