package admob.plus.capacitor.ads

import admob.plus.capacitor.AdMobPlusPlugin
import admob.plus.capacitor.ExecuteContext
import admob.plus.capacitor.Generated
import admob.plus.core.Context
import admob.plus.core.GenericAd
import admob.plus.core.Helper.Companion.getParentView
import admob.plus.core.Helper.Companion.removeFromParentView
import android.annotation.SuppressLint
import android.util.DisplayMetrics
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.webkit.WebView
import android.widget.LinearLayout
import com.google.android.libraries.ads.mobile.sdk.banner.AdSize
import com.google.android.libraries.ads.mobile.sdk.banner.AdView
import com.google.android.libraries.ads.mobile.sdk.banner.BannerAd
import com.google.android.libraries.ads.mobile.sdk.banner.BannerAdEventCallback
import com.google.android.libraries.ads.mobile.sdk.common.AdLoadCallback
import java.util.Objects

class Banner(ctx: ExecuteContext) : AdBase(ctx), GenericAd {
    private val gravity: Int
    private var adView: AdView? = null
    private var loaded = false
    private var requestContext: Context? = null
    private var requestedWidthDp = 0
    private var reloadPending = false
    private var autoReloadInFlight = false
    private val layoutChangeListener = View.OnLayoutChangeListener { _, left, _, right, _, oldLeft, _, oldRight, _ ->
        if (right - left != oldRight - oldLeft) {
            scheduleResizeIfNeeded()
        }
    }

    init {
        gravity = if ("top" == ctx.optPosition()) Gravity.TOP else Gravity.BOTTOM
    }

    override val isLoaded: Boolean
        get() = loaded

    override fun load(ctx: Context?) {
        val requestContext = ctx ?: return
        this.requestContext = requestContext
        loadAd(requestContext, settleCall = true)
    }

    /**
     * Loads (or reloads) the banner with an anchored adaptive size matching the width that is available now.
     * [settleCall] is false for automatic reloads after a size change, whose JS call was already settled.
     * Automatic reloads keep [loaded] true: the current creative stays on screen and `show()`/`hide()` keep
     * working while the resized creative is requested, and a failed resize does not disable the banner.
     */
    private fun loadAd(requestContext: Context, settleCall: Boolean) {
        if (adView == null) {
            adView = AdView(activity)
        }

        if (settleCall) {
            loaded = false
        } else {
            autoReloadInFlight = true
        }
        val adSize = resolveAdSize()

        adView!!.loadAd(
            requestContext.optBannerAdRequest(adUnitId, adSize, null),
            object : AdLoadCallback<BannerAd> {
                override fun onAdLoaded(bannerAd: BannerAd) {
                    if (!settleCall) {
                        autoReloadInFlight = false
                    }
                    loaded = true
                    bannerAd.adEventCallback = object : BannerAdEventCallback {
                        override fun onAdClicked() {
                            emit(Generated.Events.BANNER_CLICK)
                        }

                        override fun onAdDismissedFullScreenContent() {
                            emit(Generated.Events.BANNER_CLOSE)
                        }

                        override fun onAdImpression() {
                            emit(Generated.Events.BANNER_IMPRESSION)
                        }

                        override fun onAdShowedFullScreenContent() {
                            emit(Generated.Events.BANNER_OPEN)
                        }
                    }
                    emit(Generated.Events.BANNER_LOAD)
                    if (settleCall) {
                        requestContext.resolve()
                    }
                    // The width may have changed again while this request was in flight
                    // (e.g. unfolded then folded back): converge to the final window size.
                    scheduleResizeIfNeeded()
                }

                override fun onAdFailedToLoad(loadAdError: com.google.android.libraries.ads.mobile.sdk.common.LoadAdError) {
                    emit(Generated.Events.BANNER_LOAD_FAIL, loadAdError)
                    if (settleCall) {
                        loaded = false
                        requestContext.reject(loadAdError)
                    } else {
                        // Keep the previously loaded creative usable. requestedWidthDp already holds the width of
                        // this attempt, so the recheck below only retries if the width changed again meanwhile
                        // (no retry loop), and any later width change starts a new attempt.
                        autoReloadInFlight = false
                        scheduleResizeIfNeeded()
                    }
                }
            }
        )
    }

    override fun show(ctx: Context?) {
        Objects.requireNonNull(adView)
        val webView: WebView = ExecuteContext.Companion.plugin!!.getBridge().getWebView()
        if (getParentView(adView) == null) {
            addBannerView(ExecuteContext.Companion.plugin, adView)
        } else if (adView!!.visibility == View.GONE) {
            adView!!.visibility = View.VISIBLE
            // The screen may have been folded/unfolded while the banner was hidden.
            scheduleResizeIfNeeded()
        } else {
            val wvParentView = getParentView(webView)
            if (parentView !== wvParentView) {
                parentView!!.removeAllViews()
                removeFromParentView(parentView)
                addBannerView(ExecuteContext.Companion.plugin, adView)
            }
        }
        ctx!!.resolve()
    }

    override fun hide(ctx: Context?) {
        if (adView != null) {
            adView!!.visibility = View.GONE
        }
        ctx!!.resolve()
    }

    override fun destroy() {
        parentView?.removeOnLayoutChangeListener(layoutChangeListener)
        requestContext = null
        if (adView != null) {
            loaded = false
            adView!!.destroy()
            adView = null
        }
        super.destroy()
    }

    private fun addBannerView(plugin: AdMobPlusPlugin?, adView: AdView?) {
        val webView = plugin!!.bridge.webView
        val wvParentView = webView.parent as ViewGroup
        if (parentView == null) {
            parentView = LinearLayout(webView.context)
        }
        if (wvParentView !== parentView) {
            if (getParentView(parentView) != null) {
                parentView!!.removeAllViews()
                removeFromParentView(parentView)
            }
            wvParentView.removeView(webView)
            val content = parentView as LinearLayout?
            content!!.orientation = LinearLayout.VERTICAL
            content.setLayoutParams(
                LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    0.0f
                )
            )
            webView.layoutParams = LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT,
                1.0f
            )
            content.addView(webView)
            wvParentView.addView(parentView)
        }
        if (gravity == Gravity.TOP) {
            parentView!!.addView(adView, 0)
        } else {
            parentView!!.addView(adView)
        }
        // Re-request an adaptive size when the available width changes without an Activity restart
        // (fold/unfold, rotation or multi-window resize with android:configChanges handled by the app).
        parentView!!.removeOnLayoutChangeListener(layoutChangeListener)
        parentView!!.addOnLayoutChangeListener(layoutChangeListener)
        parentView!!.bringToFront()
        parentView!!.requestLayout()
        parentView!!.requestFocus()
    }

    private fun resolveAdSize(): AdSize {
        val adWidth = availableWidthDp()
        requestedWidthDp = adWidth
        return AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(activity, adWidth)
    }

    /**
     * Width the banner can span right now: the laid out banner container when available, otherwise the
     * current window width. Read on every request so a folded/unfolded device never reuses a stale width.
     */
    private fun availableWidthDp(): Int {
        val displayMetrics: DisplayMetrics = activity.resources.displayMetrics
        val containerWidthPx = parentView?.takeIf { getParentView(it) != null }?.width ?: 0
        val widthPx = if (containerWidthPx > 0) containerWidthPx else displayMetrics.widthPixels
        return BannerSizing.widthDp(widthPx, displayMetrics.density).coerceAtLeast(1)
    }

    private fun scheduleResizeIfNeeded() {
        val view = adView ?: return
        if (reloadPending || autoReloadInFlight || !loaded || view.visibility != View.VISIBLE) {
            return
        }
        reloadPending = true
        view.post {
            reloadPending = false
            val ctx = requestContext ?: return@post
            val current = adView ?: return@post
            if (current.visibility != View.VISIBLE) {
                return@post
            }
            if (BannerSizing.needsResize(requestedWidthDp, availableWidthDp())) {
                loadAd(ctx, settleCall = false)
            }
        }
    }

    companion object {
        @SuppressLint("StaticFieldLeak")
        private var parentView: ViewGroup? = null
    }
}
