import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useFeedback } from './ui/FeedbackProvider';
import PageHeader from './ui/PageHeader';
import EmptyState from './ui/EmptyState';
import Button from './ui/Button';
import Badge from './ui/Badge';
import Pagination from './ui/Pagination';
import {
  CalendarClock,
  Plus,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Trash2,
  Edit3,
  Search,
  X
} from 'lucide-react';

const VISITS_PER_PAGE = 10;

function getVisitBadgeTone(status) {
  if (status === 'Completed') return 'success';
  if (status === 'Cancelled') return 'danger';
  if (status === 'Rescheduled') return 'indigo';
  return 'warning';
}

export default function SiteVisitsView() {
  const { visits, setVisitModalData, deleteVisit, saveVisit } = useApp();
  const { toast, confirm, promptInput } = useFeedback();

  const [filterStatus, setFilterStatus] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredVisits = visits.filter(v => {
    if (filterStatus !== 'All' && v.status !== filterStatus) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      return (
        (v.client_name || '').toLowerCase().includes(q) ||
        (v.property_code || '').toLowerCase().includes(q) ||
        (v.property_location || '').toLowerCase().includes(q) ||
        (v.visiting_staff_name || v.staff_assigned || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [filterStatus, searchQuery, visits.length]);

  const totalPages = Math.max(1, Math.ceil(filteredVisits.length / VISITS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedVisits = filteredVisits.slice(
    (safePage - 1) * VISITS_PER_PAGE,
    safePage * VISITS_PER_PAGE
  );

  const markCompleted = async visit => {
    const feedback = await promptInput({
      title: 'Record Site Visit Feedback',
      description: `${visit.client_name} · ${visit.property_code || visit.property_location}`,
      label: 'Post-Visit Feedback & Client Response',
      defaultValue: visit.notes || 'Client visited. Liked property.',
      placeholder: 'Enter client feedback, negotiation notes, or next steps...',
      confirmLabel: 'Mark Completed'
    });

    if (feedback !== null) {
      try {
        await saveVisit({
          ...visit,
          status: 'Completed',
          notes: feedback
        });
        toast.success('Visit marked as completed with feedback.');
      } catch (err) {
        toast.error(err.message || 'Failed to update visit.');
      }
    }
  };

  const handleDelete = async visit => {
    const ok = await confirm({
      title: 'Delete Site Visit',
      description: `Remove the scheduled visit for ${visit.client_name} (${visit.property_code || 'property'})?`,
      confirmLabel: 'Delete Visit',
      tone: 'danger'
    });
    if (!ok) return;

    try {
      await deleteVisit(visit.id);
      toast.success('Site visit deleted.');
    } catch (err) {
      toast.error(err.message || 'Failed to delete visit.');
    }
  };

  return (
    <div className="space-y-5 animate-ui-fade-in">
      <PageHeader
        title="Site Visit Schedule & Feedback"
        badge={`${visits.length} Visits Logged`}
        badgeTone="indigo"
        description="Coordinate with property owners, assign accompanying staff, and record post-visit feedback."
        actions={
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
            <div className="relative flex-1 sm:w-52">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                aria-label="Search site visits"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search client, code, staff..."
                className="ui-input pl-9 pr-8 py-2"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear visit search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <select
              aria-label="Filter visits by status"
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
              className="ui-select py-2 sm:w-40"
            >
              <option value="All">All Statuses</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Completed">Completed</option>
              <option value="Rescheduled">Rescheduled</option>
              <option value="Cancelled">Cancelled</option>
            </select>

            <Button variant="primary" size="sm" icon={Plus} onClick={() => setVisitModalData({})}>
              Schedule Visit
            </Button>
          </div>
        }
      />

      {filteredVisits.length > 0 ? (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {paginatedVisits.map(visit => {
              const isDone = visit.status === 'Completed';

              return (
                <article
                  key={visit.id}
                  className={`p-4 sm:p-5 rounded-2xl border bg-white shadow-card transition-all flex flex-col justify-between ${
                    isDone ? 'border-emerald-200 bg-emerald-50/15' : 'border-slate-200/90 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`p-2 rounded-xl shrink-0 ${
                            isDone ? 'bg-emerald-100 text-emerald-700' : 'bg-brand-50 text-brand-700'
                          }`}
                        >
                          <CalendarClock className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-bold text-slate-900 text-sm truncate">{visit.client_name}</h3>
                          <span className="font-mono text-xs text-slate-500">{visit.property_code}</span>
                        </div>
                      </div>

                      <Badge tone={getVisitBadgeTone(visit.status)} dot className="shrink-0">
                        {visit.status}
                      </Badge>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-600 mb-3 bg-slate-50 p-3 rounded-xl border border-slate-200/70">
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="font-semibold text-slate-800">{visit.visit_date}</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                        <span className="line-clamp-2">{visit.property_location}</span>
                      </div>
                      {visit.client_phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <a href={`tel:${visit.client_phone}`} className="font-mono hover:text-brand-600">
                            {visit.client_phone}
                          </a>
                        </div>
                      )}
                      {(visit.visiting_staff_name || visit.staff_assigned) && (
                        <div className="text-[11px] text-slate-600 pt-1 flex flex-wrap items-center justify-between gap-1 border-t border-slate-200/60">
                          <span>
                            Executive:{' '}
                            <strong className="text-slate-800">
                              {visit.visiting_staff_name || visit.staff_assigned}
                            </strong>
                          </span>
                          {visit.visiting_staff_phone && (
                            <span className="font-mono text-slate-500">{visit.visiting_staff_phone}</span>
                          )}
                        </div>
                      )}
                      {visit.owner_name && (
                        <div className="text-[11px] text-amber-900 flex flex-wrap items-center justify-between gap-1">
                          <span>
                            Owner: <strong>{visit.owner_name}</strong>
                          </span>
                          {visit.owner_phone && <span className="font-mono">{visit.owner_phone}</span>}
                        </div>
                      )}
                    </div>

                    {visit.notes && (
                      <div className="text-xs text-slate-700 p-2.5 rounded-xl bg-brand-50/60 border border-brand-100 mb-3">
                        <strong className="text-brand-950 block mb-0.5">Visit Notes & Feedback</strong>
                        <span>{visit.notes}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    {!isDone ? (
                      <button
                        type="button"
                        onClick={() => markCompleted(visit)}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition-colors cursor-pointer min-h-[36px]"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Record Visit Feedback</span>
                      </button>
                    ) : (
                      <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Visit Completed</span>
                      </span>
                    )}

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setVisitModalData(visit)}
                        className="p-2 text-slate-600 hover:text-brand-600 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
                        title="Edit Visit"
                        aria-label={`Edit visit for ${visit.client_name}`}
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(visit)}
                        className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg border border-slate-200 transition-colors cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
                        title="Delete Visit"
                        aria-label={`Delete visit for ${visit.client_name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filteredVisits.length}
            pageSize={VISITS_PER_PAGE}
            onPageChange={setCurrentPage}
            itemLabel="visits"
          />
        </div>
      ) : (
        <EmptyState
          icon={CalendarClock}
          title={visits.length === 0 ? 'No site visits scheduled' : 'No matching site visits'}
          description={
            visits.length === 0
              ? 'Schedule a client site visit to generate an owner confirmation message and track visit feedback.'
              : 'Try changing the status filter or clearing the search box.'
          }
          actions={
            <>
              {(filterStatus !== 'All' || searchQuery) && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setFilterStatus('All');
                    setSearchQuery('');
                  }}
                >
                  Reset Filters
                </Button>
              )}
              <Button variant="primary" size="sm" icon={Plus} onClick={() => setVisitModalData({})}>
                Schedule Visit
              </Button>
            </>
          }
        />
      )}
    </div>
  );
}
