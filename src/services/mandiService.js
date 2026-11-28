import { translateCommodity, matchCommoditySearch } from './commodityTranslations';
import { getMandiCalendarInfo } from './mandiCalendarService';
import officialMandisData from '../data/mp/mandis.json';

// In-memory client cache: district -> result
const clientCache = new Map();
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes client cache

/**
 * Mapping between official LGD MP district names and Agmarknet district spellings
 */
const AGMARKNET_DISTRICT_MAP = {
  'AGAR MALWA': 'Agar Malwa',
  'ALIRAJPUR': 'Alirajpur',
  'ANUPPUR': 'Anuppur',
  'ASHOKNAGAR': 'Ashoknagar',
  'BALAGHAT': 'Balaghat',
  'BARWANI': 'Barwani',
  'BETUL': 'Betul',
  'BHIND': 'Bhind',
  'BHOPAL': 'Bhopal',
  'BURHANPUR': 'Burhanpur',
  'CHHATARPUR': 'Chhatarpur',
  'CHHINDWARA': 'Chhindwara',
  'DAMOH': 'Damoh',
  'DATIA': 'Datia',
  'DEWAS': 'Dewas',
  'DHAR': 'Dhar',
  'DINDORI': 'Dindori',
  'GUNA': 'Guna',
  'GWALIOR': 'Gwalior',
  'HARDA': 'Harda',
  'HOSHANGABAD': 'Hoshangabad',
  'NARMADAPURAM': 'Hoshangabad',
  'INDORE': 'Indore',
  'JABALPUR': 'Jabalpur',
  'JHABUA': 'Jhabua',
  'KATNI': 'Katni',
  'KHANDWA': 'Khandwa',
  'EAST NIMAR': 'Khandwa',
  'KHARGONE': 'Khargone',
  'WEST NIMAR': 'Khargone',
  'MANDLA': 'Mandla',
  'MANDSAUR': 'Mandsaur',
  'MORENA': 'Morena',
  'NARSINGHPUR': 'Narsinghpur',
  'NEEMUCH': 'Neemuch',
  'PANNA': 'Panna',
  'RAISEN': 'Raisen',
  'RAJGARH': 'Rajgarh',
  'RATLAM': 'Ratlam',
  'REWA': 'Rewa',
  'SAGAR': 'Sagar',
  'SATNA': 'Satna',
  'SEHORE': 'Sehore',
  'SEONI': 'Seoni',
  'SHAHDOL': 'Shahdol',
  'SHAJAPUR': 'Shajapur',
  'SHEOPUR': 'Sheopur',
  'SHIVPURI': 'Shivpuri',
  'SIDHI': 'Sidhi',
  'SINGRAULI': 'Singrauli',
  'TIKAMGARH': 'Tikamgarh',
  'UJJAIN': 'Ujjain',
  'UMARIA': 'Umaria',
  'VIDISHA': 'Vidisha',
  'NIWARI': 'Niwari',
  'MAUGANJ': 'Mauganj',
  'PANDHURNA': 'Pandhurna',
  'MAIHAR': 'Maihar'
};

/**
 * Normalizes district name for Agmarknet query
 */
export function normalizeDistrictName(rawName) {
  if (!rawName) return '';
  const upper = rawName.trim().toUpperCase();
  if (AGMARKNET_DISTRICT_MAP[upper]) {
    return AGMARKNET_DISTRICT_MAP[upper];
  }
  // Title-case fallback
  return rawName.charAt(0).toUpperCase() + rawName.slice(1).toLowerCase();
}

/**
 * Retrieves the full official list of registered mandis for a given district
 * from the Government of India AGMARKNET (DMI) master directory.
 */
export function getOfficialMandisForDistrict(districtName) {
  if (!districtName) return [];
  const norm = normalizeDistrictName(districtName);

  // Exact match in official directory
  if (officialMandisData.districts[norm]) {
    return officialMandisData.districts[norm].mandis;
  }

  // Case-insensitive lookup
  const lower = norm.toLowerCase();
  for (const [key, val] of Object.entries(officialMandisData.districts)) {
    if (key.toLowerCase() === lower || val.districtName?.toLowerCase() === lower) {
      return val.mandis;
    }
  }

  return [];
}

/**
 * Fetches verified Madhya Pradesh mandi price records via the server-side API proxy.
 * Uses district-level caching so changing mandis, searching crops, or pagination
 * uses the in-memory dataset without making redundant network API requests.
 */
export async function fetchLiveMandiPrices({
  district = '',
  market = '',
  commodity = '',
  limit = 50,
  forceRefresh = false
} = {}) {
  const normDistrict = district ? normalizeDistrictName(district) : '';
  const cacheKey = normDistrict || 'ALL';
  const calendarInfo = getMandiCalendarInfo();

  // Check client cache if not forced
  if (!forceRefresh && clientCache.has(cacheKey)) {
    const cached = clientCache.get(cacheKey);
    if (Date.now() - cached.timestamp < CACHE_TTL_MS) {
      return {
        ...cached.data,
        calendarInfo
      };
    }
  }

  const queryParams = new URLSearchParams();
  if (normDistrict) queryParams.append('district', normDistrict);
  if (limit) queryParams.append('limit', limit);
  if (forceRefresh) queryParams.append('force', 'true');

  try {
    const response = await fetch(`/api/mandi?${queryParams.toString()}`);

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || `सरकारी सर्वर से संपर्क नहीं हो सका (${response.status})`);
    }

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new Error('सर्वर से अमान्य उत्तर प्राप्त हुआ (JSON अपेक्षित था)।');
    }

    const data = await response.json();

    if (!data.success) {
      return {
        success: false,
        isRateLimit: Boolean(data.isRateLimit),
        isTimeout: Boolean(data.isTimeout),
        isServerDown: Boolean(data.isServerError),
        error: data.error || 'सरकारी मंडी सर्वर से डेटा प्राप्त नहीं हो सका।',
        records: [],
        mandis: [],
        officialMandis: getOfficialMandisForDistrict(normDistrict),
        commodities: [],
        totalAvailable: 0,
        calendarInfo,
        districtSearched: normDistrict
      };
    }

    // Process and enrich records with verified fields
    const rawRecords = Array.isArray(data.records) ? data.records : [];
    const enrichedRecords = rawRecords.map((r, idx) => {
      const minP = Number(r.min_price) || 0;
      const maxP = Number(r.max_price) || 0;
      const modalP = Number(r.modal_price) || 0;
      const hindiName = translateCommodity(r.commodity);

      return {
        id: `${r.district}_${r.market}_${r.commodity}_${idx}`,
        state: r.state || 'Madhya Pradesh',
        district: r.district || normDistrict,
        market: r.market,
        commodity: r.commodity,
        commodityHi: hindiName,
        variety: r.variety || 'साधारण',
        grade: r.grade || 'FAQ',
        arrivalDate: r.arrival_date || calendarInfo.formattedDate,
        minPrice: minP,
        maxPrice: maxP,
        modalPrice: modalP,
        unit: '₹/क्विंटल'
      };
    });

    // Get the full official master list of mandis registered in this district
    const officialMandis = getOfficialMandisForDistrict(normDistrict);

    // Map which official mandis currently have live arrivals reporting today
    const reportingMarketNames = new Set(enrichedRecords.map(r => r.market.toLowerCase().trim()));

    const enrichedOfficialMandis = officialMandis.map(m => {
      const cleanName = m.name.toLowerCase().trim();
      const isReporting = reportingMarketNames.has(cleanName) ||
        Array.from(reportingMarketNames).some(rm => rm.includes(cleanName) || cleanName.includes(rm));
      const recordCount = enrichedRecords.filter(r => 
        r.market.toLowerCase().trim() === cleanName || 
        r.market.toLowerCase().includes(cleanName) || 
        cleanName.includes(r.market.toLowerCase())
      ).length;

      return {
        ...m,
        isReporting,
        recordCount
      };
    });

    // Extract unique active mandis from live records
    const activeReportingMandis = [...new Set(enrichedRecords.map(r => r.market))].sort();

    // Extract unique commodities
    const availableCommodities = [...new Set(enrichedRecords.map(r => r.commodity))].sort();

    // Latest arrival date from actual government records
    const latestDate = enrichedRecords.reduce((acc, r) => {
      if (!acc) return r.arrivalDate;
      return r.arrivalDate || acc;
    }, '');

    const result = {
      success: true,
      source: data.source || 'AGMARKNET / data.gov.in (कृषि एवं किसान कल्याण मंत्रालय, भारत सरकार)',
      resourceId: data.resourceId || '9ef84268-d588-465a-a308-a864a43d0070',
      fetchedAtIST: data.updatedAtIST || calendarInfo.fullTimestampIST,
      totalAvailable: data.totalAvailable || enrichedRecords.length,
      records: enrichedRecords,
      mandis: activeReportingMandis,
      officialMandis: enrichedOfficialMandis,
      commodities: availableCommodities,
      latestArrivalDate: latestDate || calendarInfo.formattedDate,
      isCached: data.cached || false,
      isRateLimitProtected: data.isRateLimitProtected || false,
      rateLimitNotice: data.rateLimitNotice || null,
      districtSearched: normDistrict,
      calendarInfo
    };

    // Store in client cache
    clientCache.set(cacheKey, {
      timestamp: Date.now(),
      data: result
    });

    return result;
  } catch (error) {
    console.error('[MandiService] Error fetching mandi prices:', error);
    const msg = error.message || '';
    const isRateLimit = msg.includes('429') || msg.toLowerCase().includes('rate limit') || msg.includes('अनुरोध सीमा');
    const isTimeout = msg.toLowerCase().includes('timeout') || msg.includes('समय-सीमा');
    const isServerDown = msg.includes('500') || msg.includes('502') || msg.includes('503') || msg.includes('504');

    return {
      success: false,
      isRateLimit,
      isTimeout,
      isServerDown,
      error: error.message || 'सरकारी मंडी सर्वर से कनेक्ट करने में विफल',
      records: [],
      mandis: [],
      officialMandis: getOfficialMandisForDistrict(normDistrict),
      commodities: [],
      totalAvailable: 0,
      calendarInfo,
      districtSearched: normDistrict
    };
  }
}
