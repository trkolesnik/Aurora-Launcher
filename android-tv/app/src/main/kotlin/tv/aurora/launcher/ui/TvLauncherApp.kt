package tv.aurora.launcher.ui

import android.os.Build
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.graphics.drawable.toBitmap
import androidx.tv.material3.*
import coil.compose.AsyncImage
import coil.request.ImageRequest
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import tv.aurora.launcher.R
import tv.aurora.launcher.data.AppRepository
import tv.aurora.launcher.data.PreferencesRepository
import tv.aurora.launcher.model.*
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@Composable
fun TvLauncherRoot(
    appRepository: AppRepository,
    prefsRepository: PreferencesRepository,
    onRequestSetDefaultHome: () -> Unit
) {
    val scope = rememberCoroutineScope()
    val config by prefsRepository.configFlow.collectAsState(initial = LauncherConfig())
    val favorites by prefsRepository.favoritesFlow.collectAsState(initial = emptySet())
    val hiddenApps by prefsRepository.hiddenAppsFlow.collectAsState(initial = emptySet())
    val orderedPkgs by prefsRepository.orderedAppsFlow.collectAsState(initial = emptyList())
    val hiddenSections by prefsRepository.hiddenSectionsFlow.collectAsState(initial = emptySet())

    var activeTab by remember { mutableStateOf(LauncherTab.HOME) }
    var apps by remember { mutableStateOf<List<InstalledTvApp>>(emptyList()) }
    var launchTimestamps by remember { mutableStateOf<Map<String, Long>>(emptyMap()) }
    var lastFocusedPkg by remember { mutableStateOf<String?>(null) }

    fun reloadApps() {
        apps = appRepository.loadInstalledApps(favorites, hiddenApps, orderedPkgs, launchTimestamps)
    }

    LaunchedEffect(favorites, hiddenApps, orderedPkgs, launchTimestamps) {
        reloadApps()
    }

    LaunchedEffect(Unit) {
        appRepository.observePackageChanges().collect { reloadApps() }
    }

    var currentTime by remember { mutableStateOf(Date()) }
    LaunchedEffect(config.showSeconds) {
        while (true) {
            currentTime = Date()
            delay(if (config.showSeconds) 1000L else 15000L)
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF080B10))
    ) {
        WallpaperLayer(config = config)

        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 40.dp, vertical = 28.dp)
        ) {
            TvTopBar(
                launcherName = config.launcherName,
                activeTab = activeTab,
                onSelectTab = { activeTab = it },
                currentTime = currentTime,
                use24Hour = config.use24HourClock,
                showSeconds = config.showSeconds
            )

            Spacer(modifier = Modifier.height(22.dp))

            when (activeTab) {
                LauncherTab.HOME -> TvHomeScreen(
                    apps = apps.filter { !it.isHidden },
                    hiddenSections = hiddenSections,
                    uiScale = config.uiScale,
                    animationMode = config.animationMode,
                    lastFocusedPkg = lastFocusedPkg,
                    onFocusApp = { lastFocusedPkg = it },
                    onLaunchApp = { app ->
                        lastFocusedPkg = app.packageName
                        launchTimestamps = launchTimestamps + (app.packageName to System.currentTimeMillis())
                        appRepository.launchApp(app.packageName)
                    }
                )

                LauncherTab.APPS -> TvAppsGridScreen(
                    apps = apps,
                    onLaunch = { app ->
                        lastFocusedPkg = app.packageName
                        launchTimestamps = launchTimestamps + (app.packageName to System.currentTimeMillis())
                        appRepository.launchApp(app.packageName)
                    },
                    onToggleFavorite = { pkg -> scope.launch { prefsRepository.toggleFavorite(pkg) } },
                    onToggleHidden = { pkg -> scope.launch { prefsRepository.toggleHidden(pkg) } },
                    onMoveOrder = { pkg, dir ->
                        val visiblePkgs = apps.filter { !it.isHidden }.map { it.packageName }.toMutableList()
                        val idx = visiblePkgs.indexOf(pkg)
                        val target = idx + dir
                        if (idx != -1 && target in visiblePkgs.indices) {
                            visiblePkgs.add(target, visiblePkgs.removeAt(idx))
                            scope.launch { prefsRepository.saveAppOrder(visiblePkgs) }
                        }
                    },
                    onRefresh = { reloadApps() }
                )

                LauncherTab.WALLPAPERS -> TvWallpaperStudioScreen(
                    wallpaper = config.wallpaper,
                    lowRamMode = config.lowRamMode,
                    onPickCustomImage = { uri ->
                        scope.launch {
                            val copied = prefsRepository.importWallpaperFromUri(uri)
                            if (copied != null) {
                                prefsRepository.saveWallpaper(
                                    config.wallpaper.copy(presetId = "custom", customImagePath = copied)
                                )
                            }
                        }
                    },
                    onUpdateWallpaper = { next ->
                        scope.launch { prefsRepository.saveWallpaper(next) }
                    },
                    onResetWallpaper = {
                        scope.launch { prefsRepository.saveWallpaper(WallpaperSettings()) }
                    }
                )

                LauncherTab.SETTINGS -> TvSettingsScreen(
                    config = config,
                    apps = apps,
                    hiddenSections = hiddenSections,
                    onUpdateConfig = { transform -> scope.launch { prefsRepository.updateConfig(transform) } },
                    onToggleSection = { id -> scope.launch { prefsRepository.toggleSectionHidden(id) } },
                    onToggleHiddenApp = { pkg -> scope.launch { prefsRepository.toggleHidden(pkg) } },
                    onSetDefaultHome = onRequestSetDefaultHome,
                    onResetAll = { scope.launch { prefsRepository.resetAll() } }
                )
            }
        }
    }
}

@Composable
private fun WallpaperLayer(config: LauncherConfig) {
    val context = LocalContext.current
    val wp = config.wallpaper
    val contentScale = when (wp.fillMode) {
        FillMode.COVER -> ContentScale.Crop
        FillMode.CONTAIN -> ContentScale.Fit
        FillMode.CROP -> ContentScale.Crop
    }
    val blurModifier =
        if (!config.lowRamMode && wp.blurRadiusDp > 0f && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            Modifier.blur(wp.blurRadiusDp.dp)
        } else {
            Modifier
        }
    val cropModifier = if (wp.fillMode == FillMode.CROP) Modifier.scale(1.14f) else Modifier

    Box(modifier = Modifier.fillMaxSize()) {
        when {
            wp.presetId == "custom" && !wp.customImagePath.isNullOrBlank() && File(wp.customImagePath).exists() -> {
                AsyncImage(
                    model = ImageRequest.Builder(context)
                        .data(File(wp.customImagePath))
                        .crossfade(!config.lowRamMode)
                        .size(1920, 1080)
                        .build(),
                    contentDescription = null,
                    contentScale = contentScale,
                    modifier = Modifier
                        .fillMaxSize()
                        .then(cropModifier)
                        .then(blurModifier)
                )
            }

            wp.presetId == "coastal-horizon" -> {
                Image(
                    painter = painterResource(id = R.drawable.wallpaper_coastal_horizon),
                    contentDescription = null,
                    contentScale = contentScale,
                    modifier = Modifier
                        .fillMaxSize()
                        .then(cropModifier)
                        .then(blurModifier)
                )
            }

            wp.presetId == "obsidian-silk" -> {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(
                            Brush.linearGradient(
                                listOf(Color(0xFF070B12), Color(0xFF101827), Color(0xFF090D16))
                            )
                        )
                )
            }

            else -> {
                Image(
                    painter = painterResource(id = R.drawable.wallpaper_alpine_twilight),
                    contentDescription = null,
                    contentScale = contentScale,
                    modifier = Modifier
                        .fillMaxSize()
                        .then(cropModifier)
                        .then(blurModifier)
                )
            }
        }

        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(Color(0xFF06090F).copy(alpha = wp.dimness.coerceIn(0.15f, 0.85f)))
        )
    }
}

@OptIn(ExperimentalTvMaterial3Api::class)
@Composable
private fun TvTopBar(
    launcherName: String,
    activeTab: LauncherTab,
    onSelectTab: (LauncherTab) -> Unit,
    currentTime: Date,
    use24Hour: Boolean,
    showSeconds: Boolean
) {
    val pattern = when {
        use24Hour && showSeconds -> "HH:mm:ss"
        use24Hour -> "HH:mm"
        showSeconds -> "hh:mm:ss a"
        else -> "hh:mm a"
    }
    val formattedTime = remember(currentTime, pattern) {
        SimpleDateFormat(pattern, Locale.getDefault()).format(currentTime)
    }

    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Text(
            text = launcherName,
            color = Color.White,
            fontSize = 22.sp,
            fontWeight = FontWeight.SemiBold
        )

        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            listOf(
                LauncherTab.HOME to "Главная",
                LauncherTab.APPS to "Приложения",
                LauncherTab.WALLPAPERS to "Обои",
                LauncherTab.SETTINGS to "Настройки"
            ).forEach { (tab, title) ->
                Button(
                    onClick = { onSelectTab(tab) },
                    colors = ButtonDefaults.colors(
                        containerColor = if (activeTab == tab) Color.White.copy(alpha = 0.22f) else Color.Transparent,
                        contentColor = Color.White,
                        focusedContainerColor = Color.White,
                        focusedContentColor = Color(0xFF0B1018)
                    )
                ) {
                    Text(title, fontSize = 15.sp, fontWeight = FontWeight.Medium)
                }
            }
        }

        Text(
            text = formattedTime,
            color = Color.White,
            fontSize = 22.sp,
            fontWeight = FontWeight.SemiBold
        )
    }
}

@Composable
private fun TvHomeScreen(
    apps: List<InstalledTvApp>,
    hiddenSections: Set<String>,
    uiScale: UiScale,
    animationMode: AnimationMode,
    lastFocusedPkg: String?,
    onFocusApp: (String) -> Unit,
    onLaunchApp: (InstalledTvApp) -> Unit
) {
    val cardWidth = when (uiScale) {
        UiScale.COMPACT -> 170.dp
        UiScale.STANDARD -> 200.dp
        UiScale.LARGE -> 236.dp
    }
    val favoriteApps = apps.filter { it.isFavorite }
    val recentApps = apps.filter { it.lastLaunchedEpochMs > 0L }
        .sortedByDescending { it.lastLaunchedEpochMs }

    LazyColumn(
        verticalArrangement = Arrangement.spacedBy(24.dp),
        modifier = Modifier.fillMaxSize()
    ) {
        if (!hiddenSections.contains("favorites") && favoriteApps.isNotEmpty()) {
            item {
                AppRail(
                    title = "Избранные приложения",
                    apps = favoriteApps,
                    cardWidth = cardWidth,
                    animationMode = animationMode,
                    lastFocusedPkg = lastFocusedPkg,
                    onFocusApp = onFocusApp,
                    onLaunchApp = onLaunchApp
                )
            }
        }
        if (!hiddenSections.contains("recent") && recentApps.isNotEmpty()) {
            item {
                AppRail(
                    title = "Недавно запущенные",
                    apps = recentApps,
                    cardWidth = cardWidth,
                    animationMode = animationMode,
                    lastFocusedPkg = lastFocusedPkg,
                    onFocusApp = onFocusApp,
                    onLaunchApp = onLaunchApp
                )
            }
        }
        if (!hiddenSections.contains("all")) {
            item {
                AppRail(
                    title = "Все приложения",
                    apps = apps,
                    cardWidth = cardWidth,
                    animationMode = animationMode,
                    lastFocusedPkg = lastFocusedPkg,
                    onFocusApp = onFocusApp,
                    onLaunchApp = onLaunchApp
                )
            }
        }
    }
}

@OptIn(ExperimentalTvMaterial3Api::class)
@Composable
private fun AppRail(
    title: String,
    apps: List<InstalledTvApp>,
    cardWidth: Dp,
    animationMode: AnimationMode,
    lastFocusedPkg: String?,
    onFocusApp: (String) -> Unit,
    onLaunchApp: (InstalledTvApp) -> Unit
) {
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(text = title, color = Color.White, fontSize = 18.sp, fontWeight = FontWeight.SemiBold)
        LazyRow(
            horizontalArrangement = Arrangement.spacedBy(18.dp),
            contentPadding = PaddingValues(vertical = 8.dp, horizontal = 4.dp)
        ) {
            items(apps, key = { it.packageName }) { app ->
                val requester = remember { FocusRequester() }
                var isFocused by remember { mutableStateOf(false) }
                val targetScale = if (isFocused && animationMode != AnimationMode.OFF) 1.07f else 1.0f
                val scale by animateFloatAsState(targetScale, label = "cardScale")

                LaunchedEffect(lastFocusedPkg) {
                    if (lastFocusedPkg == app.packageName) {
                        runCatching { requester.requestFocus() }
                    }
                }

                Column(
                    modifier = Modifier
                        .width(cardWidth)
                        .scale(scale),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Surface(
                        onClick = { onLaunchApp(app) },
                        shape = ClickableSurfaceDefaults.shape(RoundedCornerShape(16.dp)),
                        colors = ClickableSurfaceDefaults.colors(
                            containerColor = Color(0xFF141B26).copy(alpha = 0.85f),
                            focusedContainerColor = Color(0xFF1D2736)
                        ),
                        border = ClickableSurfaceDefaults.border(
                            focusedBorder = Border(
                                BorderStroke(3.dp, Color.White),
                                shape = RoundedCornerShape(16.dp)
                            )
                        ),
                        modifier = Modifier
                            .fillMaxWidth()
                            .aspectRatio(16f / 10f)
                            .focusRequester(requester)
                            .onFocusChanged {
                                isFocused = it.isFocused
                                if (it.isFocused) onFocusApp(app.packageName)
                            }
                    ) {
                        Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                            app.icon?.let { drawable ->
                                val bmp = remember(app.packageName) {
                                    drawable.toBitmap(128, 128).asImageBitmap()
                                }
                                Image(
                                    bitmap = bmp,
                                    contentDescription = app.label,
                                    modifier = Modifier
                                        .size(56.dp)
                                        .clip(RoundedCornerShape(12.dp))
                                )
                            }
                        }
                    }
                    Text(
                        text = app.label,
                        color = if (isFocused) Color.White else Color(0xFFD0D8E4),
                        fontSize = 14.sp,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }
        }
    }
}

@OptIn(ExperimentalTvMaterial3Api::class)
@Composable
private fun TvAppsGridScreen(
    apps: List<InstalledTvApp>,
    onLaunch: (InstalledTvApp) -> Unit,
    onToggleFavorite: (String) -> Unit,
    onToggleHidden: (String) -> Unit,
    onMoveOrder: (String, Int) -> Unit,
    onRefresh: () -> Unit
) {
    var showHidden by remember { mutableStateOf(false) }
    var selectedPkg by remember { mutableStateOf<String?>(null) }
    val displayedApps = remember(apps, showHidden) {
        if (showHidden) apps else apps.filter { !it.isHidden }
    }
    val selectedApp = displayedApps.find { it.packageName == selectedPkg } ?: displayedApps.firstOrNull()

    Column(verticalArrangement = Arrangement.spacedBy(14.dp), modifier = Modifier.fillMaxSize()) {
        Row(
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "Приложения (${displayedApps.size})",
                color = Color.White,
                fontSize = 22.sp,
                fontWeight = FontWeight.Bold,
                modifier = Modifier.weight(1f)
            )
            Button(onClick = { showHidden = !showHidden }) {
                Text(if (showHidden) "Скрыть скрытые" else "Показать скрытые")
            }
            Button(onClick = onRefresh) { Text("Обновить список") }
        }

        LazyVerticalGrid(
            columns = GridCells.Fixed(5),
            horizontalArrangement = Arrangement.spacedBy(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp),
            modifier = Modifier.weight(1f)
        ) {
            items(displayedApps, key = { it.packageName }) { app ->
                Surface(
                    onClick = { onLaunch(app) },
                    shape = ClickableSurfaceDefaults.shape(RoundedCornerShape(16.dp)),
                    colors = ClickableSurfaceDefaults.colors(
                        containerColor = Color(0xFF141B26).copy(alpha = if (app.isHidden) 0.45f else 0.85f)
                    ),
                    border = ClickableSurfaceDefaults.border(
                        focusedBorder = Border(
                            BorderStroke(3.dp, Color.White),
                            shape = RoundedCornerShape(16.dp)
                        )
                    ),
                    modifier = Modifier
                        .aspectRatio(16f / 10f)
                        .onFocusChanged { if (it.isFocused) selectedPkg = app.packageName }
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(12.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center
                    ) {
                        app.icon?.let { drawable ->
                            val bmp = remember(app.packageName) {
                                drawable.toBitmap(96, 96).asImageBitmap()
                            }
                            Image(
                                bitmap = bmp,
                                contentDescription = app.label,
                                modifier = Modifier.size(44.dp)
                            )
                        }
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = app.label,
                            color = Color.White,
                            fontSize = 13.sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                }
            }
        }

        if (selectedApp != null) {
            Row(
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = selectedApp.label,
                    color = Color.White,
                    fontSize = 15.sp,
                    fontWeight = FontWeight.SemiBold,
                    modifier = Modifier.weight(1f)
                )
                Button(onClick = { onToggleFavorite(selectedApp.packageName) }) {
                    Text(if (selectedApp.isFavorite) "Убрать из избранного" else "В избранное")
                }
                Button(onClick = { onMoveOrder(selectedApp.packageName, -1) }) { Text("← Влево") }
                Button(onClick = { onMoveOrder(selectedApp.packageName, 1) }) { Text("Вправо →") }
                Button(onClick = { onToggleHidden(selectedApp.packageName) }) {
                    Text(if (selectedApp.isHidden) "Показать" else "Скрыть")
                }
            }
        }
    }
}

@OptIn(ExperimentalTvMaterial3Api::class)
@Composable
private fun TvWallpaperStudioScreen(
    wallpaper: WallpaperSettings,
    lowRamMode: Boolean,
    onPickCustomImage: (android.net.Uri) -> Unit,
    onUpdateWallpaper: (WallpaperSettings) -> Unit,
    onResetWallpaper: () -> Unit
) {
    val pickerLauncher =
        rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
            if (uri != null) onPickCustomImage(uri)
        }

    LazyColumn(verticalArrangement = Arrangement.spacedBy(18.dp)) {
        item {
            Text(
                text = "Студия обоев",
                color = Color.White,
                fontSize = 24.sp,
                fontWeight = FontWeight.Bold
            )
        }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Button(onClick = { pickerLauncher.launch(arrayOf("image/jpeg", "image/png", "image/webp")) }) {
                    Text("Выбрать фото (JPG / PNG / WebP)")
                }
                Button(onClick = { onUpdateWallpaper(wallpaper.copy(presetId = "alpine-twilight")) }) {
                    Text("Альпийские сумерки")
                }
                Button(onClick = { onUpdateWallpaper(wallpaper.copy(presetId = "coastal-horizon")) }) {
                    Text("Северный горизонт")
                }
                Button(onClick = { onUpdateWallpaper(wallpaper.copy(presetId = "obsidian-silk")) }) {
                    Text("Обсидиан")
                }
                Button(onClick = onResetWallpaper) { Text("Сбросить") }
            }
        }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
                Text("Масштаб:", color = Color.White, fontSize = 15.sp)
                FillMode.entries.forEach { mode ->
                    val label = when (mode) {
                        FillMode.COVER -> "Заполнить"
                        FillMode.CONTAIN -> "Вписать"
                        FillMode.CROP -> "Обрезать"
                    }
                    Button(onClick = { onUpdateWallpaper(wallpaper.copy(fillMode = mode)) }) {
                        Text(if (wallpaper.fillMode == mode) "✓ $label" else label)
                    }
                }
            }
        }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
                Text("Затемнение: ${(wallpaper.dimness * 100).toInt()}%", color = Color.White, modifier = Modifier.width(190.dp))
                Button(onClick = {
                    onUpdateWallpaper(wallpaper.copy(dimness = (wallpaper.dimness - 0.05f).coerceAtLeast(0.15f)))
                }) { Text("−5%") }
                Button(onClick = {
                    onUpdateWallpaper(wallpaper.copy(dimness = (wallpaper.dimness + 0.05f).coerceAtMost(0.85f)))
                }) { Text("+5%") }
            }
        }
        if (!lowRamMode) {
            item {
                Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text("Размытие: ${wallpaper.blurRadiusDp.toInt()} dp", color = Color.White, modifier = Modifier.width(190.dp))
                    Button(onClick = {
                        onUpdateWallpaper(wallpaper.copy(blurRadiusDp = (wallpaper.blurRadiusDp - 2f).coerceAtLeast(0f)))
                    }) { Text("−2") }
                    Button(onClick = {
                        onUpdateWallpaper(wallpaper.copy(blurRadiusDp = (wallpaper.blurRadiusDp + 2f).coerceAtMost(24f)))
                    }) { Text("+2") }
                }
            }
        }
    }
}

@OptIn(ExperimentalTvMaterial3Api::class)
@Composable
private fun TvSettingsScreen(
    config: LauncherConfig,
    apps: List<InstalledTvApp>,
    hiddenSections: Set<String>,
    onUpdateConfig: ((LauncherConfig) -> LauncherConfig) -> Unit,
    onToggleSection: (String) -> Unit,
    onToggleHiddenApp: (String) -> Unit,
    onSetDefaultHome: () -> Unit,
    onResetAll: () -> Unit
) {
    LazyColumn(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        item {
            Text("Настройки лаунчера", color = Color.White, fontSize = 24.sp, fontWeight = FontWeight.Bold)
        }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
                Text("Размер интерфейса:", color = Color.White, modifier = Modifier.width(220.dp))
                UiScale.entries.forEach { scale ->
                    Button(onClick = { onUpdateConfig { it.copy(uiScale = scale) } }) {
                        Text(if (config.uiScale == scale) "✓ ${scale.name}" else scale.name)
                    }
                }
            }
        }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
                Text("Анимации:", color = Color.White, modifier = Modifier.width(220.dp))
                AnimationMode.entries.forEach { mode ->
                    Button(onClick = { onUpdateConfig { it.copy(animationMode = mode) } }) {
                        Text(if (config.animationMode == mode) "✓ ${mode.name}" else mode.name)
                    }
                }
            }
        }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
                Text("Режим 1–2 ГБ ОЗУ:", color = Color.White, modifier = Modifier.width(220.dp))
                Button(onClick = { onUpdateConfig { it.copy(lowRamMode = !it.lowRamMode) } }) {
                    Text(if (config.lowRamMode) "Включён" else "Выключен")
                }
                Button(onClick = { onUpdateConfig { it.copy(use24HourClock = !it.use24HourClock) } }) {
                    Text(if (config.use24HourClock) "Часы: 24ч" else "Часы: 12ч")
                }
                Button(onClick = { onUpdateConfig { it.copy(showSeconds = !it.showSeconds) } }) {
                    Text(if (config.showSeconds) "Секунды: Вкл" else "Секунды: Выкл")
                }
            }
        }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
                Text("Разделы главного экрана:", color = Color.White, modifier = Modifier.width(220.dp))
                Button(onClick = { onToggleSection("favorites") }) {
                    Text(if (hiddenSections.contains("favorites")) "Избранное: Скрыто" else "Избранное: Показано")
                }
                Button(onClick = { onToggleSection("recent") }) {
                    Text(if (hiddenSections.contains("recent")) "Недавние: Скрыто" else "Недавние: Показано")
                }
            }
        }
        val hiddenList = apps.filter { it.isHidden }
        if (hiddenList.isNotEmpty()) {
            item {
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text("Скрытые приложения:", color = Color.White, modifier = Modifier.width(220.dp))
                    hiddenList.take(4).forEach { app ->
                        Button(onClick = { onToggleHiddenApp(app.packageName) }) {
                            Text("Показать ${app.label}")
                        }
                    }
                }
            }
        }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Button(onClick = onSetDefaultHome) { Text("Назначить лаунчером по умолчанию") }
                Button(onClick = onResetAll) { Text("Сброс всех настроек") }
            }
        }
    }
}
