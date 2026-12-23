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

interface NominatimAddress {
  country_code?: string;
  country?: string;
  state?: string;
  province?: string;
  region?: string;
  county?: string;
  state_district?: string;
  municipality?: string;
  city?: string;
  town?: string;
  village?: string;
  suburb?: string;
  neighbourhood?: string;
  hamlet?: string;
}

interface NominatimResult {
  address?: NominatimAddress;
}

interface BigDataCloudResult {
  countryCode?: string;
  countryName?: string;
  principalSubdivision?: string;
  city?: string;
  locality?: string;
}

async function fetchNominatimAr(lat: number, lng: number): Promise<NominatimAddress | null> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 5000);
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
      lat.toFixed(6)
    )}&lon=${encodeURIComponent(lng.toFixed(6))}&zoom=18&addressdetails=1&accept-language=ar`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    const data = (await res.json()) as NominatimResult;
    return data.address ?? null;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timeout);
  }
}

async function fetchBigDataCloudAr(lat: number, lng: number): Promise<BigDataCloudResult | null> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 4500);
  try {
    const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=ar`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return (await res.json()) as BigDataCloudResult;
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

function cleanPlace(value?: string): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

/** Formats a rich, deduplicated location hierarchy (Municipality · City · Wilaya · Country). */
export function formatDetailedLocationAr(city: CityLocation): string {
  const parts: string[] = [];
  const pushUnique = (val?: string) => {
    const v = val?.trim();
    if (!v) return;
    const norm = v.replace(/^ولاية\s+/, '').trim();
    if (
      parts.some((existing) => {
        const eNorm = existing.replace(/^ولاية\s+/, '').trim();
        return eNorm === norm || eNorm.includes(norm) || norm.includes(eNorm);
      })
    ) {
      return;
    }
    parts.push(v);
  };

  pushUnique(city.municipalityAr);
  pushUnique(city.cityDetailAr);
  pushUnique(city.wilayaAr ? `ولاية ${city.wilayaAr}` : city.nameAr);
  pushUnique(city.countryAr);
  return parts.join(' · ');
}

/**
 * Resolve exact GPS coordinates into a high-precision CityLocation preserving exact lat/lng:
 * Extracts Country, State/Wilaya, Municipality/Commune, and City/Town in Arabic via Nominatim
 * (with BigDataCloud fallback).
 */
export async function resolveLocationFromCoords(lat: number, lng: number): Promise<CityLocation> {
  const exactLat = Number(lat.toFixed(6));
  const exactLng = Number(lng.toFixed(6));
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Algiers';

  const nom = await fetchNominatimAr(exactLat, exactLng);
  const bdc = nom ? null : await fetchBigDataCloudAr(exactLat, exactLng);

  const countryCode = (nom?.country_code || bdc?.countryCode || '').toUpperCase();
  const countryAr = cleanPlace(nom?.country || bdc?.countryName);
  const stateName = cleanPlace(nom?.state || nom?.province || nom?.region || bdc?.principalSubdivision);
  const cityName = cleanPlace(nom?.city || nom?.town || bdc?.city);
  const municipalityName = cleanPlace(
    nom?.municipality || nom?.village || nom?.suburb || nom?.neighbourhood || nom?.hamlet || nom?.county || bdc?.locality
  );

  const inAlgeria =
    countryCode === 'DZ' || (!countryCode && isInsideAlgeriaBounds(exactLat, exactLng));

  if (inAlgeria) {
    const matched =
      matchWilayaByName(stateName) ||
      matchWilayaByName(cityName) ||
      matchWilayaByName(municipalityName) ||
      findNearestWilaya(exactLat, exactLng).wilaya;

    const subLabel = municipalityName || cityName;
    const isDifferentSubPlace =
      subLabel &&
      !matched.nameAr.includes(subLabel) &&
      !subLabel.includes(matched.nameAr.replace(' العاصمة', ''));

    return {
      ...matched,
      lat: exactLat,
      lng: exactLng,
      timezone: tz || matched.timezone,
      countryAr: 'الجزائر',
      wilayaAr: matched.nameAr,
      cityDetailAr: cityName || matched.nameAr,
      municipalityAr: isDifferentSubPlace ? municipalityName || cityName : municipalityName,
      nameLatin: isDifferentSubPlace ? `${subLabel} · ${matched.nameLatin}` : matched.nameLatin,
    };
  }

  if (cityName || stateName || municipalityName) {
    const primary = municipalityName || cityName || stateName || 'موقعي الحالي';
    return {
      id: `gps-${exactLat.toFixed(4)}-${exactLng.toFixed(4)}`,
      nameAr: primary,
      nameLatin: `${exactLat.toFixed(4)}, ${exactLng.toFixed(4)}`,
      countryAr: countryAr || 'تحديد تلقائي',
      wilayaAr: stateName,
      cityDetailAr: cityName,
      municipalityAr: municipalityName,
      lat: exactLat,
      lng: exactLng,
      timezone: tz,
    };
  }

  const nearest = findNearestKnownCity(exactLat, exactLng);
  if (nearest.distanceKm <= 250) {
    return {
      ...nearest.city,
      lat: exactLat,
      lng: exactLng,
      timezone: tz || nearest.city.timezone,
    };
  }

  return {
    id: `gps-${exactLat.toFixed(4)}-${exactLng.toFixed(4)}`,
    nameAr: 'موقعي الحالي',
    nameLatin: `${exactLat.toFixed(4)}, ${exactLng.toFixed(4)}`,
    countryAr: 'تحديد تلقائي',
    lat: exactLat,
    lng: exactLng,
    timezone: tz,
  };
}

export type GeoErrorCode = 'unsupported' | 'denied' | 'unavailable' | 'timeout';

function readPosition(highAccuracy: boolean, timeoutMs: number): Promise<{ lat: number; lng: number }> {
  return new Promise((resolve, reject) => {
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
      {
        enableHighAccuracy: highAccuracy,
        timeout: timeoutMs,
        maximumAge: highAccuracy ? 30000 : 180000,
      }
    );
  });
}

/** High-accuracy GPS fix first (precise to the municipality/street), with automatic indoor fallback. */
export async function getCurrentCoords(): Promise<{ lat: number; lng: number }> {
  if (!('geolocation' in navigator)) {
    throw { code: 'unsupported' satisfies GeoErrorCode };
  }
  try {
    return await readPosition(true, 14000);
  } catch (err) {
    const code = (err as { code?: GeoErrorCode })?.code;
    if (code === 'denied' || code === 'unsupported') {
      throw err;
    }
    return readPosition(false, 8000);
  }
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
