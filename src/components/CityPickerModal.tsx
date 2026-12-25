import { useEffect, useMemo, useState } from 'react';
import { LocateFixed, Search, X } from 'lucide-react';
import { ALGERIAN_WILAYAS, WORLD_CITIES } from '../data/cities';
import {
  getCurrentCoords,
  getGeoErrorMessageAr,
  resolveLocationFromCoords,
  type GeoErrorCode,
} from '../lib/geolocation';
import type { CityLocation } from '../types';

interface CityPickerModalProps {
  open: boolean;
  currentCity: CityLocation;
  onClose: () => void;
  onSelectCity: (city: CityLocation) => void;
}

export function CityPickerModal({ open, currentCity, onClose, onSelectCity }: CityPickerModalProps) {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'algeria' | 'world'>('algeria');
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = scope === 'algeria' ? ALGERIAN_WILAYAS : WORLD_CITIES;
    if (!q) return list;
    return list.filter(
      (c) =>
        c.nameAr.includes(q) ||
        c.nameLatin.toLowerCase().includes(q) ||
        c.countryAr.includes(q) ||
        (c.wilayaCode && c.wilayaCode.includes(q))
    );
  }, [query, scope]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    // Prevent background scroll when CityPicker is opened standalone (not stacked on SettingsModal)
    const body = document.body;
    const html = document.documentElement;
    const alreadyLocked = body.style.position === 'fixed';
    let scrollY = 0;
    let prevBodyOverflow = '';
    let prevBodyPosition = '';
    let prevBodyTop = '';
    let prevBodyLeft = '';
    let prevBodyRight = '';
    let prevBodyWidth = '';
    let prevHtmlOverflow = '';
    let prevHtmlOverscroll = '';

    if (!alreadyLocked) {
      scrollY = window.scrollY || window.pageYOffset || 0;
      prevBodyOverflow = body.style.overflow;
      prevBodyPosition = body.style.position;
      prevBodyTop = body.style.top;
      prevBodyLeft = body.style.left;
      prevBodyRight = body.style.right;
      prevBodyWidth = body.style.width;
      prevHtmlOverflow = html.style.overflow;
      prevHtmlOverscroll = html.style.overscrollBehavior;

      html.style.overflow = 'hidden';
      html.style.overscrollBehavior = 'none';
      body.style.overflow = 'hidden';
      body.style.position = 'fixed';
      body.style.top = `-${scrollY}px`;
      body.style.left = '0';
      body.style.right = '0';
      body.style.width = '100%';
    }

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (!alreadyLocked) {
        html.style.overflow = prevHtmlOverflow;
        html.style.overscrollBehavior = prevHtmlOverscroll;
        body.style.overflow = prevBodyOverflow;
        body.style.position = prevBodyPosition;
        body.style.top = prevBodyTop;
        body.style.left = prevBodyLeft;
        body.style.right = prevBodyRight;
        body.style.width = prevBodyWidth;
        window.scrollTo(0, scrollY);
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleDetectLocation = async () => {
    setLocating(true);
    setGeoError(null);
    try {
      const { lat, lng } = await getCurrentCoords();
      const detected = await resolveLocationFromCoords(lat, lng);
      onSelectCity(detected);
      onClose();
    } catch (err) {
      const code = (err as { code?: GeoErrorCode })?.code;
      setGeoError(getGeoErrorMessageAr(code));
    } finally {
      setLocating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/62 sm:backdrop-blur-xs p-0 sm:p-4 touch-none overscroll-none"
      role="dialog"
      aria-modal="true"
      aria-label="اختيار المدينة أو الولاية"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl h-[85dvh] sm:h-[82vh] max-h-[720px] bg-white dark:bg-[#131a22] text-[#16221f] dark:text-[#eef2f0] rounded-t-3xl sm:rounded-2xl border border-[#e6e4de] dark:border-[#222c37] shadow-2xl flex flex-col overflow-hidden touch-auto overscroll-contain pointer-events-auto"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        onTouchMove={(e) => e.stopPropagation()}
      >
        {/* Drag handle on mobile */}
        <div className="sm:hidden w-10 h-1.5 bg-[#d5d2c9] dark:bg-[#313e4c] rounded-full mx-auto mt-3" />

        <div className="flex items-center justify-between px-4 sm:px-6 pt-4 sm:pt-5 pb-3 sm:pb-4 border-b border-[#eceae4] dark:border-[#202a34]">
          <div>
            <h2 className="text-lg font-semibold">اختيار المدينة أو الولاية</h2>
            <p className="text-xs text-[#5d6b66] dark:text-[#96a4af] mt-0.5">
              58 ولاية جزائرية ومدن عربية وعالمية
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#4a5753] dark:text-[#a2b0bc] hover:bg-[#f2f1ec] dark:hover:bg-[#1c2630] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 sm:px-6 pt-3.5 sm:pt-4 pb-3 space-y-3">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#6d7a75] dark:text-[#8694a0] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث بالاسم أو رقم الولاية (مثال: 16، وهران، قسنطينة)..."
                className="w-full h-11 pr-10 pl-3 rounded-xl bg-[#f4f3ef] dark:bg-[#0d1319] border border-[#e6e4de] dark:border-[#25303c] text-sm placeholder:text-[#7c8883] dark:placeholder:text-[#71808c] focus:outline-none focus:border-[#0f5c4d] dark:focus:border-[#36b59a]"
              />
            </div>

            <button
              type="button"
              onClick={handleDetectLocation}
              disabled={locating}
              className="h-11 px-4 rounded-xl bg-[#0f5c4d] hover:bg-[#0c4b3f] dark:bg-[#22856f] dark:hover:bg-[#1d7360] text-white text-sm font-medium flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-60"
            >
              <LocateFixed className="w-4 h-4" />
              <span>{locating ? 'جاري التحديد...' : 'موقعي الحالي'}</span>
            </button>
          </div>

          {geoError && (
            <p className="text-xs text-[#9c3a2b] dark:text-[#f09b8c]">{geoError}</p>
          )}

          <div className="inline-flex items-center gap-1 p-1 bg-[#f2f1ec] dark:bg-[#0d1319] rounded-xl">
            <button
              type="button"
              onClick={() => setScope('algeria')}
              className={`px-4 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                scope === 'algeria'
                  ? 'bg-white dark:bg-[#1b242e] text-[#16221f] dark:text-[#eef2f0] shadow-xs'
                  : 'text-[#5a6863] dark:text-[#96a4af] hover:text-[#16221f] dark:hover:text-white'
              }`}
            >
              ولايات الجزائر (58)
            </button>
            <button
              type="button"
              onClick={() => setScope('world')}
              className={`px-4 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                scope === 'world'
                  ? 'bg-white dark:bg-[#1b242e] text-[#16221f] dark:text-[#eef2f0] shadow-xs'
                  : 'text-[#5a6863] dark:text-[#96a4af] hover:text-[#16221f] dark:hover:text-white'
              }`}
            >
              مدن عربية وعالمية
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pb-6 pb-safe">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-[#687570] dark:text-[#8b99a5]">
              لم يتم العثور على مدينة مطابقة لبحثك.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 px-2">
              {filtered.map((city) => {
                const isSelected = city.id === currentCity.id;
                return (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => {
                      onSelectCity(city);
                      onClose();
                    }}
                    className={`w-full text-right min-h-[52px] px-4 py-2.5 rounded-xl flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#0f5c4d]/10 dark:bg-[#2ea88e]/15 text-[#0f5c4d] dark:text-[#58d2b6]'
                        : 'hover:bg-[#f4f3ef] dark:hover:bg-[#1a232d] text-[#16221f] dark:text-[#e6ecea]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">
                        {city.wilayaCode ? (
                          <span className="tabular-nums text-[#6d7a75] dark:text-[#8796a2] ml-2">
                            {city.wilayaCode}
                          </span>
                        ) : null}
                        {city.nameAr}
                      </div>
                      <div className="text-xs text-[#6a7772] dark:text-[#8a99a5] truncate">
                        {city.nameLatin} · {city.countryAr}
                      </div>
                    </div>
                    {isSelected && (
                      <span className="text-xs font-medium shrink-0">مختارة</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
