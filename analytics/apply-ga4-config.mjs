#!/usr/bin/env node
/**
 * Idempotent GA4 Infrastructure-as-Code (IaC) Reconciler
 * Uses Google Analytics Admin API v1beta with zero external npm dependencies.
 *
 * Usage:
 *   node analytics/apply-ga4-config.mjs --validate
 *   node analytics/apply-ga4-config.mjs --dry-run
 *   node analytics/apply-ga4-config.mjs
 *
 * Environment variables for remote plan/apply:
 *   GA4_PROPERTY_ID           Numeric GA4 Property ID (Admin -> Property details)
 *   GA4_SERVICE_ACCOUNT_JSON  Raw JSON string (or file path) of a Google Service Account
 *                             with Editor role on the GA4 property
 *   GOOGLE_ACCESS_TOKEN       Optional pre-minted OAuth2 Bearer token (overrides SA JSON)
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONFIG_PATH = path.join(__dirname, 'ga4-config.json');
const ANALYTICS_TS_PATH = path.resolve(__dirname, '../src/lib/analytics.ts');
const ADMIN_API_BASE = 'https://analyticsadmin.googleapis.com/v1beta';

const GA4_LIMITS = {
  maxNameLength: 40,
  maxEventDimensions: 50,
  maxUserDimensions: 25,
  maxEventMetrics: 50,
  maxKeyEvents: 30,
};

const VALID_RETENTION = new Set([
  'TWO_MONTHS',
  'FOURTEEN_MONTHS',
  'TWENTY_SIX_MONTHS',
  'THIRTY_EIGHT_MONTHS',
  'FIFTY_MONTHS',
]);
const VALID_UNITS = new Set([
  'STANDARD',
  'CURRENCY',
  'FEET',
  'METERS',
  'MILES',
  'KILOMETERS',
  'MILLISECONDS',
  'SECONDS',
  'MINUTES',
  'HOURS',
]);
const VALID_COUNTING = new Set(['ONCE_PER_EVENT', 'ONCE_PER_SESSION']);

function parseArgs(argv) {
  const flags = new Set(argv.slice(2));
  return {
    validateOnly: flags.has('--validate'),
    dryRun: flags.has('--dry-run'),
  };
}

function loadConfig() {
  const raw = fs.readFileSync(CONFIG_PATH, 'utf8');
  return JSON.parse(raw);
}

export function validateConfig(config) {
  const errors = [];
  const seenParams = new Set();

  const dims = config.customDimensions || [];
  const metrics = config.customMetrics || [];
  const keyEvents = config.keyEvents || [];

  const userDims = dims.filter((d) => d.scope === 'USER');
  const eventDims = dims.filter((d) => d.scope === 'EVENT');

  if (userDims.length > GA4_LIMITS.maxUserDimensions) {
    errors.push(
      `User-scoped dimensions (${userDims.length}) exceed GA4 limit (${GA4_LIMITS.maxUserDimensions})`,
    );
  }
  if (eventDims.length > GA4_LIMITS.maxEventDimensions) {
    errors.push(
      `Event-scoped dimensions (${eventDims.length}) exceed GA4 limit (${GA4_LIMITS.maxEventDimensions})`,
    );
  }
  if (metrics.length > GA4_LIMITS.maxEventMetrics) {
    errors.push(
      `Custom metrics (${metrics.length}) exceed GA4 limit (${GA4_LIMITS.maxEventMetrics})`,
    );
  }
  if (keyEvents.length > GA4_LIMITS.maxKeyEvents) {
    errors.push(
      `Key events (${keyEvents.length}) exceed GA4 limit (${GA4_LIMITS.maxKeyEvents})`,
    );
  }

  for (const dim of dims) {
    if (!dim.parameterName || dim.parameterName.length > GA4_LIMITS.maxNameLength) {
      errors.push(`Invalid dimension parameterName: ${dim.parameterName}`);
    }
    if (!['EVENT', 'USER', 'ITEM'].includes(dim.scope)) {
      errors.push(`Invalid scope "${dim.scope}" on dimension ${dim.parameterName}`);
    }
    if (seenParams.has(dim.parameterName)) {
      errors.push(`Duplicate parameterName across dimensions: ${dim.parameterName}`);
    }
    seenParams.add(dim.parameterName);
  }

  for (const metric of metrics) {
    if (!metric.parameterName || metric.parameterName.length > GA4_LIMITS.maxNameLength) {
      errors.push(`Invalid metric parameterName: ${metric.parameterName}`);
    }
    if (!VALID_UNITS.has(metric.measurementUnit)) {
      errors.push(
        `Invalid measurementUnit "${metric.measurementUnit}" on metric ${metric.parameterName}`,
      );
    }
    if (seenParams.has(metric.parameterName)) {
      errors.push(
        `Parameter "${metric.parameterName}" conflicts with an existing dimension or metric`,
      );
    }
    seenParams.add(metric.parameterName);
  }

  const seenEvents = new Set();
  for (const ke of keyEvents) {
    if (!ke.eventName || ke.eventName.length > GA4_LIMITS.maxNameLength) {
      errors.push(`Invalid key event name: ${ke.eventName}`);
    }
    if (!VALID_COUNTING.has(ke.countingMethod)) {
      errors.push(`Invalid countingMethod "${ke.countingMethod}" on ${ke.eventName}`);
    }
    if (seenEvents.has(ke.eventName)) {
      errors.push(`Duplicate key event: ${ke.eventName}`);
    }
    seenEvents.add(ke.eventName);
  }

  const ret = config.dataRetention;
  if (ret) {
    if (!VALID_RETENTION.has(ret.eventDataRetention)) {
      errors.push(`Invalid eventDataRetention: ${ret.eventDataRetention}`);
    }
    if (!VALID_RETENTION.has(ret.userDataRetention)) {
      errors.push(`Invalid userDataRetention: ${ret.userDataRetention}`);
    }
  }

  if (fs.existsSync(ANALYTICS_TS_PATH)) {
    const tsSource = fs.readFileSync(ANALYTICS_TS_PATH, 'utf8');
    for (const param of seenParams) {
      if (!new RegExp(`\\b${param}\\b`).test(tsSource)) {
        errors.push(`Parameter "${param}" in ga4-config.json is not defined in src/lib/analytics.ts`);
      }
    }
    for (const eventName of seenEvents) {
      if (!new RegExp(`\\b${eventName}\\b`).test(tsSource)) {
        errors.push(`Key event "${eventName}" in ga4-config.json is not defined in src/lib/analytics.ts`);
      }
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    counts: {
      userDimensions: userDims.length,
      eventDimensions: eventDims.length,
      customMetrics: metrics.length,
      keyEvents: keyEvents.length,
    },
  };
}

function base64Url(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

async function getAccessToken() {
  if (process.env.GOOGLE_ACCESS_TOKEN) {
    return process.env.GOOGLE_ACCESS_TOKEN.trim();
  }

  const saInput = process.env.GA4_SERVICE_ACCOUNT_JSON?.trim();
  if (!saInput) {
    throw new Error(
      'Missing credentials: set GOOGLE_ACCESS_TOKEN or GA4_SERVICE_ACCOUNT_JSON',
    );
  }

  const saJson = saInput.startsWith('{')
    ? JSON.parse(saInput)
    : JSON.parse(fs.readFileSync(saInput, 'utf8'));

  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = base64Url(
    JSON.stringify({
      iss: saJson.client_email,
      scope: 'https://www.googleapis.com/auth/analytics.edit',
      aud: 'https://oauth2.googleapis.com/token',
      exp: now + 3600,
      iat: now,
    }),
  );

  const signInput = `${header}.${claim}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signInput);
  const signature = base64Url(signer.sign(saJson.private_key));
  const jwt = `${signInput}.${signature}`;

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
  });

  if (!tokenRes.ok) {
    throw new Error(`OAuth token exchange failed (${tokenRes.status}): ${await tokenRes.text()}`);
  }
  const tokenData = await tokenRes.json();
  return tokenData.access_token;
}

async function apiRequest(token, method, endpoint, body) {
  const res = await fetch(`${ADMIN_API_BASE}/${endpoint}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  if (!res.ok) {
    throw new Error(`GA4 Admin API ${method} ${endpoint} failed (${res.status}): ${await res.text()}`);
  }
  return res.json();
}

async function listAll(token, endpoint, collectionKey) {
  const items = [];
  let pageToken = '';
  do {
    const sep = endpoint.includes('?') ? '&' : '?';
    const url = pageToken
      ? `${endpoint}${sep}pageSize=200&pageToken=${encodeURIComponent(pageToken)}`
      : `${endpoint}${sep}pageSize=200`;
    const data = await apiRequest(token, 'GET', url);
    if (Array.isArray(data[collectionKey])) {
      items.push(...data[collectionKey]);
    }
    pageToken = data.nextPageToken || '';
  } while (pageToken);
  return items;
}

async function reconcileDataRetention(token, propertyId, desired, dryRun) {
  if (!desired) return;
  const endpoint = `properties/${propertyId}/dataRetentionSettings`;
  const current = await apiRequest(token, 'GET', endpoint);

  const changed =
    current.eventDataRetention !== desired.eventDataRetention ||
    current.userDataRetention !== desired.userDataRetention ||
    Boolean(current.resetUserDataOnNewActivity) !==
      Boolean(desired.resetUserDataOnNewActivity);

  if (!changed) {
    console.log('= dataRetentionSettings (unchanged)');
    return;
  }

  console.log(
    `~ dataRetentionSettings: ${current.eventDataRetention}/${current.userDataRetention} -> ${desired.eventDataRetention}/${desired.userDataRetention}`,
  );
  if (!dryRun) {
    await apiRequest(
      token,
      'PATCH',
      `${endpoint}?updateMask=eventDataRetention,userDataRetention,resetUserDataOnNewActivity`,
      desired,
    );
  }
}

async function reconcileCustomDimensions(token, propertyId, desiredDims, dryRun) {
  const existing = await listAll(
    token,
    `properties/${propertyId}/customDimensions`,
    'customDimensions',
  );
  const byKey = new Map(existing.map((d) => [`${d.scope}:${d.parameterName}`, d]));

  for (const dim of desiredDims) {
    const current = byKey.get(`${dim.scope}:${dim.parameterName}`);
    if (!current) {
      console.log(`+ customDimension [${dim.scope}] ${dim.parameterName} ("${dim.displayName}")`);
      if (!dryRun) {
        await apiRequest(token, 'POST', `properties/${propertyId}/customDimensions`, dim);
      }
      continue;
    }

    const needsUpdate =
      current.displayName !== dim.displayName ||
      (current.description || '') !== (dim.description || '');

    if (!needsUpdate) {
      console.log(`= customDimension [${dim.scope}] ${dim.parameterName}`);
      continue;
    }

    console.log(`~ customDimension [${dim.scope}] ${dim.parameterName}`);
    if (!dryRun) {
      await apiRequest(
        token,
        'PATCH',
        `${current.name}?updateMask=displayName,description`,
        {
          displayName: dim.displayName,
          description: dim.description,
        },
      );
    }
  }
}

async function reconcileCustomMetrics(token, propertyId, desiredMetrics, dryRun) {
  const existing = await listAll(
    token,
    `properties/${propertyId}/customMetrics`,
    'customMetrics',
  );
  const byParam = new Map(existing.map((m) => [m.parameterName, m]));

  for (const metric of desiredMetrics) {
    const current = byParam.get(metric.parameterName);
    if (!current) {
      console.log(`+ customMetric ${metric.parameterName} (${metric.measurementUnit})`);
      if (!dryRun) {
        await apiRequest(token, 'POST', `properties/${propertyId}/customMetrics`, metric);
      }
      continue;
    }

    const needsUpdate =
      current.displayName !== metric.displayName ||
      (current.description || '') !== (metric.description || '') ||
      current.measurementUnit !== metric.measurementUnit;

    if (!needsUpdate) {
      console.log(`= customMetric ${metric.parameterName}`);
      continue;
    }

    console.log(`~ customMetric ${metric.parameterName}`);
    if (!dryRun) {
      await apiRequest(
        token,
        'PATCH',
        `${current.name}?updateMask=displayName,description,measurementUnit`,
        {
          displayName: metric.displayName,
          description: metric.description,
          measurementUnit: metric.measurementUnit,
        },
      );
    }
  }
}

async function reconcileKeyEvents(token, propertyId, desiredKeyEvents, dryRun) {
  const existing = await listAll(
    token,
    `properties/${propertyId}/keyEvents`,
    'keyEvents',
  );
  const byName = new Map(existing.map((k) => [k.eventName, k]));

  for (const ke of desiredKeyEvents) {
    const current = byName.get(ke.eventName);
    if (!current) {
      console.log(`+ keyEvent ${ke.eventName} (${ke.countingMethod})`);
      if (!dryRun) {
        await apiRequest(token, 'POST', `properties/${propertyId}/keyEvents`, ke);
      }
      continue;
    }

    if (current.countingMethod === ke.countingMethod) {
      console.log(`= keyEvent ${ke.eventName}`);
      continue;
    }

    console.log(
      `~ keyEvent ${ke.eventName}: ${current.countingMethod} -> ${ke.countingMethod}`,
    );
    if (!dryRun) {
      await apiRequest(
        token,
        'PATCH',
        `${current.name}?updateMask=countingMethod`,
        { countingMethod: ke.countingMethod },
      );
    }
  }
}

async function main() {
  const { validateOnly, dryRun } = parseArgs(process.argv);
  const config = loadConfig();
  const validation = validateConfig(config);

  if (!validation.ok) {
    console.error('GA4 IaC schema validation failed:');
    for (const err of validation.errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `GA4 IaC validation passed: ${validation.counts.userDimensions} user dims, ${validation.counts.eventDimensions} event dims, ${validation.counts.customMetrics} metrics, ${validation.counts.keyEvents} key events.`,
  );

  if (validateOnly) return;

  const propertyId = process.env.GA4_PROPERTY_ID?.trim();
  if (!propertyId) {
    throw new Error('GA4_PROPERTY_ID is required for plan/apply');
  }

  console.log(
    `${dryRun ? '[DRY RUN] Planning' : 'Applying'} GA4 configuration for property ${propertyId}...`,
  );

  const token = await getAccessToken();
  await reconcileDataRetention(token, propertyId, config.dataRetention, dryRun);
  await reconcileCustomDimensions(token, propertyId, config.customDimensions, dryRun);
  await reconcileCustomMetrics(token, propertyId, config.customMetrics, dryRun);
  await reconcileKeyEvents(token, propertyId, config.keyEvents, dryRun);

  console.log(dryRun ? 'Dry run complete.' : 'GA4 configuration reconciled successfully.');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
