export const APP_VERSION = '2.7.1';

export interface ReleaseNoteItem {
  title: string;
  desc: string;
}

export const LATEST_RELEASE_DATE = 'ديسمبر 2026';

/** Keep ONLY the current release's changes here (do not accumulate previous versions). */
export const LATEST_RELEASE_NOTES: ReleaseNoteItem[] = [
  {
    title: 'تحديث مواقيت الصلاة تلقائياً كل يوم',
    desc: 'مزامنة المواقيت اليومية وتغطية الأسبوع القادم تلقائياً مع بداية كل يوم أو عند عودة الإنترنت مع حفظها للعمل دون اتصال.',
  },
  {
    title: 'إضافة صلاة الضحى مع وقتها والتذكير بها',
    desc: 'عرض وقت بداية صلاة الضحى ونهايتها وأفضل أوقاتها داخل جدول مواقيت اليوم مع إمكانية تفعيل تذكير يومي لها.',
  },
  {
    title: 'أصوات جديدة لدعاء بعد الأذان تعمل دون إنترنت',
    desc: 'إضافة 5 أصوات جديدة ومتنوعة لدعاء بعد الأذان (مع الصلاة الإبراهيمية، ومع «رضينا بالله رباً»، وصوت خاشع، ومختصر، وبزيادة «إنك لا تخلف الميعاد») مع مزامنة النص على شاشة الأذان.',
  },
];
