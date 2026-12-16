import React from 'react';
import { useApp } from '../context/AppContext';
import { useFeedback } from './ui/FeedbackProvider';
import PageHeader from './ui/PageHeader';
import {
  Sun,
  Compass,
  MapPin,
  Moon,
  CheckCircle2,
  Circle,
  Award,
  ShieldCheck,
  Check,
  X
} from 'lucide-react';

const SHIFTS = [
  { prefix: 'Morning', label: 'Morning Shift (09:30 – 11:30)', icon: Sun, iconColor: 'text-amber-500' },
  { prefix: 'Midday', label: 'Midday Shift (11:30 – 14:00)', icon: Compass, iconColor: 'text-brand-600' },
  { prefix: 'Afternoon', label: 'Afternoon Shift (14:30 – 17:30)', icon: MapPin, iconColor: 'text-rose-500' },
  { prefix: 'Evening', label: 'Evening Shift (17:30 – 19:30)', icon: Moon, iconColor: 'text-indigo-500' }
];

export default function StaffWorkflowView() {
  const { workflowTasks, toggleWorkflowTask } = useApp();
  const { toast } = useFeedback();

  const completedCount = workflowTasks.filter(t => t.done).length;
  const progressPercent =
    workflowTasks.length > 0 ? Math.round((completedCount / workflowTasks.length) * 100) : 0;

  const handleToggle = async taskId => {
    try {
      await toggleWorkflowTask(taskId);
    } catch (err) {
      toast.error(err.message || 'Could not update task status.');
    }
  };

  return (
    <div className="space-y-5 animate-ui-fade-in">
      <PageHeader
        title="Daily Agent Workflow & Standards"
        badge={`${completedCount} / ${workflowTasks.length} Completed (${progressPercent}%)`}
        badgeTone={progressPercent === 100 && workflowTasks.length > 0 ? 'success' : 'primary'}
        description="Standard Operating Procedures for consistent rental closures and exceptional client service."
        actions={
          <div className="w-full sm:w-56 space-y-1">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
              <span>Daily Progress</span>
              <span>{progressPercent}%</span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200"
            >
              <div
                className="h-full bg-brand-600 transition-all duration-300 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        }
      />

      <div className="p-4 sm:p-5 rounded-2xl bg-brand-50/70 border border-brand-200 flex items-start gap-3.5">
        <div className="p-2.5 rounded-xl bg-brand-600 text-white shrink-0">
          <Award className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-brand-700 mb-1">
            The Real Estate Golden Rule
          </div>
          <p className="text-sm font-bold text-slate-900 leading-relaxed mb-1">
            "Understand the client. Understand the owner. Communicate the facts clearly. Follow up consistently. Close the deal professionally."
          </p>
          <span className="text-xs font-medium text-slate-600">
            Trust + Accuracy + Follow-up = Strong Rental Business
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SHIFTS.map(shift => {
          const Icon = shift.icon;
          const shiftTasks = workflowTasks.filter(t => (t.time || '').startsWith(shift.prefix));
          const shiftDone = shiftTasks.filter(t => t.done).length;

          return (
            <section
              key={shift.prefix}
              className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-card"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Icon className={`w-4 h-4 shrink-0 ${shift.iconColor}`} aria-hidden="true" />
                  <span>{shift.label}</span>
                </div>
                <span className="text-[11px] font-semibold text-slate-500">
                  {shiftDone}/{shiftTasks.length}
                </span>
              </div>

              {shiftTasks.length > 0 ? (
                <div className="space-y-2">
                  {shiftTasks.map(t => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleToggle(t.id)}
                      aria-pressed={Boolean(t.done)}
                      className={`w-full text-left flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                        t.done
                          ? 'bg-slate-50 border-slate-200 text-slate-500 line-through'
                          : 'bg-white border-slate-200 hover:border-brand-300 text-slate-800'
                      }`}
                    >
                      {t.done ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      )}
                      <span className="text-xs font-medium leading-relaxed">{t.title}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic py-3">
                  No checklist items configured for this shift.
                </p>
              )}
            </section>
          );
        })}
      </div>

      <section className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-card">
        <h3 className="ui-section-heading mb-3.5 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-brand-600" />
          <span>Professional Communication Standards (Do's & Don'ts)</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-2 text-emerald-950">
            <strong className="block font-bold text-emerald-900">DO</strong>
            <ul className="space-y-1.5">
              <li className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>Be polite, listen attentively, and respond promptly.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>Confirm property facts with the owner before making commitments.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>Keep written WhatsApp records of offers and agreed terms.</span>
              </li>
            </ul>
          </div>
          <div className="p-4 bg-rose-50/70 border border-rose-200 rounded-xl space-y-2 text-rose-950">
            <strong className="block font-bold text-rose-900">DON'T</strong>
            <ul className="space-y-1.5">
              <li className="flex items-start gap-2">
                <X className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                <span>Never reveal owner phone numbers or internal notes to clients.</span>
              </li>
              <li className="flex items-start gap-2">
                <X className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                <span>Never make unverified promises about discounts or future handovers.</span>
              </li>
              <li className="flex items-start gap-2">
                <X className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                <span>Never argue with a difficult client; de-escalate with factual alternatives.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
