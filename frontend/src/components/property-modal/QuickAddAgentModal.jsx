import React, { useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { Briefcase, AlertCircle } from 'lucide-react';

const INITIAL_AGENT = {
  name: '',
  phone: '',
  agency: '',
  commission_terms: '50:50 Commission split',
  notes: ''
};

export default function QuickAddAgentModal({ isOpen, onClose, onAddAgent }) {
  const [form, setForm] = useState(INITIAL_AGENT);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setError('');
    setIsSaving(true);
    try {
      await onAddAgent(form);
      setForm(INITIAL_AGENT);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save agent.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isSaving && onClose()}
      title="Add New Agent / Broker"
      subtitle="Save co-broker contact & commission split terms"
      icon={Briefcase}
      iconBg="bg-brand-50 text-brand-600"
      size="md"
      zIndex="z-[60]"
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button variant="secondary" size="sm" disabled={isSaving} onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="quick-add-agent-form" variant="primary" size="sm" loading={isSaving}>
            {isSaving ? 'Saving...' : 'Save & Select Agent'}
          </Button>
        </div>
      }
    >
      <form id="quick-add-agent-form" onSubmit={handleSubmit} className="space-y-3.5">
        {error && (
          <div
            role="alert"
            className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label htmlFor="agent-full-name" className="ui-label">
            Agent Full Name <span className="text-rose-500">*</span>
          </label>
          <input
            id="agent-full-name"
            type="text"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Ramesh Verma"
            className="ui-input"
            required
          />
        </div>

        <div>
          <label htmlFor="agent-phone" className="ui-label">
            Phone Number <span className="text-rose-500">*</span>
          </label>
          <input
            id="agent-phone"
            type="tel"
            value={form.phone}
            onChange={e => setForm({ ...form, phone: e.target.value })}
            placeholder="+91 98XXX XXXXX"
            className="ui-input font-mono"
            required
          />
        </div>

        <div>
          <label htmlFor="agent-agency" className="ui-label">
            Agency / Brokerage Firm Name
          </label>
          <input
            id="agent-agency"
            type="text"
            value={form.agency}
            onChange={e => setForm({ ...form, agency: e.target.value })}
            placeholder="e.g. City Prime Realtors"
            className="ui-input"
          />
        </div>

        <div>
          <label htmlFor="agent-commission" className="ui-label">
            Default Commission / Split Terms
          </label>
          <input
            id="agent-commission"
            type="text"
            value={form.commission_terms}
            onChange={e => setForm({ ...form, commission_terms: e.target.value })}
            className="ui-input"
          />
        </div>

        <div>
          <label htmlFor="agent-notes" className="ui-label">
            Internal Notes
          </label>
          <textarea
            id="agent-notes"
            value={form.notes}
            onChange={e => setForm({ ...form, notes: e.target.value })}
            rows={2}
            className="ui-textarea"
          />
        </div>
      </form>
    </Modal>
  );
}
