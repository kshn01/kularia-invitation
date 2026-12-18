/**
 * Privacy-first, provider-agnostic analytics facade for the static wedding invitation.
 *
 * Design principles:
 * - Strict TypeScript event contract (compile-time validated event names and payloads).
 * - PII sanitization: strips personalization query parameters (?to, ?guest, ?name)
 *   before dispatching URLs to external analytics providers.
 * - Zero external dependencies; graceful no-op when unconfigured or suppressed by privacy signals.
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

export interface AnalyticsEventMap {
  page_view: {
    page_location: string;
    page_path: string;
    page_title: string;
    is_personalized: boolean;
    personalization_param: PersonalizationParam;
    utm_source?: string;
    utm_medium?: string;
    utm_campaign?: string;
  };
  section_view: {
    section_id: SectionId;
    section_order: number;
  };
  nav_click: {
    target_section: string;
    source: 'navbar';
  };
  hero_scroll_cue: {
    trigger: 'click' | 'swipe';
  };
  hero_crest_tap: {
    reduced_motion: boolean;
  };
  blessing_tap: {
    source: 'footer_button';
  };
  invite_share: {
    method: ShareMethod;
  };
  music_play: {
    trigger: 'button' | 'media_session';
  };
  music_pause: {
    trigger: MusicTrigger;
  };
  music_milestone: {
    milestone_pct: 25 | 50 | 75 | 100;
  };
  music_error: {
    code?: number;
  };
  outbound_click: {
    target: OutboundTarget;
    label?: string;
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

let isInitialized = false;
const umamiQueue: Array<() => void> = [];
let umamiFlushBound = false;

function dispatchUmami(task: () => void): void {
  if (window.umami && typeof window.umami.track === 'function') {
    task();
    return;
  }

  const umamiScript = document.querySelector<HTMLScriptElement>(
    'script[data-website-id]',
  );
  if (!umamiScript) return;

  if (umamiQueue.length < 25) {
    umamiQueue.push(task);
  }

  if (!umamiFlushBound) {
    umamiFlushBound = true;
    umamiScript.addEventListener(
      'load',
      () => {
        while (umamiQueue.length > 0) {
          const next = umamiQueue.shift();
          next?.();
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
  return nav.globalPrivacyControl === true || navigator.doNotTrack === '1';
}

function isDebugEnabled(): boolean {
  if (import.meta.env.PUBLIC_ANALYTICS_DEBUG === 'true') return true;
  try {
    return (
      typeof window !== 'undefined' &&
      window.localStorage.getItem('analytics_debug') === '1'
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
  is_personalized: boolean;
  personalization_param: PersonalizationParam;
} {
  const params = new URLSearchParams(search);
  for (const key of PERSONALIZATION_ORDER) {
    const val = params.get(key);
    if (val && val.replace(/[_+]+/g, ' ').trim().length > 0) {
      return {
        is_personalized: true,
        personalization_param: key,
      };
    }
  }
  return {
    is_personalized: false,
    personalization_param: 'none',
  };
}

function getUtmContext(search: string): {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
} {
  const params = new URLSearchParams(search);
  const utm_source = params.get('utm_source')?.trim() || undefined;
  const utm_medium = params.get('utm_medium')?.trim() || undefined;
  const utm_campaign = params.get('utm_campaign')?.trim() || undefined;

  return {
    ...(utm_source ? { utm_source } : {}),
    ...(utm_medium ? { utm_medium } : {}),
    ...(utm_campaign ? { utm_campaign } : {}),
  };
}

function compactPayload<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      result[key] = value;
    }
  }
  return result;
}

/**
 * Dispatches a strongly typed analytics event to configured providers.
 */
export function trackEvent<E extends AnalyticsEventName>(
  eventName: E,
  params: AnalyticsEventMap[E],
): void {
  if (isAnalyticsSuppressed()) return;

  const payload = compactPayload(params as Record<string, unknown>);

  if (isDebugEnabled()) {
    console.debug('[analytics]', eventName, payload);
  }

  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, payload);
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

function initSectionFunnel(): void {
  if (!('IntersectionObserver' in window)) return;

  const sections = Array.from(
    document.querySelectorAll<HTMLElement>('[data-analytics-section]'),
  );
  if (sections.length === 0) return;

  const seen = new Set<string>();

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        const sectionId = el.dataset.analyticsSection as SectionId | undefined;
        if (!sectionId || seen.has(sectionId)) continue;

        seen.add(sectionId);
        observer.unobserve(el);

        const order = Number(el.dataset.analyticsOrder) || 0;
        trackEvent('section_view', {
          section_id: sectionId,
          section_order: order,
        });
      }
    },
    // Low threshold ensures tall sections on mobile viewports still trigger reliably
    { threshold: 0.08, rootMargin: '0px 0px -10% 0px' },
  );

  for (const section of sections) {
    observer.observe(section);
  }
}

function initClickDelegation(): void {
  document.addEventListener('click', (event) => {
    const target = event.target as Element | null;
    const trigger = target?.closest<HTMLElement>('[data-analytics-event]');
    if (!trigger) return;

    const eventName = trigger.dataset.analyticsEvent;
    if (eventName === 'nav_click') {
      const targetSection = trigger.dataset.analyticsTarget || '';
      trackEvent('nav_click', {
        target_section: targetSection,
        source: 'navbar',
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
}

/**
 * Bootstraps initial sanitized pageview, single-page section funnel, and delegated link tracking.
 * Safe to call multiple times; executes once per page load.
 */
export function initAnalytics(): void {
  if (typeof window === 'undefined' || isInitialized) return;
  isInitialized = true;

  trackPageView();
  initSectionFunnel();
  initClickDelegation();
}
