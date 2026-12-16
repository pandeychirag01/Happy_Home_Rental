import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useFeedback } from './ui/FeedbackProvider';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Badge from './ui/Badge';
import {
  Database,
  Download,
  Check,
  AlertCircle,
  User,
  Server,
  MapPin,
  CheckCircle2,
  XCircle,
  Edit3,
  Trash2,
  Plus,
  Save
} from 'lucide-react';
import { apiRequest, testBackendConnection } from '../api/client';

export default function SettingsModal() {
  const {
    isSettingsOpen,
    setIsSettingsOpen,
    isBackendConnected,
    loadFromBackend,
    user,
    localities,
    addLocality,
    editLocality,
    toggleLocality,
    deleteLocality,
    locationRequests,
    approveLocationRequest,
    rejectLocationRequest
  } = useApp();
  const { toast, confirm } = useFeedback();

  const [testResult, setTestResult] = useState(null);
  const [isTesting, setIsTesting] = useState(false);
  const [newLocality, setNewLocality] = useState('');
  const [editingLocalityId, setEditingLocalityId] = useState(null);
  const [editingLocalityName, setEditingLocalityName] = useState('');

  if (!isSettingsOpen) return null;

  const isAdmin = user?.role === 'admin';
  const pendingLocations = (locationRequests || []).filter(r => r.status === 'pending');

  const handleTestAndSync = async () => {
    setIsTesting(true);
    setTestResult(null);
    const res = await testBackendConnection();
    if (res.success) {
      await loadFromBackend();
      toast.success('Workspace synced with backend.');
    }
    setTestResult(res);
    setIsTesting(false);
  };

  const handleExportBackup = async () => {
    try {
      const res = await apiRequest('/backup');
      if (!res?.success || !res.data) return;
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `happy-home-rental-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('JSON backup exported.');
    } catch (err) {
      setTestResult({ success: false, message: err.message || 'Failed to export backup.' });
    }
  };

  const handleApproveLoc = async req => {
    try {
      await approveLocationRequest(req.id);
      toast.success(`Approved location "${req.name}".`);
    } catch (err) {
      toast.error(err.message || 'Failed to approve location.');
    }
  };

  const handleRejectLoc = async req => {
    try {
      await rejectLocationRequest(req.id);
      toast.info(`Rejected location "${req.name}".`);
    } catch (err) {
      toast.error(err.message || 'Failed to reject location.');
    }
  };

  const handleAddLocality = async event => {
    event.preventDefault();
    try {
      const added = await addLocality(newLocality);
      if (!added) throw new Error('Could not add the locality.');
      setNewLocality('');
      toast.success('Locality added.');
    } catch (err) {
      toast.error(err.message || 'Could not add the locality.');
    }
  };

  const handleSaveLocality = async id => {
    try {
      const saved = await editLocality(id, editingLocalityName);
      if (!saved) throw new Error('Could not update the locality.');
      setEditingLocalityId(null);
      toast.success('Locality updated.');
    } catch (err) {
      toast.error(err.message || 'Could not update the locality.');
    }
  };

  const handleDeleteLocality = async locality => {
    const confirmed = await confirm({
      title: 'Delete locality',
      description: `Delete "${locality.name}"? Localities linked to property or client records cannot be deleted.`,
      confirmLabel: 'Delete locality',
      tone: 'danger'
    });
    if (!confirmed) return;
    try {
      await deleteLocality(locality.id);
      toast.success(`Deleted "${locality.name}".`);
    } catch (err) {
      toast.error(err.message || 'Could not delete the locality.');
    }
  };

  const handleToggleLocality = async locality => {
    try {
      await toggleLocality(locality.id);
      toast.success(`${locality.name} ${locality.active ? 'disabled' : 'enabled'}.`);
    } catch (err) {
      toast.error(err.message || 'Could not update the locality status.');
    }
  };

  return (
    <Modal
      isOpen={isSettingsOpen}
      onClose={() => setIsSettingsOpen(false)}
      title="Workspace Settings"
      subtitle="Backend health, location approvals & data tools"
      icon={Server}
      iconBg="bg-brand-50 text-brand-600"
      size="xl"
      footer={
        <div className="flex justify-end">
          <Button variant="secondary" size="sm" onClick={() => setIsSettingsOpen(false)}>
            Done
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Backend Status */}
        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-4">
          <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-2 pb-3 border-b border-slate-200/80">
            <div className="flex items-center gap-2.5">
              <div
                className={`p-2 rounded-lg shrink-0 ${
                  isBackendConnected
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                <Database className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Node.js + Express + PostgreSQL
                </h3>
                <p className="text-[11px] text-slate-500">HttpOnly Cookie Auth & REST API</p>
              </div>
            </div>
            <Badge tone={isBackendConnected ? 'success' : 'warning'} dot className="w-fit">
              {isBackendConnected ? 'Live' : 'Disconnected'}
            </Badge>
          </div>

          {testResult && (
            <div
              role="status"
              className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                testResult.success
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border border-rose-200'
              }`}
            >
              {testResult.success ? (
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>{testResult.message}</span>
            </div>
          )}

          <Button
            variant="primary"
            size="md"
            loading={isTesting}
            onClick={handleTestAndSync}
            className="w-full"
          >
            {isTesting ? 'Checking Connection & Syncing...' : 'Refresh & Sync Data'}
          </Button>
        </div>

        {/* Active Profile */}
        <div className="pt-4 border-t border-slate-200">
          <h3 className="ui-section-heading mb-3 flex items-center gap-1.5">
            <User className="w-4 h-4 text-brand-600" />
            <span>Current Profile</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <span className="block text-slate-500 font-medium mb-1">Full Name</span>
              <div className="p-2.5 bg-slate-100 border border-slate-200 rounded-lg font-semibold text-slate-900">
                {user?.full_name || 'Staff User'}
              </div>
            </div>
            <div>
              <span className="block text-slate-500 font-medium mb-1">Assigned Role</span>
              <div className="p-2.5 bg-slate-100 border border-slate-200 rounded-lg font-semibold text-slate-900 flex items-center justify-between gap-2">
                <span>{isAdmin ? 'Agency Administrator' : 'Staff Agent'}</span>
                <Badge tone={isAdmin ? 'primary' : 'neutral'}>{user?.role || 'staff'}</Badge>
              </div>
            </div>
          </div>
        </div>

        {/* Admin-only Location Requests & Data Management */}
        {isAdmin && (
          <>
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="ui-section-heading flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-indigo-600" />
                  <span>Pending Location Requests</span>
                </h3>
                <Badge tone="indigo">{pendingLocations.length} Pending</Badge>
              </div>

              {pendingLocations.length > 0 ? (
                <div className="space-y-2">
                  {pendingLocations.map(req => (
                    <div
                      key={req.id}
                      className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex flex-col xs:flex-row xs:items-center justify-between gap-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900">{req.name}</div>
                        <div className="text-[11px] text-slate-500">
                          Requested by {req.requested_by} •{' '}
                          {new Date(req.created_at).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Button
                          variant="success"
                          size="xs"
                          icon={CheckCircle2}
                          onClick={() => handleApproveLoc(req)}
                        >
                          Approve
                        </Button>
                        <Button
                          variant="danger-outline"
                          size="xs"
                          icon={XCircle}
                          onClick={() => handleRejectLoc(req)}
                        >
                          Reject
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">No pending location requests from staff.</p>
              )}
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="ui-section-heading flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-brand-600" />
                  <span>Manage Localities</span>
                </h3>
                <Badge tone="neutral">{localities.length} Total</Badge>
              </div>
              <form onSubmit={handleAddLocality} className="flex gap-2">
                <input
                  aria-label="New locality name"
                  value={newLocality}
                  onChange={event => setNewLocality(event.target.value)}
                  placeholder="Add a locality"
                  className="ui-input flex-1"
                />
                <Button type="submit" variant="primary" size="sm" icon={Plus} disabled={!newLocality.trim()}>
                  Add
                </Button>
              </form>
              <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl">
                {localities.map(locality => (
                  <div key={locality.id} className="flex items-center gap-2 p-2.5">
                    {editingLocalityId === locality.id ? (
                      <input
                        aria-label={`Edit ${locality.name}`}
                        value={editingLocalityName}
                        onChange={event => setEditingLocalityName(event.target.value)}
                        className="ui-input flex-1"
                        autoFocus
                      />
                    ) : (
                      <span className="flex-1 text-xs font-semibold text-slate-800">{locality.name}</span>
                    )}
                    <Badge tone={locality.active ? 'success' : 'neutral'}>
                      {locality.active ? 'Active' : 'Inactive'}
                    </Badge>
                    {editingLocalityId === locality.id ? (
                      <Button
                        variant="success"
                        size="xs"
                        icon={Save}
                        onClick={() => handleSaveLocality(locality.id)}
                      >
                        Save
                      </Button>
                    ) : (
                      <Button
                        variant="secondary"
                        size="xs"
                        icon={Edit3}
                        onClick={() => {
                          setEditingLocalityId(locality.id);
                          setEditingLocalityName(locality.name);
                        }}
                      >
                        Edit
                      </Button>
                    )}
                    <Button
                      variant="secondary"
                      size="xs"
                      onClick={() => handleToggleLocality(locality)}
                    >
                      {locality.active ? 'Disable' : 'Enable'}
                    </Button>
                    <Button
                      variant="danger-outline"
                      size="xs"
                      icon={Trash2}
                      onClick={() => handleDeleteLocality(locality)}
                      aria-label={`Delete ${locality.name}`}
                    >
                      Delete
                    </Button>
                  </div>
                ))}
                {localities.length === 0 && (
                  <p className="p-3 text-xs text-slate-500">No localities configured.</p>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-3">
              <h3 className="ui-section-heading">Admin Data Management</h3>
              <Button
                variant="subtle"
                size="md"
                icon={Download}
                onClick={handleExportBackup}
                className="w-full sm:w-auto"
              >
                Export JSON Backup
              </Button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
