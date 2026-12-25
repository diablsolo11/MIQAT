import { useEffect, useMemo } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Loader2,
  Settings,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { NativeUpdateState } from '../lib/deviceBridge';

interface UpdateAvailableModalProps {
  state: NativeUpdateState | null;
  onStartUpdate: () => void;
  onCancelDownload: () => void;
  onOpenInstallSettings: () => void;
}

interface ParsedNoteItem {
  title: string;
  desc: string;
}

function parseChangelog(raw: string): ParsedNoteItem[] {
  const result: ParsedNoteItem[] = [];
  const lines = (raw || '').split(/\r?\n/);

  for (const rawLine of lines) {
    let clean = rawLine.trim();
    if (!clean) continue;
    clean = clean.replace(/^[•\-*▪▫–—\u2022\u25CF]+\s*/, '').trim();
    if (!clean) continue;

    const sepIdx = clean.indexOf(' — ');
    if (sepIdx > 0) {
      const title = clean.slice(0, sepIdx).trim();
      const desc = clean.slice(sepIdx + 3).trim();
      if (title) {
        result.push({ title, desc });
        continue;
      }
    }
    result.push({ title: clean, desc: '' });
  }

  if (result.length === 0) {
    result.push({
      title: 'تحسينات عامة وإصلاحات في الأداء',
      desc: 'تم تحسين استقرار التطبيق وسرعة الاستجابة لتجربة أفضل على جميع الهواتف.',
    });
  }

  return result;
}

function formatBytesMb(bytes: number): string {
  const mb = Math.max(0, bytes) / (1024 * 1024);
  return mb.toFixed(1);
}

/**
 * Mandatory pre-update modal rendered inside the app WebView so it matches
 * WhatsNewModal and Miqat's exact typography, emerald/gold palette, icons, and dark/light theme.
 * Cannot be dismissed by tapping outside or pressing Escape/Back — only by updating.
 */
export function UpdateAvailableModal({
  state,
  onStartUpdate,
  onCancelDownload,
  onOpenInstallSettings,
}: UpdateAvailableModalProps) {
  const isOpen = Boolean(state && state.status !== 'idle');

  // Lock background page scroll completely while update modal is active
  useEffect(() => {
    if (!isOpen) return;
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
    };
  }, [isOpen]);

  const notes = useMemo(
    () => parseChangelog(state?.changelog ?? ''),
    [state?.changelog]
  );

  if (!isOpen || !state) return null;

  const versionLabel = state.versionName || String(state.versionCode || '');
  const isDownloading = state.status === 'downloading';
  const isInstalling = state.status === 'installing';
  const isPermission = state.status === 'permission_required';
  const isError = state.status === 'error';

  const clampedProgress =
    typeof state.progress === 'number' && state.progress >= 0
      ? Math.min(100, Math.max(0, Math.round(state.progress)))
      : -1;

  let badgeText = `التحديث الجديد · ${versionLabel}`;
  let headingText = 'يتوفر تحديث جديد الآن';
  let subtitleText = 'إليك أبرز الإضافات والتعديلات في هذا الإصدار من ميقات';

  if (isDownloading) {
    badgeText = `جاري التحديث · ${versionLabel}`;
    headingText = 'جاري تحميل التحديث...';
    subtitleText = 'يرجى الانتظار قليلاً، سيتم فتح مثبّت التحديث مباشرة داخل التطبيق';
  } else if (isInstalling) {
    badgeText = `جاري التثبيت · ${versionLabel}`;
    headingText = 'جاري فتح مثبّت التحديث...';
    subtitleText = 'اتبع خطوة التثبيت لإكمال الترقية إلى الإصدار الأحدث من ميقات';
  } else if (isPermission) {
    badgeText = `خطوة مطلوبة · ${versionLabel}`;
    headingText = 'تفعيل صلاحية التثبيت';
    subtitleText = 'اسمح لتطبيق ميقات بتثبيت التحديثات لإكمال الترقية تلقائياً';
  }

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="app-update-title"
      className="fixed inset-0 z-[98] flex items-center justify-center p-4 bg-[#030f0c]/82 sm:backdrop-blur-md touch-none overscroll-none"
    >
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#111920] border border-[#e3e1da] dark:border-[#23313d] shadow-[0_24px_70px_rgba(0,0,0,0.45)] overflow-hidden">
        {/* Emerald & gold header — identical to WhatsNewModal */}
        <div className="bg-gradient-to-b from-[#0b473a] to-[#083027] px-5 pt-6 pb-5 text-white text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-[#dfc890]/35 text-[#f3dfad] text-[11px] font-medium mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="tabular-nums">{badgeText}</span>
          </div>
          <h2 id="app-update-title" className="font-display text-2xl font-bold leading-snug">
            {headingText}
          </h2>
          <p className="text-xs text-[#cce7df] mt-1.5 leading-relaxed">
            {subtitleText}
          </p>
        </div>

        {/* Phase 1: Available / Error — Feature cards identical to WhatsNewModal */}
        {(state.status === 'available' || isError) && (
          <>
            <div className="px-4 sm:px-5 py-4 space-y-2.5 max-h-[52dvh] overflow-y-auto overscroll-contain touch-pan-y">
              {isError && state.errorMessage && (
                <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#fdf2f2] dark:bg-[#2a1517] border border-[#f5c2c7] dark:border-[#5c262b] text-[#9b2c2c] dark:text-[#fca5a5]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <p className="text-xs leading-relaxed font-medium">{state.errorMessage}</p>
                </div>
              )}

              {notes.map((item, idx) => (
                <div
                  key={`${item.title}-${idx}`}
                  className="flex items-start gap-3 p-3 rounded-2xl bg-[#f6f5f1] dark:bg-[#16202a] border border-[#eae8e1] dark:border-[#222f3c]"
                >
                  <div className="w-7 h-7 rounded-lg bg-[#0f5c4d]/12 dark:bg-[#2ea88e]/18 text-[#0f5c4d] dark:text-[#66d9be] flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[13px] sm:text-sm font-semibold text-[#16221f] dark:text-[#eef2f0] leading-snug">
                      {item.title}
                    </h3>
                    {item.desc && (
                      <p className="text-xs text-[#5d6c67] dark:text-[#96a6b2] leading-relaxed mt-0.5">
                        {item.desc}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Single mandatory "تحديث الآن" button */}
            <div className="px-4 sm:px-5 pb-5 pt-2">
              <button
                type="button"
                onClick={onStartUpdate}
                className="w-full min-h-[48px] rounded-2xl bg-[#0f5c4d] hover:bg-[#0c4b3f] active:scale-[0.99] dark:bg-[#22856f] dark:hover:bg-[#1d7360] text-white text-sm font-semibold transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm"
              >
                <Download className="w-4 h-4" />
                <span>تحديث الآن</span>
              </button>
            </div>
          </>
        )}

        {/* Phase 2: Downloading / Installing */}
        {(isDownloading || isInstalling) && (
          <>
            <div className="px-4 sm:px-5 py-5">
              <div className="p-4 rounded-2xl bg-[#f6f5f1] dark:bg-[#16202a] border border-[#eae8e1] dark:border-[#222f3c] space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#5d6c67] dark:text-[#96a6b2]">
                    <Loader2 className="w-4 h-4 animate-spin text-[#0f5c4d] dark:text-[#66d9be]" />
                    <span>
                      {isInstalling
                        ? 'اكتمل التحميل، جاري التشغيل...'
                        : clampedProgress >= 0 && state.totalBytes > 0
                          ? `${formatBytesMb(state.downloadedBytes)} / ${formatBytesMb(state.totalBytes)} MB`
                          : state.downloadedBytes > 0
                            ? `${formatBytesMb(state.downloadedBytes)} MB`
                            : 'جاري الاتصال بالخادم...'}
                    </span>
                  </div>
                  <span className="text-sm font-bold tabular-nums text-[#0f5c4d] dark:text-[#66d9be]">
                    {isInstalling
                      ? '100%'
                      : clampedProgress >= 0
                        ? `${clampedProgress}%`
                        : '...'}
                  </span>
                </div>

                {/* Smooth emerald progress bar */}
                <div className="w-full h-2.5 rounded-full bg-[#e3e1da] dark:bg-[#222f3c] overflow-hidden">
                  {isInstalling || clampedProgress >= 0 ? (
                    <div
                      className="h-full w-full rounded-full bg-gradient-to-l from-[#0f5c4d] to-[#2ea88e] origin-right transition-transform duration-200 ease-out will-change-transform"
                      style={{
                        transform: `scaleX(${isInstalling ? 1 : clampedProgress / 100})`,
                      }}
                    />
                  ) : (
                    <div className="h-full w-2/5 rounded-full bg-gradient-to-l from-[#0f5c4d] to-[#2ea88e] animate-pulse" />
                  )}
                </div>
              </div>
            </div>

            {isDownloading && (
              <div className="px-4 sm:px-5 pb-5 pt-1">
                <button
                  type="button"
                  onClick={onCancelDownload}
                  className="w-full min-h-[44px] rounded-2xl bg-[#f6f5f1] hover:bg-[#eceae2] dark:bg-[#16202a] dark:hover:bg-[#1c2834] border border-[#e3e1da] dark:border-[#23313d] text-[#5d6c67] dark:text-[#96a6b2] text-xs font-semibold transition-colors cursor-pointer"
                >
                  إلغاء التحميل
                </button>
              </div>
            )}
          </>
        )}

        {/* Phase 3: Install permission required (Android 8+) */}
        {isPermission && (
          <>
            <div className="px-4 sm:px-5 py-4 space-y-2.5">
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#f6f5f1] dark:bg-[#16202a] border border-[#eae8e1] dark:border-[#222f3c]">
                <div className="w-8 h-8 rounded-lg bg-[#0f5c4d]/12 dark:bg-[#2ea88e]/18 text-[#0f5c4d] dark:text-[#66d9be] flex items-center justify-center shrink-0 mt-0.5">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[13px] sm:text-sm font-semibold text-[#16221f] dark:text-[#eef2f0] leading-snug">
                    السماح بتثبيت التحديثات من هذا المصدر
                  </h3>
                  <p className="text-xs text-[#5d6c67] dark:text-[#96a6b2] leading-relaxed mt-1">
                    لتثبيت التحديث مباشرة داخل تطبيق ميقات، اضغط على «فتح الإعدادات» وفعّل خيار «السماح من هذا المصدر»، ثم ارجع للتطبيق ليبدأ التثبيت تلقائياً.
                  </p>
                </div>
              </div>
            </div>

            <div className="px-4 sm:px-5 pb-5 pt-2">
              <button
                type="button"
                onClick={onOpenInstallSettings}
                className="w-full min-h-[48px] rounded-2xl bg-[#0f5c4d] hover:bg-[#0c4b3f] active:scale-[0.99] dark:bg-[#22856f] dark:hover:bg-[#1d7360] text-white text-sm font-semibold transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm"
              >
                <Settings className="w-4 h-4" />
                <span>فتح الإعدادات</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
