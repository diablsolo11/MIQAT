import { useEffect, useState } from 'react';
import { Square } from 'lucide-react';

const MOSQUE_SCENES = [
  '/assets/mosques/mosque_1.jpg',
  '/assets/mosques/mosque_2.jpg',
  '/assets/mosques/mosque_3.jpg',
  '/assets/mosques/mosque_4.jpg',
];

const REGULAR_ADHAN_PHRASES = [
  { text: 'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ', weight: 0.08 },
  { text: 'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ', weight: 0.08 },
  { text: 'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ', weight: 0.09 },
  { text: 'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ', weight: 0.09 },
  { text: 'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ', weight: 0.1 },
  { text: 'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ', weight: 0.1 },
  { text: 'حَيَّ عَلَى الصَّلَاةِ', weight: 0.08 },
  { text: 'حَيَّ عَلَى الصَّلَاةِ', weight: 0.08 },
  { text: 'حَيَّ عَلَى الْفَلَاحِ', weight: 0.08 },
  { text: 'حَيَّ عَلَى الْفَلَاحِ', weight: 0.08 },
  { text: 'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ', weight: 0.07 },
  { text: 'لَا إِلَهَ إِلَّا اللَّهُ', weight: 0.07 },
];

const FAJR_ADHAN_PHRASES = [
  { text: 'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ', weight: 0.07 },
  { text: 'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ', weight: 0.07 },
  { text: 'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ', weight: 0.08 },
  { text: 'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ', weight: 0.08 },
  { text: 'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ', weight: 0.08 },
  { text: 'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ', weight: 0.08 },
  { text: 'حَيَّ عَلَى الصَّلَاةِ', weight: 0.07 },
  { text: 'حَيَّ عَلَى الصَّلَاةِ', weight: 0.07 },
  { text: 'حَيَّ عَلَى الْفَلَاحِ', weight: 0.07 },
  { text: 'حَيَّ عَلَى الْفَلَاحِ', weight: 0.07 },
  { text: 'الصَّلَاةُ خَيْرٌ مِنَ النَّوْمِ', weight: 0.07 },
  { text: 'الصَّلَاةُ خَيْرٌ مِنَ النَّوْمِ', weight: 0.07 },
  { text: 'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ', weight: 0.06 },
  { text: 'لَا إِلَهَ إِلَّا اللَّهُ', weight: 0.06 },
];

const DUA_AFTER_ADHAN_TEXT =
  'اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ';

export interface AdhanOverlayState {
  prayerLabel: string;
  timeHHMM: string;
  cityLabel: string;
  muezzinLabel: string;
  isFajr: boolean;
  phase: 'adhan' | 'dua';
  progress: number; // 0..1
}

interface AdhanOverlayModalProps {
  state: AdhanOverlayState | null;
  onStop: () => void;
}

function getActivePhraseIndex(phrases: { weight: number }[], progress: number): number {
  const clamped = Math.max(0, Math.min(0.9999, progress));
  let acc = 0;
  for (let i = 0; i < phrases.length; i++) {
    acc += phrases[i].weight;
    if (clamped < acc) return i;
  }
  return phrases.length - 1;
}

export function AdhanOverlayModal({ state, onStop }: AdhanOverlayModalProps) {
  const [sceneIndex, setSceneIndex] = useState(0);

  useEffect(() => {
    if (!state) return;
    const id = window.setInterval(() => {
      setSceneIndex((prev) => (prev + 1) % MOSQUE_SCENES.length);
    }, 9000);
    return () => window.clearInterval(id);
  }, [state !== null]);

  if (!state) return null;

  const phrases = state.isFajr ? FAJR_ADHAN_PHRASES : REGULAR_ADHAN_PHRASES;
  const activeIdx = getActivePhraseIndex(phrases, state.progress);
  const prevPhrase = activeIdx > 0 ? phrases[activeIdx - 1].text : null;
  const currentPhrase = phrases[activeIdx].text;
  const nextPhrase = activeIdx < phrases.length - 1 ? phrases[activeIdx + 1].text : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`أذان صلاة ${state.prayerLabel}`}
      className="fixed inset-0 z-[90] flex flex-col justify-between overflow-hidden bg-[#061814] text-white"
    >
      {/* Cross-fading mosque photography with smooth GPU Ken Burns motion */}
      {MOSQUE_SCENES.map((src, idx) => (
        <img
          key={src}
          src={src}
          alt=""
          aria-hidden="true"
          className={`absolute inset-0 w-full h-full object-cover adhan-ken-burns transition-opacity duration-[1800ms] ease-in-out ${
            idx === sceneIndex ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ))}

      {/* Deep emerald & charcoal gradient overlay for high contrast Arabic calligraphy */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#041410]/80 via-[#051d17]/65 to-[#030f0c]/92"
      />

      {/* Top header */}
      <header className="relative z-10 pt-safe px-6 pt-8 flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-[#7fe6cc] tracking-wide">
          <span className="inline-flex items-end gap-[3px] h-3.5" aria-hidden="true">
            <span className="w-[3px] h-full rounded-full bg-[#7fe6cc] origin-bottom adhan-eq-1" />
            <span className="w-[3px] h-full rounded-full bg-[#7fe6cc] origin-bottom adhan-eq-2" />
            <span className="w-[3px] h-full rounded-full bg-[#7fe6cc] origin-bottom adhan-eq-3" />
          </span>
          <span>{state.phase === 'dua' ? 'دعاء بعد الأذان' : 'حان الآن وقت الصلاة'}</span>
        </div>

        <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#f6f1e4] mt-2 leading-tight">
          {state.prayerLabel}
        </h2>
        <p className="text-base sm:text-lg font-medium text-[#dfc890] tabular-nums mt-1">
          {state.timeHHMM}
          <span className="mx-2 text-white/40">·</span>
          <span className="text-sm text-white/80 font-normal">{state.cityLabel}</span>
        </p>
      </header>

      {/* Live synchronized Adhan / Dua calligraphy */}
      <div className="relative z-10 px-6 sm:px-10 max-w-xl mx-auto text-center my-auto py-6">
        {state.phase === 'adhan' ? (
          <div className="space-y-5">
            <p className="font-display text-xl sm:text-2xl text-white/35 transition-all duration-500 min-h-[2rem]">
              {prevPhrase ?? ''}
            </p>
            <p
              key={activeIdx}
              className="font-display text-3xl sm:text-[44px] font-bold leading-relaxed text-[#f7f2e5] drop-shadow-[0_4px_24px_rgba(0,0,0,0.55)] splash-title-in"
            >
              {currentPhrase}
            </p>
            <p className="font-display text-xl sm:text-2xl text-white/45 transition-all duration-500 min-h-[2rem]">
              {nextPhrase ?? ''}
            </p>

            {/* Smooth phrase progress bar */}
            <div className="pt-4 max-w-[240px] mx-auto">
              <div className="h-1 w-full rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-[#58d2b6] to-[#dfc890] transition-[width] duration-300 ease-linear"
                  style={{ width: `${Math.round(Math.max(4, state.progress * 100))}%` }}
                />
              </div>
            </div>
          </div>
        ) : (
          <p className="font-display text-2xl sm:text-3xl font-bold leading-[1.95] text-[#f7f2e5] drop-shadow-[0_4px_24px_rgba(0,0,0,0.55)] splash-title-in">
            {DUA_AFTER_ADHAN_TEXT}
          </p>
        )}
      </div>

      {/* Footer: Muezzin + Stop button */}
      <footer className="relative z-10 pb-safe px-6 pb-8 flex flex-col items-center gap-4">
        <p className="text-xs text-white/70">{state.muezzinLabel}</p>
        <button
          type="button"
          onClick={onStop}
          className="min-h-[48px] px-8 rounded-2xl bg-white/14 hover:bg-white/22 active:scale-[0.98] border border-white/22 backdrop-blur-md text-white text-sm font-semibold inline-flex items-center justify-center gap-2.5 transition-all cursor-pointer"
        >
          <Square className="w-4 h-4 fill-white/80" />
          <span>إيقاف الأذان</span>
        </button>
      </footer>
    </div>
  );
}
