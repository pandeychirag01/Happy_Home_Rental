import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { Sparkles, Users, AlertCircle } from 'lucide-react';
import { DEFAULT_BROKERAGE_CALCULATION_TYPES } from '../../constants/dropdownData';

function calculateFee(rent, type, percent, manualAmount) {
  const r = Number(rent) || 0;
  switch (type) {
    case 'Half Month Rent (50%)':
      return Math.round(r * 0.5);
    case 'One Month Rent (100%)':
      return Math.round(r);
    case 'Percentage (%)':
      return Math.round(r * (Number(percent || 0) / 100));
    case 'No Brokerage / Not Applicable':
      return 0;
    default:
      return Number(manualAmount) || 0;
  }
}

export default function AddDealModal({
  isOpen,
  onClose,
  onSaveDeal,
  properties,
  clients = [],
  staffList,
  user,
  initialClientId = '',
  initialDeal = null
}) {
  const defaultStaff =
    user?.role === 'staff'
      ? staffList.find(member => member.user_id === user.id)?.name || user.full_name
      : staffList[0]?.name || user?.full_name || 'Staff Member';

  const [newDeal, setNewDeal] = useState({
    property_code: '',
    property_location: '',
    property_category: 'Residential',
    client_id: initialClientId,
    client_name: '',
    owner_name: '',
    monthly_rent: 20000,
    deposit: 40000,
    visit_by: defaultStaff,
    line_up_by: defaultStaff,
    deal_confirmed_by: defaultStaff,
    client_brokerage_type: 'Half Month Rent (50%)',
    client_brokerage_amount: 10000,
    client_brokerage_percent: 50,
    client_brokerage_notes: '',
    owner_brokerage_type: 'Half Month Rent (50%)',
    owner_brokerage_amount: 10000,
    owner_brokerage_percent: 50,
    owner_brokerage_notes: '',
    status: 'Closed & Handover Complete'
  });
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const selectedClient = clients.find(client => client.id === newDeal.client_id);

  useEffect(() => {
    if (isOpen) {
      const firstProp = properties[0];
      const clientId = initialDeal?.client_id || initialClientId;
      const initialClient = clients.find(client => client.id === clientId);
      const rent = firstProp?.monthly_rent || 20000;
      setNewDeal({
        property_code: firstProp?.property_code || 'PROP-NEW',
        property_location: firstProp?.location || '',
        property_category: 'Residential',
        owner_name: firstProp?.owner_name || '',
        monthly_rent: rent,
        deposit: rent * 2,
        client_brokerage_type: 'Half Month Rent (50%)',
        client_brokerage_amount: Math.round(rent * 0.5),
        client_brokerage_percent: 50,
        client_brokerage_notes: '',
        owner_brokerage_type: 'Half Month Rent (50%)',
        owner_brokerage_amount: Math.round(rent * 0.5),
        owner_brokerage_percent: 50,
        owner_brokerage_notes: '',
        status: 'Closed & Handover Complete',
        ...(initialDeal || {}),
        client_id: initialClient?.id || '',
        client_name: initialClient?.name || '',
        visit_by:
          user?.role === 'staff' ? defaultStaff : initialDeal?.visit_by || defaultStaff,
        line_up_by:
          user?.role === 'staff' ? defaultStaff : initialDeal?.line_up_by || defaultStaff,
        deal_confirmed_by:
          user?.role === 'staff' ? defaultStaff : initialDeal?.deal_confirmed_by || defaultStaff
      });
      setError('');
    }
  }, [isOpen, properties, clients, initialClientId, initialDeal, defaultStaff, user]);

  if (!isOpen) return null;

  const handleRentChange = rentVal => {
    const rent = Number(rentVal) || 0;
    setNewDeal(prev => ({
      ...prev,
      monthly_rent: rent,
      deposit: rent * 2,
      client_brokerage_amount: calculateFee(
        rent,
        prev.client_brokerage_type,
        prev.client_brokerage_percent,
        prev.client_brokerage_amount
      ),
      owner_brokerage_amount: calculateFee(
        rent,
        prev.owner_brokerage_type,
        prev.owner_brokerage_percent,
        prev.owner_brokerage_amount
      )
    }));
  };

  const totalCalculatedBrokerage =
    (Number(newDeal.client_brokerage_amount) || 0) + (Number(newDeal.owner_brokerage_amount) || 0);

  const clientRequirementSummary = client => {
    if (!client) return '';
    return [
      client.category,
      client.bhk_required,
      client.budget_max ? `Budget up to ₹${Number(client.budget_max).toLocaleString('en-IN')}` : '',
      Array.isArray(client.preferred_location)
        ? client.preferred_location.join(', ')
        : client.preferred_location,
      client.furnishing_preference,
      client.move_in_date ? `Move-in: ${client.move_in_date}` : ''
    ]
      .filter(Boolean)
      .join(' · ');
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!newDeal.client_id) {
      setError('Select a client lead before confirming this deal.');
      return;
    }
    setError('');
    setIsSaving(true);
    try {
      await onSaveDeal({
        ...newDeal,
        brokerage_amount: totalCalculatedBrokerage,
        deal_date: new Date().toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        })
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save deal.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => !isSaving && onClose()}
      title="Record Closed Deal & Brokerage Terms"
      subtitle="Calculate independent client & owner brokerage with staff attribution"
      icon={Sparkles}
      iconBg="bg-emerald-50 text-emerald-600"
      size="2xl"
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button variant="secondary" size="sm" disabled={isSaving} onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="add-deal-form" variant="success" size="sm" loading={isSaving}>
            {isSaving ? 'Saving...' : 'Save & Confirm Deal'}
          </Button>
        </div>
      }
    >
      <form id="add-deal-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div
            role="alert"
            className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="p-4 bg-brand-50/60 rounded-xl border border-brand-200 space-y-3">
          <label htmlFor="deal-client-select" className="ui-label">
            Select Client <span className="text-rose-500">*</span>
          </label>
          <select
            id="deal-client-select"
            value={newDeal.client_id}
            onChange={e => {
              const client = clients.find(item => item.id === e.target.value);
              setNewDeal(prev => ({
                ...prev,
                client_id: client?.id || '',
                client_name: client?.name || ''
              }));
            }}
            className="ui-select"
            required
          >
            <option value="">Choose a client lead...</option>
            {clients.map(client => (
              <option key={client.id} value={client.id}>
                {client.name} {client.phone ? `· ${client.phone}` : ''}
              </option>
            ))}
          </select>
          {selectedClient && (
            <div className="grid gap-1 text-xs text-slate-700 sm:grid-cols-2">
              <p>
                <span className="font-semibold">Full name:</span> {selectedClient.name}
              </p>
              <p>
                <span className="font-semibold">Contact:</span> {selectedClient.phone || 'Not provided'}
              </p>
              <p className="sm:col-span-2">
                <span className="font-semibold">Requirements:</span>{' '}
                {clientRequirementSummary(selectedClient) || 'Not provided'}
              </p>
              <p>
                <span className="font-semibold">Assigned staff:</span>{' '}
                {selectedClient.owner_name || 'Unassigned'}
              </p>
            </div>
          )}
        </div>

        <div className="p-4 bg-slate-50/80 rounded-xl border border-slate-200 space-y-3">
          <span className="ui-section-heading block">1. Property & Commercial Base</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="deal-property" className="ui-label">
                Select Property
              </label>
              <select
                id="deal-property"
                value={newDeal.property_code}
                onChange={e => {
                  const sel = properties.find(p => p.property_code === e.target.value);
                  if (sel) {
                    const rent = sel.monthly_rent || 20000;
                    setNewDeal(prev => ({
                      ...prev,
                      property_code: sel.property_code,
                      property_location: sel.location,
                      owner_name: sel.owner_name,
                      monthly_rent: rent,
                      deposit: rent * 2,
                      client_brokerage_amount: Math.round(rent * 0.5),
                      owner_brokerage_amount: Math.round(rent * 0.5)
                    }));
                  }
                }}
                className="ui-select"
              >
                {properties.map(p => (
                  <option key={p.id} value={p.property_code}>
                    {p.property_code} — {p.location} (Rent: ₹
                    {Number(p.monthly_rent || 0).toLocaleString('en-IN')})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="deal-category" className="ui-label">
                Property Category
              </label>
              <select
                id="deal-category"
                value={newDeal.property_category}
                onChange={e => setNewDeal({ ...newDeal, property_category: e.target.value })}
                className="ui-select"
              >
                <option value="Residential">Residential</option>
                <option value="Commercial">Commercial / Office / Shop</option>
              </select>
            </div>

            <div>
              <label htmlFor="deal-owner" className="ui-label">
                Owner Name
              </label>
              <input
                id="deal-owner"
                type="text"
                value={newDeal.owner_name}
                onChange={e => setNewDeal({ ...newDeal, owner_name: e.target.value })}
                className="ui-input"
              />
            </div>

            <div>
              <label htmlFor="deal-rent" className="ui-label">
                Final Agreed Rent (₹/mo) <span className="text-rose-500">*</span>
              </label>
              <input
                id="deal-rent"
                type="number"
                min="0"
                value={newDeal.monthly_rent}
                onChange={e => handleRentChange(e.target.value)}
                className="ui-input font-bold text-brand-700"
              />
            </div>

            <div>
              <label htmlFor="deal-deposit" className="ui-label">
                Security Deposit (₹)
              </label>
              <input
                id="deal-deposit"
                type="number"
                min="0"
                value={newDeal.deposit}
                onChange={e => setNewDeal({ ...newDeal, deposit: Number(e.target.value) })}
                className="ui-input"
              />
            </div>
          </div>
        </div>

        <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-200/80 space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-900">
            <Users className="w-4 h-4 text-indigo-600" />
            <span>2. Deal Attribution & Staff Responsibilities</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { key: 'visit_by', label: 'Visit By *' },
              { key: 'line_up_by', label: 'Line Up By *' },
              { key: 'deal_confirmed_by', label: 'Deal Confirmed By *' }
            ].map(field => (
              <div key={field.key}>
                <label htmlFor={`deal-${field.key}`} className="ui-label">
                  {field.label}
                </label>
                {user?.role === 'staff' ? (
                  <input
                    id={`deal-${field.key}`}
                    value={user.full_name}
                    className="ui-input"
                    readOnly
                  />
                ) : (
                <select
                  id={`deal-${field.key}`}
                  value={newDeal[field.key]}
                  onChange={e => setNewDeal({ ...newDeal, [field.key]: e.target.value })}
                  className="ui-select"
                  required
                >
                  {staffList.map(s => (
                    <option key={s.id} value={s.name}>
                      {s.name} ({s.role})
                    </option>
                  ))}
                </select>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            {
              prefix: 'client',
              title: 'Client Brokerage',
              boxClass: 'bg-brand-50/50 border-brand-200',
              titleClass: 'text-brand-900',
              amountClass: 'text-brand-800'
            },
            {
              prefix: 'owner',
              title: 'Owner Brokerage',
              boxClass: 'bg-amber-50/50 border-amber-200',
              titleClass: 'text-amber-950',
              amountClass: 'text-amber-900'
            }
          ].map(side => {
            const typeKey = `${side.prefix}_brokerage_type`;
            const amtKey = `${side.prefix}_brokerage_amount`;
            const pctKey = `${side.prefix}_brokerage_percent`;
            const notesKey = `${side.prefix}_brokerage_notes`;

            return (
              <div key={side.prefix} className={`p-4 rounded-xl border space-y-3 ${side.boxClass}`}>
                <div className="flex items-center justify-between">
                  <span className={`font-bold uppercase tracking-wide text-xs ${side.titleClass}`}>
                    {side.title}
                  </span>
                  <span className={`text-xs font-bold ${side.amountClass}`}>
                    ₹{Number(newDeal[amtKey] || 0).toLocaleString('en-IN')}
                  </span>
                </div>

                <div>
                  <label htmlFor={`deal-${typeKey}`} className="ui-label">
                    Calculation Method
                  </label>
                  <select
                    id={`deal-${typeKey}`}
                    value={newDeal[typeKey]}
                    onChange={e => {
                      const t = e.target.value;
                      setNewDeal(prev => ({
                        ...prev,
                        [typeKey]: t,
                        [amtKey]: calculateFee(prev.monthly_rent, t, prev[pctKey], prev[amtKey])
                      }));
                    }}
                    className="ui-select"
                  >
                    {DEFAULT_BROKERAGE_CALCULATION_TYPES.map(t => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                {newDeal[typeKey] === 'Percentage (%)' && (
                  <div>
                    <label htmlFor={`deal-${pctKey}`} className="ui-label">
                      Percentage (% of rent)
                    </label>
                    <input
                      id={`deal-${pctKey}`}
                      type="number"
                      value={newDeal[pctKey]}
                      onChange={e => {
                        const pct = Number(e.target.value) || 0;
                        setNewDeal(prev => ({
                          ...prev,
                          [pctKey]: pct,
                          [amtKey]: Math.round(prev.monthly_rent * (pct / 100))
                        }));
                      }}
                      className="ui-input"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor={`deal-${amtKey}`} className="ui-label">
                    Agreed Amount (₹)
                  </label>
                  <input
                    id={`deal-${amtKey}`}
                    type="number"
                    value={newDeal[amtKey]}
                    onChange={e => setNewDeal({ ...newDeal, [amtKey]: Number(e.target.value) })}
                    className={`ui-input font-bold ${side.amountClass}`}
                  />
                </div>

                <div>
                  <label htmlFor={`deal-${notesKey}`} className="ui-label">
                    Special Terms
                  </label>
                  <input
                    id={`deal-${notesKey}`}
                    type="text"
                    value={newDeal[notesKey]}
                    onChange={e => setNewDeal({ ...newDeal, [notesKey]: e.target.value })}
                    className="ui-input"
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex flex-col xs:flex-row xs:items-center justify-between gap-2">
          <div>
            <span className="text-xs font-bold text-emerald-950 block">Commercial Summary</span>
            <span className="text-[11px] text-emerald-800">
              Client: ₹{Number(newDeal.client_brokerage_amount || 0).toLocaleString('en-IN')} + Owner: ₹
              {Number(newDeal.owner_brokerage_amount || 0).toLocaleString('en-IN')}
            </span>
          </div>
          <div className="xs:text-right">
            <span className="text-[10px] uppercase font-bold text-emerald-700 block">
              Total Expected Brokerage
            </span>
            <span className="text-base font-extrabold text-emerald-800">
              ₹{totalCalculatedBrokerage.toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </form>
    </Modal>
  );
}
