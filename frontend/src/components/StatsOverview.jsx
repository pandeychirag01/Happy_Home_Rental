import React from 'react';
import { useApp } from '../context/AppContext';
import { Building2, KeyRound, CheckCircle2, PauseCircle, Users, BadgePercent } from 'lucide-react';
import { formatPrice } from '../utils/formatters';

export default function StatsOverview() {
  const { properties, clients, deals, filters, setFilters, setActiveTab } = useApp();

  const total = properties.length;
  const availableRent = properties.filter(
    p => (p.status || '').toLowerCase() === 'available for rent'
  ).length;
  const rented = properties.filter(p => (p.status || '').toLowerCase() === 'rented').length;
  const onHold = properties.filter(p => (p.status || '').toLowerCase() === 'on hold').length;

  const totalBrokerageReceived = deals
    .filter(d => ['received', 'paid'].includes((d.brokerage_status || '').toLowerCase()))
    .reduce((sum, d) => sum + (Number(d.brokerage_amount) || 0), 0);

  const currentStatus = (filters.status || '').toLowerCase();

  const stats = [
    {
      label: 'Total Properties',
      value: total,
      icon: Building2,
      iconClass: 'text-slate-700 bg-slate-100',
      isActive: currentStatus === '',
      action: () => setFilters(prev => ({ ...prev, status: '' }))
    },
    {
      label: 'Available for Rent',
      value: availableRent,
      icon: KeyRound,
      iconClass: 'text-brand-700 bg-brand-50',
      isActive: currentStatus === 'available for rent',
      action: () => setFilters(prev => ({ ...prev, status: 'Available for Rent' }))
    },
    {
      label: 'Rented / Closed',
      value: rented,
      icon: CheckCircle2,
      iconClass: 'text-emerald-700 bg-emerald-50',
      isActive: currentStatus === 'rented',
      action: () => setFilters(prev => ({ ...prev, status: 'Rented' }))
    },
    {
      label: 'On Hold',
      value: onHold,
      icon: PauseCircle,
      iconClass: 'text-amber-700 bg-amber-50',
      isActive: currentStatus === 'on hold',
      action: () => setFilters(prev => ({ ...prev, status: 'On Hold' }))
    },
    {
      label: 'Client Leads',
      value: clients.length,
      icon: Users,
      iconClass: 'text-purple-700 bg-purple-50',
      isActive: false,
      action: () => setActiveTab('clients')
    },
    {
      label: 'Brokerage Received',
      value: formatPrice(totalBrokerageReceived),
      icon: BadgePercent,
      iconClass: 'text-indigo-700 bg-indigo-50',
      isActive: false,
      action: () => setActiveTab('pipeline')
    }
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
      {stats.map(stat => {
        const Icon = stat.icon;
        return (
          <button
            key={stat.label}
            type="button"
            onClick={stat.action}
            className={`text-left p-3.5 sm:p-4 rounded-xl bg-white border transition-all cursor-pointer shadow-card hover:shadow-card-hover ${
              stat.isActive
                ? 'border-brand-500 ring-2 ring-brand-500/15'
                : 'border-slate-200/90 hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] sm:text-xs font-semibold text-slate-600 truncate">
                {stat.label}
              </span>
              <div className={`p-1.5 rounded-lg shrink-0 ${stat.iconClass}`}>
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              </div>
            </div>
            <div className="mt-2">
              <span className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight block truncate">
                {stat.value}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
