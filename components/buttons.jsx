import React from 'react';
import './buttons.css';

// 処理中は表示文を切り替え、再押下を防ぐ。処理の開始と終了は呼び出し側が busy で伝える。
export default function Button({
  children,
  variant = 'primary',
  busy = false,
  busyLabel = '保存中…',
  disabled = false,
  type = 'button',
  className = '',
  ...buttonProps
}) {
  return (
    <button
      {...buttonProps}
      type={type}
      className={`button button-${variant} ${className}`.trim()}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
    >
      {busy ? busyLabel : children}
    </button>
  );
}
