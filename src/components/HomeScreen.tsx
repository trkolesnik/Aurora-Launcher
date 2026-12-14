import React, { useEffect, useRef } from 'react';
import { ArrowLeftRight, ChevronRight, Play, Star } from 'lucide-react';
import { t } from '../core/i18n';
import { HERO_FEATURES } from '../core/launcherLogic';
import type { HomeRowData, Language, LauncherSettings, TvApp } from '../core/types';
import { AppIcon } from './AppIcon';

interface HomeScreenProps {
  settings: LauncherSettings;
  showHero: boolean;
  rows: HomeRowData[];
  focusRow: number; // 0 = top nav, 1 = hero (if showHero), else rows start at 1
  focusCol: number;
  reorderMode: boolean;
  onToggleReorderMode: () => void;
  onSetFocus: (row: number, col: number) => void;
  onLaunchApp: (app: TvApp) => void;
  onCycleHero: () => void;
  onMoveApp: (appId: string, direction: 'left' | 'right', scopeIds: string[]) => void;
  onToggleFavorite: (appId: string) => void;
  onOpenAllApps: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  settings,
  showHero,
  rows,
  focusRow,
  focusCol,
  reorderMode,
  onToggleReorderMode,
  onSetFocus,
  onLaunchApp,
  onCycleHero,
  onMoveApp,
  onToggleFavorite,
  onOpenAllApps,
}) => {
  const lang: Language = settings.language;
  const hero = HERO_FEATURES[settings.activeHeroIndex % HERO_FEATURES.length];
  const rowStartIdx = showHero ? 2 : 1;

  const tileRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const key = `${focusRow}:${focusCol}`;
    const el = tileRefs.current[key];
    if (el) {
      el.scrollIntoView({
        behavior: settings.animationMode === 'smooth' ? 'smooth' : 'auto',
        block: 'nearest',
        inline: 'center',
      });
    }
  }, [focusRow, focusCol, settings.animationMode]);

  const cardWidthClass =
    settings.uiScale === 'compact'
      ? 'w-44 sm:w-48'
      : settings.uiScale === 'large'
        ? 'w-56 sm:w-64'
        : 'w-48 sm:w-56';

  const transitionClass =
    settings.animationMode === 'off'
      ? ''
      : settings.animationMode === 'reduced'
        ? 'transition-colors duration-100'
        : 'transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]';

  // Determine currently focused app (if focus is on an app row)
  const activeRowOffset = focusRow - rowStartIdx;
  const activeRowData = activeRowOffset >= 0 ? rows[activeRowOffset] : undefined;
  const focusedApp = activeRowData ? activeRowData.apps[focusCol] : undefined;

  return (
    <main className="w-full px-8 lg:px-14 pb-16 space-y-9">
      {/* Hero Featured Banner */}
      {showHero && (
        <section
          aria-label={t(lang, 'Рекомендуемое', 'Featured')}
          className="relative w-full rounded-3xl overflow-hidden border border-white/12 shadow-[0_24px_60px_rgba(0,0,0,0.5)] min-h-[280px] sm:min-h-[340px] flex items-end"
        >
          <img
            src={hero.backdropSrc}
            alt={t(lang, hero.titleRu, hero.titleEn)}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#070A10]/95 via-[#070A10]/70 to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#070A10]/90 via-transparent to-transparent"
          />

          <div className="relative z-10 p-7 sm:p-10 max-w-2xl space-y-4">
            <p className="text-sm font-medium text-sky-300/95 tracking-wide">
              {t(lang, hero.kickerRu, hero.kickerEn)}
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight text-balance leading-[1.1]">
              {t(lang, hero.titleRu, hero.titleEn)}
            </h1>
            <p className="text-sm sm:text-base text-slate-200/85 leading-relaxed max-w-xl">
              {t(lang, hero.descriptionRu, hero.descriptionEn)}
            </p>
            <p className="text-xs sm:text-sm text-slate-300/80">
              {t(lang, hero.metaRu, hero.metaEn)}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                ref={(el) => {
                  tileRefs.current['1:0'] = el;
                }}
                type="button"
                onMouseEnter={() => onSetFocus(1, 0)}
                onClick={() => {
                  const target =
                    rows.flatMap((r) => r.apps).find((a) => a.id === hero.appId) ??
                    rows[0]?.apps[0];
                  if (target) onLaunchApp(target);
                }}
                className={`px-6 py-3 rounded-xl font-semibold text-sm sm:text-base flex items-center gap-2.5 outline-none whitespace-nowrap ${transitionClass} ${
                  focusRow === 1 && focusCol === 0
                    ? 'bg-white text-slate-950 scale-[1.05] ring-3 ring-white shadow-[0_12px_32px_rgba(255,255,255,0.28)]'
                    : 'bg-white/92 text-slate-950 hover:bg-white'
                }`}
              >
                <Play className="w-4 h-4 fill-slate-950" />
                {t(lang, 'Открыть сейчас', 'Watch Now')}
              </button>

              <button
                ref={(el) => {
                  tileRefs.current['1:1'] = el;
                }}
                type="button"
                onMouseEnter={() => onSetFocus(1, 1)}
                onClick={onCycleHero}
                className={`px-5 py-3 rounded-xl font-medium text-sm sm:text-base flex items-center gap-2 outline-none whitespace-nowrap ${transitionClass} ${
                  focusRow === 1 && focusCol === 1
                    ? 'bg-white text-slate-950 scale-[1.05] ring-3 ring-white shadow-[0_12px_32px_rgba(255,255,255,0.24)]'
                    : 'bg-white/14 text-white hover:bg-white/22 border border-white/15'
                }`}
              >
                {t(lang, 'Следующий анонс', 'Next Feature')}
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Contextual Focus Control Bar for Active App Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-3">
        <div className="text-sm text-slate-300/85">
          {focusedApp ? (
            <span>
              <strong className="text-white font-semibold">{focusedApp.name}</strong>
              <span className="mx-2 text-slate-500">·</span>
              <span>{t(lang, focusedApp.subtitleRu, focusedApp.subtitleEn)}</span>
            </span>
          ) : (
            <span>
              {t(
                lang,
                'Навигация с пульта: стрелки для выбора, Enter для запуска',
                'Remote control: Arrow keys to navigate, Enter to launch'
              )}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {focusedApp && activeRowData && (
            <>
              <button
                type="button"
                onClick={() => onToggleFavorite(focusedApp.id)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/8 hover:bg-white/15 text-slate-200 flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Star
                  className={`w-3.5 h-3.5 ${focusedApp.isFavorite ? 'fill-amber-300 text-amber-300' : ''}`}
                />
                {focusedApp.isFavorite
                  ? t(lang, 'Убрать из избранного', 'Unfavorite')
                  : t(lang, 'В избранное', 'Favorite')}
              </button>
              {reorderMode && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      onMoveApp(
                        focusedApp.id,
                        'left',
                        activeRowData.apps.map((a) => a.id)
                      )
                    }
                    className="px-3 py-1.5 rounded-lg text-xs font-medium bg-sky-400/20 hover:bg-sky-400/30 text-sky-100 border border-sky-300/30 whitespace-nowrap"
                  >
                    ← {t(lang, 'Влево', 'Move Left')}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onMoveApp(
                        focusedApp.id,
                        'right',
                        activeRowData.apps.map((a) => a.id)
                      )
                    }
                    className="px-3 py-1.5 rounded-lg text-xs font-medium bg-sky-400/20 hover:bg-sky-400/30 text-sky-100 border border-sky-300/30 whitespace-nowrap"
                  >
                    {t(lang, 'Вправо', 'Move Right')} →
                  </button>
                </>
              )}
            </>
          )}

          <button
            type="button"
            onClick={onToggleReorderMode}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              reorderMode
                ? 'bg-sky-400 text-slate-950 font-semibold'
                : 'bg-white/8 hover:bg-white/15 text-slate-200'
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            {reorderMode
              ? t(lang, 'Готово', 'Done Reordering')
              : t(lang, 'Изменить порядок', 'Reorder')}
          </button>

          <button
            type="button"
            onClick={onOpenAllApps}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/8 hover:bg-white/15 text-slate-200 transition-colors whitespace-nowrap"
          >
            {t(lang, 'Все приложения', 'All Apps')}
          </button>
        </div>
      </div>

      {/* Horizontal App Rails */}
      {rows.length === 0 ? (
        <div className="rounded-2xl bg-slate-900/60 border border-white/10 p-10 text-center space-y-3">
          <p className="text-lg font-medium text-white">
            {t(lang, 'Все разделы скрыты в настройках', 'All Home Sections Are Hidden')}
          </p>
          <p className="text-sm text-slate-300/80">
            {t(
              lang,
              'Вы можете включить разделы обратно в Настройки → Главный экран или открыть экран «Приложения».',
              'Enable sections in Settings → Home Screen or browse All Apps.'
            )}
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {rows.map((row, rowIdx) => {
            const absoluteRowIdx = rowStartIdx + rowIdx;
            return (
              <section key={row.id} aria-label={t(lang, row.titleRu, row.titleEn)} className="space-y-1.5">
                <div className="flex items-baseline justify-between">
                  <h2 className="text-lg sm:text-xl font-semibold text-white tracking-tight">
                    {t(lang, row.titleRu, row.titleEn)}
                  </h2>
                  <span className="text-xs text-slate-400 font-mono-tabular">
                    {row.apps.length}
                  </span>
                </div>

                <div className="flex items-stretch gap-5 overflow-x-auto no-scrollbar py-4 px-3 -mx-3">
                  {row.apps.map((app, colIdx) => {
                    const isFocused = focusRow === absoluteRowIdx && focusCol === colIdx;
                    return (
                      <button
                        key={`${row.id}-${app.id}`}
                        ref={(el) => {
                          tileRefs.current[`${absoluteRowIdx}:${colIdx}`] = el;
                        }}
                        type="button"
                        data-testid={`home-tile-${row.id}-${app.id}`}
                        onMouseEnter={() => onSetFocus(absoluteRowIdx, colIdx)}
                        onClick={() => {
                          onSetFocus(absoluteRowIdx, colIdx);
                          onLaunchApp(app);
                        }}
                        className={`group shrink-0 ${cardWidthClass} text-left outline-none rounded-2xl ${transitionClass} ${
                          isFocused ? 'scale-[1.06] z-10' : 'hover:scale-[1.03]'
                        }`}
                      >
                        <div
                          className={`relative aspect-[16/10] w-full rounded-2xl flex items-center justify-center overflow-hidden ${transitionClass} ${
                            isFocused
                              ? 'ring-3 ring-white shadow-[0_18px_40px_rgba(0,0,0,0.65)]'
                              : 'ring-1 ring-white/12 group-hover:ring-white/35'
                          }`}
                          style={{
                            background: `linear-gradient(135deg, ${app.accentFrom} 0%, ${app.accentTo} 100%)`,
                          }}
                        >
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-white/10"
                          />
                          <AppIcon
                            iconKey={app.iconKey}
                            className={`relative z-10 w-10 h-10 text-white ${transitionClass} ${
                              isFocused ? 'scale-110' : ''
                            }`}
                          />
                          {app.isFavorite && (
                            <Star
                              aria-label={t(lang, 'Избранное', 'Favorite')}
                              className="absolute top-3 right-3 w-4 h-4 text-amber-300 fill-amber-300"
                            />
                          )}
                        </div>
                        <div className="mt-2.5 px-1 flex items-center justify-between gap-2">
                          <span
                            className={`text-sm sm:text-base font-medium truncate ${
                              isFocused ? 'text-white' : 'text-slate-200/85'
                            }`}
                          >
                            {app.name}
                          </span>
                          {reorderMode && isFocused && (
                            <span className="text-[11px] font-mono-tabular text-sky-300 shrink-0">
                              ← / →
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </main>
  );
};
