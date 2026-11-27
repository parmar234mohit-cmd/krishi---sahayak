import React, { useState, useEffect, useCallback } from 'react';
import { WeatherContext } from './weatherContextCore';
import {
  fetchLiveWeatherData,
  reverseGeocodeCoords,
} from '../services/weatherService';
import {
  getCoordinatesForSelection,
  isWithinMadhyaPradesh,
  findNearestDistrict,
  findNearestTehsil,
  getDistrictById,
  getTehsilById
} from '../services/mpLocationService';
import { resolveVillageCoordinates } from '../services/villageGeocodingService';

const DEFAULT_LOCATION = {
  name: "भोपाल",
  district: "भोपाल",
  districtId: "396",
  tehsil: "हुजूर",
  tehsilId: "3413",
  village: null,
  villageId: null,
  state: "मध्य प्रदेश",
  fullName: "हुजूर, जिला भोपाल (मध्य प्रदेश)",
  lat: 23.2547,
  lon: 77.4029,
  isExact: false,
  isApproximate: false,
  accuracyLabel: "तहसील मुख्यालय",
  coordinateSource: "हुजूर तहसील मुख्यालय",
  isGps: false,
  isMP: true
};

// Weather Provider Component (Fast Refresh Compatible)
export function WeatherProvider({ children }) {
  const [selectedLocation, setSelectedLocation] = useState(() => {
    try {
      const saved = localStorage.getItem('krishi_selected_location');
      return saved ? JSON.parse(saved) : DEFAULT_LOCATION;
    } catch {
      return DEFAULT_LOCATION;
    }
  });

  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Geocoding status
  const [isGeocoding, setIsGeocoding] = useState(false);

  // GPS state
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState(null);
  const [isGpsActive, setIsGpsActive] = useState(false);

  // Save selected location
  useEffect(() => {
    try {
      localStorage.setItem('krishi_selected_location', JSON.stringify(selectedLocation));
    } catch (e) {
      console.warn("Storage save failed:", e);
    }
  }, [selectedLocation]);

  // Fetch weather when selectedLocation changes
  const loadWeather = useCallback(async (loc) => {
    const targetLoc = loc || selectedLocation;
    if (!targetLoc || !targetLoc.lat || !targetLoc.lon) return;

    setLoading(true);
    setError(null);

    try {
      const data = await fetchLiveWeatherData(targetLoc.lat, targetLoc.lon);
      setWeatherData(data);
    } catch (err) {
      console.error("Open-Meteo Weather Fetch Error:", err);
      setWeatherData(null); // Never display fake or stale data as live data on failure
      setError(err.message || "मौसम डेटा प्राप्त करने में असमर्थ। कृपया इंटरनेट कनेक्शन जांचें।");
    } finally {
      setLoading(false);
    }
  }, [selectedLocation]);

  useEffect(() => {
    loadWeather();
  }, [selectedLocation, loadWeather]);

  // GPS Location Detection
  const detectGpsLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setGpsError("आपके ब्राउज़र में GPS स्थान पहचान उपलब्ध नहीं है। कृपया मैन्युअल रूप से खोजें।");
      return;
    }

    setGpsLoading(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        const inMP = isWithinMadhyaPradesh(lat, lon);

        try {
          if (inMP) {
            // Find nearest MP District and Tehsil
            const nearestDist = findNearestDistrict(lat, lon);
            const nearestTehsil = nearestDist ? findNearestTehsil(lat, lon, nearestDist.id) : null;

            const newLoc = {
              name: nearestTehsil ? (nearestTehsil.nameHi || nearestTehsil.name) : (nearestDist?.nameHi || "मध्य प्रदेश"),
              district: nearestDist ? nearestDist.nameHi : "",
              districtId: nearestDist ? nearestDist.id : null,
              tehsil: nearestTehsil ? (nearestTehsil.nameHi || nearestTehsil.name) : null,
              tehsilId: nearestTehsil ? nearestTehsil.id : null,
              village: null,
              villageId: null,
              state: "मध्य प्रदेश",
              fullName: nearestTehsil
                ? `तहसील ${nearestTehsil.nameHi || nearestTehsil.name}, जिला ${nearestDist.nameHi} (GPS लाइव)`
                : `${nearestDist?.nameHi || 'मध्य प्रदेश'} (GPS लाइव)`,
              lat: Number(lat.toFixed(4)),
              lon: Number(lon.toFixed(4)),
              isExact: true,
              isApproximate: false,
              accuracyLabel: "सटीक GPS उपकरण निर्देशांक",
              coordinateSource: "ब्राउज़र GPS वास्तविक अक्षांश-देशांतर",
              isGps: true,
              isMP: true
            };

            setSelectedLocation(newLoc);
            setIsGpsActive(true);
            await loadWeather(newLoc);
          } else {
            // Outside MP - reverse geocode across India
            const locDetails = await reverseGeocodeCoords(lat, lon);
            const newLoc = {
              name: locDetails.name,
              district: locDetails.district,
              state: locDetails.state,
              fullName: `${locDetails.fullName} (मध्य प्रदेश से बाहर)`,
              lat: Number(lat.toFixed(4)),
              lon: Number(lon.toFixed(4)),
              isExact: true,
              isApproximate: false,
              accuracyLabel: "सटीक GPS उपकरण निर्देशांक",
              coordinateSource: "ब्राउज़र GPS वास्तविक निर्देशांक",
              isGps: true,
              isMP: false
            };

            setSelectedLocation(newLoc);
            setIsGpsActive(true);
            await loadWeather(newLoc);
          }
        } catch (err) {
          console.error("GPS Reverse Geocoding Error:", err);
          const fallbackLoc = {
            name: "GPS स्थान",
            district: "",
            state: inMP ? "मध्य प्रदेश" : "भारत",
            fullName: `GPS स्थान (${lat.toFixed(2)}°N, ${lon.toFixed(2)}°E)`,
            lat: Number(lat.toFixed(4)),
            lon: Number(lon.toFixed(4)),
            isExact: true,
            isApproximate: false,
            accuracyLabel: "सटीक GPS उपकरण निर्देशांक",
            coordinateSource: "ब्राउज़र GPS",
            isGps: true,
            isMP: inMP
          };
          setSelectedLocation(fallbackLoc);
          setIsGpsActive(true);
          await loadWeather(fallbackLoc);
        } finally {
          setGpsLoading(false);
        }
      },
      (err) => {
        setGpsLoading(false);
        let msg = "स्थान प्राप्त नहीं हो सका।";
        if (err.code === 1) {
          msg = "GPS अनुमति अस्वीकार (Denied) कर दी गई। आप नीचे मध्य प्रदेश जिला/तहसील/ग्राम सूची से अपना क्षेत्र चुन सकते हैं।";
        } else if (err.code === 2) {
          msg = "डिवाइस स्थान उपलब्ध नहीं है। कृपया अपने फोन या कंप्यूटर में लोकेशन (GPS) चालू करें।";
        } else if (err.code === 3) {
          msg = "स्थान का पता लगाने में समय समाप्त (Timeout) हो गया। कृपया पुनः प्रयास करें।";
        }
        setGpsError(msg);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
    );
  }, [loadWeather]);

  // Select location via MP hierarchy (District -> Tehsil -> Village)
  const selectMPLocation = useCallback(async ({ districtId, tehsilId, villageId, villageObj }) => {
    if (!districtId) return;

    const district = getDistrictById(districtId);
    if (!district) return;
    const tehsil = getTehsilById(tehsilId);

    // Initial baseline coordinates from Tehsil or District HQ
    const fallbackLat = tehsil ? tehsil.lat : district.lat;
    const fallbackLon = tehsil ? tehsil.lon : district.lon;
    const fallbackSourceName = tehsil
      ? `${tehsil.nameHi || tehsil.name} तहसील मुख्यालय`
      : `${district.nameHi} जिला मुख्यालय`;

    // If a village is selected, resolve its actual geographic coordinates
    if (villageId && villageObj) {
      setIsGeocoding(true);
      try {
        const resolved = await resolveVillageCoordinates({
          villageId,
          villageName: villageObj.name,
          villageNameHi: villageObj.nameHi,
          tehsilId,
          tehsilName: tehsil ? (tehsil.name || tehsil.nameHi) : null,
          districtId,
          districtName: district.name,
          fallbackLat,
          fallbackLon,
          fallbackSourceName
        });

        const vName = villageObj.nameHi || villageObj.name;
        const newLoc = {
          name: vName,
          district: district.nameHi,
          districtId: String(districtId),
          tehsil: tehsil ? (tehsil.nameHi || tehsil.name) : null,
          tehsilId: tehsilId ? String(tehsilId) : null,
          village: vName,
          villageId: String(villageId),
          villageNameEn: villageObj.name,
          state: "मध्य प्रदेश",
          fullName: `${vName}, तहसील ${tehsil?.nameHi || tehsil?.name || ''}, जिला ${district.nameHi}`,
          lat: resolved.lat,
          lon: resolved.lon,
          isExact: resolved.isExact,
          isApproximate: resolved.isApproximate,
          accuracyLabel: resolved.accuracyLabel,
          coordinateSource: resolved.coordinateSource,
          sourceProvider: resolved.sourceProvider,
          resolvedPlaceName: resolved.resolvedPlaceName,
          isGps: false,
          isMP: true
        };

        setSelectedLocation(newLoc);
        setIsGpsActive(false);
        setGpsError(null);
        await loadWeather(newLoc);
      } catch (err) {
        console.error("Village coordinate resolution error:", err);
      } finally {
        setIsGeocoding(false);
      }
      return;
    }

    // Tehsil level selection
    if (tehsil) {
      const newLoc = {
        name: tehsil.nameHi || tehsil.name,
        district: district.nameHi,
        districtId: String(districtId),
        tehsil: tehsil.nameHi || tehsil.name,
        tehsilId: String(tehsilId),
        village: null,
        villageId: null,
        state: "मध्य प्रदेश",
        fullName: `तहसील ${tehsil.nameHi || tehsil.name}, जिला ${district.nameHi}`,
        lat: tehsil.lat,
        lon: tehsil.lon,
        isExact: tehsil.hasExactCoord,
        isApproximate: !tehsil.hasExactCoord,
        accuracyLabel: tehsil.hasExactCoord ? "तहसील मुख्यालय निर्देशांक" : "जिला मुख्यालय (अनुमानित)",
        coordinateSource: tehsil.hasExactCoord
          ? `${tehsil.nameHi || tehsil.name} तहसील मुख्यालय`
          : `${district.nameHi} जिला मुख्यालय (अनुमानित)`,
        sourceProvider: "LGD",
        isGps: false,
        isMP: true
      };

      setSelectedLocation(newLoc);
      setIsGpsActive(false);
      setGpsError(null);
      await loadWeather(newLoc);
      return;
    }

    // District level selection
    const newLoc = {
      name: district.nameHi,
      district: district.nameHi,
      districtId: String(districtId),
      tehsil: null,
      tehsilId: null,
      village: null,
      villageId: null,
      state: "मध्य प्रदेश",
      fullName: `जिला ${district.nameHi}, मध्य प्रदेश`,
      lat: district.lat,
      lon: district.lon,
      isExact: true,
      isApproximate: false,
      accuracyLabel: "जिला मुख्यालय निर्देशांक",
      coordinateSource: `${district.nameHi} जिला मुख्यालय`,
      sourceProvider: "LGD",
      isGps: false,
      isMP: true
    };

    setSelectedLocation(newLoc);
    setIsGpsActive(false);
    setGpsError(null);
    await loadWeather(newLoc);
  }, [loadWeather]);

  // Select location manually (e.g. from general search)
  const selectLocation = useCallback((loc) => {
    setSelectedLocation({
      name: loc.name,
      district: loc.district || "",
      districtId: loc.districtId || null,
      tehsil: loc.tehsil || null,
      tehsilId: loc.tehsilId || null,
      village: loc.village || null,
      villageId: loc.villageId || null,
      state: loc.state || "",
      fullName: loc.fullName || `${loc.name}, ${loc.state}`,
      lat: Number(loc.lat),
      lon: Number(loc.lon),
      isExact: true,
      isApproximate: false,
      accuracyLabel: "स्थान खोज निर्देशांक",
      coordinateSource: loc.coordinateSource || "स्थान खोज निर्देशांक (Geocoding API)",
      isGps: false,
      isMP: loc.state?.includes("मध्य प्रदेश") || isWithinMadhyaPradesh(loc.lat, loc.lon)
    });
    setIsGpsActive(false);
    setGpsError(null);
  }, []);

  const refreshWeather = useCallback(() => {
    return loadWeather();
  }, [loadWeather]);

  return (
    <WeatherContext.Provider
      value={{
        selectedLocation,
        weatherData,
        loading,
        error,
        isGeocoding,
        gpsLoading,
        gpsError,
        isGpsActive,
        detectGpsLocation,
        selectLocation,
        selectMPLocation,
        refreshWeather,
      }}
    >
      {children}
    </WeatherContext.Provider>
  );
}

export default WeatherProvider;
