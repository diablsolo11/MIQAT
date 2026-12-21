import { ALGERIAN_WILAYAS, WORLD_CITIES } from '../data/cities';
import type { CityLocation } from '../types';

const degToRad = (d: number) => (d * Math.PI) / 180;

/** Haversine distance in kilometers between two coordinates. */
export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = degToRad(lat2 - lat1);
  const dLng = degToRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(degToRad(lat1)) *
      Math.cos(degToRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function isInsideAlgeriaBounds(lat: number, lng: number): boolean {
  return lat >= 18.8 && lat <= 37.3 && lng >= -8.8 && lng <= 12.1;
}

/** Find the closest Algerian wilaya to the given GPS coordinates. */
export function findNearestWilaya(lat: number, lng: number): { wilaya: CityLocation; distanceKm: number } {
  let best = ALGERIAN_WILAYAS[0];
  let bestDist = Infinity;

  for (const w of ALGERIAN_WILAYAS) {
    const d = haversineKm(lat, lng, w.lat, w.lng);
    if (d < bestDist) {
      bestDist = d;
      best = w;
    }
  }

  return { wilaya: best, distanceKm: bestDist };
}

function findNearestKnownCity(lat: number, lng: number): { city: CityLocation; distanceKm: number } {
  const all = [...ALGERIAN_WILAYAS, ...WORLD_CITIES];
  let best = all[0];
  let bestDist = Infinity;

  for (const c of all) {
    const d = haversineKm(lat, lng, c.lat, c.lng);
    if (d < bestDist) {
      bestDist = d;
      best = c;
    }
  }

  return { city: best, distanceKm: bestDist };
}

interface ReverseGeocodeResult {
  countryCode?: string;
  countryName?: string;
  principalSubdivision?: string;
  city?: string;
  locality?: string;
}

async function fetchReverseGeocodeAr(lat: number, lng: number): Promise<ReverseGeocodeResult | null> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 4500);
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=ar`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return (await res.json()) as ReverseGeocodeResult;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timeout);
  }
}

/** Match a reverse-geocoded Arabic subdivision name to our 58 Algerian wilayas if possible. */
function matchWilayaByName(rawName?: string): CityLocation | null {
  if (!rawName) return null;
  const cleaned = rawName
    .replace(/ولاية|wilaya\s*de|wilaya\s*d'|province\s*de|province\s*of/gi, '')
    .trim()
    .toLowerCase();

  if (!cleaned) return null;

  return (
    ALGERIAN_WILAYAS.find((w) => {
      const ar = w.nameAr.replace(' العاصمة', '').trim();
      const latin = w.nameLatin.toLowerCase();
      return (
        cleaned === ar ||
        cleaned.includes(ar) ||
        ar.includes(cleaned) ||
        cleaned === latin ||
        cleaned.includes(latin)
      );
    }) ?? null
  );
}

/**
 * Resolve exact GPS coordinates into a CityLocation:
 * - Inside Algeria: identifies the exact wilaya (01..58) with its Arabic name & code while preserving exact GPS lat/lng.
 * - Outside Algeria: uses reverse-geocoded Arabic city/country name or closest known city.
 */
export async function resolveLocationFromCoords(lat: number, lng: number): Promise<CityLocation> {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Algiers';
  const geo = await fetchReverseGeocodeAr(lat, lng);

  const inAlgeria =
    geo?.countryCode === 'DZ' || (!geo?.countryCode && isInsideAlgeriaBounds(lat, lng));

  if (inAlgeria) {
    const matched =
      matchWilayaByName(geo?.principalSubdivision) ||
      matchWilayaByName(geo?.city) ||
      findNearestWilaya(lat, lng).wilaya;

    const localPlace = geo?.city || geo?.locality;
    const isDifferentSubPlace =
      localPlace &&
      !matched.nameAr.includes(localPlace.trim()) &&
      !localPlace.trim().includes(matched.nameAr.replace(' العاصمة', ''));

    return {
      ...matched,
      lat,
      lng,
      timezone: tz || matched.timezone,
      nameLatin: isDifferentSubPlace ? `${localPlace} · ${matched.nameLatin}` : matched.nameLatin,
    };
  }

  if (geo?.city || geo?.principalSubdivision) {
    return {
      id: `gps-${lat.toFixed(2)}-${lng.toFixed(2)}`,
      nameAr: geo.city || geo.principalSubdivision || 'موقعي الحالي',
      nameLatin: geo.locality || `${lat.toFixed(2)}, ${lng.toFixed(2)}`,
      countryAr: geo.countryName || 'تحديد تلقائي',
      lat,
      lng,
      timezone: tz,
    };
  }

  const nearest = findNearestKnownCity(lat, lng);
  if (nearest.distanceKm <= 250) {
    return {
      ...nearest.city,
      lat,
      lng,
      timezone: tz || nearest.city.timezone,
    };
  }

  return {
    id: `gps-${lat.toFixed(2)}-${lng.toFixed(2)}`,
    nameAr: 'موقعي الحالي',
    nameLatin: `${lat.toFixed(2)}, ${lng.toFixed(2)}`,
    countryAr: 'تحديد تلقائي',
    lat,
    lng,
    timezone: tz,
  };
}

export type GeoErrorCode = 'unsupported' | 'denied' | 'unavailable' | 'timeout';

export function getCurrentCoords(): Promise<{ lat: number; lng: number }> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject({ code: 'unsupported' satisfies GeoErrorCode });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          reject({ code: 'denied' satisfies GeoErrorCode });
        } else if (err.code === err.TIMEOUT) {
          reject({ code: 'timeout' satisfies GeoErrorCode });
        } else {
          reject({ code: 'unavailable' satisfies GeoErrorCode });
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  });
}

export function getGeoErrorMessageAr(code?: GeoErrorCode): string {
  switch (code) {
    case 'unsupported':
      return 'المتصفح لا يدعم تحديد الموقع الجغرافي. اختر ولايتك يدوياً.';
    case 'denied':
      return 'تم رفض إذن الموقع. فعّله من إعدادات المتصفح أو اختر ولايتك يدوياً.';
    case 'timeout':
      return 'انتهت مهلة تحديد الموقع. حاول مجدداً أو اختر ولايتك من القائمة.';
    default:
      return 'تعذّر تحديد موقعك حالياً. يمكنك اختيار ولايتك يدوياً من القائمة.';
  }
}
