import React, { useId, useState } from 'react';
import './segmented-control.css';

const periods = [
  { value: 'day', label: '日', description: '今日' },
  { value: 'week', label: '週', description: '過去7日間' },
  { value: 'month', label: '月', description: '過去30日間' },
];
const exampleCounts = { day: 468, week: 3248, month: 14619 };
const numberFormat = new Intl.NumberFormat('ja-JP');

// 親から件数が渡されない場合は見本の値を使う。変更時には期間のキーを親へ通知する。
export default function PeriodSelector({
  title = 'サイト閲覧数',
  counts = exampleCounts,
  onPeriodChange,
}) {
  // 同じ画面に複数置いてもラジオボタンが別の組に影響しないよう、組ごとに固有の名前を付ける。
  const id = useId();
  const [period, setPeriod] = useState(periods[1]);

  return (
    <section className="period-demo" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>
      <fieldset className="period-options">
        <legend>集計期間</legend>
        <div className="period-segments">
          {periods.map(option => (
            <label key={option.value}>
              <input
                type="radio"
                name={`${id}-period`}
                value={option.value}
                checked={period === option}
                onChange={() => {
                  setPeriod(option);
                  onPeriodChange?.(option.value);
                }}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="period-result" role="status">
        <strong>{numberFormat.format(counts[period.value] ?? 0)}</strong> 件
        <span>{period.description}</span>
      </p>
    </section>
  );
}
