import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Search,
  X,
  LayoutGrid,
  Table,
  RotateCcw,
  SlidersHorizontal,
  ShieldCheck
} from 'lucide-react';
import {
  DEFAULT_LISTING_SOURCES,
  DEFAULT_PROPERTY_STATUSES,
  DEFAULT_BHK_OPTIONS,
  DEFAULT_PROPERTY_TYPES,
  DEFAULT_FURNISHING_OPTIONS,
  DEFAULT_TENANT_CATEGORIES
} from '../constants/dropdownData';

export default function FilterBar() {
  const {
    filters,
    setFilters,
    resetFilters,
    filteredProperties,
    properties,
    localities,
    viewMode,
    setViewMode
  } = useApp();

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const activeSelectFiltersCount = [
    filters.status,
    filters.propertyType,
    filters.bhk,
    filters.furnishing,
    filters.maxRent,
    filters.tenant,
    filters.locality,
    filters.listingSource,
    filters.onlyReadyToMove
  ].filter(Boolean).length;

  const hasActiveFilters = Boolean(filters.search || activeSelectFiltersCount > 0);

  return (
    <section
      aria-label="Property Search and Filters"
      className="bg-white rounded-2xl border border-slate-200/90 p-3.5 sm:p-4 shadow-card space-y-3"
    >
      {/* Top Row: Search + Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            aria-label="Search properties"
            value={filters.search}
            onChange={e => setFilters(prev => ({ ...prev, search: e.target.value }))}
            placeholder="Search by code (PROP-...), locality, owner, or amenities..."
            className="ui-input pl-9 pr-9 py-2"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => setFilters(prev => ({ ...prev, search: '' }))}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
            className="sm:hidden inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-300 rounded-lg hover:bg-slate-100 cursor-pointer min-h-[36px]"
            aria-expanded={mobileFiltersOpen}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
            {activeSelectFiltersCount > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-brand-600 text-white font-bold leading-none">
                {activeSelectFiltersCount}
              </span>
            )}
          </button>

          <div className="flex items-center gap-2 ml-auto sm:ml-0">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg border border-rose-200 transition-colors cursor-pointer min-h-[36px]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden xs:inline">Reset</span>
              </button>
            )}

            <div
              role="group"
              aria-label="View mode"
              className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200"
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-pressed={viewMode === 'grid'}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs transition-all cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-white text-brand-600 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Grid View"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Grid</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-pressed={viewMode === 'table'}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs transition-all cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-white text-brand-600 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Table View"
              >
                <Table className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Table</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Selectors Grid */}
      <div
        className={`${
          mobileFiltersOpen ? 'grid' : 'hidden sm:grid'
        } grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-2.5`}
      >
        <select
          aria-label="Filter by locality"
          value={filters.locality || ''}
          onChange={e => setFilters(prev => ({ ...prev, locality: e.target.value }))}
          className="ui-select py-2"
        >
          <option value="">All Localities</option>
          {localities.map(loc => {
            const locName = typeof loc === 'object' && loc !== null ? loc.name || '' : String(loc);
            const locKey = typeof loc === 'object' && loc !== null ? loc.id || loc.name : loc;
            return (
              <option key={locKey} value={locName}>
                {locName}
              </option>
            );
          })}
        </select>

        <select
          aria-label="Filter by listing source"
          value={filters.listingSource || ''}
          onChange={e => setFilters(prev => ({ ...prev, listingSource: e.target.value }))}
          className="ui-select py-2"
        >
          <option value="">All Sources</option>
          {DEFAULT_LISTING_SOURCES.map(src => (
            <option key={src} value={src}>
              {src}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by status"
          value={filters.status}
          onChange={e => setFilters(prev => ({ ...prev, status: e.target.value }))}
          className="ui-select py-2"
        >
          <option value="">All Statuses</option>
          {DEFAULT_PROPERTY_STATUSES.map(st => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by BHK"
          value={filters.bhk}
          onChange={e => setFilters(prev => ({ ...prev, bhk: e.target.value }))}
          className="ui-select py-2"
        >
          <option value="">Any BHK</option>
          {DEFAULT_BHK_OPTIONS.map(opt => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by property type"
          value={filters.propertyType}
          onChange={e => setFilters(prev => ({ ...prev, propertyType: e.target.value }))}
          className="ui-select py-2"
        >
          <option value="">All Property Types</option>
          {DEFAULT_PROPERTY_TYPES.map(t => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by furnishing"
          value={filters.furnishing}
          onChange={e => setFilters(prev => ({ ...prev, furnishing: e.target.value }))}
          className="ui-select py-2"
        >
          <option value="">Any Furnishing</option>
          {DEFAULT_FURNISHING_OPTIONS.filter(f => !['Any', 'Custom', 'Other'].includes(f)).map(f => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by tenant preference"
          value={filters.tenant}
          onChange={e => setFilters(prev => ({ ...prev, tenant: e.target.value }))}
          className="ui-select py-2"
        >
          <option value="">Any Tenant Preference</option>
          {DEFAULT_TENANT_CATEGORIES.map(cat => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <input
          type="number"
          min="0"
          aria-label="Maximum monthly rent"
          value={filters.maxRent}
          onChange={e => setFilters(prev => ({ ...prev, maxRent: e.target.value }))}
          placeholder="Max Rent (₹/mo)"
          className="ui-input py-2"
        />
      </div>

      {/* Summary Footer */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2.5 border-t border-slate-100 text-xs text-slate-600">
        <div>
          Showing <span className="font-bold text-slate-900">{filteredProperties.length}</span> of{' '}
          <span className="font-bold text-slate-900">{properties.length}</span> properties
          {hasActiveFilters && <span className="ml-1.5 text-brand-600 font-semibold">(Filtered)</span>}
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>WhatsApp share automatically removes owner contacts and internal notes</span>
        </div>
      </div>
    </section>
  );
}
