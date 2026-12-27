export const APP_VERSION = '2.7.0';

export interface ReleaseNoteItem {
  title: string;
  desc: string;
}

export const LATEST_RELEASE_DATE = 'ديسمبر 2026';

/** Keep ONLY the current release's changes here (do not accumulate previous versions). */
export const LATEST_RELEASE_NOTES: ReleaseNoteItem[] = [
  {
    title: 'إضافة صلاة الضحى مع وقتها والتذكير بها',
    desc: 'عرض وقت بداية صلاة الضحى ونهايتها وأفضل أوقاتها داخل جدول مواقيت اليوم مع إمكانية تفعيل تذكير يومي لها.',
  },
  {
    title: 'قسم متكامل لأذكار وأدعية بعد الصلاة والضحى',
    desc: 'إضافة تبويب مخصص يضم أذكار بعد السلام، ومجموعة واسعة من الأدعية المأثورة بعد الصلاة والفجر والمغرب والضحى مع عدّاد تسبيح تفاعلي وتكبير للخط.',
  },
];
