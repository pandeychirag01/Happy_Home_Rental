import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';

const FeedbackContext = createContext(null);

const TOAST_STYLES = {
  success: {
    container: 'bg-white border-emerald-200 text-slate-900',
    iconWrap: 'bg-emerald-50 text-emerald-600',
    Icon: CheckCircle2
  },
  error: {
    container: 'bg-white border-rose-200 text-slate-900',
    iconWrap: 'bg-rose-50 text-rose-600',
    Icon: AlertCircle
  },
  warning: {
    container: 'bg-white border-amber-200 text-slate-900',
    iconWrap: 'bg-amber-50 text-amber-600',
    Icon: AlertTriangle
  },
  info: {
    container: 'bg-white border-brand-200 text-slate-900',
    iconWrap: 'bg-brand-50 text-brand-600',
    Icon: Info
  }
};

export function FeedbackProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState(null);
  const [promptState, setPromptState] = useState(null);
  const [promptValue, setPromptValue] = useState('');
  const confirmResolverRef = useRef(null);
  const promptResolverRef = useRef(null);

  const dismissToast = useCallback(id => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const notify = useCallback(
    (message, type = 'info', duration = 3500) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts(prev => [...prev.slice(-3), { id, message, type }]);
      if (duration > 0) {
        setTimeout(() => {
          dismissToast(id);
        }, duration);
      }
    },
    [dismissToast]
  );

  const toast = {
    success: (msg, duration) => notify(msg, 'success', duration),
    error: (msg, duration = 4500) => notify(msg, 'error', duration),
    warning: (msg, duration) => notify(msg, 'warning', duration),
    info: (msg, duration) => notify(msg, 'info', duration)
  };

  const confirm = useCallback(options => {
    return new Promise(resolve => {
      confirmResolverRef.current = resolve;
      setConfirmState({
        title: options.title || 'Confirm Action',
        description: options.description || 'Are you sure you want to continue?',
        confirmLabel: options.confirmLabel || 'Confirm',
        cancelLabel: options.cancelLabel || 'Cancel',
        tone: options.tone || 'danger'
      });
    });
  }, []);

  const closeConfirm = result => {
    const resolver = confirmResolverRef.current;
    confirmResolverRef.current = null;
    setConfirmState(null);
    if (resolver) resolver(result);
  };

  const promptInput = useCallback(options => {
    return new Promise(resolve => {
      promptResolverRef.current = resolve;
      setPromptValue(options.defaultValue || '');
      setPromptState({
        title: options.title || 'Enter Details',
        description: options.description || '',
        label: options.label || 'Notes',
        placeholder: options.placeholder || '',
        confirmLabel: options.confirmLabel || 'Save'
      });
    });
  }, []);

  const closePrompt = value => {
    const resolver = promptResolverRef.current;
    promptResolverRef.current = null;
    setPromptState(null);
    if (resolver) resolver(value);
  };

  return (
    <FeedbackContext.Provider value={{ toast, confirm, promptInput }}>
      {children}

      {/* Toast Stack */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-96 z-[70] flex flex-col gap-2 pointer-events-none"
      >
        {toasts.map(item => {
          const style = TOAST_STYLES[item.type] || TOAST_STYLES.info;
          const Icon = style.Icon;
          return (
            <div
              key={item.id}
              role="status"
              className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border shadow-dropdown animate-ui-slide-up ${style.container}`}
            >
              <div className={`p-1.5 rounded-lg shrink-0 ${style.iconWrap}`}>
                <Icon className="w-4 h-4" aria-hidden="true" />
              </div>
              <p className="text-xs font-medium text-slate-800 flex-1 pt-0.5 leading-relaxed">
                {item.message}
              </p>
              <button
                type="button"
                onClick={() => dismissToast(item.id)}
                aria-label="Dismiss notification"
                className="p-1 text-slate-400 hover:text-slate-700 rounded-md transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Confirmation Dialog */}
      <Modal
        isOpen={Boolean(confirmState)}
        onClose={() => closeConfirm(false)}
        title={confirmState?.title}
        icon={AlertTriangle}
        iconBg={
          confirmState?.tone === 'danger'
            ? 'bg-rose-50 text-rose-600'
            : 'bg-amber-50 text-amber-600'
        }
        size="sm"
        zIndex="z-[80]"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => closeConfirm(false)}>
              {confirmState?.cancelLabel}
            </Button>
            <Button
              variant={confirmState?.tone === 'danger' ? 'danger' : 'primary'}
              size="sm"
              onClick={() => closeConfirm(true)}
            >
              {confirmState?.confirmLabel}
            </Button>
          </div>
        }
      >
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          {confirmState?.description}
        </p>
      </Modal>

      {/* Prompt Input Modal (e.g. Site Visit Feedback) */}
      <Modal
        isOpen={Boolean(promptState)}
        onClose={() => closePrompt(null)}
        title={promptState?.title}
        subtitle={promptState?.description}
        size="md"
        zIndex="z-[80]"
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => closePrompt(null)}>
              Cancel
            </Button>
            <Button
              variant="success"
              size="sm"
              onClick={() => closePrompt(promptValue)}
            >
              {promptState?.confirmLabel}
            </Button>
          </div>
        }
      >
        <div>
          <label htmlFor="ui-prompt-textarea" className="ui-label">
            {promptState?.label}
          </label>
          <textarea
            id="ui-prompt-textarea"
            rows={4}
            autoFocus
            value={promptValue}
            onChange={e => setPromptValue(e.target.value)}
            placeholder={promptState?.placeholder}
            className="ui-textarea"
          />
        </div>
      </Modal>
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  const ctx = useContext(FeedbackContext);
  if (!ctx) {
    throw new Error('useFeedback must be used within FeedbackProvider');
  }
  return ctx;
}
