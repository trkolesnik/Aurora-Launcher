package tv.aurora.launcher

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.runtime.remember
import tv.aurora.launcher.data.AppRepository
import tv.aurora.launcher.data.PreferencesRepository
import tv.aurora.launcher.ui.TvLauncherRoot

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            val appRepo = remember { AppRepository(applicationContext) }
            val prefsRepo = remember { PreferencesRepository(applicationContext) }

            TvLauncherRoot(
                appRepository = appRepo,
                prefsRepository = prefsRepo,
                onRequestSetDefaultHome = {
                    startActivity(appRepo.buildSetDefaultLauncherIntent())
                }
            )
        }
    }
}
