import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigationGroups } from './Sidebar';
import {
  Plus,
  Settings,
  LogOut,
  Menu,
  X,
  UserPlus,
  ChevronRight,
  Database
} from 'lucide-react';

const TAB_TITLES = {
  inventory: { section: 'Brokerage Operations', title: 'Properties Inventory' },
  clients: { section: 'Brokerage Operations', title: 'Client Leads' },
  visits: { section: 'Brokerage Operations', title: 'Site Visits' },
  pipeline: { section: 'Brokerage Operations', title: 'Deals & Brokerage' },
  workflow: { section: 'Team & Standards', title: 'Daily Workflow' },
  staff_requests: { section: 'Administration', title: 'Staff & Access Control' }
};

export default function Navbar() {
  const {
    activeTab,
    setActiveTab,
    setPropertyModalData,
    setClientModalData,
    setIsSettingsOpen,
    setIsAuthModalOpen,
    logout,
    isBackendConnected,
    user
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { groups, pendingStaffCount, pendingLocCount } = useNavigationGroups();

  const currentMeta = TAB_TITLES[activeTab] || TAB_TITLES.inventory;
  const flatMobileTabs = groups.flatMap(g => g.items);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = e => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen]);

  return (
    <>
      <header className="sticky top-0 z-30 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/90">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-2 sm:gap-4">
            {/* Left: Mobile Menu Trigger + Brand (mobile) OR Breadcrumb (desktop) */}
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 -ml-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors shrink-0 cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center"
                aria-label="Open navigation menu"
                aria-expanded={mobileMenuOpen}
              >
                <Menu className="w-4 h-4" />
              </button>

              {/* Mobile / Tablet Brand */}
              <button
                type="button"
                onClick={() => setActiveTab('inventory')}
                className="flex lg:hidden items-center gap-2 min-w-0 text-left cursor-pointer"
              >
                <img
                  src="/happy_home_logo.png"
                  alt="Happy Home Rental"
                  className="w-7 h-7 object-contain shrink-0 rounded-lg border border-slate-200 bg-slate-50 p-0.5"
                  onError={e => {
                    e.target.onerror = null;
                    e.target.src = '/logo.svg';
                  }}
                />
                <div className="min-w-0 leading-tight">
                  <div className="flex items-center gap-1">
                    <span className="font-extrabold text-xs xs:text-sm text-slate-900 tracking-tight whitespace-nowrap">
                      HAPPY HOME
                    </span>
                    <span className="font-bold text-xs xs:text-sm text-brand-600 tracking-tight whitespace-nowrap hidden xs:inline">
                      RENTAL
                    </span>
                  </div>
                </div>
              </button>

              {/* Desktop Breadcrumb */}
              <nav aria-label="Breadcrumb" className="hidden lg:flex items-center gap-2 text-xs min-w-0">
                <span className="text-slate-500 font-medium truncate">{currentMeta.section}</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                <span className="font-bold text-slate-900 truncate">{currentMeta.title}</span>
              </nav>
            </div>

            {/* Right: Actions & User */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              <div
                className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                  isBackendConnected
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
                title={isBackendConnected ? 'Connected to API' : 'API Offline'}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isBackendConnected ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                />
                <span>{isBackendConnected ? 'API Live' : 'Offline'}</span>
              </div>

              <button
                type="button"
                onClick={() => setClientModalData({})}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer min-h-[36px]"
              >
                <UserPlus className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                <span>Add Client</span>
              </button>

              <button
                type="button"
                onClick={() => setPropertyModalData({})}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-brand-600 rounded-xl hover:bg-brand-700 active:scale-[0.99] shadow-xs transition-all whitespace-nowrap cursor-pointer min-h-[36px]"
              >
                <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden xs:inline">Add Property</span>
                <span className="xs:hidden">Add</span>
              </button>

              <button
                type="button"
                onClick={() => setIsSettingsOpen(true)}
                className="lg:hidden relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
                aria-label="Workspace Settings"
                title="Workspace Settings"
              >
                <Settings className="w-4 h-4" />
                {user?.role === 'admin' && pendingStaffCount + pendingLocCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {pendingStaffCount + pendingLocCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsAuthModalOpen(true)}
                className="flex items-center gap-2 p-1 sm:pr-2.5 text-xs font-semibold rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-800 transition-colors border border-slate-200 cursor-pointer min-h-[36px]"
                aria-label="Open User Profile"
                title={`Account: ${user?.full_name || 'Staff User'}`}
              >
                <div className="w-7 h-7 rounded-lg bg-brand-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
                  {user?.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
                </div>
                <span className="hidden md:inline max-w-[110px] truncate text-slate-800 font-semibold">
                  {user?.full_name || 'Profile'}
                </span>
              </button>
            </div>
          </div>

          {/* Mobile & Tablet Quick Tab Bar */}
          <div className="flex lg:hidden items-center overflow-x-auto py-2 border-t border-slate-100 gap-1.5 no-scrollbar">
            {flatMobileTabs.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors cursor-pointer shrink-0 min-h-[34px] ${
                    isActive
                      ? 'bg-brand-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 bg-slate-50 border border-slate-200/70'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.count !== undefined && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold leading-none ${
                        isActive ? 'bg-white/20 text-white' : 'bg-slate-200/80 text-slate-700'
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
      </header>

      {/* Mobile Slide-Over Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex animate-ui-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-white h-full shadow-modal flex flex-col z-10 border-r border-slate-200">
            <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200">
              <div className="flex items-center gap-2.5">
                <img
                  src="/happy_home_logo.png"
                  alt="Happy Home Rental"
                  className="w-7 h-7 object-contain rounded-lg border border-slate-200 p-0.5"
                />
                <div className="leading-tight">
                  <span className="font-extrabold text-sm text-slate-900">HAPPY HOME </span>
                  <span className="font-bold text-sm text-brand-600">RENTAL</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
              {/* Quick Actions */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPropertyModalData({});
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-xl cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Property</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setClientModalData({});
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Client</span>
                </button>
              </div>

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
                          onClick={() => {
                            setActiveTab(item.id);
                            setMobileMenuOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-brand-50 text-brand-700 ring-1 ring-brand-600/20'
                              : 'text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <Icon className="w-4 h-4 shrink-0" />
                            <span>{item.label}</span>
                          </span>
                          {item.count !== undefined && (
                            <span
                              className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                                isActive ? 'bg-brand-100 text-brand-800' : 'bg-slate-100 text-slate-600'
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

              <div className="pt-2 border-t border-slate-100 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsSettingsOpen(true);
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <Settings className="w-4 h-4 text-slate-500" />
                    <span>Workspace Settings</span>
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                      isBackendConnected ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    <Database className="w-3 h-3" />
                    {isBackendConnected ? 'Live' : 'Offline'}
                  </span>
                </button>
              </div>
            </div>

            <div className="p-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">{user?.full_name}</p>
                <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-xl cursor-pointer shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
