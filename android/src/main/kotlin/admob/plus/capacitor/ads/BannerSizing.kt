package admob.plus.capacitor.ads

/**
 * Pure helpers for anchored adaptive banner sizing.
 *
 * Kept free of Android framework types so the fold/unfold resize decision can be unit tested.
 */
internal object BannerSizing {
    /** Converts an available width in physical pixels to the dp width expected by the adaptive banner API. */
    fun widthDp(widthPx: Int, density: Float): Int {
        if (widthPx <= 0 || density <= 0f) {
            return 0
        }
        return (widthPx / density).toInt().coerceAtLeast(1)
    }

    /**
     * Returns true when a loaded banner was requested for a different width than the one now available,
     * e.g. after a foldable is unfolded (cover -> inner screen), folded, rotated or resized in multi-window.
     */
    fun needsResize(requestedWidthDp: Int, availableWidthDp: Int): Boolean {
        if (requestedWidthDp <= 0 || availableWidthDp <= 0) {
            return false
        }
        return requestedWidthDp != availableWidthDp
    }
}
