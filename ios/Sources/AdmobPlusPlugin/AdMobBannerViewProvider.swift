import Foundation
import GoogleMobileAds
import UIKit

#if canImport(CapgoNativeSurfaceCore)
import CapgoNativeSurfaceCore
#elseif canImport(CapgoCapacitorNativeSurface)
import CapgoCapacitorNativeSurface
#endif

#if canImport(CapgoNativeSurfaceCore) || canImport(CapgoCapacitorNativeSurface)

/// Mode B (`NativeViewProvider`) host for real Google Mobile Ads `BannerView` instances.
///
/// AdMob OMID viewability policy forbids offscreen pixel capture of ads, so this provider
/// always mounts a genuine `BannerView` in the native view hierarchy (same-layer inside a
/// scroll container, or overlay/underlay) via `@capgo/capacitor-native-surface`.
final class AdMobBannerViewProvider: NSObject, NativeViewProvider {
    static let providerViewType = "admob-banner"
    private static let testBannerAdUnitId = "ca-app-pub-3940256099942544/2435281174"

    let viewType: String = AdMobBannerViewProvider.providerViewType

    private weak var plugin: AdmobPlusPlugin?
    private var bannersBySurfaceId: [String: BannerView] = [:]
    private var surfaceIdByBanner: [ObjectIdentifier: String] = [:]

    init(plugin: AdmobPlusPlugin) {
        self.plugin = plugin
        super.init()
    }

    @MainActor
    func createView(surfaceId: String, options: [String: String]) -> UIView {
        let container = UIView()
        container.backgroundColor = .clear
        container.clipsToBounds = true

        let adUnitId = Self.resolveAdUnitId(options: options)
        let adSize = resolveAdSize(options: options)

        let banner = BannerView(adSize: adSize)
        banner.adUnitID = adUnitId
        banner.rootViewController = plugin?.bridge?.viewController
        banner.delegate = self
        banner.translatesAutoresizingMaskIntoConstraints = false

        container.addSubview(banner)
        NSLayoutConstraint.activate([
            banner.centerXAnchor.constraint(equalTo: container.centerXAnchor),
            banner.centerYAnchor.constraint(equalTo: container.centerYAnchor)
        ])

        bannersBySurfaceId[surfaceId] = banner
        surfaceIdByBanner[ObjectIdentifier(banner)] = surfaceId

        if !adUnitId.isEmpty {
            banner.load(Self.buildRequest(options: options))
        }

        return container
    }

    @MainActor
    func destroyView(surfaceId: String, view: UIView) {
        if let banner = bannersBySurfaceId.removeValue(forKey: surfaceId) {
            surfaceIdByBanner.removeValue(forKey: ObjectIdentifier(banner))
            banner.delegate = nil
            banner.removeFromSuperview()
        }
        view.subviews.forEach { $0.removeFromSuperview() }
    }

    static func resolveAdUnitId(options: [String: String]) -> String {
        if isTruthy(options["isTesting"]) {
            return testBannerAdUnitId
        }
        return options["adId"] ?? options["adUnitId"] ?? ""
    }

    @MainActor
    private func resolveAdSize(options: [String: String]) -> AdSize {
        let normalized = (options["adSize"] ?? "ADAPTIVE_BANNER")
            .trimmingCharacters(in: .whitespacesAndNewlines)
            .uppercased()

        switch normalized {
        case "BANNER":
            return AdSizeBanner
        case "LARGE_BANNER":
            return AdSizeLargeBanner
        case "MEDIUM_RECTANGLE":
            return AdSizeMediumRectangle
        case "FULL_BANNER":
            return AdSizeFullBanner
        case "LEADERBOARD":
            return AdSizeLeaderboard
        case "FLUID":
            return AdSizeFluid
        default:
            let width = resolveAdaptiveWidth(options: options)
            return currentOrientationAnchoredAdaptiveBanner(width: width)
        }
    }

    @MainActor
    private func resolveAdaptiveWidth(options: [String: String]) -> CGFloat {
        if let rawWidth = options["width"], let parsed = Double(rawWidth), parsed > 0 {
            return CGFloat(parsed)
        }
        if let webWidth = plugin?.bridge?.webView?.bounds.width, webWidth > 0 {
            return webWidth
        }
        let screenWidth = UIScreen.main.bounds.width
        return screenWidth > 0 ? screenWidth : 320
    }

    private static func buildRequest(options: [String: String]) -> Request {
        let request = Request()
        if isTruthy(options["npa"]) {
            let extras = Extras()
            extras.additionalParameters = ["npa": "1"]
            request.register(extras)
        }
        return request
    }

    private static func isTruthy(_ value: String?) -> Bool {
        guard let trimmed = value?.trimmingCharacters(in: .whitespacesAndNewlines).lowercased() else {
            return false
        }
        return trimmed == "1" || trimmed == "true"
    }

    private func surfaceId(for bannerView: BannerView) -> String? {
        surfaceIdByBanner[ObjectIdentifier(bannerView)]
    }
}

extension AdMobBannerViewProvider: BannerViewDelegate {
    func bannerViewDidReceiveAd(_ bannerView: BannerView) {
        guard let surfaceId = surfaceId(for: bannerView) else { return }
        plugin?.notifyListeners(Events.bannerLoad, data: [
            "adId": 0,
            "surfaceId": surfaceId,
            "width": bannerView.adSize.size.width,
            "height": bannerView.adSize.size.height
        ])
    }

    func bannerView(_ bannerView: BannerView, didFailToReceiveAdWithError error: Error) {
        guard let surfaceId = surfaceId(for: bannerView) else { return }
        let nsError = error as NSError
        plugin?.notifyListeners(Events.bannerLoadFail, data: [
            "adId": 0,
            "surfaceId": surfaceId,
            "code": nsError.code,
            "message": nsError.localizedDescription,
            "error": nsError.localizedDescription
        ])
    }

    func bannerViewDidRecordImpression(_ bannerView: BannerView) {
        guard let surfaceId = surfaceId(for: bannerView) else { return }
        plugin?.notifyListeners(Events.bannerImpression, data: [
            "adId": 0,
            "surfaceId": surfaceId
        ])
    }

    func bannerViewDidRecordClick(_ bannerView: BannerView) {
        guard let surfaceId = surfaceId(for: bannerView) else { return }
        plugin?.notifyListeners(Events.bannerClick, data: [
            "adId": 0,
            "surfaceId": surfaceId
        ])
    }

    func bannerViewWillPresentScreen(_ bannerView: BannerView) {
        guard let surfaceId = surfaceId(for: bannerView) else { return }
        plugin?.notifyListeners(Events.bannerOpen, data: [
            "adId": 0,
            "surfaceId": surfaceId
        ])
    }

    func bannerViewWillDismissScreen(_ bannerView: BannerView) {
        guard let surfaceId = surfaceId(for: bannerView) else { return }
        plugin?.notifyListeners(Events.bannerClose, data: [
            "adId": 0,
            "surfaceId": surfaceId
        ])
    }
}

#endif
