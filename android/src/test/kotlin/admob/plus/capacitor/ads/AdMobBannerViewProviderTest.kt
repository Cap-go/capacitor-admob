package admob.plus.capacitor.ads

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class AdMobBannerViewProviderTest {
    @Test
    fun resolveAdUnitIdUsesProvidedAdId() {
        assertEquals(
            "ca-app-pub-123/456",
            AdMobBannerViewProvider.resolveAdUnitId(mapOf("adId" to "ca-app-pub-123/456")),
        )
        assertEquals(
            "ca-app-pub-123/789",
            AdMobBannerViewProvider.resolveAdUnitId(mapOf("adUnitId" to "ca-app-pub-123/789")),
        )
    }

    @Test
    fun resolveAdUnitIdUsesTestUnitWhenTestingEnabled() {
        assertEquals(
            AdMobBannerViewProvider.TEST_BANNER_AD_UNIT_ID,
            AdMobBannerViewProvider.resolveAdUnitId(
                mapOf("adId" to "ca-app-pub-123/456", "isTesting" to "true"),
            ),
        )
        assertEquals(
            AdMobBannerViewProvider.TEST_BANNER_AD_UNIT_ID,
            AdMobBannerViewProvider.resolveAdUnitId(mapOf("isTesting" to "1")),
        )
    }

    @Test
    fun isTruthyParsesExpectedFlags() {
        assertTrue(AdMobBannerViewProvider.isTruthy("true"))
        assertTrue(AdMobBannerViewProvider.isTruthy("TRUE"))
        assertTrue(AdMobBannerViewProvider.isTruthy("1"))
        assertFalse(AdMobBannerViewProvider.isTruthy("false"))
        assertFalse(AdMobBannerViewProvider.isTruthy("0"))
        assertFalse(AdMobBannerViewProvider.isTruthy(null))
    }

    @Test
    fun viewTypeMatchesExpectedContract() {
        assertEquals("admob-banner", AdMobBannerViewProvider.VIEW_TYPE)
    }
}
