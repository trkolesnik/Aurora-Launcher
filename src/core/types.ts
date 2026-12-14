export type LauncherScreen = 'home' | 'apps' | 'wallpapers' | 'settings';

export type FillMode = 'cover' | 'contain' | 'crop';
export type UiScale = 'compact' | 'standard' | 'large';
export type AnimationMode = 'smooth' | 'reduced' | 'off';
export type ThemeSurface = 'obsidian' | 'slate' | 'midnight';
export type Language = 'ru' | 'en';
export type AppCategory = 'streaming' | 'music' | 'games' | 'utilities';

export interface TvApp {
  id: string;
  name: string;
  packageName: string;
  category: AppCategory;
  iconKey:
    | 'cinema'
    | 'video'
    | 'music'
    | 'stream'
    | 'player'
    | 'gallery'
    | 'browser'
    | 'gamepad'
    | 'radio'
    | 'folder'
    | 'tv'
    | 'sparkles'
    | 'globe';
  accentFrom: string;
  accentTo: string;
  subtitleRu: string;
  subtitleEn: string;
  isFavorite: boolean;
  isHidden: boolean;
  order: number;
  lastLaunchedAt: number | null;
  customUrl?: string;
  isCustom?: boolean;
}

export interface WallpaperPreset {
  id: string;
  nameRu: string;
  nameEn: string;
  subtitleRu: string;
  subtitleEn: string;
  kind: 'image' | 'procedural';
  src?: string;
  gradientCss?: string;
}

export interface WallpaperConfig {
  activeId: string;
  customImageName: string | null;
  hasCustomImage: boolean;
  fillMode: FillMode;
  dimness: number; // 0.15 to 0.85
  blur: number; // 0 to 24 px
}

export type HomeSectionId = 'hero' | 'favorites' | 'recent' | 'streaming' | 'games' | 'utilities';

export interface HomeSectionConfig {
  id: HomeSectionId;
  titleRu: string;
  titleEn: string;
  visible: boolean;
  order: number;
}

export interface LauncherSettings {
  launcherName: string;
  language: Language;
  uiScale: UiScale;
  animationMode: AnimationMode;
  themeSurface: ThemeSurface;
  timeFormat: '24h' | '12h';
  showSeconds: boolean;
  dateFormat: 'long' | 'short';
  showWeather: boolean;
  weatherCity: string;
  lowRamMode: boolean;
  activeHeroIndex: number;
}

export interface LauncherState {
  apps: TvApp[];
  wallpaper: WallpaperConfig;
  sections: HomeSectionConfig[];
  settings: LauncherSettings;
}

export interface HeroFeature {
  id: string;
  titleRu: string;
  titleEn: string;
  kickerRu: string;
  kickerEn: string;
  descriptionRu: string;
  descriptionEn: string;
  appId: string;
  backdropSrc: string;
  metaRu: string;
  metaEn: string;
}

export interface HomeRowData {
  id: Exclude<HomeSectionId, 'hero'>;
  titleRu: string;
  titleEn: string;
  apps: TvApp[];
}

export type SettingsCategoryId =
  | 'wallpapers'
  | 'appearance'
  | 'ui-size'
  | 'animations'
  | 'apps'
  | 'home-screen'
  | 'date-time'
  | 'about'
  | 'reset';
