import { useEffect, useRef, useState } from 'react';

interface SplashScreenProps {
  onDone: () => void;
}

/**
 * Full-screen emerald & gold splash/entry screen that transitions automatically into the app
 * with no tap required, then unmounts completely to free RAM and GPU layers.
 */
export function SplashScreen({ onDone }: SplashScreenProps) {
  const [exiting, setExiting] = useState(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const holdMs = prefersReduced ? 350 : 1350;
    const exitMs = prefersReduced ? 160 : 380;

    let doneTimer: number | undefined;
    const exitTimer = window.setTimeout(() => {
      setExiting(true);
      doneTimer = window.setTimeout(() => {
        onDoneRef.current();
      }, exitMs);
    }, holdMs);

    return () => {
      window.clearTimeout(exitTimer);
      if (doneTimer !== undefined) window.clearTimeout(doneTimer);
    };
  }, []);

  return (
    <div
      role="presentation"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-between px-4 py-safe select-none splash-bg transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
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
        <div
          className="relative flex items-center justify-center w-44 sm:w-52 my-4 sm:my-5 splash-divider-in"
          aria-hidden="true"
        >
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

          {/* Soft ambient halo behind icon (radial gradient for minimal GPU/RAM cost) */}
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

      {/* Bottom attribution: Small deeply engraved REDFOX seal + من تطوير + REDFOX */}
      <div className="flex flex-col items-center pb-9 sm:pb-12 splash-credit-in">
        <div
          role="img"
          aria-label="REDFOX"
          className="relative w-9 h-9 sm:w-10 sm:h-10 mb-2.5 pointer-events-none"
        >
          {/* Subtle warm gold bevel highlight along bottom-right carved lip */}
          <span
            aria-hidden="true"
            className="absolute inset-0 translate-x-[0.9px] translate-y-[0.9px] bg-[#f6e3ad]/50"
            style={{
              WebkitMaskImage: "url('/assets/redfox-engraved.png')",
              maskImage: "url('/assets/redfox-engraved.png')",
              WebkitMaskSize: 'contain',
              maskSize: 'contain',
              WebkitMaskRepeat: 'no-repeat',
              maskRepeat: 'no-repeat',
              WebkitMaskPosition: 'center',
              maskPosition: 'center',
            }}
          />
          {/* Deep obsidian top-left shadow cavity */}
          <span
            aria-hidden="true"
            className="absolute inset-0 -translate-x-[1px] -translate-y-[1px] bg-[#010b08]/95"
            style={{
              WebkitMaskImage: "url('/assets/redfox-engraved.png')",
              maskImage: "url('/assets/redfox-engraved.png')",
              WebkitMaskSize: 'contain',
              maskSize: 'contain',
              WebkitMaskRepeat: 'no-repeat',
              maskRepeat: 'no-repeat',
              WebkitMaskPosition: 'center',
              maskPosition: 'center',
            }}
          />
          {/* Recessed brushed antique gold interior */}
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#6f5420] via-[#b8913f] to-[#ebd292] opacity-95"
            style={{
              WebkitMaskImage: "url('/assets/redfox-engraved.png')",
              maskImage: "url('/assets/redfox-engraved.png')",
              WebkitMaskSize: 'contain',
              maskSize: 'contain',
              WebkitMaskRepeat: 'no-repeat',
              maskRepeat: 'no-repeat',
              WebkitMaskPosition: 'center',
              maskPosition: 'center',
            }}
          />
        </div>

        <span className="text-[10.5px] font-medium text-[#e6e1d4]/72 tracking-wide">
          من تطوير
        </span>
        <span
          dir="ltr"
          className="mt-1 text-[12px] font-bold tracking-[0.34em] text-[#dfc890]/82 uppercase"
        >
          REDFOX
        </span>
      </div>
    </div>
  );
}
