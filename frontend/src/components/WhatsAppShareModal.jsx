import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useFeedback } from './ui/FeedbackProvider';
import Modal from './ui/Modal';
import Button from './ui/Button';
import {
  Copy,
  ShieldCheck,
  Check,
  MessageSquare,
  Send,
  Image as ImageIcon,
  Play,
  Eye,
  Download
} from 'lucide-react';
import { buildClientWhatsAppMessage, buildOwnerWhatsAppMessage } from '../utils/whatsapp';

export default function WhatsAppShareModal() {
  const { whatsAppModalData, setWhatsAppModalData } = useApp();
  const { toast } = useFeedback();
  const [recipientType, setRecipientType] = useState('client');
  const [targetPhone, setTargetPhone] = useState('');
  const [copied, setCopied] = useState(false);

  if (!whatsAppModalData) return null;
  const p = whatsAppModalData;
  const mediaList = p.media || [];

  const messageText =
    recipientType === 'client'
      ? buildClientWhatsAppMessage(p)
      : buildOwnerWhatsAppMessage(p, 'today');

  const handleCopy = () => {
    navigator.clipboard.writeText(messageText);
    setCopied(true);
    toast.success('WhatsApp message copied to clipboard.');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendWhatsApp = () => {
    let cleanPhone = targetPhone.replace(/[^0-9]/g, '');
    if (cleanPhone.length === 10) cleanPhone = '91' + cleanPhone;
    const url = cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageText)}`
      : `https://wa.me/?text=${encodeURIComponent(messageText)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleOpenClientGallery = () => {
    const propCode = p.property_code || p.id;
    window.open(`/?gallery=${encodeURIComponent(propCode)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <Modal
      isOpen={Boolean(whatsAppModalData)}
      onClose={() => setWhatsAppModalData(null)}
      title="WhatsApp Message Generator"
      subtitle={`${p.property_code || 'PROP'} · ${p.bhk || p.property_type}`}
      icon={MessageSquare}
      iconBg="bg-emerald-600 text-white"
      size="xl"
      footer={
        <div className="flex flex-col xs:flex-row items-stretch xs:items-center justify-between gap-2.5">
          <Button
            variant="secondary"
            size="md"
            icon={copied ? Check : Copy}
            onClick={handleCopy}
            className="flex-1"
          >
            {copied ? 'Copied to Clipboard!' : 'Copy Text'}
          </Button>
          <Button
            variant="success"
            size="md"
            icon={Send}
            onClick={handleSendWhatsApp}
            className="flex-1"
          >
            Open in WhatsApp
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <div
          role="tablist"
          aria-label="WhatsApp recipient type"
          className="flex flex-col xs:flex-row items-stretch xs:items-center p-1 bg-slate-100 rounded-xl border border-slate-200 gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={recipientType === 'client'}
            onClick={() => {
              setRecipientType('client');
              setTargetPhone('');
            }}
            className={`flex-1 py-2 px-3 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              recipientType === 'client'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Share with Client (Sanitized)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={recipientType === 'owner'}
            onClick={() => {
              setRecipientType('owner');
              setTargetPhone(p.owner_contact || '');
            }}
            className={`flex-1 py-2 px-3 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              recipientType === 'owner'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Message Owner (Visit Confirmation)
          </button>
        </div>

        {recipientType === 'client' && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-start sm:items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5 sm:mt-0" />
            <span>
              Owner phone number and internal notes are strictly omitted to protect your brokerage.
            </span>
          </div>
        )}

        <div>
          <label htmlFor="wa-target-phone" className="ui-label">
            Send directly to phone number (optional)
          </label>
          <input
            id="wa-target-phone"
            type="tel"
            value={targetPhone}
            onChange={e => setTargetPhone(e.target.value)}
            placeholder="e.g. 9826012345 (leave empty to pick contact in WhatsApp)"
            className="ui-input font-mono"
          />
        </div>

        {recipientType === 'client' && (
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-brand-600" />
                <span>Media & Walkthrough Videos ({mediaList.length})</span>
              </span>
              <button
                type="button"
                onClick={handleOpenClientGallery}
                className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1 hover:underline cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview Client Gallery</span>
              </button>
            </div>

            {mediaList.length > 0 ? (
              <div className="grid grid-cols-2 xs:grid-cols-4 gap-2">
                {mediaList.slice(0, 4).map((m, idx) => (
                  <div
                    key={idx}
                    className="relative aspect-video rounded-lg overflow-hidden border border-slate-200 bg-slate-100 group"
                  >
                    {m.type === 'video' ? (
                      <div className="w-full h-full bg-slate-900 flex items-center justify-center">
                        <Play className="w-4 h-4 text-white fill-current" />
                      </div>
                    ) : (
                      <img src={m.path} alt="" className="w-full h-full object-cover" />
                    )}
                    <a
                      href={m.path}
                      download
                      target="_blank"
                      rel="noreferrer"
                      className="absolute bottom-1 right-1 p-1 bg-slate-900/80 text-white rounded hover:bg-slate-900"
                      title="Download"
                      aria-label="Download media"
                    >
                      <Download className="w-3 h-3" />
                    </a>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">
                No photos or walkthrough videos uploaded. The WhatsApp message still includes complete specifications.
              </p>
            )}
          </div>
        )}

        <div>
          <label htmlFor="wa-message-preview" className="ui-label">
            Message Preview
          </label>
          <textarea
            id="wa-message-preview"
            readOnly
            value={messageText}
            rows={9}
            className="w-full p-3 text-xs bg-slate-900 text-slate-100 rounded-xl font-mono leading-relaxed border border-slate-800 focus:outline-none custom-scrollbar"
          />
        </div>
      </div>
    </Modal>
  );
}
