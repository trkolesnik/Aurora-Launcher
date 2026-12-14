import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Clock,
  Cpu,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Info,
  LayoutGrid,
  Monitor,
  Palette,
  RotateCcw,
  Sliders,
  Sparkles,
  Star,
} from 'lucide-react';
import { t } from '../core/i18n';
import { BUILT_IN_WALLPAPERS, sortAppsByOrder } from '../core/launcherLogic';
import type {
  AnimationMode,
  HomeSectionConfig,
  Language,
  LauncherSettings,
  SettingsCategoryId,
  ThemeSurface,
  TvApp,
  UiScale,
  WallpaperConfig,
} from '../core/types';

interface SettingsScreenProps {
  settings: LauncherSettings;
  wallpaper: WallpaperConfig;
  sections: HomeSectionConfig[];
  apps: TvApp[];
  activeCategory: SettingsCategoryId;
  onSelectCategory: (id: SettingsCategoryId) => void;
  onUpdateSettings: (patch: Partial<LauncherSettings>) => void;
  onToggleSection: (id: HomeSectionConfig['id']) => void;
  onMoveSection: (id: HomeSectionConfig['id'], direction: 'up' | 'down') => void;
  onToggleAppHidden: (appId: string) => void;
  onToggleAppFavorite: (appId: string) => void;
  onOpenWallpaperStudio: () => void;
  onResetAll: () => void;
}

export const SETTINGS_CATEGORIES: Array<{
  id: SettingsCategoryId;
  ru: string;
  en: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'wallpapers', ru: 'Обои', en: 'Wallpapers', icon: ImageIcon },
  { id: 'appearance', ru: 'Внешний вид', en: 'Appearance', icon: Palette },
  { id: 'ui-size', ru: 'Размер интерфейса', en: 'Interface Size', icon: Monitor },
  { id: 'animations', ru: 'Анимации', en: 'Animations', icon: Sparkles },
  { id: 'apps', ru: 'Приложения', en: 'Applications', icon: LayoutGrid },
  { id: 'home-screen', ru: 'Главный экран', en: 'Home Screen', icon: Sliders },
  { id: 'date-time', ru: 'Дата и время', en: 'Date & Time', icon: Clock },
  { id: 'about', ru: 'О лаунчере', en: 'About', icon: Info },
  { id: 'reset', ru: 'Сброс настроек', en: 'Reset Settings', icon: RotateCcw },
];

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  wallpaper,
  sections,
  apps,
  activeCategory,
  onSelectCategory,
  onUpdateSettings,
  onToggleSection,
  onMoveSection,
  onToggleAppHidden,
  onToggleAppFavorite,
  onOpenWallpaperStudio,
  onResetAll,
}) => {
  const lang: Language = settings.language;
  const [confirmReset, setConfirmReset] = useState(false);

  const orderedApps = sortAppsByOrder(apps);
  const orderedSections = [...sections].sort((a, b) => a.order - b.order);

  return (
    <main className="w-full px-8 lg:px-14 pb-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Master Category List (Apple TV Style) */}
        <aside
          aria-label={t(lang, 'Разделы настроек', 'Settings Categories')}
          className="lg:col-span-4 space-y-1.5"
        >
          <h1 className="text-2xl font-bold text-white px-4 pb-3 tracking-tight">
            {t(lang, 'Настройки', 'Settings')}
          </h1>
          {SETTINGS_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                data-testid={`settings-cat-${cat.id}`}
                onClick={() => onSelectCategory(cat.id)}
                className={`w-full px-4 py-3.5 rounded-2xl flex items-center gap-3.5 text-left transition-all outline-none ${
                  active
                    ? 'bg-white text-slate-950 font-semibold shadow-[0_10px_28px_rgba(255,255,255,0.2)] scale-[1.01]'
                    : 'text-slate-200/85 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="text-base">{t(lang, cat.ru, cat.en)}</span>
              </button>
            );
          })}
        </aside>

        {/* Right Detail Panel */}
        <section className="lg:col-span-8 rounded-3xl bg-slate-900/72 border border-white/12 p-7 sm:p-9 space-y-6">
          {activeCategory === 'wallpapers' && (() => {
            const preset = BUILT_IN_WALLPAPERS.find((w) => w.id === wallpaper.activeId);
            const activeName =
              wallpaper.activeId === 'custom'
                ? wallpaper.customImageName ?? t(lang, 'Своё изображение', 'Custom Image')
                : preset
                  ? t(lang, preset.nameRu, preset.nameEn)
                  : wallpaper.activeId;
            const fillLabel =
              wallpaper.fillMode === 'contain'
                ? t(lang, 'Вписать', 'Fit')
                : wallpaper.fillMode === 'crop'
                  ? t(lang, 'Обрезать', 'Crop')
                  : t(lang, 'Заполнить', 'Fill');
            return (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-semibold text-white">
                    {t(lang, 'Обои главного экрана', 'Home Screen Wallpapers')}
                  </h2>
                  <p className="text-sm text-slate-300/80 mt-1">
                    {t(
                      lang,
                      'Загрузка собственных JPG, PNG и WebP изображений, режимы заполнения, затемнение и размытие.',
                      'Upload custom JPG, PNG, or WebP images, adjust fill mode, dimness, and backdrop blur.'
                    )}
                  </p>
                </div>
                <div className="pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-white">
                      {t(lang, 'Текущие обои:', 'Active Wallpaper:')}{' '}
                      <span className="text-sky-300">{activeName}</span>
                    </p>
                    <p className="text-xs text-slate-400 font-mono-tabular">
                      {t(lang, 'Затемнение', 'Dim')} {Math.round(wallpaper.dimness * 100)}% ·{' '}
                      {t(lang, 'Размытие', 'Blur')} {wallpaper.blur}px · {fillLabel}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenWallpaperStudio}
                    className="px-5 py-2.5 rounded-xl bg-white text-slate-950 font-semibold text-sm hover:bg-slate-100 whitespace-nowrap"
                  >
                    {t(lang, 'Открыть студию обоев', 'Open Wallpaper Studio')}
                  </button>
                </div>
              </div>
            );
          })()}

          {activeCategory === 'appearance' && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-white">
                {t(lang, 'Внешний вид и производительность', 'Appearance & Performance')}
              </h2>

              <div className="space-y-2">
                <label htmlFor="launcher-name-input" className="block text-sm font-medium text-slate-200">
                  {t(lang, 'Название лаунчера', 'Launcher Name')}
                </label>
                <input
                  id="launcher-name-input"
                  type="text"
                  value={settings.launcherName}
                  maxLength={28}
                  onChange={(e) => onUpdateSettings({ launcherName: e.target.value })}
                  className="w-full max-w-md px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm text-white outline-none focus:border-white/60"
                />
              </div>

              <div className="flex items-center justify-between py-3 border-t border-white/10">
                <div>
                  <p className="text-sm font-medium text-white">{t(lang, 'Язык интерфейса', 'Language')}</p>
                  <p className="text-xs text-slate-400">
                    {t(lang, 'Переключение языка меню и разделов', 'Switch menu and section language')}
                  </p>
                </div>
                <div className="flex items-center gap-1 p-1 rounded-xl bg-black/40 border border-white/10">
                  {(['ru', 'en'] as const).map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => onUpdateSettings({ language: l })}
                      className={`px-4 py-1.5 rounded-lg text-xs font-medium ${
                        settings.language === l
                          ? 'bg-white text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {l === 'ru' ? 'Русский' : 'English'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between py-3 border-t border-white/10">
                <div>
                  <p className="text-sm font-medium text-white">{t(lang, 'Оттенок фона', 'Surface Tone')}</p>
                  <p className="text-xs text-slate-400">
                    {t(lang, 'Базовая тональность подложки и теней', 'Base ambient tone behind glass panels')}
                  </p>
                </div>
                <div className="flex items-center gap-1 p-1 rounded-xl bg-black/40 border border-white/10">
                  {(
                    [
                      { id: 'obsidian', ru: 'Обсидиан', en: 'Obsidian' },
                      { id: 'slate', ru: 'Графит', en: 'Slate' },
                      { id: 'midnight', ru: 'Полночь', en: 'Midnight' },
                    ] as Array<{ id: ThemeSurface; ru: string; en: string }>
                  ).map((tone) => (
                    <button
                      key={tone.id}
                      type="button"
                      onClick={() => onUpdateSettings({ themeSurface: tone.id })}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-medium ${
                        settings.themeSurface === tone.id
                          ? 'bg-white text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {t(lang, tone.ru, tone.en)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between py-3 border-t border-white/10">
                <div className="flex items-start gap-3">
                  <Cpu className="w-5 h-5 text-sky-300 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-white">
                      {t(lang, 'Оптимизация для 1–2 ГБ ОЗУ', 'Low-RAM Mode (1–2 GB Devices)')}
                    </p>
                    <p className="text-xs text-slate-400">
                      {t(
                        lang,
                        'Отключает тяжёлое размытие и сложные тени для стабильных 60 FPS на бюджетных приставках',
                        'Disables GPU-heavy blur filters for smooth frame pacing on entry-level TV boxes'
                      )}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.lowRamMode}
                  onClick={() => onUpdateSettings({ lowRamMode: !settings.lowRamMode })}
                  className={`px-4 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition-colors ${
                    settings.lowRamMode
                      ? 'bg-sky-400 text-slate-950'
                      : 'bg-white/12 text-slate-200 hover:bg-white/20'
                  }`}
                >
                  {settings.lowRamMode ? t(lang, 'Включено', 'On') : t(lang, 'Выключено', 'Off')}
                </button>
              </div>
            </div>
          )}

          {activeCategory === 'ui-size' && (
            <div className="space-y-5">
              <h2 className="text-xl font-semibold text-white">
                {t(lang, 'Размер интерфейса', 'Interface Size')}
              </h2>
              <p className="text-sm text-slate-300/80">
                {t(
                  lang,
                  'Настройте масштаб карточек и элементов под диагональ телевизора и расстояние просмотра.',
                  'Adjust card scale for your television screen size and viewing distance.'
                )}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {(
                  [
                    {
                      id: 'compact',
                      ru: 'Компактный',
                      en: 'Compact',
                      descRu: 'Больше плиток в ряду на 4K ТВ',
                      descEn: 'More tiles visible per row',
                    },
                    {
                      id: 'standard',
                      ru: 'Стандартный',
                      en: 'Standard',
                      descRu: 'Оптимальный баланс для 1080p / 4K',
                      descEn: 'Balanced 10-foot TV layout',
                    },
                    {
                      id: 'large',
                      ru: 'Крупный',
                      en: 'Large',
                      descRu: 'Увеличенные карточки для лучшей читаемости',
                      descEn: 'Larger tiles for distant viewing',
                    },
                  ] as Array<{ id: UiScale; ru: string; en: string; descRu: string; descEn: string }>
                ).map((opt) => {
                  const active = settings.uiScale === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onUpdateSettings({ uiScale: opt.id })}
                      className={`p-5 rounded-2xl text-left border transition-all ${
                        active
                          ? 'bg-white text-slate-950 border-white shadow-lg'
                          : 'bg-black/35 text-white border-white/12 hover:border-white/35'
                      }`}
                    >
                      <p className="text-base font-semibold">{t(lang, opt.ru, opt.en)}</p>
                      <p className={`text-xs mt-1 ${active ? 'text-slate-700' : 'text-slate-400'}`}>
                        {t(lang, opt.descRu, opt.descEn)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeCategory === 'animations' && (
            <div className="space-y-5">
              <h2 className="text-xl font-semibold text-white">
                {t(lang, 'Плавность анимаций', 'Animation Behavior')}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {(
                  [
                    { id: 'smooth', ru: 'Плавные', en: 'Smooth', descRu: 'Полные переходы и масштаб фокуса', descEn: 'Full spring scale and scroll transitions' },
                    { id: 'reduced', ru: 'Уменьшенные', en: 'Reduced', descRu: 'Быстрые переключения без прокрутки', descEn: 'Fast state switches without motion lag' },
                    { id: 'off', ru: 'Отключены', en: 'Off', descRu: 'Мгновенный отклик на слабых ТВ-боксах', descEn: 'Zero animation overhead' },
                  ] as Array<{ id: AnimationMode; ru: string; en: string; descRu: string; descEn: string }>
                ).map((opt) => {
                  const active = settings.animationMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onUpdateSettings({ animationMode: opt.id })}
                      className={`p-5 rounded-2xl text-left border transition-all ${
                        active
                          ? 'bg-white text-slate-950 border-white shadow-lg'
                          : 'bg-black/35 text-white border-white/12 hover:border-white/35'
                      }`}
                    >
                      <p className="text-base font-semibold">{t(lang, opt.ru, opt.en)}</p>
                      <p className={`text-xs mt-1 ${active ? 'text-slate-700' : 'text-slate-400'}`}>
                        {t(lang, opt.descRu, opt.descEn)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeCategory === 'apps' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-semibold text-white">
                  {t(lang, 'Управление приложениями', 'Manage Applications')}
                </h2>
                <p className="text-sm text-slate-300/80 mt-1">
                  {t(
                    lang,
                    'Быстро скрывайте ненужные приложения или закрепляйте избранные на главном экране.',
                    'Hide unused apps or pin favorites to your Home Screen.'
                  )}
                </p>
              </div>

              <div className="divide-y divide-white/10 max-h-[380px] overflow-y-auto pr-1">
                {orderedApps.map((app) => (
                  <div key={app.id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-white">{app.name}</p>
                      <p className="text-xs text-slate-400 font-mono-tabular">{app.packageName}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleAppFavorite(app.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 ${
                          app.isFavorite
                            ? 'bg-amber-400/20 text-amber-200'
                            : 'bg-white/10 text-slate-300 hover:text-white'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${app.isFavorite ? 'fill-amber-300 text-amber-300' : ''}`} />
                        {app.isFavorite ? t(lang, 'Избранное', 'Favorited') : t(lang, 'В избранное', 'Favorite')}
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleAppHidden(app.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 ${
                          app.isHidden
                            ? 'bg-rose-500/20 text-rose-200'
                            : 'bg-white/10 text-slate-200 hover:bg-white/20'
                        }`}
                      >
                        {app.isHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        {app.isHidden ? t(lang, 'Скрыто', 'Hidden') : t(lang, 'Видимо', 'Visible')}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeCategory === 'home-screen' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-white">
                  {t(lang, 'Разделы главного экрана', 'Home Screen Sections')}
                </h2>
                <p className="text-sm text-slate-300/80 mt-1">
                  {t(
                    lang,
                    'Включайте, скрывайте и меняйте порядок лент на главном экране.',
                    'Show, hide, or reorder content rails on the Home Screen.'
                  )}
                </p>
              </div>

              <div className="divide-y divide-white/10">
                {orderedSections.map((sec, idx) => (
                  <div key={sec.id} className="py-3 flex items-center justify-between gap-4">
                    <span className="text-sm font-medium text-white">
                      {t(lang, sec.titleRu, sec.titleEn)}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={idx === 0}
                        aria-label={t(lang, 'Поднять раздел', 'Move section up')}
                        onClick={() => onMoveSection(sec.id, 'up')}
                        className="p-2 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-30 text-white"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === orderedSections.length - 1}
                        aria-label={t(lang, 'Опустить раздел', 'Move section down')}
                        onClick={() => onMoveSection(sec.id, 'down')}
                        className="p-2 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-30 text-white"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleSection(sec.id)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold min-w-[92px] ${
                          sec.visible
                            ? 'bg-white text-slate-950'
                            : 'bg-white/10 text-slate-300'
                        }`}
                      >
                        {sec.visible ? t(lang, 'Показан', 'Visible') : t(lang, 'Скрыт', 'Hidden')}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Weather Widget Settings */}
              <div className="pt-4 border-t border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-white">
                      {t(lang, 'Виджет погоды', 'Weather Widget')}
                    </p>
                    <p className="text-xs text-slate-400">
                      {t(lang, 'Живые данные Open-Meteo в верхней панели', 'Live Open-Meteo data in top bar')}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.showWeather}
                    onClick={() => onUpdateSettings({ showWeather: !settings.showWeather })}
                    className={`px-4 py-1.5 rounded-xl text-xs font-semibold ${
                      settings.showWeather
                        ? 'bg-white text-slate-950'
                        : 'bg-white/12 text-slate-300'
                    }`}
                  >
                    {settings.showWeather ? t(lang, 'Включён', 'On') : t(lang, 'Выключен', 'Off')}
                  </button>
                </div>

                {settings.showWeather && (
                  <div className="space-y-1.5">
                    <label htmlFor="weather-city-input" className="block text-xs text-slate-300">
                      {t(lang, 'Город для прогноза погоды', 'Weather City')}
                    </label>
                    <input
                      id="weather-city-input"
                      type="text"
                      value={settings.weatherCity}
                      onChange={(e) => onUpdateSettings({ weatherCity: e.target.value })}
                      className="w-full max-w-sm px-4 py-2 rounded-xl bg-black/40 border border-white/15 text-sm text-white outline-none focus:border-white/60"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {activeCategory === 'date-time' && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-white">
                {t(lang, 'Дата и время', 'Date & Time')}
              </h2>

              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-white font-medium">
                  {t(lang, 'Формат времени', 'Clock Format')}
                </span>
                <div className="flex items-center gap-1 p-1 rounded-xl bg-black/40 border border-white/10">
                  {(['24h', '12h'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => onUpdateSettings({ timeFormat: fmt })}
                      className={`px-4 py-1.5 rounded-lg text-xs font-medium ${
                        settings.timeFormat === fmt
                          ? 'bg-white text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {fmt === '24h' ? t(lang, '24 часа', '24-hour') : t(lang, '12 часов', '12-hour')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between py-3 border-t border-white/10">
                <span className="text-sm text-white font-medium">
                  {t(lang, 'Показывать секунды', 'Show Seconds')}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.showSeconds}
                  onClick={() => onUpdateSettings({ showSeconds: !settings.showSeconds })}
                  className={`px-4 py-1.5 rounded-xl text-xs font-semibold ${
                    settings.showSeconds ? 'bg-white text-slate-950' : 'bg-white/12 text-slate-300'
                  }`}
                >
                  {settings.showSeconds ? t(lang, 'Включено', 'On') : t(lang, 'Выключено', 'Off')}
                </button>
              </div>

              <div className="flex items-center justify-between py-3 border-t border-white/10">
                <span className="text-sm text-white font-medium">
                  {t(lang, 'Формат даты', 'Date Format')}
                </span>
                <div className="flex items-center gap-1 p-1 rounded-xl bg-black/40 border border-white/10">
                  {(['long', 'short'] as const).map((df) => (
                    <button
                      key={df}
                      type="button"
                      onClick={() => onUpdateSettings({ dateFormat: df })}
                      className={`px-4 py-1.5 rounded-lg text-xs font-medium ${
                        settings.dateFormat === df
                          ? 'bg-white text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {df === 'long' ? t(lang, 'Полная', 'Long') : t(lang, 'Краткая', 'Short')}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeCategory === 'about' && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-white">
                {t(lang, 'О лаунчере', 'About Launcher')}
              </h2>
              <div className="divide-y divide-white/10 text-sm">
                <div className="py-3 flex justify-between">
                  <span className="text-slate-400">{t(lang, 'Название', 'Name')}</span>
                  <span className="text-white font-medium">{settings.launcherName}</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-slate-400">{t(lang, 'Версия', 'Version')}</span>
                  <span className="text-white font-mono-tabular">1.0.0</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-slate-400">{t(lang, 'Нативный Android-пакет', 'Native Android Package')}</span>
                  <span className="text-white font-mono-tabular">tv.aurora.launcher</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-slate-400">{t(lang, 'Стек нативной сборки', 'Native Stack')}</span>
                  <span className="text-white">Kotlin + Jetpack Compose for TV</span>
                </div>
                <div className="py-3 flex justify-between">
                  <span className="text-slate-400">{t(lang, 'Поддержка ТВ-приставок', 'Target Devices')}</span>
                  <span className="text-white">Android TV 8.0+ (1–2 GB RAM Ready)</span>
                </div>
              </div>
            </div>
          )}

          {activeCategory === 'reset' && (
            <div className="space-y-5">
              <h2 className="text-xl font-semibold text-white">
                {t(lang, 'Сброс всех настроек', 'Reset All Settings')}
              </h2>
              <p className="text-sm text-slate-300/85">
                {t(
                  lang,
                  'Все настройки внешнего вида, порядок приложений, скрытые разделы и загруженные обои будут сброшены к исходному состоянию.',
                  'All appearance settings, app ordering, hidden sections, and custom wallpapers will be restored to factory defaults.'
                )}
              </p>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="px-5 py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/35 text-rose-200 font-semibold text-sm transition-colors"
                >
                  {t(lang, 'Сбросить настройки по умолчанию', 'Restore Default Settings')}
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onResetAll();
                      setConfirmReset(false);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-rose-500 text-white font-semibold text-sm hover:bg-rose-400"
                  >
                    {t(lang, 'Подтвердить сброс', 'Confirm Reset')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-4 py-2.5 rounded-xl bg-white/10 text-slate-200 text-sm hover:bg-white/20"
                  >
                    {t(lang, 'Отмена', 'Cancel')}
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};
