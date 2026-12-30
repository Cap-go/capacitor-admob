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
    func testAdaptiveLoadsWaitForCompletionBeforeUsingCurrentBounds() {
        var loads = AdaptiveBannerLoads()
        XCTAssertFalse(loads.begin(width: 0))
        XCTAssertTrue(loads.begin(width: 320))
        XCTAssertFalse(loads.begin(width: 400))
        XCTAssertFalse(loads.begin(width: 480))
        loads.finished()
        XCTAssertTrue(loads.begin(width: 480))
        XCTAssertFalse(loads.begin(width: 360))
        loads.finished()
        XCTAssertFalse(loads.begin(width: 480))
    }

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
