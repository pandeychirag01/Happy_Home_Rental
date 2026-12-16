import React from 'react';

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actions,
  compact = false,
  className = ''
}) {
  return (
    <div
      className={`bg-white rounded-2xl border border-slate-200/90 shadow-card text-center ${
        compact ? 'p-8' : 'p-10 sm:p-12'
      } ${className}`}
    >
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto mb-3.5 border border-brand-100">
          <Icon className="w-6 h-6" aria-hidden="true" />
        </div>
      )}
      <h3 className="text-sm sm:text-base font-bold text-slate-900 mb-1">{title}</h3>
      {description && (
        <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">{description}</p>
      )}
      {actions && (
        <div className="flex flex-wrap items-center justify-center gap-2.5 mt-5">{actions}</div>
      )}
    </div>
  );
}
