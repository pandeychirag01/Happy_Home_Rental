import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useFeedback } from './ui/FeedbackProvider';
import PageHeader from './ui/PageHeader';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Badge from './ui/Badge';
import EmptyState from './ui/EmptyState';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Mail,
  Phone,
  Search,
  AlertCircle,
  ShieldAlert,
  RefreshCw,
  KeyRound,
  Users,
  X
} from 'lucide-react';

function generateRandomTempPassword() {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `HH#${randomDigits}`;
}

export default function StaffAccountRequestsPanel() {
  const {
    staffAccountRequests,
    fetchStaffAccountRequests,
    approveStaffAccountRequest,
    rejectStaffAccountRequest,
    usersList,
    fetchUsers,
    adminResetUserPassword,
    updateUserStatus,
    deleteUserAccount,
    user
  } = useApp();
  const { toast, confirm } = useFeedback();

  const [panelTab, setPanelTab] = useState('requests');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [selectedRequest, setSelectedRequest] = useState(null);
  const [actionType, setActionType] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [tempPassword, setTempPassword] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [actionFeedback, setActionFeedback] = useState(null);

  const [resetTargetUser, setResetTargetUser] = useState(null);
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetFeedback, setResetFeedback] = useState(null);
  const [isResetting, setIsResetting] = useState(false);

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchUsers().catch(() => {});
    }
  }, [user?.role, fetchUsers]);

  if (user?.role !== 'admin') {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="Admin Authorization Required"
        description="Only Agency Administrators can review staff account requests, manage user status, and reset passwords."
      />
    );
  }

  const filteredRequests = (staffAccountRequests || []).filter(req => {
    if (statusFilter !== 'All' && req.status?.toLowerCase() !== statusFilter.toLowerCase()) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        req.full_name?.toLowerCase().includes(q) ||
        req.email?.toLowerCase().includes(q) ||
        req.phone?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const pendingCount = (staffAccountRequests || []).filter(
    r => r.status?.toLowerCase() === 'pending'
  ).length;

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([fetchStaffAccountRequests(), fetchUsers()]);
      toast.success('Staff requests & accounts refreshed.');
    } catch {
      toast.error('Failed to refresh data.');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleOpenAction = (req, type) => {
    setSelectedRequest(req);
    setActionType(type);
    setAdminNotes('');
    setRejectionReason('');
    setTempPassword(type === 'approve' ? generateRandomTempPassword() : '');
    setActionFeedback(null);
  };

  const handleExecuteAction = async e => {
    e.preventDefault();
    if (!selectedRequest || !actionType) return;
    setIsProcessing(true);
    setActionFeedback(null);

    try {
      const result =
        actionType === 'approve'
          ? await approveStaffAccountRequest(
              selectedRequest.id,
              adminNotes.trim(),
              tempPassword.trim()
            )
          : await rejectStaffAccountRequest(
              selectedRequest.id,
              rejectionReason.trim() || adminNotes.trim()
            );

      if (result.success) {
        toast.success(result.message || `Request ${actionType}d!`);
        await fetchUsers().catch(() => {});
        setSelectedRequest(null);
        setActionType(null);
        setIsProcessing(false);
        setActionFeedback(null);
      } else {
        setActionFeedback({
          type: 'error',
          message: result.message || `Failed to ${actionType} request.`
        });
        setIsProcessing(false);
      }
    } catch (err) {
      setActionFeedback({
        type: 'error',
        message: err.message || 'An unexpected error occurred.'
      });
      setIsProcessing(false);
    }
  };

  const handleAdminResetPassword = async e => {
    e.preventDefault();
    if (!resetTargetUser) return;
    setIsResetting(true);
    setResetFeedback(null);

    const res = await adminResetUserPassword(resetTargetUser.id, resetNewPassword.trim());
    setIsResetting(false);
    if (res.success) {
      toast.success(res.message || `Password reset for ${resetTargetUser.full_name}`);
      setResetTargetUser(null);
      setResetNewPassword('');
      setResetFeedback(null);
    } else {
      setResetFeedback({ type: 'error', message: res.message || 'Failed to reset password.' });
    }
  };

  const handleToggleUserStatus = async u => {
    const nextStatus = u.status === 'active' ? 'inactive' : 'active';
    const res = await updateUserStatus(u.id, nextStatus);
    if (res?.success) {
      toast.success(`${u.full_name} marked as ${nextStatus}.`);
    } else {
      toast.error(res?.message || 'Failed to update user status.');
    }
  };

  const handleDeleteUser = async u => {
    const confirmed = await confirm({
      title: 'Delete staff account',
      description: 'Are you sure you want to permanently delete this staff account?',
      confirmLabel: 'Delete Account',
      tone: 'danger'
    });
    if (!confirmed) return;

    const result = await deleteUserAccount(u.id);
    if (result?.success) {
      toast.success(`${u.full_name}'s account was permanently deleted. Existing records were preserved.`);
    } else {
      toast.error(result?.message || 'Failed to delete staff account.');
    }
  };

  return (
    <div className="space-y-5 animate-ui-fade-in">
      <PageHeader
        title="Staff & Access Control"
        badge={pendingCount > 0 ? `${pendingCount} Pending` : `${usersList.length} Accounts`}
        badgeTone={pendingCount > 0 ? 'warning' : 'primary'}
        description="Approve new staff requests, toggle account status, and perform administrator password resets."
        actions={
          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
            <div
              role="tablist"
              aria-label="Access control sections"
              className="flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200 text-xs font-semibold flex-1 xs:flex-initial"
            >
              <button
                type="button"
                role="tab"
                aria-selected={panelTab === 'requests'}
                onClick={() => setPanelTab('requests')}
                className={`flex-1 xs:flex-initial px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  panelTab === 'requests' ? 'bg-white text-brand-700 shadow-xs' : 'text-slate-600'
                }`}
              >
                Requests ({pendingCount})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={panelTab === 'users'}
                onClick={() => setPanelTab('users')}
                className={`flex-1 xs:flex-initial px-3 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  panelTab === 'users' ? 'bg-white text-brand-700 shadow-xs' : 'text-slate-600'
                }`}
              >
                Team Accounts ({usersList.length})
              </button>
            </div>

            <Button
              variant="secondary"
              size="sm"
              icon={RefreshCw}
              loading={isRefreshing}
              onClick={handleRefresh}
            >
              Refresh
            </Button>
          </div>
        }
      />

      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card overflow-hidden">
        {panelTab === 'requests' ? (
          <>
            <div className="p-4 border-b border-slate-100 bg-slate-50/70 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 md:pb-0">
                {['All', 'Pending', 'Approved', 'Rejected'].map(st => {
                  const isActive = statusFilter.toLowerCase() === st.toLowerCase();
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap min-h-[34px] ${
                        isActive
                          ? 'bg-brand-600 text-white shadow-xs'
                          : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {st}
                      {st === 'Pending' && pendingCount > 0 && (
                        <span
                          className={`ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                            isActive ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {pendingCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full md:w-72">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  aria-label="Search staff requests"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search by name, email, phone..."
                  className="ui-input pl-8 pr-8 py-1.5"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {filteredRequests.length > 0 ? (
              <>
                {/* Mobile Cards (< md) */}
                <div className="md:hidden divide-y divide-slate-100">
                  {filteredRequests.map(req => {
                    const st = (req.status || 'pending').toLowerCase();
                    const isPending = st === 'pending';
                    const isApproved = st === 'approved';
                    return (
                      <div key={req.id} className="p-4 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-900 text-sm">{req.full_name}</div>
                            <div className="text-xs text-slate-600">{req.email}</div>
                            <div className="text-xs font-mono text-slate-500 mt-0.5">
                              {req.phone || 'N/A'}
                            </div>
                          </div>
                          <Badge tone={isPending ? 'warning' : isApproved ? 'success' : 'danger'}>
                            {req.status}
                          </Badge>
                        </div>

                        {req.reason && (
                          <p className="text-xs text-slate-600 italic bg-slate-50 p-2 rounded-lg">
                            "{req.reason}"
                          </p>
                        )}

                        {isPending && (
                          <div className="flex items-center gap-2 pt-1">
                            <Button
                              variant="success"
                              size="xs"
                              icon={CheckCircle2}
                              onClick={() => handleOpenAction(req, 'approve')}
                              className="flex-1"
                            >
                              Approve
                            </Button>
                            <Button
                              variant="danger-outline"
                              size="xs"
                              icon={XCircle}
                              onClick={() => handleOpenAction(req, 'reject')}
                              className="flex-1"
                            >
                              Reject
                            </Button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Table (>= md) */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-700">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                      <tr>
                        <th className="px-4 py-3.5">Name</th>
                        <th className="px-4 py-3.5">Email</th>
                        <th className="px-4 py-3.5">Phone</th>
                        <th className="px-4 py-3.5">Request Date</th>
                        <th className="px-4 py-3.5">Status</th>
                        <th className="px-4 py-3.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredRequests.map(req => {
                        const st = (req.status || 'pending').toLowerCase();
                        const isPending = st === 'pending';
                        const isApproved = st === 'approved';
                        return (
                          <tr key={req.id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="px-4 py-3.5">
                              <div className="font-bold text-slate-900 text-sm">{req.full_name}</div>
                              {req.reason && (
                                <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1 italic max-w-xs">
                                  "{req.reason}"
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3.5 font-medium text-slate-800">
                              <div className="flex items-center gap-1.5">
                                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span>{req.email}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3.5 font-mono text-slate-700">
                              <div className="flex items-center gap-1.5">
                                <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span>{req.phone || 'N/A'}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3.5 text-slate-500 whitespace-nowrap">
                              {req.created_at
                                ? new Date(req.created_at).toLocaleDateString('en-GB', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric'
                                  })
                                : 'Recently'}
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              <Badge tone={isPending ? 'warning' : isApproved ? 'success' : 'danger'}>
                                {req.status}
                              </Badge>
                            </td>
                            <td className="px-4 py-3.5 text-right whitespace-nowrap">
                              {isPending ? (
                                <div className="flex items-center justify-end gap-1.5">
                                  <Button
                                    variant="success"
                                    size="xs"
                                    icon={CheckCircle2}
                                    onClick={() => handleOpenAction(req, 'approve')}
                                  >
                                    Approve
                                  </Button>
                                  <Button
                                    variant="danger-outline"
                                    size="xs"
                                    icon={XCircle}
                                    onClick={() => handleOpenAction(req, 'reject')}
                                  >
                                    Reject
                                  </Button>
                                </div>
                              ) : (
                                <span className="text-[11px] text-slate-500 italic">
                                  {isApproved ? 'Account Activated' : 'Rejected'}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <div className="p-10 text-center text-slate-500">
                <Clock className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="font-semibold text-slate-700 text-sm">
                  No staff requests matching "{statusFilter}"
                </p>
              </div>
            )}
          </>
        ) : usersList.length > 0 ? (
          <>
            {/* Mobile Cards (< md) */}
            <div className="md:hidden divide-y divide-slate-100">
              {usersList.map(u => (
                <div key={u.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-slate-900 truncate">{u.full_name}</div>
                      <div className="text-xs text-slate-600 truncate">{u.email}</div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Badge tone={u.role === 'admin' ? 'primary' : 'neutral'}>{u.role}</Badge>
                      <Badge tone={u.status === 'active' ? 'success' : 'danger'}>{u.status}</Badge>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="secondary"
                      size="xs"
                      icon={KeyRound}
                      onClick={() => {
                        setResetTargetUser(u);
                        setResetNewPassword(generateRandomTempPassword());
                        setResetFeedback(null);
                      }}
                      className="flex-1 min-w-0 px-1 text-[10px] sm:px-2.5 sm:text-xs"
                    >
                      Reset Password
                    </Button>
                    {u.role === 'staff' && u.id !== user.id && (
                      <Button
                        variant={u.status === 'active' ? 'danger-outline' : 'success'}
                        size="xs"
                        onClick={() => handleToggleUserStatus(u)}
                        className="flex-1 min-w-0 px-1 text-[10px] sm:px-2.5 sm:text-xs"
                      >
                        {u.status === 'active' ? 'Deactivate' : 'Activate'}
                      </Button>
                    )}
                    {u.role === 'staff' && u.id !== user.id && (
                      <Button
                        variant="danger"
                        size="xs"
                        onClick={() => handleDeleteUser(u)}
                        className="flex-1 min-w-0 px-1 text-[10px] sm:px-2.5 sm:text-xs"
                      >
                        Delete
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table (>= md) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-4 py-3.5">User</th>
                    <th className="px-4 py-3.5">Email</th>
                    <th className="px-4 py-3.5">Role</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5 text-right">Admin Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {usersList.map(u => (
                    <tr key={u.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5 font-bold text-slate-900">{u.full_name}</td>
                      <td className="px-4 py-3.5 font-medium text-slate-700">{u.email}</td>
                      <td className="px-4 py-3.5">
                        <Badge tone={u.role === 'admin' ? 'primary' : 'neutral'}>
                          {u.role}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge tone={u.status === 'active' ? 'success' : 'danger'}>
                          {u.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="secondary"
                            size="xs"
                            icon={KeyRound}
                            onClick={() => {
                              setResetTargetUser(u);
                              setResetNewPassword(generateRandomTempPassword());
                              setResetFeedback(null);
                            }}
                          >
                            Reset Password
                          </Button>
                          {u.role === 'staff' && u.id !== user.id && (
                            <Button
                              variant={u.status === 'active' ? 'danger-outline' : 'success'}
                              size="xs"
                              onClick={() => handleToggleUserStatus(u)}
                            >
                              {u.status === 'active' ? 'Deactivate' : 'Activate'}
                            </Button>
                          )}
                          {u.role === 'staff' && u.id !== user.id && (
                            <Button
                              variant="danger"
                              size="xs"
                              onClick={() => handleDeleteUser(u)}
                            >
                              Delete
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="p-10 text-center text-slate-500">
            <Users className="w-8 h-8 mx-auto mb-2 text-slate-300" />
            <p className="font-semibold text-slate-700 text-sm">No user accounts loaded.</p>
          </div>
        )}
      </div>

      {/* Approve / Reject Modal */}
      <Modal
        isOpen={Boolean(selectedRequest && actionType)}
        onClose={() => {
          if (!isProcessing) {
            setSelectedRequest(null);
            setActionType(null);
          }
        }}
        title={
          actionType === 'approve' ? 'Approve Staff Account Request' : 'Reject Staff Request'
        }
        subtitle={
          selectedRequest ? `${selectedRequest.full_name} (${selectedRequest.email})` : ''
        }
        icon={actionType === 'approve' ? CheckCircle2 : XCircle}
        iconBg={
          actionType === 'approve'
            ? 'bg-emerald-100 text-emerald-700'
            : 'bg-rose-100 text-rose-700'
        }
        size="md"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={isProcessing}
              onClick={() => {
                setSelectedRequest(null);
                setActionType(null);
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="staff-action-form"
              variant={actionType === 'approve' ? 'success' : 'danger'}
              size="sm"
              loading={isProcessing}
            >
              {actionType === 'approve' ? 'Confirm Approval' : 'Confirm Rejection'}
            </Button>
          </div>
        }
      >
        <form id="staff-action-form" onSubmit={handleExecuteAction} className="space-y-4">
          {actionFeedback && (
            <div
              role="alert"
              className="p-3 rounded-xl flex items-start gap-2 text-xs bg-rose-50 text-rose-800 border border-rose-200"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{actionFeedback.message}</span>
            </div>
          )}

          {actionType === 'approve' ? (
            <div>
              <label htmlFor="approve-temp-pw" className="ui-label">
                Set Initial Password (min 8 chars) <span className="text-rose-500">*</span>
              </label>
              <input
                id="approve-temp-pw"
                type="text"
                required
                minLength={8}
                value={tempPassword}
                onChange={e => setTempPassword(e.target.value)}
                className="ui-input font-mono"
              />
              <span className="text-[11px] text-slate-500 mt-1.5 block">
                Share this temporary password securely with the staff member. They can change it in their Profile modal.
              </span>
            </div>
          ) : (
            <div>
              <label htmlFor="reject-reason" className="ui-label">
                Rejection Reason (Optional)
              </label>
              <textarea
                id="reject-reason"
                rows={2}
                value={rejectionReason}
                onChange={e => setRejectionReason(e.target.value)}
                className="ui-textarea"
              />
            </div>
          )}

          <div>
            <label htmlFor="staff-admin-notes" className="ui-label">
              Admin Notes (Optional)
            </label>
            <input
              id="staff-admin-notes"
              type="text"
              value={adminNotes}
              onChange={e => setAdminNotes(e.target.value)}
              className="ui-input"
            />
          </div>
        </form>
      </Modal>

      {/* Admin Password Reset Modal */}
      <Modal
        isOpen={Boolean(resetTargetUser)}
        onClose={() => {
          if (!isResetting) setResetTargetUser(null);
        }}
        title="Admin Password Reset"
        subtitle={
          resetTargetUser ? `${resetTargetUser.full_name} (${resetTargetUser.email})` : ''
        }
        icon={KeyRound}
        iconBg="bg-brand-600 text-white"
        size="md"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={isResetting}
              onClick={() => setResetTargetUser(null)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="admin-reset-pw-form"
              variant="primary"
              size="sm"
              loading={isResetting}
            >
              Set New Password
            </Button>
          </div>
        }
      >
        <form id="admin-reset-pw-form" onSubmit={handleAdminResetPassword} className="space-y-4">
          {resetFeedback && (
            <div
              role="alert"
              className="p-3 rounded-xl flex items-start gap-2 text-xs bg-rose-50 text-rose-800 border border-rose-200"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{resetFeedback.message}</span>
            </div>
          )}

          <div>
            <label htmlFor="admin-new-pw" className="ui-label">
              New Temporary Password (min 8 chars) <span className="text-rose-500">*</span>
            </label>
            <input
              id="admin-new-pw"
              type="text"
              required
              minLength={8}
              value={resetNewPassword}
              onChange={e => setResetNewPassword(e.target.value)}
              className="ui-input font-mono"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
