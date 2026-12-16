import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useFeedback } from './ui/FeedbackProvider';
import PageHeader from './ui/PageHeader';
import EmptyState from './ui/EmptyState';
import Button from './ui/Button';
import Badge from './ui/Badge';
import Modal from './ui/Modal';
import Pagination from './ui/Pagination';
import AddDealModal from './deals/AddDealModal';
import {
  Plus,
  Search,
  Phone,
  Mail,
  Sparkles,
  Share2,
  Trash2,
  Edit3,
  Users,
  MapPin,
  Check,
  X
} from 'lucide-react';
import { formatCurrency } from '../utils/formatters';
import { calculateMatchScore } from '../utils/matchmaking';
import { DEFAULT_FURNISHING_OPTIONS } from '../constants/dropdownData';

const CLIENTS_PER_PAGE = 12;

export default function ClientLeadsView() {
  const {
    clients,
    properties,
    user,
    staffList,
    saveDeal,
    setClientModalData,
    deleteClient,
    setSelectedPropertyForDetail,
    setWhatsAppModalData
  } = useApp();
  const { toast, confirm } = useFeedback();
  const isAdmin = user?.role === 'admin';
  const isStaff = user?.role === 'staff';

  const [showAddDeal, setShowAddDeal] = useState(false);
  const [initialDealClientId, setInitialDealClientId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [furnishingFilter, setFurnishingFilter] = useState('');
  const [selectedClientForMatch, setSelectedClientForMatch] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const matchableProperties = properties.filter(p => (p.status || '').toLowerCase() !== 'rented');

  const filteredClients = clients.filter(c => {
    if (
      furnishingFilter &&
      (c.furnishing_preference || '').toLowerCase() !== furnishingFilter.toLowerCase()
    ) {
      return false;
    }
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    const prefLoc = Array.isArray(c.preferred_location)
      ? c.preferred_location.join(', ')
      : c.preferred_location || '';
    return (
      (c.name || '').toLowerCase().includes(q) ||
      (c.phone || '').toLowerCase().includes(q) ||
      prefLoc.toLowerCase().includes(q) ||
      (c.furnishing_preference || '').toLowerCase().includes(q) ||
      (c.notes || '').toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, furnishingFilter, clients.length]);

  const totalPages = Math.max(1, Math.ceil(filteredClients.length / CLIENTS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedClients = filteredClients.slice(
    (safePage - 1) * CLIENTS_PER_PAGE,
    safePage * CLIENTS_PER_PAGE
  );

  const handleDelete = async client => {
    const ok = await confirm({
      title: 'Delete Client Lead',
      description: `Are you sure you want to remove client lead "${client.name}"? This cannot be undone.`,
      confirmLabel: 'Delete Lead',
      tone: 'danger'
    });
    if (!ok) return;

    try {
      await deleteClient(client.id);
      toast.success(`Removed lead "${client.name}"`);
    } catch (err) {
      toast.error(err.message || 'Failed to delete lead.');
    }
  };

  const openAddDeal = clientId => {
    setInitialDealClientId(clientId || '');
    setShowAddDeal(true);
  };

  const handleSaveDeal = async dealPayload => {
    await saveDeal(dealPayload);
    toast.success('Deal confirmed and brokerage terms recorded.');
  };

  return (
    <div className="space-y-5 animate-ui-fade-in">
      <PageHeader
        title="Client Requirement Tracker"
        badge={`${clients.length} Active Leads`}
        description="Qualify client budgets and match them automatically against verified rental inventory."
        actions={
          <div className="flex flex-col xs:flex-row items-stretch xs:items-center gap-2.5 w-full lg:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                aria-label="Search client leads"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search name, phone, area..."
                className="ui-input pl-9 pr-8 py-2"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear client search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <select
              aria-label="Filter client leads by furnishing"
              value={furnishingFilter}
              onChange={e => setFurnishingFilter(e.target.value)}
              className="ui-select py-2 sm:w-44"
            >
              <option value="">All Furnishing</option>
              {DEFAULT_FURNISHING_OPTIONS.map(opt => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>

            {isStaff && (
              <Button
                variant="success"
                size="sm"
                icon={Plus}
                onClick={() => openAddDeal('')}
              >
                Confirm New Deal
              </Button>
            )}

            <Button variant="primary" size="sm" icon={Plus} onClick={() => setClientModalData({})}>
              Add Lead
            </Button>
          </div>
        }
      />

      {filteredClients.length > 0 ? (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {paginatedClients.map(client => {
              const matches = matchableProperties
                .map(p => ({ property: p, ...calculateMatchScore(client, p) }))
                .sort((a, b) => b.score - a.score);
              const topMatch = matches[0];
              const preferredAreaText = Array.isArray(client.preferred_location)
                ? client.preferred_location.join(', ')
                : client.preferred_location;

              return (
                <article
                  key={client.id}
                  className="bg-white rounded-2xl border border-slate-200/90 hover:border-slate-300 p-4 sm:p-5 shadow-card hover:shadow-card-hover flex flex-col justify-between transition-all"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="min-w-0">
                        <h3 className="font-bold text-slate-900 text-base truncate">{client.name}</h3>
                        <Badge tone="purple" className="mt-1">
                          {client.category} Tenant
                        </Badge>
                      </div>
                      <Badge tone="neutral" className="shrink-0">
                        {client.status || 'Active Lead'}
                      </Badge>
                    </div>

                    {isAdmin && (
                      <p className="mb-2 text-[11px] text-slate-500">
                        Assigned to: <span className="font-semibold text-slate-700">{client.owner_name || 'Unassigned'}</span>
                      </p>
                    )}

                    <div className="space-y-1.5 mb-3 text-xs text-slate-600">
                      {client.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <a href={`tel:${client.phone}`} className="font-mono hover:text-brand-600">
                            {client.phone}
                          </a>
                        </div>
                      )}
                      {client.email && (
                        <div className="flex items-center gap-2">
                          <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{client.email}</span>
                        </div>
                      )}
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1.5 text-xs mb-3">
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Max Budget</span>
                        <strong className="text-slate-900 font-bold">
                          {client.budget_max
                            ? `₹${Number(client.budget_max).toLocaleString('en-IN')}/mo`
                            : 'Flexible'}
                        </strong>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Requirement</span>
                        <span className="font-semibold text-slate-800">{client.bhk_required || 'Any'}</span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Furnishing</span>
                        <span className="font-semibold text-slate-800">
                          {client.furnishing_preference || 'Any'}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500 shrink-0">Preferred Area</span>
                        <span className="font-semibold text-slate-800 truncate text-right">
                          {preferredAreaText || 'Flexible'}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Move-in</span>
                        <span className="font-medium text-slate-700">{client.move_in_date || 'Flexible'}</span>
                      </div>
                    </div>

                    {client.notes && (
                      <p className="text-xs text-slate-600 italic line-clamp-2 mb-3">"{client.notes}"</p>
                    )}

                    {topMatch && topMatch.score >= 50 && (
                      <div className="p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs mb-3">
                        <div className="flex items-center justify-between text-emerald-900 font-bold mb-1">
                          <span className="flex items-center gap-1">
                            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Top Match ({topMatch.score}%)</span>
                          </span>
                          <span className="font-mono text-[11px] text-emerald-800">
                            {topMatch.property.property_code}
                          </span>
                        </div>
                        <p className="text-emerald-950 font-medium truncate">
                          {topMatch.property.bhk} · {topMatch.property.location} (
                          {formatCurrency(topMatch.property.monthly_rent)})
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedClientForMatch(client)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-brand-700 bg-brand-50 hover:bg-brand-100 rounded-lg transition-colors cursor-pointer min-h-[36px]"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                      <span>Match Inventory</span>
                    </button>

                    {isStaff && (
                      <Button
                        variant="success"
                        size="xs"
                        icon={Plus}
                        onClick={() => openAddDeal(client.id)}
                      >
                        Confirm Deal
                      </Button>
                    )}

                    <button
                      type="button"
                      onClick={() => setClientModalData(client)}
                      className="p-2 text-slate-600 hover:text-brand-600 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
                      title="Edit Client"
                      aria-label={`Edit ${client.name}`}
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(client)}
                      className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg border border-slate-200 transition-colors cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
                      title="Delete Lead"
                      aria-label={`Delete ${client.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filteredClients.length}
            pageSize={CLIENTS_PER_PAGE}
            onPageChange={setCurrentPage}
            itemLabel="leads"
          />
        </div>
      ) : (
        <EmptyState
          icon={Users}
          title={clients.length === 0 ? 'No client leads yet' : 'No matching client leads'}
          description={
            clients.length === 0
              ? 'Add prospective tenant requirements to automatically score and match them against available properties.'
              : 'Try adjusting your search query or furnishing filter to locate a client lead.'
          }
          actions={
            <>
              {(searchQuery || furnishingFilter) && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setSearchQuery('');
                    setFurnishingFilter('');
                  }}
                >
                  Clear Filters
                </Button>
              )}
              <Button variant="primary" size="sm" icon={Plus} onClick={() => setClientModalData({})}>
                Add Client Lead
              </Button>
            </>
          }
        />
      )}

      <Modal
        isOpen={Boolean(selectedClientForMatch)}
        onClose={() => setSelectedClientForMatch(null)}
        title={
          selectedClientForMatch
            ? `Matching Properties for ${selectedClientForMatch.name}`
            : ''
        }
        subtitle={
          selectedClientForMatch
            ? `Budget: ${
                selectedClientForMatch.budget_max
                  ? `₹${selectedClientForMatch.budget_max.toLocaleString('en-IN')}`
                  : 'Flexible'
              } · ${selectedClientForMatch.bhk_required || 'Any BHK'} · ${
                selectedClientForMatch.furnishing_preference || 'Any Furnishing'
              }`
            : ''
        }
        icon={Sparkles}
        iconBg="bg-brand-600 text-white"
        size="2xl"
      >
        {selectedClientForMatch && (
          <div className="space-y-3">
            {matchableProperties.length === 0 ? (
              <EmptyState
                compact
                title="No available properties in inventory"
                description="Add non-rented properties to inventory to compute client compatibility scores."
              />
            ) : (
              matchableProperties
                .map(p => ({ property: p, ...calculateMatchScore(selectedClientForMatch, p) }))
                .sort((a, b) => b.score - a.score)
                .map(({ property, score, reasons }) => (
                  <div
                    key={property.id}
                    className="p-4 rounded-xl border border-slate-200 bg-white hover:border-brand-300 transition-all flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                  >
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                          {property.property_code}
                        </span>
                        <Badge tone={score >= 75 ? 'success' : 'primary'}>{score}% Match</Badge>
                      </div>
                      <h4 className="font-bold text-sm text-slate-900">
                        {property.bhk} · {property.property_type}
                      </h4>
                      <p className="text-xs text-slate-600 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{property.location}</span>
                      </p>
                      <p className="text-xs font-bold text-emerald-700">
                        {formatCurrency(property.monthly_rent)}
                      </p>

                      {reasons.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {reasons.map((r, i) => (
                            <span
                              key={i}
                              className="inline-flex items-center gap-1 text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md"
                            >
                              <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                              <span>{r}</span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex sm:flex-col gap-2 shrink-0">
                      <Button
                        variant="success"
                        size="xs"
                        icon={Share2}
                        onClick={() => setWhatsAppModalData(property)}
                        className="flex-1 sm:flex-initial"
                      >
                        Send via WhatsApp
                      </Button>
                      <Button
                        variant="subtle"
                        size="xs"
                        onClick={() => {
                          setSelectedPropertyForDetail(property);
                          setSelectedClientForMatch(null);
                        }}
                        className="flex-1 sm:flex-initial"
                      >
                        View Property
                      </Button>
                    </div>
                  </div>
                ))
            )}
          </div>
        )}
      </Modal>

      {isStaff && (
        <AddDealModal
          isOpen={showAddDeal}
          onClose={() => setShowAddDeal(false)}
          onSaveDeal={handleSaveDeal}
          properties={properties}
          clients={clients}
          staffList={staffList}
          user={user}
          initialClientId={initialDealClientId}
        />
      )}
    </div>
  );
}
