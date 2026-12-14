import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActiveAppModal } from './components/ActiveAppModal';
import { AppsScreen } from './components/AppsScreen';
import { NAV_ITEMS, TopBar } from './components/TopBar';
import { HomeScreen } from './components/HomeScreen';
import { SETTINGS_CATEGORIES, SettingsScreen } from './components/SettingsScreen';
import { WallpaperBackdrop } from './components/WallpaperBackdrop';
import { WallpaperScreen } from './components/WallpaperScreen';
import {
  addCustomApp,
  createDefaultState,
  DEFAULT_WALLPAPER,
  getVisibleHomeRows,
  HERO_FEATURES,
  moveAppOrder,
  moveSectionOrder,
  navigateGrid2D,
  recordAppLaunch,
  toggleAppFavorite,
  toggleAppHidden,
} from './core/launcherLogic';
import {
  clearLauncherStorage,
  deleteCustomWallpaperImage,
  loadCustomWallpaperImage,
  loadLauncherState,
  saveCustomWallpaperImage,
  saveLauncherState,
} from './core/storage';
import type {
  AppCategory,
  HomeSectionConfig,
  LauncherScreen,
  LauncherSettings,
  LauncherState,
  SettingsCategoryId,
  TvApp,
  WallpaperConfig,
} from './core/types';
import { fetchLiveWeather, type WeatherInfo } from './core/weather';

export default function App() {
  const [state, setState] = useState<LauncherState>(() => loadLauncherState());
  const [customWallpaperUrl, setCustomWallpaperUrl] = useState<string | null>(null);
  const [screen, setScreen] = useState<LauncherScreen>('home');
  const [activeApp, setActiveApp] = useState<TvApp | null>(null);
  const [now, setNow] = useState<Date>(() => new Date());
  const [weather, setWeather] = useState<WeatherInfo | null>(null);

  // D-Pad Focus & Selection State (persists across returning from an app)
  const [homeFocus, setHomeFocus] = useState<{ row: number; col: number }>({ row: 2, col: 0 });
  const [reorderMode, setReorderMode] = useState(false);
  const [selectedGridAppId, setSelectedGridAppId] = useState<string | null>(null);
  const [settingsCategory, setSettingsCategory] = useState<SettingsCategoryId>('wallpapers');

  const navButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const savedFocusBeforeAppRef = useRef<{ row: number; col: number }>({ row: 2, col: 0 });

  // Hydrate custom uploaded wallpaper image from IndexedDB on mount
  useEffect(() => {
    let active = true;
    loadCustomWallpaperImage().then((url) => {
      if (active && url) {
        setCustomWallpaperUrl(url);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Persist state changes to localStorage
  useEffect(() => {
    saveLauncherState(state);
  }, [state]);

  // Update HTML lang and title dynamically when launcherName or language changes
  useEffect(() => {
    document.documentElement.lang = state.settings.language;
    document.title = state.settings.launcherName || 'Aurora TV Launcher';
  }, [state.settings.language, state.settings.launcherName]);

  // Live Clock Tick
  useEffect(() => {
    const intervalMs = state.settings.showSeconds ? 1000 : 15000;
    const id = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(id);
  }, [state.settings.showSeconds]);

  // Live Weather Fetch (Open-Meteo)
  useEffect(() => {
    if (!state.settings.showWeather) {
      setWeather(null);
      return;
    }
    const controller = new AbortController();
    fetchLiveWeather(state.settings.weatherCity, controller.signal).then((info) => {
      if (!controller.signal.aborted) {
        setWeather(info);
      }
    });
    return () => controller.abort();
  }, [state.settings.showWeather, state.settings.weatherCity]);

  const showHero = useMemo(
    () => state.sections.find((s) => s.id === 'hero')?.visible ?? true,
    [state.sections]
  );

  const visibleHomeRows = useMemo(
    () => getVisibleHomeRows(state.apps, state.sections),
    [state.apps, state.sections]
  );

  // Build row lengths map for Home 2D D-pad navigation:
  // row 0 = top nav (4 items)
  // row 1 = hero (2 items) if showHero
  // rows 2..N = home app rails
  const homeRowLengths = useMemo(() => {
    const lengths: number[] = [NAV_ITEMS.length];
    if (showHero) lengths.push(2);
    for (const row of visibleHomeRows) {
      lengths.push(row.apps.length);
    }
    return lengths;
  }, [showHero, visibleHomeRows]);

  // Keep homeFocus clamped if rows/hero change
  useEffect(() => {
    setHomeFocus((prev) => {
      const clampedRow = Math.max(0, Math.min(prev.row, homeRowLengths.length - 1));
      const rowLen = Math.max(1, homeRowLengths[clampedRow] ?? 1);
      const clampedCol = Math.max(0, Math.min(prev.col, rowLen - 1));
      if (clampedRow === prev.row && clampedCol === prev.col) return prev;
      return { row: clampedRow, col: clampedCol };
    });
  }, [homeRowLengths]);

  const handleLaunchApp = useCallback((app: TvApp) => {
    setHomeFocus((current) => {
      savedFocusBeforeAppRef.current = current;
      return current;
    });
    setState((prev) => ({
      ...prev,
      apps: recordAppLaunch(prev.apps, app.id, Date.now()),
    }));
    setActiveApp(app);
  }, []);

  const handleCloseActiveApp = useCallback(() => {
    setActiveApp(null);
    setHomeFocus(savedFocusBeforeAppRef.current);
  }, []);

  const handleSelectScreen = useCallback((nextScreen: LauncherScreen) => {
    setScreen(nextScreen);
    setReorderMode(false);
    if (nextScreen === 'home') {
      setHomeFocus((prev) => (prev.row === 0 ? { row: 1, col: 0 } : prev));
    }
  }, []);

  const handleCycleHero = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        activeHeroIndex: (prev.settings.activeHeroIndex + 1) % HERO_FEATURES.length,
      },
    }));
  }, []);

  // Global Android TV Remote Control Key Handler
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isFormInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT');

      // Home key always returns to Home screen and closes modal
      if (e.key === 'Home') {
        e.preventDefault();
        setActiveApp(null);
        setScreen('home');
        setReorderMode(false);
        return;
      }

      // If an app is currently running, Esc / Backspace closes it and restores focus
      if (activeApp) {
        if (e.key === 'Escape' || e.key === 'Backspace') {
          e.preventDefault();
          handleCloseActiveApp();
        }
        return;
      }

      if (isFormInput) {
        if (e.key === 'Escape') {
          target.blur();
        }
        return;
      }

      if (e.key === 'Escape' || e.key === 'Backspace') {
        if (reorderMode) {
          e.preventDefault();
          setReorderMode(false);
          return;
        }
        if (screen !== 'home') {
          e.preventDefault();
          setScreen('home');
          return;
        }
      }

      // Screen-specific D-Pad navigation
      if (screen === 'home') {
        const rowStartIdx = showHero ? 2 : 1;

        if (e.key === 'm' || e.key === 'M') {
          e.preventDefault();
          setReorderMode((v) => !v);
          return;
        }

        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          e.preventDefault();

          // In Reorder Mode on an app row, Left/Right moves the focused app tile
          if (reorderMode && homeFocus.row >= rowStartIdx && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
            const rowObj = visibleHomeRows[homeFocus.row - rowStartIdx];
            const focusedApp = rowObj?.apps[homeFocus.col];
            if (rowObj && focusedApp) {
              const dir = e.key === 'ArrowLeft' ? 'left' : 'right';
              const nextCol =
                dir === 'left'
                  ? Math.max(0, homeFocus.col - 1)
                  : Math.min(rowObj.apps.length - 1, homeFocus.col + 1);
              setState((prev) => ({
                ...prev,
                apps: moveAppOrder(
                  prev.apps,
                  focusedApp.id,
                  dir,
                  rowObj.apps.map((a) => a.id)
                ),
              }));
              setHomeFocus((prev) => ({ ...prev, col: nextCol }));
              return;
            }
          }

          const dirMap = {
            ArrowUp: 'up',
            ArrowDown: 'down',
            ArrowLeft: 'left',
            ArrowRight: 'right',
          } as const;
          const next = navigateGrid2D(
            homeFocus.row,
            homeFocus.col,
            homeRowLengths,
            dirMap[e.key]
          );
          setHomeFocus(next);
          return;
        }

        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          // Row 0: Top Nav
          if (homeFocus.row === 0) {
            const navTarget = NAV_ITEMS[homeFocus.col];
            if (navTarget) handleSelectScreen(navTarget.id);
            return;
          }
          // Row 1: Hero (if visible)
          if (showHero && homeFocus.row === 1) {
            if (homeFocus.col === 0) {
              const hero = HERO_FEATURES[state.settings.activeHeroIndex % HERO_FEATURES.length];
              const target =
                state.apps.find((a) => a.id === hero.appId) ??
                visibleHomeRows[0]?.apps[0];
              if (target) handleLaunchApp(target);
            } else {
              handleCycleHero();
            }
            return;
          }
          // App Rows
          const rowObj = visibleHomeRows[homeFocus.row - rowStartIdx];
          const focusedApp = rowObj?.apps[homeFocus.col];
          if (focusedApp) {
            handleLaunchApp(focusedApp);
          }
        }
      } else if (screen === 'settings') {
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          // Only intercept if user isn't interacting with a range slider
          e.preventDefault();
          const curIdx = SETTINGS_CATEGORIES.findIndex((c) => c.id === settingsCategory);
          const nextIdx =
            e.key === 'ArrowUp'
              ? Math.max(0, curIdx - 1)
              : Math.min(SETTINGS_CATEGORIES.length - 1, curIdx + 1);
          setSettingsCategory(SETTINGS_CATEGORIES[nextIdx].id);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeApp,
    handleCloseActiveApp,
    handleCycleHero,
    handleLaunchApp,
    handleSelectScreen,
    homeFocus,
    homeRowLengths,
    reorderMode,
    screen,
    settingsCategory,
    showHero,
    state.apps,
    state.settings.activeHeroIndex,
    visibleHomeRows,
  ]);

  const handleApplyWallpaper = async (
    nextConfig: WallpaperConfig,
    nextCustomImageUrl: string | null
  ) => {
    if (nextCustomImageUrl) {
      await saveCustomWallpaperImage(nextCustomImageUrl);
    } else {
      await deleteCustomWallpaperImage();
    }
    setCustomWallpaperUrl(nextCustomImageUrl);
    setState((prev) => ({
      ...prev,
      wallpaper: nextConfig,
    }));
  };

  const handleResetWallpaper = async () => {
    await deleteCustomWallpaperImage();
    setCustomWallpaperUrl(null);
    setState((prev) => ({
      ...prev,
      wallpaper: { ...DEFAULT_WALLPAPER },
    }));
  };

  const handleUpdateSettings = (patch: Partial<LauncherSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const handleResetAll = async () => {
    clearLauncherStorage();
    await deleteCustomWallpaperImage();
    setCustomWallpaperUrl(null);
    setState(createDefaultState());
    setReorderMode(false);
    setHomeFocus({ row: 2, col: 0 });
  };

  const activeAppLive = activeApp
    ? state.apps.find((a) => a.id === activeApp.id) ?? activeApp
    : null;

  return (
    <div
      data-testid="aurora-tv-root"
      data-screen={screen}
      className="relative min-h-screen w-full text-white flex flex-col"
    >
      <WallpaperBackdrop
        config={state.wallpaper}
        customImageUrl={customWallpaperUrl}
        lowRamMode={state.settings.lowRamMode}
        themeSurface={state.settings.themeSurface}
      />

      <TopBar
        activeScreen={screen}
        onSelectScreen={handleSelectScreen}
        settings={state.settings}
        now={now}
        weather={weather}
        focusedNavIndex={screen === 'home' && homeFocus.row === 0 ? homeFocus.col : null}
        navButtonRefs={navButtonRefs}
      />

      <div className="flex-1">
        {screen === 'home' && (
          <HomeScreen
            settings={state.settings}
            showHero={showHero}
            rows={visibleHomeRows}
            focusRow={homeFocus.row}
            focusCol={homeFocus.col}
            reorderMode={reorderMode}
            onToggleReorderMode={() => setReorderMode((v) => !v)}
            onSetFocus={(row, col) => setHomeFocus({ row, col })}
            onLaunchApp={handleLaunchApp}
            onCycleHero={handleCycleHero}
            onMoveApp={(appId, direction, scopeIds) =>
              setState((prev) => ({
                ...prev,
                apps: moveAppOrder(prev.apps, appId, direction, scopeIds),
              }))
            }
            onToggleFavorite={(appId) =>
              setState((prev) => ({
                ...prev,
                apps: toggleAppFavorite(prev.apps, appId),
              }))
            }
            onOpenAllApps={() => handleSelectScreen('apps')}
          />
        )}

        {screen === 'apps' && (
          <AppsScreen
            apps={state.apps}
            settings={state.settings}
            selectedAppId={selectedGridAppId}
            onSelectApp={setSelectedGridAppId}
            onLaunchApp={handleLaunchApp}
            onToggleFavorite={(appId) =>
              setState((prev) => ({
                ...prev,
                apps: toggleAppFavorite(prev.apps, appId),
              }))
            }
            onToggleHidden={(appId) =>
              setState((prev) => ({
                ...prev,
                apps: toggleAppHidden(prev.apps, appId),
              }))
            }
            onMoveApp={(appId, direction, scopeIds) =>
              setState((prev) => ({
                ...prev,
                apps: moveAppOrder(prev.apps, appId, direction, scopeIds),
              }))
            }
            onAddCustomApp={(input: { name: string; category: AppCategory; customUrl?: string }) =>
              setState((prev) => ({
                ...prev,
                apps: addCustomApp(prev.apps, input),
              }))
            }
            onRefreshApps={() =>
              setState((prev) => ({
                ...prev,
                apps: [...prev.apps],
              }))
            }
          />
        )}

        {screen === 'wallpapers' && (
          <WallpaperScreen
            wallpaper={state.wallpaper}
            customImageUrl={customWallpaperUrl}
            settings={state.settings}
            onApplyWallpaper={handleApplyWallpaper}
            onResetWallpaper={handleResetWallpaper}
          />
        )}

        {screen === 'settings' && (
          <SettingsScreen
            settings={state.settings}
            wallpaper={state.wallpaper}
            sections={state.sections}
            apps={state.apps}
            activeCategory={settingsCategory}
            onSelectCategory={setSettingsCategory}
            onUpdateSettings={handleUpdateSettings}
            onToggleSection={(sectionId: HomeSectionConfig['id']) =>
              setState((prev) => ({
                ...prev,
                sections: prev.sections.map((s) =>
                  s.id === sectionId ? { ...s, visible: !s.visible } : s
                ),
              }))
            }
            onMoveSection={(sectionId, direction) =>
              setState((prev) => ({
                ...prev,
                sections: moveSectionOrder(prev.sections, sectionId, direction),
              }))
            }
            onToggleAppHidden={(appId) =>
              setState((prev) => ({
                ...prev,
                apps: toggleAppHidden(prev.apps, appId),
              }))
            }
            onToggleAppFavorite={(appId) =>
              setState((prev) => ({
                ...prev,
                apps: toggleAppFavorite(prev.apps, appId),
              }))
            }
            onOpenWallpaperStudio={() => setScreen('wallpapers')}
            onResetAll={handleResetAll}
          />
        )}
      </div>

      <ActiveAppModal
        app={activeAppLive}
        language={state.settings.language}
        onClose={handleCloseActiveApp}
        onToggleFavorite={(appId) =>
          setState((prev) => ({
            ...prev,
            apps: toggleAppFavorite(prev.apps, appId),
          }))
        }
      />
    </div>
  );
}
