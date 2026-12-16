import React, { useState } from 'react';
import {
  User,
  Mail,
  Phone,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  ShieldCheck,
  Building2,
  Clock,
  Loader2
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function RequestStaffAccountPage({ onBackToLogin }) {
  const { submitStaffAccountRequest } = useApp();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [reason, setReason] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async e => {
    e.preventDefault();
    if (isLoading) return;
    setErrorMessage('');
    setSuccessMessage('');

    if (!fullName.trim()) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (!phone.trim()) {
      setErrorMessage('Please enter your phone number.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await submitStaffAccountRequest({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        reason: reason.trim()
      });

      if (res?.success) {
        setIsSubmitted(true);
        setSuccessMessage(
          res.message || 'Your staff account request has been submitted for Admin review.'
        );
      } else {
        setErrorMessage(res?.message || 'Failed to submit request. Please try again.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'An error occurred while submitting your request.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-800 flex flex-col justify-between font-sans selection:bg-brand-500 selection:text-white">
      <header className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="p-1.5 sm:p-2 bg-white rounded-xl shadow-sm shrink-0">
            <img
              src="/happy_home_logo.png"
              alt="HAPPY HOME RENTAL"
              className="w-8 h-8 object-contain"
              onError={e => {
                e.target.onerror = null;
                e.target.src = '/logo.svg';
              }}
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-white text-sm sm:text-base tracking-tight whitespace-nowrap">
                HAPPY HOME
              </span>
              <span className="font-bold text-brand-400 text-sm sm:text-base tracking-tight whitespace-nowrap">
                RENTAL
              </span>
            </div>
            <p className="text-[11px] text-slate-300 font-medium truncate hidden xs:block">
              Real Estate Rental Management System
            </p>
          </div>
        </div>

        <button
          onClick={onBackToLogin}
          type="button"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-200 bg-white/10 hover:bg-white/20 hover:text-white transition-colors border border-white/15 cursor-pointer shrink-0 min-h-[38px]"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>Back to Sign In</span>
        </button>
      </header>

      <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 flex-1 flex items-center justify-center">
        <div className="w-full max-w-lg bg-white rounded-2xl shadow-modal border border-slate-200 p-5 sm:p-8">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center p-3 bg-brand-50 rounded-2xl border border-brand-100 mb-3">
              <Building2 className="w-7 h-7 text-brand-600" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Request Staff Account
            </h1>
            <p className="text-xs text-slate-500 mt-1.5 max-w-sm mx-auto leading-relaxed">
              Join the HAPPY HOME RENTAL team. Account requests are reviewed and approved by an Agency Administrator before access is activated.
            </p>
          </div>

          {isSubmitted ? (
            <div className="space-y-5 animate-ui-fade-in">
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-2">
                <div className="flex items-center gap-2 font-bold text-sm text-emerald-800">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>Request Successfully Submitted</span>
                </div>
                <p className="text-xs leading-relaxed text-emerald-800 font-medium">{successMessage}</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2 font-bold text-slate-800">
                  <Clock className="w-4 h-4 text-amber-600" />
                  <span>What happens next?</span>
                </div>
                <ul className="list-disc pl-5 space-y-1 text-slate-600">
                  <li>The Admin receives your request in the Staff Verification Panel.</li>
                  <li>Upon approval, your account is activated with an initial password.</li>
                  <li>You can sign in and update your password anytime from your profile.</li>
                </ul>
              </div>

              <button
                type="button"
                onClick={onBackToLogin}
                className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer min-h-[44px]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Return to Sign In Page</span>
              </button>
            </div>
          ) : (
            <>
              {errorMessage && (
                <div
                  role="alert"
                  className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2.5 animate-ui-fade-in"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                  <span className="leading-relaxed font-medium">{errorMessage}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="req-fullname" className="ui-label">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                    <input
                      id="req-fullname"
                      type="text"
                      required
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      placeholder="e.g. Vikram Sharma"
                      className="ui-input pl-10 py-2.5"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="req-email" className="ui-label">
                    Email Address <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                    <input
                      id="req-email"
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="name@happyhomerental.in"
                      className="ui-input pl-10 py-2.5"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="req-phone" className="ui-label">
                    Phone Number <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                    <input
                      id="req-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="ui-input pl-10 py-2.5 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="req-reason" className="ui-label">
                    Role / Reason for Joining{' '}
                    <span className="text-slate-500 font-normal">(Optional)</span>
                  </label>
                  <textarea
                    id="req-reason"
                    rows={2}
                    value={reason}
                    onChange={e => setReason(e.target.value)}
                    placeholder="e.g. Property consultant joining Bhopal rental desk"
                    className="ui-textarea"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 px-4 bg-brand-600 hover:bg-brand-700 active:scale-[0.99] text-white rounded-xl text-xs sm:text-sm font-semibold shadow-sm disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all cursor-pointer min-h-[44px]"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Submitting Request...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Staff Account Request</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-5 pt-5 border-t border-slate-100 text-center text-xs text-slate-600">
                Already have an approved account?{' '}
                <button
                  type="button"
                  onClick={onBackToLogin}
                  className="font-semibold text-brand-600 hover:text-brand-700 hover:underline cursor-pointer"
                >
                  Sign In here
                </button>
              </div>
            </>
          )}
        </div>
      </main>

      <footer className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 border-t border-white/10 text-xs text-slate-300 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-bold text-white">HAPPY HOME RENTAL</span>
          <span aria-hidden="true">•</span>
          <span>Staff Access & CRM Operations</span>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-slate-300">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>Admin-Approved Access Only</span>
        </div>
      </footer>
    </div>
  );
}
