import React from 'react';
import { useApp } from '../context/AppContext';
import { useFeedback } from './ui/FeedbackProvider';
import Badge from './ui/Badge';
import {
  MapPin,
  Share2,
  Eye,
  Edit3,
  Trash2,
  Video,
  Image as ImageIcon,
  PhoneCall,
  Lock,
  CheckCircle2
} from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

function getStatusTone(status) {
  const key = (status || '').toLowerCase();
  if (key === 'available for rent') return 'success';
  if (key === 'available for sale') return 'primary';
  if (key === 'rented') return 'neutral';
  return 'warning';
}

export default function PropertyCard({ property }) {
  const {
    setSelectedPropertyForDetail,
    setPropertyModalData,
    setWhatsAppModalData,
    deleteProperty
  } = useApp();
  const { toast, confirm } = useFeedback();

  const mediaList = property.media || [];
  const primaryVideo = mediaList.find(m => m.type === 'video');
  const primaryImage = mediaList.find(m => m.type === 'image');
  const coverMedia = primaryImage || primaryVideo;

  const handleDelete = async e => {
    e.stopPropagation();
    const ok = await confirm({
      title: 'Delete Property Listing',
      description: `Are you sure you want to delete ${property.property_code || property.location}? This action cannot be undone.`,
      confirmLabel: 'Delete Property',
      tone: 'danger'
    });
    if (!ok) return;

    try {
      await deleteProperty(property.id);
      toast.success(`Deleted property ${property.property_code || ''}`.trim());
    } catch (err) {
      toast.error(err.message || 'Failed to delete property.');
    }
  };

  return (
    <article className="group bg-white rounded-2xl border border-slate-200/90 hover:border-slate-300 shadow-card hover:shadow-card-hover transition-all duration-200 flex flex-col overflow-hidden">
      <button
        type="button"
        onClick={() => setSelectedPropertyForDetail(property)}
        aria-label={`View details for ${property.property_code || property.location}`}
        className="relative h-48 w-full bg-slate-100 cursor-pointer overflow-hidden flex items-center justify-center text-left focus-visible:ring-inset"
      >
        {coverMedia ? (
          coverMedia.type === 'video' ? (
            <div className="relative w-full h-full bg-slate-900 flex items-center justify-center">
              <video
                src={coverMedia.path}
                className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-300"
                preload="metadata"
                muted
              />
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                <div className="w-11 h-11 rounded-full bg-white/95 flex items-center justify-center text-brand-600 shadow-lg">
                  <Video className="w-5 h-5" />
                </div>
              </div>
            </div>
          ) : (
            <img
              src={coverMedia.path}
              alt={coverMedia.caption || property.location || 'Property photo'}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          )
        ) : (
          <div className="flex flex-col items-center justify-center text-slate-500 gap-1.5">
            <ImageIcon className="w-7 h-7 opacity-45" />
            <span className="text-xs font-medium">No media uploaded</span>
          </div>
        )}

        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
          <Badge tone={getStatusTone(property.status)} dot className="shadow-xs bg-white/95">
            {property.status}
          </Badge>
          <span className="px-2 py-0.5 text-[11px] font-mono font-bold bg-slate-900/85 text-white rounded-md backdrop-blur-sm">
            {property.property_code || 'PROP-ID'}
          </span>
        </div>

        {mediaList.length > 0 && (
          <div className="absolute bottom-2.5 right-3 bg-slate-900/85 text-white text-[11px] px-2 py-0.5 rounded-full flex items-center gap-1 font-semibold">
            {primaryVideo && <Video className="w-3 h-3 text-rose-400" />}
            <ImageIcon className="w-3 h-3" />
            <span>{mediaList.length}</span>
          </div>
        )}
      </button>

      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-900 mb-1">
            <button
              type="button"
              onClick={() => setSelectedPropertyForDetail(property)}
              className="text-left hover:text-brand-600 transition-colors line-clamp-1 cursor-pointer w-full"
            >
              {property.bhk ? `${property.bhk} · ` : ''}
              {property.property_type || 'Apartment'}
            </button>
          </h3>

          <div className="mb-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-lg font-extrabold text-slate-900 tracking-tight">
              {formatCurrency(property.monthly_rent)}
            </span>
            {property.deposit && (
              <span className="text-xs text-slate-500 font-medium">
                (Dep: ₹{Number(property.deposit).toLocaleString('en-IN')})
              </span>
            )}
          </div>

          <div className="flex items-start gap-1.5 text-xs text-slate-600 mb-3">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span className="line-clamp-2 leading-relaxed font-medium">{property.location}</span>
          </div>

          <div className="flex flex-wrap gap-1.5 mb-3">
            {property.furnishing && (
              <span className="px-2 py-0.5 text-[11px] font-medium bg-slate-100 text-slate-700 rounded-md">
                {property.furnishing}
              </span>
            )}
            {property.preferred_tenant && (
              <span className="px-2 py-0.5 text-[11px] font-medium bg-brand-50 text-brand-700 rounded-md">
                {property.preferred_tenant}
              </span>
            )}
            {property.campus_security && (
              <span className="px-2 py-0.5 text-[11px] font-medium bg-emerald-50 text-emerald-700 rounded-md">
                {property.campus_security}
              </span>
            )}
            {property.ready_to_move && (
              <span className="px-2 py-0.5 text-[11px] font-medium bg-teal-50 text-teal-700 rounded-md inline-flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Ready
              </span>
            )}
          </div>

          <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/70 text-xs mb-4 space-y-1">
            <div className="flex items-center justify-between gap-2 text-[11px] pb-1 border-b border-amber-200/60">
              <span className="font-semibold text-amber-950 truncate">
                Source: <span className="text-brand-900">{property.listing_source || 'Direct Owner'}</span>
              </span>
              {property.agent_name && (
                <span className="text-brand-800 font-medium truncate max-w-[130px]">
                  Broker: {property.agent_name}
                </span>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 text-amber-950 font-semibold pt-0.5">
              <span className="flex items-center gap-1 min-w-0 truncate">
                <Lock className="w-3 h-3 text-amber-700 shrink-0" aria-hidden="true" />
                <span className="truncate">{property.owner_name}</span>
              </span>
              {property.owner_contact && (
                <a
                  href={`tel:${property.owner_contact}`}
                  className="text-amber-900 hover:text-amber-950 font-mono text-[11px] flex items-center gap-1 hover:underline shrink-0"
                  title="Call Owner"
                >
                  <PhoneCall className="w-3 h-3 text-amber-700" aria-hidden="true" />
                  <span>{property.owner_contact}</span>
                </a>
              )}
            </div>

            {property.broker_split_terms && (
              <p className="text-[11px] text-brand-900 font-medium truncate">
                Split: {property.broker_split_terms}
              </p>
            )}

            {property.internal_notes && (
              <p className="text-[11px] text-amber-900/80 line-clamp-1 italic">
                Notes: {property.internal_notes}
              </p>
            )}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-1.5">
          <button
            type="button"
            onClick={() => setWhatsAppModalData(property)}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition-colors cursor-pointer min-h-[36px]"
            title="Generate sanitized WhatsApp message for client"
          >
            <Share2 className="w-3.5 h-3.5 shrink-0" />
            <span>WhatsApp</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedPropertyForDetail(property)}
            className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
            title="View Details & Gallery"
            aria-label="View property details"
          >
            <Eye className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setPropertyModalData(property)}
            className="p-2 text-slate-600 hover:text-brand-600 hover:bg-brand-50 rounded-lg border border-slate-200 transition-colors cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
            title="Edit Property"
            aria-label="Edit property"
          >
            <Edit3 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleDelete}
            className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg border border-slate-200 transition-colors cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
            title="Delete Property"
            aria-label="Delete property"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
