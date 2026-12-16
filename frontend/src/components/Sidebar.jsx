import React from 'react';
import { useApp } from '../context/AppContext';
import {
  Building2,
  Users,
  CalendarClock,
  BadgePercent,
  ClipboardCheck,
  UserCheck,
  Sliders,
  LogOut
} from 'lucide-react';

export function useNavigationGroups() {
  const {
    properties,
    clients,
    visits,
    deals,
    workflowTasks,
    staffAccountRequests,
    locationRequests,
    user
  } = useApp();

  const pendingStaffCount = (staffAccountRequests || []).filter(
    r => (r.status || '').toLowerCase() === 'pending'
  ).length;
  const pendingLocCount = (locationRequests || []).filter(
    r => (r.status || '').toLowerCase() === 'pending'
  ).length;
  const openTasksCount = (workflowTasks || []).filter(t => !t.done).length;

  const groups = [
    {
      title: 'Brokerage Operations',
      items: [
        { id: 'inventory', label: 'Properties', icon: Building2, count: properties.length },
        { id: 'clients', label: 'Client Leads', icon: Users, count: clients.length },
        { id: 'visits', label: 'Site Visits', icon: CalendarClock, count: visits.length },
        { id: 'pipeline', label: 'Deals', icon: BadgePercent, count: deals.length }
      ]
    },
    {
      title: 'Team & Standards',
      items: [{ id: 'workflow', label: 'Daily Workflow', icon: ClipboardCheck, count: openTasksCount }]
    }
  ];

  if (user?.role === 'admin') {
    groups.push({
      title: 'Administration',
      items: [
        {
          id: 'staff_requests',
          label: 'Staff & Access Control',
          icon: UserCheck,
          count: pendingStaffCount,
          highlightBadge: pendingStaffCount > 0
        }
      ]
    });
  }

  return { groups, pendingStaffCount, pendingLocCount };
}

export default function Sidebar() {
  const {
    activeTab,
    setActiveTab,
    setIsSettingsOpen,
    setIsAuthModalOpen,
    logout,
    isBackendConnected,
    user
  } = useApp();

  const { groups, pendingLocCount } = useNavigationGroups();

  return (
    <aside
      aria-label="Primary Sidebar"
      className="hidden lg:flex lg:flex-col lg:w-60 xl:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-white border-r border-slate-200/90 z-30"
    >
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center border-b border-slate-200/80 shrink-0">
        <button
          type="button"
          onClick={() => setActiveTab('inventory')}
          className="flex items-center gap-2.5 text-left group w-full rounded-xl p-1 -ml-1 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <div className="p-1.5 bg-slate-50 border border-slate-200 rounded-xl group-hover:border-brand-200 transition-colors shrink-0">
            <img
              src="/happy_home_logo.png"
              alt="Happy Home Rental"
              className="w-7 h-7 object-contain"
              onError={e => {
                e.target.onerror = null;
                e.target.src = '/logo.svg';
              }}
            />
          </div>
          <div className="min-w-0 leading-tight">
            <div className="flex items-center gap-1">
              <span className="font-extrabold text-sm text-slate-900 tracking-tight">HAPPY HOME</span>
              <span className="font-bold text-sm text-brand-600 tracking-tight">RENTAL</span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium truncate">Brokerage CRM</p>
          </div>
        </button>
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto custom-scrollbar px-3 py-4 space-y-6">
        {groups.map(group => (
          <div key={group.title}>
            <p className="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              {group.title}
            </p>
            <div className="space-y-1">
              {group.items.map(item => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-brand-50 text-brand-700 ring-1 ring-brand-600/15 shadow-xs'
                        : 'text-slate-700 hover:bg-slate-100/80 hover:text-slate-900'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${isActive ? 'text-brand-600' : 'text-slate-500'}`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.count !== undefined && (
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded-full font-bold shrink-0 ${
                          item.highlightBadge
                            ? 'bg-amber-500 text-white'
                            : isActive
                              ? 'bg-brand-100 text-brand-800'
                              : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {/* System Section */}
        <div>
          <p className="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Workspace
          </p>
          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100/80 hover:text-slate-900 transition-all cursor-pointer"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Sliders className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
              <span className="truncate">Workspace Settings</span>
            </span>
            {user?.role === 'admin' && pendingLocCount > 0 ? (
              <span className="text-[11px] px-2 py-0.5 rounded-full font-bold bg-indigo-100 text-indigo-800">
                {pendingLocCount}
              </span>
            ) : (
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  isBackendConnected ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
                title={isBackendConnected ? 'API Connected' : 'API Offline'}
              />
            )}
          </button>
        </div>
      </nav>

      {/* Bottom User Card */}
      <div className="p-3 border-t border-slate-200/80 bg-slate-50/70 shrink-0 space-y-2">
        <div className="flex items-center gap-2.5 px-2 py-1.5">
          <button
            type="button"
            onClick={() => setIsAuthModalOpen(true)}
            className="flex items-center gap-2.5 flex-1 min-w-0 text-left rounded-lg hover:bg-white p-1 -m-1 transition-colors cursor-pointer"
            title="Open Account & Password Settings"
          >
            <div className="w-8 h-8 rounded-lg bg-brand-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
              {user?.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-900 truncate">
                {user?.full_name || 'Staff User'}
              </p>
              <p className="text-[11px] text-slate-500 capitalize truncate">
                {user?.role === 'admin' ? 'Administrator' : 'Staff Agent'}
              </p>
            </div>
          </button>
          <button
            type="button"
            onClick={logout}
            title="Sign Out"
            aria-label="Sign Out"
            className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
