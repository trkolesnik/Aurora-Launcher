import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addCustomApp,
  computeWallpaperStyles,
  createDefaultState,
  getVisibleHomeRows,
  mergePersistedState,
  moveAppOrder,
  moveSectionOrder,
  navigateGrid2D,
  recordAppLaunch,
  toggleAppFavorite,
  toggleAppHidden,
  validateWallpaperFile,
} from './launcherLogic';

test('default state contains apps, sections, wallpaper, and settings', () => {
  const state = createDefaultState();
  assert.ok(state.apps.length >= 10);
  assert.equal(state.wallpaper.activeId, 'alpine-twilight');
  assert.equal(state.settings.timeFormat, '24h');
  assert.ok(state.sections.length >= 5);
});

test('moveAppOrder swaps neighboring visible apps cleanly', () => {
  const state = createDefaultState();
  const firstId = state.apps[0].id;
  const secondId = state.apps[1].id;

  const moved = moveAppOrder(state.apps, firstId, 'right');
  assert.equal(moved[0].id, secondId);
  assert.equal(moved[1].id, firstId);

  // Moving first left is a safe no-op
  const unchanged = moveAppOrder(moved, secondId, 'left');
  assert.equal(unchanged[0].id, secondId);
});

test('toggleAppFavorite and toggleAppHidden update home rows', () => {
  const state = createDefaultState();
  const cinemaId = 'app-cinema';
  const hiddenApps = toggleAppHidden(state.apps, cinemaId);
  const rows = getVisibleHomeRows(hiddenApps, state.sections);

  const favRow = rows.find((r) => r.id === 'favorites');
  assert.ok(favRow);
  assert.equal(favRow.apps.some((a) => a.id === cinemaId), false);

  const toggledFav = toggleAppFavorite(state.apps, 'app-retro');
  const rowsAfterFav = getVisibleHomeRows(toggledFav, state.sections);
  const favRow2 = rowsAfterFav.find((r) => r.id === 'favorites');
  assert.equal(favRow2?.apps.some((a) => a.id === 'app-retro'), true);
});

test('recordAppLaunch places newly launched app first in recent row', () => {
  const state = createDefaultState();
  const updated = recordAppLaunch(state.apps, 'app-retro', 9999999999999);
  const rows = getVisibleHomeRows(updated, state.sections);
  const recentRow = rows.find((r) => r.id === 'recent');
  assert.ok(recentRow);
  assert.equal(recentRow.apps[0].id, 'app-retro');
});

test('navigateGrid2D clamps column indices when moving across unequal rows', () => {
  const rowLengths = [4, 2, 5]; // e.g., Top Nav (4), Hero (2), Favorites (5)
  assert.deepEqual(navigateGrid2D(2, 4, rowLengths, 'up'), { row: 1, col: 1 });
  assert.deepEqual(navigateGrid2D(1, 1, rowLengths, 'up'), { row: 0, col: 1 });
  assert.deepEqual(navigateGrid2D(0, 3, rowLengths, 'right'), { row: 0, col: 3 });
  assert.deepEqual(navigateGrid2D(0, 0, rowLengths, 'left'), { row: 0, col: 0 });
  assert.deepEqual(navigateGrid2D(2, 2, rowLengths, 'down'), { row: 2, col: 2 });
});

test('computeWallpaperStyles respects fillMode, dimness, blur, and lowRamMode', () => {
  const normal = computeWallpaperStyles(
    {
      activeId: 'custom',
      customImageName: 'bg.webp',
      hasCustomImage: true,
      fillMode: 'contain',
      dimness: 0.6,
      blur: 12,
    },
    false
  );
  assert.equal(normal.objectFit, 'contain');
  assert.equal(normal.filter, 'blur(12px)');
  assert.equal(normal.scrimOpacity, 0.6);

  const lowRam = computeWallpaperStyles(
    {
      activeId: 'custom',
      customImageName: 'bg.webp',
      hasCustomImage: true,
      fillMode: 'crop',
      dimness: 0.99,
      blur: 20,
    },
    true
  );
  assert.equal(lowRam.objectFit, 'cover');
  assert.equal(lowRam.filter, 'none');
  assert.equal(lowRam.scrimOpacity, 0.85);
  assert.equal(lowRam.transform, 'scale(1.14)');
});

test('validateWallpaperFile accepts JPG/PNG/WebP and rejects unsupported files', () => {
  assert.equal(validateWallpaperFile('tv_bg.jpg', 'image/jpeg', 1024).ok, true);
  assert.equal(validateWallpaperFile('tv_bg.png', 'image/png', 1024).ok, true);
  assert.equal(validateWallpaperFile('tv_bg.webp', 'image/webp', 1024).ok, true);
  assert.equal(validateWallpaperFile('movie.mp4', 'video/mp4', 1024).ok, false);
  assert.equal(validateWallpaperFile('huge.png', 'image/png', 20 * 1024 * 1024).ok, false);
});

test('mergePersistedState recovers cleanly from corrupt JSON and preserves valid overrides', () => {
  const corrupted = mergePersistedState('{not valid json');
  assert.equal(corrupted.settings.launcherName, 'Aurora TV');

  const valid = mergePersistedState(
    JSON.stringify({
      settings: { launcherName: 'Living Room TV', timeFormat: '12h' },
      wallpaper: { dimness: 0.72, blur: 8 },
    })
  );
  assert.equal(valid.settings.launcherName, 'Living Room TV');
  assert.equal(valid.settings.timeFormat, '12h');
  assert.equal(valid.wallpaper.dimness, 0.72);
  assert.equal(valid.wallpaper.blur, 8);
});

test('addCustomApp and moveSectionOrder update state deterministically', () => {
  const state = createDefaultState();
  const withCustom = addCustomApp(state.apps, {
    name: 'Plex Web',
    category: 'streaming',
    customUrl: 'https://app.plex.tv',
  });
  assert.equal(withCustom.length, state.apps.length + 1);
  assert.equal(withCustom[withCustom.length - 1].isCustom, true);

  const movedSections = moveSectionOrder(state.sections, 'recent', 'up');
  assert.equal(movedSections[1].id, 'recent');
  assert.equal(movedSections[2].id, 'favorites');
});
