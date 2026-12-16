import React from 'react';
import { Loader2 } from 'lucide-react';

const VARIANT_CLASSES = {
  primary:
    'bg-brand-600 hover:bg-brand-700 text-white shadow-xs border border-transparent active:scale-[0.99]',
  secondary:
    'bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 shadow-xs active:scale-[0.99]',
  subtle:
    'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-transparent',
  ghost:
    'bg-transparent hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-transparent',
  success:
    'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs border border-transparent active:scale-[0.99]',
  danger:
    'bg-rose-600 hover:bg-rose-700 text-white shadow-xs border border-transparent active:scale-[0.99]',
  'danger-outline':
    'bg-white hover:bg-rose-50 text-rose-600 border border-slate-300 hover:border-rose-300'
};

const SIZE_CLASSES = {
  xs: 'px-2.5 py-1.5 text-xs min-h-[32px] rounded-lg gap-1.5',
  sm: 'px-3 py-2 text-xs min-h-[36px] rounded-lg gap-1.5',
  md: 'px-4 py-2 text-xs sm:text-sm min-h-[40px] rounded-xl gap-2',
  lg: 'px-5 py-2.5 text-sm min-h-[44px] rounded-xl gap-2',
  icon: 'p-2 min-h-[36px] min-w-[36px] rounded-lg justify-center'
};

export default function Button({
  children,
  variant = 'primary',
  size = 'sm',
  loading = false,
  disabled = false,
  icon: Icon,
  iconRight: IconRight,
  className = '',
  type = 'button',
  ...props
}) {
  const variantCls = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const sizeCls = SIZE_CLASSES[size] || SIZE_CLASSES.sm;

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-semibold transition-all cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed whitespace-nowrap select-none ${variantCls} ${sizeCls} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
      ) : (
        Icon && <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
      )}
      {children}
      {!loading && IconRight && <IconRight className="w-4 h-4 shrink-0" aria-hidden="true" />}
    </button>
  );
}
