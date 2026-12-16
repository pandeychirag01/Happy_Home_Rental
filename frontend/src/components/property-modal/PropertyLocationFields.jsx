import React from 'react';
import { MapPin, Sparkles, Check } from 'lucide-react';
import LocalitySelect from '../LocalitySelect';
import {
  DEFAULT_AMENITIES,
  DEFAULT_CAMPUS_SECURITY,
  DEFAULT_FURNISHING_OPTIONS,
  DEFAULT_OWNER_PRESENCE,
  DEFAULT_TENANT_CATEGORIES
} from '../../constants/dropdownData';

export default function PropertyLocationFields({ formData, onChange, onLocalityChange, onAddFeature }) {
  const currentFeatures = (formData.features || '')
    .split(',')
    .map(s => s.trim().toLowerCase())
    .filter(Boolean);

  return (
    <div>
      <h3 className="ui-section-heading mb-3 flex items-center gap-1.5">
        <MapPin className="w-3.5 h-3.5 text-brand-600" />
        <span>3. Location & Building Details</span>
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-4">
        <div>
          <label className="ui-label">
            Locality / Area <span className="text-rose-500">*</span>
          </label>
          <LocalitySelect
            value={formData.locality}
            onChange={onLocalityChange}
            isMulti={false}
            placeholder="Type to search locality (e.g. Arera Colony)..."
            className="w-full"
          />
        </div>

        <div>
          <label htmlFor="prop-society" className="ui-label">
            Society / Project / Building Name
          </label>
          <input
            id="prop-society"
            type="text"
            value={formData.society_name}
            onChange={e => onChange('society_name', e.target.value)}
            placeholder="e.g. Riviera Heights / Signature Residency"
            className="ui-input"
          />
        </div>

        <div>
          <label htmlFor="prop-unit" className="ui-label">
            Flat / Unit No. & Floor
          </label>
          <input
            id="prop-unit"
            type="text"
            value={formData.unit_number}
            onChange={e => onChange('unit_number', e.target.value)}
            placeholder="e.g. Flat 402, 4th Floor"
            className="ui-input"
          />
        </div>

        <div>
          <label htmlFor="prop-location" className="ui-label">
            Complete Location / Display Address <span className="text-rose-500">*</span>
          </label>
          <input
            id="prop-location"
            type="text"
            value={formData.location}
            onChange={e => onChange('location', e.target.value)}
            placeholder="Locality, Landmark, City"
            className="ui-input"
            required
          />
        </div>

        <div>
          <label htmlFor="prop-tenant" className="ui-label">
            Preferred Tenant
          </label>
          <select
            id="prop-tenant"
            value={formData.preferred_tenant}
            onChange={e => onChange('preferred_tenant', e.target.value)}
            className="ui-select"
          >
            {DEFAULT_TENANT_CATEGORIES.map(cat => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="prop-furnishing" className="ui-label">
            Furnishing
          </label>
          <select
            id="prop-furnishing"
            value={formData.furnishing}
            onChange={e => onChange('furnishing', e.target.value)}
            className="ui-select"
          >
            {DEFAULT_FURNISHING_OPTIONS.filter(f => !['Any', 'Custom', 'Other'].includes(f)).map(f => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="prop-security" className="ui-label">
            Campus / Security
          </label>
          <select
            id="prop-security"
            value={formData.campus_security}
            onChange={e => onChange('campus_security', e.target.value)}
            className="ui-select"
          >
            {DEFAULT_CAMPUS_SECURITY.map(sec => (
              <option key={sec} value={sec}>
                {sec}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="prop-owner-presence" className="ui-label">
            Owner Presence
          </label>
          <select
            id="prop-owner-presence"
            value={formData.owner_presence}
            onChange={e => onChange('owner_presence', e.target.value)}
            className="ui-select"
          >
            {DEFAULT_OWNER_PRESENCE.map(op => (
              <option key={op} value={op}>
                {op}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="prop-features" className="ui-label">
          Features & Key Highlights
        </label>
        <input
          id="prop-features"
          type="text"
          value={formData.features}
          onChange={e => onChange('features', e.target.value)}
          placeholder="Lift, Reserved Parking, Modular Kitchen, Park Facing, etc."
          className="ui-input mb-2.5"
        />
        <div className="flex flex-wrap gap-1.5 items-center">
          <span className="text-[11px] text-slate-500 mr-1 flex items-center gap-1 font-medium">
            <Sparkles className="w-3 h-3 text-amber-500" />
            <span>Quick toggle:</span>
          </span>
          {DEFAULT_AMENITIES.map(tag => {
            const isActive = currentFeatures.includes(tag.toLowerCase());
            return (
              <button
                type="button"
                key={tag}
                onClick={() => onAddFeature(tag)}
                aria-pressed={isActive}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-brand-50 text-brand-700 border-brand-200'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-transparent'
                }`}
              >
                {isActive && <Check className="w-3 h-3" />}
                <span>{isActive ? tag : `+ ${tag}`}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
