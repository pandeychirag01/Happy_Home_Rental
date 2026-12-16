import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useFeedback } from './ui/FeedbackProvider';
import Modal from './ui/Modal';
import Button from './ui/Button';
import { UserPlus, AlertCircle } from 'lucide-react';
import LocalitySelect from './LocalitySelect';
import {
  DEFAULT_BHK_OPTIONS,
  DEFAULT_CLIENT_STATUSES,
  DEFAULT_FURNISHING_OPTIONS,
  DEFAULT_TENANT_CATEGORIES
} from '../constants/dropdownData';

const INITIAL_CLIENT_FORM = {
  name: '',
  phone: '',
  email: '',
  category: 'Family',
  budget_max: '',
  bhk_required: '2 BHK',
  preferred_location: '',
  furnishing_preference: 'Semi-Furnished',
  move_in_date: 'Within 2 Weeks',
  status: 'Active Lead',
  notes: ''
};

export default function ClientModal() {
  const {
    clientModalData,
    setClientModalData,
    saveClient,
    user,
    usersList,
    fetchUsers
  } = useApp();
  const { toast } = useFeedback();
  const isEdit = Boolean(clientModalData && clientModalData.id);
  const isAdmin = user?.role === 'admin';
  const activeStaff = usersList.filter(u => u.role === 'staff' && u.status === 'active');

  const [formData, setFormData] = useState(INITIAL_CLIENT_FORM);
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (clientModalData && clientModalData.id) {
      setFormData({
        ...INITIAL_CLIENT_FORM,
        ...clientModalData,
        owner_user_id: clientModalData.owner_user_id || ''
      });
    } else {
      setFormData({ ...INITIAL_CLIENT_FORM, owner_user_id: '' });
    }
    setError('');
  }, [clientModalData]);

  useEffect(() => {
    if (clientModalData && isAdmin) {
      fetchUsers().catch(err => {
        setError(err.message || 'Could not load staff accounts for client assignment.');
      });
    }
  }, [clientModalData, fetchUsers, isAdmin]);

  if (!clientModalData) return null;

  const handleSubmit = async e => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    setError('');
    setIsSaving(true);
    try {
      await saveClient({
        ...formData,
        budget_max: formData.budget_max ? Number(formData.budget_max) : null
      });
      toast.success(isEdit ? 'Client requirement updated.' : 'New client lead added.');
      setClientModalData(null);
    } catch (err) {
      setError(err.message || 'Failed to save client.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(clientModalData)}
      onClose={() => !isSaving && setClientModalData(null)}
      title={isEdit ? 'Edit Client Requirement' : 'Add New Client Lead'}
      subtitle="Track budget, BHK, and preferred localities for automatic inventory matching"
      icon={UserPlus}
      iconBg="bg-brand-50 text-brand-600"
      size="lg"
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={isSaving}
            onClick={() => setClientModalData(null)}
          >
            Cancel
          </Button>
          <Button type="submit" form="client-modal-form" variant="primary" size="sm" loading={isSaving}>
            {isSaving ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Lead'}
          </Button>
        </div>
      }
    >
      <form id="client-modal-form" onSubmit={handleSubmit} className="space-y-4">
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
          <label htmlFor="client-name" className="ui-label">
            Client Full Name <span className="text-rose-500">*</span>
          </label>
          <input
            id="client-name"
            type="text"
            required
            value={formData.name}
            onChange={e => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Ramesh Kumar"
            className="ui-input"
          />
        </div>

        {isAdmin && (
          <div>
            <label htmlFor="client-owner" className="ui-label">
              Assigned Staff
            </label>
            <select
              id="client-owner"
              value={formData.owner_user_id || ''}
              onChange={e => setFormData({ ...formData, owner_user_id: e.target.value || null })}
              className="ui-select"
            >
              <option value="">Unassigned (Admin only)</option>
              {formData.owner_user_id &&
                !activeStaff.some(staff => staff.id === formData.owner_user_id) && (
                  <option value={formData.owner_user_id}>
                    {clientModalData?.owner_name || 'Current inactive or deleted staff account'}
                  </option>
                )}
              {activeStaff.map(staff => (
                <option key={staff.id} value={staff.id}>
                  {staff.full_name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="client-phone" className="ui-label">
              Phone Number
            </label>
            <input
              id="client-phone"
              type="tel"
              value={formData.phone}
              onChange={e => setFormData({ ...formData, phone: e.target.value })}
              placeholder="+91 98XXX XXXXX"
              className="ui-input font-mono"
            />
          </div>
          <div>
            <label htmlFor="client-category" className="ui-label">
              Tenant Category
            </label>
            <select
              id="client-category"
              value={formData.category}
              onChange={e => setFormData({ ...formData, category: e.target.value })}
              className="ui-select"
            >
              {DEFAULT_TENANT_CATEGORIES.map(cat => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="client-budget" className="ui-label">
              Max Budget (₹/mo)
            </label>
            <input
              id="client-budget"
              type="number"
              min="0"
              value={formData.budget_max}
              onChange={e => setFormData({ ...formData, budget_max: e.target.value })}
              placeholder="e.g. 30000"
              className="ui-input"
            />
          </div>
          <div>
            <label htmlFor="client-bhk" className="ui-label">
              BHK Requirement
            </label>
            <select
              id="client-bhk"
              value={formData.bhk_required}
              onChange={e => setFormData({ ...formData, bhk_required: e.target.value })}
              className="ui-select"
            >
              {DEFAULT_BHK_OPTIONS.map(opt => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="ui-label">Preferred Localities (Searchable Multi-Select)</label>
          <LocalitySelect
            isMulti={true}
            value={formData.preferred_location}
            onChange={val =>
              setFormData({
                ...formData,
                preferred_location: Array.isArray(val) ? val.join(', ') : val
              })
            }
            placeholder="Search and select preferred localities..."
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label htmlFor="client-furnishing" className="ui-label">
              Furnishing Preference
            </label>
            <select
              id="client-furnishing"
              value={formData.furnishing_preference || 'Semi-Furnished'}
              onChange={e => setFormData({ ...formData, furnishing_preference: e.target.value })}
              className="ui-select"
            >
              {DEFAULT_FURNISHING_OPTIONS.map(opt => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="client-movein" className="ui-label">
              Move-in Timeline
            </label>
            <input
              id="client-movein"
              type="text"
              value={formData.move_in_date}
              onChange={e => setFormData({ ...formData, move_in_date: e.target.value })}
              placeholder="Immediate / 2 weeks"
              className="ui-input"
            />
          </div>
          <div>
            <label htmlFor="client-status" className="ui-label">
              Lead Stage
            </label>
            <select
              id="client-status"
              value={formData.status}
              onChange={e => setFormData({ ...formData, status: e.target.value })}
              className="ui-select"
            >
              {DEFAULT_CLIENT_STATUSES.map(st => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="client-notes" className="ui-label">
            Notes & Specific Requests
          </label>
          <textarea
            id="client-notes"
            value={formData.notes}
            onChange={e => setFormData({ ...formData, notes: e.target.value })}
            placeholder="Vegetarian only, parking for 2 cars, lift mandatory, etc."
            rows={2}
            className="ui-textarea"
          />
        </div>
      </form>
    </Modal>
  );
}
