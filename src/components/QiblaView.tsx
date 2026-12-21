import { useEffect, useState } from 'react';
import { Compass, MapPin, RotateCw } from 'lucide-react';
import {
  computeDistanceToKaabaKm,
  computeQiblaBearing,
  getCardinalDirectionAr,
} from '../lib/prayerCalc';
import type { CityLocation } from '../types';

const DUSK_BG = '/src/assets/images/sanctuary_dusk_horizon_1797855853115.jpg';

interface QiblaViewProps {
  city: CityLocation;
  onOpenCityPicker: () => void;
}

export function QiblaView({ city, onOpenCityPicker }: QiblaViewProps) {
  const qiblaBearing = computeQiblaBearing(city.lat, city.lng);
  const distanceKm = computeDistanceToKaabaKm(city.lat, city.lng);
  const cardinalAr = getCardinalDirectionAr(qiblaBearing);

  const [deviceHeading, setDeviceHeading] = useState<number | null>(null);
  const [manualHeading, setManualHeading] = useState<number>(0);
  const [sensorActive, setSensorActive] = useState(false);
  const [sensorNote, setSensorNote] = useState<string | null>(null);

  const effectiveHeading = sensorActive && deviceHeading !== null ? deviceHeading : manualHeading;
  // Angle of the Kaaba relative to top of device screen (0 = straight ahead)
  const relativeAngle = (qiblaBearing - effectiveHeading + 360) % 360;
  const deviationFromTop = Math.min(relativeAngle, 360 - relativeAngle);
  const isAligned = deviationFromTop <= 5;

  useEffect(() => {
    if (!sensorActive) return;

    const handleOrientation = (event: DeviceOrientationEvent) => {
      const webkitEvent = event as DeviceOrientationEvent & { webkitCompassHeading?: number };
      let heading: number | null = null;

      if (typeof webkitEvent.webkitCompassHeading === 'number' && !Number.isNaN(webkitEvent.webkitCompassHeading)) {
        heading = webkitEvent.webkitCompassHeading;
      } else if (typeof event.alpha === 'number') {
        heading = (360 - event.alpha) % 360;
      }

      if (heading !== null) {
        setDeviceHeading(heading);
      }
    };

    window.addEventListener('deviceorientationabsolute', handleOrientation as EventListener, true);
    window.addEventListener('deviceorientation', handleOrientation, true);
    return () => {
      window.removeEventListener('deviceorientationabsolute', handleOrientation as EventListener, true);
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, [sensorActive]);

  const handleToggleSensor = async () => {
    if (sensorActive) {
      setSensorActive(false);
      setSensorNote(null);
      return;
    }

    const DOE = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };

    if (typeof DOE?.requestPermission === 'function') {
      try {
        const res = await DOE.requestPermission();
        if (res === 'granted') {
          setSensorActive(true);
          setSensorNote('تم تفعيل بوصلة الجهاز. وجّه الهاتف أفقياً لمتابعة اتجاه القبلة.');
        } else {
          setSensorNote('لم يُسمح بالوصول إلى البوصلة. يمكنك استخدام المؤشر اليدوي أدناه.');
        }
      } catch {
        setSensorNote('تعذّر تشغيل مستشعر البوصلة. يمكنك استخدام المؤشر اليدوي أدناه.');
      }
    } else if ('DeviceOrientationEvent' in window) {
      setSensorActive(true);
      setSensorNote('تم تشغيل المستشعر. إذا كان جهازك لا يحتوي على بوصلة، استخدم الشريط اليدوي.');
    } else {
      setSensorNote('جهازك لا يدعم مستشعر البوصلة المباشرة. استخدم الشريط اليدوي لتوجيه الخريطة.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
      {/* Main Compass Card */}
      <section className="lg:col-span-7 bg-white dark:bg-[#131a22] rounded-3xl border border-[#e6e4de] dark:border-[#202a34] p-6 sm:p-10 flex flex-col items-center justify-between gap-8">
        <div className="w-full flex items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#16221f] dark:text-[#eef2f0]">
              اتجاه القبلة
            </h1>
            <p className="text-xs sm:text-sm text-[#64726d] dark:text-[#91a0ac] mt-1">
              نحو الكعبة المشرفة · {cardinalAr} ({Math.round(qiblaBearing)}° من الشمال)
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCityPicker}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#f3f2ed] hover:bg-[#e8e6df] dark:bg-[#1c2630] dark:hover:bg-[#25323f] text-xs font-medium whitespace-nowrap transition-colors cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>{city.nameAr}</span>
          </button>
        </div>

        {/* Crisp SVG Compass Dial */}
        <div className="relative w-full max-w-[340px] aspect-square flex items-center justify-center">
          {/* Top fixed reference triangle */}
          <div
            className={`absolute -top-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[8px] border-r-[8px] border-t-[12px] border-l-transparent border-r-transparent transition-colors ${
              isAligned ? 'border-t-[#0f5c4d] dark:border-t-[#4ad4b4]' : 'border-t-[#9a7b3e]'
            }`}
            aria-hidden="true"
          />

          <svg
            viewBox="0 0 320 320"
            className="w-full h-full select-none"
            role="img"
            aria-label={`بوصلة القبلة بزاوية ${Math.round(qiblaBearing)} درجة`}
          >
            {/* Outer subtle bezel */}
            <circle
              cx="160"
              cy="160"
              r="146"
              className="fill-[#f8f7f3] dark:fill-[#0f161d] stroke-[#dfddd5] dark:stroke-[#24303c]"
              strokeWidth="2"
            />
            <circle
              cx="160"
              cy="160"
              r="118"
              className="fill-none stroke-[#e9e7e0] dark:stroke-[#1d2732]"
              strokeWidth="1"
            />

            {/* Rotating Compass Rose */}
            <g
              style={{
                transform: `rotate(${-effectiveHeading}deg)`,
                transformOrigin: '160px 160px',
                transition: sensorActive ? 'transform 120ms linear' : 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              {/* Tick marks every 15 degrees */}
              {Array.from({ length: 24 }).map((_, i) => {
                const angle = i * 15;
                const isMajor = angle % 90 === 0;
                const isMid = angle % 45 === 0 && !isMajor;
                const y1 = isMajor ? 22 : isMid ? 26 : 30;
                const y2 = 38;
                return (
                  <line
                    key={angle}
                    x1="160"
                    y1={y1}
                    x2="160"
                    y2={y2}
                    transform={`rotate(${angle} 160 160)`}
                    className={
                      isMajor
                        ? 'stroke-[#16221f] dark:stroke-[#dfe8e5]'
                        : 'stroke-[#b9b6ab] dark:stroke-[#41505e]'
                    }
                    strokeWidth={isMajor ? 2.5 : 1.2}
                    strokeLinecap="round"
                  />
                );
              })}

              {/* Cardinal Letters */}
              <text
                x="160"
                y="62"
                textAnchor="middle"
                className="fill-[#9c3a2b] dark:fill-[#e57c6c] text-[18px] font-bold"
              >
                ش
              </text>
              <text
                x="258"
                y="166"
                textAnchor="middle"
                className="fill-[#4d5c57] dark:fill-[#9fb0bc] text-[15px] font-medium"
              >
                ق
              </text>
              <text
                x="160"
                y="268"
                textAnchor="middle"
                className="fill-[#4d5c57] dark:fill-[#9fb0bc] text-[15px] font-medium"
              >
                ج
              </text>
              <text
                x="62"
                y="166"
                textAnchor="middle"
                className="fill-[#4d5c57] dark:fill-[#9fb0bc] text-[15px] font-medium"
              >
                غ
              </text>

              {/* Qibla Bearing Pointer */}
              <g
                style={{
                  transform: `rotate(${qiblaBearing}deg)`,
                  transformOrigin: '160px 160px',
                }}
              >
                <line
                  x1="160"
                  y1="160"
                  x2="160"
                  y2="54"
                  className={
                    isAligned
                      ? 'stroke-[#0f5c4d] dark:stroke-[#4ad4b4]'
                      : 'stroke-[#0f5c4d] dark:stroke-[#3bb89c]'
                  }
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                {/* Kaaba Marker */}
                <g transform="translate(148, 36)">
                  <rect
                    width="24"
                    height="24"
                    rx="5"
                    className="fill-[#16221f] dark:fill-[#f4f6f5] stroke-[#c9a85d]"
                    strokeWidth="2"
                  />
                  <line x1="2" y1="9" x2="22" y2="9" stroke="#c9a85d" strokeWidth="2.5" />
                </g>
              </g>
            </g>

            {/* Center pivot */}
            <circle
              cx="160"
              cy="160"
              r="9"
              className={
                isAligned
                  ? 'fill-[#0f5c4d] dark:fill-[#4ad4b4]'
                  : 'fill-[#9a7b3e]'
              }
            />
            <circle cx="160" cy="160" r="3.5" className="fill-white dark:fill-[#0f161d]" />
          </svg>
        </div>

        {/* Status & Controls */}
        <div className="w-full max-w-md space-y-4">
          <div className="text-center">
            <p
              className={`text-sm font-semibold ${
                isAligned
                  ? 'text-[#0f5c4d] dark:text-[#4ad4b4]'
                  : 'text-[#52605b] dark:text-[#a2b2be]'
              }`}
            >
              {isAligned
                ? 'أنت الآن متجه مباشرة نحو القبلة'
                : `انحراف عن القبلة: ${Math.round(deviationFromTop)}°`}
            </p>
            {sensorNote && (
              <p className="text-xs text-[#64726d] dark:text-[#8f9fab] mt-1">{sensorNote}</p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
            <button
              type="button"
              onClick={handleToggleSensor}
              className="min-h-[44px] px-5 rounded-xl bg-[#0f5c4d] hover:bg-[#0c4b3f] dark:bg-[#22856f] dark:hover:bg-[#1d7360] text-white text-sm font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              <span>{sensorActive ? 'إيقاف بوصلة الهاتف' : 'تفعيل بوصلة الهاتف'}</span>
            </button>
            {!sensorActive && (
              <button
                type="button"
                onClick={() => setManualHeading(Math.round(qiblaBearing))}
                className="min-h-[44px] px-4 rounded-xl bg-[#f3f2ed] hover:bg-[#e8e6df] dark:bg-[#1c2630] dark:hover:bg-[#25323f] text-sm font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors cursor-pointer"
              >
                <RotateCw className="w-4 h-4" />
                <span>محاذاة للقبلة</span>
              </button>
            )}
          </div>

          {!sensorActive && (
            <div className="pt-1 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#64726d] dark:text-[#8ea0ac]">
                <span>تدوير البوصلة يدوياً (اتجاه الشمال)</span>
                <span className="tabular-nums">{manualHeading}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={359}
                value={manualHeading}
                onChange={(e) => setManualHeading(Number(e.target.value))}
                aria-label="تدوير البوصلة يدوياً"
                className="w-full accent-[#0f5c4d] dark:accent-[#36b59a]"
              />
            </div>
          )}
        </div>
      </section>

      {/* Atmospheric Information Side Card */}
      <aside className="lg:col-span-5 flex flex-col gap-6">
        <div className="relative rounded-3xl overflow-hidden min-h-[240px] flex flex-col justify-end p-7 text-white bg-[#101c22]">
          <img
            src={DUSK_BG}
            alt="أفق الغسق باتجاه المئذنة"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#091114]/92 via-[#091114]/50 to-transparent"
            aria-hidden="true"
          />
          <div className="relative z-10 space-y-1">
            <p className="text-xs text-[#a5ded0]">المسافة إلى الكعبة المشرفة</p>
            <p className="text-4xl font-semibold tabular-nums">
              {distanceKm.toLocaleString('en-US')} <span className="text-lg font-normal">كم</span>
            </p>
            <p className="text-xs text-white/80 pt-1">
              من {city.nameAr} ({city.lat.toFixed(2)}°، {city.lng.toFixed(2)}°)
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#131a22] rounded-2xl border border-[#e6e4de] dark:border-[#202a34] p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#16221f] dark:text-[#eef2f0]">
            تفاصيل الاتجاه
          </h2>
          <dl className="divide-y divide-[#f0eee9] dark:divide-[#1d2732] text-sm">
            <div className="py-3 flex items-center justify-between">
              <dt className="text-[#64726d] dark:text-[#91a0ac]">زاوية القبلة</dt>
              <dd className="font-semibold tabular-nums">{qiblaBearing.toFixed(1)}°</dd>
            </div>
            <div className="py-3 flex items-center justify-between">
              <dt className="text-[#64726d] dark:text-[#91a0ac]">الجهة الجغرافية</dt>
              <dd className="font-semibold">{cardinalAr}</dd>
            </div>
            <div className="py-3 flex items-center justify-between">
              <dt className="text-[#64726d] dark:text-[#91a0ac]">إحداثيات الكعبة</dt>
              <dd className="tabular-nums text-xs text-[#4b5a55] dark:text-[#b2c1cc]" dir="ltr">
                21.4225° N, 39.8262° E
              </dd>
            </div>
          </dl>
          <p className="text-xs leading-relaxed text-[#64726d] dark:text-[#91a0ac]">
            لأدق نتيجة عند استخدام بوصلة الهاتف، أبعد الجهاز عن المعادن والمغناطيس وضعه مستوياً على راحة يدك.
          </p>
        </div>
      </aside>
    </div>
  );
}
