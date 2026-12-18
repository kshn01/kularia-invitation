# डिजिटल विवाह निमंत्रण

Astro 7, Tailwind CSS v4 और GitHub Pages (`withastro/action@v6`) पर आधारित **राजस्थानी शाही शैली (प्राथमिक हिन्दी)** विवाह पत्रिका।

## संरचना एवं UX सिद्धांत

- **संतुलित एकल-पृष्ठ पठन प्रवाह ([`index.astro`](src/pages/index.astro))**: स्वागत, अभिमंत्रण पत्रिका, मांगलिक कार्यक्रम सारणी, पारिवारिक विवरण, तथा आमंत्रण स्थल व संपर्क सूत्र। `?to=guest` पैरामीटर द्वारा व्यक्तिगत स्वागत प्रदर्शित किया जा सकता है।
- **सार्वभौमिक रिस्पॉन्सिव डिज़ाइन**: मोबाइल, टैबलेट, डेस्कटॉप और सभी ब्राउज़र ज़ूम स्तरों के लिए सहज लेआउट व पठनीय देवनागरी टाइपोग्राफी।

## विवरण व तिथियाँ अपडेट करना

निमंत्रण की सामग्री, कार्यक्रम और संपर्क विवरण [`src/data/wedding.ts`](src/data/wedding.ts) में अपडेट किए जा सकते हैं।

## Analytics Setup & Privacy

Site traffic, reading funnel, and interaction telemetry are handled by [`src/lib/analytics.ts`](src/lib/analytics.ts) and loaded conditionally in [`src/layouts/BaseLayout.astro`](src/layouts/BaseLayout.astro).

- **PII sanitization**: Personalization query parameters (`?to=`, `?guest=`, `?name=`) are stripped before sending `page_location` / `page_path` to external providers; only boolean `is_personalized` and `personalization_param` metadata are recorded.
- **Privacy signals**: Honors `navigator.globalPrivacyControl` and `navigator.doNotTrack === '1'` before injecting third-party scripts or sending events.
- **Providers supported**:
  - **Google Analytics 4**: Set `PUBLIC_GA_MEASUREMENT_ID` (e.g. `G-XXXXXXXXXX`)
  - **Umami**: Set `PUBLIC_UMAMI_WEBSITE_ID` (and optional `PUBLIC_UMAMI_SCRIPT_URL`)
  - **Cloudflare Web Analytics**: Set `PUBLIC_CF_ANALYTICS_TOKEN` (pageviews/Web Vitals only)
- **Local / GitHub Pages configuration**: Copy `.env.example` to `.env` for local testing (`PUBLIC_ANALYTICS_DEBUG=true` logs events to `console.debug`), and add the corresponding variables in **GitHub Repository Settings → Secrets and variables → Actions → Variables** for [`deploy.yml`](.github/workflows/deploy.yml).
- **GA4 Infrastructure as Code (IaC)**: Custom dimensions, custom metrics, key events, and 14-month data retention are defined declaratively in [`analytics/ga4-config.json`](analytics/ga4-config.json) and reconciled via [`analytics/apply-ga4-config.mjs`](analytics/apply-ga4-config.mjs) and [`.github/workflows/ga4-iac.yml`](.github/workflows/ga4-iac.yml). See [`analytics/README.md`](analytics/README.md) for usage.
