import React, { useEffect, useState } from 'react';
import { Award, Users } from 'lucide-react';
import { formatPrice } from '../../utils/formatters';
import EmptyState from '../ui/EmptyState';
import Button from '../ui/Button';

export default function StaffPerformanceTable({
  staffStats,
  agency,
  isAdmin,
  staffUsers = [],
  onSaveTarget
}) {
  const [targetInputs, setTargetInputs] = useState({});
  const [accountInputs, setAccountInputs] = useState({});
  const [targetErrors, setTargetErrors] = useState({});

  useEffect(() => {
    setTargetInputs(
      Object.fromEntries(
        (staffStats || []).map(staff => [
          staff.id,
          staff.targetAmount === null ? '' : String(staff.targetAmount)
        ])
      )
    );
    setAccountInputs(
      Object.fromEntries((staffStats || []).map(staff => [staff.id, staff.userId || '']))
    );
  }, [staffStats]);

  if (!staffStats || staffStats.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="No staff performance data yet"
        description="Staff performance appears after an account is linked to its deal-attribution profile."
      />
    );
  }

  const targetSummary = staff => {
    if (staff.targetAmount === null) return `${formatPrice(staff.achievedAmount)} · target not set`;
    return `${formatPrice(staff.achievedAmount)} / ${formatPrice(staff.targetAmount)} (${staff.attainmentPercent}%)`;
  };

  const saveTarget = staff => {
    const raw = targetInputs[staff.id] || '';
    const target = raw.trim() === '' ? null : Number(raw);
    if (target !== null && (!Number.isFinite(target) || target < 1)) {
      setTargetErrors(prev => ({
        ...prev,
        [staff.id]: 'Enter a monthly target of at least ₹1 or leave it blank.'
      }));
      return;
    }
    setTargetErrors(prev => ({ ...prev, [staff.id]: '' }));
    onSaveTarget(staff.id, target, accountInputs[staff.id] || null);
  };

  return (
    <div className="space-y-4">
      {isAdmin && agency && (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-card">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Agency Target Achieved
          </div>
          <div className="mt-1 text-xl font-extrabold text-slate-900">
            {agency.targetAmount === null
              ? `${formatPrice(agency.achievedAmount)} · monthly targets not fully set`
              : `${formatPrice(agency.achievedAmount)} / ${formatPrice(agency.targetAmount)} (${agency.attainmentPercent}%)`}
          </div>
          {agency.targetAmount === null && (
            <p className="mt-1 text-xs text-slate-500">
              Configure monthly targets for all {agency.staffCount} staff members ({agency.configuredTargetCount} set).
            </p>
          )}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-200 font-bold text-slate-800 text-sm flex flex-col xs:flex-row xs:items-center justify-between gap-1.5">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500 shrink-0" />
            <span>Staff Deal Attribution & Performance</span>
          </div>
          <span className="text-xs font-normal text-slate-500">
            Monthly brokerage received, credited to the confirming staff member
          </span>
        </div>

        <div className="md:hidden divide-y divide-slate-100">
          {staffStats.map(s => (
            <div key={s.id} className="p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-xs shrink-0">
                    {s.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-slate-900 truncate">{s.name}</div>
                    <div className="text-xs text-slate-500 truncate">{s.role}</div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[10px] font-bold uppercase text-slate-500">Target Achieved</div>
                  <div className="font-extrabold text-sm text-slate-900">{targetSummary(s)}</div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2 rounded-lg bg-indigo-50 text-indigo-800">
                  <div className="text-[10px] font-semibold uppercase">Visited</div>
                  <div className="font-bold text-sm">{s.visitsCount}</div>
                </div>
                <div className="p-2 rounded-lg bg-purple-50 text-purple-800">
                  <div className="text-[10px] font-semibold uppercase">Lined Up</div>
                  <div className="font-bold text-sm">{s.lineUpCount}</div>
                </div>
                <div className="p-2 rounded-lg bg-emerald-50 text-emerald-800">
                  <div className="text-[10px] font-semibold uppercase">Confirmed</div>
                  <div className="font-bold text-sm">{s.confirmedCount}</div>
                </div>
              </div>

              {isAdmin && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor={`account-${s.id}`}
                      className="text-[11px] font-semibold text-slate-600 shrink-0"
                    >
                      Linked account
                    </label>
                    <select
                      id={`account-${s.id}`}
                      value={accountInputs[s.id] ?? s.userId ?? ''}
                      onChange={event =>
                        setAccountInputs(prev => ({ ...prev, [s.id]: event.target.value }))
                      }
                      className="ui-select min-w-0 py-1.5"
                    >
                      <option value="">Not linked</option>
                      {s.userId &&
                        !staffUsers.some(account => account.id === s.userId) && (
                          <option value={s.userId}>
                            {s.accountName || 'Current account'} ({s.accountStatus || 'inactive'})
                          </option>
                        )}
                      {staffUsers.map(account => (
                        <option key={account.id} value={account.id}>
                          {account.full_name} ({account.email})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor={`target-${s.id}`}
                      className="text-[11px] font-semibold text-slate-600 shrink-0"
                    >
                      Monthly target
                    </label>
                    <input
                      id={`target-${s.id}`}
                      type="number"
                      min="1"
                      step="1"
                      value={targetInputs[s.id] ?? ''}
                      onChange={event =>
                        {
                          setTargetInputs(prev => ({ ...prev, [s.id]: event.target.value }));
                          setTargetErrors(prev => ({ ...prev, [s.id]: '' }));
                        }
                      }
                      className="ui-input min-w-0 py-1.5"
                      aria-label={`Monthly brokerage target for ${s.name}`}
                    />
                    <Button variant="secondary" size="xs" onClick={() => saveTarget(s)}>
                      Save
                    </Button>
                  </div>
                  {targetErrors[s.id] && (
                    <p role="alert" className="text-[11px] text-rose-600">{targetErrors[s.id]}</p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[11px] font-bold tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-4 py-3.5">Staff Member</th>
                <th className="px-4 py-3.5">Role</th>
                <th className="px-4 py-3.5 text-center">Deals Visited</th>
                <th className="px-4 py-3.5 text-center">Deals Lined Up</th>
                <th className="px-4 py-3.5 text-center">Deals Confirmed</th>
                <th className="px-4 py-3.5 text-right">Target Achieved</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {staffStats.map(s => (
                <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-4 py-3.5 font-bold text-slate-900">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-bold text-xs shrink-0">
                        {s.name.charAt(0)}
                      </div>
                      <span>{s.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-slate-600 font-medium">{s.role}</td>
                  <td className="px-4 py-3.5 text-center">
                    <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-md font-bold">
                      {s.visitsCount}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-center">
                    <span className="px-2.5 py-1 bg-purple-50 text-purple-700 rounded-md font-bold">
                      {s.lineUpCount}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-center">
                    <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-md font-bold">
                      {s.confirmedCount}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right font-extrabold text-slate-900">
                    <div>{targetSummary(s)}</div>
                    {isAdmin && (
                      <div className="mt-2 space-y-2">
                        <select
                          value={accountInputs[s.id] ?? s.userId ?? ''}
                          onChange={event =>
                            setAccountInputs(prev => ({ ...prev, [s.id]: event.target.value }))
                          }
                          className="ui-select w-48 py-1.5 text-left font-normal"
                          aria-label={`Linked staff account for ${s.name}`}
                        >
                          <option value="">Not linked</option>
                          {s.userId &&
                            !staffUsers.some(account => account.id === s.userId) && (
                              <option value={s.userId}>
                                {s.accountName || 'Current account'} ({s.accountStatus || 'inactive'})
                              </option>
                            )}
                          {staffUsers.map(account => (
                            <option key={account.id} value={account.id}>
                              {account.full_name} ({account.email})
                            </option>
                          ))}
                        </select>
                        <div className="flex items-center justify-end gap-2">
                          <input
                            type="number"
                            min="1"
                            step="1"
                            value={targetInputs[s.id] ?? ''}
                            onChange={event =>
                              {
                                setTargetInputs(prev => ({ ...prev, [s.id]: event.target.value }));
                                setTargetErrors(prev => ({ ...prev, [s.id]: '' }));
                              }
                            }
                            className="ui-input w-32 py-1.5 text-left font-normal"
                            aria-label={`Monthly brokerage target for ${s.name}`}
                          />
                          <Button variant="secondary" size="xs" onClick={() => saveTarget(s)}>
                            Save
                          </Button>
                        </div>
                        {targetErrors[s.id] && (
                          <p role="alert" className="text-[11px] text-rose-600">{targetErrors[s.id]}</p>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
