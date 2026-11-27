import React, { useState, useEffect, useRef } from 'react';
import { useWeather } from '../../context/useWeather';
import MPLocationSelector from './MPLocationSelector';
import {
  POPULAR_INDIAN_LOCATIONS,
  searchLocationsAcrossIndia
} from '../../services/weatherService';
import {
  CloudSun,
  Droplets,
  Wind,
  Thermometer,
  CloudRain,
  MapPin,
  Calendar,
  AlertCircle,
  HelpCircle,
  RefreshCw,
  Sun,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudLightning,
  Snowflake,
  Sprout,
  Navigation,
  Search,
  CheckCircle2,
  X,
  Compass,
  Radio,
  Info,
  Layers,
  ChevronRight
} from 'lucide-react';

export default function WeatherSection() {
  const {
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
  } = useWeather();

  const [locationMode, setLocationMode] = useState('mp'); // 'mp' | 'all-india'
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshSuccessNotice, setRefreshSuccessNotice] = useState(null);

  const searchContainerRef = useRef(null);

  // Close search dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setShowSearchDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced live location search across India
  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.trim().length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(async () => {
      try {
        const results = await searchLocationsAcrossIndia(searchQuery);
        setSearchResults(results);
        setShowSearchDropdown(true);
      } catch (err) {
        console.error("Location Search Error:", err);
      } finally {
        setIsSearching(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSelectSearchResult = (loc) => {
    selectLocation(loc);
    setSearchQuery('');
    setShowSearchDropdown(false);
    setSearchResults([]);
  };

  const handleQuickDropdownChange = (e) => {
    const val = e.target.value;
    const found = POPULAR_INDIAN_LOCATIONS.find((loc) => `${loc.name}-${loc.state}` === val);
    if (found) {
      selectLocation(found);
    }
  };

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshWeather();
      setRefreshSuccessNotice("मौसम का डेटा सफलतापूर्वक अद्यतित किया गया!");
      setTimeout(() => setRefreshSuccessNotice(null), 3000);
    } catch {
      // error handled by context
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleMPLocationSelect = (selection) => {
    selectMPLocation(selection);
  };

  // Helper to render appropriate weather icon
  const renderWeatherIcon = (iconName, className = "w-6 h-6") => {
    switch (iconName) {
      case 'sun':
        return <Sun className={`${className} text-amber-500`} />;
      case 'cloud-sun':
        return <CloudSun className={`${className} text-amber-500`} />;
      case 'cloud':
        return <Cloud className={`${className} text-slate-400`} />;
      case 'cloud-fog':
        return <CloudFog className={`${className} text-slate-400`} />;
      case 'cloud-drizzle':
        return <CloudDrizzle className={`${className} text-blue-400`} />;
      case 'cloud-rain':
        return <CloudRain className={`${className} text-blue-600`} />;
      case 'cloud-lightning':
        return <CloudLightning className={`${className} text-amber-600`} />;
      case 'snowflake':
        return <Snowflake className={`${className} text-sky-400`} />;
      default:
        return <CloudSun className={`${className} text-amber-500`} />;
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
      
      {/* Header bar */}
      <div className="p-4 sm:p-5 border-b border-slate-100 bg-gradient-to-r from-emerald-50/80 via-teal-50/40 to-emerald-50/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        
        {/* Title */}
        <div className="flex items-center space-x-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-600 to-green-700 text-white flex items-center justify-center shadow-md shadow-emerald-700/10 shrink-0">
            <CloudSun className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                मौसम की जानकारी (Live Weather)
              </h2>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1.5 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
                <span>Open-Meteo API लाइव</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              मध्य प्रदेश के सभी 55 जिले, 422 तहसील व 55,777 गाँवों हेतु उपग्रह-सत्यापित मौसम एवं कृषि सलाह
            </p>
          </div>
        </div>

        {/* Location Actions: GPS & Refresh */}
        <div className="flex items-center gap-2 self-start lg:self-auto flex-wrap">
          
          {/* GPS Auto Detection Button */}
          <button
            onClick={detectGpsLocation}
            disabled={gpsLoading}
            className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all shadow-2xs ${
              isGpsActive
                ? 'bg-emerald-600 text-white border-emerald-600 ring-2 ring-emerald-500/20'
                : 'bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 border-slate-300'
            }`}
            title="ब्राउज़र GPS द्वारा मेरा वर्तमान स्थान पता करें"
          >
            <Navigation className={`w-4 h-4 ${gpsLoading ? 'animate-spin text-emerald-600' : isGpsActive ? 'text-white' : 'text-emerald-600'}`} />
            <span>{gpsLoading ? 'स्थान खोज रहे हैं...' : isGpsActive ? 'GPS स्थान सक्रिय' : 'मेरा लाइव स्थान (GPS)'}</span>
          </button>

          {/* Refresh Button */}
          <button
            onClick={handleManualRefresh}
            disabled={isRefreshing || loading}
            className="p-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 transition-colors shadow-2xs disabled:opacity-50"
            title="ताज़ा मौसम डेटा प्राप्त करें (Manual Refresh)"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing || loading ? 'animate-spin text-emerald-600' : ''}`} />
          </button>
        </div>

      </div>

      {/* GPS Notice / Alerts */}
      {gpsError && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-xs text-amber-900 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-bold">GPS सूचना: </span>
            {gpsError}
          </div>
        </div>
      )}

      {/* Refresh Success Notice */}
      {refreshSuccessNotice && (
        <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-2 text-xs font-semibold text-emerald-900 flex items-center justify-center gap-1.5 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{refreshSuccessNotice}</span>
        </div>
      )}

      {/* Location Selector Tabs & Panel */}
      <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/80">
        
        {/* Selector Mode Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-1 p-1 bg-slate-200/80 rounded-xl w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setLocationMode('mp')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold text-center transition-all ${
                locationMode === 'mp'
                  ? 'bg-white text-emerald-800 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="sm:hidden">म.प्र. चयन (जिला · तहसील · ग्राम)</span>
              <span className="hidden sm:inline">मध्य प्रदेश प्रशासनिक चयन (जिला · तहसील · ग्राम)</span>
            </button>
            <button
              type="button"
              onClick={() => setLocationMode('all-india')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold text-center transition-all ${
                locationMode === 'all-india'
                  ? 'bg-white text-emerald-800 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="sm:hidden">अखिल भारतीय खोज</span>
              <span className="hidden sm:inline">अखिल भारतीय खोज (All-India Search)</span>
            </button>
          </div>

          <span className="text-[11px] text-slate-500 hidden md:inline font-medium">
            LGD आधिकारिक सरकारी डेटाबेस समर्थित
          </span>
        </div>

        {/* MP 3-Tier Selector Component */}
        {locationMode === 'mp' ? (
          <MPLocationSelector
            onLocationSelect={handleMPLocationSelect}
            initialSelection={{
              districtId: selectedLocation.districtId || '396',
              tehsilId: selectedLocation.tehsilId || '3413',
              villageId: selectedLocation.villageId || ''
            }}
          />
        ) : (
          /* All-India Search Component */
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center bg-white p-4 rounded-xl border border-slate-200">
            {/* All-India Live Search Input with Dropdown */}
            <div className="md:col-span-7 relative" ref={searchContainerRef}>
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => {
                    if (searchResults.length > 0) setShowSearchDropdown(true);
                  }}
                  placeholder="भारत में कोई भी शहर या जिला खोजें (उदा. कोटा, करनाल, रोहतक)..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-9 py-2.5 text-xs sm:text-sm font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none shadow-2xs"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                {isSearching ? (
                  <RefreshCw className="w-4 h-4 text-emerald-600 animate-spin absolute right-3 top-3" />
                ) : searchQuery ? (
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSearchResults([]);
                      setShowSearchDropdown(false);
                    }}
                    className="text-slate-400 hover:text-slate-600 absolute right-3 top-2.5"
                  >
                    <X className="w-4 h-4" />
                  </button>
                ) : null}
              </div>

              {/* Autocomplete Results */}
              {showSearchDropdown && searchResults.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-2xl shadow-xl border border-slate-200 z-50 max-h-72 overflow-y-auto divide-y divide-slate-100">
                  <div className="p-2 bg-slate-50 text-[11px] font-bold text-slate-600 uppercase tracking-wider flex justify-between items-center">
                    <span>उपलब्ध स्थान परिणाम ({searchResults.length})</span>
                    <span className="text-emerald-700 lowercase">चुनने के लिए क्लिक करें</span>
                  </div>
                  {searchResults.map((loc) => (
                    <button
                      key={loc.id}
                      onClick={() => handleSelectSearchResult(loc)}
                      className="w-full text-left p-3 hover:bg-emerald-50/70 transition-colors flex items-center justify-between group"
                    >
                      <div className="flex items-center space-x-2.5">
                        <MapPin className="w-4 h-4 text-emerald-600 shrink-0 group-hover:scale-110 transition-transform" />
                        <div>
                          <span className="text-xs sm:text-sm font-bold text-slate-800 block">
                            {loc.name} {loc.district && loc.district !== loc.name ? `(${loc.district})` : ''}
                          </span>
                          <span className="text-[11px] text-slate-500 block">
                            {loc.state} • अक्षांश: {loc.lat.toFixed(2)}°, देशांतर: {loc.lon.toFixed(2)}°
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-semibold group-hover:bg-emerald-100 group-hover:text-emerald-800">
                        चुनें →
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Selector */}
            <div className="md:col-span-5 flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-600 whitespace-nowrap shrink-0 hidden sm:inline">
                त्वरित चयन:
              </span>
              <div className="relative w-full">
                <select
                  value={`${selectedLocation.name}-${selectedLocation.state}`}
                  onChange={handleQuickDropdownChange}
                  className="w-full appearance-none bg-slate-50 border border-slate-300 text-slate-800 text-xs sm:text-sm font-medium rounded-xl pl-8 pr-8 py-2.5 focus:ring-2 focus:ring-emerald-500 focus:outline-none shadow-2xs cursor-pointer"
                >
                  {POPULAR_INDIAN_LOCATIONS.map((loc) => (
                    <option key={`${loc.name}-${loc.state}`} value={`${loc.name}-${loc.state}`}>
                      {loc.name} ({loc.state})
                    </option>
                  ))}
                </select>
                <MapPin className="w-4 h-4 text-emerald-600 absolute left-2.5 top-3 pointer-events-none" />
              </div>
            </div>
          </div>
        )}

        {/* Geocoding in progress indicator */}
        {isGeocoding && (
          <div className="mt-3 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-center gap-2 animate-pulse">
            <RefreshCw className="w-4 h-4 text-emerald-600 animate-spin shrink-0" />
            <span className="font-semibold">
              चयनित गाँव के वास्तविक उपग्रह निर्देशांक OpenStreetMap / Open-Meteo से खोजे जा रहे हैं...
            </span>
          </div>
        )}

        {/* Selected Location & Accurate Coordinates Disclosure Card */}
        <div className="mt-4 p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3.5">
          
          <div className="flex items-start sm:items-center space-x-3">
            <span className={`inline-flex items-center gap-1 font-bold px-2.5 py-1 rounded-xl text-xs shrink-0 ${
              isGpsActive ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-slate-100 text-slate-800 border border-slate-200'
            }`}>
              {isGpsActive ? <Radio className="w-3.5 h-3.5 text-emerald-600 animate-pulse" /> : <MapPin className="w-3.5 h-3.5 text-emerald-700" />}
              {isGpsActive ? 'लाइव GPS स्थान' : 'मौसम स्थान'}
            </span>
            
            <div>
              <div className="font-extrabold text-slate-900 text-sm sm:text-base flex items-center gap-1.5 flex-wrap">
                {selectedLocation.village && (
                  <>
                    <span className="text-emerald-800 font-black">ग्राम {selectedLocation.village}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  </>
                )}
                {selectedLocation.tehsil && (
                  <>
                    <span className="text-slate-800">तहसील {selectedLocation.tehsil}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  </>
                )}
                <span className="text-slate-700">जिला {selectedLocation.district || selectedLocation.name}</span>
                <span className="text-xs font-semibold text-slate-500">({selectedLocation.state || 'मध्य प्रदेश'})</span>
              </div>

              {/* Accuracy Status Badge & Source Disclosure */}
              <div className="flex flex-wrap items-center gap-2 mt-1.5">
                {selectedLocation.isExact ? (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    <span>सटीक ग्राम निर्देशांक (सत्यापित {selectedLocation.sourceProvider || 'OSM'})</span>
                  </span>
                ) : selectedLocation.isApproximate ? (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3 text-amber-700" />
                    <span>निकटतम प्रतिनिधि निर्देशांक (सटीक ग्राम बिंदु अनुपलब्ध)</span>
                  </span>
                ) : (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                    {selectedLocation.accuracyLabel || 'मानक निर्देशांक'}
                  </span>
                )}

                <span className="text-[11px] text-slate-500">
                  स्रोत: {selectedLocation.coordinateSource}
                </span>
              </div>

              {/* Explicit disclosure that district weather is never passed off as exact village weather */}
              {selectedLocation.isApproximate && selectedLocation.village && (
                <p className="text-[10px] text-amber-800/90 mt-1 font-medium bg-amber-50/70 px-2 py-1 rounded border border-amber-200/50">
                  ℹ️ सूचना: इस गाँव के व्यक्तिगत उपग्रह निर्देशांक उपलब्ध न होने से निकटतम प्रतिनिधि स्थान ({selectedLocation.tehsil || selectedLocation.district} मुख्यालय) का मौसम प्रदर्शित है। इसे कभी भी जिला मुख्यालय का सटीक ग्राम मौसम नहीं माना जा सकता।
                </p>
              )}
            </div>
          </div>

          {/* Coordinates Tag */}
          <div className="flex items-center space-x-2 text-xs text-slate-700 font-mono bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 self-start md:self-auto shrink-0 shadow-2xs">
            <span className="font-semibold text-slate-900">{selectedLocation.lat?.toFixed(4)}° N</span>
            <span className="text-slate-400">·</span>
            <span className="font-semibold text-slate-900">{selectedLocation.lon?.toFixed(4)}° E</span>
          </div>

        </div>

      </div>

      {/* Main Content Area */}
      <div className="p-4 sm:p-6">
        
        {/* Loading State */}
        {loading ? (
          <div className="py-16 text-center rounded-2xl bg-slate-50 border-2 border-dashed border-slate-200">
            <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-emerald-600 text-white flex items-center justify-center animate-spin shadow-md">
              <RefreshCw className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800">
              Open-Meteo उपग्रह से लाइव मौसम प्राप्त हो रहा है...
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {selectedLocation.name} ({selectedLocation.lat}°, {selectedLocation.lon}°) के आंकड़े लोड हो रहे हैं
            </p>
          </div>
        ) : error ? (
          <div className="py-12 text-center rounded-2xl bg-red-50/60 border border-red-200 p-6">
            <AlertCircle className="w-10 h-10 mx-auto text-red-600 mb-2" />
            <h3 className="text-base font-bold text-red-900">
              मौसम डेटा प्राप्त करने में समस्या आई
            </h3>
            <p className="text-xs sm:text-sm text-red-700 max-w-md mx-auto mt-1">
              {error}
            </p>
            <button
              onClick={handleManualRefresh}
              className="mt-4 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-colors"
            >
              पुनः प्रयास करें
            </button>
          </div>
        ) : weatherData ? (
          <div>
            
            {/* Real Data Status Badge with Source Attribution */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-emerald-50/70 rounded-xl border border-emerald-200/90 text-xs text-emerald-950">
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse"></span>
                <span className="font-bold">सत्यापित वास्तविक मौसम:</span>
                <span>Weather data by Open-Meteo (WMO अंतर्राष्ट्रीय मानक)</span>
              </span>
              <span className="text-[11px] font-semibold text-emerald-800">
                अंतिम अद्यतन: {weatherData.current.lastUpdated} (IST)
              </span>
            </div>

            {/* Primary Weather Card */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              
              {/* Current Temperature & Condition */}
              <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-emerald-600 via-emerald-700 to-green-800 text-white shadow-md shadow-emerald-700/15 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start">
                    <span className="text-xs uppercase font-bold text-emerald-100 tracking-wider">
                      वर्तमान तापमान
                    </span>
                    <span className="text-[11px] bg-emerald-900/60 border border-emerald-400/30 px-2.5 py-0.5 rounded-full text-emerald-100 font-semibold">
                      लाइव उपग्रह
                    </span>
                  </div>
                  
                  <div className="mt-4 flex items-baseline space-x-3">
                    <span className="text-5xl sm:text-6xl font-extrabold tracking-tight">
                      {weatherData.current.temp}°C
                    </span>
                    <span className="text-xs sm:text-sm font-medium text-emerald-100">
                      (महसूस: {weatherData.current.feelsLike}°C)
                    </span>
                  </div>

                  <div className="mt-3 flex items-center space-x-2">
                    {renderWeatherIcon(weatherData.current.conditionIcon, "w-6 h-6 text-amber-300")}
                    <span className="text-base sm:text-lg font-bold text-white">
                      {weatherData.current.conditionText}
                    </span>
                  </div>
                </div>

                <div className="mt-5 pt-3.5 border-t border-emerald-500/40 flex items-center justify-between text-xs text-emerald-100 font-medium">
                  <span>हवा: {weatherData.current.windSpeed} किमी/घंटा</span>
                  <span>नमी: {weatherData.current.humidity}%</span>
                </div>
              </div>

              {/* 5 Key Farm Climate Indicators Grid */}
              <div className="md:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-3">
                
                {/* 1. Humidity */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
                  <div className="flex items-center text-slate-600 space-x-1.5 text-xs font-bold">
                    <Droplets className="w-4 h-4 text-blue-500" />
                    <span>हवा में नमी</span>
                  </div>
                  <div className="mt-2.5 text-2xl font-black text-slate-800">
                    {weatherData.current.humidity}%
                  </div>
                  <span className={`text-[11px] font-semibold mt-1 ${
                    weatherData.current.humidity > 70
                      ? 'text-amber-700'
                      : weatherData.current.humidity < 35
                      ? 'text-orange-700'
                      : 'text-emerald-700'
                  }`}>
                    {weatherData.current.humidity > 70 ? 'उच्च नमी' : weatherData.current.humidity < 35 ? 'शुष्क हवा' : 'संतुलित स्तर'}
                  </span>
                </div>

                {/* 2. Wind Speed */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
                  <div className="flex items-center text-slate-600 space-x-1.5 text-xs font-bold">
                    <Wind className="w-4 h-4 text-teal-600" />
                    <span>हवा की गति</span>
                  </div>
                  <div className="mt-2.5 text-2xl font-black text-slate-800">
                    {weatherData.current.windSpeed}
                    <span className="text-xs font-normal text-slate-500 ml-1">किमी/घं</span>
                  </div>
                  <span className={`text-[11px] font-semibold mt-1 ${
                    weatherData.current.windSpeed > 15 ? 'text-amber-700' : 'text-emerald-700'
                  }`}>
                    {weatherData.current.windSpeed > 15 ? 'तेज हवा (छिड़काव टालें)' : 'छिड़काव हेतु अनुकूल'}
                  </span>
                </div>

                {/* 3. Wind Direction */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
                  <div className="flex items-center text-slate-600 space-x-1.5 text-xs font-bold">
                    <Compass className="w-4 h-4 text-indigo-600" />
                    <span>हवा की दिशा</span>
                  </div>
                  <div className="mt-2.5 text-lg font-black text-slate-800">
                    {weatherData.current.windDirectionText || 'सामान्य'}
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500 mt-1 font-mono">
                    {weatherData.current.windDirection ? `${weatherData.current.windDirection}° कोण` : 'हवा दिशा'}
                  </span>
                </div>

                {/* 4. Today's Rain Probability */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
                  <div className="flex items-center text-slate-600 space-x-1.5 text-xs font-bold">
                    <CloudRain className="w-4 h-4 text-indigo-500" />
                    <span>वर्षा संभावना</span>
                  </div>
                  <div className="mt-2.5 text-2xl font-black text-slate-800">
                    {weatherData.forecast[0]?.rainProb || 0}%
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500 mt-1">
                    आज का अधिकतम अनुमान
                  </span>
                </div>

                {/* 5. Current Rain / Precipitation */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
                  <div className="flex items-center text-slate-600 space-x-1.5 text-xs font-bold">
                    <CloudDrizzle className="w-4 h-4 text-sky-500" />
                    <span>वर्षा मात्रा</span>
                  </div>
                  <div className="mt-2.5 text-2xl font-black text-slate-800">
                    {weatherData.current.precipitation}
                    <span className="text-xs font-normal text-slate-500 ml-1">मिमी</span>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500 mt-1">
                    {weatherData.current.precipitation > 0 ? 'वर्षा जारी' : 'वर्तमान में शुष्क'}
                  </span>
                </div>

                {/* 6. Today's Temperature Range */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
                  <div className="flex items-center text-slate-600 space-x-1.5 text-xs font-bold">
                    <Thermometer className="w-4 h-4 text-amber-600" />
                    <span>आज तापमान परास</span>
                  </div>
                  <div className="mt-2.5 text-xl font-black text-slate-800">
                    {weatherData.forecast[0]?.maxTemp}° / {weatherData.forecast[0]?.minTemp}°
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500 mt-1">
                    अधिकतम / न्यूनतम
                  </span>
                </div>

              </div>
            </div>

            {/* 7-Day Genuine Live Forecast */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs sm:text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center space-x-1.5">
                  <Calendar className="w-4 h-4 text-emerald-600" />
                  <span>7 दिवसीय वास्तविक मौसम पूर्वानुमान (7-Day Live Forecast)</span>
                </h3>
                <span className="text-[11px] text-slate-500 hidden sm:inline">
                  दैनिक अधिकतम व न्यूनतम तापमान एवं वर्षा संभावना
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                {weatherData.forecast.map((f, idx) => (
                  <div
                    key={f.date}
                    className={`p-3.5 rounded-2xl border text-center transition-all ${
                      idx === 0
                        ? 'bg-emerald-50/70 border-emerald-300 shadow-2xs ring-1 ring-emerald-400/40'
                        : 'bg-slate-50/80 border-slate-200 hover:bg-white hover:border-emerald-300'
                    }`}
                  >
                    <div className="flex items-center justify-between sm:justify-center gap-1">
                      <span className="text-xs font-extrabold text-slate-900 block">{f.dayLabel}</span>
                      {idx === 0 && (
                        <span className="text-[9px] bg-emerald-600 text-white font-bold px-1.5 py-0.5 rounded sm:hidden">
                          आज
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500 block mt-0.5">{f.formattedDate}</span>
                    
                    <div className="my-2 flex justify-center">
                      {renderWeatherIcon(f.conditionIcon, "w-7 h-7")}
                    </div>

                    <div className="text-xs font-extrabold text-slate-900">
                      {f.maxTemp}° / <span className="text-slate-500 font-semibold">{f.minTemp}°</span>
                    </div>

                    <span className="text-[11px] text-slate-600 font-medium block truncate mt-1">
                      {f.conditionText}
                    </span>

                    <div className="mt-2 pt-1.5 border-t border-slate-200/70 text-[10px] font-bold text-blue-700 flex items-center justify-center gap-1">
                      <Droplets className="w-3 h-3 text-blue-500" />
                      <span>{f.rainProb}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Dynamic Scientific Agricultural Advisories */}
            <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200 p-4 sm:p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs sm:text-sm font-bold text-emerald-950 uppercase tracking-wider flex items-center space-x-2">
                  <Sprout className="w-4 h-4 text-emerald-700" />
                  <span>मौसम आधारित गतिशील कृषि सलाह (Agro Advisories)</span>
                </h3>
                <span className="text-[11px] text-emerald-800 font-semibold">
                  * लाइव तापमान, हवा गति व वर्षा संभावना पर आधारित
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {weatherData.advisories.map((adv, idx) => (
                  <div key={idx} className="bg-white p-3.5 rounded-xl border border-emerald-100 shadow-2xs flex flex-col justify-between">
                    <div>
                      <span className={`inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded-full mb-2 ${
                        adv.tone === 'positive'
                          ? 'bg-emerald-100 text-emerald-800'
                          : adv.tone === 'warning'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {adv.type}
                      </span>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        {adv.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Official Attribution Footer */}
            <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span>
                मौसम स्रोत: <strong className="text-slate-600">Weather data by Open-Meteo</strong> (WMO वैश्विक मौसम मॉडल)
              </span>
              <span>
                स्थान निर्देशिका: <strong className="text-slate-600">भारत सरकार स्थानीय शासन निर्देशिका (LGD)</strong>
              </span>
            </div>

          </div>
        ) : null}

      </div>
    </div>
  );
}
