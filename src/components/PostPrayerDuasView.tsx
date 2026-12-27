import { useCallback, useMemo, useState } from 'react';
import { Check, Copy, RotateCcw, Sun } from 'lucide-react';
import {
  DUA_CATEGORIES,
  POST_PRAYER_DUAS,
  type DuaCategoryId,
  type PostPrayerDuaItem,
} from '../data/postPrayerDuas';
import { formatTimeDisplay, type DuhaWindowInfo } from '../lib/prayerCalc';
import type { TimeFormat } from '../types';

interface PostPrayerDuasViewProps {
  duhaWindow: DuhaWindowInfo;
  isDuhaNow: boolean;
  timeFormat: TimeFormat;
  initialCategory?: DuaCategoryId;
}

const FONT_SIZE_CLASSES = [
  'text-base sm:text-lg leading-[2]',
  'text-lg sm:text-xl leading-[2.05]',
  'text-xl sm:text-2xl leading-[2.1]',
];

export function PostPrayerDuasView({
  duhaWindow,
  isDuhaNow,
  timeFormat,
  initialCategory = 'after_salam',
}: PostPrayerDuasViewProps) {
  const [category, setCategory] = useState<DuaCategoryId>(initialCategory);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [fontStep, setFontStep] = useState<number>(1);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const items = useMemo(
    () => POST_PRAYER_DUAS.filter((item) => item.category === category),
    [category]
  );

  const activeCategoryMeta =
    DUA_CATEGORIES.find((c) => c.id === category) ?? DUA_CATEGORIES[0];

  const completedCount = useMemo(
    () => items.filter((item) => (counts[item.id] ?? 0) >= item.repeat).length,
    [items, counts]
  );

  const handleIncrement = useCallback((item: PostPrayerDuaItem) => {
    setCounts((prev) => {
      const cur = prev[item.id] ?? 0;
      if (cur >= item.repeat) return prev;
      const next = cur + 1;
      if ('vibrate' in navigator) {
        try {
          navigator.vibrate(next >= item.repeat ? 35 : 15);
        } catch {
          // ignore
        }
      }
      return { ...prev, [item.id]: next };
    });
  }, []);

  const handleResetItem = useCallback((id: string) => {
    setCounts((prev) => {
      if (!prev[id]) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  const handleResetCategory = useCallback(() => {
    setCounts((prev) => {
      const next = { ...prev };
      items.forEach((item) => {
        delete next[item.id];
      });
      return next;
    });
  }, [items]);

  const handleCopy = useCallback((item: PostPrayerDuaItem) => {
    const content = `${item.title}\n${item.text}\n(${item.source})`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(content)
        .then(() => {
          setCopiedId(item.id);
          window.setTimeout(() => {
            setCopiedId((cur) => (cur === item.id ? null : cur));
          }, 1800);
        })
        .catch(() => {
          // ignore
        });
    }
  }, []);

  return (
    <div className="space-y-5 sm:space-y-7">
      {/* Header & Controls */}
      <section className="bg-white dark:bg-[#131a22] rounded-2xl border border-[#e6e4de] dark:border-[#202a34] p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#16221f] dark:text-[#eef2f0]">
              أذكار وأدعية بعد الصلاة
            </h1>
            <p className="text-xs sm:text-sm text-[#64726d] dark:text-[#91a0ac] mt-1">
              {activeCategoryMeta.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div
              className="inline-flex items-center rounded-xl bg-[#f3f2ed] dark:bg-[#1a232d] p-0.5"
              aria-label="حجم الخط"
            >
              <button
                type="button"
                onClick={() => setFontStep((s) => Math.max(0, s - 1))}
                disabled={fontStep === 0}
                aria-label="تصغير الخط"
                className="min-h-[36px] min-w-[36px] rounded-lg text-xs font-semibold text-[#33423d] dark:text-[#d5e0dc] hover:bg-white dark:hover:bg-[#24303c] disabled:opacity-40 transition-colors cursor-pointer"
              >
                أ−
              </button>
              <button
                type="button"
                onClick={() => setFontStep((s) => Math.min(FONT_SIZE_CLASSES.length - 1, s + 1))}
                disabled={fontStep === FONT_SIZE_CLASSES.length - 1}
                aria-label="تكبير الخط"
                className="min-h-[36px] min-w-[36px] rounded-lg text-xs font-semibold text-[#33423d] dark:text-[#d5e0dc] hover:bg-white dark:hover:bg-[#24303c] disabled:opacity-40 transition-colors cursor-pointer"
              >
                أ+
              </button>
            </div>

            {completedCount > 0 && (
              <button
                type="button"
                onClick={handleResetCategory}
                className="min-h-[38px] px-3 rounded-xl bg-[#f3f2ed] hover:bg-[#e8e6df] dark:bg-[#1a232d] dark:hover:bg-[#24303c] text-xs font-medium text-[#465550] dark:text-[#b2c1cc] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>تصفير</span>
              </button>
            )}
          </div>
        </div>

        {/* 3 Category Tabs */}
        <div
          className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#f2f1ec] dark:bg-[#0d131a]"
          role="tablist"
          aria-label="تصنيفات الأدعية"
        >
          {DUA_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat.id)}
                className={`min-h-[40px] px-2 rounded-lg text-[clamp(11px,3vw,13px)] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-[#1b2530] text-[#0f5c4d] dark:text-[#5ad4b8] shadow-xs'
                    : 'text-[#61706b] dark:text-[#8fa0ac] hover:text-[#16221f] dark:hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Category Progress Line */}
        <div className="flex items-center justify-between gap-3 text-xs text-[#64726d] dark:text-[#91a0ac]">
          <span>اضغط على أي ذكر أو دعاء للعدّ التلقائي</span>
          <span className="tabular-nums font-semibold text-[#0f5c4d] dark:text-[#5ad4b8]">
            أتممت {completedCount} من {items.length}
          </span>
        </div>
      </section>

      {/* Duha Info Banner inside Duha category */}
      {category === 'duha_duas' && (
        <section className="bg-[#0f5c4d]/8 dark:bg-[#2ea88e]/10 rounded-2xl border border-[#0f5c4d]/20 dark:border-[#2ea88e]/25 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0f5c4d] dark:text-[#66d9be]">
              <Sun className="w-4 h-4 shrink-0" />
              <span>وقت صلاة الضحى اليوم</span>
              {isDuhaNow && (
                <span className="text-xs font-medium text-[#9a7b3e] dark:text-[#e6c47a]">
                  · وقتها الآن
                </span>
              )}
            </div>
            <p className="text-xs text-[#4b5c56] dark:text-[#a8b8c4] leading-relaxed">
              أقلها ركعتان وأكثرها ثمانٍ أو ما شاء الله، وتُجزئ عن صدقة 360 مِفصَلاً كل يوم (صحيح مسلم).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs tabular-nums shrink-0">
            <div>
              <div className="text-[#64726d] dark:text-[#8ea0ac]">البداية</div>
              <div className="font-semibold text-sm text-[#16221f] dark:text-[#eef2f0]">
                {formatTimeDisplay(duhaWindow.startHHMM, timeFormat)}
              </div>
            </div>
            <div>
              <div className="text-[#64726d] dark:text-[#8ea0ac]">أفضل وقت</div>
              <div className="font-semibold text-sm text-[#0f5c4d] dark:text-[#5ad4b8]">
                {formatTimeDisplay(duhaWindow.bestHHMM, timeFormat)}
              </div>
            </div>
            <div>
              <div className="text-[#64726d] dark:text-[#8ea0ac]">النهاية</div>
              <div className="font-semibold text-sm text-[#16221f] dark:text-[#eef2f0]">
                {formatTimeDisplay(duhaWindow.endHHMM, timeFormat)}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Duas List */}
      <div className="space-y-3.5 sm:space-y-4">
        {items.map((item) => {
          const current = counts[item.id] ?? 0;
          const isDone = current >= item.repeat;
          const remaining = Math.max(0, item.repeat - current);
          const pct = Math.min(100, Math.round((current / item.repeat) * 100));

          return (
            <article
              key={item.id}
              className={`rounded-2xl border transition-colors overflow-hidden ${
                isDone
                  ? 'bg-[#0f5c4d]/5 dark:bg-[#2ea88e]/8 border-[#0f5c4d]/30 dark:border-[#2ea88e]/35'
                  : 'bg-white dark:bg-[#131a22] border-[#e6e4de] dark:border-[#202a34]'
              }`}
            >
              {/* Clickable reading & counting body */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => handleIncrement(item)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleIncrement(item);
                  }
                }}
                aria-label={`${item.title} — المتبقي ${remaining} من ${item.repeat}`}
                className="p-4 sm:p-6 space-y-3 cursor-pointer select-none active:bg-[#f6f5f0] dark:active:bg-[#172029] transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-sm sm:text-base font-semibold text-[#16221f] dark:text-[#eef2f0]">
                      {item.title}
                    </h2>
                    {item.timingNote && (
                      <p className="text-xs text-[#9a7b3e] dark:text-[#e6c47a] mt-0.5">
                        {item.timingNote}
                      </p>
                    )}
                  </div>
                  <span
                    className={`text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                      isDone
                        ? 'text-[#0f5c4d] dark:text-[#5ad4b8]'
                        : 'text-[#64726d] dark:text-[#91a0ac]'
                    }`}
                  >
                    {isDone ? 'تم بحمد الله' : item.repeatLabel}
                  </span>
                </div>

                <p
                  className={`font-display text-[#16221f] dark:text-[#f2f5f4] ${FONT_SIZE_CLASSES[fontStep]}`}
                >
                  {item.text}
                </p>

                {item.virtue && (
                  <p className="text-xs leading-relaxed text-[#5c6b66] dark:text-[#95a5b1] pt-1">
                    {item.virtue}
                  </p>
                )}
              </div>

              {/* Footer bar: source, counter & actions */}
              <div className="px-4 sm:px-6 py-2.5 bg-[#faf9f6] dark:bg-[#10171f] border-t border-[#f0eee9] dark:border-[#1c2630] flex items-center justify-between gap-3">
                <span className="text-[11px] text-[#6d7a75] dark:text-[#8696a2] truncate">
                  {item.source}
                </span>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy(item)}
                    className="min-h-[34px] px-2.5 rounded-lg text-xs font-medium text-[#55645f] dark:text-[#98a7b3] hover:bg-[#eceae3] dark:hover:bg-[#1c2630] inline-flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#0f5c4d] dark:text-[#5ad4b8]" />
                        <span className="text-[#0f5c4d] dark:text-[#5ad4b8]">نُسخ</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>نسخ</span>
                      </>
                    )}
                  </button>

                  {current > 0 && (
                    <button
                      type="button"
                      onClick={() => handleResetItem(item.id)}
                      aria-label={`إعادة عداد ${item.title}`}
                      className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#64726d] dark:text-[#8fa0ac] hover:bg-[#eceae3] dark:hover:bg-[#1c2630] transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleIncrement(item)}
                    className={`min-h-[34px] min-w-[74px] px-3 rounded-lg text-xs font-semibold tabular-nums inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                      isDone
                        ? 'bg-[#0f5c4d] dark:bg-[#22856f] text-white'
                        : 'bg-[#0f5c4d]/10 hover:bg-[#0f5c4d]/18 dark:bg-[#2ea88e]/16 dark:hover:bg-[#2ea88e]/26 text-[#0f5c4d] dark:text-[#66d9be]'
                    }`}
                  >
                    {isDone ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <span>
                        {current} / {item.repeat}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* Subtle bottom progress strip for multi-count adhkar */}
              {item.repeat > 1 && current > 0 && (
                <div className="h-[3px] w-full bg-[#eceae3] dark:bg-[#1a232d]">
                  <div
                    className="h-full bg-[#0f5c4d] dark:bg-[#36b59a] transition-all duration-200"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
