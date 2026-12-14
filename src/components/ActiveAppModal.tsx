import React, { useEffect, useRef } from 'react';
import { ArrowLeft, ExternalLink, Pause, Play, Star } from 'lucide-react';
import { t } from '../core/i18n';
import type { Language, TvApp } from '../core/types';
import { AppIcon } from './AppIcon';

interface ActiveAppModalProps {
  app: TvApp | null;
  language: Language;
  onClose: () => void;
  onToggleFavorite: (appId: string) => void;
}

export const ActiveAppModal: React.FC<ActiveAppModalProps> = ({
  app,
  language,
  onClose,
  onToggleFavorite,
}) => {
  const [isPlaying, setIsPlaying] = React.useState(true);
  const backButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!app) return;
    setIsPlaying(true);
    const id = window.setTimeout(() => {
      backButtonRef.current?.focus();
    }, 30);
    return () => window.clearTimeout(id);
  }, [app]);

  if (!app) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={app.name}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xl p-6 lg:p-12"
    >
      <div
        className="w-full max-w-4xl rounded-3xl overflow-hidden border border-white/15 shadow-2xl"
        style={{
          background: `linear-gradient(145deg, ${app.accentFrom} 0%, ${app.accentTo} 55%, #090D16 100%)`,
        }}
      >
        <div className="p-8 lg:p-12 flex flex-col gap-8">
          <div className="flex items-start justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 rounded-2xl bg-white/12 border border-white/20 flex items-center justify-center shadow-lg">
                <AppIcon iconKey={app.iconKey} className="w-9 h-9 text-white" />
              </div>
              <div>
                <p className="text-sm text-slate-300/85 font-mono-tabular">
                  {app.packageName}
                </p>
                <h2 className="text-3xl font-bold text-white tracking-tight mt-1">
                  {app.name}
                </h2>
                <p className="text-base text-slate-200/80 mt-1">
                  {t(language, app.subtitleRu, app.subtitleEn)}
                </p>
              </div>
            </div>

            <button
              ref={backButtonRef}
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-white text-slate-950 font-semibold text-sm flex items-center gap-2 hover:bg-slate-100 focus-visible:ring-4 focus-visible:ring-sky-400 outline-none transition-transform active:scale-95 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              {t(language, 'Вернуться в лаунчер', 'Return to Launcher')}
            </button>
          </div>

          {/* Interactive App Content Viewport */}
          <div className="rounded-2xl bg-black/35 border border-white/10 p-6 lg:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center sm:text-left">
              <p className="text-lg font-semibold text-white">
                {app.customUrl
                  ? t(language, 'Готово к запуску веб-приложения', 'Web Application Ready')
                  : isPlaying
                    ? t(language, 'Активная ТВ-сессия воспроизведения', 'Active TV Playback Session')
                    : t(language, 'Воспроизведение приостановлено', 'Playback Paused')}
              </p>
              <p className="text-sm text-slate-300/85 max-w-xl">
                {app.customUrl
                  ? app.customUrl
                  : t(
                      language,
                      'Нажмите «Вернуться в лаунчер» или клавишу Esc / Назад на пульте — фокус вернётся на выбранную карточку.',
                      'Press Return to Launcher or Esc / Back on your remote to restore focus to the exact tile.'
                    )}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {app.customUrl ? (
                <a
                  href={app.customUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-xl bg-sky-400 text-slate-950 font-semibold text-sm flex items-center gap-2 hover:bg-sky-300 transition-colors whitespace-nowrap"
                >
                  <ExternalLink className="w-4 h-4" />
                  {t(language, 'Открыть URL', 'Open URL')}
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsPlaying((v) => !v)}
                  className="px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-medium text-sm flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {isPlaying ? t(language, 'Пауза', 'Pause') : t(language, 'Продолжить', 'Resume')}
                </button>
              )}

              <button
                type="button"
                onClick={() => onToggleFavorite(app.id)}
                className={`px-4 py-2.5 rounded-xl font-medium text-sm flex items-center gap-2 transition-colors whitespace-nowrap ${
                  app.isFavorite
                    ? 'bg-amber-400/20 text-amber-200 border border-amber-300/30'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                <Star className={`w-4 h-4 ${app.isFavorite ? 'fill-amber-300 text-amber-300' : ''}`} />
                {app.isFavorite
                  ? t(language, 'В избранном', 'Favorited')
                  : t(language, 'В избранное', 'Favorite')}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-300/75">
            <span>{t(language, 'Нажмите Esc или Backspace для возврата', 'Press Esc or Backspace to return')}</span>
            <span className="font-mono-tabular">OK / Enter</span>
          </div>
        </div>
      </div>
    </div>
  );
};
