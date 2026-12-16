import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useFeedback } from './ui/FeedbackProvider';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Badge from './ui/Badge';
import { Lock, AlertCircle, CheckCircle2, KeyRound, LogOut, User } from 'lucide-react';

export default function AuthModal({ isOpen, onClose }) {
  const { user, changeOwnPassword, logout } = useApp();
  const { toast } = useFeedback();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  if (!isOpen || !user) return null;

  const handlePasswordChange = async e => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (newPassword.length < 8) {
      setErrorMessage('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('New password and confirmation do not match.');
      return;
    }

    setIsLoading(true);
    const result = await changeOwnPassword(currentPassword, newPassword);
    setIsLoading(false);

    if (result?.success) {
      const msg = result.message || 'Password updated successfully.';
      setSuccessMessage(msg);
      toast.success(msg);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } else {
      setErrorMessage(result?.message || 'Failed to update password.');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={user.full_name}
      subtitle={user.email}
      icon={User}
      iconBg="bg-brand-600 text-white"
      size="md"
      footer={
        <Button
          variant="danger-outline"
          size="sm"
          icon={LogOut}
          onClick={() => {
            onClose();
            logout();
          }}
          className="w-full"
        >
          Sign Out
        </Button>
      }
    >
      <div className="space-y-5">
        <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
          <span className="text-slate-600 font-medium">Assigned Role</span>
          <Badge tone={user.role === 'admin' ? 'primary' : 'neutral'}>
            {user.role === 'admin' ? 'Agency Administrator' : 'Staff Agent'}
          </Badge>
        </div>

        <form onSubmit={handlePasswordChange} className="space-y-3.5 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
            <KeyRound className="w-4 h-4 text-brand-600" />
            <span>Change Your Password</span>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-start gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              <span>{successMessage}</span>
            </div>
          )}

          <div>
            <label htmlFor="auth-current-pw" className="ui-label">
              Current Password <span className="text-rose-500">*</span>
            </label>
            <div className="relative flex items-center">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                id="auth-current-pw"
                type="password"
                required
                value={currentPassword}
                onChange={e => setCurrentPassword(e.target.value)}
                className="ui-input pl-9"
              />
            </div>
          </div>

          <div>
            <label htmlFor="auth-new-pw" className="ui-label">
              New Password (min 8 chars) <span className="text-rose-500">*</span>
            </label>
            <div className="relative flex items-center">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                id="auth-new-pw"
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                className="ui-input pl-9"
              />
            </div>
          </div>

          <div>
            <label htmlFor="auth-confirm-pw" className="ui-label">
              Confirm New Password <span className="text-rose-500">*</span>
            </label>
            <div className="relative flex items-center">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                id="auth-confirm-pw"
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="ui-input pl-9"
              />
            </div>
          </div>

          <Button type="submit" variant="primary" size="md" loading={isLoading} className="w-full">
            {isLoading ? 'Updating Password...' : 'Update Password'}
          </Button>
        </form>
      </div>
    </Modal>
  );
}
