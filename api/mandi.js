/**
 * api/mandi.js
 * Vercel Serverless Function for Krishi Sahayak Mandi Bhav (AGMARKNET / data.gov.in)
 * 
 * Target: Madhya Pradesh, India
 * Official Resource: 9ef84268-d588-465a-a308-a864a43d0070
 * Security: Server-side API key handling (never exposed to frontend)
 * Caching: Multi-tier memory cache + /tmp disk cache + Vercel Edge Cache-Control headers
 */

import fs from 'fs';
import path from 'path';
import os from 'os';

// Official data.gov.in Agmarknet Resource ID
const RESOURCE_ID = '9ef84268-d588-465a-a308-a864a43d0070';

// Server-side API key (never sent to the frontend)
const DEFAULT_API_KEY = process.env.DATA_GOV_API_KEY || '579b464db66ec23bdd000001cdd3946e44ce4aad7209ff7b23ac571b';

// Cache configuration
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes fresh cache

// In-memory cache across serverless warm invocations
const mandiMemoryCache = new Map();

// In-flight request deduplication map
const inFlightRequests = new Map();

// Global request throttler: Minimum gap of 600ms between requests to data.gov.in
let lastApiRequestTime = 0;
const MIN_REQUEST_INTERVAL_MS = 600;

// /tmp persistent cache directory for serverless container lifecycle
const TMP_CACHE_DIR = path.join(os.tmpdir(), 'krishi_mandi_cache');

function initTmpCache() {
  try {
    if (!fs.existsSync(TMP_CACHE_DIR)) {
      fs.mkdirSync(TMP_CACHE_DIR, { recursive: true });
    }
  } catch (e) {
    // Non-fatal if /tmp is restricted
  }
}
initTmpCache();

function getFromDiskCache(cacheKey) {
  try {
    const filename = `${cacheKey.replace(/[^a-zA-Z0-9_-]/g, '_')}.json`;
    const filepath = path.join(TMP_CACHE_DIR, filename);
    if (fs.existsSync(filepath)) {
      const data = JSON.parse(fs.readFileSync(filepath, 'utf8'));
      if (data && data.payload) {
        return data;
      }
    }
  } catch (e) {}
  return null;
}

function saveToDiskCache(cacheKey, payload) {
  try {
    const filename = `${cacheKey.replace(/[^a-zA-Z0-9_-]/g, '_')}.json`;
    const filepath = path.join(TMP_CACHE_DIR, filename);
    fs.writeFileSync(filepath, JSON.stringify({
      timestamp: Date.now(),
      payload
    }), 'utf8');
  } catch (e) {}
}

function throttleApiRequest() {
  const now = Date.now();
  const timeSinceLast = now - lastApiRequestTime;
  if (timeSinceLast < MIN_REQUEST_INTERVAL_MS) {
    const delay = MIN_REQUEST_INTERVAL_MS - timeSinceLast;
    lastApiRequestTime = now + delay;
    return new Promise(resolve => setTimeout(resolve, delay));
  }
  lastApiRequestTime = now;
  return Promise.resolve();
}

/**
 * Fetch a single chunk of up to 10 records from api.data.gov.in
 */
async function fetchAgmarknetChunk({ apiKey, district, market, commodity, offset = 0, limit = 10 }) {
  await throttleApiRequest();

  const queryParams = [
    `api-key=${encodeURIComponent(apiKey)}`,
    'format=json',
    'filters%5Bstate%5D=Madhya+Pradesh',
    `offset=${offset}`,
    `limit=${limit}`
  ];

  if (district && district.trim()) {
    queryParams.push(`filters%5Bdistrict%5D=${encodeURIComponent(district.trim())}`);
  }
  if (market && market.trim() && market !== 'ALL') {
    queryParams.push(`filters%5Bmarket%5D=${encodeURIComponent(market.trim())}`);
  }
  if (commodity && commodity.trim()) {
    queryParams.push(`filters%5Bcommodity%5D=${encodeURIComponent(commodity.trim())}`);
  }

  const endpoint = `https://api.data.gov.in/resource/${RESOURCE_ID}?${queryParams.join('&')}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'KrishiSahayak-MP/1.0 (+https://krishi-sahayak.org)'
      },
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    const isRateLimit = response.status === 429;
    const text = await response.text();

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (parseErr) {
      return {
        statusCode: response.status,
        error: 'सरकारी सर्वर से अमान्य उत्तर प्राप्त हुआ (' + text.slice(0, 100) + ')'
      };
    }

    const payloadRateLimit = isRateLimit ||
      (parsed.status && String(parsed.status).includes('RATE_LIMIT')) ||
      (parsed.message && String(parsed.message).toLowerCase().includes('rate limit')) ||
      (parsed.error && String(parsed.error).toLowerCase().includes('rate limit'));

    if (payloadRateLimit) {
      return {
        statusCode: 429,
        isRateLimit: true,
        error: 'data.gov.in पर अनुरोध सीमा (Rate Limit) पूरी हो गई है।'
      };
    }

    if (response.ok) {
      return { statusCode: response.status, data: parsed };
    } else {
      return {
        statusCode: response.status,
        error: parsed.message || parsed.error || `HTTP ${response.status}`,
        data: parsed
      };
    }
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      const timeoutErr = new Error('सरकारी सर्वर (data.gov.in) से संपर्क समय-सीमा समाप्त (Timeout)');
      timeoutErr.isTimeout = true;
      throw timeoutErr;
    }
    throw err;
  }
}

/**
 * Fetch Mandi records with deduplication, multi-tier caching and rate-limit protection
 */
async function fetchMandiRecordsCore({ apiKey = DEFAULT_API_KEY, district, market, commodity, limit = 50, force = false }) {
  const activeKey = apiKey || DEFAULT_API_KEY;
  const normDist = district ? district.trim() : 'ALL';
  const cacheKey = `${normDist}|${market || 'ALL'}|${commodity || 'ALL'}`;
  const now = Date.now();

  // 1. Check in-memory cache
  let cached = mandiMemoryCache.get(cacheKey);

  // 2. Check /tmp disk cache if not in memory
  if (!cached) {
    cached = getFromDiskCache(cacheKey);
    if (cached) {
      mandiMemoryCache.set(cacheKey, cached);
    }
  }

  // Return fresh cache if not forced and within 30 minutes
  if (!force && cached && (now - cached.timestamp < CACHE_TTL_MS)) {
    return { ...cached.payload, cached: true, isFresh: true };
  }

  // 3. Live fetch from data.gov.in
  let firstPage;
  try {
    firstPage = await fetchAgmarknetChunk({ apiKey: activeKey, district, market, commodity, offset: 0, limit: 10 });
  } catch (netErr) {
    if (cached) {
      console.warn(`[Vercel API] Network error, serving cached data for ${normDist}:`, netErr.message);
      return {
        ...cached.payload,
        cached: true,
        isStaleFallback: true,
        staleNotice: 'नेटवर्क समस्या के कारण पूर्व सत्यापित सरकारी डेटा प्रदर्शित'
      };
    }
    return {
      success: false,
      isTimeout: Boolean(netErr.isTimeout),
      error: netErr.message || 'सरकारी सर्वर से संपर्क नहीं हो सका। कृपया इंटरनेट कनेक्शन जांचें।'
    };
  }

  // 4. Handle Rate Limit gracefully: serve cached data if available
  if (firstPage.isRateLimit || firstPage.statusCode === 429) {
    if (cached) {
      console.warn(`[Vercel API] Rate limit hit. Serving cached data for ${normDist}`);
      return {
        ...cached.payload,
        cached: true,
        isRateLimitProtected: true,
        rateLimitNotice: 'सरकारी सर्वर अनुरोध सीमा सुरक्षित - पूर्व सत्यापित सरकारी डेटा प्रदर्शित'
      };
    }

    return {
      success: false,
      isRateLimit: true,
      error: 'सरकारी AGMARKNET सर्वर पर अस्थायी अनुरोध सीमा (Rate Limit) पूरी हो गई है। कृपया 30 सेकंड बाद पुनः प्रयास करें।'
    };
  }

  if (firstPage.error || !firstPage.data) {
    if (cached) {
      return {
        ...cached.payload,
        cached: true,
        isStaleFallback: true,
        staleNotice: 'सर्वर रिस्पॉन्स विलंब के कारण पूर्व सत्यापित डेटा प्रदर्शित'
      };
    }
    return {
      success: false,
      isServerError: true,
      error: firstPage.error || 'data.gov.in से डेटा प्राप्त करने में असमर्थ'
    };
  }

  const total = Number(firstPage.data.total) || 0;
  const records = Array.isArray(firstPage.data.records) ? [...firstPage.data.records] : [];

  // Paced multi-page batching: fetch at most 1 additional page (up to 20 records) to stay fast
  if (total > records.length && limit > 10 && records.length < 20) {
    try {
      await new Promise(r => setTimeout(r, 600));
      const nextPage = await fetchAgmarknetChunk({
        apiKey: activeKey,
        district,
        market,
        commodity,
        offset: records.length,
        limit: 10
      });

      if (nextPage.data && Array.isArray(nextPage.data.records) && nextPage.data.records.length > 0) {
        records.push(...nextPage.data.records);
      }
    } catch (err) {
      // Non-fatal if page 2 fails, we still return page 1 records
      console.warn('[Vercel API] Warning on page 2 fetch:', err.message);
    }
  }

  // Format IST timestamp
  const nowIST = new Date().toLocaleString('hi-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'medium'
  });

  const payload = {
    success: true,
    source: 'AGMARKNET / data.gov.in (कृषि एवं किसान कल्याण मंत्रालय, भारत सरकार)',
    resourceId: RESOURCE_ID,
    district: district || null,
    totalAvailable: total,
    count: records.length,
    updatedAtIST: nowIST,
    records
  };

  // Save to memory cache and /tmp disk cache
  mandiMemoryCache.set(cacheKey, {
    timestamp: now,
    payload
  });
  saveToDiskCache(cacheKey, payload);

  return { ...payload, cached: false, isFresh: true };
}

/**
 * Deduplicated request wrapper
 */
export function fetchMandiRecords(params) {
  const normDist = params.district ? params.district.trim() : 'ALL';
  const dedupKey = `${normDist}|${params.market || 'ALL'}|${params.commodity || 'ALL'}`;

  if (inFlightRequests.has(dedupKey)) {
    return inFlightRequests.get(dedupKey);
  }

  const promise = fetchMandiRecordsCore(params).finally(() => {
    inFlightRequests.delete(dedupKey);
  });

  inFlightRequests.set(dedupKey, promise);
  return promise;
}

/**
 * Vercel Serverless Function Handler
 */
export default async function handler(req, res) {
  // 1. CORS headers on all responses
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-api-key');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    return res.end();
  }

  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ error: 'Method Not Allowed' }));
  }

  // Parse query parameters from req.url or req.query
  let query = req.query;
  if (!query && req.url) {
    try {
      const urlObj = new URL(req.url, 'http://localhost');
      query = Object.fromEntries(urlObj.searchParams.entries());
    } catch (e) {
      query = {};
    }
  }
  query = query || {};

  const district = (query.district || '').trim();
  const market = (query.market || '').trim();
  const commodity = (query.commodity || '').trim();
  const limit = Math.min(parseInt(query.limit, 10) || 50, 50);
  const force = query.force === 'true';

  const customKey = (req.headers && req.headers['x-api-key']) || DEFAULT_API_KEY;

  try {
    const result = await fetchMandiRecords({
      apiKey: customKey,
      district,
      market,
      commodity,
      limit,
      force
    });

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    // Vercel Edge caching: fresh for 15 minutes, serve stale up to 30 minutes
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
