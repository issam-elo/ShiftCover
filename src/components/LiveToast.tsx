import React from 'react';
import { AnimatePresence, motion } from 'motion/react';

export interface LiveToastItem {
  id: string;
  kind: 'posted' | 'covered' | 'withdrawn';
  title: string;
  detail: string;
}

interface LiveToastProps {
  toast: LiveToastItem | null;
  onDismiss: () => void;
  onClickAction?: () => void;
}

export const LiveToast: React.FC<LiveToastProps> = ({
  toast,
  onDismiss,
  onClickAction,
}) => {
  const badgeStyles =
    toast?.kind === 'posted'
      ? 'bg-[#EFEBFF] dark:bg-[#2E2A66] text-[#5B3DF5] dark:text-[#D5CEFF]'
      : toast?.kind === 'covered'
      ? 'bg-[#E8F8EE] dark:bg-[#133322] text-[#15803D] dark:text-[#86EFAC]'
      : 'bg-[#FFF1F0] dark:bg-[#2B1214] text-[#B3261E] dark:text-[#FFB4AB]';

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 14, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
          className="fixed bottom-[64px] left-3 right-3 md:left-auto md:bottom-6 md:right-6 md:w-[360px] z-40 pointer-events-auto"
        >
          <div className="bg-white dark:bg-[#1C1A3A] border border-[#DDDCEA] dark:border-[#38336E] rounded-[18px] p-3 shadow-[0_14px_38px_rgba(20,18,43,0.18)] dark:shadow-[0_14px_38px_rgba(0,0,0,0.5)] flex items-start gap-2.5">
            <span
              aria-hidden="true"
              className={`w-8 h-8 rounded-full grid place-items-center shrink-0 ${badgeStyles}`}
            >
              {toast.kind === 'posted' ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              ) : toast.kind === 'covered' ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <path d="M5 12h14" />
                </svg>
              )}
            </span>

            <div className="flex-1 min-w-0">
              <div className="font-extrabold text-[13px] text-[#14122B] dark:text-[#F1F0FF] leading-snug">
                {toast.title}
              </div>
              <div className="text-[12px] font-medium text-[#55546F] dark:text-[#B5B2DC] leading-snug mt-0.5">
                {toast.detail}
              </div>
              {toast.kind === 'posted' && onClickAction && (
                <button
                  type="button"
                  onClick={onClickAction}
                  className="mt-1.5 border-0 bg-transparent p-0 text-[12px] font-bold text-[#4A2FE0] dark:text-[#D5CEFF] cursor-pointer hover:underline"
                >
                  View on board →
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss notification"
              className="w-7 h-7 rounded-full border-0 bg-[#ECEDF4] dark:bg-[#2A2658] text-[#55546F] dark:text-[#B5B2DC] grid place-items-center shrink-0 cursor-pointer hover:text-[#14122B] dark:hover:text-white"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
