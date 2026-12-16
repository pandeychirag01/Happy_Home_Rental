import React from 'react';

const TONE_CLASSES = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  primary: 'bg-brand-50 text-brand-700 border-brand-200',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  danger: 'bg-rose-50 text-rose-700 border-rose-200',
  indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  purple: 'bg-purple-50 text-purple-700 border-purple-200',
  dark: 'bg-slate-900 text-white border-slate-900'
};

const DOT_COLORS = {
  neutral: 'bg-slate-500',
  primary: 'bg-brand-600',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-rose-500',
  indigo: 'bg-indigo-500',
  purple: 'bg-purple-500',
  dark: 'bg-white'
};

export default function Badge({
  children,
  tone = 'neutral',
  dot = false,
  icon: Icon,
  className = ''
}) {
  const toneCls = TONE_CLASSES[tone] || TONE_CLASSES.neutral;
  const dotCls = DOT_COLORS[tone] || DOT_COLORS.neutral;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-semibold rounded-full border leading-tight ${toneCls} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotCls}`} aria-hidden="true" />}
      {Icon && <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />}
      <span>{children}</span>
    </span>
  );
}
