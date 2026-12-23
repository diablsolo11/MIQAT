import type { CalculationMethod, CityLocation } from '../types';

export const CALCULATION_METHODS: CalculationMethod[] = [
  {
    id: 19,
    nameAr: 'وزارة الشؤون الدينية والأوقاف (الجزائر)',
    shortAr: 'الجزائر (الأوقاف)',
    fajrAngle: 18,
    ishaAngle: 17,
  },
  {
    id: 3,
    nameAr: 'رابطة العالم الإسلامي',
    shortAr: 'رابطة العالم الإسلامي',
    fajrAngle: 18,
    ishaAngle: 17,
  },
  {
    id: 4,
    nameAr: 'أم القرى (مكة المكرمة)',
    shortAr: 'أم القرى',
    fajrAngle: 18.5,
    ishaAngle: 0,
    ishaInterval: 90,
  },
  {
    id: 5,
    nameAr: 'الهيئة المصرية العامة للمساحة',
    shortAr: 'الهيئة المصرية',
    fajrAngle: 19.5,
    ishaAngle: 17.5,
  },
  {
    id: 18,
    nameAr: 'تونس (وزارة الشؤون الدينية)',
    shortAr: 'تونس',
    fajrAngle: 18,
    ishaAngle: 18,
  },
  {
    id: 21,
    nameAr: 'المغرب (وزارة الأوقاف)',
    shortAr: 'المغرب',
    fajrAngle: 19,
    ishaAngle: 17,
  },
  {
    id: 2,
    nameAr: 'الجمعية الإسلامية لأمريكا الشمالية (ISNA)',
    shortAr: 'ISNA',
    fajrAngle: 15,
    ishaAngle: 15,
  },
  {
    id: 12,
    nameAr: 'اتحاد المنظمات الإسلامية في فرنسا',
    shortAr: 'فرنسا (UOIF)',
    fajrAngle: 12,
    ishaAngle: 12,
  },
];

export const ALGERIAN_WILAYAS: CityLocation[] = [
  { id: 'dz-01', wilayaCode: '01', nameAr: 'أدرار', nameLatin: 'Adrar', countryAr: 'الجزائر', lat: 27.8742, lng: -0.2939, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-02', wilayaCode: '02', nameAr: 'الشلف', nameLatin: 'Chlef', countryAr: 'الجزائر', lat: 36.1652, lng: 1.3345, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-03', wilayaCode: '03', nameAr: 'الأغواط', nameLatin: 'Laghouat', countryAr: 'الجزائر', lat: 33.8, lng: 2.8651, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-04', wilayaCode: '04', nameAr: 'أم البواقي', nameLatin: 'Oum El Bouaghi', countryAr: 'الجزائر', lat: 35.8754, lng: 7.1135, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-05', wilayaCode: '05', nameAr: 'باتنة', nameLatin: 'Batna', countryAr: 'الجزائر', lat: 35.5559, lng: 6.1741, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-06', wilayaCode: '06', nameAr: 'بجاية', nameLatin: 'Bejaia', countryAr: 'الجزائر', lat: 36.7509, lng: 5.0567, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-07', wilayaCode: '07', nameAr: 'بسكرة', nameLatin: 'Biskra', countryAr: 'الجزائر', lat: 34.8449, lng: 5.7248, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-08', wilayaCode: '08', nameAr: 'بشار', nameLatin: 'Bechar', countryAr: 'الجزائر', lat: 31.6167, lng: -2.2167, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-09', wilayaCode: '09', nameAr: 'البليدة', nameLatin: 'Blida', countryAr: 'الجزائر', lat: 36.4702, lng: 2.8277, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-10', wilayaCode: '10', nameAr: 'البويرة', nameLatin: 'Bouira', countryAr: 'الجزائر', lat: 36.3749, lng: 3.902, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-11', wilayaCode: '11', nameAr: 'تمنراست', nameLatin: 'Tamanrasset', countryAr: 'الجزائر', lat: 22.785, lng: 5.5228, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-12', wilayaCode: '12', nameAr: 'تبسة', nameLatin: 'Tebessa', countryAr: 'الجزائر', lat: 35.4042, lng: 8.1242, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-13', wilayaCode: '13', nameAr: 'تلمسان', nameLatin: 'Tlemcen', countryAr: 'الجزائر', lat: 34.8783, lng: -1.315, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-14', wilayaCode: '14', nameAr: 'تيارت', nameLatin: 'Tiaret', countryAr: 'الجزائر', lat: 35.371, lng: 1.317, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-15', wilayaCode: '15', nameAr: 'تيزي وزو', nameLatin: 'Tizi Ouzou', countryAr: 'الجزائر', lat: 36.7118, lng: 4.0459, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-16', wilayaCode: '16', nameAr: 'الجزائر العاصمة', nameLatin: 'Algiers', countryAr: 'الجزائر', lat: 36.7538, lng: 3.0588, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-17', wilayaCode: '17', nameAr: 'الجلفة', nameLatin: 'Djelfa', countryAr: 'الجزائر', lat: 34.6728, lng: 3.263, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-18', wilayaCode: '18', nameAr: 'جيجل', nameLatin: 'Jijel', countryAr: 'الجزائر', lat: 36.8206, lng: 5.7667, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-19', wilayaCode: '19', nameAr: 'سطيف', nameLatin: 'Setif', countryAr: 'الجزائر', lat: 36.1911, lng: 5.4137, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-20', wilayaCode: '20', nameAr: 'سعيدة', nameLatin: 'Saida', countryAr: 'الجزائر', lat: 34.8303, lng: 0.1517, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-21', wilayaCode: '21', nameAr: 'سكيكدة', nameLatin: 'Skikda', countryAr: 'الجزائر', lat: 36.8762, lng: 6.9092, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-22', wilayaCode: '22', nameAr: 'سيدي بلعباس', nameLatin: 'Sidi Bel Abbes', countryAr: 'الجزائر', lat: 35.1899, lng: -0.6309, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-23', wilayaCode: '23', nameAr: 'عنابة', nameLatin: 'Annaba', countryAr: 'الجزائر', lat: 36.9, lng: 7.7667, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-24', wilayaCode: '24', nameAr: 'قالمة', nameLatin: 'Guelma', countryAr: 'الجزائر', lat: 36.4621, lng: 7.4261, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-25', wilayaCode: '25', nameAr: 'قسنطينة', nameLatin: 'Constantine', countryAr: 'الجزائر', lat: 36.365, lng: 6.6147, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-26', wilayaCode: '26', nameAr: 'المدية', nameLatin: 'Medea', countryAr: 'الجزائر', lat: 36.2642, lng: 2.7539, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-27', wilayaCode: '27', nameAr: 'مستغانم', nameLatin: 'Mostaganem', countryAr: 'الجزائر', lat: 35.9312, lng: 0.0892, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-28', wilayaCode: '28', nameAr: 'المسيلة', nameLatin: 'M’Sila', countryAr: 'الجزائر', lat: 35.7058, lng: 4.5419, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-29', wilayaCode: '29', nameAr: 'معسكر', nameLatin: 'Mascara', countryAr: 'الجزائر', lat: 35.3966, lng: 0.1403, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-30', wilayaCode: '30', nameAr: 'ورقلة', nameLatin: 'Ouargla', countryAr: 'الجزائر', lat: 31.9493, lng: 5.325, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-31', wilayaCode: '31', nameAr: 'وهران', nameLatin: 'Oran', countryAr: 'الجزائر', lat: 35.6976, lng: -0.6337, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-32', wilayaCode: '32', nameAr: 'البيض', nameLatin: 'El Bayadh', countryAr: 'الجزائر', lat: 33.6832, lng: 1.0193, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-33', wilayaCode: '33', nameAr: 'إليزي', nameLatin: 'Illizi', countryAr: 'الجزائر', lat: 26.4833, lng: 8.4667, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-34', wilayaCode: '34', nameAr: 'برج بوعريريج', nameLatin: 'Bordj Bou Arreridj', countryAr: 'الجزائر', lat: 36.0732, lng: 4.7611, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-35', wilayaCode: '35', nameAr: 'بومرداس', nameLatin: 'Boumerdes', countryAr: 'الجزائر', lat: 36.7564, lng: 3.4772, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-36', wilayaCode: '36', nameAr: 'الطارف', nameLatin: 'El Tarf', countryAr: 'الجزائر', lat: 36.7672, lng: 8.3138, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-37', wilayaCode: '37', nameAr: 'تندوف', nameLatin: 'Tindouf', countryAr: 'الجزائر', lat: 27.6711, lng: -8.1474, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-38', wilayaCode: '38', nameAr: 'تيسمسيلت', nameLatin: 'Tissemsilt', countryAr: 'الجزائر', lat: 35.6072, lng: 1.8108, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-39', wilayaCode: '39', nameAr: 'الوادي', nameLatin: 'El Oued', countryAr: 'الجزائر', lat: 33.3683, lng: 6.8674, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-40', wilayaCode: '40', nameAr: 'خنشلة', nameLatin: 'Khenchela', countryAr: 'الجزائر', lat: 35.4358, lng: 7.1433, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-41', wilayaCode: '41', nameAr: 'سوق أهراس', nameLatin: 'Souk Ahras', countryAr: 'الجزائر', lat: 36.2864, lng: 7.9511, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-42', wilayaCode: '42', nameAr: 'تيبازة', nameLatin: 'Tipaza', countryAr: 'الجزائر', lat: 36.5897, lng: 2.4475, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-43', wilayaCode: '43', nameAr: 'ميلة', nameLatin: 'Mila', countryAr: 'الجزائر', lat: 36.4503, lng: 6.2644, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-44', wilayaCode: '44', nameAr: 'عين الدفلى', nameLatin: 'Ain Defla', countryAr: 'الجزائر', lat: 36.264, lng: 1.9679, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-45', wilayaCode: '45', nameAr: 'النعامة', nameLatin: 'Naama', countryAr: 'الجزائر', lat: 33.2667, lng: -0.3167, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-46', wilayaCode: '46', nameAr: 'عين تموشنت', nameLatin: 'Ain Temouchent', countryAr: 'الجزائر', lat: 35.2975, lng: -1.1404, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-47', wilayaCode: '47', nameAr: 'غرداية', nameLatin: 'Ghardaia', countryAr: 'الجزائر', lat: 32.4909, lng: 3.6735, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-48', wilayaCode: '48', nameAr: 'غليزان', nameLatin: 'Relizane', countryAr: 'الجزائر', lat: 35.7373, lng: 0.556, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-49', wilayaCode: '49', nameAr: 'تيميمون', nameLatin: 'Timimoun', countryAr: 'الجزائر', lat: 29.2639, lng: 0.231, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-50', wilayaCode: '50', nameAr: 'برج باجي مختار', nameLatin: 'Bordj Badji Mokhtar', countryAr: 'الجزائر', lat: 21.3275, lng: 0.955, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-51', wilayaCode: '51', nameAr: 'أولاد جلال', nameLatin: 'Ouled Djellal', countryAr: 'الجزائر', lat: 34.4333, lng: 5.0667, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-52', wilayaCode: '52', nameAr: 'بني عباس', nameLatin: 'Beni Abbes', countryAr: 'الجزائر', lat: 30.1328, lng: -2.1672, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-53', wilayaCode: '53', nameAr: 'عين صالح', nameLatin: 'In Salah', countryAr: 'الجزائر', lat: 27.1935, lng: 2.4607, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-54', wilayaCode: '54', nameAr: 'عين قزام', nameLatin: 'In Guezzam', countryAr: 'الجزائر', lat: 19.5667, lng: 5.7667, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-55', wilayaCode: '55', nameAr: 'تقرت', nameLatin: 'Touggourt', countryAr: 'الجزائر', lat: 33.1053, lng: 6.0579, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-56', wilayaCode: '56', nameAr: 'جانت', nameLatin: 'Djanet', countryAr: 'الجزائر', lat: 24.5534, lng: 9.485, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-57', wilayaCode: '57', nameAr: 'المغير', nameLatin: 'El M’Ghair', countryAr: 'الجزائر', lat: 33.95, lng: 5.9242, timezone: 'Africa/Algiers', isAlgeria: true },
  { id: 'dz-58', wilayaCode: '58', nameAr: 'المنيعة', nameLatin: 'El Meniaa', countryAr: 'الجزائر', lat: 30.5833, lng: 2.8833, timezone: 'Africa/Algiers', isAlgeria: true },
];

export const WORLD_CITIES: CityLocation[] = [
  { id: 'sa-makkah', nameAr: 'مكة المكرمة', nameLatin: 'Makkah', countryAr: 'السعودية', lat: 21.4225, lng: 39.8262, timezone: 'Asia/Riyadh' },
  { id: 'sa-madinah', nameAr: 'المدينة المنورة', nameLatin: 'Madinah', countryAr: 'السعودية', lat: 24.4672, lng: 39.6112, timezone: 'Asia/Riyadh' },
  { id: 'ps-quds', nameAr: 'القدس الشريف', nameLatin: 'Jerusalem', countryAr: 'فلسطين', lat: 31.7767, lng: 35.2345, timezone: 'Asia/Jerusalem' },
  { id: 'tn-tunis', nameAr: 'تونس', nameLatin: 'Tunis', countryAr: 'تونس', lat: 36.8065, lng: 10.1815, timezone: 'Africa/Tunis' },
  { id: 'ma-casa', nameAr: 'الدار البيضاء', nameLatin: 'Casablanca', countryAr: 'المغرب', lat: 33.5731, lng: -7.5898, timezone: 'Africa/Casablanca' },
  { id: 'ma-rabat', nameAr: 'الرباط', nameLatin: 'Rabat', countryAr: 'المغرب', lat: 34.0209, lng: -6.8416, timezone: 'Africa/Casablanca' },
  { id: 'eg-cairo', nameAr: 'القاهرة', nameLatin: 'Cairo', countryAr: 'مصر', lat: 30.0444, lng: 31.2357, timezone: 'Africa/Cairo' },
  { id: 'sa-riyadh', nameAr: 'الرياض', nameLatin: 'Riyadh', countryAr: 'السعودية', lat: 24.7136, lng: 46.6753, timezone: 'Asia/Riyadh' },
  { id: 'ae-dubai', nameAr: 'دبي', nameLatin: 'Dubai', countryAr: 'الإمارات', lat: 25.2048, lng: 55.2708, timezone: 'Asia/Dubai' },
  { id: 'qa-doha', nameAr: 'الدوحة', nameLatin: 'Doha', countryAr: 'قطر', lat: 25.2854, lng: 51.531, timezone: 'Asia/Qatar' },
  { id: 'tr-istanbul', nameAr: 'إسطنبول', nameLatin: 'Istanbul', countryAr: 'تركيا', lat: 41.0082, lng: 28.9784, timezone: 'Europe/Istanbul' },
  { id: 'fr-paris', nameAr: 'باريس', nameLatin: 'Paris', countryAr: 'فرنسا', lat: 48.8566, lng: 2.3522, timezone: 'Europe/Paris' },
  { id: 'fr-marseille', nameAr: 'مرسيليا', nameLatin: 'Marseille', countryAr: 'فرنسا', lat: 43.2965, lng: 5.3698, timezone: 'Europe/Paris' },
  { id: 'gb-london', nameAr: 'لندن', nameLatin: 'London', countryAr: 'بريطانيا', lat: 51.5072, lng: -0.1276, timezone: 'Europe/London' },
  { id: 'ca-montreal', nameAr: 'مونتريال', nameLatin: 'Montreal', countryAr: 'كندا', lat: 45.5017, lng: -73.5673, timezone: 'America/Toronto' },
];

export const ALL_CITIES: CityLocation[] = [...ALGERIAN_WILAYAS, ...WORLD_CITIES];

export const DEFAULT_CITY: CityLocation = ALGERIAN_WILAYAS.find((c) => c.id === 'dz-16')!;

/** Returns mosque-standard Iqamah waiting minutes tailored to each country/region. */
export function getRegionalIqamahDelays(city: CityLocation): Record<'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha', number> {
  if (city.isAlgeria || city.countryAr === 'الجزائر') {
    return { Fajr: 20, Dhuhr: 15, Asr: 15, Maghrib: 5, Isha: 15 };
  }
  switch (city.countryAr) {
    case 'السعودية':
    case 'الإمارات':
    case 'قطر':
    case 'الكويت':
    case 'البحرين':
    case 'عمان':
      return { Fajr: 25, Dhuhr: 20, Asr: 20, Maghrib: 10, Isha: 20 };
    case 'المغرب':
    case 'تونس':
    case 'ليبيا':
    case 'موريتانيا':
      return { Fajr: 20, Dhuhr: 15, Asr: 15, Maghrib: 5, Isha: 15 };
    case 'مصر':
    case 'فلسطين':
    case 'الأردن':
    case 'سوريا':
    case 'لبنان':
    case 'العراق':
      return { Fajr: 20, Dhuhr: 15, Asr: 15, Maghrib: 10, Isha: 15 };
    case 'تركيا':
      return { Fajr: 20, Dhuhr: 15, Asr: 15, Maghrib: 5, Isha: 15 };
    default:
      return { Fajr: 15, Dhuhr: 10, Asr: 10, Maghrib: 5, Isha: 10 };
  }
}

/** Returns mosque-standard 1st Adhan lead times (minutes before Fajr / Jumu'ah) tailored by region. */
export function getRegionalFirstAdhanDelays(city: CityLocation): {
  fajrFirst: number;
  jumuahFirst: number;
} {
  if (city.isAlgeria || city.countryAr === 'الجزائر') {
    return { fajrFirst: 30, jumuahFirst: 30 };
  }
  switch (city.countryAr) {
    case 'السعودية':
    case 'الإمارات':
    case 'قطر':
    case 'الكويت':
    case 'البحرين':
    case 'عمان':
      return { fajrFirst: 60, jumuahFirst: 30 };
    case 'المغرب':
    case 'تونس':
    case 'ليبيا':
    case 'موريتانيا':
    case 'مصر':
    case 'فلسطين':
    case 'الأردن':
    case 'سوريا':
    case 'لبنان':
    case 'العراق':
    case 'تركيا':
      return { fajrFirst: 30, jumuahFirst: 30 };
    default:
      return { fajrFirst: 20, jumuahFirst: 20 };
  }
}
