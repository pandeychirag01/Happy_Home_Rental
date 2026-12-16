import React from 'react';
import { useApp } from '../context/AppContext';
import { useFeedback } from './ui/FeedbackProvider';
import { formatCurrency } from '../utils/formatters';
import { DEFAULT_PROPERTY_STATUSES } from '../constants/dropdownData';
import { Eye, Edit3, Trash2, Share2, MapPin, Lock, PhoneCall } from 'lucide-react';

export default function PropertyTable({ properties }) {
  const {
    setSelectedPropertyForDetail,
    setPropertyModalData,
    setWhatsAppModalData,
    deleteProperty,
    saveProperty
  } = useApp();
  const { toast, confirm } = useFeedback();

  const handleStatusChange = async (property, newStatus) => {
    try {
      await saveProperty({ ...property, status: newStatus });
      toast.success(`Updated ${property.property_code || 'property'} status to "${newStatus}"`);
    } catch (err) {
      toast.error(err.message || 'Failed to update status.');
    }
  };

  const handleDelete = async property => {
    const ok = await confirm({
      title: 'Delete Property Listing',
      description: `Are you sure you want to delete ${property.property_code || property.location}? This cannot be undone.`,
      confirmLabel: 'Delete Property',
      tone: 'danger'
    });
    if (!ok) return;

    try {
      await deleteProperty(property.id);
      toast.success(`Deleted ${property.property_code || 'property'}`);
    } catch (err) {
      toast.error(err.message || 'Failed to delete property.');
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-card">
      {/* Mobile Compact Card List (< md) */}
      <div className="md:hidden divide-y divide-slate-100">
        {properties.map(p => (
          <div key={p.id} className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <button
                  type="button"
                  onClick={() => setSelectedPropertyForDetail(p)}
                  className="font-mono text-xs font-bold text-brand-600 hover:underline cursor-pointer"
                >
                  {p.property_code || p.id.slice(0, 8)}
                </button>
                <div className="font-bold text-sm text-slate-900 mt-0.5">
                  {p.bhk ? `${p.bhk} · ` : ''}
                  {p.property_type}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-extrabold text-sm text-slate-900">
                  {formatCurrency(p.monthly_rent)}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-1.5 text-xs text-slate-600">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
              <span className="line-clamp-2">{p.location}</span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-50/70 border border-amber-200/70 rounded-lg px-2.5 py-1.5 text-xs">
              <span className="flex items-center gap-1 font-semibold text-amber-950">
                <Lock className="w-3 h-3 text-amber-700" />
                <span>{p.owner_name}</span>
              </span>
              {p.owner_contact && (
                <a
                  href={`tel:${p.owner_contact}`}
                  className="font-mono text-[11px] text-amber-900 flex items-center gap-1"
                >
                  <PhoneCall className="w-3 h-3" />
                  <span>{p.owner_contact}</span>
                </a>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <select
                aria-label={`Status for ${p.property_code || p.location}`}
                value={p.status}
                onChange={e => handleStatusChange(p, e.target.value)}
                className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white focus:border-brand-600 max-w-[170px]"
              >
                {DEFAULT_PROPERTY_STATUSES.map(st => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setWhatsAppModalData(p)}
                  className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg border border-slate-200 cursor-pointer"
                  aria-label="Share on WhatsApp"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPropertyForDetail(p)}
                  className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg border border-slate-200 cursor-pointer"
                  aria-label="View details"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPropertyModalData(p)}
                  className="p-2 text-brand-600 hover:bg-brand-50 rounded-lg border border-slate-200 cursor-pointer"
                  aria-label="Edit property"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(p)}
                  className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg border border-slate-200 cursor-pointer"
                  aria-label="Delete property"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop / Tablet Table (>= md) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-700">
          <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-600 border-b border-slate-200 font-bold">
            <tr>
              <th className="px-4 py-3.5">Code</th>
              <th className="px-4 py-3.5">Type & BHK</th>
              <th className="px-4 py-3.5">Location</th>
              <th className="px-4 py-3.5">Rent / mo</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Owner (Private)</th>
              <th className="px-4 py-3.5">Tenant & Furnishing</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {properties.map(p => (
              <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="px-4 py-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => setSelectedPropertyForDetail(p)}
                    className="cursor-pointer text-brand-600 hover:underline text-left"
                  >
                    {p.property_code || p.id.slice(0, 8)}
                  </button>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="font-semibold text-slate-900">{p.bhk || p.property_type}</div>
                  <div className="text-[11px] text-slate-500">{p.property_type}</div>
                </td>
                <td className="px-4 py-3 max-w-[220px]">
                  <div
                    className="truncate font-medium flex items-center gap-1.5 text-slate-800"
                    title={p.location}
                  >
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{p.location}</span>
                  </div>
                </td>
                <td className="px-4 py-3 font-bold text-slate-900 whitespace-nowrap">
                  {formatCurrency(p.monthly_rent)}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <select
                    aria-label={`Change status for ${p.property_code || p.location}`}
                    value={p.status}
                    onChange={e => handleStatusChange(p, e.target.value)}
                    className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-brand-600"
                  >
                    {DEFAULT_PROPERTY_STATUSES.map(st => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="flex items-center gap-1 font-semibold text-amber-950">
                    <Lock className="w-3 h-3 text-amber-700 shrink-0" />
                    <span>{p.owner_name}</span>
                  </div>
                  {p.owner_contact && (
                    <div className="text-[11px] text-slate-500 font-mono">{p.owner_contact}</div>
                  )}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="flex flex-wrap gap-1">
                    {p.preferred_tenant && (
                      <span className="px-2 py-0.5 rounded-md text-[11px] bg-brand-50 text-brand-700 font-medium">
                        {p.preferred_tenant}
                      </span>
                    )}
                    {p.furnishing && (
                      <span className="px-2 py-0.5 rounded-md text-[11px] bg-slate-100 text-slate-700 font-medium">
                        {p.furnishing}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => setWhatsAppModalData(p)}
                      className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                      title="Share to Client via WhatsApp"
                      aria-label="Share to Client via WhatsApp"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedPropertyForDetail(p)}
                      className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                      title="View Details"
                      aria-label="View property details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPropertyModalData(p)}
                      className="p-1.5 text-brand-600 hover:bg-brand-50 rounded-lg transition-colors cursor-pointer"
                      title="Edit Property"
                      aria-label="Edit property"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p)}
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      title="Delete Property"
                      aria-label="Delete property"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
