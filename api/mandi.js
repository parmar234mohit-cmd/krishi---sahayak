/**
 * api/mandi.js
 * Vercel Serverless Function — Krishi Sahayak Mandi Bhav (AGMARKNET / data.gov.in)
 *
 * Target: Madhya Pradesh, India
 * Official Resource ID: 9ef84268-d588-465a-a308-a864a43d0070
 * Security: API key is server-side only — never exposed to frontend
 * Caching: In-memory + /tmp disk cache (survives Vercel container warm restarts)
 *
 * Uses Node.js https module instead of global fetch() to avoid Vercel/undici
 * IPv6-NAT64 resolution issues with api.data.gov.in government servers.
 */

import https from 'https';
import fs from 'fs';
import path from 'path';
import os from 'os';

// Official AGMARKNET resource ID
const RESOURCE_ID = '9ef84268-d588-465a-a308-a864a43d0070';

// Server-side API key — read from Vercel environment variable
// Never hardcode a real key here; the fallback is data.gov.in's public demo key
const API_KEY = process.env.DATA_GOV_API_KEY || '579b464db66ec23bdd000001cdd3946e44ce4aad7209ff7b23ac571b';

// Cache TTL: 30 minutes fresh, stale reads still served with notice
const CACHE_TTL_MS = 30 * 60 * 1000;

// In-memory cache (survives warm invocations within the same container)
const memoryCache = new Map();

// In-flight deduplication — prevent two simultaneous identical requests
const inFlight = new Map();

// /tmp disk cache — survives container restarts within the same Vercel instance
const TMP_DIR = path.join(os.tmpdir(), 'krishi_mandi_v2');

function initTmpDir() {
  try {
    if (!fs.existsSync(TMP_DIR)) fs.mkdirSync(TMP_DIR, { recursive: true });
  } catch (_) {}
}
initTmpDir();

function tmpFilePath(cacheKey) {
  return path.join(TMP_DIR, cacheKey.replace(/[^a-zA-Z0-9_-]/g, '_') + '.json');
}

function readTmpCache(cacheKey) {
  try {
    const fp = tmpFilePath(cacheKey);
    if (!fs.existsSync(fp)) return null;
    const raw = fs.readFileSync(fp, 'utf8');
    const entry = JSON.parse(raw);
    if (entry && entry.payload) return entry;
  } catch (_) {}
  return null;
}

function writeTmpCache(cacheKey, payload) {
  try {
    fs.writeFileSync(tmpFilePath(cacheKey), JSON.stringify({ timestamp: Date.now(), payload }), 'utf8');
  } catch (_) {}
}

/**
 * HTTP GET via Node.js https module with timeout.
 * Avoids Vercel/undici IPv6-NAT64 issues with api.data.gov.in.
 */
function httpsGet(url, timeoutMs = 12000) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { timeout: timeoutMs }, (res) => {
      let body = '';
      res.on('data', chunk => { body += chunk; });
      res.on('end', () => {
        resolve({ statusCode: res.statusCode, body });
      });
    });
    req.on('timeout', () => {
      req.destroy();
      const err = new Error('Request to api.data.gov.in timed out after ' + timeoutMs + 'ms');
      err.isTimeout = true;
      reject(err);
    });
    req.on('error', (err) => {
      reject(err);
    });
  });
}

/**
 * Fetch a single page of Agmarknet records (up to 10)
 * Returns: { statusCode, data } on success, { statusCode, isRateLimit, error } on failure
 */
async function fetchPage({ district, market, commodity, offset = 0, limit = 10 }) {
  const parts = [
    'api-key=' + encodeURIComponent(API_KEY),
    'format=json',
    'filters%5Bstate%5D=Madhya+Pradesh',
    'offset=' + offset,
    'limit=' + limit
  ];

  if (district && district.trim()) {
    parts.push('filters%5Bdistrict%5D=' + encodeURIComponent(district.trim()));
  }
  if (market && market.trim() && market.trim() !== 'ALL') {
    parts.push('filters%5Bmarket%5D=' + encodeURIComponent(market.trim()));
  }
  if (commodity && commodity.trim()) {
    parts.push('filters%5Bcommodity%5D=' + encodeURIComponent(commodity.trim()));
  }

  const url = 'https://api.data.gov.in/resource/' + RESOURCE_ID + '?' + parts.join('&');

  let statusCode, body;
  try {
    const result = await httpsGet(url, 12000);
    statusCode = result.statusCode;
    body = result.body;
  } catch (netErr) {
    throw netErr; // Caller handles: network/timeout
  }

  let parsed;
  try {
    parsed = JSON.parse(body);
  } catch (_) {
    return {
      statusCode,
      error: 'सरकारी सर्वर से अमान्य उत्तर (JSON parse failed): ' + body.slice(0, 120)
    };
  }

  // Detect rate limit: HTTP 429 or in payload
  const isRateLimit =
    statusCode === 429 ||
    (parsed.status && String(parsed.status).includes('RATE_LIMIT')) ||
    (parsed.message && String(parsed.message).toLowerCase().includes('rate limit')) ||
    (parsed.error && String(parsed.error).toLowerCase().includes('rate limit'));

  if (isRateLimit) {
    return { statusCode: 429, isRateLimit: true, error: 'data.gov.in पर अनुरोध सीमा (Rate Limit) पूरी हो गई है।' };
  }

  if (statusCode >= 200 && statusCode < 300) {
    return { statusCode, data: parsed };
  }

  return {
    statusCode,
    error: (parsed.message || parsed.error || 'HTTP ' + statusCode)
  };
}

/**
 * Core fetch: multi-tier cache + live fetch + pagination
 */
async function fetchCore({ district, market, commodity, limit = 50, force = false }) {
  const normDist = (district || '').trim() || 'ALL';
  const cacheKey = normDist + '|' + (market || 'ALL') + '|' + (commodity || 'ALL');
  const now = Date.now();

  // 1. Memory cache
  let cached = memoryCache.get(cacheKey);

  // 2. Disk cache fallback
  if (!cached) {
    const disk = readTmpCache(cacheKey);
    if (disk) {
      memoryCache.set(cacheKey, disk);
      cached = disk;
    }
  }

  // Serve fresh cache if not forcing
  if (!force && cached && (now - cached.timestamp < CACHE_TTL_MS)) {
    return { ...cached.payload, isCached: true };
  }

  // 3. Live fetch
  let page1;
  try {
    page1 = await fetchPage({ district: normDist !== 'ALL' ? normDist : '', market, commodity, offset: 0, limit: 10 });
  } catch (netErr) {
    if (cached) {
      return { ...cached.payload, isCached: true, isStaleFallback: true, staleNotice: 'नेटवर्क समस्या - पूर्व सत्यापित सरकारी डेटा' };
    }
    return {
      success: false,
      isTimeout: Boolean(netErr.isTimeout),
      error: netErr.isTimeout
        ? 'सरकारी data.gov.in सर्वर से समय-सीमा के भीतर उत्तर नहीं मिला।'
        : 'सरकारी सर्वर से संपर्क नहीं हो सका: ' + (netErr.message || '')
    };
  }

  // Rate limit handling
  if (page1.isRateLimit || page1.statusCode === 429) {
    if (cached) {
      return { ...cached.payload, isCached: true, isRateLimitProtected: true, rateLimitNotice: 'अनुरोध सीमा - पूर्व सत्यापित सरकारी डेटा प्रदर्शित' };
    }
    return {
      success: false,
      isRateLimit: true,
      error: 'सरकारी AGMARKNET सर्वर पर अनुरोध सीमा पूरी हो गई है। कृपया 30 सेकंड बाद पुनः प्रयास करें।'
    };
  }

  if (page1.error || !page1.data) {
    if (cached) {
      return { ...cached.payload, isCached: true, isStaleFallback: true };
    }
    return { success: false, isServerError: true, error: page1.error || 'data.gov.in से डेटा प्राप्त नहीं हो सका।' };
  }

  const total = Number(page1.data.total) || 0;
  const records = Array.isArray(page1.data.records) ? [...page1.data.records] : [];

  // Fetch page 2 if needed (max 20 records total to stay rate-limit safe)
  if (total > records.length && limit > 10 && records.length < 20) {
    try {
      await new Promise(r => setTimeout(r, 700));
      const page2 = await fetchPage({
        district: normDist !== 'ALL' ? normDist : '',
        market,
        commodity,
        offset: records.length,
        limit: Math.min(10, 20 - records.length)
      });
      if (page2.data && Array.isArray(page2.data.records) && page2.data.records.length > 0) {
        records.push(...page2.data.records);
      }
    } catch (_) {
      // Page 2 failure is non-fatal; return page 1 records
    }
  }

  const nowIST = new Date().toLocaleString('hi-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'medium'
  });

  const payload = {
    success: true,
    source: 'AGMARKNET / data.gov.in (कृषि एवं किसान कल्याण मंत्रालय, भारत सरकार)',
    resourceId: RESOURCE_ID,
    district: normDist !== 'ALL' ? normDist : null,
    totalAvailable: total,
    count: records.length,
    updatedAtIST: nowIST,
    records
  };

  // Write to both caches
  const cacheEntry = { timestamp: now, payload };
  memoryCache.set(cacheKey, cacheEntry);
  writeTmpCache(cacheKey, payload);

  return { ...payload, isCached: false };
}

/**
 * Deduplicated wrapper — if same query is in-flight, share the Promise
 */
function fetchMandi(params) {
  const key = (params.district || 'ALL') + '|' + (params.market || 'ALL') + '|' + (params.commodity || 'ALL');
  if (inFlight.has(key)) return inFlight.get(key);
  const p = fetchCore(params).finally(() => inFlight.delete(key));
  inFlight.set(key, p);
  return p;
}

/**
 * Vercel Serverless Function Handler
 */
export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    return res.end();
  }

  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ error: 'Method Not Allowed' }));
  }

  // Parse query params
  let q = req.query || {};
  if (!req.query && req.url) {
    try {
      const u = new URL(req.url, 'http://localhost');
      q = Object.fromEntries(u.searchParams.entries());
    } catch (_) { q = {}; }
  }

  const district = (q.district || '').trim();
  const market = (q.market || '').trim();
  const commodity = (q.commodity || '').trim();
  const limit = Math.min(parseInt(q.limit, 10) || 50, 50);
  const force = q.force === 'true';

  try {
    const result = await fetchMandi({ district, market, commodity, limit, force });

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=1800');
    return res.end(JSON.stringify(result));
  } catch (err) {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    return res.end(JSON.stringify({
      success: false,
      source: 'AGMARKNET / data.gov.in (कृषि एवं किसान कल्याण मंत्रालय, भारत सरकार)',
      error: err.message || 'सरकारी मंडी सर्वर से संपर्क नहीं हो सका।'
    }));
  }
}
