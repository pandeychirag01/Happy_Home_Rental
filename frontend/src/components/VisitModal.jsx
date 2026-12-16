import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useFeedback } from './ui/FeedbackProvider';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Badge from './ui/Badge';
import {
  CalendarClock,
  MessageCircle,
  UserCheck,
  Building2,
  Send,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export default function VisitModal() {
  const { visitModalData, setVisitModalData, saveVisit, properties, clients, staffList, user } =
    useApp();
  const { toast } = useFeedback();

  const isEdit = Boolean(visitModalData && visitModalData.id);

  const [formData, setFormData] = useState({
    property_id: '',
    property_code: '',
    property_location: '',
    owner_name: '',
    owner_phone: '',
    client_id: '',
    client_name: '',
    client_phone: '',
    client_profession: '',
    client_category: 'Family',
    client_budget: '',
    client_requirement: '',
    visiting_staff_name: '',
    visiting_staff_phone: '',
    visit_date: 'Today at 5:00 PM',
    status: 'Scheduled',
    notes: '',
    owner_notified: false
  });

  const [showWhatsAppPreview, setShowWhatsAppPreview] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (visitModalData) {
      const firstAvailableProp =
        properties.find(p => (p.status || '').toLowerCase() !== 'rented') || {};
      const defaultProp =
        properties.find(p => p.id === visitModalData.property_id) || firstAvailableProp;
      const defaultClient = clients.find(c => c.name === visitModalData.client_name) || {};
      const defaultStaff = staffList[0] || {
        name: user?.full_name || 'Staff Agent',
        phone: user?.phone || ''
      };

      setFormData({
        property_id: visitModalData.property_id || defaultProp.id || '',
        property_code: visitModalData.property_code || defaultProp.property_code || '',
        property_location: visitModalData.property_location || defaultProp.location || '',
        owner_name: visitModalData.owner_name || defaultProp.owner_name || '',
        owner_phone: visitModalData.owner_phone || defaultProp.owner_contact || '',
        client_id: visitModalData.client_id || defaultClient.id || '',
        client_name: visitModalData.client_name || defaultClient.name || '',
        client_phone: visitModalData.client_phone || defaultClient.phone || '',
        client_profession: visitModalData.client_profession || defaultClient.profession || '',
        client_category: visitModalData.client_category || defaultClient.category || 'Family',
        client_budget:
          visitModalData.client_budget ||
          (defaultClient.budget_max ? `₹${Number(defaultClient.budget_max).toLocaleString('en-IN')}` : ''),
        client_requirement:
          visitModalData.client_requirement ||
          (defaultClient.bhk_required ? `${defaultClient.bhk_required} BHK` : ''),
        visiting_staff_name: visitModalData.visiting_staff_name || defaultStaff.name,
        visiting_staff_phone: visitModalData.visiting_staff_phone || defaultStaff.phone,
        visit_date: visitModalData.visit_date || 'Today at 5:00 PM',
        status: visitModalData.status || 'Scheduled',
        notes: visitModalData.notes || '',
        owner_notified: Boolean(visitModalData.owner_notified),
        id: visitModalData.id
      });
      setError('');
    }
  }, [visitModalData, properties, clients, staffList, user]);

  if (!visitModalData) return null;

  const handlePropertyChange = propId => {
    const selected = properties.find(p => p.id === propId);
    if (selected) {
      setFormData(prev => ({
        ...prev,
        property_id: selected.id,
        property_code: selected.property_code,
        property_location: selected.location,
        owner_name: selected.owner_name || '',
        owner_phone: selected.owner_contact || ''
      }));
    }
  };

  const handleClientSelect = clientId => {
    const selected = clients.find(c => c.id === clientId);
    if (selected) {
      setFormData(prev => ({
        ...prev,
        client_id: selected.id,
        client_name: selected.name,
        client_phone: selected.phone || '',
        client_profession: selected.profession || '',
        client_category: selected.category || 'Family',
        client_budget: selected.budget_max ? `₹${Number(selected.budget_max).toLocaleString('en-IN')}` : '',
        client_requirement: selected.bhk_required ? `${selected.bhk_required} BHK` : ''
      }));
    }
  };

  const handleStaffSelect = staffName => {
    const selected = staffList.find(s => s.name === staffName);
    if (selected) {
      setFormData(prev => ({
        ...prev,
        visiting_staff_name: selected.name,
        visiting_staff_phone: selected.phone
      }));
    } else {
      setFormData(prev => ({ ...prev, visiting_staff_name: staffName }));
    }
  };

  const buildOwnerVisitTemplate = () => {
    const curProp = properties.find(p => p.id === formData.property_id) || {};
    const bldUnit = curProp.unit_number ? `(${curProp.unit_number})` : '';
    const bldSociety = curProp.society_name ? `${curProp.society_name}, ` : '';

    return `Namaste ${formData.owner_name || 'Sir'},

*HAPPY HOME RENTAL* ki taraf se aapki property ke liye client visit schedule ki ja rahi hai:

🏡 *Property Details:*
• Ref ID: *${formData.property_code || curProp.property_code || 'PROP'}*
• Unit: ${bldSociety}${formData.property_location} ${bldUnit}
• Monthly Rent: ${formatCurrency(curProp.monthly_rent)}

👤 *Client Profile:*
• Name: *${formData.client_name || 'Prospective Tenant'}*
• Profession: ${formData.client_profession || 'Corporate / Business'}
• Category: ${formData.client_category || 'Family'}
• Requirement: ${formData.client_requirement || 'Residential'} (Budget: ${formData.client_budget || 'Matches Rent'})

📅 *Scheduled Visit Time:*
• *${formData.visit_date}*

🤝 *Visiting Team (Accompanying Staff):*
• Executive: *${formData.visiting_staff_name || 'Happy Home Representative'}*
• Contact Number: *${formData.visiting_staff_phone || 'Contact Office'}*

Kripya property ke keys / caretaker availability confirm kar dijiye.

Dhanyawaad,
*HAPPY HOME RENTAL*
_Professional Real Estate Rental Management_`;
  };

  const handleCopyTemplate = () => {
    navigator.clipboard.writeText(buildOwnerVisitTemplate());
    setCopied(true);
    toast.success('Owner visit confirmation template copied.');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendToOwnerWhatsApp = () => {
    let cleanPhone = (formData.owner_phone || '').replace(/[^0-9]/g, '');
    if (cleanPhone.length === 10) cleanPhone = '91' + cleanPhone;
    const message = encodeURIComponent(buildOwnerVisitTemplate());
    const url = cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${message}`
      : `https://wa.me/?text=${message}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    setFormData(prev => ({ ...prev, owner_notified: true }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!formData.client_name.trim() || !formData.property_id) {
      setError('Please select both a property and a client.');
      return;
    }
    setError('');
    setIsSaving(true);
    try {
      await saveVisit({
        ...formData,
        staff_assigned: formData.visiting_staff_name
      });
      toast.success(isEdit ? 'Visit record updated.' : 'Site visit scheduled.');
      setVisitModalData(null);
    } catch (err) {
      setError(err.message || 'Failed to save visit.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(visitModalData)}
      onClose={() => !isSaving && setVisitModalData(null)}
      title={isEdit ? 'Edit Site Visit & Owner Confirmation' : 'Schedule Client Site Visit'}
      subtitle="Send visit notification to owner with client profile & accompanying executive"
      icon={CalendarClock}
      iconBg="bg-indigo-600 text-white"
      size="2xl"
      footer={
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            icon={MessageCircle}
            onClick={handleSendToOwnerWhatsApp}
            className="text-emerald-700 border-emerald-300 bg-emerald-50 hover:bg-emerald-100"
          >
            WhatsApp Owner Confirmation
          </Button>
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={isSaving}
              onClick={() => setVisitModalData(null)}
            >
              Cancel
            </Button>
            <Button type="submit" form="visit-modal-form" variant="primary" size="sm" loading={isSaving}>
              {isSaving ? 'Saving...' : isEdit ? 'Update Visit' : 'Save Visit'}
            </Button>
          </div>
        </div>
      }
    >
      <form id="visit-modal-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div
            role="alert"
            className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="p-4 bg-slate-50/80 rounded-xl border border-slate-200 space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
            <Building2 className="w-4 h-4 text-brand-600" />
            <span>1. Property & Owner Contact</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label htmlFor="visit-property" className="ui-label">
                Select Property <span className="text-rose-500">*</span>
              </label>
              <select
                id="visit-property"
                value={formData.property_id}
                onChange={e => handlePropertyChange(e.target.value)}
                className="ui-select font-semibold"
                required
              >
                <option value="">-- Choose property from inventory --</option>
                {properties
                  .filter(
                    p => p.id === formData.property_id || (p.status || '').toLowerCase() !== 'rented'
                  )
                  .map(p => (
                  <option key={p.id} value={p.id}>
                    {p.property_code} — {p.bhk || p.property_type} at {p.location} (Rent: ₹
                    {Number(p.monthly_rent || 0).toLocaleString('en-IN')})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="visit-owner-name" className="ui-label">
                Owner Name
              </label>
              <input
                id="visit-owner-name"
                type="text"
                value={formData.owner_name}
                onChange={e => setFormData({ ...formData, owner_name: e.target.value })}
                placeholder="Owner's Name"
                className="ui-input"
              />
            </div>

            <div>
              <label htmlFor="visit-owner-phone" className="ui-label">
                Owner Phone (WhatsApp)
              </label>
              <input
                id="visit-owner-phone"
                type="tel"
                value={formData.owner_phone}
                onChange={e => setFormData({ ...formData, owner_phone: e.target.value })}
                placeholder="+91 98XXX XXXXX"
                className="ui-input font-mono"
              />
            </div>
          </div>
        </div>

        <div className="p-4 bg-brand-50/50 rounded-xl border border-brand-200/80 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-900">
              <UserCheck className="w-4 h-4 text-brand-600" />
              <span>2. Client Profile</span>
            </div>
            <span className="text-[11px] text-brand-700 font-medium">
              Pick existing lead or enter details
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="visit-client-select" className="ui-label">
                Quick Select Lead
              </label>
              <select
                id="visit-client-select"
                value={formData.client_id}
                onChange={e => handleClientSelect(e.target.value)}
                className="ui-select"
              >
                <option value="">-- Choose client --</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.category || 'Client'})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="visit-client-name" className="ui-label">
                Client Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="visit-client-name"
                type="text"
                value={formData.client_name}
                onChange={e => setFormData({ ...formData, client_name: e.target.value })}
                placeholder="e.g. Rahul Sharma"
                className="ui-input"
                required
              />
            </div>

            <div>
              <label htmlFor="visit-client-phone" className="ui-label">
                Client Phone (Internal)
              </label>
              <input
                id="visit-client-phone"
                type="tel"
                value={formData.client_phone}
                onChange={e => setFormData({ ...formData, client_phone: e.target.value })}
                placeholder="+91 98XXX XXXXX"
                className="ui-input font-mono"
              />
            </div>

            <div>
              <label htmlFor="visit-client-prof" className="ui-label">
                Profession / Employer
              </label>
              <input
                id="visit-client-prof"
                type="text"
                value={formData.client_profession}
                onChange={e => setFormData({ ...formData, client_profession: e.target.value })}
                placeholder="e.g. Software Engineer"
                className="ui-input"
              />
            </div>

            <div>
              <label htmlFor="visit-client-cat" className="ui-label">
                Tenant Category
              </label>
              <select
                id="visit-client-cat"
                value={formData.client_category}
                onChange={e => setFormData({ ...formData, client_category: e.target.value })}
                className="ui-select"
              >
                <option value="Family">Family</option>
                <option value="Bachelor">Bachelor</option>
                <option value="Company">Company Lease</option>
                <option value="Couple">Working Couple</option>
              </select>
            </div>

            <div>
              <label htmlFor="visit-client-req" className="ui-label">
                Requirement / Budget
              </label>
              <input
                id="visit-client-req"
                type="text"
                value={formData.client_requirement}
                onChange={e => setFormData({ ...formData, client_requirement: e.target.value })}
                placeholder="e.g. 2 BHK, ~₹18,000"
                className="ui-input"
              />
            </div>
          </div>
        </div>

        <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-200/80 space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-900">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>3. Visiting Team & Timing</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="visit-staff-name" className="ui-label">
                Accompanying Executive <span className="text-rose-500">*</span>
              </label>
              <select
                id="visit-staff-name"
                value={formData.visiting_staff_name}
                onChange={e => handleStaffSelect(e.target.value)}
                className="ui-select font-semibold"
                required
              >
                <option value="">-- Select staff member --</option>
                {staffList.map(s => (
                  <option key={s.id} value={s.name}>
                    {s.name} ({s.role})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="visit-staff-phone" className="ui-label">
                Executive Phone <span className="text-rose-500">*</span>
              </label>
              <input
                id="visit-staff-phone"
                type="tel"
                value={formData.visiting_staff_phone}
                onChange={e => setFormData({ ...formData, visiting_staff_phone: e.target.value })}
                placeholder="+91 98XXX XXXXX"
                className="ui-input font-mono"
                required
              />
            </div>

            <div>
              <label htmlFor="visit-date" className="ui-label">
                Visit Date & Time <span className="text-rose-500">*</span>
              </label>
              <input
                id="visit-date"
                type="text"
                value={formData.visit_date}
                onChange={e => setFormData({ ...formData, visit_date: e.target.value })}
                placeholder="e.g. Tomorrow at 5:00 PM"
                className="ui-input"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="visit-status" className="ui-label">
              Visit Status
            </label>
            <select
              id="visit-status"
              value={formData.status}
              onChange={e => setFormData({ ...formData, status: e.target.value })}
              className="ui-select"
            >
              <option value="Scheduled">Scheduled</option>
              <option value="Completed">Completed</option>
              <option value="Rescheduled">Rescheduled</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="border border-emerald-200 bg-emerald-50/40 rounded-xl overflow-hidden">
          <button
            type="button"
            onClick={() => setShowWhatsAppPreview(!showWhatsAppPreview)}
            aria-expanded={showWhatsAppPreview}
            className="w-full p-3.5 flex items-center justify-between text-left hover:bg-emerald-50 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2 min-w-0">
              <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="text-xs font-bold text-emerald-950 truncate">
                Owner WhatsApp Visit Confirmation Preview
              </span>
              {formData.owner_notified && <Badge tone="success">Sent</Badge>}
            </div>
            {showWhatsAppPreview ? (
              <ChevronUp className="w-4 h-4 text-emerald-700 shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 text-emerald-700 shrink-0" />
            )}
          </button>

          {showWhatsAppPreview && (
            <div className="p-4 pt-0 space-y-3">
              <textarea
                readOnly
                value={buildOwnerVisitTemplate()}
                rows={9}
                className="w-full p-3 text-xs bg-slate-900 text-slate-100 rounded-xl font-mono leading-relaxed border border-slate-800 focus:outline-none"
              />

              <div className="flex flex-col xs:flex-row items-stretch xs:items-center justify-end gap-2">
                <Button
                  variant="secondary"
                  size="xs"
                  icon={copied ? Check : Copy}
                  onClick={handleCopyTemplate}
                >
                  {copied ? 'Copied!' : 'Copy Template'}
                </Button>
                <Button
                  variant="success"
                  size="xs"
                  icon={Send}
                  onClick={handleSendToOwnerWhatsApp}
                >
                  Send to Owner on WhatsApp
                </Button>
              </div>
            </div>
          )}
        </div>
      </form>
    </Modal>
  );
}
