import React from 'react';
import { Cloud, CloudRain, CloudSnow, Sun } from 'lucide-react';
import { formatTvDate, formatTvTime, t } from '../core/i18n';
import type { Language, LauncherScreen, LauncherSettings } from '../core/types';
import type { WeatherInfo } from '../core/weather';

interface TopBarProps {
  activeScreen: LauncherScreen;
  onSelectScreen: (screen: LauncherScreen) => void;
  settings: LauncherSettings;
  now: Date;
  weather: WeatherInfo | null;
  focusedNavIndex: number | null;
  navButtonRefs: React.MutableRefObject<Array<HTMLButtonElement | null>>;
}

export const NAV_ITEMS: Array<{ id: LauncherScreen; labelRu: string; labelEn: string }> = [
  { id: 'home', labelRu: 'Главная', labelEn: 'Home' },
  { id: 'apps', labelRu: 'Приложения', labelEn: 'Apps' },
  { id: 'wallpapers', labelRu: 'Обои', labelEn: 'Wallpapers' },
  { id: 'settings', labelRu: 'Настройки', labelEn: 'Settings' },
];

function WeatherGlyph({ code }: { code: number }) {
  if (code === 0) return <Sun className="w-4 h-4 text-amber-300" strokeWidth={1.8} />;
  if (code >= 71 && code <= 77) return <CloudSnow className="w-4 h-4 text-sky-200" strokeWidth={1.8} />;
  if (code >= 51) return <CloudRain className="w-4 h-4 text-sky-300" strokeWidth={1.8} />;
  return <Cloud className="w-4 h-4 text-slate-300" strokeWidth={1.8} />;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeScreen,
  onSelectScreen,
  settings,
  now,
  weather,
  focusedNavIndex,
  navButtonRefs,
}) => {
  const lang: Language = settings.language;
  const formattedTime = formatTvTime(now, settings.timeFormat, settings.showSeconds, lang);
  const formattedDate = formatTvDate(now, settings.dateFormat, lang);

  return (
    <header className="w-full px-8 lg:px-14 pt-6 pb-4 flex items-center justify-between gap-8 select-none">
      {/* Zone 1: Single-line Launcher Wordmark */}
      <div className="shrink-0">
        <span className="text-xl font-semibold tracking-tight text-white whitespace-nowrap">
          {settings.launcherName || 'Aurora TV'}
        </span>
      </div>

      {/* Zone 2: Clean typographic TV Navigation Tabs */}
      <nav aria-label={t(lang, 'Основная навигация', 'Primary Navigation')} className="flex items-center gap-7">
        {NAV_ITEMS.map((item, idx) => {
          const isActive = activeScreen === item.id;
          const isDpadFocused = focusedNavIndex === idx;
          return (
            <button
              key={item.id}
              ref={(el) => {
                navButtonRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => onSelectScreen(item.id)}
              className={`relative px-3.5 py-1.5 rounded-lg text-base font-medium whitespace-nowrap shrink-0 transition-all duration-150 outline-none ${
                isDpadFocused
                  ? 'bg-white text-slate-950 ring-2 ring-white shadow-[0_8px_24px_rgba(255,255,255,0.22)] scale-[1.04]'
                  : isActive
                    ? 'text-white'
                    : 'text-slate-300/80 hover:text-white hover:bg-white/10'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              {t(lang, item.labelRu, item.labelEn)}
              {isActive && !isDpadFocused && (
                <span
                  aria-hidden="true"
                  className="absolute left-3.5 right-3.5 -bottom-0.5 h-0.5 rounded-full bg-white"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Tabular Date, Time & Weather */}
      <div className="flex items-center gap-4 shrink-0 text-right">
        {settings.showWeather && weather && (
          <div
            className="hidden sm:flex items-center gap-2 text-sm text-slate-200/90 whitespace-nowrap"
            title={`${weather.city}: ${t(lang, weather.conditionLabelRu, weather.conditionLabelEn)}`}
          >
            <WeatherGlyph code={weather.conditionCode} />
            <span className="font-mono-tabular font-medium">{weather.temperatureC}°C</span>
            <span className="text-slate-400">·</span>
            <span className="text-slate-300/85 max-w-[120px] truncate">{weather.city}</span>
          </div>
        )}
        <div className="flex items-baseline gap-3 whitespace-nowrap">
          <span className="hidden md:inline text-sm text-slate-300/80 capitalize">
            {formattedDate}
          </span>
          <span className="text-xl font-semibold text-white font-mono-tabular tracking-tight">
            {formattedTime}
          </span>
        </div>
      </div>
    </header>
  );
};
