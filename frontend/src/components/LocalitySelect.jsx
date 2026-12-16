import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  Search,
  Plus,
  Check,
  X,
  MapPin,
  Shield,
  Loader2,
  CheckCircle2,
  ChevronDown
} from 'lucide-react';

export default function LocalitySelect({
  value = [],
  onChange,
  isMulti = true,
  placeholder = 'Select locality...',
  className = ''
}) {
  const { localities, addLocality, requestLocality, user } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [newLocalityName, setNewLocalityName] = useState('');
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [addError, setAddError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const containerRef = useRef(null);

  const isAdmin = user?.role === 'admin';

  const selectedList = isMulti
    ? Array.isArray(value)
      ? value
      : value
        ? String(value)
            .split(',')
            .map(s => s.trim())
            .filter(Boolean)
        : []
    : value
      ? [value]
      : [];

  const activeLocalities = (localities || []).filter(l => l.active !== false);
  const filteredLocalities = activeLocalities.filter(l => {
    const nameStr = typeof l === 'object' && l !== null ? l.name || '' : String(l);
    return nameStr.toLowerCase().includes(searchTerm.toLowerCase().trim());
  });

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        setIsAddingNew(false);
        setAddError('');
        setSuccessMessage('');
      }
    }
    function handleKeyDown(e) {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
        setIsAddingNew(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleToggleLocality = locName => {
    if (isMulti) {
      const exists = selectedList.includes(locName);
      onChange(exists ? selectedList.filter(item => item !== locName) : [...selectedList, locName]);
    } else {
      onChange(locName);
      setIsOpen(false);
    }
  };

  const handleRemoveItem = (e, locName) => {
    e.preventDefault();
    e.stopPropagation();
    onChange(isMulti ? selectedList.filter(item => item !== locName) : '');
  };

  const handleCreateLocality = async e => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (isSubmitting) return;

    setAddError('');
    setSuccessMessage('');

    const trimmed = (newLocalityName || '').trim().replace(/\s+/g, ' ');
    if (!trimmed) {
      setAddError('Please enter a location name before submitting.');
      return;
    }

    const duplicate = (localities || []).some(l => {
      const nameStr = typeof l === 'object' && l !== null ? l.name || '' : String(l);
      return nameStr.trim().toLowerCase() === trimmed.toLowerCase();
    });
    if (duplicate) {
      setAddError(`"${trimmed}" already exists in the location database.`);
      return;
    }

    setIsSubmitting(true);
    try {
      if (!isAdmin) {
        await requestLocality(trimmed);
        setSuccessMessage(`Location request for "${trimmed}" submitted for Admin review.`);
        setNewLocalityName('');
        setTimeout(() => {
          setIsAddingNew(false);
          setSuccessMessage('');
        }, 2000);
      } else {
        const created = await addLocality(trimmed);
        if (created) {
          if (isMulti) {
            onChange([...selectedList, trimmed]);
          } else {
            onChange(trimmed);
            setIsOpen(false);
          }
          setSuccessMessage(`"${trimmed}" added and selected.`);
          setNewLocalityName('');
          setTimeout(() => {
            setIsAddingNew(false);
            setSuccessMessage('');
          }, 1000);
        } else {
          setAddError(`Could not add "${trimmed}".`);
        }
      }
    } catch (err) {
      setAddError(err.message || 'An error occurred while submitting.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      <div
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsOpen(!isOpen);
          }
        }}
        className="min-h-[38px] px-3 py-1.5 bg-white border border-slate-300 rounded-lg cursor-pointer hover:border-slate-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-500/20 focus:outline-none transition-colors flex flex-wrap items-center gap-1.5"
      >
        {selectedList.length === 0 ? (
          <span className="text-xs text-slate-400 flex items-center gap-1.5 py-0.5 flex-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{placeholder}</span>
          </span>
        ) : !isMulti ? (
          <div className="flex items-center justify-between flex-1 py-0.5 min-w-0">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 truncate">
              <MapPin className="w-3.5 h-3.5 text-brand-600 shrink-0" />
              <span className="truncate">{selectedList[0]}</span>
            </span>
            <button
              type="button"
              onClick={e => handleRemoveItem(e, selectedList[0])}
              className="hover:text-rose-600 text-slate-400 p-0.5 rounded-full cursor-pointer shrink-0"
              title="Clear location"
              aria-label="Clear location"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          selectedList.map(item => (
            <span
              key={item}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-200"
            >
              <MapPin className="w-3 h-3 text-brand-500 shrink-0" />
              <span>{item}</span>
              <button
                type="button"
                onClick={e => handleRemoveItem(e, item)}
                className="hover:text-brand-900 rounded-full p-0.5 cursor-pointer"
                aria-label={`Remove ${item}`}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))
        )}

        <div className="ml-auto flex items-center pl-1 text-slate-400 shrink-0">
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          />
        </div>
      </div>

      {isOpen && (
        <div className="absolute z-50 left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-dropdown overflow-hidden animate-ui-slide-down">
          <div className="p-2 border-b border-slate-100 bg-slate-50">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                autoFocus
                aria-label="Filter locations"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Type to filter locations..."
                className="ui-input pl-8 py-1.5"
                onClick={e => e.stopPropagation()}
              />
            </div>
          </div>

          <div role="listbox" className="max-h-52 overflow-y-auto custom-scrollbar p-1">
            {filteredLocalities.length > 0 ? (
              filteredLocalities.map(loc => {
                const locName = typeof loc === 'object' && loc !== null ? loc.name || '' : String(loc);
                const locKey = typeof loc === 'object' && loc !== null ? loc.id || loc.name : loc;
                const isSelected = selectedList.includes(locName);

                return (
                  <button
                    key={locKey}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleToggleLocality(locName)}
                    className={`w-full flex items-center justify-between px-3 py-2 text-xs rounded-lg transition-colors text-left cursor-pointer ${
                      isSelected ? 'bg-brand-50 text-brand-800 font-bold' : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <MapPin
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isSelected ? 'text-brand-600' : 'text-slate-400'
                        }`}
                      />
                      <span>{locName}</span>
                    </span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-brand-600 shrink-0" />}
                  </button>
                );
              })
            ) : (
              <div className="p-3 text-center text-xs text-slate-500">No matching locality found</div>
            )}
          </div>

          <div className="p-2 border-t border-slate-100 bg-slate-50/70" onClick={e => e.stopPropagation()}>
            {isAddingNew ? (
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={newLocalityName}
                    onChange={e => {
                      setNewLocalityName(e.target.value);
                      if (addError) setAddError('');
                    }}
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        e.stopPropagation();
                        handleCreateLocality(e);
                      } else if (e.key === 'Escape') {
                        setIsAddingNew(false);
                        setAddError('');
                        setSuccessMessage('');
                      }
                    }}
                    disabled={isSubmitting}
                    placeholder={isAdmin ? 'Enter new location name...' : 'Enter requested location...'}
                    className="ui-input py-1.5 flex-1"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={handleCreateLocality}
                    disabled={isSubmitting || !newLocalityName.trim()}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 disabled:opacity-50 rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-3 h-3 animate-spin" />
                        <span>Saving</span>
                      </>
                    ) : (
                      <span>{isAdmin ? 'Save' : 'Request'}</span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!isSubmitting) {
                        setIsAddingNew(false);
                        setAddError('');
                        setSuccessMessage('');
                      }
                    }}
                    disabled={isSubmitting}
                    className="p-1.5 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
                    title="Cancel"
                    aria-label="Cancel new location"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {addError && <p className="text-[11px] text-rose-600 font-medium px-1">{addError}</p>}
                {successMessage && (
                  <p className="text-[11px] text-emerald-700 font-semibold px-1 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{successMessage}</span>
                  </p>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={e => {
                    e.preventDefault();
                    e.stopPropagation();
                    setIsAddingNew(true);
                    setAddError('');
                    setSuccessMessage('');
                  }}
                  className="flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700 px-2 py-1 rounded-md hover:bg-brand-50 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isAdmin ? 'Add New Location' : 'Request New Location'}</span>
                </button>
                {!isAdmin && (
                  <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                    <Shield className="w-3 h-3 text-slate-400" /> Admin Review
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
