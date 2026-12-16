import React from 'react';
import { MapPin, User, Phone, CheckCircle2, Edit3, Trash2 } from 'lucide-react';
import { formatCurrency, formatPrice } from '../../utils/formatters';
import Badge from '../ui/Badge';
import Button from '../ui/Button';

export default function DealRecordCard({ deal, isAdmin, onEdit, onDelete }) {
  const clientFee = Number(deal.client_brokerage_amount) || 0;
  const ownerFee = Number(deal.owner_brokerage_amount) || 0;
  const totalFee = clientFee + ownerFee || Number(deal.brokerage_amount) || 0;

  return (
    <div className="p-4 sm:p-5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors">
      <div className="space-y-2 max-w-2xl min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-bold text-brand-800 bg-brand-50 border border-brand-200 px-2 py-0.5 rounded-md">
            {deal.property_code}
          </span>
          <Badge tone="neutral">{deal.property_category || 'Residential'}</Badge>
          <span className="text-xs font-medium text-slate-500">
            {deal.deal_date || 'Recently Closed'}
          </span>
          <Badge tone="success">{deal.status || 'Closed'}</Badge>
        </div>

        <h3 className="font-bold text-slate-900 text-sm">
          Client: <span className="text-brand-800">{deal.client_name}</span>
          <span className="text-slate-400 mx-1.5">•</span>
          Owner: <span className="text-amber-900">{deal.owner_name || 'N/A'}</span>
        </h3>

        <p className="text-xs text-slate-600 flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="truncate">{deal.property_location || 'Location recorded'}</span>
        </p>

        <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[11px]">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-50 text-indigo-800 rounded-md border border-indigo-100 font-medium">
            <User className="w-3 h-3 text-indigo-600 shrink-0" />
            Visit: <strong>{deal.visit_by || 'Staff'}</strong>
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-purple-50 text-purple-800 rounded-md border border-purple-100 font-medium">
            <Phone className="w-3 h-3 text-purple-600 shrink-0" />
            Line Up: <strong>{deal.line_up_by || 'Staff'}</strong>
          </span>
          {deal.deal_confirmed_by && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-800 rounded-md border border-emerald-100 font-medium">
              <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
              Confirmed: <strong>{deal.deal_confirmed_by}</strong>
            </span>
          )}
        </div>
        {(deal.created_by_name || deal.confirmed_by_name) && (
          <p className="text-[11px] text-slate-500">
            Recorded by {deal.created_by_name || 'Unknown'}
            {deal.confirmed_by_name ? ` · Confirmed by ${deal.confirmed_by_name}` : ''}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:flex items-center gap-3 sm:gap-4 bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 shrink-0">
        <div>
          <span className="text-[10px] font-bold text-slate-500 block uppercase tracking-wider">
            Monthly Rent
          </span>
          <span className="text-xs font-bold text-slate-900">{formatCurrency(deal.monthly_rent)}</span>
        </div>

        <div className="sm:border-l sm:border-slate-200 sm:pl-3">
          <span className="text-[10px] font-bold text-slate-500 block uppercase tracking-wider">
            Client Side
          </span>
          <span className="text-xs font-bold text-slate-800">
            {clientFee > 0 ? formatPrice(clientFee) : 'Nil'}
          </span>
          <span className="text-[10px] text-slate-500 block truncate max-w-[100px]">
            {deal.client_brokerage_type || 'Custom'}
          </span>
        </div>

        <div className="sm:border-l sm:border-slate-200 sm:pl-3">
          <span className="text-[10px] font-bold text-slate-500 block uppercase tracking-wider">
            Owner Side
          </span>
          <span className="text-xs font-bold text-slate-800">
            {ownerFee > 0 ? formatPrice(ownerFee) : 'Nil'}
          </span>
          <span className="text-[10px] text-slate-500 block truncate max-w-[100px]">
            {deal.owner_brokerage_type || 'Custom'}
          </span>
        </div>

        <div className="sm:border-l sm:border-slate-200 sm:pl-3">
          <span className="text-[10px] font-bold text-emerald-700 block uppercase tracking-wider">
            Total Brokerage
          </span>
          <span className="text-sm font-extrabold text-emerald-700">{formatPrice(totalFee)}</span>
        </div>
      </div>

      {isAdmin && (
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="secondary"
            size="xs"
            icon={Edit3}
            onClick={() => onEdit(deal)}
            aria-label={`Edit deal for ${deal.client_name}`}
          >
            Edit
          </Button>
          <Button
            variant="danger"
            size="xs"
            icon={Trash2}
            onClick={() => onDelete(deal)}
            aria-label={`Delete deal for ${deal.client_name}`}
          >
            Delete Deal
          </Button>
        </div>
      )}
    </div>
  );
}
