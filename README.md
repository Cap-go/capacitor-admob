# Capacitor AdMob Plugin: Google Mobile Ads for iOS and Android

<a id="capgocapacitor-admob"></a>

Show Google AdMob ads in your Capacitor app on iOS and Android: banner, interstitial, rewarded and rewarded interstitial formats from one TypeScript API. Monetize your app with the official Google Mobile Ads SDKs underneath. Install it from npm as `@capgo/capacitor-admob` on iOS and Android with the official Google Mobile Ads SDKs; the web implementation is a no-op stub. It works in Ionic and plain Capacitor apps.

<a href="https://capgo.app/?ref=plugin_admob"><img src="https://capgo.app/readme-banner.svg?repo=Cap-go/capacitor-admob" alt="Capgo - Build Capacitor apps with AI, ship updates instantly" /></a>

<div align="center">
  <p><b>Capgo</b>: push fixes to your Capacitor users in minutes, build signed iOS and Android apps without a Mac, and roll back in one click.</p>
  <h2><a href="https://capgo.app/register/?ref=plugin_admob">➡️ Get started for free</a></h2>
  <p>14-day free trial</p>
</div>

> 🤖 **Building with an AI coding agent?** Install [Capgo skills](https://capgo.app/skills/?ref=plugin_admob) so Claude Code, Codex, Cursor, Copilot, or Gemini CLI know how to install and use `@capgo/capacitor-admob` in your Capacitor app: `npx skills add Cap-go/capgo-skills`. Then ask your agent: *"Add @capgo/capacitor-admob to my Capacitor app and wire it up."* [Agent setup guides](https://capgo.app/agents/?ref=plugin_admob) · [Hosted MCP](https://capgo.app/docs/ai/mcp/?ref=plugin_admob)

<p align="center">
  <img src="https://raw.githubusercontent.com/Cap-go/capacitor-admob/main/assets/github-social-preview.png" alt="@capgo/capacitor-admob for Capacitor apps" width="300" />
</p>

## Built and maintained with AI

We build, improve and fix our plugins with heavy use of AI, so issues usually get fixed in under a day and pull requests get feedback the same day. A human still reviews, tests and merges 50+ pull requests daily.

- Most plugin issues get a fix pull request the same day, often within a couple of hours, and are usually resolved in one to two days.
- Every pull request goes through our AI review system, usually within minutes.
- Our AI pre-checks tests, code review, conventions and security, then a human reviews, tests and merges.
- A human, Martin, reviews, tests and merges 50+ pull requests every day.
- In the last 90 days, 95% of plugin issues were resolved.

[Learn more about how we build with AI](https://capgo.app/docs/plugins/ai-engineering/)

## Key features

- **Foldable ready**: tested on iPhone Duo. See [Foldables, tablets and split screen](#foldables-tablets-and-split-screen).
- **Four ad formats**: `BannerAd`, `InterstitialAd`, `RewardedAd` and `RewardedInterstitialAd` classes with load and show, plus `hide()` on `BannerAd`.
- **Ad lifecycle**: `adCreate()`, `adLoad()`, `adIsLoaded()`, `adShow()` and `adHide()` give you full control over each ad instance.
- **SDK setup**: `start()` initializes AdMob, `configure()` sets app-wide options and `configRequest()` sets request options.
- **App Tracking Transparency**: `trackingAuthorizationStatus()` and `requestTrackingAuthorization()` handle the iOS tracking prompt.
- **Current SDKs**: Google Mobile Ads Next Gen SDK on Android and Google Mobile Ads SDK on iOS.
- **Platforms**: iOS and Android. The web implementation is a no-op stub.

AdMob SDK bridge for Capacitor apps

Android now uses the Google Mobile Ads Next Gen SDK, and iOS is aligned to Google Mobile Ads SDK `13.1.x`, while preserving the existing Capacitor-facing API.

## Documentation

Read the full [Capacitor AdMob plugin documentation](https://capgo.app/docs/plugins/admob/) and [getting started guide](https://capgo.app/docs/plugins/admob/getting-started/) on the Capgo docs.

<a id="compatibility"></a>

## Capacitor version compatibility

On Capacitor 8? See [Migrating from v8 to v9](#migrating-from-v8-to-v9).

| Plugin version | Capacitor compatibility | Maintained |
| -------------- | ----------------------- | ---------- |
| v9.\*.\* | v9.\*.\* | ✅ |
| v8.\*.\* | v8.\*.\* | On demand |
| v7.\*.\*       | v7.\*.\*                | On demand   |
| v6.\*.\*       | v6.\*.\*                | ❌          |
| v5.\*.\*       | v5.\*.\*                | ❌          |

> **Note:** The major version of this plugin follows the major version of Capacitor. Use the version that matches your Capacitor installation (e.g., plugin v9 for Capacitor 9). Only the latest major version is actively maintained.

## Foldables, tablets and split screen

On Android, adaptive banners reload at the new width when the device folds or unfolds. On iOS, banners keep their requested size and stay inside the safe area. On Android, banners sit at the top or bottom edge of the WebView's parent, so in an edge-to-edge app they can overlap the system bars or cutout unless the app's layout applies those insets.

- **iPhone Duo**: tested on the iPhone Duo simulator (iOS 27.2) on the folded cover screen, the unfolded inner screen, and through a live fold and unfold.
- **Android foldables (Galaxy Z Fold, Pixel Fold), tablets and multi-window**: the adaptive banner size is recomputed from the available width when the window changes size.

<a id="install"></a>

## Install the Capacitor AdMob plugin

You can use our AI-Assisted Setup to install the plugin. Add the Capgo skills to your AI tool using the following command:

```bash
npx skills add https://github.com/cap-go/capacitor-skills --skill capacitor-plugins
```

Then use the following prompt:

```text
Use the `capacitor-plugins` skill from `cap-go/capacitor-skills` to install the `@capgo/capacitor-admob` plugin in my project.
```

If you prefer Manual Setup, install the plugin by running the following commands and follow the platform-specific instructions below:

```bash
npm install @capgo/capacitor-admob
npx cap sync
```

## Consent (UMP)

For apps serving users in the EEA/UK, request consent with Google's User Messaging Platform (UMP) before loading ads. Configure GDPR messages in your AdMob account first.

```typescript
import { AdMob, AdmobConsentStatus } from '@capgo/capacitor-admob';

await AdMob.start();

let consentInfo = await AdMob.requestConsentInfo();
if (consentInfo.isConsentFormAvailable && consentInfo.status === AdmobConsentStatus.REQUIRED) {
  consentInfo = await AdMob.showConsentForm();
}

if (consentInfo.canRequestAds) {
  // Load ads only after consent allows ad requests.
}
```

To let users manage privacy choices later, call `showPrivacyOptionsForm()` from a settings screen when `privacyOptionsRequirementStatus` is `REQUIRED`.

For local testing on a real device, pass `debugGeography` and `testDeviceIdentifiers` to `requestConsentInfo()`.

## In-feed banners with Native Surface (OMID-compliant Mode B)

Turn it on in your Capacitor config, then sync. With Swift Package Manager and Gradle there is nothing else to install or edit: the sync hook adds the native code. CocoaPods needs one extra step, below. AdMob-only apps leave it off and ship no extra code.

```ts
import type { CapacitorConfig } from '@capacitor/cli';
import type { AdMobPlusConfig } from '@capgo/capacitor-admob';

const config: CapacitorConfig = {
  plugins: {
    AdMobPlus: {
      nativeSurface: true,
    } satisfies AdMobPlusConfig,
  },
};

export default config;
```

```sh
npx cap sync
```

- **CocoaPods**: the sync hook only configures Swift Package Manager and Gradle. Install Native Surface in the app, then select this plugin's `NativeSurface` subspec in your app target in `ios/App/Podfile`, next to the generated pods, and sync again:

  ```sh
  npm install @capgo/capacitor-native-surface@^9.1.0
  ```

  ```ruby
  pod 'CapgoCapacitorAdmob/NativeSurface', :path => '../../node_modules/@capgo/capacitor-admob'
  ```

- **Swift Package Manager** with this option on needs `@capacitor/cli` 9.1.1 or later.
- **Upgrading**: Native Surface is now off until you set `nativeSurface: true`. If your app installed `@capgo/capacitor-native-surface` directly, set the option, and remove that dependency or upgrade it to `^9.1.0` (older versions lack the API this plugin calls).

`AdMobBannerSurface` mounts a real native banner without capturing ad pixels. Android defaults to an overlay above the WebView. iOS requests same-layer placement but can fall back to an overlay. Use `setVisible(false)` whenever the banner would cover HTML such as sticky headers or modals.

Give the slot a nonzero width and enough height for the selected banner before mounting. Adaptive banners reload when the available width changes.

```css
.ad-slot {
  width: 100%;
  min-height: 100px;
}
```

```typescript
import { AdMob, AdMobBannerSurface, AdMobPlusEvents } from '@capgo/capacitor-admob';

const feedScroll = document.querySelector<HTMLElement>('.feed-scroll');
const slotEl = document.querySelector<HTMLElement>('.ad-slot')!;

const bannerSurface = new AdMobBannerSurface(slotEl, {
  adId: 'ca-app-pub-3940256099942544/2435281174',
  adSize: 'ADAPTIVE_BANNER',
  npa: false,
  isTesting: true,
  scrollContainer: feedScroll,
});

// Listen to standard banner events filtered by surfaceId
const listener = await AdMob.addListener(AdMobPlusEvents.BannerLoad, (event) => {
  if (event.surfaceId === bannerSurface.surfaceId) {
    console.log('In-feed banner loaded');
  }
});

// Mounts a real native banner inside the scroll container (`same-layer` on iOS, clipped overlay on Android)
await bannerSurface.mount();

// Temporarily hide behind a modal without destroying the ad
await bannerSurface.setVisible(false);
await bannerSurface.setVisible(true);

// Force geometry sync after manual DOM layout changes
await bannerSurface.syncGeometry();

// Clean up when the feed item unmounts
await bannerSurface.unmount();
await listener.remove();
```

## Migrating from v8 to v9

v9 of `@capgo/capacitor-admob` targets Capacitor 9. Update Capacitor and this plugin together, then sync the native projects:

```bash
npm install @capacitor/core@^9.0.0 @capacitor/cli@^9.0.0 @capacitor/ios@^9.0.0 @capacitor/android@^9.0.0 @capgo/capacitor-admob@^9.0.0
npx cap sync
```

Capacitor 9 needs Node.js 24+, iOS 16+ (Xcode 27) and Android minSdk 26 / compileSdk 37. Follow the official [Capacitor 9 update guide](https://capacitorjs.com/docs/updating/9-0) for the app side changes.

APIs that were deprecated in v8 are removed in v9:

- `AdmobConsentDebugGeography.NOT_EEA`: use `AdmobConsentDebugGeography.OTHER`.

<!-- capgo-related-plugins:start -->
## Related Capgo Plugins

### Related & complementary Capgo plugins

- [`@capgo/capacitor-permissions`](https://github.com/Cap-go/capacitor-permissions) ([docs](https://capgo.app/docs/plugins/permissions/)) — Includes `trackingAuthorizationStatus()` and `requestTrackingAuthorization()` alongside full AdMob banner/interstitial/rewarded ad APIs. Use `capacitor-app-tracking-transparency` if you need iOS ATT without bundling Google Mobile Ads / AdMob SDK.
- [`@capgo/capacitor-app-tracking-transparency`](https://github.com/Cap-go/capacitor-app-tracking-transparency) ([docs](https://capgo.app/docs/plugins/app-tracking-transparency/)) — `capacitor-admob` bundles iOS ATT helpers (`trackingAuthorizationStatus`/`requestTrackingAuthorization`) alongside full AdMob ads; use `capacitor-app-tracking-transparency` for standalone ATT without AdMob.

<!-- capgo-related-plugins:end -->

<a id="api"></a>

## Capacitor AdMob plugin API

<docgen-index>

* [`start()`](#start)
* [`configure(...)`](#configure)
* [`configRequest(...)`](#configrequest)
* [`requestConsentInfo(...)`](#requestconsentinfo)
* [`showConsentForm()`](#showconsentform)
* [`showPrivacyOptionsForm()`](#showprivacyoptionsform)
* [`adCreate(...)`](#adcreate)
* [`adIsLoaded(...)`](#adisloaded)
* [`adLoad(...)`](#adload)
* [`adShow(...)`](#adshow)
* [`adHide(...)`](#adhide)
* [`feedAdCreate(...)`](#feedadcreate)
* [`feedAdDestroy(...)`](#feedaddestroy)
* [`feedAdLoad(...)`](#feedadload)
* [`feedAdIsLoaded(...)`](#feedadisloaded)
* [`feedAdUpdateBounds(...)`](#feedadupdatebounds)
* [`feedAdSetAutoRefresh(...)`](#feedadsetautorefresh)
* [`trackingAuthorizationStatus()`](#trackingauthorizationstatus)
* [`requestTrackingAuthorization()`](#requesttrackingauthorization)
* [`addListener(E, ...)`](#addlistenere-)
* [`getPluginVersion()`](#getpluginversion)
* [Interfaces](#interfaces)
* [Type Aliases](#type-aliases)
* [Enums](#enums)

</docgen-index>

<docgen-api>
<!--Update the source file JSDoc comments and rerun docgen to update the docs below-->

AdMob Plus Plugin interface for displaying Google AdMob ads in Capacitor apps.

### start()

```typescript
start() => Promise<void>
```

Initialize and start the AdMob SDK.

**Since:** 1.0.0

--------------------


### configure(...)

```typescript
configure(config: AdMobConfig) => Promise<void>
```

Configure AdMob settings.

| Param        | Type                                                | Description                       |
| ------------ | --------------------------------------------------- | --------------------------------- |
| **`config`** | <code><a href="#admobconfig">AdMobConfig</a></code> | - Configuration options for AdMob |

**Since:** 1.0.0

--------------------


### configRequest(...)

```typescript
configRequest(requestConfig: RequestConfig) => Promise<void>
```

Configure ad request settings.

| Param               | Type                                                    | Description                     |
| ------------------- | ------------------------------------------------------- | ------------------------------- |
| **`requestConfig`** | <code><a href="#requestconfig">RequestConfig</a></code> | - Request configuration options |

**Since:** 1.0.0

--------------------


### requestConsentInfo(...)

```typescript
requestConsentInfo(options?: AdmobConsentRequestOptions | undefined) => Promise<AdmobConsentInfo>
```

Request user consent information from Google's User Messaging Platform (UMP).

Call this after `start()` and before loading ads for users in the EEA/UK.

| Param         | Type                                                                              | Description                                                  |
| ------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| **`options`** | <code><a href="#admobconsentrequestoptions">AdmobConsentRequestOptions</a></code> | - Optional consent request options for debugging and tagging |

**Returns:** <code>Promise&lt;<a href="#admobconsentinfo">AdmobConsentInfo</a>&gt;</code>

**Since:** 8.2.0

--------------------


### showConsentForm()

```typescript
showConsentForm() => Promise<AdmobConsentInfo>
```

Shows the Google user consent form rendered from your GDPR message configuration.

**Returns:** <code>Promise&lt;<a href="#admobconsentinfo">AdmobConsentInfo</a>&gt;</code>

**Since:** 8.2.0

--------------------


### showPrivacyOptionsForm()

```typescript
showPrivacyOptionsForm() => Promise<void>
```

Shows the Google privacy options form rendered from your GDPR message configuration.

Use this when your privacy message requires an in-app entry point for users to manage choices.

**Since:** 8.2.0

--------------------


### adCreate(...)

```typescript
adCreate<O extends MobileAdOptions>(opts: O) => Promise<void>
```

Create a new ad instance.

| Param      | Type           | Description                                         |
| ---------- | -------------- | --------------------------------------------------- |
| **`opts`** | <code>O</code> | - Options for creating the ad, including ad unit ID |

**Since:** 1.0.0

--------------------


### adIsLoaded(...)

```typescript
adIsLoaded(opts: { id: number; }) => Promise<boolean>
```

Check if an ad is loaded and ready to be shown.

| Param      | Type                         | Description                   |
| ---------- | ---------------------------- | ----------------------------- |
| **`opts`** | <code>{ id: number; }</code> | - Object containing the ad ID |

**Returns:** <code>Promise&lt;boolean&gt;</code>

**Since:** 1.0.0

--------------------


### adLoad(...)

```typescript
adLoad(opts: { id: number; }) => Promise<void>
```

Load an ad.

| Param      | Type                         | Description                   |
| ---------- | ---------------------------- | ----------------------------- |
| **`opts`** | <code>{ id: number; }</code> | - Object containing the ad ID |

**Since:** 1.0.0

--------------------


### adShow(...)

```typescript
adShow(opts: { id: number; }) => Promise<void>
```

Show a loaded ad.

| Param      | Type                         | Description                   |
| ---------- | ---------------------------- | ----------------------------- |
| **`opts`** | <code>{ id: number; }</code> | - Object containing the ad ID |

**Since:** 1.0.0

--------------------


### adHide(...)

```typescript
adHide(opts: { id: number; }) => Promise<void>
```

Hide a currently displayed ad.

| Param      | Type                         | Description                   |
| ---------- | ---------------------------- | ----------------------------- |
| **`opts`** | <code>{ id: number; }</code> | - Object containing the ad ID |

**Since:** 1.0.0

--------------------


### feedAdCreate(...)

```typescript
feedAdCreate(opts: FeedAdCreateOptions) => Promise<{ id: number; }>
```

Create an in-feed ad slot (native overlay or inline banner overlay).

| Param      | Type                                                                | Description             |
| ---------- | ------------------------------------------------------------------- | ----------------------- |
| **`opts`** | <code><a href="#feedadcreateoptions">FeedAdCreateOptions</a></code> | - Feed ad configuration |

**Returns:** <code>Promise&lt;{ id: number; }&gt;</code>

**Since:** 8.3.0

--------------------


### feedAdDestroy(...)

```typescript
feedAdDestroy(opts: { id: number; }) => Promise<void>
```

Destroy a feed ad instance and remove its native overlay.

| Param      | Type                         | Description                        |
| ---------- | ---------------------------- | ---------------------------------- |
| **`opts`** | <code>{ id: number; }</code> | - Object containing the feed ad id |

**Since:** 8.3.0

--------------------


### feedAdLoad(...)

```typescript
feedAdLoad(opts: { id: number; }) => Promise<void>
```

Load or reload the feed ad. Listen for `feed.load` / `feed.loadfail` events.

| Param      | Type                         | Description                        |
| ---------- | ---------------------------- | ---------------------------------- |
| **`opts`** | <code>{ id: number; }</code> | - Object containing the feed ad id |

**Since:** 8.3.0

--------------------


### feedAdIsLoaded(...)

```typescript
feedAdIsLoaded(opts: { id: number; }) => Promise<boolean>
```

Whether the feed ad has finished loading.

| Param      | Type                         | Description                        |
| ---------- | ---------------------------- | ---------------------------------- |
| **`opts`** | <code>{ id: number; }</code> | - Object containing the feed ad id |

**Returns:** <code>Promise&lt;boolean&gt;</code>

**Since:** 8.3.0

--------------------


### feedAdUpdateBounds(...)

```typescript
feedAdUpdateBounds(opts: FeedAdBounds & { id: number; }) => Promise<void>
```

Position the native overlay over an HTML placeholder. Call on scroll, resize, and orientation changes.

| Param      | Type                                                                    | Description                                                    |
| ---------- | ----------------------------------------------------------------------- | -------------------------------------------------------------- |
| **`opts`** | <code><a href="#feedadbounds">FeedAdBounds</a> & { id: number; }</code> | - Feed ad id and bounds from `element.getBoundingClientRect()` |

**Since:** 8.3.0

--------------------


### feedAdSetAutoRefresh(...)

```typescript
feedAdSetAutoRefresh(opts: { id: number; autoRefreshMs: number | null; }) => Promise<void>
```

Enable or disable auto-refresh (minimum 30 seconds).

| Param      | Type                                                        | Description                                           |
| ---------- | ----------------------------------------------------------- | ----------------------------------------------------- |
| **`opts`** | <code>{ id: number; autoRefreshMs: number \| null; }</code> | - Feed ad id and interval in ms, or `null` to disable |

**Since:** 8.3.0

--------------------


### trackingAuthorizationStatus()

```typescript
trackingAuthorizationStatus() => Promise<{ status: TrackingAuthorizationStatus | false; }>
```

Get the current tracking authorization status (iOS only).

**Returns:** <code>Promise&lt;{ status: false | <a href="#trackingauthorizationstatus">TrackingAuthorizationStatus</a>; }&gt;</code>

**Since:** 1.0.0

--------------------


### requestTrackingAuthorization()

```typescript
requestTrackingAuthorization() => Promise<{ status: TrackingAuthorizationStatus | false; }>
```

Request tracking authorization from the user (iOS only).

**Returns:** <code>Promise&lt;{ status: false | <a href="#trackingauthorizationstatus">TrackingAuthorizationStatus</a>; }&gt;</code>

**Since:** 1.0.0

--------------------


### addListener(E, ...)

```typescript
addListener<E extends AdMobPlusEventName>(eventName: E, listenerFunc: (event: AdMobPlusEventPayloadMap[E]) => void) => Promise<PluginListenerHandle> & PluginListenerHandle
```

Add a listener for ad events.

| Param              | Type                                                         | Description                                  |
| ------------------ | ------------------------------------------------------------ | -------------------------------------------- |
| **`eventName`**    | <code>E</code>                                               | - The name of the event to listen for        |
| **`listenerFunc`** | <code>(event: AdMobPlusEventPayloadMap[E]) =&gt; void</code> | - The function to call when the event occurs |

**Returns:** <code>Promise&lt;<a href="#pluginlistenerhandle">PluginListenerHandle</a>&gt; & <a href="#pluginlistenerhandle">PluginListenerHandle</a></code>

**Since:** 1.0.0

--------------------


### getPluginVersion()

```typescript
getPluginVersion() => Promise<{ version: string; }>
```

Get the native Capacitor plugin version.

**Returns:** <code>Promise&lt;{ version: string; }&gt;</code>

**Since:** 1.0.0

--------------------


### Interfaces


#### PluginListenerHandle

| Prop         | Type                                      |
| ------------ | ----------------------------------------- |
| **`remove`** | <code>() =&gt; Promise&lt;void&gt;</code> |


### Type Aliases


#### AdMobConfig

Configuration options for AdMob.

<code>{ /** Whether the app should be muted */ appMuted?: boolean; /** The app volume (0.0 to 1.0) */ appVolume?: number; }</code>


#### RequestConfig

Configuration for ad requests.

<code>{ /** Maximum ad content rating */ maxAdContentRating?: <a href="#maxadcontentrating">MaxAdContentRating</a>; /** Whether to use the same app key */ sameAppKey?: boolean; /** Tag for child-directed treatment (true, false, or null for unspecified) */ tagForChildDirectedTreatment?: boolean | null; /** Tag for under age of consent (true, false, or null for unspecified) */ tagForUnderAgeOfConsent?: boolean | null; /** Array of test device IDs */ testDeviceIds?: string[]; }</code>


#### AdmobConsentInfo

Consent information returned by UMP.

<code>{ /** The consent status of the user. */ status: <a href="#admobconsentstatus">AdmobConsentStatus</a>; /** If true, a consent form is available. */ isConsentFormAvailable?: boolean; /** If true, an ad request can be made. */ canRequestAds: boolean; /** Privacy options requirement status of the user. */ privacyOptionsRequirementStatus: <a href="#privacyoptionsrequirementstatus">PrivacyOptionsRequirementStatus</a>; }</code>


#### AdmobConsentRequestOptions

Options for requesting UMP consent information.

<code>{ /** Sets the debug geography to test consent locally. */ debugGeography?: <a href="#admobconsentdebuggeography">AdmobConsentDebugGeography</a>; /** * Test device IDs to allow for consent debugging. * On iOS, the ID may change if you uninstall and reinstall the app. */ testDeviceIdentifiers?: string[]; /** * When true, tags the user as under the age of consent for UMP requests. * * @default false */ tagForUnderAgeOfConsent?: boolean; }</code>


#### MobileAdOptions

Base options for mobile ads.

<code>{ /** The ad unit ID from AdMob */ adUnitId: string; }</code>


#### FeedAdCreateOptions

Options for creating an in-feed ad instance.

Policy: AdMob counts native impressions and clicks only when assets render inside
{@link https://developers.google.com/admob/android/native/advanced | NativeAdView} /
GADNativeAdView with the AdChoices icon and an ad attribution badge. This plugin
overlays a compliant native view on your placeholder. Optional {@link FeedNativeAdAssets}
are returned on `feed.load` for layout sizing only, not for manual click forwarding.

<code>{ /** Native advanced or inline banner. */ format: <a href="#feedadformat">FeedAdFormat</a>; /** AdMob ad unit ID. */ adUnitId: string; /** Optional key echoed on feed events for your feed slot. */ positionKey?: string; /** * Auto-refresh interval in milliseconds. AdMob requires at least 30 seconds. * Omit or pass `null` to disable auto-refresh. */ autoRefreshMs?: number | null; /** Template colors when `format` is `native`. */ nativeStyle?: <a href="#feednativeadstyle">FeedNativeAdStyle</a>; }</code>


#### FeedAdFormat

In-feed ad format. Both use a native overlay aligned to an HTML placeholder.

<code>'native' | 'banner'</code>


#### FeedNativeAdStyle

Optional colors for the built-in native ad template (hex strings, e.g. `#ffffff`).

<code>{ backgroundColor?: string; headlineTextColor?: string; bodyTextColor?: string; ctaBackgroundColor?: string; ctaTextColor?: string; }</code>


#### FeedAdBounds

Bounds of the HTML placeholder, in CSS pixels relative to the WebView viewport.

<code>{ x: number; y: number; width: number; height: number; /** When false, the native overlay is hidden (e.g. off-screen while scrolling). */ visible: boolean; /** `window.devicePixelRatio` from the WebView. Defaults to 1 on web. */ density?: number; }</code>


#### AdMobPlusEventName

<code>(typeof AdMobPlusEvents)[keyof typeof AdMobPlusEvents]</code>


#### AdMobPlusEventPayloadMap

Maps each {@link <a href="#admobpluseventname">AdMobPlusEventName</a>} to the payload shape emitted from native code.

<code>{ [AdMobPlusEvents.AdClick]: <a href="#admobplusadidpayload">AdMobPlusAdIdPayload</a>; [AdMobPlusEvents.AdDismiss]: <a href="#admobplusadidpayload">AdMobPlusAdIdPayload</a>; [AdMobPlusEvents.AdImpression]: <a href="#admobplusadidpayload">AdMobPlusAdIdPayload</a>; [AdMobPlusEvents.AdLoad]: <a href="#admobplusadidpayload">AdMobPlusAdIdPayload</a>; [AdMobPlusEvents.AdLoadFail]: <a href="#admobplusadfailurepayload">AdMobPlusAdFailurePayload</a>; [AdMobPlusEvents.AdReward]: <a href="#admobplusadrewardpayload">AdMobPlusAdRewardPayload</a>; [AdMobPlusEvents.AdShow]: <a href="#admobplusadidpayload">AdMobPlusAdIdPayload</a>; [AdMobPlusEvents.AdShowFail]: <a href="#admobplusadfailurepayload">AdMobPlusAdFailurePayload</a>; [AdMobPlusEvents.BannerClick]: <a href="#admobplusadidpayload">AdMobPlusAdIdPayload</a>; [AdMobPlusEvents.BannerClose]: <a href="#admobplusadidpayload">AdMobPlusAdIdPayload</a>; [AdMobPlusEvents.BannerImpression]: <a href="#admobplusadidpayload">AdMobPlusAdIdPayload</a>; [AdMobPlusEvents.BannerLoad]: <a href="#admobplusadidpayload">AdMobPlusAdIdPayload</a>; [AdMobPlusEvents.BannerLoadFail]: <a href="#admobplusadfailurepayload">AdMobPlusAdFailurePayload</a>; [AdMobPlusEvents.BannerOpen]: <a href="#admobplusadidpayload">AdMobPlusAdIdPayload</a>; [AdMobPlusEvents.BannerSizeChange]: <a href="#admobplusadidpayload">AdMobPlusAdIdPayload</a>; [AdMobPlusEvents.InterstitialDismiss]: <a href="#admobplusadidpayload">AdMobPlusAdIdPayload</a>; [AdMobPlusEvents.InterstitialImpression]: <a href="#admobplusadidpayload">AdMobPlusAdIdPayload</a>; [AdMobPlusEvents.InterstitialLoad]: <a href="#admobplusadidpayload">AdMobPlusAdIdPayload</a>; [AdMobPlusEvents.InterstitialLoadFail]: <a href="#admobplusadfailurepayload">AdMobPlusAdFailurePayload</a>; [AdMobPlusEvents.InterstitialShow]: <a href="#admobplusadidpayload">AdMobPlusAdIdPayload</a>; [AdMobPlusEvents.InterstitialShowFail]: <a href="#admobplusadfailurepayload">AdMobPlusAdFailurePayload</a>; [AdMobPlusEvents.RewardedDismiss]: <a href="#admobplusadidpayload">AdMobPlusAdIdPayload</a>; [AdMobPlusEvents.RewardedImpression]: <a href="#admobplusadidpayload">AdMobPlusAdIdPayload</a>; [AdMobPlusEvents.RewardedInterstitialDismiss]: <a href="#admobplusadidpayload">AdMobPlusAdIdPayload</a>; [AdMobPlusEvents.RewardedInterstitialImpression]: <a href="#admobplusadidpayload">AdMobPlusAdIdPayload</a>; [AdMobPlusEvents.RewardedInterstitialLoad]: <a href="#admobplusadidpayload">AdMobPlusAdIdPayload</a>; [AdMobPlusEvents.RewardedInterstitialLoadFail]: <a href="#admobplusadfailurepayload">AdMobPlusAdFailurePayload</a>; [AdMobPlusEvents.RewardedInterstitialReward]: <a href="#admobplusadrewardpayload">AdMobPlusAdRewardPayload</a>; [AdMobPlusEvents.RewardedInterstitialShow]: <a href="#admobplusadidpayload">AdMobPlusAdIdPayload</a>; [AdMobPlusEvents.RewardedInterstitialShowFail]: <a href="#admobplusadfailurepayload">AdMobPlusAdFailurePayload</a>; [AdMobPlusEvents.RewardedLoad]: <a href="#admobplusadidpayload">AdMobPlusAdIdPayload</a>; [AdMobPlusEvents.RewardedLoadFail]: <a href="#admobplusadfailurepayload">AdMobPlusAdFailurePayload</a>; [AdMobPlusEvents.RewardedReward]: <a href="#admobplusadrewardpayload">AdMobPlusAdRewardPayload</a>; [AdMobPlusEvents.RewardedShow]: <a href="#admobplusadidpayload">AdMobPlusAdIdPayload</a>; [AdMobPlusEvents.RewardedShowFail]: <a href="#admobplusadfailurepayload">AdMobPlusAdFailurePayload</a>; [AdMobPlusEvents.FeedClick]: <a href="#admobplusfeedadidpayload">AdMobPlusFeedAdIdPayload</a>; [AdMobPlusEvents.FeedClose]: <a href="#admobplusfeedadidpayload">AdMobPlusFeedAdIdPayload</a>; [AdMobPlusEvents.FeedImpression]: <a href="#admobplusfeedadidpayload">AdMobPlusFeedAdIdPayload</a>; [AdMobPlusEvents.FeedLoad]: <a href="#admobplusfeedloadpayload">AdMobPlusFeedLoadPayload</a>; [AdMobPlusEvents.FeedLoadFail]: <a href="#admobplusadfailurepayload">AdMobPlusAdFailurePayload</a> & <a href="#admobplusfeedadidpayload">AdMobPlusFeedAdIdPayload</a>; [AdMobPlusEvents.FeedOpen]: <a href="#admobplusfeedadidpayload">AdMobPlusFeedAdIdPayload</a>; [AdMobPlusEvents.FeedRefresh]: <a href="#admobplusfeedadidpayload">AdMobPlusFeedAdIdPayload</a>; }</code>


#### AdMobPlusAdIdPayload

Regular ads use the native instance ID `adId` (legacy `id` on iOS). Mode B banners use `adId: 0` as a sentinel. Identify them by `surfaceId`.

<code>{ adId: number; id?: number; surfaceId?: string; }</code>


#### AdMobPlusAdFailurePayload

Load and fullscreen show failure payloads from native `LoadAdError` / `FullScreenContentError`.

<code><a href="#admobplusadidpayload">AdMobPlusAdIdPayload</a> & { code: number; message: string; /** Legacy iOS failure field; same string as `message` when present. */ error?: string; }</code>


#### AdMobPlusAdRewardPayload

Reward callbacks include the earned reward plus `adId`.

<code><a href="#admobplusadidpayload">AdMobPlusAdIdPayload</a> & { reward: { amount: number; type: string; }; }</code>


#### AdMobPlusFeedAdIdPayload

In-feed ad events use `feedAdId` (same numeric id as `feedAdCreate`).

<code>{ feedAdId: number; positionKey?: string; format?: 'native' | 'banner'; }</code>


#### AdMobPlusFeedLoadPayload

<code><a href="#admobplusfeedadidpayload">AdMobPlusFeedAdIdPayload</a> & { assets?: <a href="#record">Record</a>&lt;string, unknown&gt;; }</code>


#### Record

Construct a type with a set of properties K of type T

<code>{ [P in K]: T; }</code>


### Enums


#### MaxAdContentRating

| Members           | Value             | Description        |
| ----------------- | ----------------- | ------------------ |
| **`G`**           | <code>'G'</code>  | General Audiences  |
| **`MA`**          | <code>'MA'</code> | Mature Audiences   |
| **`PG`**          | <code>'PG'</code> | Parental Guidance  |
| **`T`**           | <code>'T'</code>  | Teen               |
| **`UNSPECIFIED`** | <code>''</code>   | Unspecified rating |


#### AdmobConsentStatus

| Members            | Value                       | Description                                                     |
| ------------------ | --------------------------- | --------------------------------------------------------------- |
| **`NOT_REQUIRED`** | <code>'NOT_REQUIRED'</code> | User consent not required.                                      |
| **`OBTAINED`**     | <code>'OBTAINED'</code>     | User consent already obtained.                                  |
| **`REQUIRED`**     | <code>'REQUIRED'</code>     | User consent required but not yet obtained.                     |
| **`UNKNOWN`**      | <code>'UNKNOWN'</code>      | Unknown consent status. Call requestConsentInfo() to update it. |


#### PrivacyOptionsRequirementStatus

| Members            | Value                       | Description                                    |
| ------------------ | --------------------------- | ---------------------------------------------- |
| **`NOT_REQUIRED`** | <code>'NOT_REQUIRED'</code> | Privacy options entry point is not required.   |
| **`REQUIRED`**     | <code>'REQUIRED'</code>     | Privacy options entry point is required.       |
| **`UNKNOWN`**      | <code>'UNKNOWN'</code>      | Privacy options requirement status is unknown. |


#### AdmobConsentDebugGeography

| Members        | Value          | Description                                                     |
| -------------- | -------------- | --------------------------------------------------------------- |
| **`DISABLED`** | <code>0</code> | Debug geography disabled.                                       |
| **`EEA`**      | <code>1</code> | Geography appears as in EEA for debug devices.                  |
| **`US`**       | <code>3</code> | Geography appears as in a regulated US state for debug devices. |
| **`OTHER`**    | <code>4</code> | Geography appears as OTHER for debug devices.                   |


#### TrackingAuthorizationStatus

| Members             | Value          | Description                                                |
| ------------------- | -------------- | ---------------------------------------------------------- |
| **`notDetermined`** | <code>0</code> | User has not yet received an authorization request         |
| **`restricted`**    | <code>1</code> | User restricted, device is unable to provide authorization |
| **`denied`**        | <code>2</code> | User denied authorization                                  |
| **`authorized`**    | <code>3</code> | User authorized access                                     |

</docgen-api>
