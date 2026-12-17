import React from 'react';
import './buttons.css';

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
