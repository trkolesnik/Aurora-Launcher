import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Play,
  Plus,
  RefreshCw,
  Search,
  Star,
} from 'lucide-react';
import { t } from '../core/i18n';
import { sortAppsByOrder } from '../core/launcherLogic';
import type { AppCategory, Language, LauncherSettings, TvApp } from '../core/types';
import { AppIcon } from './AppIcon';

interface AppsScreenProps {
  apps: TvApp[];
  settings: LauncherSettings;
  selectedAppId: string | null;
  onSelectApp: (appId: string) => void;
  onLaunchApp: (app: TvApp) => void;
  onToggleFavorite: (appId: string) => void;
  onToggleHidden: (appId: string) => void;
  onMoveApp: (appId: string, direction: 'left' | 'right', scopeIds: string[]) => void;
  onAddCustomApp: (input: { name: string; category: AppCategory; customUrl?: string }) => void;
  onRefreshApps: () => void;
}

type CategoryFilter = 'all' | AppCategory;

export const AppsScreen: React.FC<AppsScreenProps> = ({
  apps,
  settings,
  selectedAppId,
  onSelectApp,
  onLaunchApp,
  onToggleFavorite,
  onToggleHidden,
  onMoveApp,
  onAddCustomApp,
  onRefreshApps,
}) => {
  const lang: Language = settings.language;
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [query, setQuery] = useState('');
  const [showHidden, setShowHidden] = useState(false);
  const [refreshBanner, setRefreshBanner] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAppName, setNewAppName] = useState('');
  const [newAppUrl, setNewAppUrl] = useState('');
  const [newAppCategory, setNewAppCategory] = useState<AppCategory>('streaming');
  const [addError, setAddError] = useState<string | null>(null);

  const filteredApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sortAppsByOrder(apps).filter((app) => {
      if (!showHidden && app.isHidden) return false;
      if (filter !== 'all' && app.category !== filter) return false;
      if (q && !app.name.toLowerCase().includes(q) && !app.packageName.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [apps, filter, query, showHidden]);

  const activeApp = useMemo(() => {
    return (
      filteredApps.find((a) => a.id === selectedAppId) ??
      filteredApps[0] ??
      null
    );
  }, [filteredApps, selectedAppId]);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (filteredApps.length === 0) return;

      const curIndex = activeApp
        ? Math.max(0, filteredApps.findIndex((a) => a.id === activeApp.id))
        : 0;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const next = filteredApps[Math.min(filteredApps.length - 1, curIndex + 1)];
        if (next) onSelectApp(next.id);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const next = filteredApps[Math.max(0, curIndex - 1)];
        if (next) onSelectApp(next.id);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        const next = filteredApps[Math.min(filteredApps.length - 1, curIndex + 5)];
        if (next) onSelectApp(next.id);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const next = filteredApps[Math.max(0, curIndex - 5)];
        if (next) onSelectApp(next.id);
      } else if (e.key === 'Enter' && target?.tagName !== 'BUTTON') {
        if (activeApp) {
          e.preventDefault();
          onLaunchApp(activeApp);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeApp, filteredApps, onLaunchApp, onSelectApp]);

  const hiddenCount = apps.filter((a) => a.isHidden).length;

  const handleRefreshClick = () => {
    onRefreshApps();
    setRefreshBanner(
      t(
        lang,
        `Список обновлён · найдено приложений: ${apps.length}`,
        `List refreshed · ${apps.length} apps indexed`
      )
    );
    window.setTimeout(() => setRefreshBanner(null), 3000);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAppName.trim()) {
      setAddError(t(lang, 'Введите название приложения.', 'Please enter an app name.'));
      return;
    }
    setAddError(null);
    onAddCustomApp({
      name: newAppName.trim(),
      category: newAppCategory,
      customUrl: newAppUrl.trim() || undefined,
    });
    setNewAppName('');
    setNewAppUrl('');
    setShowAddForm(false);
  };

  const categories: Array<{ id: CategoryFilter; ru: string; en: string }> = [
    { id: 'all', ru: 'Все', en: 'All' },
    { id: 'streaming', ru: 'Видео и ТВ', en: 'Streaming' },
    { id: 'music', ru: 'Музыка', en: 'Music' },
    { id: 'games', ru: 'Игры', en: 'Games' },
    { id: 'utilities', ru: 'Утилиты', en: 'Utilities' },
  ];

  const transitionClass =
    settings.animationMode === 'off'
      ? ''
      : 'transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]';

  return (
    <main className="w-full px-8 lg:px-14 pb-16 space-y-6">
      {/* Toolbar: Category Filter + Search + Refresh + Add + Show Hidden */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label={t(lang, 'Категории приложений', 'App Categories')}
          className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900/75 border border-white/10"
        >
          {categories.map((cat) => {
            const active = filter === cat.id;
            return (
              <button
                key={cat.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setFilter(cat.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-white/8'
                }`}
              >
                {t(lang, cat.ru, cat.en)}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(lang, 'Поиск приложений...', 'Search apps...')}
              aria-label={t(lang, 'Поиск приложений', 'Search apps')}
              className="pl-10 pr-4 py-2 rounded-xl bg-slate-900/75 border border-white/12 text-sm text-white placeholder:text-slate-400 focus:border-white/50 outline-none w-52 sm:w-64"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowHidden((v) => !v)}
            className={`px-3.5 py-2 rounded-xl text-sm font-medium border flex items-center gap-2 transition-colors whitespace-nowrap ${
              showHidden
                ? 'bg-white/18 border-white/40 text-white'
                : 'bg-slate-900/75 border-white/12 text-slate-300 hover:text-white'
            }`}
          >
            {showHidden ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            {t(lang, `Скрытые (${hiddenCount})`, `Hidden (${hiddenCount})`)}
          </button>

          <button
            type="button"
            onClick={handleRefreshClick}
            className="px-3.5 py-2 rounded-xl text-sm font-medium bg-slate-900/75 border border-white/12 text-slate-200 hover:bg-white/12 flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <RefreshCw className="w-4 h-4" />
            {t(lang, 'Обновить', 'Refresh')}
          </button>

          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="px-4 py-2 rounded-xl text-sm font-semibold bg-white text-slate-950 hover:bg-slate-100 flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            {t(lang, 'Добавить', 'Add App')}
          </button>
        </div>
      </div>

      {refreshBanner && (
        <div
          role="status"
          className="px-4 py-2.5 rounded-xl bg-sky-500/15 border border-sky-400/30 text-sm text-sky-100"
        >
          {refreshBanner}
        </div>
      )}

      {/* Add Custom App Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="rounded-2xl bg-slate-900/85 border border-white/15 p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">
              {t(lang, 'Добавить веб-приложение или ярлык', 'Add Web App or Shortcut')}
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-sm text-slate-400 hover:text-white"
            >
              {t(lang, 'Отмена', 'Cancel')}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="custom-app-name" className="block text-xs text-slate-300 mb-1.5">
                {t(lang, 'Название', 'App Name')}
              </label>
              <input
                id="custom-app-name"
                type="text"
                value={newAppName}
                onChange={(e) => setNewAppName(e.target.value)}
                placeholder="Plex Web"
                className="w-full px-3.5 py-2 rounded-xl bg-black/40 border border-white/15 text-sm text-white outline-none focus:border-white/60"
              />
            </div>
            <div>
              <label htmlFor="custom-app-url" className="block text-xs text-slate-300 mb-1.5">
                {t(lang, 'URL (необязательно)', 'URL (optional)')}
              </label>
              <input
                id="custom-app-url"
                type="url"
                value={newAppUrl}
                onChange={(e) => setNewAppUrl(e.target.value)}
                placeholder="https://app.plex.tv"
                className="w-full px-3.5 py-2 rounded-xl bg-black/40 border border-white/15 text-sm text-white outline-none focus:border-white/60"
              />
            </div>
            <div>
              <label htmlFor="custom-app-cat" className="block text-xs text-slate-300 mb-1.5">
                {t(lang, 'Категория', 'Category')}
              </label>
              <select
                id="custom-app-cat"
                value={newAppCategory}
                onChange={(e) => setNewAppCategory(e.target.value as AppCategory)}
                className="w-full px-3.5 py-2 rounded-xl bg-black/40 border border-white/15 text-sm text-white outline-none focus:border-white/60"
              >
                <option value="streaming">{t(lang, 'Видео и ТВ', 'Streaming')}</option>
                <option value="music">{t(lang, 'Музыка', 'Music')}</option>
                <option value="games">{t(lang, 'Игры', 'Games')}</option>
                <option value="utilities">{t(lang, 'Утилиты', 'Utilities')}</option>
              </select>
            </div>
          </div>
          {addError && <p className="text-sm text-rose-300">{addError}</p>}
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-white text-slate-950 font-semibold text-sm hover:bg-slate-100"
            >
              {t(lang, 'Сохранить приложение', 'Save App')}
            </button>
          </div>
        </form>
      )}

      {/* Apps 5-Column Grid */}
      {filteredApps.length === 0 ? (
        <div className="rounded-2xl bg-slate-900/60 border border-white/10 p-12 text-center space-y-2">
          <p className="text-lg font-medium text-white">
            {t(lang, 'Приложения не найдены', 'No matching apps found')}
          </p>
          <p className="text-sm text-slate-300/80">
            {t(
              lang,
              'Измените фильтр категории или очистите строку поиска.',
              'Try another category filter or clear your search query.'
            )}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {filteredApps.map((app) => {
            const isSelected = activeApp?.id === app.id;
            return (
              <button
                key={app.id}
                type="button"
                data-testid={`apps-grid-item-${app.id}`}
                onMouseEnter={() => onSelectApp(app.id)}
                onFocus={() => onSelectApp(app.id)}
                onClick={() => {
                  onSelectApp(app.id);
                  onLaunchApp(app);
                }}
                className={`group text-left rounded-2xl outline-none ${transitionClass} ${
                  isSelected ? 'scale-[1.05]' : 'hover:scale-[1.03]'
                } ${app.isHidden ? 'opacity-55' : ''}`}
              >
                <div
                  className={`relative aspect-[16/10] w-full rounded-2xl flex items-center justify-center overflow-hidden ${transitionClass} ${
                    isSelected
                      ? 'ring-3 ring-white shadow-[0_18px_40px_rgba(0,0,0,0.65)]'
                      : 'ring-1 ring-white/12 group-hover:ring-white/35'
                  }`}
                  style={{
                    background: `linear-gradient(135deg, ${app.accentFrom} 0%, ${app.accentTo} 100%)`,
                  }}
                >
                  <AppIcon iconKey={app.iconKey} className="w-10 h-10 text-white" />
                  {app.isFavorite && (
                    <Star className="absolute top-3 right-3 w-4 h-4 text-amber-300 fill-amber-300" />
                  )}
                  {app.isHidden && (
                    <EyeOff className="absolute top-3 left-3 w-4 h-4 text-slate-200" />
                  )}
                </div>
                <div className="mt-2.5 px-1">
                  <p className="text-sm sm:text-base font-medium text-white truncate">{app.name}</p>
                  <p className="text-xs text-slate-400 truncate">
                    {t(lang, app.subtitleRu, app.subtitleEn)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Selected App Remote Action Dock */}
      {activeApp && (
        <div className="rounded-2xl bg-slate-900/80 border border-white/12 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                background: `linear-gradient(135deg, ${activeApp.accentFrom} 0%, ${activeApp.accentTo} 100%)`,
              }}
            >
              <AppIcon iconKey={activeApp.iconKey} className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{activeApp.name}</p>
              <p className="text-xs text-slate-400 font-mono-tabular">{activeApp.packageName}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onLaunchApp(activeApp)}
              className="px-4 py-2 rounded-xl bg-white text-slate-950 font-semibold text-xs sm:text-sm flex items-center gap-1.5 hover:bg-slate-100 whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 fill-slate-950" />
              {t(lang, 'Запустить', 'Open')}
            </button>

            <button
              type="button"
              onClick={() => onToggleFavorite(activeApp.id)}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/18 text-white text-xs sm:text-sm font-medium flex items-center gap-1.5 whitespace-nowrap"
            >
              <Star
                className={`w-3.5 h-3.5 ${activeApp.isFavorite ? 'fill-amber-300 text-amber-300' : ''}`}
              />
              {activeApp.isFavorite
                ? t(lang, 'Убрать из избранного', 'Remove Favorite')
                : t(lang, 'В избранное', 'Favorite')}
            </button>

            <button
              type="button"
              onClick={() =>
                onMoveApp(
                  activeApp.id,
                  'left',
                  filteredApps.map((a) => a.id)
                )
              }
              aria-label={t(lang, 'Переместить влево', 'Move Left')}
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/18 text-white text-xs sm:text-sm font-medium flex items-center gap-1 whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {t(lang, 'Влево', 'Left')}
            </button>

            <button
              type="button"
              onClick={() =>
                onMoveApp(
                  activeApp.id,
                  'right',
                  filteredApps.map((a) => a.id)
                )
              }
              aria-label={t(lang, 'Переместить вправо', 'Move Right')}
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/18 text-white text-xs sm:text-sm font-medium flex items-center gap-1 whitespace-nowrap"
            >
              {t(lang, 'Вправо', 'Right')}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => onToggleHidden(activeApp.id)}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/18 text-white text-xs sm:text-sm font-medium flex items-center gap-1.5 whitespace-nowrap"
            >
              {activeApp.isHidden ? (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  {t(lang, 'Показать', 'Unhide')}
                </>
              ) : (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  {t(lang, 'Скрыть', 'Hide')}
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </main>
  );
};
