import { useEffect, useState } from 'react';

interface SplashScreenProps {
  onDone: () => void;
}

/**
 * Full-screen emerald & gold splash/entry screen with smooth GPU-only animations.
 * Unmounts completely via `onDone` after fading out so it uses zero RAM/CPU afterwards.
 */
export function SplashScreen({ onDone }: SplashScreenProps) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const holdMs = prefersReduced ? 450 : 2150;
    const exitMs = prefersReduced ? 180 : 520;

    let doneTimer: number | undefined;
    const exitTimer = window.setTimeout(() => {
      setExiting(true);
      doneTimer = window.setTimeout(onDone, exitMs);
    }, holdMs);

    return () => {
      window.clearTimeout(exitTimer);
      if (doneTimer !== undefined) window.clearTimeout(doneTimer);
    };
  }, [onDone]);

  const handleSkip = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(onDone, 280);
  };

  return (
    <div
      role="presentation"
      onClick={handleSkip}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-between px-4 py-safe select-none cursor-pointer splash-bg transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        exiting ? 'opacity-0 scale-[1.03] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Hairline inset gold border frame with bottom centered diamond */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-3 sm:inset-5 rounded-[26px] sm:rounded-[32px] border border-[#d6be86]/22 splash-frame-in"
      >
        <span className="absolute -bottom-[4.5px] left-1/2 -translate-x-1/2 w-[8px] h-[8px] rotate-45 bg-[#d6be86]/80 shadow-[0_0_10px_rgba(214,190,134,0.45)]" />
      </div>

      {/* Top spacer to place centerpiece slightly above vertical center (matches reference proportions) */}
      <div className="flex-[1.15]" aria-hidden="true" />

      {/* Centerpiece: Title above, gold divider, geometric halo + rounded emerald icon */}
      <div className="flex flex-col items-center">
        {/* Calligraphic App Title */}
        <h1 className="font-display text-[46px] sm:text-[54px] font-bold tracking-normal text-[#f2eee3] leading-tight drop-shadow-[0_4px_18px_rgba(0,0,0,0.35)] splash-title-in">
          ميقات
        </h1>

        {/* Gold divider line with center diamond */}
        <div className="relative flex items-center justify-center w-44 sm:w-52 my-4 sm:my-5 splash-divider-in" aria-hidden="true">
          <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#d6be86]/75 to-transparent" />
          <span className="absolute w-[7px] h-[7px] rotate-45 border border-[#e3cd98] bg-[#0b4b3c]" />
        </div>

        {/* Icon inside concentric sacred geometry rings */}
        <div className="relative w-52 h-52 sm:w-56 sm:h-56 flex items-center justify-center">
          {/* Outer dashed ring (very slow GPU spin) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 220 220"
            className="absolute inset-0 w-full h-full splash-ring-spin"
          >
            <circle
              cx="110"
              cy="110"
              r="98"
              fill="none"
              stroke="rgba(214,190,134,0.22)"
              strokeWidth="1"
              strokeDasharray="2 7"
            />
          </svg>

          {/* Islamic octagram double rounded-square frame */}
          <div
            aria-hidden="true"
            className="absolute w-[148px] h-[148px] sm:w-[158px] sm:h-[158px] rounded-[24px] border border-[#d6be86]/26 splash-geo-a"
          />
          <div
            aria-hidden="true"
            className="absolute w-[148px] h-[148px] sm:w-[158px] sm:h-[158px] rounded-[24px] border border-[#d6be86]/22 splash-geo-b"
          />

          {/* Soft ambient halo behind icon (radial gradient instead of blur filter for low GPU/RAM cost) */}
          <div
            aria-hidden="true"
            className="absolute w-44 h-44 rounded-full bg-[radial-gradient(circle,rgba(25,158,126,0.28)_0%,rgba(25,158,126,0)_68%)] splash-glow"
          />

          {/* Primary rounded-square emerald icon */}
          <div className="relative w-[118px] h-[118px] sm:w-[126px] sm:h-[126px] rounded-[28px] bg-gradient-to-b from-[#0d735c] via-[#075141] to-[#04362b] border border-[#d6be86]/38 shadow-[0_18px_48px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,0.14)] flex items-center justify-center splash-icon-in">
            <svg
              viewBox="0 0 80 80"
              className="w-[68px] h-[68px] sm:w-[72px] sm:h-[72px]"
              fill="none"
              aria-hidden="true"
            >
              {/* Outer refined Islamic arch (mihrab) */}
              <path
                d="M20 62V39C20 27 29.5 21 40 14.5C50.5 21 60 27 60 39V62H20Z"
                stroke="#dfc890"
                strokeWidth="2.1"
                strokeLinejoin="round"
              />
              {/* Inner scalloped arch */}
              <path
                d="M25.5 58.5V40C25.5 34.5 28.5 31.8 31.5 30C31.8 25.5 35.6 21.8 40 19.2C44.4 21.8 48.2 25.5 48.5 30C51.5 31.8 54.5 34.5 54.5 40V58.5"
                stroke="#dfc890"
                strokeWidth="1.65"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Delicate dome rib */}
              <path
                d="M32 28.5C35.8 23.2 44.2 23.2 48 28.5"
                stroke="#dfc890"
                strokeWidth="1.25"
                strokeOpacity="0.65"
                strokeLinecap="round"
              />
              {/* Crescent moon */}
              <path
                d="M42.8 33.4A6.2 6.2 0 1 0 43.2 44.4A5 5 0 1 1 42.8 33.4Z"
                fill="#dfc890"
              />
              {/* Five-pointed star */}
              <path
                d="M45.8 35.5L46.4 37.3H48.2L46.7 38.4L47.3 40.2L45.8 39.1L44.3 40.2L44.9 38.4L43.4 37.3H45.2L45.8 35.5Z"
                fill="#dfc890"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Bottom spacer matching screenshot proportion */}
      <div className="flex-1" aria-hidden="true" />

      {/* Bottom attribution: Gold fox mark + من تطوير + REDFOX */}
      <div className="flex flex-col items-center pb-9 sm:pb-12 splash-credit-in">
        {/* Refined minimalist gold fox emblem */}
        <svg
          viewBox="0 0 48 48"
          className="w-10 h-10 mb-2 drop-shadow-[0_2px_10px_rgba(223,200,144,0.22)]"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M11 11L19.5 16.5L24 15.2L28.5 16.5L37 11L35.2 23.5L38.2 28.5L24 39L9.8 28.5L12.8 23.5L11 11Z"
            stroke="#dfc890"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <path
            d="M13.8 14.8L16.8 21.8M34.2 14.8L31.2 21.8M9.8 28.5L24 31.2L38.2 28.5"
            stroke="#dfc890"
            strokeWidth="1.2"
            strokeOpacity="0.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M19.5 16.5L24 31.2L28.5 16.5"
            stroke="#dfc890"
            strokeWidth="1.2"
            strokeOpacity="0.65"
            strokeLinejoin="round"
          />
          <path
            d="M18 24.4L20.6 25.4M30 24.4L27.4 25.4"
            stroke="#e9d7a8"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M22.3 33.4L24 35.6L25.7 33.4Z"
            fill="#dfc890"
          />
        </svg>

        <span className="text-[11px] font-medium text-[#e6e1d4]/85 tracking-wide">
          من تطوير
        </span>
        <span
          dir="ltr"
          className="mt-1 text-[13px] font-bold tracking-[0.34em] text-[#dfc890] uppercase"
        >
          REDFOX
        </span>
      </div>
    </div>
  );
}
