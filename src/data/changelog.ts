export const APP_VERSION = '2.6.8';

export interface ReleaseNoteItem {
  title: string;
  desc: string;
}

export const LATEST_RELEASE_DATE = 'ديسمبر 2026';

/** Keep ONLY the current release's changes here (do not accumulate previous versions). */
export const LATEST_RELEASE_NOTES: ReleaseNoteItem[] = [
  {
    title: 'ظهور الأذان فوق التطبيقات الأخرى والشاشة المقفلة',
    desc: 'تفتح شاشة الأذان بملء الشاشة تلقائياً عند دخول الوقت سواء كانت الشاشة منطفئة أو مقفلة أو كنت داخل تطبيق آخر، مع طلب الصلاحية مباشرة عند التحديث.',
  },
  {
    title: 'الخروج بزر الرجوع مع استمرار الأذان',
    desc: 'عند الضغط على زر الرجوع الخاص بالهاتف تُغلق شاشة ملء الشاشة ويبقى صوت الأذان مشتغلاً في الخلفية.',
  },
];
