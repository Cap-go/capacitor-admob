package admob.plus.capacitor.ads

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class BannerSizingTest {
    @Test
    fun widthDpConvertsPixelsUsingDensity() {
        // Pixel 9 Pro Fold cover screen: 1080 px at 2.625 density.
        assertEquals(411, BannerSizing.widthDp(1080, 2.625f))
        // Pixel 9 Pro Fold inner screen: 2076 px at 2.625 density.
        assertEquals(790, BannerSizing.widthDp(2076, 2.625f))
    }

    @Test
    fun widthDpIgnoresInvalidInput() {
        assertEquals(0, BannerSizing.widthDp(0, 2.625f))
        assertEquals(0, BannerSizing.widthDp(1080, 0f))
    }

    @Test
    fun unfoldingRequestsANewSize() {
        val cover = BannerSizing.widthDp(1080, 2.625f)
        val inner = BannerSizing.widthDp(2076, 2.625f)
        assertTrue(BannerSizing.needsResize(cover, inner))
        assertTrue(BannerSizing.needsResize(inner, cover))
    }

    @Test
    fun sameWidthDoesNotReload() {
        assertFalse(BannerSizing.needsResize(411, 411))
    }

    @Test
    fun unknownWidthsDoNotReload() {
        assertFalse(BannerSizing.needsResize(0, 411))
        assertFalse(BannerSizing.needsResize(411, 0))
    }
}
