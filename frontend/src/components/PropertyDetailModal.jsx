import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Badge from './ui/Badge';
import {
  MapPin,
  Share2,
  CalendarClock,
  Edit3,
  Lock,
  PhoneCall,
  Video,
  UserCheck
} from 'lucide-react';
import { formatCurrency } from '../utils/formatters';
import { calculateMatchScore } from '../utils/matchmaking';

export default function PropertyDetailModal() {
  const {
    selectedPropertyForDetail,
    setSelectedPropertyForDetail,
    setPropertyModalData,
    setWhatsAppModalData,
    setVisitModalData,
    clients
  } = useApp();

  const [activeMediaIndex, setActiveMediaIndex] = useState(0);

  useEffect(() => {
    setActiveMediaIndex(0);
  }, [selectedPropertyForDetail?.id]);

  if (!selectedPropertyForDetail) return null;
  const p = selectedPropertyForDetail;
  const mediaList = p.media || [];
  const currentMedia = mediaList[activeMediaIndex] || mediaList[0];

  const matchedClients = clients
    .map(c => ({ client: c, match: calculateMatchScore(c, p) }))
    .filter(item => item.match.score >= 50)
    .sort((a, b) => b.match.score - a.match.score);

  return (
    <Modal
      isOpen={Boolean(selectedPropertyForDetail)}
      onClose={() => setSelectedPropertyForDetail(null)}
      title={`${p.bhk ? `${p.bhk} · ` : ''}${p.property_type || 'Property'}`}
      subtitle={`${p.property_code || 'PROP-ID'} • ${p.location || ''}`}
      size="5xl"
      headerActions={
        <Button
          variant="secondary"
          size="xs"
          icon={Edit3}
          onClick={() => {
            setPropertyModalData(p);
            setSelectedPropertyForDetail(null);
          }}
        >
          <span className="hidden xs:inline">Edit</span>
        </Button>
      }
      footer={
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-slate-500">
            Added on {new Date(p.created_at || Date.now()).toLocaleDateString('en-GB')}
          </div>
          <div className="flex flex-col xs:flex-row items-stretch xs:items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={CalendarClock}
              onClick={() => {
                setVisitModalData({
                  property_id: p.id,
                  property_code: p.property_code,
                  property_location: p.location
                });
                setSelectedPropertyForDetail(null);
              }}
            >
              Schedule Visit
            </Button>
            <Button
              variant="success"
              size="sm"
              icon={Share2}
              onClick={() => {
                setWhatsAppModalData(p);
                setSelectedPropertyForDetail(null);
              }}
            >
              Share on WhatsApp
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        {mediaList.length > 0 && (
          <div className="space-y-3">
            <div className="relative rounded-2xl overflow-hidden bg-slate-950 aspect-video max-h-[400px] flex items-center justify-center border border-slate-800">
              {currentMedia?.type === 'video' ? (
                <video
                  key={currentMedia.path}
                  src={currentMedia.path}
                  controls
                  autoPlay={false}
                  className="w-full h-full object-contain"
                />
              ) : (
                <img
                  key={currentMedia?.path}
                  src={currentMedia?.path}
                  alt={currentMedia?.caption || 'Property view'}
                  className="w-full h-full object-contain"
                />
              )}
              <div className="absolute top-3 left-3 bg-black/70 text-white text-xs px-2.5 py-1 rounded-full font-medium">
                {currentMedia?.caption ||
                  currentMedia?.name ||
                  `Media ${activeMediaIndex + 1} of ${mediaList.length}`}
              </div>
            </div>

            {mediaList.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {mediaList.map((m, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveMediaIndex(idx)}
                    aria-label={`Select media ${idx + 1}`}
                    className={`relative w-20 h-14 rounded-lg overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                      activeMediaIndex === idx
                        ? 'border-brand-600 ring-2 ring-brand-500/20'
                        : 'border-slate-200 opacity-70 hover:opacity-100'
                    }`}
                  >
                    {m.type === 'video' ? (
                      <div className="w-full h-full bg-slate-900 flex items-center justify-center text-white">
                        <Video className="w-4 h-4 text-rose-400" />
                      </div>
                    ) : (
                      <img src={m.path} alt="" className="w-full h-full object-cover" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 p-4 rounded-xl bg-slate-50 border border-slate-200">
          <div>
            <span className="text-[11px] font-bold text-slate-500 uppercase">Monthly Rent</span>
            <p className="text-lg sm:text-xl font-extrabold text-slate-900 mt-0.5">
              {formatCurrency(p.monthly_rent)}
            </p>
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-500 uppercase">Security Deposit</span>
            <p className="text-sm sm:text-base font-bold text-slate-800 mt-0.5">
              {p.deposit ? `₹${Number(p.deposit).toLocaleString('en-IN')}` : 'Not specified'}
            </p>
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-500 uppercase">Maintenance</span>
            <p className="text-sm sm:text-base font-bold text-slate-800 mt-0.5">
              {p.maintenance ? `₹${Number(p.maintenance).toLocaleString('en-IN')}/mo` : 'Included / Nil'}
            </p>
          </div>
          <div>
            <span className="text-[11px] font-bold text-slate-500 uppercase block mb-1">
              Current Status
            </span>
            <Badge tone="primary">{p.status}</Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h3 className="ui-section-heading">Specifications</h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between gap-2 py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Location</span>
                <span className="font-semibold text-slate-900 text-right flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{p.location}</span>
                </span>
              </div>
              <div className="flex justify-between gap-2 py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Configuration</span>
                <span className="font-semibold text-slate-900">{p.bhk || 'Not specified'}</span>
              </div>
              <div className="flex justify-between gap-2 py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Furnishing</span>
                <span className="font-semibold text-slate-900">{p.furnishing || 'Not specified'}</span>
              </div>
              <div className="flex justify-between gap-2 py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Preferred Tenant</span>
                <span className="font-semibold text-slate-900">{p.preferred_tenant || 'Any'}</span>
              </div>
              <div className="flex justify-between gap-2 py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Campus / Security</span>
                <span className="font-semibold text-slate-900">
                  {p.campus_security || 'Not specified'}
                </span>
              </div>
              <div className="flex justify-between gap-2 py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Owner Presence</span>
                <span className="font-semibold text-slate-900">
                  {p.owner_presence || 'Without Owner (Independent)'}
                </span>
              </div>
              <div className="flex justify-between gap-2 py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Ready to Move</span>
                <span className="font-semibold text-slate-900">
                  {p.ready_to_move ? 'Yes (Immediate)' : 'No (Soon)'}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="ui-section-heading mb-2">Features & Amenities</h3>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                {p.features ? (
                  <p className="leading-relaxed text-slate-700 font-medium">{p.features}</p>
                ) : (
                  <p className="text-slate-500 italic">No specific features logged.</p>
                )}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-brand-50/60 border border-brand-200">
              <div className="flex items-center gap-1.5 text-xs font-bold text-brand-900 mb-2.5">
                <UserCheck className="w-4 h-4 text-brand-600" />
                <span>Matching Client Leads ({matchedClients.length})</span>
              </div>
              {matchedClients.length > 0 ? (
                <div className="space-y-1.5">
                  {matchedClients.map(({ client, match }) => (
                    <div
                      key={client.id}
                      className="flex items-center justify-between gap-2 text-xs bg-white p-2.5 rounded-lg border border-brand-100"
                    >
                      <div className="min-w-0">
                        <span className="font-bold text-slate-900">{client.name}</span>
                        <span className="text-slate-500 ml-1.5">
                          ({client.budget_max ? `₹${client.budget_max.toLocaleString('en-IN')}` : 'Flexible'})
                        </span>
                      </div>
                      <Badge tone="success" className="shrink-0">
                        {match.score}% Match
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-brand-800/80">
                  No active client leads currently match this budget and BHK.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-900">
            <Lock className="w-4 h-4 text-amber-700 shrink-0" />
            <span>Confidential Owner & Internal Information (Staff Only)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-amber-900/80">Owner Name: </span>
              <strong className="text-amber-950 font-bold">{p.owner_name}</strong>
            </div>
            {p.owner_contact && (
              <div className="flex items-center gap-2">
                <span className="text-amber-900/80">Owner Phone: </span>
                <a
                  href={`tel:${p.owner_contact}`}
                  className="font-mono font-bold text-amber-950 hover:underline inline-flex items-center gap-1"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-amber-700" />
                  {p.owner_contact}
                </a>
              </div>
            )}
          </div>
          {p.internal_notes && (
            <div className="text-xs text-amber-950 bg-amber-100/70 p-2.5 rounded-lg border border-amber-200/80">
              <strong>Internal Staff Notes:</strong> {p.internal_notes}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
