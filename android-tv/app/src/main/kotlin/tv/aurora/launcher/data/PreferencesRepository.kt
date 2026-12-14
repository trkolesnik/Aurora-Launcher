package tv.aurora.launcher.data

import android.content.Context
import android.net.Uri
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.floatPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.core.stringSetPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.withContext
import tv.aurora.launcher.model.AnimationMode
import tv.aurora.launcher.model.FillMode
import tv.aurora.launcher.model.LauncherConfig
import tv.aurora.launcher.model.UiScale
import tv.aurora.launcher.model.WallpaperSettings
import java.io.File

private val Context.dataStore by preferencesDataStore(name = "aurora_tv_prefs")

class PreferencesRepository(private val context: Context) {

    private object Keys {
        val LAUNCHER_NAME = stringPreferencesKey("launcher_name")
        val UI_SCALE = stringPreferencesKey("ui_scale")
        val ANIMATION_MODE = stringPreferencesKey("animation_mode")
        val USE_24H = booleanPreferencesKey("use_24h")
        val SHOW_SECONDS = booleanPreferencesKey("show_seconds")
        val LOW_RAM_MODE = booleanPreferencesKey("low_ram_mode")

        val WP_PRESET = stringPreferencesKey("wp_preset")
        val WP_CUSTOM_PATH = stringPreferencesKey("wp_custom_path")
        val WP_FILL_MODE = stringPreferencesKey("wp_fill_mode")
        val WP_DIMNESS = floatPreferencesKey("wp_dimness")
        val WP_BLUR = floatPreferencesKey("wp_blur")

        val FAVORITE_PKGS = stringSetPreferencesKey("favorite_pkgs")
        val HIDDEN_PKGS = stringSetPreferencesKey("hidden_pkgs")
        val ORDERED_PKGS = stringPreferencesKey("ordered_pkgs")
        val HIDDEN_SECTIONS = stringSetPreferencesKey("hidden_sections")
    }

    val configFlow: Flow<LauncherConfig> = context.dataStore.data.map { prefs ->
        LauncherConfig(
            launcherName = prefs[Keys.LAUNCHER_NAME] ?: "Aurora TV",
            uiScale = runCatching { UiScale.valueOf(prefs[Keys.UI_SCALE] ?: "STANDARD") }
                .getOrDefault(UiScale.STANDARD),
            animationMode = runCatching { AnimationMode.valueOf(prefs[Keys.ANIMATION_MODE] ?: "SMOOTH") }
                .getOrDefault(AnimationMode.SMOOTH),
            use24HourClock = prefs[Keys.USE_24H] ?: true,
            showSeconds = prefs[Keys.SHOW_SECONDS] ?: false,
            lowRamMode = prefs[Keys.LOW_RAM_MODE] ?: false,
            wallpaper = WallpaperSettings(
                presetId = prefs[Keys.WP_PRESET] ?: "alpine-twilight",
                customImagePath = prefs[Keys.WP_CUSTOM_PATH],
                fillMode = runCatching { FillMode.valueOf(prefs[Keys.WP_FILL_MODE] ?: "COVER") }
                    .getOrDefault(FillMode.COVER),
                dimness = prefs[Keys.WP_DIMNESS] ?: 0.45f,
                blurRadiusDp = prefs[Keys.WP_BLUR] ?: 4f
            )
        )
    }

    val favoritesFlow: Flow<Set<String>> = context.dataStore.data.map { it[Keys.FAVORITE_PKGS] ?: emptySet() }
    val hiddenAppsFlow: Flow<Set<String>> = context.dataStore.data.map { it[Keys.HIDDEN_PKGS] ?: emptySet() }
    val orderedAppsFlow: Flow<List<String>> = context.dataStore.data.map { prefs ->
        prefs[Keys.ORDERED_PKGS]?.split(",")?.filter { it.isNotBlank() } ?: emptyList()
    }
    val hiddenSectionsFlow: Flow<Set<String>> = context.dataStore.data.map { it[Keys.HIDDEN_SECTIONS] ?: emptySet() }

    suspend fun importWallpaperFromUri(uri: Uri): String? = withContext(Dispatchers.IO) {
        runCatching {
            val dest = File(context.filesDir, "custom_wallpaper.img")
            context.contentResolver.openInputStream(uri)?.use { input ->
                dest.outputStream().use { output -> input.copyTo(output) }
            }
            dest.absolutePath
        }.getOrNull()
    }

    suspend fun saveWallpaper(settings: WallpaperSettings) {
        context.dataStore.edit { prefs ->
            prefs[Keys.WP_PRESET] = settings.presetId
            if (settings.customImagePath != null) {
                prefs[Keys.WP_CUSTOM_PATH] = settings.customImagePath
            } else {
                prefs.remove(Keys.WP_CUSTOM_PATH)
            }
            prefs[Keys.WP_FILL_MODE] = settings.fillMode.name
            prefs[Keys.WP_DIMNESS] = settings.dimness.coerceIn(0.15f, 0.85f)
            prefs[Keys.WP_BLUR] = settings.blurRadiusDp.coerceIn(0f, 24f)
        }
    }

    suspend fun updateConfig(transform: (LauncherConfig) -> LauncherConfig) {
        context.dataStore.edit { prefs ->
            val current = LauncherConfig(
                launcherName = prefs[Keys.LAUNCHER_NAME] ?: "Aurora TV",
                uiScale = runCatching { UiScale.valueOf(prefs[Keys.UI_SCALE] ?: "STANDARD") }.getOrDefault(UiScale.STANDARD),
                animationMode = runCatching { AnimationMode.valueOf(prefs[Keys.ANIMATION_MODE] ?: "SMOOTH") }.getOrDefault(AnimationMode.SMOOTH),
                use24HourClock = prefs[Keys.USE_24H] ?: true,
                showSeconds = prefs[Keys.SHOW_SECONDS] ?: false,
                lowRamMode = prefs[Keys.LOW_RAM_MODE] ?: false
            )
            val next = transform(current)
            prefs[Keys.LAUNCHER_NAME] = next.launcherName
            prefs[Keys.UI_SCALE] = next.uiScale.name
            prefs[Keys.ANIMATION_MODE] = next.animationMode.name
            prefs[Keys.USE_24H] = next.use24HourClock
            prefs[Keys.SHOW_SECONDS] = next.showSeconds
            prefs[Keys.LOW_RAM_MODE] = next.lowRamMode
        }
    }

    suspend fun toggleFavorite(pkg: String) {
        context.dataStore.edit { prefs ->
            val cur = (prefs[Keys.FAVORITE_PKGS] ?: emptySet()).toMutableSet()
            if (!cur.add(pkg)) cur.remove(pkg)
            prefs[Keys.FAVORITE_PKGS] = cur
        }
    }

    suspend fun toggleHidden(pkg: String) {
        context.dataStore.edit { prefs ->
            val cur = (prefs[Keys.HIDDEN_PKGS] ?: emptySet()).toMutableSet()
            if (!cur.add(pkg)) cur.remove(pkg)
            prefs[Keys.HIDDEN_PKGS] = cur
        }
    }

    suspend fun saveAppOrder(packages: List<String>) {
        context.dataStore.edit { prefs ->
            prefs[Keys.ORDERED_PKGS] = packages.joinToString(",")
        }
    }

    suspend fun toggleSectionHidden(sectionId: String) {
        context.dataStore.edit { prefs ->
            val cur = (prefs[Keys.HIDDEN_SECTIONS] ?: emptySet()).toMutableSet()
            if (!cur.add(sectionId)) cur.remove(sectionId)
            prefs[Keys.HIDDEN_SECTIONS] = cur
        }
    }

    suspend fun resetAll() {
        File(context.filesDir, "custom_wallpaper.img").delete()
        context.dataStore.edit { it.clear() }
    }
}
