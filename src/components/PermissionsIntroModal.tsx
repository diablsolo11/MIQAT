import { BatteryCharging, BellRing, Layers, MapPin, ShieldAlert } from 'lucide-react';

interface PermissionsIntroModalProps {
  open: boolean;
  onAcknowledge: () => void;
}

const PERMISSION_ITEMS = [
  {
    icon: BellRing,
    title: 'التنبيهات والإشعارات',
    desc: 'لعرض بطاقة الصلاة القادمة وتشغيل الأذان والتذكير والإقامة حتى والتطبيق مغلق.',
  },
  {
    icon: MapPin,
    title: 'الموقع الجغرافي',
    desc: 'لتحديد ولايتك تلقائياً وحساب مواقيت الصلاة الدقيقة واتجاه القبلة.',
  },
  {
    icon: BatteryCharging,
    title: 'تجاوز وضع توفير الطاقة',
    desc: 'حتى لا يقوم النظام بإيقاف الأذان والتنبيهات عند تفعيل توفير البطارية.',
  },
  {
    icon: Layers,
    title: 'الظهور فوق التطبيقات وشاشة القفل',
    desc: 'لفتح شاشة الأذان بملء الشاشة تلقائياً عند دخول الوقت سواء كانت الشاشة مقفلة أو كنت داخل تطبيق آخر.',
  },
  {
    icon: ShieldAlert,
    title: 'العمل أثناء وضع عدم الإزعاج (DND)',
    desc: 'لضمان وصول تنبيه الصلاة في وقته، مع بقاء الوضع الصامت والاهتزاز باهتزاز فقط.',
  },
];

/**
 * Mandatory first-launch permissions notice.
 * Cannot be dismissed by tapping outside or pressing Escape — only by pressing «فهمت وموافق».
 */
export function PermissionsIntroModal({ open, onAcknowledge }: PermissionsIntroModalProps) {
  if (!open) return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="permissions-intro-title"
      className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-[#030f0c]/82 backdrop-blur-md touch-none overscroll-none"
    >
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#111920] border border-[#e3e1da] dark:border-[#23313d] shadow-[0_24px_70px_rgba(0,0,0,0.45)] overflow-hidden">
        {/* Subtle emerald header */}
        <div className="bg-gradient-to-b from-[#0b473a] to-[#083027] px-6 pt-6 pb-5 text-white text-center">
          <h2 id="permissions-intro-title" className="font-display text-2xl font-bold leading-snug">
            ملاحظة هامة حول الأذونات
          </h2>
          <p className="text-xs text-[#cce7df] mt-1.5 leading-relaxed">
            يرجى قراءة هذه الملاحظة قبل البدء لضمان عمل الأذان والتنبيهات في وقتها بدقة
          </p>
        </div>

        {/* Permission list */}
        <div className="px-5 py-5 space-y-3.5 max-h-[60dvh] overflow-y-auto">
          {PERMISSION_ITEMS.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="flex items-start gap-3 p-3 rounded-2xl bg-[#f6f5f1] dark:bg-[#16202a] border border-[#eae8e1] dark:border-[#222f3c]"
            >
              <div className="w-9 h-9 rounded-xl bg-[#0f5c4d]/12 dark:bg-[#2ea88e]/18 text-[#0f5c4d] dark:text-[#66d9be] flex items-center justify-center shrink-0 mt-0.5">
                <Icon className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-[#16221f] dark:text-[#eef2f0]">
                  {title}
                </h3>
                <p className="text-xs text-[#5d6c67] dark:text-[#96a6b2] leading-relaxed mt-0.5">
                  {desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Single required acknowledgement button */}
        <div className="px-5 pb-5 pt-1">
          <button
            type="button"
            onClick={onAcknowledge}
            className="w-full min-h-[48px] rounded-2xl bg-[#0f5c4d] hover:bg-[#0c4b3f] dark:bg-[#22856f] dark:hover:bg-[#1d7360] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            فهمت وموافق
          </button>
        </div>
      </div>
    </div>
  );
}
