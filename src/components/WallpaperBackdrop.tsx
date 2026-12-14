import React from 'react';
import { BUILT_IN_WALLPAPERS, computeWallpaperStyles } from '../core/launcherLogic';
import type { ThemeSurface, WallpaperConfig } from '../core/types';

interface WallpaperBackdropProps {
  config: WallpaperConfig;
  customImageUrl: string | null;
  lowRamMode: boolean;
  themeSurface: ThemeSurface;
}

export const WallpaperBackdrop: React.FC<WallpaperBackdropProps> = ({
  config,
  customImageUrl,
  lowRamMode,
  themeSurface,
}) => {
  const styles = computeWallpaperStyles(config, lowRamMode);
  const preset =
    BUILT_IN_WALLPAPERS.find((w) => w.id === config.activeId) ?? BUILT_IN_WALLPAPERS[0];

  const activeImageSrc =
    config.activeId === 'custom' && customImageUrl
      ? customImageUrl
      : preset.kind === 'image'
        ? preset.src
        : null;

  const surfaceBase =
    themeSurface === 'slate'
      ? '#0D131D'
      : themeSurface === 'midnight'
        ? '#070A14'
        : '#080B10';

  return (
    <div
      className="fixed inset-0 -z-10 overflow-hidden select-none pointer-events-none"
      style={{ backgroundColor: surfaceBase }}
      aria-hidden="true"
    >
      {activeImageSrc ? (
        <img
          src={activeImageSrc}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full transition-transform duration-300"
          style={{
            objectFit: styles.objectFit,
            transform: styles.transform,
            filter: styles.filter,
          }}
        />
      ) : (
        <div
          className="h-full w-full"
          style={{
            background: preset.gradientCss ?? BUILT_IN_WALLPAPERS[2].gradientCss,
            transform: styles.transform,
            filter: styles.filter,
          }}
        />
      )}

      {/* Readability dimness overlay + subtle TV top vignette */}
      <div
        className="absolute inset-0 transition-opacity duration-200"
        style={{
          backgroundColor: surfaceBase,
          opacity: styles.scrimOpacity,
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(6,8,12,0.42) 0%, rgba(6,8,12,0.0) 26%, rgba(6,8,12,0.28) 100%)',
        }}
      />
    </div>
  );
};
