/**
 * Privacy-first, provider-agnostic analytics & telemetry facade.
 *
 * Capabilities:
 * - Strict TypeScript event contract (GA4 <= 40-char names/keys, <= 100-char string values)
 * - PII sanitization for personalization query params (?to, ?guest, ?name)
 * - Single-page funnel tracking (sections, ceremony days, family branches, scroll depth)
 * - Active engagement timer & beaconed session summary
 * - Core Web Vitals (LCP, CLS, INP, FCP, TTFB) via native PerformanceObserver
 * - Sanitized JS runtime error telemetry
 */

export type SectionId =
  | 'hero'
  | 'patrika'
  | 'karyakram'
  | 'swajan'
  | 'sthal'
  | 'footer';

export type PersonalizationParam = 'to' | 'guest' | 'name' | 'none';
export type ShareMethod = 'web_share' | 'clipboard' | 'whatsapp_fallback';
export type OutboundTarget =
  | 'venue_map'
  | 'barat_map'
  | 'firm_website'
  | 'phone_call';
export type MusicTrigger = 'button' | 'media_session' | 'background';
export type EntrySourceHint =
  | 'whatsapp'
  | 'instagram'
  | 'facebook'
  | 'telegram'
  | 'browser';
export type ViewportTier = 'mobile' | 'tablet' | 'desktop';
export type WebVitalName = 'LCP' | 'CLS' | 'FCP' | 'TTFB' | 'INP';
export type WebVitalRating = 'good' | 'needs_improvement' | 'poor';

export interface UserProperties {
  entry_source_hint: EntrySourceHint;
  viewport_tier: ViewportTier;
  connection_type: string;
  reduced_motion_pref: string;
}

export interface AnalyticsEventMap {
  page_view: {
    page_location: string;
    page_path: string;
    page_title: string;
    is_personalized: string;
    personalization_param: PersonalizationParam;
    utm_source?: string;
    utm_medium?: string;
    utm_campaign?: string;
  };
  section_view: {
    section_id: SectionId;
    section_order: number;
    time_to_section_sec: number;
  };
  ceremony_day_view: {
    day_key: string;
  };
  family_branch_view: {
    branch_id: string;
  };
  scroll_depth: {
    scroll_pct: 25 | 50 | 75 | 90 | 100;
  };
  engaged_milestone: {
    engaged_seconds: 10 | 30 | 60 | 120;
  };
  session_summary: {
    active_seconds: number;
    max_scroll_pct: number;
    sections_viewed_count: number;
    transport_type: 'beacon';
  };
  nav_click: {
    target_section: string;
    source: 'navbar' | 'skip_link';
  };
  hero_scroll_cue: {
    trigger: 'click' | 'swipe';
  };
  hero_crest_tap: {
    reduced_motion_pref: string;
    tap_count: number;
  };
  countdown_state: {
    countdown_state: 'active' | 'expired';
  };
  blessing_tap: {
    source: 'footer_button';
    tap_count: number;
  };
  footer_auto_petals: {
    section_id: 'footer';
  };
  invite_share: {
    method: ShareMethod;
  };
  invite_share_cancel: {
    method: 'web_share';
  };
  music_play: {
    trigger: 'button' | 'media_session';
    play_count: number;
  };
  music_pause: {
    trigger: MusicTrigger;
    played_seconds: number;
  };
  music_milestone: {
    milestone_pct: 25 | 50 | 75 | 100;
  };
  music_error: {
    error_code?: number;
  };
  outbound_click: {
    target: OutboundTarget;
    label?: string;
  };
  copy_content: {
    section_id: string;
    selection_length: number;
  };
  print_intent: {
    max_scroll_pct: number;
  };
  web_vital: {
    metric_name: WebVitalName;
    metric_value: number;
    metric_rating: WebVitalRating;
  };
  js_error: {
    error_source: 'window_error' | 'unhandled_rejection';
    error_message: string;
  };
}

export type AnalyticsEventName = keyof AnalyticsEventMap;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    umami?: {
      track: (
        eventOrMapper:
          | string
          | ((props: Record<string, unknown>) => Record<string, unknown>),
        data?: Record<string, unknown>,
      ) => void;
    };
  }
}

const PII_QUERY_PARAMS = new Set(['to', 'guest', 'name']);
const PERSONALIZATION_ORDER: ReadonlyArray<Exclude<PersonalizationParam, 'none'>> = [
  'to',
  'guest',
  'name',
];
const SCROLL_MILESTONES: ReadonlyArray<25 | 50 | 75 | 90 | 100> = [
  25, 50, 75, 90, 100,
];
const ENGAGEMENT_MILESTONES: ReadonlyArray<10 | 30 | 60 | 120> = [
  10, 30, 60, 120,
];

let isInitialized = false;
const umamiQueue: Array<() => void> = [];
let umamiFlushBound = false;
const pageStartMs = typeof performance !== 'undefined' ? performance.now() : 0;
let maxScrollPct = 0;
let activeSeconds = 0;
const seenSections = new Set<string>();

function dispatchUmami(task: () => void): void {
  if (window.umami && typeof window.umami.track === 'function') {
    task();
    return;
  }

  const umamiScript = document.querySelector<HTMLScriptElement>(
    'script[data-website-id]',
  );
  if (!umamiScript) return;

  if (umamiQueue.length < 30) {
    umamiQueue.push(task);
  }

  if (!umamiFlushBound) {
    umamiFlushBound = true;
    umamiScript.addEventListener(
      'load',
      () => {
        while (umamiQueue.length > 0) {
          umamiQueue.shift()?.();
        }
      },
      { once: true },
    );
  }
}

export function isAnalyticsSuppressed(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return true;
  }
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  return nav.globalPrivacyControl === true;
}

function isDebugEnabled(): boolean {
  if (import.meta.env.PUBLIC_ANALYTICS_DEBUG === 'true') return true;
  try {
    return (
      typeof window !== 'undefined' &&
      (window.location.search.includes('debug_analytics=1') ||
        window.localStorage.getItem('analytics_debug') === '1')
    );
  } catch {
    return false;
  }
}

/**
 * Strips guest-identifying query parameters while preserving attribution parameters (e.g. UTM).
 */
export function sanitizeUrl(rawHref: string): {
  page_location: string;
  page_path: string;
} {
  const url = new URL(rawHref);
  for (const key of Array.from(url.searchParams.keys())) {
    if (PII_QUERY_PARAMS.has(key.toLowerCase())) {
      url.searchParams.delete(key);
    }
  }
  const page_path = `${url.pathname}${url.search}`;
  return {
    page_location: `${url.origin}${page_path}`,
    page_path,
  };
}

export function getPersonalizationContext(search: string): {
  is_personalized: string;
  personalization_param: PersonalizationParam;
} {
  const params = new URLSearchParams(search);
  for (const key of PERSONALIZATION_ORDER) {
    const val = params.get(key);
    if (val && val.replace(/[_+]+/g, ' ').trim().length > 0) {
      return {
        is_personalized: 'true',
        personalization_param: key,
      };
    }
  }
  return {
    is_personalized: 'false',
    personalization_param: 'none',
  };
}

function getUtmContext(search: string): {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
} {
  const params = new URLSearchParams(search);
  const utm_source = params.get('utm_source')?.trim().slice(0, 100) || undefined;
  const utm_medium = params.get('utm_medium')?.trim().slice(0, 100) || undefined;
  const utm_campaign =
    params.get('utm_campaign')?.trim().slice(0, 100) || undefined;

  return {
    ...(utm_source ? { utm_source } : {}),
    ...(utm_medium ? { utm_medium } : {}),
    ...(utm_campaign ? { utm_campaign } : {}),
  };
}

function detectEntrySourceHint(): EntrySourceHint {
  const ua = navigator.userAgent || '';
  if (/WhatsApp/i.test(ua)) return 'whatsapp';
  if (/Instagram/i.test(ua)) return 'instagram';
  if (/FBAN|FBAV|Facebook/i.test(ua)) return 'facebook';
  if (/Telegram/i.test(ua)) return 'telegram';
  return 'browser';
}

function detectViewportTier(): ViewportTier {
  const w = window.innerWidth;
  if (w < 640) return 'mobile';
  if (w < 1024) return 'tablet';
  return 'desktop';
}

function detectConnectionType(): string {
  const nav = navigator as Navigator & {
    connection?: { effectiveType?: string };
  };
  return nav.connection?.effectiveType || 'unknown';
}

function sanitizeErrorMessage(raw: string): string {
  return raw
    .replace(/https?:\/\/\S+/g, '[url]')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 90);
}

function compactPayload<T extends Record<string, unknown>>(
  obj: T,
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      result[key] = typeof value === 'string' ? value.slice(0, 100) : value;
    }
  }
  return result;
}

function setUserProperties(): void {
  if (isAnalyticsSuppressed()) return;
  const props: UserProperties = {
    entry_source_hint: detectEntrySourceHint(),
    viewport_tier: detectViewportTier(),
    connection_type: detectConnectionType(),
    reduced_motion_pref: window.matchMedia('(prefers-reduced-motion: reduce)')
      .matches
      ? 'true'
      : 'false',
  };

  if (isDebugEnabled()) {
    console.debug('[analytics] user_properties', props);
  }

  if (typeof window.gtag === 'function') {
    window.gtag('set', 'user_properties', props);
  }
}

/**
 * Dispatches a strongly typed analytics event to configured providers.
 */
export function trackEvent<E extends AnalyticsEventName>(
  eventName: E,
  params: AnalyticsEventMap[E],
): void {
  const debug = isDebugEnabled();
  const suppressed = isAnalyticsSuppressed();
  const payload = compactPayload(params as Record<string, unknown>);

  if (debug) {
    console.debug(
      suppressed ? '[analytics:suppressed-gpc]' : '[analytics]',
      eventName,
      payload,
    );
  }

  if (suppressed) return;

  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, debug ? { ...payload, debug_mode: true } : payload);
  }

  if (
    window.umami?.track ||
    document.querySelector('script[data-website-id]')
  ) {
    dispatchUmami(() => {
      if (!window.umami?.track) return;
      if (eventName === 'page_view') {
        const pv = payload as AnalyticsEventMap['page_view'];
        window.umami.track((defaults) => ({
          ...defaults,
          url: pv.page_path,
          title: pv.page_title,
          data: {
            is_personalized: pv.is_personalized,
            personalization_param: pv.personalization_param,
          },
        }));
      } else {
        window.umami.track(eventName, payload);
      }
    });
  }
}

export function trackPageView(): void {
  if (typeof window === 'undefined') return;
  const { page_location, page_path } = sanitizeUrl(window.location.href);
  const personalization = getPersonalizationContext(window.location.search);
  const utm = getUtmContext(window.location.search);

  trackEvent('page_view', {
    page_location,
    page_path,
    page_title: document.title,
    ...personalization,
    ...utm,
  });
}

function initElementVisibilityTracking(): void {
  if (!('IntersectionObserver' in window)) return;

  // 1. Primary reading funnel sections
  const sections = Array.from(
    document.querySelectorAll<HTMLElement>('[data-analytics-section]'),
  );
  if (sections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          const sectionId = el.dataset.analyticsSection as
            | SectionId
            | undefined;
          if (!sectionId || seenSections.has(sectionId)) continue;

          seenSections.add(sectionId);
          sectionObserver.unobserve(el);

          const order = Number(el.dataset.analyticsOrder) || 0;
          const elapsedSec = Math.round(
            (performance.now() - pageStartMs) / 1000,
          );
          trackEvent('section_view', {
            section_id: sectionId,
            section_order: order,
            time_to_section_sec: Math.max(0, elapsedSec),
          });
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -10% 0px' },
    );

    for (const section of sections) {
      sectionObserver.observe(section);
    }
  }

  // 2. Granular sub-items (ceremony days & family branches)
  const subItems = Array.from(
    document.querySelectorAll<HTMLElement>(
      '[data-analytics-day], [data-analytics-branch]',
    ),
  );
  if (subItems.length > 0) {
    const seenSubItems = new Set<string>();
    const subObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          const dayKey = el.dataset.analyticsDay;
          const branchId = el.dataset.analyticsBranch;
          const key = dayKey ? `day:${dayKey}` : `branch:${branchId}`;
          if ((!dayKey && !branchId) || seenSubItems.has(key)) continue;

          seenSubItems.add(key);
          subObserver.unobserve(el);

          if (dayKey) {
            trackEvent('ceremony_day_view', { day_key: dayKey });
          } else if (branchId) {
            trackEvent('family_branch_view', { branch_id: branchId });
          }
        }
      },
      { threshold: 0.25 },
    );

    for (const item of subItems) {
      subObserver.observe(item);
    }
  }
}

function initScrollDepthTracking(): void {
  const fired = new Set<number>();
  let ticking = false;

  const measure = () => {
    ticking = false;
    const scrollable =
      document.documentElement.scrollHeight - window.innerHeight;
    const pct =
      scrollable > 0
        ? Math.min(100, Math.round((window.scrollY / scrollable) * 100))
        : 100;
    if (pct > maxScrollPct) {
      maxScrollPct = pct;
    }
    for (const milestone of SCROLL_MILESTONES) {
      if (pct >= milestone && !fired.has(milestone)) {
        fired.add(milestone);
        trackEvent('scroll_depth', { scroll_pct: milestone });
      }
    }
  };

  measure();
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(measure);
      }
    },
    { passive: true },
  );
}

function initEngagementAndLifecycleTracking(): void {
  const firedMilestones = new Set<number>();
  let summarySent = false;

  const tick = () => {
    if (document.hidden) return;
    activeSeconds += 1;
    for (const milestone of ENGAGEMENT_MILESTONES) {
      if (activeSeconds >= milestone && !firedMilestones.has(milestone)) {
        firedMilestones.add(milestone);
        trackEvent('engaged_milestone', { engaged_seconds: milestone });
      }
    }
  };

  let intervalId: number | undefined = window.setInterval(tick, 1000);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (intervalId !== undefined) {
        window.clearInterval(intervalId);
        intervalId = undefined;
      }
    } else if (intervalId === undefined) {
      intervalId = window.setInterval(tick, 1000);
    }
  });

  window.addEventListener('pagehide', () => {
    if (intervalId !== undefined) {
      window.clearInterval(intervalId);
      intervalId = undefined;
    }
    if (summarySent) return;
    summarySent = true;

    trackEvent('session_summary', {
      active_seconds: activeSeconds,
      max_scroll_pct: maxScrollPct,
      sections_viewed_count: seenSections.size,
      transport_type: 'beacon',
    });
  });
}

function initUxSignalTracking(): void {
  // Delegated click tracking for navbar, skip-link, and outbound links
  document.addEventListener('click', (event) => {
    const target = event.target as Element | null;
    const trigger = target?.closest<HTMLElement>('[data-analytics-event]');
    if (!trigger) return;

    const eventName = trigger.dataset.analyticsEvent;
    if (eventName === 'nav_click') {
      const targetSection = trigger.dataset.analyticsTarget || '';
      const source =
        trigger.dataset.analyticsSource === 'skip_link'
          ? 'skip_link'
          : 'navbar';
      trackEvent('nav_click', {
        target_section: targetSection,
        source,
      });
    } else if (eventName === 'outbound_click') {
      const outboundTarget = trigger.dataset.analyticsTarget as
        | OutboundTarget
        | undefined;
      if (!outboundTarget) return;
      const label = trigger.dataset.analyticsLabel;
      trackEvent('outbound_click', {
        target: outboundTarget,
        ...(label ? { label } : {}),
      });
    }
  });

  // Text copy intent (captures section and length only — zero copied PII text)
  document.addEventListener('copy', () => {
    const sel = window.getSelection();
    const len = sel ? sel.toString().trim().length : 0;
    if (len === 0) return;

    const anchorEl =
      sel?.anchorNode instanceof Element
        ? sel.anchorNode
        : sel?.anchorNode?.parentElement;
    const sectionEl = anchorEl?.closest<HTMLElement>('[data-analytics-section]');
    const sectionId = sectionEl?.dataset.analyticsSection || 'unknown';

    trackEvent('copy_content', {
      section_id: sectionId,
      selection_length: len,
    });
  });

  // Print / Save-as-PDF intent
  window.addEventListener('beforeprint', () => {
    trackEvent('print_intent', { max_scroll_pct: maxScrollPct });
  });
}

function rateVital(
  name: WebVitalName,
  value: number,
): WebVitalRating {
  if (name === 'CLS') {
    return value <= 0.1 ? 'good' : value <= 0.25 ? 'needs_improvement' : 'poor';
  }
  if (name === 'LCP') {
    return value <= 2500 ? 'good' : value <= 4000 ? 'needs_improvement' : 'poor';
  }
  if (name === 'INP') {
    return value <= 200 ? 'good' : value <= 500 ? 'needs_improvement' : 'poor';
  }
  if (name === 'FCP') {
    return value <= 1800 ? 'good' : value <= 3000 ? 'needs_improvement' : 'poor';
  }
  return value <= 800 ? 'good' : value <= 1800 ? 'needs_improvement' : 'poor';
}

function initWebVitalsTracking(): void {
  if (typeof PerformanceObserver === 'undefined') return;

  const reported = new Set<WebVitalName>();
  let latestLcp = 0;
  let clsScore = 0;
  let worstInp = 0;

  const emitVital = (name: WebVitalName, rawVal: number) => {
    if (reported.has(name)) return;
    reported.add(name);
    const metric_value =
      name === 'CLS' ? Number(rawVal.toFixed(3)) : Math.round(rawVal);
    trackEvent('web_vital', {
      metric_name: name,
      metric_value,
      metric_rating: rateVital(name, metric_value),
    });
  };

  // TTFB from Navigation Timing
  try {
    const nav = performance.getEntriesByType('navigation')[0] as
      | PerformanceNavigationTiming
      | undefined;
    if (nav && nav.responseStart > 0) {
      emitVital('TTFB', nav.responseStart);
    }
  } catch {
    // Ignore unsupported navigation entries
  }

  // FCP
  try {
    const fcpObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.name === 'first-contentful-paint') {
          emitVital('FCP', entry.startTime);
          fcpObserver.disconnect();
        }
      }
    });
    fcpObserver.observe({ type: 'paint', buffered: true });
  } catch {
    // Ignore unsupported paint observer
  }

  // LCP
  try {
    const lcpObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const last = entries[entries.length - 1];
      if (last) latestLcp = last.startTime;
    });
    lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
  } catch {
    // Ignore unsupported LCP observer
  }

  // CLS
  try {
    const clsObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as Array<
        PerformanceEntry & { hadRecentInput?: boolean; value?: number }
      >) {
        if (!entry.hadRecentInput && typeof entry.value === 'number') {
          clsScore += entry.value;
        }
      }
    });
    clsObserver.observe({ type: 'layout-shift', buffered: true });
  } catch {
    // Ignore unsupported CLS observer
  }

  // INP (approximate max interaction duration)
  try {
    const inpObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as Array<
        PerformanceEntry & { interactionId?: number }
      >) {
        if (entry.interactionId && entry.duration > worstInp) {
          worstInp = entry.duration;
        }
      }
    });
    inpObserver.observe({
      type: 'event',
      buffered: true,
      durationThreshold: 40,
    } as PerformanceObserverInit);
  } catch {
    // Ignore unsupported event timing observer
  }

  const flushEndVitals = () => {
    if (latestLcp > 0) emitVital('LCP', latestLcp);
    if (clsScore > 0 || !reported.has('CLS')) emitVital('CLS', clsScore);
    if (worstInp > 0) emitVital('INP', worstInp);
  };

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) flushEndVitals();
  });
  window.addEventListener('pagehide', flushEndVitals);
}

function initErrorTracking(): void {
  let errorCount = 0;
  const maxErrors = 3;

  window.addEventListener('error', (event) => {
    if (errorCount >= maxErrors) return;
    errorCount += 1;
    const msg = sanitizeErrorMessage(event.message || 'Unknown error');
    trackEvent('js_error', {
      error_source: 'window_error',
      error_message: msg || 'Unknown error',
    });
  });

  window.addEventListener('unhandledrejection', (event) => {
    if (errorCount >= maxErrors) return;
    errorCount += 1;
    const reason =
      event.reason instanceof Error
        ? event.reason.message
        : String(event.reason || 'Unhandled rejection');
    trackEvent('js_error', {
      error_source: 'unhandled_rejection',
      error_message: sanitizeErrorMessage(reason) || 'Unhandled rejection',
    });
  });
}

/**
 * Bootstraps all telemetry modules once per page load.
 */
export function initAnalytics(): void {
  if (typeof window === 'undefined' || isInitialized) return;
  isInitialized = true;

  setUserProperties();
  trackPageView();
  initElementVisibilityTracking();
  initScrollDepthTracking();
  initEngagementAndLifecycleTracking();
  initUxSignalTracking();
  initWebVitalsTracking();
  initErrorTracking();
}
