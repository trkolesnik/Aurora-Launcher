import type {
  AppCategory,
  HeroFeature,
  HomeRowData,
  HomeSectionConfig,
  LauncherSettings,
  LauncherState,
  TvApp,
  WallpaperConfig,
  WallpaperPreset,
} from './types';

export const BUILT_IN_WALLPAPERS: WallpaperPreset[] = [
  {
    id: 'alpine-twilight',
    nameRu: 'Альпийские сумерки',
    nameEn: 'Alpine Twilight',
    subtitleRu: 'Синий час в высокогорье',
    subtitleEn: 'Blue hour mountain ridges',
    kind: 'image',
    src: '/src/assets/images/wallpaper_alpine_twilight_1797283628097.jpg',
  },
  {
    id: 'coastal-horizon',
    nameRu: 'Северный горизонт',
    nameEn: 'Nordic Horizon',
    subtitleRu: 'Спокойный океан на закате',
    subtitleEn: 'Calm sea stack at dusk',
    kind: 'image',
    src: '/src/assets/images/wallpaper_coastal_horizon_1797283628394.jpg',
  },
  {
    id: 'obsidian-silk',
    nameRu: 'Обсидиановый шёлк',
    nameEn: 'Obsidian Silk',
    subtitleRu: 'Глубокий тёмный градиент для 1–2 ГБ ОЗУ',
    subtitleEn: 'Low-memory dark studio backdrop',
    kind: 'procedural',
    gradientCss:
      'radial-gradient(120% 90% at 18% 15%, rgba(56, 189, 248, 0.16) 0%, transparent 55%), radial-gradient(90% 80% at 85% 80%, rgba(99, 102, 241, 0.18) 0%, transparent 60%), linear-gradient(160deg, #070B12 0%, #101827 52%, #090D16 100%)',
  },
  {
    id: 'amber-dusk',
    nameRu: 'Тёплая терраса',
    nameEn: 'Warm Dusk',
    subtitleRu: 'Мягкий вечерний свет зала',
    subtitleEn: 'Architectural evening warmth',
    kind: 'procedural',
    gradientCss:
      'radial-gradient(110% 85% at 78% 22%, rgba(245, 158, 11, 0.18) 0%, transparent 55%), radial-gradient(90% 80% at 20% 85%, rgba(14, 165, 233, 0.12) 0%, transparent 55%), linear-gradient(145deg, #0E0C10 0%, #1A161D 48%, #0B0E14 100%)',
  },
  {
    id: 'nordic-pine',
    nameRu: 'Хвойный туман',
    nameEn: 'Nordic Pine',
    subtitleRu: 'Спокойный лесной оттенок',
    subtitleEn: 'Muted slate forest tone',
    kind: 'procedural',
    gradientCss:
      'radial-gradient(100% 80% at 25% 20%, rgba(16, 185, 129, 0.14) 0%, transparent 55%), radial-gradient(90% 90% at 80% 75%, rgba(30, 58, 138, 0.22) 0%, transparent 60%), linear-gradient(155deg, #060C0F 0%, #0D1B1E 50%, #080C12 100%)',
  },
];

export const HERO_FEATURES: HeroFeature[] = [
  {
    id: 'hero-cinema',
    titleRu: 'Тишина северных вершин',
    titleEn: 'Silence of Northern Peaks',
    kickerRu: 'Вечерняя подборка · 4K HDR10+',
    kickerEn: 'Evening Feature · 4K HDR10+',
    descriptionRu:
      'Документальная экспедиция по заснеженным хребтам и ледниковым долинам в оригинальном качестве без сжатия.',
    descriptionEn:
      'A cinematic expedition across snow-capped ridges and glacial valleys in crisp 4K HDR quality.',
    appId: 'app-cinema',
    backdropSrc: '/src/assets/images/wallpaper_alpine_twilight_1797283628097.jpg',
    metaRu: 'Кинозал · Документальное · 1 ч 48 мин',
    metaEn: 'Cinema · Documentary · 1h 48m',
  },
  {
    id: 'hero-ocean',
    titleRu: 'Горизонт спокойствия',
    titleEn: 'Horizon of Stillness',
    kickerRu: 'Эмбиент и живой звук · Dolby Atmos',
    kickerEn: 'Ambient Soundscapes · Dolby Atmos',
    descriptionRu:
      'Атмосферные морские пейзажи и объёмное звуковое сопровождение для отдыха в гостиной.',
    descriptionEn:
      'Atmospheric coastal visuals paired with spatial ambient audio for your living room.',
    appId: 'app-music',
    backdropSrc: '/src/assets/images/wallpaper_coastal_horizon_1797283628394.jpg',
    metaRu: 'Аудиостудия · Пространственный звук · 24-bit',
    metaEn: 'Music Studio · Spatial Audio · 24-bit',
  },
];

export const DEFAULT_APPS: TvApp[] = [
  {
    id: 'app-cinema',
    name: 'Кинотеатр',
    packageName: 'tv.aurora.cinema',
    category: 'streaming',
    iconKey: 'cinema',
    accentFrom: '#1E293B',
    accentTo: '#0F172A',
    subtitleRu: 'Фильмы и сериалы в 4K',
    subtitleEn: '4K Films & Series',
    isFavorite: true,
    isHidden: false,
    order: 0,
    lastLaunchedAt: 1734180000000,
  },
  {
    id: 'app-youtube',
    name: 'VideoStream',
    packageName: 'com.google.android.youtube.tv',
    category: 'streaming',
    iconKey: 'video',
    accentFrom: '#991B1B',
    accentTo: '#450A0A',
    subtitleRu: 'Каналы и прямые трансляции',
    subtitleEn: 'Channels & Live Streams',
    isFavorite: true,
    isHidden: false,
    order: 1,
    lastLaunchedAt: 1734176000000,
  },
  {
    id: 'app-music',
    name: 'Аудиотека',
    packageName: 'tv.aurora.music',
    category: 'music',
    iconKey: 'music',
    accentFrom: '#0F766E',
    accentTo: '#134E4A',
    subtitleRu: 'Музыка без потерь и радио',
    subtitleEn: 'Lossless Music & Radio',
    isFavorite: true,
    isHidden: false,
    order: 2,
    lastLaunchedAt: 1734172000000,
  },
  {
    id: 'app-plex',
    name: 'MediaServer',
    packageName: 'com.plexapp.android',
    category: 'streaming',
    iconKey: 'stream',
    accentFrom: '#92400E',
    accentTo: '#451A03',
    subtitleRu: 'Домашняя коллекция видео',
    subtitleEn: 'Home Media Library',
    isFavorite: true,
    isHidden: false,
    order: 3,
    lastLaunchedAt: 1734168000000,
  },
  {
    id: 'app-vlc',
    name: 'VLC Player',
    packageName: 'org.videolan.vlc',
    category: 'streaming',
    iconKey: 'player',
    accentFrom: '#C2410C',
    accentTo: '#7C2D12',
    subtitleRu: 'Всеформатный видеоплеер',
    subtitleEn: 'Universal Media Player',
    isFavorite: false,
    isHidden: false,
    order: 4,
    lastLaunchedAt: 1734160000000,
  },
  {
    id: 'app-gallery',
    name: 'Фотоальбом',
    packageName: 'tv.aurora.gallery',
    category: 'utilities',
    iconKey: 'gallery',
    accentFrom: '#1D4ED8',
    accentTo: '#1E3A8A',
    subtitleRu: 'Семейные снимки на ТВ',
    subtitleEn: 'Photos on Big Screen',
    isFavorite: true,
    isHidden: false,
    order: 5,
    lastLaunchedAt: null,
  },
  {
    id: 'app-iptv',
    name: 'Эфир ТВ',
    packageName: 'tv.aurora.live',
    category: 'streaming',
    iconKey: 'tv',
    accentFrom: '#0369A1',
    accentTo: '#0C4A6E',
    subtitleRu: 'Телеканалы и программа передач',
    subtitleEn: 'Live Channels & Guide',
    isFavorite: false,
    isHidden: false,
    order: 6,
    lastLaunchedAt: 1734150000000,
  },
  {
    id: 'app-radio',
    name: 'FM Поток',
    packageName: 'tv.aurora.radio',
    category: 'music',
    iconKey: 'radio',
    accentFrom: '#3730A3',
    accentTo: '#1E1B4B',
    subtitleRu: 'Мировые радиостанции',
    subtitleEn: 'Global Radio Stations',
    isFavorite: false,
    isHidden: false,
    order: 7,
    lastLaunchedAt: null,
  },
  {
    id: 'app-retro',
    name: 'RetroPlay',
    packageName: 'com.retroarch',
    category: 'games',
    iconKey: 'gamepad',
    accentFrom: '#4338CA',
    accentTo: '#1E1B4B',
    subtitleRu: 'Классические игры для геймпада',
    subtitleEn: 'Classic Gamepad Titles',
    isFavorite: false,
    isHidden: false,
    order: 8,
    lastLaunchedAt: null,
  },
  {
    id: 'app-cloudgame',
    name: 'Arcade Arena',
    packageName: 'tv.aurora.arcade',
    category: 'games',
    iconKey: 'sparkles',
    accentFrom: '#047857',
    accentTo: '#064E3B',
    subtitleRu: 'Семейные ТВ-аркады',
    subtitleEn: 'Living Room Arcade',
    isFavorite: false,
    isHidden: false,
    order: 9,
    lastLaunchedAt: null,
  },
  {
    id: 'app-browser',
    name: 'TV Браузер',
    packageName: 'tv.aurora.browser',
    category: 'utilities',
    iconKey: 'browser',
    accentFrom: '#334155',
    accentTo: '#0F172A',
    subtitleRu: 'Веб-серфинг с пульта',
    subtitleEn: 'Remote-Ready Web Browser',
    isFavorite: false,
    isHidden: false,
    order: 10,
    lastLaunchedAt: null,
  },
  {
    id: 'app-files',
    name: 'Файлы',
    packageName: 'tv.aurora.files',
    category: 'utilities',
    iconKey: 'folder',
    accentFrom: '#475569',
    accentTo: '#1E293B',
    subtitleRu: 'USB-накопители и сеть SMB',
    subtitleEn: 'USB Drives & Network Shares',
    isFavorite: false,
    isHidden: false,
    order: 11,
    lastLaunchedAt: null,
  },
];

export const DEFAULT_SECTIONS: HomeSectionConfig[] = [
  { id: 'hero', titleRu: 'Рекомендации', titleEn: 'Featured Banner', visible: true, order: 0 },
  { id: 'favorites', titleRu: 'Избранные приложения', titleEn: 'Favorite Apps', visible: true, order: 1 },
  { id: 'recent', titleRu: 'Недавно запущенные', titleEn: 'Recently Launched', visible: true, order: 2 },
  { id: 'streaming', titleRu: 'Кино, видео и музыка', titleEn: 'Streaming & Audio', visible: true, order: 3 },
  { id: 'games', titleRu: 'Игры для ТВ', titleEn: 'TV Games', visible: true, order: 4 },
  { id: 'utilities', titleRu: 'Инструменты и файлы', titleEn: 'Utilities & Files', visible: true, order: 5 },
];

export const DEFAULT_WALLPAPER: WallpaperConfig = {
  activeId: 'alpine-twilight',
  customImageName: null,
  hasCustomImage: false,
  fillMode: 'cover',
  dimness: 0.36,
  blur: 4,
};

export const DEFAULT_SETTINGS: LauncherSettings = {
  launcherName: 'Aurora TV',
  language: 'ru',
  uiScale: 'standard',
  animationMode: 'smooth',
  themeSurface: 'obsidian',
  timeFormat: '24h',
  showSeconds: false,
  dateFormat: 'long',
  showWeather: true,
  weatherCity: 'Москва',
  lowRamMode: false,
  activeHeroIndex: 0,
};

export function createDefaultState(): LauncherState {
  return {
    apps: DEFAULT_APPS.map((app) => ({ ...app })),
    wallpaper: { ...DEFAULT_WALLPAPER },
    sections: DEFAULT_SECTIONS.map((sec) => ({ ...sec })),
    settings: { ...DEFAULT_SETTINGS },
  };
}

export function sortAppsByOrder(apps: TvApp[]): TvApp[] {
  return [...apps].sort((a, b) => a.order - b.order);
}

export function moveAppOrder(
  apps: TvApp[],
  appId: string,
  direction: 'left' | 'right',
  scopeIds?: string[]
): TvApp[] {
  const ordered = sortAppsByOrder(apps);
  const pool = scopeIds
    ? ordered.filter((a) => scopeIds.includes(a.id))
    : ordered.filter((a) => !a.isHidden);

  const pos = pool.findIndex((a) => a.id === appId);
  if (pos === -1) return ordered;

  const swapPos = direction === 'left' ? pos - 1 : pos + 1;
  if (swapPos < 0 || swapPos >= pool.length) return ordered;

  const currentApp = pool[pos];
  const neighborApp = pool[swapPos];

  return sortAppsByOrder(
    ordered.map((app) => {
      if (app.id === currentApp.id) return { ...app, order: neighborApp.order };
      if (app.id === neighborApp.id) return { ...app, order: currentApp.order };
      return app;
    })
  );
}

export function toggleAppFavorite(apps: TvApp[], appId: string): TvApp[] {
  return apps.map((app) => (app.id === appId ? { ...app, isFavorite: !app.isFavorite } : app));
}

export function toggleAppHidden(apps: TvApp[], appId: string): TvApp[] {
  return apps.map((app) => (app.id === appId ? { ...app, isHidden: !app.isHidden } : app));
}

export function recordAppLaunch(apps: TvApp[], appId: string, timestamp: number): TvApp[] {
  return apps.map((app) => (app.id === appId ? { ...app, lastLaunchedAt: timestamp } : app));
}

export function addCustomApp(
  apps: TvApp[],
  input: { name: string; category: AppCategory; customUrl?: string }
): TvApp[] {
  const trimmed = input.name.trim();
  if (!trimmed) return apps;

  const maxOrder = apps.reduce((max, a) => Math.max(max, a.order), -1);
  const newApp: TvApp = {
    id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: trimmed,
    packageName: `tv.custom.${trimmed.toLowerCase().replace(/[^a-z0-9]/g, '') || 'app'}`,
    category: input.category,
    iconKey: 'globe',
    accentFrom: '#0284C7',
    accentTo: '#1E3A8A',
    subtitleRu: input.customUrl ? 'Веб-приложение' : 'Пользовательское приложение',
    subtitleEn: input.customUrl ? 'Web Application' : 'Custom Application',
    isFavorite: true,
    isHidden: false,
    order: maxOrder + 1,
    lastLaunchedAt: null,
    customUrl: input.customUrl?.trim() || undefined,
    isCustom: true,
  };

  return [...apps, newApp];
}

export function getVisibleHomeRows(apps: TvApp[], sections: HomeSectionConfig[]): HomeRowData[] {
  const visibleApps = sortAppsByOrder(apps).filter((a) => !a.isHidden);
  const orderedSections = [...sections].sort((a, b) => a.order - b.order);

  const rows: HomeRowData[] = [];

  for (const sec of orderedSections) {
    if (!sec.visible || sec.id === 'hero') continue;

    let rowApps: TvApp[] = [];
    if (sec.id === 'favorites') {
      rowApps = visibleApps.filter((a) => a.isFavorite);
    } else if (sec.id === 'recent') {
      rowApps = [...visibleApps]
        .filter((a) => a.lastLaunchedAt !== null)
        .sort((a, b) => (b.lastLaunchedAt ?? 0) - (a.lastLaunchedAt ?? 0));
    } else if (sec.id === 'streaming') {
      rowApps = visibleApps.filter((a) => a.category === 'streaming' || a.category === 'music');
    } else if (sec.id === 'games') {
      rowApps = visibleApps.filter((a) => a.category === 'games');
    } else if (sec.id === 'utilities') {
      rowApps = visibleApps.filter((a) => a.category === 'utilities');
    }

    if (rowApps.length > 0) {
      rows.push({
        id: sec.id,
        titleRu: sec.titleRu,
        titleEn: sec.titleEn,
        apps: rowApps,
      });
    }
  }

  return rows;
}

export function navigateGrid2D(
  currentRow: number,
  currentCol: number,
  rowLengths: number[],
  direction: 'up' | 'down' | 'left' | 'right'
): { row: number; col: number } {
  if (rowLengths.length === 0) return { row: 0, col: 0 };

  const safeRow = Math.max(0, Math.min(currentRow, rowLengths.length - 1));
  const curLen = Math.max(1, rowLengths[safeRow] ?? 1);
  const safeCol = Math.max(0, Math.min(currentCol, curLen - 1));

  if (direction === 'left') {
    return { row: safeRow, col: Math.max(0, safeCol - 1) };
  }
  if (direction === 'right') {
    return { row: safeRow, col: Math.min(curLen - 1, safeCol + 1) };
  }
  if (direction === 'up') {
    const nextRow = Math.max(0, safeRow - 1);
    const nextLen = Math.max(1, rowLengths[nextRow] ?? 1);
    return { row: nextRow, col: Math.min(safeCol, nextLen - 1) };
  }
  // down
  const nextRow = Math.min(rowLengths.length - 1, safeRow + 1);
  const nextLen = Math.max(1, rowLengths[nextRow] ?? 1);
  return { row: nextRow, col: Math.min(safeCol, nextLen - 1) };
}

export function computeWallpaperStyles(
  config: WallpaperConfig,
  lowRamMode: boolean
): {
  objectFit: 'cover' | 'contain';
  transform: string;
  filter: string;
  scrimOpacity: number;
} {
  const clampedDimness = Math.max(0.15, Math.min(0.85, config.dimness));
  const clampedBlur = lowRamMode ? 0 : Math.max(0, Math.min(24, config.blur));

  const objectFit: 'cover' | 'contain' = config.fillMode === 'contain' ? 'contain' : 'cover';
  // Crop mode zooms subtly to frame center while cover fits edge-to-edge
  const scale = config.fillMode === 'crop' ? 1.14 : clampedBlur > 0 ? 1.04 : 1;

  return {
    objectFit,
    transform: `scale(${scale})`,
    filter: clampedBlur > 0 ? `blur(${clampedBlur}px)` : 'none',
    scrimOpacity: clampedDimness,
  };
}

export function validateWallpaperFile(
  fileName: string,
  mimeType: string,
  sizeBytes: number
): { ok: true } | { ok: false; reasonRu: string; reasonEn: string } {
  const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const lowerName = fileName.toLowerCase();
  const hasAllowedExt =
    lowerName.endsWith('.jpg') ||
    lowerName.endsWith('.jpeg') ||
    lowerName.endsWith('.png') ||
    lowerName.endsWith('.webp');

  if (!allowedMimes.includes(mimeType.toLowerCase()) && !hasAllowedExt) {
    return {
      ok: false,
      reasonRu: 'Поддерживаются только изображения JPG, PNG и WebP.',
      reasonEn: 'Only JPG, PNG, and WebP images are supported.',
    };
  }

  const maxBytes = 15 * 1024 * 1024;
  if (sizeBytes > maxBytes) {
    return {
      ok: false,
      reasonRu: 'Размер изображения не должен превышать 15 МБ.',
      reasonEn: 'Image file size must be 15 MB or smaller.',
    };
  }

  return { ok: true };
}

export function mergePersistedState(rawJson: string | null): LauncherState {
  const fallback = createDefaultState();
  if (!rawJson) return fallback;

  try {
    const parsed = JSON.parse(rawJson) as Partial<LauncherState>;
    const mergedSettings: LauncherSettings = {
      ...fallback.settings,
      ...(parsed.settings ?? {}),
    };
    const mergedWallpaper: WallpaperConfig = {
      ...fallback.wallpaper,
      ...(parsed.wallpaper ?? {}),
    };
    const mergedSections: HomeSectionConfig[] =
      Array.isArray(parsed.sections) && parsed.sections.length > 0
        ? parsed.sections
        : fallback.sections;

    const mergedApps: TvApp[] =
      Array.isArray(parsed.apps) && parsed.apps.length > 0 ? parsed.apps : fallback.apps;

    return {
      apps: sortAppsByOrder(mergedApps),
      wallpaper: mergedWallpaper,
      sections: [...mergedSections].sort((a, b) => a.order - b.order),
      settings: mergedSettings,
    };
  } catch {
    return fallback;
  }
}

export function moveSectionOrder(
  sections: HomeSectionConfig[],
  sectionId: HomeSectionConfig['id'],
  direction: 'up' | 'down'
): HomeSectionConfig[] {
  const ordered = [...sections].sort((a, b) => a.order - b.order);
  const idx = ordered.findIndex((s) => s.id === sectionId);
  if (idx === -1) return ordered;
  const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (swapIdx < 0 || swapIdx >= ordered.length) return ordered;

  const cur = ordered[idx];
  const neighbor = ordered[swapIdx];
  return ordered
    .map((s) => {
      if (s.id === cur.id) return { ...s, order: neighbor.order };
      if (s.id === neighbor.id) return { ...s, order: cur.order };
      return s;
    })
    .sort((a, b) => a.order - b.order);
}
