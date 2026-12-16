import React from 'react';
import Badge from './Badge';

export default function PageHeader({
  title,
  description,
  badge,
  badgeTone = 'primary',
  actions,
  className = ''
}) {
  return (
    <div
      className={`bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${className}`}
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">{title}</h1>
          {badge !== undefined && badge !== null && <Badge tone={badgeTone}>{badge}</Badge>}
        </div>
        {description && (
          <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">{description}</p>
        )}
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>
      )}
    </div>
  );
}
