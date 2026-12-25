import { CheckCircle2, Sparkles } from 'lucide-react';
import {
  APP_VERSION,
  LATEST_RELEASE_DATE,
  LATEST_RELEASE_NOTES,
} from '../data/changelog';

interface WhatsNewModalProps {
  open: boolean;
  onAcknowledge: () => void;
}

/**
 * Mandatory post-update notice shown automatically after installing a new version.
 * Cannot be dismissed by tapping outside or pressing Escape — only by pressing «فهمت».
 */
export function WhatsNewModal({ open, onAcknowledge }: WhatsNewModalProps) {
  if (!open) return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="whats-new-title"
      className="fixed inset-0 z-[94] flex items-center justify-center p-4 bg-[#030f0c]/82 sm:backdrop-blur-md touch-none overscroll-none"
    >
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#111920] border border-[#e3e1da] dark:border-[#23313d] shadow-[0_24px_70px_rgba(0,0,0,0.45)] overflow-hidden">
        {/* Emerald & gold header */}
        <div className="bg-gradient-to-b from-[#0b473a] to-[#083027] px-5 pt-6 pb-5 text-white text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-[#dfc890]/35 text-[#f3dfad] text-[11px] font-medium mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="tabular-nums">التحديث الجديد · {APP_VERSION}</span>
          </div>
          <h2 id="whats-new-title" className="font-display text-2xl font-bold leading-snug">
            ما الجديد في هذا التحديث؟
          </h2>
          <p className="text-xs text-[#cce7df] mt-1.5 leading-relaxed">
            {LATEST_RELEASE_DATE} — إليك ما أضيف في هذا التحديث الأخير فقط
          </p>
        </div>

        {/* Release notes list */}
        <div className="px-4 sm:px-5 py-4 space-y-2.5 max-h-[56dvh] overflow-y-auto overscroll-contain touch-pan-y">
          {LATEST_RELEASE_NOTES.map((item) => (
            <div
              key={item.title}
              className="flex items-start gap-3 p-3 rounded-2xl bg-[#f6f5f1] dark:bg-[#16202a] border border-[#eae8e1] dark:border-[#222f3c]"
            >
              <div className="w-7 h-7 rounded-lg bg-[#0f5c4d]/12 dark:bg-[#2ea88e]/18 text-[#0f5c4d] dark:text-[#66d9be] flex items-center justify-center shrink-0 mt-0.5">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-[13px] sm:text-sm font-semibold text-[#16221f] dark:text-[#eef2f0] leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs text-[#5d6c67] dark:text-[#96a6b2] leading-relaxed mt-0.5">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Single mandatory acknowledge button */}
        <div className="px-4 sm:px-5 pb-5 pt-2">
          <button
            type="button"
            onClick={onAcknowledge}
            className="w-full min-h-[48px] rounded-2xl bg-[#0f5c4d] hover:bg-[#0c4b3f] dark:bg-[#22856f] dark:hover:bg-[#1d7360] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            فهمت
          </button>
        </div>
      </div>
    </div>
  );
}
