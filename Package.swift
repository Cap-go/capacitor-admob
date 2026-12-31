// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "CapgoCapacitorAdmob",
    platforms: [.iOS(.v16)],
    products: [
        .library(
            name: "CapgoCapacitorAdmob",
            targets: ["AdmobPlusPlugin"])
    ],
    dependencies: [
        .package(url: "https://github.com/ionic-team/capacitor.git", from: "9.0.0"),
        .package(url: "https://github.com/googleads/swift-package-manager-google-mobile-ads.git", from: "13.13.0"),
        .package(url: "https://github.com/googleads/swift-package-manager-google-user-messaging-platform.git", from: "3.1.0"),
        .package(url: "https://github.com/Cap-go/capacitor-native-surface.git", from: "9.0.0"), // native-surface (configured by sync hook)
    ],
    targets: [
        .target(
            name: "AdmobPlusPlugin",
            dependencies: [
                .product(name: "Capacitor", package: "capacitor"),
                .product(name: "GoogleMobileAds", package: "swift-package-manager-google-mobile-ads"),
                .product(name: "GoogleUserMessagingPlatform", package: "swift-package-manager-google-user-messaging-platform"),
                .product(name: "CapgoNativeSurfaceCore", package: "capacitor-native-surface"), // native-surface (configured by sync hook)
                .product(name: "CapgoCapacitorNativeSurface", package: "capacitor-native-surface"), // native-surface (configured by sync hook)
            ],
            path: "ios/Sources/AdmobPlusPlugin"),
        .testTarget(
            name: "AdmobPlusPluginTests",
            dependencies: ["AdmobPlusPlugin"],
            path: "ios/Tests/AdmobPlusPluginTests")
    ]
)
