import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Building2,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  UserPlus,
  KeyRound,
  Loader2
} from 'lucide-react';

export default function LoginPage({ onBackToDashboard, onNavigateToRequestAccount }) {
  const { login, isBackendConnected } = useApp();

  const [showForgotHelp, setShowForgotHelp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async e => {
    e.preventDefault();
    if (isLoading) return;
    setErrorMessage('');
    setSuccessMessage('');
    setIsLoading(true);

    try {
      const result = await login(email, password);
      if (result?.success) {
        setSuccessMessage('Authentication successful. Opening workspace...');
        setTimeout(() => {
          if (onBackToDashboard) {
            onBackToDashboard();
          }
        }, 250);
      } else {
        setErrorMessage(result?.message || 'Invalid email or password.');
        setIsLoading(false);
      }
    } catch (err) {
      setErrorMessage(err.message || 'An unexpected error occurred. Please try again.');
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
          onClick={onNavigateToRequestAccount}
          type="button"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold text-brand-200 bg-brand-500/15 hover:bg-brand-500/25 hover:text-white transition-colors border border-brand-400/25 cursor-pointer shrink-0 min-h-[38px]"
        >
          <UserPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">Request Staff Account</span>
          <span className="sm:hidden">Request Access</span>
        </button>
      </header>

      <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 flex-1 flex items-center justify-center">
        <div className="w-full grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="hidden lg:flex lg:col-span-7 flex-col justify-center space-y-7 pr-6 text-white">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-brand-200 text-xs font-semibold w-fit">
              <ShieldCheck className="w-3.5 h-3.5 text-brand-300" aria-hidden="true" />
              <span>Admin-Verified Brokerage Portal</span>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl xl:text-4xl font-extrabold tracking-tight leading-tight text-white">
                Manage rentals, leads, and site visits with clarity.
              </h1>
              <p className="text-slate-300 text-sm xl:text-base max-w-xl leading-relaxed">
                Workspace access requires verified staff credentials. New team accounts are reviewed and activated by an Agency Administrator.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 max-w-lg">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <div className="w-9 h-9 rounded-xl bg-brand-500/20 text-brand-300 flex items-center justify-center mb-3">
                  <Building2 className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2 className="text-sm font-bold text-white mb-1">Verified Inventory</h2>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Locality-indexed listings with media galleries and instant client matching.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center mb-3">
                  <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2 className="text-sm font-bold text-white mb-1">Owner Data Privacy</h2>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Sanitized client WhatsApp sharing with protected HttpOnly sessions.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-xs text-slate-300 pt-1">
              <span
                className={`w-2 h-2 rounded-full ${
                  isBackendConnected ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
              <span>
                API Status: {isBackendConnected ? 'Connected to Express Server' : 'Offline / Unavailable'}
              </span>
            </div>
          </div>

          <div className="w-full lg:col-span-5 flex justify-center">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-modal border border-slate-200 p-5 sm:p-8">
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center p-2.5 bg-brand-50 rounded-2xl border border-brand-100 mb-3">
                  <img
                    src="/happy_home_logo.png"
                    alt="Happy Home Rental"
                    className="w-10 h-10 object-contain"
                    onError={e => {
                      e.target.onerror = null;
                      e.target.src = '/logo.svg';
                    }}
                  />
                </div>
                <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                  {showForgotHelp ? 'Password Reset Policy' : 'Staff & Admin Sign In'}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {showForgotHelp
                    ? 'Administrator-managed credential recovery'
                    : 'Sign in with your authorized HAPPY HOME RENTAL account'}
                </p>
              </div>

              {showForgotHelp ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-brand-50 border border-brand-200 text-xs text-slate-700 space-y-2 leading-relaxed">
                    <div className="flex items-center gap-2 font-bold text-brand-900">
                      <KeyRound className="w-4 h-4 text-brand-600 shrink-0" />
                      <span>Contact Your Agency Administrator</span>
                    </div>
                    <p>
                      For security, password resets are handled exclusively by your Agency Administrator from{' '}
                      <strong className="text-slate-900">Staff & Access Control</strong>.
                    </p>
                    <p className="text-slate-600">
                      Once issued a temporary password, sign in and update it immediately from your profile dialog.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowForgotHelp(false)}
                    className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer min-h-[42px]"
                  >
                    Back to Sign In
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

                  {successMessage && (
                    <div
                      role="status"
                      className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2.5 animate-ui-fade-in"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                      <span className="leading-relaxed font-medium">{successMessage}</span>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label htmlFor="login-email" className="ui-label">
                        Email Address <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative flex items-center">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                        <input
                          id="login-email"
                          type="email"
                          autoComplete="email"
                          required
                          value={email}
                          onChange={e => setEmail(e.target.value)}
                          placeholder="name@happyhomerental.in"
                          className="ui-input pl-10 py-2.5"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label htmlFor="login-password" className="text-xs font-semibold text-slate-700">
                          Password <span className="text-rose-500">*</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setShowForgotHelp(true);
                            setErrorMessage('');
                            setSuccessMessage('');
                          }}
                          className="text-xs text-brand-600 hover:text-brand-700 font-semibold hover:underline cursor-pointer"
                        >
                          Forgot Password?
                        </button>
                      </div>
                      <div className="relative flex items-center">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                        <input
                          id="login-password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          required
                          value={password}
                          onChange={e => setPassword(e.target.value)}
                          placeholder="Enter your password"
                          className="ui-input pl-10 pr-10 py-2.5"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-2 p-1.5 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer"
                          title={showPassword ? 'Hide password' : 'Show password'}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full py-2.5 px-4 bg-brand-600 hover:bg-brand-700 active:scale-[0.99] text-white rounded-xl text-xs sm:text-sm font-semibold shadow-sm disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all cursor-pointer min-h-[44px]"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Signing in...</span>
                        </>
                      ) : (
                        <>
                          <span>Sign In to Workspace</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>

                  <div className="mt-5 pt-5 border-t border-slate-100 text-center text-xs text-slate-600">
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                      <span>New team member? </span>
                      <button
                        type="button"
                        onClick={onNavigateToRequestAccount}
                        className="font-semibold text-brand-600 hover:text-brand-700 hover:underline cursor-pointer inline-flex items-center gap-1"
                      >
                        <span>Request Staff Account</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 border-t border-white/10 text-xs text-slate-300 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-bold text-white">HAPPY HOME RENTAL</span>
          <span aria-hidden="true">•</span>
          <span>Staff & Property Operations</span>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-slate-300">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>HttpOnly Cookie Sessions & Strict RBAC</span>
        </div>
      </footer>
    </div>
  );
}
