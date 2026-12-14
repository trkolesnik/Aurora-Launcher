package tv.aurora.launcher.data

import android.app.role.RoleManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.os.Build
import android.provider.Settings
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import tv.aurora.launcher.model.InstalledTvApp

class AppRepository(private val context: Context) {

    fun loadInstalledApps(
        favorites: Set<String>,
        hidden: Set<String>,
        customOrder: List<String>,
        launchTimestamps: Map<String, Long>
    ): List<InstalledTvApp> {
        val pm = context.packageManager
        val selfPkg = context.packageName

        val leanbackIntent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LEANBACK_LAUNCHER)
        val standardIntent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)

        val resolved = linkedMapOf<String, Pair<Boolean, android.content.pm.ResolveInfo>>()

        pm.queryIntentActivities(leanbackIntent, PackageManager.MATCH_ALL).forEach { info ->
            val pkg = info.activityInfo.packageName
            if (pkg != selfPkg) {
                resolved[pkg] = true to info
            }
        }
        pm.queryIntentActivities(standardIntent, PackageManager.MATCH_ALL).forEach { info ->
            val pkg = info.activityInfo.packageName
            if (pkg != selfPkg && !resolved.containsKey(pkg)) {
                resolved[pkg] = false to info
            }
        }

        val orderMap = customOrder.withIndex().associate { it.value to it.index }

        return resolved.entries.mapIndexed { idx, (pkg, pair) ->
            val (isLeanback, info) = pair
            val label = info.loadLabel(pm).toString()
            val icon = runCatching {
                info.activityInfo.loadBanner(pm) ?: info.loadIcon(pm)
            }.getOrNull()

            InstalledTvApp(
                packageName = pkg,
                label = label,
                icon = icon,
                isLeanback = isLeanback,
                isFavorite = favorites.contains(pkg),
                isHidden = hidden.contains(pkg),
                orderIndex = orderMap[pkg] ?: (1000 + idx),
                lastLaunchedEpochMs = launchTimestamps[pkg] ?: 0L
            )
        }.sortedWith(compareBy<InstalledTvApp> { it.orderIndex }.thenBy { it.label.lowercase() })
    }

    fun launchApp(packageName: String): Boolean {
        val pm = context.packageManager
        val intent = pm.getLeanbackLaunchIntentForPackage(packageName)
            ?: pm.getLaunchIntentForPackage(packageName)
            ?: return false
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(intent)
        return true
    }

    fun observePackageChanges(): Flow<Unit> = callbackFlow {
        val receiver = object : BroadcastReceiver() {
            override fun onReceive(ctx: Context?, intent: Intent?) {
                trySend(Unit)
            }
        }
        val filter = IntentFilter().apply {
            addAction(Intent.ACTION_PACKAGE_ADDED)
            addAction(Intent.ACTION_PACKAGE_REMOVED)
            addAction(Intent.ACTION_PACKAGE_CHANGED)
            addDataScheme("package")
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            context.registerReceiver(receiver, filter, Context.RECEIVER_NOT_EXPORTED)
        } else {
            @Suppress("UnspecifiedRegisterReceiverFlag")
            context.registerReceiver(receiver, filter)
        }
        awaitClose { context.unregisterReceiver(receiver) }
    }

    fun buildSetDefaultLauncherIntent(): Intent {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            val roleManager = context.getSystemService(RoleManager::class.java)
            if (roleManager != null && roleManager.isRoleAvailable(RoleManager.ROLE_HOME)) {
                return roleManager.createRequestRoleIntent(RoleManager.ROLE_HOME)
            }
        }
        return Intent(Settings.ACTION_HOME_SETTINGS)
    }
}
