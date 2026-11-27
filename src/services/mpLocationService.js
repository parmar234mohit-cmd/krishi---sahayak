// MP Location Service — Madhya Pradesh hierarchical location data
// Source: Local Government Directory (LGD), Ministry of Panchayati Raj, GoI

import districtsData from '../data/mp/districts.json';
import tehsilsData from '../data/mp/tehsils.json';

// Cache for village data fetched from public/data/mp/villages/
const villageCache = new Map();

/**
 * Returns all MP districts sorted alphabetically by Hindi name
 */
export function getAllDistricts() {
  return districtsData;
}

/**
 * Get district details by its LGD district code
 */
export function getDistrictById(districtId) {
  if (!districtId) return null;
  return districtsData.find(d => String(d.id) === String(districtId)) || null;
}

/**
 * Returns all tehsils for a given districtId
 */
export function getTehsilsByDistrict(districtId) {
  if (!districtId) return [];
  return tehsilsData.filter(t => String(t.districtId) === String(districtId));
}

/**
 * Get tehsil details by its LGD tehsil code
 */
export function getTehsilById(tehsilId) {
  if (!tehsilId) return null;
  return tehsilsData.find(t => String(t.id) === String(tehsilId)) || null;
}

/**
 * Lazily fetches village list for a district from public/data/mp/villages/
 * Returns array of { id, tehsilId, name, nameHi }
 */
export async function fetchVillagesByDistrict(districtId) {
  if (!districtId) return [];
  const key = String(districtId);
  if (villageCache.has(key)) {
    return villageCache.get(key);
  }
  const url = `/data/mp/villages/district_${key}.json`;
  const resp = await fetch(url);
  if (!resp.ok) {
    throw new Error(`गाँव डेटा लोड नहीं हो सका (HTTP ${resp.status})`);
  }
  const data = await resp.json();
  villageCache.set(key, data);
  return data;
}

/**
 * Returns villages for a specific tehsil
 * (Requires district village data to already be fetched or will fetch it)
 */
export async function fetchVillagesByTehsil(districtId, tehsilId) {
  if (!districtId || !tehsilId) return [];
  const allVillages = await fetchVillagesByDistrict(districtId);
  return allVillages.filter(v => String(v.tehsilId) === String(tehsilId));
}

/**
 * Validate that given coordinates belong to Madhya Pradesh geographic boundary
 * MP approx lat: 21.08° to 26.87° N, lon: 74.04° to 82.80° E
 */
export function isWithinMadhyaPradesh(lat, lon) {
  const latitude = Number(lat);
  const longitude = Number(lon);
  if (isNaN(latitude) || isNaN(longitude)) return false;
  return latitude >= 21.0 && latitude <= 27.0 && longitude >= 74.0 && longitude <= 83.0;
}

/**
 * Returns the best available coordinates for a selection.
 * Priority: 
 *  1. Tehsil headquarters coordinates
 *  2. District headquarters coordinates
 * 
 * coordinateSource and isApproximate clearly disclose to the user
 * that a nearby representative location is used when exact village coordinates are unavailable.
 */
export function getCoordinatesForSelection(districtId, tehsilId, villageId, villageObj = null) {
  const district = getDistrictById(districtId);
  if (!district) return null;

  const tehsil = getTehsilById(tehsilId);

  // If a village is selected
  if (villageId) {
    const vName = villageObj?.nameHi || villageObj?.name || 'ग्राम';
    if (tehsil) {
      return {
        lat: tehsil.lat,
        lon: tehsil.lon,
        label: `${vName} (${tehsil.nameHi || tehsil.name})`,
        villageName: vName,
        tehsilName: tehsil.nameHi || tehsil.name,
        districtName: district.nameHi,
        coordinateSource: tehsil.hasExactCoord
          ? `${tehsil.nameHi || tehsil.name} तहसील मुख्यालय (ग्राम प्रतिनिधि निर्देशांक)`
          : `${district.nameHi} जिला मुख्यालय (अनुमानित)`,
        isApproximate: true,
        representativeLocation: tehsil.hasExactCoord
          ? `${tehsil.nameHi || tehsil.name} तहसील मुख्यालय`
          : `${district.nameHi} जिला मुख्यालय`,
        isValidMP: isWithinMadhyaPradesh(tehsil.lat, tehsil.lon)
      };
    }
  }

  // If a tehsil is selected
  if (tehsil) {
    return {
      lat: tehsil.lat,
      lon: tehsil.lon,
      label: tehsil.nameHi || tehsil.name,
      tehsilName: tehsil.nameHi || tehsil.name,
      districtName: district.nameHi,
      coordinateSource: tehsil.hasExactCoord
        ? `${tehsil.nameHi || tehsil.name} तहसील मुख्यालय`
        : `${district.nameHi} जिला मुख्यालय (अनुमानित)`,
      isApproximate: !tehsil.hasExactCoord,
      representativeLocation: `${tehsil.nameHi || tehsil.name} तहसील मुख्यालय`,
      isValidMP: isWithinMadhyaPradesh(tehsil.lat, tehsil.lon)
    };
  }

  // District level fallback
  return {
    lat: district.lat,
    lon: district.lon,
    label: district.nameHi,
    districtName: district.nameHi,
    coordinateSource: `${district.nameHi} जिला मुख्यालय`,
    isApproximate: false,
    representativeLocation: `${district.nameHi} जिला मुख्यालय`,
    isValidMP: isWithinMadhyaPradesh(district.lat, district.lon)
  };
}

/**
 * Find nearest district to given GPS coordinates (Euclidean distance)
 */
export function findNearestDistrict(lat, lon) {
  let nearest = null;
  let minDist = Infinity;
  for (const d of districtsData) {
    const dist = Math.hypot(d.lat - lat, d.lon - lon);
    if (dist < minDist) {
      minDist = dist;
      nearest = d;
    }
  }
  return nearest;
}

/**
 * Find nearest tehsil to given GPS coordinates within a district
 */
export function findNearestTehsil(lat, lon, districtId) {
  const tehsils = getTehsilsByDistrict(districtId);
  let nearest = null;
  let minDist = Infinity;
  for (const t of tehsils) {
    const dist = Math.hypot(t.lat - lat, t.lon - lon);
    if (dist < minDist) {
      minDist = dist;
      nearest = t;
    }
  }
  return nearest;
}
