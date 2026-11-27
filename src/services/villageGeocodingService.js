/**
 * ग्राम निर्देशांक समाधान सेवा (Village Geocoding Service)
 * 
 * चयनित गाँव (Village) के वास्तविक अक्षांश-देशांतर (Latitude/Longitude) को 
 * OpenStreetMap Nominatim और Open-Meteo Geocoding APIs द्वारा सत्यापित करता है।
 * 
 * विशेषताएं:
 * 1. पहले स्थानीय कैश (Cache) में खोजता है ताकि दोबारा लोड न करना पड़े।
 * 2. Nominatim (OpenStreetMap) से गाँव + तहसील + जिला + मध्य प्रदेश क्वेरी करता है।
 * 3. बैकअप के रूप में Open-Meteo Geocoding API से मिलान करता है।
 * 4. प्राप्त निर्देशांकों को मध्य प्रदेश सीमा तथा संबंधित जिले/तहसील से निकटता द्वारा सत्यापित करता है।
 * 5. यदि सटीक ग्राम निर्देशांक मिल जाएं तो 'isExact: true' के साथ लौटाता है।
 * 6. यदि ग्राम निर्देशांक न मिलें, तो निकटतम प्रतिनिधि स्थान (तहसील/जिला मुख्यालय) पर सुरक्षित फॉलबैक 
 *    करता है और स्पष्ट रूप से 'isApproximate: true' चिह्नित करता है।
 * 7. कभी भी जिला मुख्यालय को सटीक ग्राम का मौसम नहीं बताता।
 */

import { isWithinMadhyaPradesh } from './mpLocationService';

const CACHE_PREFIX = 'krishi_vcoord_';
const memoryCache = new Map();

/**
 * Clean village name for geocoding search (remove parentheses, extra numbers, etc.)
 */
function sanitizeName(name) {
  if (!name) return '';
  return name
    .replace(/\(.*?\)/g, '')
    .replace(/[0-9]/g, '')
    .trim();
}

/**
 * Euclidean distance helper
 */
function getGeoDistance(lat1, lon1, lat2, lon2) {
  return Math.hypot(lat1 - lat2, lon1 - lon2);
}

/**
 * 1. OpenStreetMap Nominatim से खोजें
 */
async function queryNominatim(query) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&countrycodes=in&limit=1`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3500);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json'
      }
    });
    clearTimeout(timeoutId);
    if (!res.ok) return null;
    const data = await res.json();
    if (Array.isArray(data) && data.length > 0) {
      const item = data[0];
      return {
        lat: parseFloat(item.lat),
        lon: parseFloat(item.lon),
        displayName: item.display_name,
        source: 'OpenStreetMap (OSM)'
      };
    }
  } catch {
    clearTimeout(timeoutId);
  }
  return null;
}

/**
 * 2. Open-Meteo Geocoding API से खोजें
 */
async function queryOpenMeteo(cleanName, districtName) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cleanName)}&count=8&country_code=IN`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3500);

  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);
    if (!res.ok) return null;
    const data = await res.json();
    if (data && Array.isArray(data.results)) {
      // Find candidate in Madhya Pradesh and matching district if possible
      const mpCandidates = data.results.filter(r => r.admin1 === 'Madhya Pradesh');
      if (mpCandidates.length === 0) return null;

      // Prefer candidate matching district
      const distMatch = districtName
        ? mpCandidates.find(r => r.admin2 && r.admin2.toLowerCase().includes(districtName.toLowerCase()))
        : null;

      const chosen = distMatch || mpCandidates[0];
      return {
        lat: chosen.latitude,
        lon: chosen.longitude,
        displayName: `${chosen.name}, ${chosen.admin2 || ''}, मध्य प्रदेश`,
        source: 'Open-Meteo Geocoding'
      };
    }
  } catch {
    clearTimeout(timeoutId);
  }
  return null;
}

/**
 * Resolve village coordinates with multi-tier verification
 */
export async function resolveVillageCoordinates({
  villageId,
  villageName,
  villageNameHi,
  tehsilId,
  tehsilName,
  districtId,
  districtName,
  fallbackLat,
  fallbackLon,
  fallbackSourceName
}) {
  const cacheKey = `${villageId || ''}_${villageName || ''}_${districtName || ''}`;

  // 1. Check in-memory cache
  if (memoryCache.has(cacheKey)) {
    return memoryCache.get(cacheKey);
  }

  // 2. Check localStorage cache
  try {
    const stored = localStorage.getItem(CACHE_PREFIX + cacheKey);
    if (stored) {
      const parsed = JSON.parse(stored);
      memoryCache.set(cacheKey, parsed);
      return parsed;
    }
  } catch {
    // ignore storage error
  }

  const cleanEn = sanitizeName(villageName);
  const cleanHi = sanitizeName(villageNameHi);

  let exactResult = null;

  // Try queries in order of specificity:
  // Query 1: Clean English name + Tehsil + District + MP
  if (cleanEn) {
    const q1 = `${cleanEn}, ${tehsilName ? tehsilName + ', ' : ''}${districtName}, Madhya Pradesh`;
    exactResult = await queryNominatim(q1);
  }

  // Query 2: Clean English name + District + MP
  if (!exactResult && cleanEn && districtName) {
    const q2 = `${cleanEn}, ${districtName}, Madhya Pradesh`;
    exactResult = await queryNominatim(q2);
  }

  // Query 3: Hindi name + District + MP
  if (!exactResult && cleanHi && districtName && cleanHi !== cleanEn) {
    const q3 = `${cleanHi}, ${districtName}, मध्य प्रदेश`;
    exactResult = await queryNominatim(q3);
  }

  // Query 4: Open-Meteo Geocoding
  if (!exactResult && cleanEn) {
    exactResult = await queryOpenMeteo(cleanEn, districtName);
  }

  // Validate exact result: must be within MP and not unreasonably far from district center
  if (exactResult) {
    const isValidMP = isWithinMadhyaPradesh(exactResult.lat, exactResult.lon);
    const distFromFallback = (fallbackLat && fallbackLon)
      ? getGeoDistance(exactResult.lat, exactResult.lon, fallbackLat, fallbackLon)
      : 0;

    // Must be within MP and within ~1.2 degrees (~120km) of district/tehsil center
    if (isValidMP && distFromFallback < 1.25) {
      const resolved = {
        lat: Number(exactResult.lat.toFixed(4)),
        lon: Number(exactResult.lon.toFixed(4)),
        isExact: true,
        isApproximate: false,
        accuracyLabel: "सटीक ग्राम निर्देशांक (Exact Village Point)",
        coordinateSource: `ग्राम ${villageNameHi || villageName} (${exactResult.source} द्वारा सत्यापित)`,
        sourceProvider: exactResult.source,
        resolvedPlaceName: exactResult.displayName,
      };

      // Save to caches
      memoryCache.set(cacheKey, resolved);
      try {
        localStorage.setItem(CACHE_PREFIX + cacheKey, JSON.stringify(resolved));
      } catch {
        // ignore
      }

      return resolved;
    }
  }

  // Fallback to nearest supported location (Tehsil HQ or District HQ)
  const approxResult = {
    lat: Number((fallbackLat || 23.2599).toFixed(4)),
    lon: Number((fallbackLon || 77.4126).toFixed(4)),
    isExact: false,
    isApproximate: true,
    accuracyLabel: "निकटतम प्रतिनिधि निर्देशांक (Representative HQ)",
    coordinateSource: `${fallbackSourceName || 'तहसील मुख्यालय'} (सटीक ग्राम बिंदु अनुपलब्ध होने पर निकटतम प्रतिनिधि स्थान)`,
    sourceProvider: "स्थानीय शासन निर्देशिका (LGD)",
    resolvedPlaceName: fallbackSourceName || null,
  };

  memoryCache.set(cacheKey, approxResult);
  return approxResult;
}
