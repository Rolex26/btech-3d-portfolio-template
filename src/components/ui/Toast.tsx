import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { useMotionPreference } from '../../hooks/useMotionPreference';

export interface ToastMessage {
  id: number;
  kind: 'success' | 'error';
  text: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

/**
 * Non-intrusive accessible status toast for copy actions, resume exports, and form feedback.
 */
export function Toast({ toast, onDismiss }: ToastProps) {
  const { isReduced } = useMotionPreference();

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed right-4 top-20 z-50 flex max-w-sm flex-col gap-2"
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={isReduced ? false : { opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="glass-panel pointer-events-auto flex items-center gap-3 rounded-xl border border-[var(--border-strong)] px-4 py-3 text-sm text-[var(--text-primary)]"
          >
            {toast.kind === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent-success)]" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-[var(--accent-danger)]" />
            )}
            <span className="leading-snug">{toast.text}</span>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss notification"
              className="ml-1 cursor-pointer text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
