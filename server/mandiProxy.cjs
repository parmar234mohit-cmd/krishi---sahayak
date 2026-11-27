const https = require('https');
const url = require('url');
const fs = require('fs');
const path = require('path');

// Cache configuration
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes fresh cache
const STALE_TTL_MS = 72 * 60 * 60 * 1000; // 72 hours fallback cache

// In-memory cache: key -> { timestamp, payload }
const mandiMemoryCache = new Map();

// In-flight request deduplication map: key -> Promise
const inFlightRequests = new Map();

// Persistent disk cache directory
const CACHE_DIR = path.join(__dirname, '..', '.cache', 'mandi');

// Ensure cache directory exists and load pre-existing cache files
function initDiskCache() {
  try {
    if (!fs.existsSync(CACHE_DIR)) {
      fs.mkdirSync(CACHE_DIR, { recursive: true });
    } else {
      const files = fs.readdirSync(CACHE_DIR);
      files.forEach(f => {
        if (f.endsWith('.json')) {
          try {
            const content = JSON.parse(fs.readFileSync(path.join(CACHE_DIR, f), 'utf-8'));
            if (content && content.key && content.payload) {
              mandiMemoryCache.set(content.key, {
                timestamp: content.timestamp || (Date.now() - 10 * 60 * 1000),
                payload: content.payload
              });
            }
          } catch (e) {}
        }
      });
    }
  } catch (e) {
    console.warn('[MandiProxy] Disk cache init warning:', e.message);
  }
}

initDiskCache();

/**
 * Check disk cache on demand for a specific cache key
 */
function getFromDiskCache(cacheKey, normDist) {
  try {
    const filename = `${normDist.replace(/[^a-zA-Z0-9]/g, '_')}.json`;
    const filepath = path.join(CACHE_DIR, filename);
    if (fs.existsSync(filepath)) {
      const content = JSON.parse(fs.readFileSync(filepath, 'utf-8'));
      if (content && content.payload) {
        mandiMemoryCache.set(cacheKey, {
          timestamp: content.timestamp || (Date.now() - 15 * 60 * 1000),
          payload: content.payload
        });
        return content;
      }
    }
  } catch (e) {}
  return null;
}

// Official data.gov.in Agmarknet Resource ID
const RESOURCE_ID = '9ef84268-d588-465a-a308-a864a43d0070';

// Server-side API key (never sent to the frontend)
const DEFAULT_API_KEY = process.env.DATA_GOV_API_KEY || '579b464db66ec23bdd000001cdd3946e44ce4aad7209ff7b23ac571b';

// Global Request Throttler: Minimum gap of 600ms between any requests to api.data.gov.in
let lastApiRequestTime = 0;
const MIN_REQUEST_INTERVAL_MS = 600;

function throttleApiRequest() {
  const now = Date.now();
  const timeSinceLast = now - lastApiRequestTime;
  if (timeSinceLast < MIN_REQUEST_INTERVAL_MS) {
    const delay = MIN_REQUEST_INTERVAL_MS - timeSinceLast;
    lastApiRequestTime = now + delay;
    return new Promise(r => setTimeout(r, delay));
  }
  lastApiRequestTime = now;
  return Promise.resolve();
}

/**
 * Fetch a single 10-record chunk from data.gov.in with timeout and error capture
 */
function fetchAgmarknetChunk({ apiKey, district, market, commodity, offset = 0, limit = 10 }) {
  return throttleApiRequest().then(() => {
    return new Promise((resolve, reject) => {
      let queryParams = [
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

      const req = https.get(endpoint, { timeout: 12000 }, (res) => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', () => {
          try {
            const parsed = JSON.parse(body);

            // Check for rate limit or quota responses
            const isRateLimit = res.statusCode === 429 ||
              (parsed.status && String(parsed.status).includes('RATE_LIMIT')) ||
              (parsed.message && String(parsed.message).toLowerCase().includes('rate limit')) ||
              (parsed.error && String(parsed.error).toLowerCase().includes('rate limit'));

            if (isRateLimit) {
              return resolve({
                statusCode: 429,
                isRateLimit: true,
                error: 'Rate limit exceeded on data.gov.in'
              });
            }

            if (res.statusCode >= 200 && res.statusCode < 300) {
              resolve({ statusCode: res.statusCode, data: parsed });
            } else {
              resolve({
                statusCode: res.statusCode,
                error: parsed.message || parsed.error || `HTTP ${res.statusCode}`,
                data: parsed
              });
            }
          } catch (err) {
            resolve({
              statusCode: res.statusCode,
              error: 'Invalid JSON response from data.gov.in: ' + body.slice(0, 150)
            });
          }
        });
      });

      req.on('timeout', () => {
        req.destroy();
        reject(new Error('data.gov.in API request timed out'));
      });

      req.on('error', (err) => {
        reject(err);
      });
    });
  });
}

/**
 * Paced fetcher with request deduplication, multi-tier caching and safe fallback
 */
async function fetchMandiRecordsCore({ apiKey = DEFAULT_API_KEY, district, market, commodity, limit = 50, force = false }) {
  const activeKey = apiKey || DEFAULT_API_KEY;
  const normDist = district ? district.trim() : 'ALL';
  const cacheKey = `${normDist}|${market || 'ALL'}|${commodity || 'ALL'}`;
  const now = Date.now();

  let cached = mandiMemoryCache.get(cacheKey);
  if (!cached) {
    const diskContent = getFromDiskCache(cacheKey, normDist);
    if (diskContent) {
      cached = { timestamp: diskContent.timestamp, payload: diskContent.payload };
    }
  }

  // Return fresh cache if not forced
  if (!force && cached && (now - cached.timestamp < CACHE_TTL_MS)) {
    return { ...cached.payload, cached: true, isFresh: true };
  }

  // Attempt live fetch from data.gov.in
  let firstPage;
  try {
    firstPage = await fetchAgmarknetChunk({ apiKey: activeKey, district, market, commodity, offset: 0, limit: 10 });
  } catch (netErr) {
    // If network error and stale cache exists, serve stale cache
    if (cached) {
      console.warn(`[MandiProxy] Network error, serving cached data for ${normDist}:`, netErr.message);
      return {
        ...cached.payload,
        cached: true,
        isStaleFallback: true,
        staleNotice: 'नेटवर्क समस्या के कारण पूर्व सत्यापित सरकारी डेटा प्रदर्शित'
      };
    }
    throw new Error('सरकारी सर्वर से संपर्क नहीं हो सका। कृपया इंटरनेट कनेक्शन जांचें।');
  }

  // Handle Rate Limit gracefully: serve cached data if available!
  if (firstPage.isRateLimit || firstPage.statusCode === 429) {
    if (cached) {
      console.warn(`[MandiProxy] data.gov.in rate limit hit. Serving verified cached data for ${normDist}`);
      return {
        ...cached.payload,
        cached: true,
        isRateLimitProtected: true,
        rateLimitNotice: 'सरकारी सर्वर अनुरोध सीमा सुरक्षित - पूर्व सत्यापित सरकारी डेटा प्रदर्शित'
      };
    }

    // If no cache, perform exponential retry (retry 1: 2000ms, retry 2: 3500ms)
    console.warn(`[MandiProxy] Rate limit hit with no cache for ${normDist}. Waiting 2s before retry 1...`);
    await new Promise(r => setTimeout(r, 2000));
    firstPage = await fetchAgmarknetChunk({ apiKey: activeKey, district, market, commodity, offset: 0, limit: 10 });

    if (firstPage.isRateLimit || firstPage.statusCode === 429) {
      console.warn(`[MandiProxy] Rate limit hit on retry 1 for ${normDist}. Waiting 3.5s before retry 2...`);
      await new Promise(r => setTimeout(r, 3500));
      firstPage = await fetchAgmarknetChunk({ apiKey: activeKey, district, market, commodity, offset: 0, limit: 10 });
    }

    if (firstPage.isRateLimit || firstPage.statusCode === 429) {
      return {
        success: false,
        isRateLimit: true,
        error: 'सरकारी AGMARKNET सर्वर पर अस्थायी अनुरोध सीमा (Rate Limit) पूरी हो गई है। कृपया कुछ क्षण बाद पुनः प्रयास करें।'
      };
    }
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
    throw new Error(firstPage.error || 'data.gov.in से डेटा प्राप्त करने में असमर्थ');
  }

  const total = Number(firstPage.data.total) || 0;
  const records = Array.isArray(firstPage.data.records) ? [...firstPage.data.records] : [];

  // Paced multi-page batching: fetch up to 30 records (max 3 calls) with 400ms spacing
  const targetFetchCount = Math.min(total, limit, 30);
  let currentOffset = records.length;

  while (currentOffset < targetFetchCount) {
    try {
      // 400ms polite spacing between consecutive calls to prevent triggering 429
      await new Promise(r => setTimeout(r, 400));

      const nextPage = await fetchAgmarknetChunk({
        apiKey: activeKey,
        district,
        market,
        commodity,
        offset: currentOffset,
        limit: 10
      });

      if (nextPage.data && Array.isArray(nextPage.data.records) && nextPage.data.records.length > 0) {
        records.push(...nextPage.data.records);
        currentOffset += nextPage.data.records.length;
      } else {
        break;
      }
    } catch (err) {
      console.warn(`[MandiProxy] Warning on pagination offset ${currentOffset}:`, err.message);
      break;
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

  // Save to in-memory cache
  mandiMemoryCache.set(cacheKey, {
    timestamp: now,
    payload
  });

  // Save snapshot to disk cache asynchronously
  try {
    const filename = `${normDist.replace(/[^a-zA-Z0-9]/g, '_')}.json`;
    fs.writeFile(path.join(CACHE_DIR, filename), JSON.stringify({ key: cacheKey, timestamp: now, payload }, null, 2), () => {});
  } catch (e) {}

  return { ...payload, cached: false, isFresh: true };
}

/**
 * Deduplicated Request Wrapper:
 * If an identical query is already in-flight, return the existing Promise!
 */
function fetchMandiRecords(params) {
  const normDist = params.district ? params.district.trim() : 'ALL';
  const dedupKey = `${normDist}|${params.market || 'ALL'}|${params.commodity || 'ALL'}`;

  if (inFlightRequests.has(dedupKey)) {
    return inFlightRequests.get(dedupKey);
  }

  const promise = fetchMandiRecordsCore(params)
    .finally(() => {
      inFlightRequests.delete(dedupKey);
    });

  inFlightRequests.set(dedupKey, promise);
  return promise;
}

/**
 * Connect middleware for Vite dev server
 */
function mandiProxyMiddleware(req, res, next) {
  const parsedUrl = url.parse(req.url, true);
  if (parsedUrl.pathname !== '/api/mandi') {
    return next();
  }

  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ error: 'Method Not Allowed' }));
  }

  const query = parsedUrl.query;
  const district = query.district || '';
  const market = query.market || '';
  const commodity = query.commodity || '';
  const limit = Math.min(parseInt(query.limit, 10) || 50, 50);
  const force = query.force === 'true';

  // Client may optionally pass their own API key via request header 'x-api-key'
  const customKey = req.headers['x-api-key'] || DEFAULT_API_KEY;

  fetchMandiRecords({
    apiKey: customKey,
    district,
    market,
    commodity,
    limit,
    force
  })
    .then((result) => {
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=300');
      res.end(JSON.stringify(result));
    })
    .catch((err) => {
      res.statusCode = 200; // Return 200 with success: false for clean client parsing
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({
        success: false,
        source: 'AGMARKNET / data.gov.in (कृषि एवं किसान कल्याण मंत्रालय, भारत सरकार)',
        error: err.message || 'सरकारी मंडी सर्वर से संपर्क नहीं हो सका।'
      }));
    });
}

module.exports = {
  mandiProxyMiddleware,
  fetchMandiRecords,
  mandiMemoryCache
};
