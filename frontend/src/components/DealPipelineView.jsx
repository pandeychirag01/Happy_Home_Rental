import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { useFeedback } from './ui/FeedbackProvider';
import PageHeader from './ui/PageHeader';
import EmptyState from './ui/EmptyState';
import Button from './ui/Button';
import Pagination from './ui/Pagination';
import { Plus, BadgePercent, TrendingUp, Users, CheckCircle2 } from 'lucide-react';
import { formatPrice } from '../utils/formatters';
import confetti from 'canvas-confetti';
import DealRecordCard from './deals/DealRecordCard';
import StaffPerformanceTable from './deals/StaffPerformanceTable';
import AddDealModal from './deals/AddDealModal';
import { apiRequest } from '../api/client';

const DEALS_PER_PAGE = 10;

export default function DealPipelineView() {
  const {
    deals,
    saveDeal,
    deleteDeal,
    properties,
    clients,
    staffList,
    user,
    usersList,
    fetchUsers,
    editStaff
  } = useApp();
  const isAdmin = user?.role === 'admin';
  const canConfirmDeal = isAdmin || user?.role === 'staff';
  const { toast, confirm } = useFeedback();
  const [showAddDeal, setShowAddDeal] = useState(false);
  const [editingDeal, setEditingDeal] = useState(null);
  const [activeTab, setActiveTab] = useState('deals');
  const [currentPage, setCurrentPage] = useState(1);
  const [staffPerformance, setStaffPerformance] = useState(null);
  const [isLoadingPerformance, setIsLoadingPerformance] = useState(false);
  const [performanceError, setPerformanceError] = useState('');

  const loadStaffPerformance = useCallback(async () => {
    const res = await apiRequest('/deals/staff-performance');
    if (!res?.success || !res.data) {
      throw new Error(res?.message || 'Could not load staff performance.');
    }
    return res.data;
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [deals.length, activeTab]);

  useEffect(() => {
    if (activeTab !== 'staff_report') return undefined;
    let isCurrent = true;
    setIsLoadingPerformance(true);
    setPerformanceError('');
    const reportPromise = isAdmin
      ? Promise.all([loadStaffPerformance(), fetchUsers()]).then(([report]) => report)
      : loadStaffPerformance();
    reportPromise
      .then(report => {
        if (isCurrent) setStaffPerformance(report);
      })
      .catch(err => {
        if (isCurrent) setPerformanceError(err.message || 'Could not load staff performance.');
      })
      .finally(() => {
        if (isCurrent) setIsLoadingPerformance(false);
      });
    return () => {
      isCurrent = false;
    };
  }, [activeTab, fetchUsers, isAdmin, loadStaffPerformance]);

  const handleSaveDeal = async dealPayload => {
    await saveDeal(dealPayload);
    setEditingDeal(null);
    toast.success('Deal confirmed and brokerage terms recorded.');
    try {
      confetti({ particleCount: 70, spread: 65, origin: { y: 0.6 } });
    } catch {
      // ignore confetti errors
    }
  };

  const handleDeleteDeal = async deal => {
    const ok = await confirm({
      title: 'Delete Closed Deal',
      description: 'Are you sure you want to permanently delete this closed deal? This action cannot be undone.',
      cancelLabel: 'Cancel',
      confirmLabel: 'Confirm Delete',
      tone: 'danger'
    });
    if (!ok) return;
    try {
      await deleteDeal(deal.id);
      toast.success('Closed deal deleted.');
    } catch (err) {
      toast.error(err.message || 'Could not delete the closed deal.');
    }
  };

  const handleSaveTarget = async (staffId, targetAmount, userId) => {
    try {
      const saved = await editStaff(staffId, { target_amount: targetAmount, user_id: userId });
      if (!saved) throw new Error('Could not update the staff target.');
      setStaffPerformance(await loadStaffPerformance());
      toast.success('Monthly brokerage target updated.');
    } catch (err) {
      toast.error(err.message || 'Could not update the staff target.');
    }
  };

  const totalClosedVolume = deals.reduce((sum, d) => sum + (Number(d.brokerage_amount) || 0), 0);

  const totalPages = Math.max(1, Math.ceil(deals.length / DEALS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedDeals = deals.slice((safePage - 1) * DEALS_PER_PAGE, safePage * DEALS_PER_PAGE);

  return (
    <div className="space-y-5 animate-ui-fade-in">
      <PageHeader
        title="Deals & Brokerage Commercials"
        badge={`${deals.length} Closed Deals`}
        badgeTone="success"
        description="Track client & owner commission splits, final rent terms, and staff deal attribution."
        actions={
          <div className="flex flex-col xs:flex-row items-stretch xs:items-center gap-2.5 w-full lg:w-auto">
            <div
              role="tablist"
              aria-label="Deals view mode"
              className="flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200 text-xs font-semibold"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'deals'}
                onClick={() => setActiveTab('deals')}
                className={`flex-1 xs:flex-initial px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'deals'
                    ? 'bg-white text-brand-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Deal Records
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'staff_report'}
                onClick={() => setActiveTab('staff_report')}
                className={`flex-1 xs:flex-initial px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'staff_report'
                    ? 'bg-white text-brand-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Staff Performance
              </button>
            </div>

            {canConfirmDeal && (
              <Button
                variant="primary"
                size="sm"
                icon={Plus}
                onClick={() => {
                  setEditingDeal(null);
                  setShowAddDeal(true);
                }}
              >
                Confirm New Deal
              </Button>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Expected Brokerage
            </span>
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1.5">
            {formatPrice(totalClosedVolume)}
          </div>
          <span className="text-xs text-slate-500">Sum of client & owner agreed fees</span>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Closed Deals
            </span>
            <div className="p-1.5 rounded-lg bg-brand-50 text-brand-600">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1.5">{deals.length} Deals</div>
          <span className="text-xs text-slate-500">Residential & Commercial rentals</span>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Active Deal Handlers
            </span>
            <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-brand-700 mt-1.5">
            {staffList.length} Team Members
          </div>
          <span className="text-xs text-slate-500">Visit & lineup tracking enabled</span>
        </div>
      </div>

      {activeTab === 'deals' ? (
        deals.length > 0 ? (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card overflow-hidden">
              <div className="px-4 sm:px-6 py-4 border-b border-slate-200 font-bold text-slate-800 text-sm flex items-center justify-between gap-2">
                <span>Confirmed Deals & Commercial Terms</span>
                <span className="text-xs font-medium text-slate-500">
                  {deals.length} {deals.length === 1 ? 'record' : 'records'}
                </span>
              </div>
              <div className="divide-y divide-slate-100">
                {paginatedDeals.map(deal => (
                  <DealRecordCard
                    key={deal.id}
                    deal={deal}
                    isAdmin={isAdmin}
                    onEdit={selectedDeal => {
                      setEditingDeal(selectedDeal);
                      setShowAddDeal(true);
                    }}
                    onDelete={handleDeleteDeal}
                  />
                ))}
              </div>
            </div>

            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={deals.length}
              pageSize={DEALS_PER_PAGE}
              onPageChange={setCurrentPage}
              itemLabel="deals"
            />
          </div>
        ) : (
          <EmptyState
            icon={BadgePercent}
            title="No closed deals recorded yet"
            description="Once a rental deal is finalized, log the agreed rent, brokerage split, and staff attribution here."
            actions={
              canConfirmDeal && (
              <Button
                variant="primary"
                size="sm"
                icon={Plus}
                onClick={() => {
                  setEditingDeal(null);
                  setShowAddDeal(true);
                }}
              >
                Confirm First Deal
              </Button>
              )
            }
          />
        )
      ) : (
        <div className="space-y-4">
          {performanceError && (
            <p role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {performanceError}
            </p>
          )}
          {isLoadingPerformance && !staffPerformance ? (
            <div className="p-6 text-center text-sm text-slate-500">Loading staff performance...</div>
          ) : (
            <StaffPerformanceTable
              staffStats={staffPerformance?.staff || []}
              agency={staffPerformance?.agency}
              isAdmin={isAdmin}
              staffUsers={usersList.filter(account => account.role === 'staff' && account.status === 'active')}
              onSaveTarget={handleSaveTarget}
            />
          )}
        </div>
      )}

      {canConfirmDeal && (
        <AddDealModal
          isOpen={showAddDeal}
          onClose={() => {
            setShowAddDeal(false);
            setEditingDeal(null);
          }}
          onSaveDeal={handleSaveDeal}
          properties={properties}
          clients={clients}
          staffList={staffList}
          user={user}
          initialDeal={editingDeal}
        />
      )}
    </div>
  );
}
