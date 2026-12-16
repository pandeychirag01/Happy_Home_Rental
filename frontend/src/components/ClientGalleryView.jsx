import React, { useState, useEffect } from 'react';
import {
  Building2,
  MapPin,
  CheckCircle2,
  ArrowLeft,
  Play,
  Image as ImageIcon,
  Sparkles,
  MessageCircle,
  Maximize2,
  Download,
  X,
  Check,
  Loader2
} from 'lucide-react';
import { formatCurrency, formatPrice } from '../utils/formatters';
import { apiRequest } from '../api/client';
import Badge from './ui/Badge';

export default function ClientGalleryView({ property: initialProperty, propertyCode, onBack }) {
  const [property, setProperty] = useState(initialProperty || null);
  const [isLoading, setIsLoading] = useState(!initialProperty);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [fullscreenMedia, setFullscreenMedia] = useState(null);

  useEffect(() => {
    setActiveMediaIndex(0);
    if (initialProperty) {
      setProperty(initialProperty);
      setIsLoading(false);
    }
    const targetCode = propertyCode || initialProperty?.property_code || initialProperty?.id;
    if (targetCode) {
      apiRequest(`/properties/gallery/${encodeURIComponent(targetCode)}`)
        .then(res => {
          if (res?.success && res.data) {
            setProperty(res.data);
          }
        })
        .catch(() => {})
        .finally(() => setIsLoading(false));
    }
  }, [initialProperty, propertyCode]);

  useEffect(() => {
    if (!fullscreenMedia) return;
    const onKeyDown = e => {
      if (e.key === 'Escape') setFullscreenMedia(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [fullscreenMedia]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-600">
          <Loader2 className="w-4 h-4 animate-spin text-brand-600" />
          <span>Loading property showcase...</span>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-4">
          <Building2 className="w-8 h-8" />
        </div>
        <h1 className="text-lg sm:text-xl font-bold text-slate-900 mb-2">Property Not Found</h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-md mb-6 leading-relaxed">
          The property link you are viewing may have expired or is currently not available.
        </p>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2.5 bg-brand-600 text-white rounded-xl text-xs sm:text-sm font-semibold hover:bg-brand-700 transition-colors cursor-pointer"
          >
            Go Back
          </button>
        )}
      </div>
    );
  }

  const mediaList = property.media || [];
  const currentMedia = mediaList[activeMediaIndex] || null;

  const handleWhatsAppInquiry = () => {
    const text = encodeURIComponent(
      `Hello Happy Home Rental,\n\nI am interested in Property *${property.property_code || property.bhk || ''}* located at *${property.location || property.locality || 'listed address'}* (Rent: ${formatCurrency(property.monthly_rent)}).\n\nI would like to schedule a site visit or know more details.`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 pb-12 font-sans">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="p-2 -ml-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer shrink-0"
                title="Back"
                aria-label="Go back"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src="/happy_home_logo.png"
                alt="Happy Home Rental"
                className="w-8 h-8 rounded-lg object-contain bg-brand-50 border border-brand-200 p-0.5 shrink-0"
                onError={e => {
                  e.target.onerror = null;
                  e.target.src = '/logo.svg';
                }}
              />
              <div className="min-w-0">
                <h1 className="text-xs sm:text-sm font-extrabold tracking-tight text-slate-900 uppercase truncate">
                  Happy Home Rental
                </h1>
                <p className="text-[10px] text-brand-600 font-bold uppercase tracking-wider truncate">
                  Verified Property Showcase
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleWhatsAppInquiry}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer shrink-0 min-h-[38px]"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Schedule Visit via WhatsApp</span>
            <span className="sm:hidden">Inquire</span>
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-3 sm:px-6 py-5 sm:py-6 space-y-6">
        <div className="bg-white rounded-2xl shadow-card border border-slate-200 overflow-hidden">
          <div className="relative aspect-[16/10] sm:aspect-video max-h-[480px] bg-slate-950 flex items-center justify-center overflow-hidden">
            {mediaList.length > 0 && currentMedia ? (
              currentMedia.type === 'video' ? (
                <video
                  src={currentMedia.path}
                  controls
                  autoPlay
                  muted
                  className="w-full h-full object-contain"
                />
              ) : (
                <img
                  src={currentMedia.path}
                  alt={currentMedia.caption || 'Property view'}
                  className="w-full h-full object-contain cursor-pointer"
                  onClick={() => setFullscreenMedia(currentMedia)}
                />
              )
            ) : (
              <div className="text-center p-8 text-slate-400">
                <ImageIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p className="text-xs sm:text-sm font-medium text-slate-300">
                  No media uploaded yet for this property
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Contact Happy Home Rental for walkthrough details
                </p>
              </div>
            )}

            <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
              <span className="px-2.5 py-1 bg-brand-600/95 text-white text-xs font-bold uppercase rounded-lg shadow-sm">
                {property.bhk || 'Rental Unit'}
              </span>
              <span className="px-2.5 py-1 bg-emerald-600/95 text-white text-xs font-semibold rounded-lg shadow-sm">
                {property.status || 'Available for Rent'}
              </span>
              {currentMedia?.type === 'video' && (
                <span className="px-2.5 py-1 bg-purple-600/95 text-white text-[11px] font-semibold rounded-lg flex items-center gap-1 shadow-sm">
                  <Play className="w-3 h-3 fill-current" /> Walkthrough Video
                </span>
              )}
            </div>

            {mediaList.length > 0 && currentMedia && (
              <div className="absolute bottom-3 right-3 flex items-center gap-2">
                <a
                  href={currentMedia.path}
                  download
                  target="_blank"
                  rel="noreferrer"
                  className="px-2.5 py-2 bg-slate-900/85 hover:bg-slate-900 text-white rounded-lg text-xs transition flex items-center gap-1.5 shadow"
                  title="Download Media"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Download</span>
                </a>
                <button
                  type="button"
                  onClick={() => setFullscreenMedia(currentMedia)}
                  className="p-2 bg-slate-900/85 hover:bg-slate-900 text-white rounded-lg text-xs transition cursor-pointer"
                  title="View Fullscreen"
                  aria-label="View Fullscreen"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {mediaList.length > 1 && (
            <div className="p-3 bg-slate-50 border-t border-slate-200 flex gap-2.5 overflow-x-auto">
              {mediaList.map((m, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveMediaIndex(idx)}
                  aria-label={`View media ${idx + 1}`}
                  className={`relative shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                    idx === activeMediaIndex
                      ? 'border-brand-600 ring-2 ring-brand-500/20'
                      : 'border-slate-300 opacity-75 hover:opacity-100'
                  }`}
                >
                  {m.type === 'video' ? (
                    <div className="w-full h-full bg-slate-900 flex items-center justify-center">
                      <Play className="w-4 h-4 text-white fill-current" />
                    </div>
                  ) : (
                    <img src={m.path} alt="" className="w-full h-full object-cover" />
                  )}
                  <div className="absolute bottom-0 inset-x-0 bg-slate-900/70 text-[10px] text-white text-center py-0.5 truncate">
                    {m.type === 'video' ? 'Video' : `#${idx + 1}`}
                  </div>
                </button>
              ))}
            </div>
          )}

          <div className="p-4 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-100">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <Badge tone="neutral" className="font-mono">
                    Ref #{property.property_code || property.id?.slice(0, 8)}
                  </Badge>
                  {property.furnishing && <Badge tone="primary">{property.furnishing}</Badge>}
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  {property.bhk ? `${property.bhk} ` : ''}
                  {property.property_type || 'Residential Property'}
                </h2>
                <div className="flex items-start gap-1.5 text-xs sm:text-sm text-slate-600 mt-1.5">
                  <MapPin className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span>{property.location || property.locality || 'Location available on inquiry'}</span>
                </div>
              </div>

              <div className="sm:text-right shrink-0 bg-brand-50/70 border border-brand-200 p-3.5 sm:p-4 rounded-xl">
                <span className="text-[11px] font-bold text-slate-600 block uppercase tracking-wider">
                  Monthly Rent
                </span>
                <span className="text-2xl sm:text-3xl font-extrabold text-brand-700 tracking-tight">
                  {formatCurrency(property.monthly_rent)}
                </span>
                {property.deposit && (
                  <p className="text-xs text-slate-600 mt-1">
                    Deposit: <span className="font-bold text-slate-900">{formatPrice(property.deposit)}</span>
                  </p>
                )}
                {property.maintenance && (
                  <p className="text-xs text-slate-600">
                    Maintenance:{' '}
                    <span className="font-bold text-slate-900">{formatPrice(property.maintenance)}/mo</span>
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                <span className="text-[11px] font-bold text-slate-500 block uppercase mb-0.5">Structure</span>
                <span className="text-xs font-semibold text-slate-800">
                  {property.independent_type || 'Apartment / Flat'}
                </span>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                <span className="text-[11px] font-bold text-slate-500 block uppercase mb-0.5">
                  Preferred Tenant
                </span>
                <span className="text-xs font-semibold text-slate-800">
                  {property.preferred_tenant || 'Any (Family / Bachelor)'}
                </span>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                <span className="text-[11px] font-bold text-slate-500 block uppercase mb-0.5">
                  Kitchen / Food Policy
                </span>
                <span className="text-xs font-semibold text-slate-800">
                  {property.veg_policy || 'No specific restrictions'}
                </span>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                <span className="text-[11px] font-bold text-slate-500 block uppercase mb-0.5">Possession</span>
                <span className="text-xs font-semibold text-emerald-700">
                  {property.ready_to_move !== false ? 'Immediate / Ready to Move' : 'Available Soon'}
                </span>
              </div>
            </div>

            {property.features && (
              <div>
                <h3 className="ui-section-heading mb-2.5 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>Key Features & Amenities</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {property.features.split(',').map((f, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-medium rounded-lg border border-slate-200"
                    >
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{f.trim()}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-emerald-50/80 border border-emerald-200 p-3.5 rounded-xl flex items-start sm:items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5 sm:mt-0" />
              <div className="text-xs text-emerald-950 leading-relaxed">
                <span className="font-bold">Verified Listing by HAPPY HOME RENTAL.</span> Physical site
                visit assistance, rent agreement documentation, and safe deposit handling included.
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
              <p className="text-xs text-slate-600 text-center sm:text-left">
                Want to view this property in person? Our representative will arrange a guided site visit.
              </p>
              <button
                type="button"
                onClick={handleWhatsAppInquiry}
                className="w-full sm:w-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer min-h-[42px]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Book Scheduled Site Visit on WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      {fullscreenMedia && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex flex-col items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen Media Preview"
          onClick={e => {
            if (e.target === e.currentTarget) setFullscreenMedia(null);
          }}
        >
          <button
            type="button"
            onClick={() => setFullscreenMedia(null)}
            aria-label="Close fullscreen preview"
            className="absolute top-4 right-4 text-white/90 hover:text-white p-2.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="max-w-4xl max-h-[82vh] w-full flex items-center justify-center">
            {fullscreenMedia.type === 'video' ? (
              <video
                src={fullscreenMedia.path}
                controls
                autoPlay
                className="max-w-full max-h-[82vh] rounded-lg"
              />
            ) : (
              <img
                src={fullscreenMedia.path}
                alt={fullscreenMedia.caption || 'Property media'}
                className="max-w-full max-h-[82vh] object-contain rounded-lg"
              />
            )}
          </div>
          <div className="mt-4">
            <a
              href={fullscreenMedia.path}
              download
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 bg-white text-slate-900 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-200 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download High-Resolution</span>
            </a>
          </div>
        </div>
      )}

      <footer className="text-center text-xs text-slate-500 py-4">
        © {new Date().getFullYear()} HAPPY HOME RENTAL. All rights reserved.
      </footer>
    </div>
  );
}
