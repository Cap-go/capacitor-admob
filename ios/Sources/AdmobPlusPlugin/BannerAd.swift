import Foundation
import UIKit
import GoogleMobileAds
import Capacitor

class BannerAd: NSObject, Ad {
    let id: Int
    let adUnitId: String
    private var bannerView: BannerView?
    private weak var plugin: AdmobPlusPlugin?
    private let position: String
    private var bannerContainer: UIView?

    var isLoaded: Bool {
        return bannerView != nil
    }

    init(id: Int, adUnitId: String, position: String, plugin: AdmobPlusPlugin) {
        self.id = id
        self.adUnitId = adUnitId
        self.position = position
        self.plugin = plugin
        super.init()
    }

    func load(completion: @escaping (Error?) -> Void) {
        DispatchQueue.main.async { [weak self] in
            guard let self = self else { return }

            if self.bannerView == nil {
                let banner = BannerView(adSize: AdSizeBanner)
                banner.adUnitID = self.adUnitId
                banner.delegate = self
                banner.rootViewController = self.plugin?.bridge?.viewController
                self.bannerView = banner
            }

            let request = AdMobHelper.buildAdRequest()
            self.bannerView?.load(request)
            completion(nil)
        }
    }

    func show(completion: @escaping (Error?) -> Void) {
        DispatchQueue.main.async { [weak self] in
            guard let self = self, let banner = self.bannerView else {
                completion(AdMobError.adNotLoaded)
                return
            }

            guard let webView = self.plugin?.bridge?.webView,
                  let viewController = self.plugin?.bridge?.viewController else {
                completion(AdMobError.unknown("Unable to access view hierarchy"))
                return
            }

            // Remove existing container if any
            self.bannerContainer?.removeFromSuperview()

            // Create a new container
            let container = UIView()
            container.translatesAutoresizingMaskIntoConstraints = false
            banner.translatesAutoresizingMaskIntoConstraints = false

            container.addSubview(banner)

            // Add container to the view hierarchy
            viewController.view.addSubview(container)

            // Pin to the safe area on every edge so the banner stays clear of the notch,
            // the Dynamic Island, the foldable cover-screen camera cluster and the home
            // indicator, and re-centers itself on fold/unfold and rotation.
            let safeArea = viewController.view.safeAreaLayoutGuide
            NSLayoutConstraint.activate([
                container.leadingAnchor.constraint(equalTo: safeArea.leadingAnchor),
                container.trailingAnchor.constraint(equalTo: safeArea.trailingAnchor),
                container.heightAnchor.constraint(equalToConstant: 50),

                banner.centerXAnchor.constraint(equalTo: container.centerXAnchor),
                banner.centerYAnchor.constraint(equalTo: container.centerYAnchor)
            ])

            if self.position == "top" {
                NSLayoutConstraint.activate([
                    container.topAnchor.constraint(equalTo: safeArea.topAnchor)
                ])
            } else {
                NSLayoutConstraint.activate([
                    container.bottomAnchor.constraint(equalTo: safeArea.bottomAnchor)
                ])
            }

            self.bannerContainer = container
            container.isHidden = false
            banner.isHidden = false

            completion(nil)
        }
    }

    func hide(completion: @escaping (Error?) -> Void) {
        DispatchQueue.main.async { [weak self] in
            self?.bannerContainer?.isHidden = true
            self?.bannerView?.isHidden = true
            completion(nil)
        }
    }

    func destroy() {
        DispatchQueue.main.async { [weak self] in
            self?.bannerContainer?.removeFromSuperview()
            self?.bannerView?.removeFromSuperview()
            self?.bannerView = nil
            self?.bannerContainer = nil
        }
    }
}

extension BannerAd: BannerViewDelegate {
    func bannerViewDidReceiveAd(_ bannerView: BannerView) {
        plugin?.notifyAdListeners(Events.bannerLoad, adId: id)
    }

    func bannerView(_ bannerView: BannerView, didFailToReceiveAdWithError error: Error) {
        plugin?.notifyAdFailureListeners(Events.bannerLoadFail, adId: id, error: error)
    }

    func bannerViewDidRecordImpression(_ bannerView: BannerView) {
        plugin?.notifyAdListeners(Events.bannerImpression, adId: id)
    }

    func bannerViewWillPresentScreen(_ bannerView: BannerView) {
        plugin?.notifyAdListeners(Events.bannerOpen, adId: id)
    }

    func bannerViewWillDismissScreen(_ bannerView: BannerView) {
        plugin?.notifyAdListeners(Events.bannerClose, adId: id)
    }

    func bannerViewDidRecordClick(_ bannerView: BannerView) {
        plugin?.notifyAdListeners(Events.bannerClick, adId: id)
    }
}
