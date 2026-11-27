/**
 * कृषि सहायक - ओपन-मेटिओ लाइव मौसम सेवा (Open-Meteo Weather Service)
 * 
 * विशेषताएं:
 * 1. Open-Meteo Weather API से वास्तविक समय का मौसम व 7-दिवसीय पूर्वानुमान।
 * 2. WMO मौसम कोड का प्रामाणिक हिंदी अनुवाद।
 * 3. भारत भर के स्थानों की खोज (Open-Meteo Geocoding + Nominatim)।
 * 4. GPS निर्देशांकों से जिले व राज्य का हिंदी में पता लगाना (Reverse Geocoding)।
 * 5. लाइव मौसम आंकड़ों (तापमान, वर्षा, आर्द्रता, हवा) के आधार पर वास्तविक वैज्ञानिक कृषि सलाह।
 */

// प्रमुख भारतीय कृषि जिले व मंडियां (त्वरित चयन हेतु)
export const POPULAR_INDIAN_LOCATIONS = [
  { name: "भोपाल", state: "मध्य प्रदेश", district: "भोपाल", lat: 23.2547, lon: 77.4029 },
  { name: "सीहोर", state: "मध्य प्रदेश", district: "सीहोर", lat: 23.2049, lon: 77.0846 },
  { name: "विदिशा", state: "मध्य प्रदेश", district: "विदिशा", lat: 23.5251, lon: 77.8081 },
  { name: "इंदौर", state: "मध्य प्रदेश", district: "इंदौर", lat: 22.7196, lon: 75.8577 },
  { name: "उज्जैन", state: "मध्य प्रदेश", district: "उज्जैन", lat: 23.1765, lon: 75.7885 },
  { name: "जबलपुर", state: "मध्य प्रदेश", district: "जबलपुर", lat: 23.1815, lon: 79.9864 },
  { name: "जयपुर", state: "राजस्थान", district: "जयपुर", lat: 26.9124, lon: 75.7873 },
  { name: "कोटा", state: "राजस्थान", district: "कोटा", lat: 25.1825, lon: 75.8391 },
  { name: "श्रीगंगानगर", state: "राजस्थान", district: "गंगानगर", lat: 29.9038, lon: 73.8772 },
  { name: "जोधपुर", state: "राजस्थान", district: "जोधपुर", lat: 26.2389, lon: 73.0243 },
  { name: "लखनऊ", state: "उत्तर प्रदेश", district: "लखनऊ", lat: 26.8467, lon: 80.9462 },
  { name: "वाराणसी", state: "उत्तर प्रदेश", district: "वाराणसी", lat: 25.3176, lon: 82.9739 },
  { name: "मुजफ्फरनगर", state: "उत्तर प्रदेश", district: "मुजफ्फरनगर", lat: 29.4727, lon: 77.7085 },
  { name: "कानपुर", state: "उत्तर प्रदेश", district: "कानपुर", lat: 26.4499, lon: 80.3319 },
  { name: "करनाल", state: "हरियाणा", district: "करनाल", lat: 29.6857, lon: 76.9905 },
  { name: "रोहतक", state: "हरियाणा", district: "रोहतक", lat: 28.8955, lon: 76.6066 },
  { name: "हिसार", state: "हरियाणा", district: "हिसार", lat: 29.1492, lon: 75.7217 },
  { name: "लुधियाना", state: "पंजाब", district: "लुधियाना", lat: 30.9010, lon: 75.8573 },
  { name: "बठिंडा", state: "पंजाब", district: "बठिंडा", lat: 30.2110, lon: 74.9455 },
  { name: "अमृतसर", state: "पंजाब", district: "अमृतसर", lat: 31.6340, lon: 74.8723 },
  { name: "नागपुर", state: "महाराष्ट्र", district: "नागपुर", lat: 21.1458, lon: 79.0882 },
  { name: "नासिक", state: "महाराष्ट्र", district: "नासिक", lat: 19.9975, lon: 73.7898 },
  { name: "पुणे", state: "महाराष्ट्र", district: "पुणे", lat: 18.5204, lon: 73.8567 },
  { name: "पटना", state: "बिहार", district: "पटना", lat: 25.5941, lon: 85.1376 },
  { name: "राजकोट", state: "गुजरात", district: "राजकोट", lat: 22.3039, lon: 70.8022 },
  { name: "वारंगल", state: "तेलंगाना", district: "वारंगल", lat: 17.9689, lon: 79.5941 },
];

// WMO मौसम कोड व्याख्या (World Meteorological Organization Codes in Hindi)
export const WMO_WEATHER_CODES = {
  0: { label: "साफ आसमान / खुला मौसम", icon: "sun", severity: "normal" },
  1: { label: "मुख्य रूप से साफ धूप", icon: "sun", severity: "normal" },
  2: { label: "आंशिक बादल", icon: "cloud-sun", severity: "normal" },
  3: { label: "बादल छाए रहेंगे (घना कोहरा/बादल)", icon: "cloud", severity: "normal" },
  45: { label: "कोहरा", icon: "cloud-fog", severity: "warning" },
  48: { label: "जमाव वाला घना कोहरा", icon: "cloud-fog", severity: "warning" },
  51: { label: "हल्की बूंदाबांदी", icon: "cloud-drizzle", severity: "normal" },
  53: { label: "मध्यम बूंदाबांदी", icon: "cloud-drizzle", severity: "normal" },
  55: { label: "तेज बूंदाबांदी", icon: "cloud-drizzle", severity: "warning" },
  56: { label: "शीतल बूंदाबांदी", icon: "cloud-drizzle", severity: "warning" },
  57: { label: "सघन शीतल बूंदाबांदी", icon: "cloud-drizzle", severity: "warning" },
  61: { label: "हल्की वर्षा", icon: "cloud-rain", severity: "normal" },
  63: { label: "मध्यम वर्षा", icon: "cloud-rain", severity: "normal" },
  65: { label: "भारी मूसलाधार वर्षा", icon: "cloud-rain", severity: "danger" },
  66: { label: "हल्की जमाव वर्षा", icon: "cloud-rain", severity: "danger" },
  67: { label: "भारी जमाव वर्षा", icon: "cloud-rain", severity: "danger" },
  71: { label: "हल्की बर्फबारी", icon: "snowflake", severity: "warning" },
  73: { label: "मध्यम बर्फबारी", icon: "snowflake", severity: "warning" },
  75: { label: "भारी बर्फबारी", icon: "snowflake", severity: "danger" },
  77: { label: "ओले / बर्फ के कण", icon: "snowflake", severity: "danger" },
  80: { label: "हल्की बारिश की बौछारें", icon: "cloud-rain", severity: "normal" },
  81: { label: "मध्यम बारिश की बौछारें", icon: "cloud-rain", severity: "normal" },
  82: { label: "तेज आंधी के साथ भारी बौछारें", icon: "cloud-rain", severity: "danger" },
  85: { label: "हल्की बर्फीली बौछारें", icon: "snowflake", severity: "warning" },
  86: { label: "भारी बर्फीली बौछारें", icon: "snowflake", severity: "danger" },
  95: { label: "गरज-चमक के साथ आंधी-तूफान", icon: "cloud-lightning", severity: "danger" },
  96: { label: "हल्के ओलों के साथ तूफान", icon: "cloud-lightning", severity: "danger" },
  99: { label: "भारी ओलावृष्टि के साथ प्रचंड तूफान", icon: "cloud-lightning", severity: "danger" },
};

export function getWeatherCondition(code) {
  return WMO_WEATHER_CODES[code] || { label: "सामान्य मौसम", icon: "cloud-sun", severity: "normal" };
}

// हवा की दिशा का हिंदी अनुवाद (Wind Direction in Hindi)
export function getWindDirectionHindi(degrees) {
  if (degrees === undefined || degrees === null) return "दिशा अनुपलब्ध";
  const deg = Number(degrees);
  if (isNaN(deg)) return "दिशा अनुपलब्ध";

  if (deg >= 337.5 || deg < 22.5) return "उत्तर (N)";
  if (deg >= 22.5 && deg < 67.5) return "उत्तर-पूर्व (NE)";
  if (deg >= 67.5 && deg < 112.5) return "पूर्व (E)";
  if (deg >= 112.5 && deg < 157.5) return "दक्षिण-पूर्व (SE)";
  if (deg >= 157.5 && deg < 202.5) return "दक्षिण (S)";
  if (deg >= 202.5 && deg < 247.5) return "दक्षिण-पश्चिम (SW)";
  if (deg >= 247.5 && deg < 292.5) return "पश्चिम (W)";
  if (deg >= 292.5 && deg < 337.5) return "उत्तर-पश्चिम (NW)";
  return `${Math.round(deg)}°`;
}

/**
 * 1. Open-Meteo Weather API से लाइव डेटा प्राप्त करें
 */
export async function fetchLiveWeatherData(latitude, longitude) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max&timezone=Asia%2FKolkata`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Open-Meteo मौसम डेटा प्राप्त करने में विफल (Status: ${response.status})`);
  }

  const data = await response.json();
  return processWeatherData(data);
}

/**
 * डेटा को प्रोसेस कर किसान अनुकूल प्रारूप में बदलें
 */
function processWeatherData(apiData) {
  const current = apiData.current;
  const daily = apiData.daily;

  const currentCondition = getWeatherCondition(current.weather_code);

  // 7-दिवसीय पूर्वानुमान तैयार करें
  const forecastDays = [];
  const daysOfWeekHindi = ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"];
  const monthsHindi = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];

  if (daily && daily.time) {
    for (let i = 0; i < daily.time.length; i++) {
      const dateObj = new Date(daily.time[i]);
      let dayLabel = "";
      if (i === 0) dayLabel = "आज";
      else if (i === 1) dayLabel = "कल";
      else if (i === 2) dayLabel = "परसों";
      else dayLabel = daysOfWeekHindi[dateObj.getDay()];

      const formattedDate = `${dateObj.getDate()} ${monthsHindi[dateObj.getMonth()].slice(0, 4)}`;
      const dayCondition = getWeatherCondition(daily.weather_code[i]);

      forecastDays.push({
        date: daily.time[i],
        dayLabel,
        formattedDate,
        maxTemp: Math.round(daily.temperature_2m_max[i]),
        minTemp: Math.round(daily.temperature_2m_min[i]),
        conditionText: dayCondition.label,
        conditionIcon: dayCondition.icon,
        rainProb: daily.precipitation_probability_max ? daily.precipitation_probability_max[i] : 0,
        rainSum: daily.precipitation_sum ? daily.precipitation_sum[i] : 0,
        windMax: daily.wind_speed_10m_max ? Math.round(daily.wind_speed_10m_max[i]) : 0,
      });
    }
  }

  // वास्तविक मौसम आंकड़ों के आधार पर गतिशील कृषि सलाह जनरेट करें
  const advisories = generateDynamicAgroAdvisories(current, daily, forecastDays);

  // अंतिम अद्यतन समय का भारतीय मानक समय (IST) हिंदी प्रारूप
  const now = new Date();
  const timeStr = now.toLocaleTimeString('hi-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const dateStr = now.toLocaleDateString('hi-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'long', year: 'numeric' });
  const lastUpdatedFormatted = `${dateStr}, ${timeStr} IST`;

  return {
    latitude: apiData.latitude,
    longitude: apiData.longitude,
    elevation: apiData.elevation,
    current: {
      temp: Math.round(current.temperature_2m),
      feelsLike: Math.round(current.apparent_temperature),
      humidity: current.relative_humidity_2m,
      windSpeed: Math.round(current.wind_speed_10m),
      windDirection: current.wind_direction_10m,
      windDirectionText: getWindDirectionHindi(current.wind_direction_10m),
      precipitation: current.precipitation,
      weatherCode: current.weather_code,
      conditionText: currentCondition.label,
      conditionIcon: currentCondition.icon,
      conditionSeverity: currentCondition.severity,
      time: current.time,
      lastUpdated: lastUpdatedFormatted,
    },
    forecast: forecastDays,
    advisories,
    rawDaily: daily
  };
}

/**
 * वास्तविक आंकड़ों के आधार पर सटीक कृषि सलाह
 */
function generateDynamicAgroAdvisories(current, daily, forecast) {
  const advisories = [];
  const temp = current.temperature_2m;
  const humidity = current.relative_humidity_2m;
  const windSpeed = current.wind_speed_10m;

  // अगले 2 दिनों में अधिकतम वर्षा संभावना
  const next2DaysRainProb = forecast.slice(0, 3).reduce((max, f) => Math.max(max, f.rainProb), 0);
  const next2DaysRainSum = forecast.slice(0, 3).reduce((sum, f) => sum + f.rainSum, 0);

  // 1. सिंचाई सलाह (Irrigation Advisory)
  if (next2DaysRainProb >= 40 || next2DaysRainSum > 5) {
    advisories.push({
      type: "सिंचाई सलाह",
      tone: "warning",
      text: `अगले 48 घंटों में बारिश की संभावना (${next2DaysRainProb}%) है। अनावश्यक भारी सिंचाई टालें ताकि खेत में जलभराव न हो और खाद न बहे।`
    });
  } else if (humidity < 35 || temp > 32) {
    advisories.push({
      type: "सिंचाई सलाह",
      tone: "neutral",
      text: `हवा में शुष्कता (${humidity}%) और तापमान अधिक है। खड़ी फसलों में हल्की सिंचाई (स्प्रिंकलर या ड्रिप) कर नमी बनाए रखें।`
    });
  } else {
    advisories.push({
      type: "सिंचाई सलाह",
      tone: "positive",
      text: `मौसम सामान्य बना हुआ है। फसल की अवस्था अनुसार नियमित सिंचाई चक्र जारी रखें।`
    });
  }

  // 2. कीटनाशक / पोषक तत्व छिड़काव सलाह (Spraying Advisory)
  if (windSpeed >= 16) {
    advisories.push({
      type: "छिड़काव सलाह",
      tone: "danger",
      text: `हवा की गति तेज (${Math.round(windSpeed)} किमी/घंटा) है। तेज हवा में कीटनाशक या टॉनिक का छिड़काव न करें, हवा शांत होने की प्रतीक्षा करें।`
    });
  } else if (next2DaysRainProb >= 50) {
    advisories.push({
      type: "छिड़काव सलाह",
      tone: "warning",
      text: `बारिश की संभावना (${next2DaysRainProb}%) के कारण पत्तों से दवा धुलने का जोखिम है। छिड़काव बारिश के बाद ही करें।`
    });
  } else {
    advisories.push({
      type: "छिड़काव सलाह",
      tone: "positive",
      text: `हवा की गति अनुकूल (${Math.round(windSpeed)} किमी/घंटा) है। सुबह 8 से 11 बजे अथवा दोपहर 3 बजे के बाद छिड़काव करना सुरक्षित रहेगा।`
    });
  }

  // 3. तापमान एवं फसल सुरक्षा सलाह (Temperature & Crop Safety)
  const minTempNextDays = forecast.slice(0, 4).reduce((min, f) => Math.min(min, f.minTemp), 99);
  const maxTempNextDays = forecast.slice(0, 4).reduce((max, f) => Math.max(max, f.maxTemp), -99);

  if (minTempNextDays <= 8) {
    advisories.push({
      type: "पाला / ठंड सुरक्षा",
      tone: "warning",
      text: `रात का तापमान गिरकर ${minTempNextDays}°C तक जाने का अनुमान है। दलहनी (चना, मटर) व सब्जी फसलों में पाले से बचाव हेतु खेत की मेड़ों पर धुआं करें अथवा हल्की सिंचाई करें।`
    });
  } else if (maxTempNextDays >= 36) {
    advisories.push({
      type: "गर्मी / लू सुरक्षा",
      tone: "warning",
      text: `अधिकतम तापमान ${maxTempNextDays}°C तक पहुंच सकता है। नई रोपित फसलों में दोपहर की तेज धूप से बचाव हेतु मल्चिंग का प्रयोग करें।`
    });
  } else {
    advisories.push({
      type: "फसल वृद्धि स्थिति",
      tone: "positive",
      text: `वर्तमान तापमान (${Math.round(temp)}°C) रबी व खरीफ फसलों की वानस्पतिक वृद्धि और कल्ले फूटने के लिए अनुकूल है।`
    });
  }

  return advisories;
}

/**
 * 2. GPS निर्देशांकों से शहर/जिले का नाम प्राप्त करें (Reverse Geocoding)
 */
export async function reverseGeocodeCoords(latitude, longitude) {
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=hi`
    );
    if (res.ok) {
      const data = await res.json();
      const city = data.city || data.locality || data.principalSubdivision || "स्थानीय क्षेत्र";
      const district = data.localityInfo?.administrative?.find(a => a.adminLevel === 5)?.name || "";
      const state = data.principalSubdivision || "भारत";
      return {
        name: city,
        district: district ? district.replace(" जिला", "").replace(" District", "") : city,
        state: state,
        fullName: `${city}${district && district !== city ? ` (${district})` : ""}, ${state}`,
        lat: latitude,
        lon: longitude
      };
    }
  } catch (err) {
    console.warn("BigDataCloud reverse geocode error:", err);
  }

  // Fallback to coordinates
  return {
    name: "मेरा लाइव स्थान",
    district: "",
    state: "भारत",
    fullName: `लाइव GPS स्थान (${latitude.toFixed(2)}°N, ${longitude.toFixed(2)}°E)`,
    lat: latitude,
    lon: longitude
  };
}

/**
 * 3. भारत भर में स्थान खोजें (Search Locations across India)
 */
export async function searchLocationsAcrossIndia(query) {
  const q = query.trim();
  if (!q || q.length < 2) return [];

  const results = [];

  // A. पहले पूर्व-परिभाषित प्रमुख भारतीय कृषि जिलों में खोजें
  const localMatches = POPULAR_INDIAN_LOCATIONS.filter(loc => 
    loc.name.toLowerCase().includes(q.toLowerCase()) ||
    loc.state.toLowerCase().includes(q.toLowerCase()) ||
    loc.district.toLowerCase().includes(q.toLowerCase())
  );
  localMatches.forEach(m => {
    results.push({
      id: `local-${m.name}-${m.state}`,
      name: m.name,
      district: m.district,
      state: m.state,
      fullName: `${m.name}, ${m.state}`,
      lat: m.lat,
      lon: m.lon,
      source: "कृषि केंद्र"
    });
  });

  // B. Open-Meteo Geocoding API से खोजें
  try {
    const geocodeUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&country_code=IN`;
    const res = await fetch(geocodeUrl);
    if (res.ok) {
      const data = await res.json();
      if (data.results && data.results.length > 0) {
        data.results.forEach(item => {
          // डुप्लिकेट से बचें
          const isDuplicate = results.some(r => 
            Math.abs(r.lat - item.latitude) < 0.05 && Math.abs(r.lon - item.longitude) < 0.05
          );
          if (!isDuplicate) {
            const district = item.admin2 || item.admin3 || "";
            const state = item.admin1 || "भारत";
            results.push({
              id: `om-${item.id}`,
              name: item.name,
              district: district.replace(" District", ""),
              state: state,
              fullName: `${item.name}${district ? `, ${district.replace(" District", "")}` : ""}, ${state}`,
              lat: item.latitude,
              lon: item.longitude,
              source: "अखिल भारतीय"
            });
          }
        });
      }
    }
  } catch (err) {
    console.warn("Open-Meteo Geocoding fetch error:", err);
  }

  // C. यदि हिंदी देवनागरी में टाइप किया हो और Open-Meteo में परिणाम कम हों, तो OpenStreetMap Nominatim से भी खोजें
  const hasDevanagari = /[\u0900-\u097F]/.test(q);
  if (hasDevanagari && results.length < 3) {
    try {
      const osmUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&countrycodes=in&accept-language=hi&limit=5`;
      const res = await fetch(osmUrl, {
        headers: { "Accept-Language": "hi" }
      });
      if (res.ok) {
        const osmData = await res.json();
        osmData.forEach((item, idx) => {
          const lat = parseFloat(item.lat);
          const lon = parseFloat(item.lon);
          const isDuplicate = results.some(r => 
            Math.abs(r.lat - lat) < 0.05 && Math.abs(r.lon - lon) < 0.05
          );
          if (!isDuplicate) {
            results.push({
              id: `osm-${idx}-${lat}`,
              name: item.name || q,
              district: "",
              state: item.display_name.split(",").slice(-2, -1)[0]?.trim() || "भारत",
              fullName: item.display_name.split(",").slice(0, 3).join(", "),
              lat: lat,
              lon: lon,
              source: "OSM भारत"
            });
          }
        });
      }
    } catch (err) {
      console.warn("Nominatim fetch error:", err);
    }
  }

  return results;
}
