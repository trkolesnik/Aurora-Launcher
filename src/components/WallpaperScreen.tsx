import React, { useEffect, useRef, useState } from 'react';
import { Check, Film, Music, RotateCcw, Trash2, Upload } from 'lucide-react';
import { t } from '../core/i18n';
import {
  BUILT_IN_WALLPAPERS,
  computeWallpaperStyles,
  DEFAULT_WALLPAPER,
  validateWallpaperFile,
} from '../core/launcherLogic';
import type { FillMode, Language, LauncherSettings, WallpaperConfig } from '../core/types';

interface WallpaperScreenProps {
  wallpaper: WallpaperConfig;
  customImageUrl: string | null;
  settings: LauncherSettings;
  onApplyWallpaper: (nextConfig: WallpaperConfig, nextCustomImageUrl: string | null) => void;
  onResetWallpaper: () => void;
}

export const WallpaperScreen: React.FC<WallpaperScreenProps> = ({
  wallpaper,
  customImageUrl,
  settings,
  onApplyWallpaper,
  onResetWallpaper,
}) => {
  const lang: Language = settings.language;
  const [draft, setDraft] = useState<WallpaperConfig>(wallpaper);
  const [draftCustomUrl, setDraftCustomUrl] = useState<string | null>(customImageUrl);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [appliedToast, setAppliedToast] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setDraft(wallpaper);
    setDraftCustomUrl(customImageUrl);
  }, [wallpaper, customImageUrl]);

  const previewStyles = computeWallpaperStyles(draft, settings.lowRamMode);
  const activePreset =
    BUILT_IN_WALLPAPERS.find((w) => w.id === draft.activeId) ?? BUILT_IN_WALLPAPERS[0];

  const previewImgSrc =
    draft.activeId === 'custom' && draftCustomUrl
      ? draftCustomUrl
      : activePreset.kind === 'image'
        ? activePreset.src
        : null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validation = validateWallpaperFile(file.name, file.type, file.size);
    if (!validation.ok) {
      setUploadError(t(lang, validation.reasonRu, validation.reasonEn));
      return;
    }
    setUploadError(null);

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : null;
      if (result) {
        setDraftCustomUrl(result);
        setDraft((prev) => ({
          ...prev,
          activeId: 'custom',
          customImageName: file.name,
          hasCustomImage: true,
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleApply = () => {
    onApplyWallpaper(draft, draftCustomUrl);
    setAppliedToast(true);
    window.setTimeout(() => setAppliedToast(false), 2400);
  };

  const handleReset = () => {
    onResetWallpaper();
    setDraft({ ...DEFAULT_WALLPAPER });
    setDraftCustomUrl(null);
    setUploadError(null);
  };

  const fillOptions: Array<{ id: FillMode; ru: string; en: string }> = [
    { id: 'cover', ru: 'Заполнить', en: 'Fill' },
    { id: 'contain', ru: 'Вписать', en: 'Fit' },
    { id: 'crop', ru: 'Обрезать', en: 'Crop' },
  ];

  const hasPendingChanges =
    JSON.stringify(draft) !== JSON.stringify(wallpaper) || draftCustomUrl !== customImageUrl;

  return (
    <main className="w-full px-8 lg:px-14 pb-16 space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Live 16:9 TV Wallpaper Preview */}
        <section
          aria-label={t(lang, 'Предпросмотр обоев', 'Live Wallpaper Preview')}
          className="lg:col-span-7 space-y-3"
        >
          <div className="relative aspect-video w-full rounded-3xl overflow-hidden border border-white/15 bg-[#080B10] shadow-2xl">
            {previewImgSrc ? (
              <img
                src={previewImgSrc}
                alt={t(lang, 'Предпросмотр выбранных обоев', 'Selected wallpaper preview')}
                referrerPolicy="no-referrer"
                className="w-full h-full transition-transform duration-200"
                style={{
                  objectFit: previewStyles.objectFit,
                  transform: previewStyles.transform,
                  filter: previewStyles.filter,
                }}
              />
            ) : (
              <div
                className="w-full h-full"
                style={{
                  background: activePreset.gradientCss,
                  transform: previewStyles.transform,
                  filter: previewStyles.filter,
                }}
              />
            )}

            {/* Readability Dimness Scrim */}
            <div
              className="absolute inset-0"
              style={{ backgroundColor: '#080B10', opacity: previewStyles.scrimOpacity }}
            />

            {/* Miniature TV UI Overlay to verify text legibility */}
            <div className="absolute inset-0 p-6 flex flex-col justify-between pointer-events-none">
              <div className="flex items-center justify-between text-white/90 text-xs">
                <span className="font-semibold tracking-tight">{settings.launcherName}</span>
                <span className="font-mono-tabular">21:40</span>
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-[11px] text-sky-300 font-medium">
                    {t(lang, 'Предпросмотр главного экрана', 'Home Screen Preview')}
                  </p>
                  <p className="text-lg font-bold text-white">
                    {draft.activeId === 'custom' && draft.customImageName
                      ? draft.customImageName
                      : t(lang, activePreset.nameRu, activePreset.nameEn)}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-24 h-14 rounded-xl bg-slate-900/80 ring-2 ring-white flex items-center justify-center shadow-lg">
                    <Film className="w-5 h-5 text-white" />
                  </div>
                  <div className="w-24 h-14 rounded-xl bg-slate-900/65 ring-1 ring-white/15 flex items-center justify-center">
                    <Music className="w-5 h-5 text-white/80" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-300/80 px-1">
            <span>
              {t(lang, 'Режим заполнения:', 'Fill mode:')}{' '}
              <strong className="text-white">
                {t(
                  lang,
                  fillOptions.find((f) => f.id === draft.fillMode)?.ru ?? '',
                  fillOptions.find((f) => f.id === draft.fillMode)?.en ?? ''
                )}
              </strong>
            </span>
            <span className="font-mono-tabular">
              {t(lang, 'Затемнение', 'Dim')} {Math.round(draft.dimness * 100)}% ·{' '}
              {t(lang, 'Размытие', 'Blur')} {settings.lowRamMode ? 0 : draft.blur}px
            </span>
          </div>
        </section>

        {/* Right: Controls */}
        <section className="lg:col-span-5 rounded-3xl bg-slate-900/75 border border-white/12 p-6 sm:p-7 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              {t(lang, 'Студия обоев', 'Wallpaper Studio')}
            </h1>
            <p className="text-sm text-slate-300/80 mt-1">
              {t(
                lang,
                'Выберите встроенный фон или загрузите собственное изображение JPG, PNG, WebP.',
                'Choose a built-in backdrop or upload your own JPG, PNG, or WebP image.'
              )}
            </p>
          </div>

          {/* Upload Own Image */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="sr-only"
              id="wallpaper-file-upload"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-3.5 px-4 rounded-2xl border border-dashed border-white/25 bg-white/6 hover:bg-white/12 text-white flex items-center justify-center gap-3 transition-colors"
            >
              <Upload className="w-5 h-5 text-sky-300" />
              <span className="text-sm font-medium">
                {t(lang, 'Выбрать изображение (JPG, PNG, WebP)', 'Choose Image (JPG, PNG, WebP)')}
              </span>
            </button>
            {uploadError && <p className="text-xs text-rose-300 mt-2">{uploadError}</p>}
          </div>

          {/* Fill Mode Selector */}
          <div className="space-y-2">
            <span className="text-xs font-medium text-slate-300">
              {t(lang, 'Масштабирование под экран ТВ', 'TV Screen Fill Mode')}
            </span>
            <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-black/35 border border-white/10">
              {fillOptions.map((opt) => {
                const active = draft.fillMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, fillMode: opt.id }))}
                    className={`py-2 px-3 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white text-slate-950'
                        : 'text-slate-300 hover:text-white hover:bg-white/8'
                    }`}
                  >
                    {t(lang, opt.ru, opt.en)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dimness Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <label htmlFor="wp-dimness" className="text-slate-200 font-medium">
                {t(lang, 'Затемнение для читаемости', 'Readability Dimness')}
              </label>
              <span className="font-mono-tabular text-white">
                {Math.round(draft.dimness * 100)}%
              </span>
            </div>
            <input
              id="wp-dimness"
              type="range"
              min={15}
              max={85}
              value={Math.round(draft.dimness * 100)}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, dimness: Number(e.target.value) / 100 }))
              }
              className="tv-slider w-full"
            />
          </div>

          {/* Blur Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <label htmlFor="wp-blur" className="text-slate-200 font-medium">
                {t(lang, 'Размытие фона', 'Backdrop Blur')}
              </label>
              <span className="font-mono-tabular text-white">
                {settings.lowRamMode ? '0 px (1–2 GB RAM)' : `${draft.blur} px`}
              </span>
            </div>
            <input
              id="wp-blur"
              type="range"
              min={0}
              max={24}
              disabled={settings.lowRamMode}
              value={settings.lowRamMode ? 0 : draft.blur}
              onChange={(e) => setDraft((prev) => ({ ...prev, blur: Number(e.target.value) }))}
              className="tv-slider w-full disabled:opacity-40"
            />
          </div>

          {/* Apply & Reset Actions */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleApply}
              className="flex-1 py-3 px-4 rounded-xl bg-white text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 hover:bg-slate-100 transition-colors whitespace-nowrap"
            >
              <Check className="w-4 h-4" />
              {hasPendingChanges
                ? t(lang, 'Применить обои', 'Apply Wallpaper')
                : t(lang, 'Сохранено', 'Applied')}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="py-3 px-4 rounded-xl bg-white/10 hover:bg-white/18 text-white font-medium text-sm flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              {t(lang, 'Сбросить', 'Reset')}
            </button>
          </div>

          {appliedToast && (
            <p role="status" className="text-xs text-sky-300 font-medium">
              {t(
                lang,
                'Обои применены и сохранены для следующих запусков.',
                'Wallpaper applied and saved across restarts.'
              )}
            </p>
          )}
        </section>
      </div>

      {/* Curated Presets + Uploaded Custom Gallery */}
      <section aria-label={t(lang, 'Коллекция обоев', 'Wallpaper Collection')} className="space-y-3">
        <h2 className="text-base font-semibold text-white">
          {t(lang, 'Встроенные и пользовательские обои', 'Built-in & Custom Wallpapers')}
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-4">
          {draftCustomUrl && (
            <div className="relative group">
              <button
                type="button"
                onClick={() => setDraft((prev) => ({ ...prev, activeId: 'custom' }))}
                className={`w-full text-left rounded-2xl overflow-hidden transition-transform outline-none ${
                  draft.activeId === 'custom'
                    ? 'ring-3 ring-white scale-[1.03]'
                    : 'ring-1 ring-white/15 hover:ring-white/40'
                }`}
              >
                <div className="aspect-video w-full bg-black">
                  <img
                    src={draftCustomUrl}
                    alt={draft.customImageName ?? 'Custom'}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-2.5 bg-slate-900/90">
                  <p className="text-xs font-medium text-white truncate">
                    {draft.customImageName ?? t(lang, 'Своё фото', 'Custom Image')}
                  </p>
                </div>
              </button>
              <button
                type="button"
                aria-label={t(lang, 'Удалить пользовательские обои', 'Delete custom wallpaper')}
                onClick={() => {
                  setDraftCustomUrl(null);
                  setDraft((prev) => ({
                    ...prev,
                    activeId: 'alpine-twilight',
                    customImageName: null,
                    hasCustomImage: false,
                  }));
                }}
                className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 text-slate-200 hover:text-rose-300 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {BUILT_IN_WALLPAPERS.map((preset) => {
            const active = draft.activeId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setDraft((prev) => ({ ...prev, activeId: preset.id }))}
                className={`w-full text-left rounded-2xl overflow-hidden transition-transform outline-none ${
                  active
                    ? 'ring-3 ring-white scale-[1.03]'
                    : 'ring-1 ring-white/15 hover:ring-white/40'
                }`}
              >
                <div className="aspect-video w-full bg-slate-900">
                  {preset.kind === 'image' && preset.src ? (
                    <img
                      src={preset.src}
                      alt={t(lang, preset.nameRu, preset.nameEn)}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full" style={{ background: preset.gradientCss }} />
                  )}
                </div>
                <div className="p-2.5 bg-slate-900/90">
                  <p className="text-xs font-medium text-white truncate">
                    {t(lang, preset.nameRu, preset.nameEn)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
};
