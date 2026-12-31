package admob.plus.capacitor.ads

import admob.plus.capacitor.AdMobPlusPlugin
import admob.plus.capacitor.Generated
import android.content.Context
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.widget.FrameLayout
import app.capgo.nativesurface.core.NativeSurfaceRegistry
import app.capgo.nativesurface.core.NativeViewProvider
import app.capgo.nativesurface.plugin.CapacitorNativeSurfacePlugin
import com.getcapacitor.JSObject
import com.google.android.libraries.ads.mobile.sdk.banner.AdSize
import com.google.android.libraries.ads.mobile.sdk.banner.AdView
import com.google.android.libraries.ads.mobile.sdk.banner.BannerAd
import com.google.android.libraries.ads.mobile.sdk.banner.BannerAdEventCallback
import com.google.android.libraries.ads.mobile.sdk.banner.BannerAdRequest
import com.google.android.libraries.ads.mobile.sdk.common.AdLoadCallback
import com.google.android.libraries.ads.mobile.sdk.common.LoadAdError
import java.util.concurrent.ConcurrentHashMap

// Confined to the UI thread. Only the latest layout matters when a load finishes.
internal class AdaptiveBannerLoads(private val load: (Int) -> Unit) {
    private var latestWidth = 0
    private var requestedWidth = 0
    private var loading = false

    fun resize(width: Int) {
        latestWidth = width
        if (loading || width <= 0 || width == requestedWidth) return
        requestedWidth = width
        loading = true
        load(width)
    }

    fun finished() {
        loading = false
        resize(latestWidth)
    }
}

internal fun registerBannerSurface(plugin: AdMobPlusPlugin) {
    // Apps turn this on with plugins.AdMobPlus.nativeSurface; they never register NativeSurface themselves.
    CapacitorNativeSurfacePlugin.ensureRegistered(plugin.bridge)
    NativeSurfaceRegistry.registerViewProvider(AdMobBannerViewProvider(plugin))
}

/**
 * Mode B (`NativeViewProvider`) host for real Google Mobile Ads Next Gen [AdView] banners.
 *
 * AdMob OMID viewability policy forbids offscreen pixel capture of ads, so this provider
 * always hosts a real [AdView] inside a native container managed by `@capgo/capacitor-native-surface`.
 */
class AdMobBannerViewProvider(
    private val plugin: AdMobPlusPlugin,
) : NativeViewProvider {
    override val viewType: String = VIEW_TYPE

    private val adViews = ConcurrentHashMap<String, AdView>()

    override fun createView(context: Context, surfaceId: String, options: Map<String, String>): View {
        val container = FrameLayout(context).apply {
            clipChildren = true
            clipToPadding = true
        }

        val adUnitId = resolveAdUnitId(options)
        val fixedSize = fixedAdSize(options)

        val adView = AdView(context)
        val layoutParams = FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.WRAP_CONTENT,
            FrameLayout.LayoutParams.WRAP_CONTENT,
            Gravity.CENTER,
        )
        container.addView(adView, layoutParams)
        adViews[surfaceId] = adView

        var adaptiveLoads: AdaptiveBannerLoads? = null

        fun finishLoad() {
            if (fixedSize != null) return
            container.post {
                if (adViews[surfaceId] === adView) adaptiveLoads?.finished()
            }
        }

        fun load(adSize: AdSize) {
            val request = buildBannerRequest(adUnitId, adSize, options)
            adView.loadAd(
                request,
                object : AdLoadCallback<BannerAd> {
                    override fun onAdLoaded(bannerAd: BannerAd) {
                        bannerAd.adEventCallback = object : BannerAdEventCallback {
                            override fun onAdClicked() {
                                emitSurfaceEvent(Generated.Events.BANNER_CLICK, surfaceId)
                            }

                            override fun onAdDismissedFullScreenContent() {
                                emitSurfaceEvent(Generated.Events.BANNER_CLOSE, surfaceId)
                            }

                            override fun onAdImpression() {
                                emitSurfaceEvent(Generated.Events.BANNER_IMPRESSION, surfaceId)
                            }

                            override fun onAdShowedFullScreenContent() {
                                emitSurfaceEvent(Generated.Events.BANNER_OPEN, surfaceId)
                            }
                        }
                        val payload = JSObject().apply {
                            put("adId", 0)
                            put("surfaceId", surfaceId)
                            put("width", adSize.width)
                            put("height", adSize.height)
                        }
                        plugin.emit(Generated.Events.BANNER_LOAD, payload)
                        finishLoad()
                    }

                    override fun onAdFailedToLoad(loadAdError: LoadAdError) {
                        val payload = JSObject().apply {
                            put("adId", 0)
                            put("surfaceId", surfaceId)
                            put("code", loadAdError.code.value)
                            put("message", loadAdError.message)
                        }
                        plugin.emit(Generated.Events.BANNER_LOAD_FAIL, payload)
                        finishLoad()
                    }
                },
            )
        }

        if (adUnitId.isNotBlank()) {
            if (fixedSize != null) {
                load(fixedSize)
            } else {
                adaptiveLoads = AdaptiveBannerLoads { width ->
                    load(AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(context, width))
                }
                container.addOnLayoutChangeListener { _, left, _, right, _, _, _, _, _ ->
                    if (adViews[surfaceId] === adView) {
                        adaptiveLoads.resize(BannerSizing.widthDp(right - left, context.resources.displayMetrics.density))
                    }
                }
            }
        }
        return container
    }

    override fun destroyView(surfaceId: String, view: View) {
        adViews.remove(surfaceId)?.destroy()
        (view as? ViewGroup)?.removeAllViews()
    }

    private fun fixedAdSize(options: Map<String, String>): AdSize? {
        val normalized = (options["adSize"] ?: "ADAPTIVE_BANNER").trim().uppercase()
        return when (normalized) {
            "BANNER" -> AdSize.BANNER
            "LARGE_BANNER" -> AdSize.LARGE_BANNER
            "MEDIUM_RECTANGLE" -> AdSize.MEDIUM_RECTANGLE
            "FULL_BANNER" -> AdSize.FULL_BANNER
            "LEADERBOARD" -> AdSize.LEADERBOARD
            else -> null
        }
    }

    private fun buildBannerRequest(
        adUnitId: String,
        adSize: AdSize,
        options: Map<String, String>,
    ): BannerAdRequest {
        val builder = BannerAdRequest.Builder(adUnitId, adSize)
        if (isTruthy(options["npa"])) {
            val extras = Bundle().apply {
                putString("npa", "1")
            }
            builder.setGoogleExtrasBundle(extras)
        }
        return builder.build()
    }

    private fun emitSurfaceEvent(event: String, surfaceId: String) {
        val payload = JSObject().apply {
            put("adId", 0)
            put("surfaceId", surfaceId)
        }
        plugin.emit(event, payload)
    }

    companion object {
        const val VIEW_TYPE = "admob-banner"
        const val TEST_BANNER_AD_UNIT_ID = "ca-app-pub-3940256099942544/9214589741"

        internal fun resolveAdUnitId(options: Map<String, String>): String {
            if (isTruthy(options["isTesting"])) {
                return TEST_BANNER_AD_UNIT_ID
            }
            return options["adId"] ?: options["adUnitId"] ?: ""
        }

        internal fun isTruthy(value: String?): Boolean {
            val normalized = value?.trim()?.lowercase() ?: return false
            return normalized == "1" || normalized == "true"
        }
    }
}
