import React from 'react';

export function VizCard({
  eyebrow,
  title,
  description,
  children,
  footer,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div
      className="my-7 rounded-2xl border overflow-hidden shadow-xs"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      <div
        className="px-5 py-3.5 border-b flex flex-col gap-1"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-muted) 65%, var(--bg-surface))',
          borderColor: 'var(--border-hairline)',
        }}
      >
        {eyebrow && (
          <span
            className="text-[11px] font-semibold uppercase tracking-[0.09em]"
            style={{ color: 'var(--accent-indigo)' }}
          >
            {eyebrow}
          </span>
        )}
        <h4
          className="font-editorial text-[1.06rem] font-bold leading-snug m-0"
          style={{ color: 'var(--text-ink)' }}
        >
          {title}
        </h4>
        {description && (
          <p className="text-[0.84rem] leading-relaxed m-0" style={{ color: 'var(--text-secondary)' }}>
            {description}
          </p>
        )}
      </div>
      <div className="p-5">{children}</div>
      {footer && (
        <div
          className="px-5 py-2.5 border-t text-[0.79rem] leading-relaxed"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--bg-muted) 40%, var(--bg-surface))',
            borderColor: 'var(--border-hairline)',
            color: 'var(--text-secondary)',
          }}
        >
          {footer}
        </div>
      )}
    </div>
  );
}

export function VizSlider({
  label,
  value,
  min,
  max,
  step = 1,
  displayValue,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  displayValue?: string;
  onChange: (val: number) => void;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-[0.82rem]">
      <div className="flex items-center justify-between gap-2">
        <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
        <span
          className="font-mono-code font-semibold px-1.5 py-0.5 rounded text-[0.78rem]"
          style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-ink)' }}
        >
          {displayValue ?? value}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full cursor-pointer"
      />
    </label>
  );
}

export function VizButton({
  active,
  variant = 'default',
  onClick,
  disabled,
  children,
}: {
  active?: boolean;
  variant?: 'default' | 'primary' | 'danger';
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  const isPrimary = active || variant === 'primary';
  const style: React.CSSProperties =
    variant === 'danger'
      ? {
          backgroundColor: 'var(--accent-plum-soft)',
          color: 'var(--accent-plum)',
          borderColor: 'color-mix(in srgb, var(--accent-plum) 40%, transparent)',
        }
      : isPrimary
        ? {
            backgroundColor: 'var(--accent-indigo)',
            color: '#ffffff',
            borderColor: 'var(--accent-indigo)',
          }
        : {
            backgroundColor: 'var(--bg-surface)',
            color: 'var(--text-ink)',
            borderColor: 'var(--border-strong)',
          };

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="px-3 py-1.5 rounded-lg border text-[0.8rem] font-medium transition-opacity hover:opacity-88 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
      style={style}
    >
      {children}
    </button>
  );
}

export function StatChip({
  label,
  value,
  tone = 'neutral',
}: {
  label: string;
  value: string | number;
  tone?: 'neutral' | 'indigo' | 'teal' | 'plum' | 'amber';
}) {
  const colors = {
    neutral: { bg: 'var(--bg-muted)', fg: 'var(--text-ink)' },
    indigo: { bg: 'var(--accent-indigo-soft)', fg: 'var(--accent-indigo)' },
    teal: { bg: 'var(--accent-teal-soft)', fg: 'var(--accent-teal)' },
    plum: { bg: 'var(--accent-plum-soft)', fg: 'var(--accent-plum)' },
    amber: { bg: 'var(--accent-amber-soft)', fg: 'var(--accent-amber)' },
  }[tone];

  return (
    <div
      className="rounded-xl px-3 py-2 border flex flex-col gap-0.5"
      style={{
        backgroundColor: colors.bg,
        borderColor: 'color-mix(in srgb, currentColor 12%, var(--border-hairline))',
      }}
    >
      <span className="text-[11px] font-medium" style={{ color: 'var(--text-secondary)' }}>
        {label}
      </span>
      <span className="font-mono-code text-[0.94rem] font-bold" style={{ color: colors.fg }}>
        {value}
      </span>
    </div>
  );
}
