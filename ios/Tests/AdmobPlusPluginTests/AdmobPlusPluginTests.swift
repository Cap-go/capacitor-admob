import XCTest
@testable import AdmobPlusPlugin

#if canImport(CapgoNativeSurfaceCore)
import CapgoNativeSurfaceCore
#endif

class AdmobPlusPluginTests: XCTestCase {
    func testFeedAdManagerSingleton() {
        let manager = FeedAdManager.shared
        XCTAssertNotNil(manager)
    }

    #if canImport(CapgoNativeSurfaceCore)
    func testAdMobBannerViewProviderResolvesAdUnitId() {
        XCTAssertEqual(
            AdMobBannerViewProvider.resolveAdUnitId(options: ["adId": "ca-app-pub-123/456"]),
            "ca-app-pub-123/456"
        )
        XCTAssertEqual(
            AdMobBannerViewProvider.resolveAdUnitId(options: ["adId": "ca-app-pub-123/456", "isTesting": "true"]),
            "ca-app-pub-3940256099942544/2435281174"
        )
        XCTAssertEqual(AdMobBannerViewProvider.providerViewType, "admob-banner")
    }
    #endif
}
