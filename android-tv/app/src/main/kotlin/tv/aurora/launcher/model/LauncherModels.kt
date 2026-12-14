package tv.aurora.launcher.model

import android.graphics.drawable.Drawable

enum class LauncherTab { HOME, APPS, WALLPAPERS, SETTINGS }

enum class FillMode { COVER, CONTAIN, CROP }

enum class UiScale { COMPACT, STANDARD, LARGE }

enum class AnimationMode { SMOOTH, REDUCED, OFF }

data class InstalledTvApp(
    val packageName: String,
    val label: String,
    val icon: Drawable?,
    val isLeanback: Boolean,
    val isFavorite: Boolean = false,
    val isHidden: Boolean = false,
    val orderIndex: Int = 0,
    val lastLaunchedEpochMs: Long = 0L
)

data class WallpaperSettings(
    val presetId: String = "alpine-twilight",
    val customImagePath: String? = null,
    val fillMode: FillMode = FillMode.COVER,
    val dimness: Float = 0.45f,
    val blurRadiusDp: Float = 4f
)

data class HomeSectionToggle(
    val id: String,
    val title: String,
    val visible: Boolean = true
)

data class LauncherConfig(
    val launcherName: String = "Aurora TV",
    val uiScale: UiScale = UiScale.STANDARD,
    val animationMode: AnimationMode = AnimationMode.SMOOTH,
    val use24HourClock: Boolean = true,
    val showSeconds: Boolean = false,
    val lowRamMode: Boolean = false,
    val wallpaper: WallpaperSettings = WallpaperSettings()
)
