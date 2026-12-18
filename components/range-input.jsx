import React, { useId, useState } from 'react';
import './range-input.css';

const min = 25;
const max = 100;
const step = 5;

export default function QualitySlider({ defaultValue = 75, onValueChange }) {
  const id = useId();
  // 初回だけ既定値を5刻みに丸め、範囲外なら下限または上限に収める。
  const [quality, setQuality] = useState(() => {
    return Math.max(min, Math.min(max, Math.round(defaultValue / step) * step));
  });
  const percent = `${quality}%`;

  // 表示用の百分率と区別し、親には変更直後の数値を渡す。
  function handleChange(event) {
    const nextQuality = event.currentTarget.valueAsNumber;
    setQuality(nextQuality);
    onValueChange?.(nextQuality);
  }

  return (
    <section className="quality-demo">
      <div className="quality-title">
        <label htmlFor={id}>画像の品質</label>
        <output htmlFor={id}>{percent}</output>
      </div>
      <p id={`${id}-help`}>品質を上げると、画像ファイルが大きくなります。</p>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={quality}
        onChange={handleChange}
        aria-describedby={`${id}-help`}
        aria-valuetext={percent}
      />
      <div className="quality-endpoints" aria-hidden="true">
        <span>軽量</span>
        <span>高画質</span>
      </div>
    </section>
  );
}
