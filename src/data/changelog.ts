export const APP_VERSION = '2.6.9';

export interface ReleaseNoteItem {
  title: string;
  desc: string;
}

export const LATEST_RELEASE_DATE = 'ديسمبر 2026';

/** Keep ONLY the current release's changes here (do not accumulate previous versions). */
export const LATEST_RELEASE_NOTES: ReleaseNoteItem[] = [
  {
    title: 'إصلاح بوصلة القبلة وتثبيت الاتجاه',
    desc: 'تحسين دقة وسلاسة حركة البوصلة باستخدام تحديث مباشر خفيف على المعالج ودعم أوسع لحساسات الهواتف.',
  },
  {
    title: 'تحسين الأداء للأجهزة ذات 4 جيجابايت رام',
    desc: 'تخفيف استهلاك الذاكرة في الشاشة الرئيسية والبوصلة مع تسريع الرسومات لتقليل التقطيع والحرارة.',
  },
  {
    title: 'تفعيل تحديثات الواجهة التلقائية (OTA)',
    desc: 'دعم تحميل وتطبيق تحديثات الواجهة الخفيفة تلقائياً داخل التطبيق دون الحاجة لإعادة تنزيل ملف APK كامل في كل مرة.',
  },
];
