import type { Plugin, PluginListenerHandle } from '@capacitor/core';

/**
 * Capacitor iBeacon Plugin - Proximity detection and beacon region monitoring.
 *
 * @since 1.0.0
 */
export interface CapacitorIbeaconPlugin extends Plugin {
  /**
   * Start monitoring for a beacon region. Triggers events when entering/exiting the region.
   *
   * @param options - Region to monitor
   * @returns Promise that resolves when monitoring starts
   * @throws Error if monitoring fails to start
   * @since 1.0.0
   * @example
   * ```typescript
   * await CapacitorIbeacon.startMonitoringForRegion({
   *   identifier: 'MyBeaconRegion',
   *   uuid: 'B9407F30-F5F8-466E-AFF9-25556B57FE6D'
   * });
   * ```
   */
  startMonitoringForRegion(options: BeaconRegion): Promise<void>;

  /**
   * Stop monitoring for a beacon region.
   *
   * @param options - Region to stop monitoring
   * @returns Promise that resolves when monitoring stops
   * @throws Error if stopping monitoring fails
   * @since 1.0.0
   * @example
   * ```typescript
   * await CapacitorIbeacon.stopMonitoringForRegion({
   *   identifier: 'MyBeaconRegion',
   *   uuid: 'B9407F30-F5F8-466E-AFF9-25556B57FE6D'
   * });
   * ```
   */
  stopMonitoringForRegion(options: BeaconRegion): Promise<void>;

  /**
   * Start ranging beacons in a region. Provides continuous distance updates.
   *
   * iOS: ranging only produces measurements while the app process is running, and iOS suspends it
   * shortly after it leaves the foreground - background ranging is not supported by the platform.
   * A region monitored with `enableAutomaticRanging: true` already ranges itself while occupied and
   * the app is in the foreground, and a background crossing gets a short burst instead. This call is
   * tracked separately from that automatic behaviour, so a region exit never cancels ranging you
   * asked for, and it works for regions that did not ask for automatic ranging or are not monitored
   * at all.
   *
   * @param options - Region to range beacons in
   * @returns Promise that resolves when ranging starts
   * @throws Error if ranging fails to start
   * @since 1.0.0
   * @example
   * ```typescript
   * await CapacitorIbeacon.startRangingBeaconsInRegion({
   *   identifier: 'MyBeaconRegion',
   *   uuid: 'B9407F30-F5F8-466E-AFF9-25556B57FE6D'
   * });
   * ```
   */
  startRangingBeaconsInRegion(options: BeaconRegion): Promise<void>;

  /**
   * Stop ranging beacons in a region.
   *
   * @param options - Region to stop ranging beacons in
   * @returns Promise that resolves when ranging stops
   * @throws Error if stopping ranging fails
   * @since 1.0.0
   * @example
   * ```typescript
   * await CapacitorIbeacon.stopRangingBeaconsInRegion({
   *   identifier: 'MyBeaconRegion',
   *   uuid: 'B9407F30-F5F8-466E-AFF9-25556B57FE6D'
   * });
   * ```
   */
  stopRangingBeaconsInRegion(options: BeaconRegion): Promise<void>;

  /**
   * Start advertising the device as an iBeacon (iOS only).
   *
   * @param options - Beacon advertising parameters
   * @returns Promise that resolves when advertising starts
   * @throws Error if advertising fails to start or on Android
   * @since 1.0.0
   * @platform iOS
   * @example
   * ```typescript
   * await CapacitorIbeacon.startAdvertising({
   *   uuid: 'B9407F30-F5F8-466E-AFF9-25556B57FE6D',
   *   major: 1,
   *   minor: 2,
   *   identifier: 'MyBeacon'
   * });
   * ```
   */
  startAdvertising(options: BeaconAdvertisingOptions): Promise<void>;

  /**
   * Stop advertising the device as an iBeacon (iOS only).
   *
   * @returns Promise that resolves when advertising stops
   * @throws Error if stopping advertising fails
   * @since 1.0.0
   * @platform iOS
   * @example
   * ```typescript
   * await CapacitorIbeacon.stopAdvertising();
   * ```
   */
  stopAdvertising(): Promise<void>;

  /**
   * Request "When In Use" location authorization (required for ranging/monitoring).
   *
   * @returns Promise that resolves with authorization status
   * @throws Error if request fails
   * @since 1.0.0
   * @example
   * ```typescript
   * const { status } = await CapacitorIbeacon.requestWhenInUseAuthorization();
   * console.log('Authorization status:', status);
   * ```
   */
  requestWhenInUseAuthorization(): Promise<{ status: string }>;

  /**
   * Request "Always" location authorization (required for background monitoring).
   *
   * iOS 18+: this also takes the CLServiceSession that iOS requires in order to use an "always"
   * grant - an app holding the grant but no session receives no monitoring events while it is not
   * in-use. Call it once from the foreground when the user opts into background monitoring; the
   * plugin re-takes the session on every later launch, background relaunches included, for as long
   * as the grant lasts. Should the user withdraw it, the plugin stops taking a session rather than
   * raising a prompt of its own at launch - asking again is this method's job, and the user's.
   *
   * @returns Promise that resolves with authorization status
   * @throws Error if request fails
   * @since 1.0.0
   * @example
   * ```typescript
   * const { status } = await CapacitorIbeacon.requestAlwaysAuthorization();
   * console.log('Authorization status:', status);
   * ```
   */
  requestAlwaysAuthorization(): Promise<{ status: string }>;

  /**
   * Get current location authorization status.
   *
   * On iOS the status is one of `not_determined`, `restricted`, `denied`,
   * `authorized_when_in_use`, `authorized_always` or `authorized_reduced_accuracy`.
   *
   * `authorized_reduced_accuracy` means location was granted but Precise Location is off, which iOS
   * treats as beacons being unavailable - monitoring and ranging report nothing at all. It is
   * reported in place of whichever grant is held, `authorized_always` or `authorized_when_in_use`,
   * since neither can see a beacon without it. Only the user can change it, in
   * Settings > (your app) > Location > Precise Location.
   *
   * @returns Promise that resolves with authorization status
   * @throws Error if getting status fails
   * @since 1.0.0
   * @example
   * ```typescript
   * const { status } = await CapacitorIbeacon.getAuthorizationStatus();
   * console.log('Current status:', status);
   * ```
   */
  getAuthorizationStatus(): Promise<{ status: string }>;

  /**
   * Check if Bluetooth is enabled on the device.
   *
   * iOS: reports whether *this app* can currently use Bluetooth, and never prompts. iOS exposes no
   * way to read the radio without first holding Bluetooth permission, and beacon monitoring does not
   * need that permission at all - so this resolves to `false` until something has asked for it, which
   * only `startAdvertising` does. Do not gate monitoring or ranging on it; `getAuthorizationStatus`
   * reports the permission those actually depend on.
   *
   * @returns Promise that resolves with Bluetooth state
   * @throws Error if checking state fails
   * @since 1.0.0
   * @example
   * ```typescript
   * const { enabled } = await CapacitorIbeacon.isBluetoothEnabled();
   * if (!enabled) {
   *   console.log('Please enable Bluetooth');
   * }
   * ```
   */
  isBluetoothEnabled(): Promise<{ enabled: boolean }>;

  /**
   * Check if ranging is available on the device.
   *
   * @returns Promise that resolves with availability status
   * @throws Error if checking availability fails
   * @since 1.0.0
   * @example
   * ```typescript
   * const { available } = await CapacitorIbeacon.isRangingAvailable();
   * if (available) {
   *   console.log('Ranging is supported');
   * }
   * ```
   */
  isRangingAvailable(): Promise<{ available: boolean }>;

  /**
   * Enable ARMA filtering for distance calculations (Android only).
   *
   * Chooses which of AltBeacon's RSSI filters smooths the readings a distance is computed from:
   * `true` selects the ARMA (auto-regressive moving average) filter, `false` restores the running
   * average, which is the library default.
   *
   * Takes effect for beacons first seen after the call. The filter is created per beacon when that
   * beacon is first ranged, so anything already in range keeps the filter it started with.
   *
   * @param options - ARMA filter configuration
   * @returns Promise that resolves when filter is configured
   * @throws Error if configuration fails
   * @since 1.0.0
   * @platform Android
   * @example
   * ```typescript
   * await CapacitorIbeacon.enableARMAFilter({
   *   enabled: true
   * });
   * ```
   */
  enableARMAFilter(options: { enabled: boolean }): Promise<void>;

  /**
   * Get the native Capacitor plugin version.
   *
   * @returns Promise that resolves with the plugin version
   * @throws Error if getting the version fails
   * @since 1.0.0
   * @example
   * ```typescript
   * const { version } = await CapacitorIbeacon.getPluginVersion();
   * console.log('Plugin version:', version);
   * ```
   */
  getPluginVersion(): Promise<{ version: string }>;

  /**
   * Enable or disable background beacon scanning mode (Android only).
   * This enables a foreground service for reliable background beacon detection.
   * Must be called after requesting "Always" location authorization.
   *
   * @param options - Background mode configuration
   * @returns Promise that resolves when background mode is configured
   * @throws Error if configuration fails
   * @since 8.0.9
   * @platform Android
   * @example
   * ```typescript
   * // Enable background mode for beacon scanning
   * await CapacitorIbeacon.enableBackgroundMode({ enabled: true });
   *
   * // Disable background mode
   * await CapacitorIbeacon.enableBackgroundMode({ enabled: false });
   * ```
   */
  enableBackgroundMode(options: { enabled: boolean }): Promise<void>;

  /**
   * Configure background scan periods (Android only).
   * Controls how often and how long the device scans for beacons when in background.
   *
   * @param options - Scan period configuration in milliseconds
   * @returns Promise that resolves when scan periods are configured
   * @throws Error if configuration fails
   * @since 8.0.9
   * @platform Android
   * @example
   * ```typescript
   * // Set background scan to 10 seconds every 30 seconds
   * await CapacitorIbeacon.setBackgroundScanPeriod({
   *   scanPeriod: 10000,        // 10 seconds of scanning
   *   betweenScanPeriod: 30000  // 30 seconds between scans
   * });
   * ```
   */
  setBackgroundScanPeriod(options: BackgroundScanPeriodOptions): Promise<void>;

  /**
   * Set the wording of the Android foreground-service notification (Android only).
   *
   * Android 8+ shows a permanent notification for as long as background scanning runs, and gives no
   * way to hide it. This sets what it says, from wherever your translations already live - it is the
   * only way to localize it, since the plugin's own defaults are English strings describing beacons.
   *
   * Every key is optional and independent: omit one to leave that string unchanged, or pass `null`
   * to reset it to the plugin default. Calling this while scanning updates the visible notification
   * immediately - so it can follow app state - and calling it beforehand sets what the service will
   * show when it starts.
   *
   * `channelName` and `channelDescription` are the exception to "immediately": Android applies them
   * when the notification channel is next created or updated, so a change reaches users on the next
   * start of the service rather than on this call.
   *
   * @param options - The strings to change
   * @returns Promise that resolves when the content has been set
   * @throws Error if setting the content fails
   * @since 8.2.0
   * @platform Android
   * @example
   * ```typescript
   * // Localized by the app, before scanning starts
   * await CapacitorIbeacon.setNotificationContent({
   *   title: t('checkin.notification.title'),
   *   text: t('checkin.notification.text'),
   * });
   *
   * // ...and later, reflecting live state - only the subtitle changes
   * await CapacitorIbeacon.setNotificationContent({
   *   text: t('checkin.since', { time: '08:14' }),
   * });
   * ```
   */
  setNotificationContent(options: NotificationContentOptions): Promise<void>;

  /**
   * Listen for beacon ranging events.
   *
   * @param eventName - The event name ('didRangeBeacons')
   * @param listenerFunc - Callback function that receives beacon data
   * @returns Promise that resolves with a PluginListenerHandle
   * @since 1.0.0
   * @example
   * ```typescript
   * const listener = await CapacitorIbeacon.addListener('didRangeBeacons', (data) => {
   *   console.log('Beacons:', data.beacons);
   * });
   * // Remove listener when done
   * await listener.remove();
   * ```
   */
  addListener(
    eventName: 'didRangeBeacons',
    listenerFunc: (data: RangingEventData) => void,
  ): Promise<PluginListenerHandle>;

  /**
   * Listen for region enter events.
   *
   * @param eventName - The event name ('didEnterRegion')
   * @param listenerFunc - Callback function that receives region data
   * @returns Promise that resolves with a PluginListenerHandle
   * @since 1.0.0
   * @example
   * ```typescript
   * const listener = await CapacitorIbeacon.addListener('didEnterRegion', (data) => {
   *   console.log('Entered region:', data.region.identifier);
   * });
   * ```
   */
  addListener(
    eventName: 'didEnterRegion',
    listenerFunc: (data: { region: BeaconRegion }) => void,
  ): Promise<PluginListenerHandle>;

  /**
   * Listen for region exit events.
   *
   * @param eventName - The event name ('didExitRegion')
   * @param listenerFunc - Callback function that receives region data
   * @returns Promise that resolves with a PluginListenerHandle
   * @since 1.0.0
   * @example
   * ```typescript
   * const listener = await CapacitorIbeacon.addListener('didExitRegion', (data) => {
   *   console.log('Exited region:', data.region.identifier);
   * });
   * ```
   */
  addListener(
    eventName: 'didExitRegion',
    listenerFunc: (data: { region: BeaconRegion }) => void,
  ): Promise<PluginListenerHandle>;

  /**
   * Listen for region state determination events.
   *
   * @param eventName - The event name ('didDetermineStateForRegion')
   * @param listenerFunc - Callback function that receives region and state data
   * @returns Promise that resolves with a PluginListenerHandle
   * @since 1.0.0
   * @example
   * ```typescript
   * const listener = await CapacitorIbeacon.addListener('didDetermineStateForRegion', (data) => {
   *   console.log('Region state:', data.state, 'for', data.region.identifier);
   * });
   * ```
   */
  addListener(
    eventName: 'didDetermineStateForRegion',
    listenerFunc: (data: MonitoringEventData) => void,
  ): Promise<PluginListenerHandle>;

  /**
   * Listen for monitoring failure events.
   *
   * @param eventName - The event name ('monitoringDidFailForRegion')
   * @param listenerFunc - Callback function that receives error data
   * @returns Promise that resolves with a PluginListenerHandle
   * @since 1.0.0
   * @example
   * ```typescript
   * const listener = await CapacitorIbeacon.addListener('monitoringDidFailForRegion', (data) => {
   *   console.error('Monitoring failed:', data.error);
   * });
   * ```
   */
  addListener(
    eventName: 'monitoringDidFailForRegion',
    listenerFunc: (data: { region: BeaconRegion; error: string }) => void,
  ): Promise<PluginListenerHandle>;

  /**
   * Remove all listeners for this plugin.
   *
   * @returns Promise that resolves when all listeners are removed
   * @since 1.0.0
   * @example
   * ```typescript
   * await CapacitorIbeacon.removeAllListeners();
   * ```
   */
  removeAllListeners(): Promise<void>;
}

/**
 * Beacon region definition for monitoring and ranging.
 */
export interface BeaconRegion {
  /**
   * Unique identifier for this region.
   */
  identifier: string;

  /**
   * UUID of the beacon(s) to detect.
   *
   * Accepted in any case. Reported back in upper case, on both platforms.
   */
  uuid: string;

  /**
   * Major value for filtering (optional).
   */
  major?: number;

  /**
   * Minor value for filtering (optional).
   */
  minor?: number;

  /**
   * Enable Android background mode for this monitoring/ranging call.
   * When true, the plugin will keep scanning in background using a foreground service.
   */
  enableBackgroundMode?: boolean;

  /**
   * Range this region automatically while it is occupied (iOS only). Defaults to `false`.
   *
   * When enabled, entering the region starts ranging it and leaving stops it, so `didRangeBeacons`
   * arrives for as long as the user is inside with the app in the foreground; a crossing delivered
   * in the background gets a single short burst instead. See the README section "Ranging is a
   * foreground feature on iOS".
   *
   * Off by default because it is not free. Monitoring is handed to the OS and costs almost nothing;
   * ranging is a continuous Bluetooth scan that this app drives, and Apple's guidance is to prefer
   * monitoring and to range only while the measurements are needed. Turn this on if you actually
   * read `didRangeBeacons` - if all you need is enter and exit, leaving it off saves the radio.
   *
   * Independent of `startRangingBeaconsInRegion`, which always does what it is told: an exit will
   * not cancel ranging you asked for explicitly, and turning this off will not cancel it either.
   *
   * @platform iOS
   */
  enableAutomaticRanging?: boolean;
}

/**
 * Background scan period configuration options (Android only).
 *
 * Both default to what the plugin already applies, so passing one of them does not silently move
 * the other. The two together are a battery setting as much as a detection one: the scan runs for
 * `scanPeriod` out of every `scanPeriod + betweenScanPeriod`, so the defaults below put the
 * Bluetooth radio on for a quarter of the time, about 15 minutes an hour, for as long as background
 * monitoring is enabled. Shortening the gap raises that in proportion - a 5 second gap is two
 * thirds of the clock - and lengthening it costs entry latency rather than exits, which are decided
 * by an exit period measured in wall-clock time since a beacon was last seen.
 */
export interface BackgroundScanPeriodOptions {
  /**
   * Duration of each scan period in milliseconds.
   * Default: 10000 (10 seconds)
   */
  scanPeriod?: number;

  /**
   * Duration between scan periods in milliseconds.
   * Default: 30000 (30 seconds)
   */
  betweenScanPeriod?: number;
}

/**
 * Wording of the Android foreground-service notification (Android only).
 *
 * Each field is optional and independent: omitting one leaves that string as it is, and passing
 * `null` resets it to the plugin default.
 */
export interface NotificationContentOptions {
  /**
   * Notification title - the bold first line in the notification shade.
   */
  title?: string | null;

  /**
   * Notification body - the second line, under the title.
   */
  text?: string | null;

  /**
   * Name of the notification channel, shown in Android's notification settings and in the controls
   * revealed by long-pressing the notification. Applied when the channel is next created or
   * updated, not on the call itself.
   */
  channelName?: string | null;

  /**
   * Description of the notification channel, shown on that channel's own settings page. Applied
   * when the channel is next created or updated, not on the call itself.
   */
  channelDescription?: string | null;
}

/**
 * Beacon advertising options for transmitting as an iBeacon (iOS only).
 */
export interface BeaconAdvertisingOptions {
  /**
   * UUID to advertise.
   */
  uuid: string;

  /**
   * Major value (0-65535).
   */
  major: number;

  /**
   * Minor value (0-65535).
   */
  minor: number;

  /**
   * Identifier for the advertising beacon.
   */
  identifier: string;

  /**
   * Measured power (RSSI at 1 meter). Optional, defaults to -59.
   */
  measuredPower?: number;
}

/**
 * Detected beacon information.
 */
export interface Beacon {
  /**
   * Beacon UUID, in upper case on both platforms.
   */
  uuid: string;

  /**
   * Major value.
   */
  major: number;

  /**
   * Minor value.
   */
  minor: number;

  /**
   * RSSI (Received Signal Strength Indicator).
   */
  rssi: number;

  /**
   * Proximity: 'immediate', 'near', 'far', or 'unknown'.
   */
  proximity: 'immediate' | 'near' | 'far' | 'unknown';

  /**
   * Estimated distance in meters.
   */
  accuracy: number;
}

/**
 * Event data when beacons are ranged.
 */
export interface RangingEventData {
  /**
   * Region that was ranged.
   */
  region: BeaconRegion;

  /**
   * Array of detected beacons.
   */
  beacons: Beacon[];
}

/**
 * Event data when entering or exiting a region.
 */
export interface MonitoringEventData {
  /**
   * Region that triggered the event.
   */
  region: BeaconRegion;

  /**
   * Event state: 'enter' or 'exit'.
   */
  state: 'enter' | 'exit';
}
