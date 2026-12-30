import { NativeViewController, type NativeViewPlacement } from '@capgo/capacitor-native-surface';

import { ensureAdMobStarted } from './plugin-instance';

/**
 * Supported AdMob banner size presets for {@link AdMobBannerSurface}.
 */
export type AdMobBannerSurfaceSize =
  'ADAPTIVE_BANNER' | 'BANNER' | 'LARGE_BANNER' | 'MEDIUM_RECTANGLE' | 'FULL_BANNER' | 'LEADERBOARD';

/**
 * Options for mounting an OMID-compliant in-feed AdMob banner via `@capgo/capacitor-native-surface` Mode B.
 */
export interface AdMobBannerSurfaceOptions {
  /** AdMob banner ad unit ID. */
  adId: string;
  /**
   * Banner size preset.
   *
   * @default 'ADAPTIVE_BANNER'
   */
  adSize?: AdMobBannerSurfaceSize;
  /** Request non-personalized ads (`npa=1`). */
  npa?: boolean;
  /** Use Google's official test banner ad unit ID during development. */
  isTesting?: boolean;
  /**
   * Enclosing overflow scroll container (`overflow-y: auto`) for iOS `same-layer` embedding
   * and viewport clipping.
   */
  scrollContainer?: HTMLElement | null;
  /**
   * Mode B native view placement strategy.
   *
   * @default 'same-layer'
   */
  placement?: NativeViewPlacement;
  /** Optional custom surface identifier. */
  surfaceId?: string;
}

/**
 * OMID-compliant in-feed AdMob banner host backed by `@capgo/capacitor-native-surface` Mode B.
 *
 * Mounts a real native Google Mobile Ads `BannerView` / `AdView` synchronized with a DOM
 * placeholder element (`same-layer` by default) so ads scroll natively inside feeds, respect
 * CSS clipping, and sit cleanly behind sticky headers and modals without offscreen pixel capture.
 */
export class AdMobBannerSurface {
  public readonly surfaceId: string;
  private readonly controller: NativeViewController;

  constructor(element: HTMLElement, options: AdMobBannerSurfaceOptions) {
    const providerOptions: Record<string, string> = {
      adId: options.adId,
      adSize: options.adSize ?? 'ADAPTIVE_BANNER',
    };

    if (options.npa !== undefined) {
      providerOptions.npa = options.npa ? '1' : '0';
    }
    if (options.isTesting !== undefined) {
      providerOptions.isTesting = options.isTesting ? 'true' : 'false';
    }

    const rect = element.getBoundingClientRect();
    if (rect.width > 0) {
      providerOptions.width = String(Math.round(rect.width));
    }

    this.controller = new NativeViewController(element, {
      surfaceId: options.surfaceId,
      viewType: 'admob-banner',
      placement: options.placement ?? 'same-layer',
      scrollContainer: options.scrollContainer,
      options: providerOptions,
    });
    this.surfaceId = this.controller.surfaceId;
  }

  /**
   * Ensure AdMob is initialized and mount the real native banner view onto the DOM placeholder.
   */
  public async mount(): Promise<NativeViewPlacement> {
    await ensureAdMobStarted();
    return this.controller.mount();
  }

  /**
   * Toggle banner visibility (for example, while a modal dialog covers the feed) without destroying ad state.
   */
  public async setVisible(visible: boolean): Promise<void> {
    await this.controller.setVisible(visible);
  }

  /**
   * Re-synchronize the native banner geometry and clipping bounds with the DOM placeholder.
   */
  public async syncGeometry(): Promise<void> {
    await this.controller.syncGeometry();
  }

  /**
   * Unmount and destroy the native banner view and detach DOM observers.
   */
  public async unmount(): Promise<void> {
    await this.controller.unmount();
  }
}
