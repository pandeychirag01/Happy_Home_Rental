import React from 'react';
import { ShieldAlert, Briefcase } from 'lucide-react';
import { DEFAULT_LISTING_SOURCES } from '../../constants/dropdownData';
import Badge from '../ui/Badge';

export default function PropertySourceFields({
  formData,
  agents,
  onChange,
  onSelectAgent,
  onOpenAddAgent
}) {
  return (
    <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-4">
      <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-950">
          <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
          <span>4. Property Source & Private Contacts (Staff Only)</span>
        </div>
        <Badge tone="warning" className="w-fit">
          Strictly Confidential
        </Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label htmlFor="prop-listing-source" className="ui-label text-amber-950">
            Property Source / Received Through <span className="text-rose-600">*</span>
          </label>
          <select
            id="prop-listing-source"
            value={formData.listing_source}
            onChange={e => onChange('listing_source', e.target.value)}
            className="ui-select border-amber-300 focus:border-amber-500"
          >
            {DEFAULT_LISTING_SOURCES.map(s => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="prop-lead-channel" className="ui-label text-amber-950">
            Lead Channel / Portal Source
          </label>
          <input
            id="prop-lead-channel"
            type="text"
            value={formData.source}
            onChange={e => onChange('source', e.target.value)}
            placeholder="e.g. Direct Call, Housing, MagicBricks, WhatsApp"
            className="ui-input border-amber-300 focus:border-amber-500"
          />
        </div>
      </div>

      {formData.listing_source === 'Other Agent / Broker' && (
        <div className="p-3.5 bg-white border border-amber-300/80 rounded-xl space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-brand-900">
              <Briefcase className="w-4 h-4 text-brand-600 shrink-0" />
              <span>Referring Agent / Co-Broker Details</span>
            </div>
            <button
              type="button"
              onClick={onOpenAddAgent}
              className="text-xs font-semibold text-brand-700 hover:text-brand-900 bg-brand-50 hover:bg-brand-100 border border-brand-200 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
            >
              + Add New Agent
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="prop-agent-select" className="ui-label">
                Select Existing Agent
              </label>
              <select
                id="prop-agent-select"
                value={formData.agent_id}
                onChange={e => onSelectAgent(e.target.value)}
                className="ui-select"
              >
                <option value="">-- Choose from saved agents --</option>
                {agents.map(a => (
                  <option key={a.id} value={a.id}>
                    {a.name} {a.agency ? `(${a.agency})` : ''} - {a.phone}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prop-agent-name" className="ui-label">
                Agent Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="prop-agent-name"
                type="text"
                value={formData.agent_name}
                onChange={e => onChange('agent_name', e.target.value)}
                placeholder="Agent's full name"
                className="ui-input"
                required
              />
            </div>

            <div>
              <label htmlFor="prop-agent-phone" className="ui-label">
                Agent Contact Phone <span className="text-rose-500">*</span>
              </label>
              <input
                id="prop-agent-phone"
                type="tel"
                value={formData.agent_phone}
                onChange={e => onChange('agent_phone', e.target.value)}
                placeholder="+91 98XXX XXXXX"
                className="ui-input font-mono"
                required
              />
            </div>

            <div>
              <label htmlFor="prop-agent-agency" className="ui-label">
                Real Estate Agency / Firm
              </label>
              <input
                id="prop-agent-agency"
                type="text"
                value={formData.agent_agency}
                onChange={e => onChange('agent_agency', e.target.value)}
                placeholder="e.g. Prime Realty Network"
                className="ui-input"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="prop-split-terms" className="ui-label">
                Brokerage Split / Commission Agreement
              </label>
              <input
                id="prop-split-terms"
                type="text"
                value={formData.broker_split_terms}
                onChange={e => onChange('broker_split_terms', e.target.value)}
                placeholder="e.g. 50-50 share on deal closing"
                className="ui-input"
              />
            </div>
          </div>
        </div>
      )}

      {formData.listing_source === 'Sub-Agent / Reference' && (
        <div className="p-3.5 bg-white border border-amber-300/80 rounded-xl grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="prop-ref-name" className="ui-label">
              Referring Person Name
            </label>
            <input
              id="prop-ref-name"
              type="text"
              value={formData.referring_person}
              onChange={e => onChange('referring_person', e.target.value)}
              placeholder="e.g. Rajesh Sharma"
              className="ui-input"
            />
          </div>
          <div>
            <label htmlFor="prop-ref-phone" className="ui-label">
              Referring Person Phone
            </label>
            <input
              id="prop-ref-phone"
              type="tel"
              value={formData.referring_phone}
              onChange={e => onChange('referring_phone', e.target.value)}
              placeholder="+91 98XXX XXXXX"
              className="ui-input font-mono"
            />
          </div>
        </div>
      )}

      {formData.listing_source === 'Builder / Company' && (
        <div className="p-3.5 bg-white border border-amber-300/80 rounded-xl grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="prop-builder-name" className="ui-label">
              Builder / Company Name
            </label>
            <input
              id="prop-builder-name"
              type="text"
              value={formData.company_builder_name}
              onChange={e => onChange('company_builder_name', e.target.value)}
              placeholder="e.g. Aakriti Developers"
              className="ui-input"
            />
          </div>
          <div>
            <label htmlFor="prop-builder-contact" className="ui-label">
              Project Sales Manager / Contact
            </label>
            <input
              id="prop-builder-contact"
              type="text"
              value={formData.company_contact_person}
              onChange={e => onChange('company_contact_person', e.target.value)}
              placeholder="e.g. Manoj Kumar - Sales Lead"
              className="ui-input"
            />
          </div>
        </div>
      )}

      <div className="pt-3 border-t border-amber-200 space-y-3">
        <h4 className="text-[11px] font-bold uppercase tracking-wider text-amber-950">
          {formData.listing_source === 'Direct Owner'
            ? 'Property Owner Details'
            : 'Actual Property Owner Details (Optional if dealing through agent)'}
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="prop-owner-name" className="ui-label text-amber-950">
              Owner Name {formData.listing_source === 'Direct Owner' ? '*' : '(Optional)'}
            </label>
            <input
              id="prop-owner-name"
              type="text"
              value={formData.owner_name}
              onChange={e => onChange('owner_name', e.target.value)}
              placeholder={
                formData.listing_source === 'Direct Owner'
                  ? "Owner's full name"
                  : 'Actual owner name (if known)'
              }
              className="ui-input border-amber-300 focus:border-amber-500"
              required={formData.listing_source === 'Direct Owner'}
            />
          </div>

          <div>
            <label htmlFor="prop-owner-contact" className="ui-label text-amber-950">
              Owner Contact Number {formData.listing_source === 'Direct Owner' ? '*' : ''}
            </label>
            <input
              id="prop-owner-contact"
              type="tel"
              value={formData.owner_contact}
              onChange={e => onChange('owner_contact', e.target.value)}
              placeholder="+91 98XXX XXXXX"
              className="ui-input border-amber-300 focus:border-amber-500 font-mono"
            />
          </div>
        </div>

        <div>
          <label htmlFor="prop-internal-notes" className="ui-label text-amber-950">
            Internal Staff Notes
          </label>
          <textarea
            id="prop-internal-notes"
            value={formData.internal_notes}
            onChange={e => onChange('internal_notes', e.target.value)}
            placeholder="Caretaker contact, keys location, negotiation headroom, etc."
            rows={2}
            className="ui-textarea border-amber-300 focus:border-amber-500"
          />
        </div>
      </div>
    </div>
  );
}
