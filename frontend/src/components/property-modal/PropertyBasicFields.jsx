import React from 'react';
import {
  DEFAULT_PROPERTY_STATUSES,
  DEFAULT_PROPERTY_TYPES,
  DEFAULT_BHK_OPTIONS
} from '../../constants/dropdownData';

export default function PropertyBasicFields({ formData, onChange }) {
  return (
    <div className="space-y-5">
      <div>
        <h3 className="ui-section-heading mb-3">1. Property Specifications</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label htmlFor="prop-status" className="ui-label">
              Status <span className="text-rose-500">*</span>
            </label>
            <select
              id="prop-status"
              value={formData.status}
              onChange={e => onChange('status', e.target.value)}
              className="ui-select"
              required
            >
              {DEFAULT_PROPERTY_STATUSES.map(st => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="prop-type" className="ui-label">
              Property Type <span className="text-rose-500">*</span>
            </label>
            <select
              id="prop-type"
              value={formData.property_type}
              onChange={e => onChange('property_type', e.target.value)}
              className="ui-select"
              required
            >
              {DEFAULT_PROPERTY_TYPES.map(t => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="prop-bhk" className="ui-label">
              BHK Configuration
            </label>
            <select
              id="prop-bhk"
              value={formData.bhk}
              onChange={e => onChange('bhk', e.target.value)}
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
      </div>

      <div>
        <h3 className="ui-section-heading mb-3">2. Pricing & Commercials</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label htmlFor="prop-rent" className="ui-label">
              Monthly Rent (₹)
            </label>
            <input
              id="prop-rent"
              type="number"
              value={formData.monthly_rent}
              onChange={e => onChange('monthly_rent', e.target.value)}
              placeholder="e.g. 25000"
              min="0"
              className="ui-input"
            />
          </div>

          <div>
            <label htmlFor="prop-deposit" className="ui-label">
              Security Deposit (₹)
            </label>
            <input
              id="prop-deposit"
              type="number"
              value={formData.deposit}
              onChange={e => onChange('deposit', e.target.value)}
              placeholder="e.g. 50000"
              min="0"
              className="ui-input"
            />
          </div>

          <div>
            <label htmlFor="prop-maintenance" className="ui-label">
              Maintenance / mo (₹)
            </label>
            <input
              id="prop-maintenance"
              type="number"
              value={formData.maintenance}
              onChange={e => onChange('maintenance', e.target.value)}
              placeholder="e.g. 2000"
              min="0"
              className="ui-input"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
