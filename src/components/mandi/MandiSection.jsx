import React, { useState, useEffect, useMemo } from 'react';
import {
  TrendingUp,
  Search,
  MapPin,
  Building2,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Info,
  Calendar,
  ShieldCheck,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Key,
  Layers,
  Filter,
  CheckCircle2,
  Clock,
  Store,
  Sun,
  AlertCircle
} from 'lucide-react';
import districtsData from '../../data/mp/districts.json';
import {
  fetchLiveMandiPrices,
  getOfficialMandisForDistrict,
  normalizeDistrictName
} from '../../services/mandiService';
import { matchCommoditySearch, POPULAR_CROPS_MP } from '../../services/commodityTranslations';
import { getMandiCalendarInfo, getEmptyMandiNotice } from '../../services/mandiCalendarService';
import { useWeather } from '../../context/useWeather';

export default function MandiSection() {
  const { selectedLocation } = useWeather();
  const calendarInfo = useMemo(() => getMandiCalendarInfo(), []);

  // Find initial district matching WeatherContext or default to Shajapur or Indore
  const initialDistrict = useMemo(() => {
    if (selectedLocation?.district) {
      const match = districtsData.find(d => 
        d.id === selectedLocation.district.id || 
        d.name.toUpperCase() === selectedLocation.district.name?.toUpperCase() ||
        d.nameHi === selectedLocation.district.nameHi
      );
      if (match) return match;
    }
    // Default to Shajapur or Indore
    return districtsData.find(d => d.name === 'SHAJAPUR') || districtsData.find(d => d.name === 'INDORE') || districtsData[0];
  }, [selectedLocation]);

  const [selectedDistrict, setSelectedDistrict] = useState(initialDistrict);
  const [selectedMandiName, setSelectedMandiName] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCropChip, setSelectedCropChip] = useState('all');

  // API State
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [isTimeout, setIsTimeout] = useState(false);
  const [isServerDown, setIsServerDown] = useState(false);
  const [mandiResponse, setMandiResponse] = useState(null);
  const [lastFetchedAt, setLastFetchedAt] = useState('');

  // UI Modals / Toggles
  const [showApiKeyGuide, setShowApiKeyGuide] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Sync initial district if location changes and user hasn't manually picked another
  useEffect(() => {
    if (selectedLocation?.district?.name) {
      const match = districtsData.find(d => 
        d.id === selectedLocation.district.id || 
        d.name.toUpperCase() === selectedLocation.district.name?.toUpperCase()
      );
      if (match && match.id !== selectedDistrict?.id) {
        setSelectedDistrict(match);
      }
    }
  }, [selectedLocation?.district?.id]);

  // Load live mandi data whenever selectedDistrict changes
  const loadMandiData = async (force = false) => {
    if (!selectedDistrict) return;
    setLoading(true);
    setError(null);
    setIsRateLimited(false);
    setIsTimeout(false);
    setIsServerDown(false);

    try {
      const res = await fetchLiveMandiPrices({
        district: selectedDistrict.name,
        limit: 100,
        forceRefresh: force
      });

      if (res.success) {
        setMandiResponse(res);
        setLastFetchedAt(res.fetchedAtIST || calendarInfo.fullTimestampIST);
      } else {
        setMandiResponse(null);
        if (res.isRateLimit) setIsRateLimited(true);
        if (res.isTimeout) setIsTimeout(true);
        if (res.isServerDown) setIsServerDown(true);
        setError(res.error || 'सरकारी मंडी सर्वर से डेटा प्राप्त नहीं हो सका।');
      }
    } catch (err) {
      setMandiResponse(null);
      const msg = err.message || '';
      if (msg.includes('429') || msg.toLowerCase().includes('rate limit')) setIsRateLimited(true);
      if (msg.toLowerCase().includes('timeout') || msg.includes('समय-सीमा')) setIsTimeout(true);
      setError(err.message || 'सरकारी सर्वर से संपर्क नहीं हो सका');
    } finally {
      setLoading(false);
      setCurrentPage(1);
    }
  };

  useEffect(() => {
    loadMandiData();
  }, [selectedDistrict?.id]);

  // Handle District Change
  const handleDistrictChange = (e) => {
    const distId = e.target.value;
    const found = districtsData.find(d => d.id === distId);
    if (found) {
      setSelectedDistrict(found);
      setSelectedMandiName('ALL');
      setSearchQuery('');
      setSelectedCropChip('all');
    }
  };

  // All official mandis registered under the selected district (from official AGMARKNET DMI master directory)
  const officialMandis = useMemo(() => {
    if (mandiResponse?.officialMandis && mandiResponse.officialMandis.length > 0) {
      return mandiResponse.officialMandis;
    }
    return getOfficialMandisForDistrict(selectedDistrict?.name) || [];
  }, [mandiResponse, selectedDistrict]);

  // Selected specific mandi object
  const currentSelectedMandiObj = useMemo(() => {
    if (selectedMandiName === 'ALL') return null;
    return officialMandis.find(m => m.name === selectedMandiName);
  }, [officialMandis, selectedMandiName]);

  // Filtered records
  const filteredRecords = useMemo(() => {
    if (!mandiResponse?.records) return [];

    let list = mandiResponse.records;

    // Filter by specific Mandi if selected
    if (selectedMandiName !== 'ALL') {
      const targetClean = selectedMandiName.toLowerCase().replace('akodia', 'akodiya').replace('barod', 'badod').trim();
      list = list.filter(r => {
        const rClean = r.market.toLowerCase().replace('akodia', 'akodiya').replace('barod', 'badod').trim();
        return rClean === targetClean || rClean.includes(targetClean) || targetClean.includes(rClean);
      });
    }

    // Filter by Crop Chip
    if (selectedCropChip !== 'all') {
      const chip = POPULAR_CROPS_MP.find(c => c.id === selectedCropChip);
      if (chip && chip.query) {
        list = list.filter(r => matchCommoditySearch(chip.query, r.commodity));
      }
    }

    // Filter by Search Query (supports Hindi & English)
    if (searchQuery.trim()) {
      list = list.filter(r => matchCommoditySearch(searchQuery, r.commodity));
    }

    return list;
  }, [mandiResponse, selectedMandiName, selectedCropChip, searchQuery]);

  // Paginated records
  const totalPages = Math.ceil(filteredRecords.length / itemsPerPage) || 1;
  const paginatedRecords = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredRecords.slice(start, start + itemsPerPage);
  }, [filteredRecords, currentPage]);

  // Statistical Highlights
  const stats = useMemo(() => {
    if (!filteredRecords.length) return null;
    let highest = filteredRecords[0];
    let lowest = filteredRecords[0];

    filteredRecords.forEach(r => {
      if (r.modalPrice > highest.modalPrice) highest = r;
      if (r.modalPrice < lowest.modalPrice && r.modalPrice > 0) lowest = r;
    });

    return {
      highestCrop: highest,
      lowestCrop: lowest,
      totalEntries: filteredRecords.length,
      mandisCount: new Set(filteredRecords.map(r => r.market)).size
    };
  }, [filteredRecords]);

  // Mandis in this district that have live reports today
  const activeReportingInDistrict = useMemo(() => {
    return officialMandis.filter(m => m.isReporting || m.recordCount > 0);
  }, [officialMandis]);

  // Empty state notice text generator based on calendar
  const emptyNoticeInfo = useMemo(() => {
    return getEmptyMandiNotice({
      isSunday: calendarInfo.isSunday,
      isHoliday: calendarInfo.isHoliday,
      holidayName: calendarInfo.holidayName,
      mandiName: currentSelectedMandiObj?.nameHi || selectedMandiName
    });
  }, [calendarInfo, currentSelectedMandiObj, selectedMandiName]);

  return (
    <div className="space-y-5">
      
      {/* Top Banner & Header */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-100 bg-gradient-to-r from-amber-500/10 via-emerald-500/10 to-amber-500/5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            
            <div className="flex items-start sm:items-center space-x-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 text-white flex items-center justify-center shadow-md shadow-amber-500/20 shrink-0">
                <Store className="w-6 h-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    मंडी स्तर के भाव – मध्य प्रदेश
                  </h1>
                  <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    AGMARKNET आधिकारिक मंडी सूची
                  </span>
                  {calendarInfo.isSunday && (
                    <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-amber-100 text-amber-900 border border-amber-300">
                      <Sun className="w-3 h-3 text-amber-700" />
                      आज रविवार ({calendarInfo.formattedDate})
                    </span>
                  )}
                  {calendarInfo.isHoliday && (
                    <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full font-bold bg-purple-100 text-purple-900 border border-purple-300">
                      <Calendar className="w-3 h-3 text-purple-700" />
                      {calendarInfo.holidayName}
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  मध्य प्रदेश के प्रत्येक जिले की सभी अधिकृत कृषि उपज मंडियों (APMC) के व्यक्तिगत दैनिक न्यूनतम, मॉडल और अधिकतम भाव
                </p>
              </div>
            </div>

            {/* Action Buttons: Refresh + API Info */}
            <div className="flex items-center gap-2 self-start lg:self-auto">
              <button
                onClick={() => loadMandiData(true)}
                disabled={loading}
                title="ताजा भाव पुनः लोड करें"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl shadow-xs transition-all disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-amber-600 ${loading ? 'animate-spin' : ''}`} />
                <span>रिफ्रेश</span>
              </button>

              <button
                onClick={() => setShowApiKeyGuide(!showApiKeyGuide)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-amber-900 bg-amber-100/80 hover:bg-amber-200/80 border border-amber-300 rounded-xl transition-all cursor-pointer"
              >
                <Key className="w-3.5 h-3.5 text-amber-800" />
                <span>सरकारी स्रोत व API</span>
              </button>
            </div>

          </div>
        </div>

        {/* Calendar & Sunday Operating Context Banner */}
        {calendarInfo.isSunday && (
          <div className="px-5 py-2.5 bg-amber-50/80 border-b border-amber-200/70 flex items-center gap-2 text-xs text-amber-950">
            <Info className="w-4 h-4 text-amber-700 shrink-0" />
            <p>
              <strong>रविवार सूचना ({calendarInfo.formattedDate}):</strong> आज रविवार होने के कारण कई मंडियों में साप्ताहिक अवकाश रहता है। यदि किसी मंडी में नीलामी हुई है तो उसके वास्तविक भाव नीचे प्रदर्शित हैं। जिन मंडियों में आवक नहीं हुई है, वहाँ स्पष्ट रूप से सूचना दी गई है।
            </p>
          </div>
        )}

        {/* API Key & Government Transparency Guidance Box */}
        {showApiKeyGuide && (
          <div className="p-4 sm:p-5 bg-gradient-to-r from-amber-50 via-amber-100/40 to-emerald-50 border-b border-amber-200 text-xs text-slate-700 leading-relaxed transition-all">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-center gap-2 font-bold text-amber-950 text-sm">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  <span>आधिकारिक मंडी डेटा स्रोत व सुरक्षा गारंटी</span>
                </div>
                <p>
                  यह पोर्टल भारत सरकार के <strong>विपणन एवं निरीक्षण निदेशालय (DMI)</strong> तथा <strong>data.gov.in / AGMARKNET</strong> पोर्टल (Resource ID: <code className="bg-white/80 px-1 py-0.5 rounded border border-amber-300 font-mono text-[11px]">9ef84268-d588-465a-a308-a864a43d0070</code>) के आधिकारिक दैनिक आवक डेटा से संचालित है।
                </p>
                <div className="bg-white/90 p-3 rounded-xl border border-amber-200 space-y-1.5">
                  <p className="font-semibold text-slate-900">
                    🔑 महत्वपूर्ण नियम एवं पारदर्शिता:
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-slate-600 pl-1">
                    <li>
                      <strong>व्यक्तिगत मंडी स्तर डेटा:</strong> मध्य प्रदेश की सभी 435 पंजीकृत मंडियां 55 जिलों में समूहीकृत हैं।
                    </li>
                    <li>
                      <strong>सत्यता की गारंटी:</strong> किसी भी मंडी में कभी भी कृत्रिम (fake/mock) भाव नहीं दिखाए जाते। यदि रविवार/अवकाश के कारण किसी मंडी में आवक दर्ज नहीं हुई है, तो उसे स्पष्ट एवं ईमानदारी से प्रदर्शित किया जाता है।
                    </li>
                    <li>
                      <strong>सुरक्षित सर्वर प्रॉक्सी:</strong> किसी भी निजी या सरकारी API Key को ब्राउज़र कोड में नहीं रखा जाता, सभी अनुरोध सुरक्षित सर्वर-साइड कैशिंग एवं थ्रॉटलिंग द्वारा प्रोसेस होते हैं।
                    </li>
                  </ul>
                </div>
              </div>
              <button
                onClick={() => setShowApiKeyGuide(false)}
                className="text-slate-400 hover:text-slate-600 text-xs px-2 py-1 bg-white rounded-lg border border-slate-200 cursor-pointer"
              >
                बंद करें
              </button>
            </div>
          </div>
        )}

        {/* Selection & Filter Controls: District -> Mandi Cascading */}
        <div className="p-4 sm:p-6 bg-slate-50/70 border-b border-slate-200/80">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            
            {/* 1. Step 1: District Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-amber-600" />
                  <span>1. जिला चुनें (मध्य प्रदेश)</span>
                </span>
                {selectedLocation?.district?.nameHi && (
                  <button
                    type="button"
                    onClick={() => {
                      const match = districtsData.find(d => d.id === selectedLocation.district.id);
                      if (match) {
                        setSelectedDistrict(match);
                        setSelectedMandiName('ALL');
                      }
                    }}
                    className="text-[11px] text-emerald-700 hover:underline font-semibold"
                  >
                    मेरा जिला ({selectedLocation.district.nameHi})
                  </button>
                )}
              </label>
              <div className="relative">
                <select
                  value={selectedDistrict?.id || ''}
                  onChange={handleDistrictChange}
                  className="w-full bg-white border border-slate-300 text-slate-800 text-sm font-semibold rounded-xl px-3 py-2.5 pr-8 focus:ring-2 focus:ring-amber-500 focus:outline-none shadow-xs cursor-pointer"
                >
                  {districtsData.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.nameHi} ({d.name})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 2. Step 2: Individual Mandi Selector (All registered mandis for that district) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-amber-600" />
                  <span>2. विशिष्ट मंडी चुनें ({officialMandis.length} अधिकृत मंडियां)</span>
                </span>
                {selectedMandiName !== 'ALL' && (
                  <button
                    type="button"
                    onClick={() => setSelectedMandiName('ALL')}
                    className="text-[11px] text-amber-700 hover:underline font-semibold"
                  >
                    सभी मंडियां
                  </button>
                )}
              </label>
              <select
                value={selectedMandiName}
                onChange={(e) => {
                  setSelectedMandiName(e.target.value);
                  setCurrentPage(1);
                }}
                disabled={loading || officialMandis.length === 0}
                className="w-full bg-white border border-slate-300 text-slate-800 text-sm font-semibold rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-amber-500 focus:outline-none shadow-xs disabled:bg-slate-100 disabled:text-slate-400 cursor-pointer"
              >
                <option value="ALL">
                  -- जिले की सभी मंडियां ({officialMandis.length}) --
                </option>
                {officialMandis.map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.nameHi || m.name} {m.isReporting || m.recordCount > 0 ? '✓ (लाइव आवक)' : '(आज आवक लंबित)'}
                  </option>
                ))}
              </select>
            </div>

            {/* 3. Commodity Search Input */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5 text-amber-600" />
                <span>3. फसल खोजें (हिंदी या अंग्रेजी)</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="उदा. सोयाबीन, गेहूं, मक्का, चना..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full bg-white border border-slate-300 text-slate-800 text-sm rounded-xl pl-9 pr-8 py-2.5 focus:ring-2 focus:ring-amber-500 focus:outline-none shadow-xs"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-slate-600"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

          </div>

          {/* Quick Mandi Pills under Selected District */}
          <div className="mt-4 pt-3 border-t border-slate-200/70">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
              <span className="font-bold text-slate-600 shrink-0 mr-1 flex items-center gap-1">
                <Building2 className="w-3 h-3 text-amber-600" />
                <span>{selectedDistrict?.nameHi} की प्रमुख मंडियां:</span>
              </span>
              <button
                onClick={() => {
                  setSelectedMandiName('ALL');
                  setCurrentPage(1);
                }}
                className={`px-2.5 py-1 rounded-lg font-medium whitespace-nowrap cursor-pointer transition-all ${
                  selectedMandiName === 'ALL'
                    ? 'bg-amber-600 text-white font-bold shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                सभी मंडियां
              </button>
              {officialMandis.slice(0, 8).map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    setSelectedMandiName(m.name);
                    setCurrentPage(1);
                  }}
                  className={`px-2.5 py-1 rounded-lg font-medium whitespace-nowrap cursor-pointer transition-all inline-flex items-center gap-1 ${
                    selectedMandiName === m.name
                      ? 'bg-amber-600 text-white font-bold shadow-xs'
                      : m.isReporting || m.recordCount > 0
                      ? 'bg-emerald-50 border border-emerald-300 text-emerald-900 font-semibold hover:bg-emerald-100'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span>{m.name.replace(' APMC', '')}</span>
                  {m.isReporting || m.recordCount > 0 ? (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  ) : null}
                </button>
              ))}
            </div>
          </div>

          {/* Popular Crop Quick Chips */}
          <div className="mt-2.5 pt-2.5 border-t border-slate-200/50 flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-xs font-bold text-slate-600 shrink-0 flex items-center gap-1">
              <Filter className="w-3 h-3" />
              <span>फसल फिल्टर:</span>
            </span>
            {POPULAR_CROPS_MP.map((crop) => (
              <button
                key={crop.id}
                onClick={() => {
                  setSelectedCropChip(crop.id);
                  setCurrentPage(1);
                }}
                className={`text-xs px-2.5 py-1 rounded-lg font-medium whitespace-nowrap transition-all cursor-pointer ${
                  selectedCropChip === crop.id
                    ? 'bg-slate-800 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {crop.label}
              </button>
            ))}
          </div>

        </div>

        {/* Live Status Bar */}
        <div className="px-5 py-2.5 bg-slate-100/90 border-b border-slate-200/60 flex flex-wrap items-center justify-between text-[11px] text-slate-600 gap-2">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${loading ? 'bg-amber-400 animate-pulse' : error ? 'bg-red-500' : 'bg-emerald-500'}`}></span>
              <strong className="text-slate-800">जिला:</strong> {selectedDistrict?.nameHi}
            </span>
            <span>•</span>
            <span>
              <strong className="text-slate-800">चयनित मंडी:</strong>{' '}
              {selectedMandiName === 'ALL'
                ? `सभी मंडियां (${officialMandis.length} अधिकृत)`
                : (currentSelectedMandiObj?.nameHi || selectedMandiName)}
            </span>
            <span>•</span>
            <span>
              <strong>लाइव भाव प्रविष्टियां:</strong> {error ? (
                <span className="text-red-600 font-semibold">अनुपलब्ध (त्रुटि)</span>
              ) : (
                filteredRecords.length
              )}
            </span>
          </div>

          <div className="flex items-center gap-2 text-slate-500 flex-wrap">
            <span>अंतिम सिंक समय (IST): <strong>{lastFetchedAt || calendarInfo.fullTimestampIST}</strong></span>
            {mandiResponse?.isRateLimitProtected ? (
              <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-semibold flex items-center gap-1 border border-blue-200">
                🛡️ संरक्षित सरकारी डेटा (रेट लिमिट सुरक्षित)
              </span>
            ) : mandiResponse?.isCached ? (
              <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-800 text-[10px] font-semibold">
                🔵 कैश्ड डेटा
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-semibold flex items-center gap-1">
                🟢 लाइव सिंक
              </span>
            )}
          </div>
        </div>

        {/* Body Content */}
        <div className="p-4 sm:p-6">
          
          {/* Loading State */}
          {loading ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-10 h-10 border-3 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-sm font-bold text-slate-700">
                {selectedDistrict?.nameHi} जिले व मंडियों का लाइव सरकारी डेटा AGMARKNET से लोड हो रहा है...
              </p>
              <p className="text-xs text-slate-500">
                भारत सरकार के अधिकृत डेटा सर्वर से वास्तविक समय का डेटा प्राप्त किया जा रहा है
              </p>
            </div>
          ) : error ? (
            /* Error State: Strictly distinguishing Rate Limit vs Timeout vs Server Error */
            <div className={`p-6 rounded-2xl text-center space-y-3.5 border ${
              isRateLimited
                ? 'bg-blue-50/90 border-blue-200 text-blue-900'
                : isTimeout
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}>
              <div className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center shadow-xs">
                {isRateLimited ? (
                  <ShieldCheck className="w-7 h-7 text-blue-600" />
                ) : isTimeout ? (
                  <Clock className="w-7 h-7 text-amber-600" />
                ) : (
                  <AlertTriangle className="w-7 h-7 text-red-600" />
                )}
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-base">
                  {isRateLimited
                    ? 'सरकारी सर्वर अनुरोध सीमा (API Rate Limit Exceeded)'
                    : isTimeout
                    ? 'सरकारी data.gov.in सर्वर से कनेक्शन समय-सीमा समाप्त (Timeout)'
                    : 'सरकारी AGMARKNET सर्वर अस्थायी रूप से अनुपलब्ध है (API Error)'}
                </h3>
                <p className="text-xs max-w-lg mx-auto leading-relaxed opacity-90">
                  {isRateLimited
                    ? 'भारत सरकार के AGMARKNET / data.gov.in सर्वर पर वर्तमान में प्रति-मिनट अनुरोध सीमा पूरी हो गई है। सर्वर सुरक्षित अंतराल के साथ स्वचालित रूप से पुनः प्रयास कर रहा है। कृपया 30 सेकंड बाद पुनः प्रयास करें।'
                    : isTimeout
                    ? 'सरकारी data.gov.in सर्वर से समय-सीमा के भीतर उत्तर प्राप्त नहीं हुआ। कृपया अपना इंटरनेट कनेक्शन जांचें और पुनः प्रयास करें।'
                    : error}
                </p>
              </div>
              <div className="inline-block bg-white/80 px-3 py-1 rounded-lg border border-slate-200/80 text-[11px] text-slate-600">
                🔒 कृषि सहायक प्रणाली किसी भी तकनीकी त्रुटि को शून्य आवक या कृत्रिम भाव में परिवर्तित नहीं करती।
              </div>
              <div>
                <button
                  onClick={() => loadMandiData(true)}
                  className={`px-4 py-2 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer inline-flex items-center gap-1.5 transition-all ${
                    isRateLimited
                      ? 'bg-blue-600 hover:bg-blue-700'
                      : isTimeout
                      ? 'bg-amber-600 hover:bg-amber-700'
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>पुनः प्रयास करें</span>
                </button>
              </div>
            </div>
          ) : filteredRecords.length === 0 ? (
            /* Empty State for Mandi with NO Price Record Today */
            <div className="py-10 px-4 text-center bg-slate-50 border border-dashed border-slate-300 rounded-2xl space-y-4">
              <Building2 className="w-10 h-10 text-amber-500 mx-auto" />
              
              <div className="space-y-1.5">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                    emptyNoticeInfo.statusType === 'SUNDAY_CLOSED'
                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                      : emptyNoticeInfo.statusType === 'HOLIDAY_CLOSED'
                      ? 'bg-purple-100 text-purple-900 border border-purple-300'
                      : 'bg-slate-100 text-slate-800 border border-slate-300'
                  }`}>
                    {emptyNoticeInfo.badgeText}
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 text-base">
                  {selectedMandiName !== 'ALL'
                    ? `${currentSelectedMandiObj?.nameHi || selectedMandiName}`
                    : `${selectedDistrict?.nameHi} जिला`}
                </h3>
                {/* Clear distinction between Sunday, Holiday, or regular pending report */}
                <p className="text-sm font-bold text-amber-900 max-w-lg mx-auto bg-amber-100/70 border border-amber-300/80 rounded-xl px-4 py-2.5">
                  {emptyNoticeInfo.primaryMessage}
                </p>
              </div>

              <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-xl p-3.5 text-xs text-slate-700 text-left space-y-1.5 shadow-2xs">
                <div className="font-bold flex items-center gap-1.5 text-slate-900">
                  <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>मंडी संचालन स्थिति विवरण ({calendarInfo.dayNameHi}, {calendarInfo.formattedDate}):</span>
                </div>
                <p className="text-slate-600">
                  {emptyNoticeInfo.subNotice}
                </p>
                <p className="text-slate-500 text-[11px] pt-1 border-t border-slate-100">
                  नोट: यह मंडी AGMARKNET के आधिकारिक डेटाबेस में पंजीकृत है। जैसे ही संबंधित मंडी सचिव द्वारा दैनिक आवक/नीलामी रिपोर्ट अपलोड की जाएगी, भाव तुरंत अपडेट हो जाएंगे।
                </p>
              </div>

              {/* Suggestions to view other reporting mandis */}
              {activeReportingInDistrict.length > 0 ? (
                <div className="pt-2 max-w-lg mx-auto">
                  <p className="text-xs font-semibold text-slate-700 mb-2">
                    {selectedDistrict?.nameHi} जिले की इन मंडियों में आज लाइव आवक उपलब्ध है:
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {activeReportingInDistrict.map((m) => (
                      <button
                        key={m.id}
                        onClick={() => setSelectedMandiName(m.name)}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-xs cursor-pointer inline-flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{m.nameHi || m.name} ({m.recordCount} भाव)</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  <button
                    onClick={() => {
                      setSelectedMandiName('ALL');
                      setSelectedCropChip('all');
                      setSearchQuery('');
                    }}
                    className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    सभी फिल्टर हटाएं
                  </button>
                  <button
                    onClick={() => {
                      const indore = districtsData.find(d => d.name === 'INDORE');
                      if (indore) {
                        setSelectedDistrict(indore);
                        setSelectedMandiName('ALL');
                      }
                    }}
                    className="px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-lg text-xs font-semibold text-amber-800 hover:bg-amber-100"
                  >
                    इंदौर मंडी के लाइव भाव देखें
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Records Available: Grid / Table Display */
            <div className="space-y-4">
              
              {/* Stat Highlight Bar */}
              {stats && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-3">
                    <span className="text-[11px] text-amber-800 font-medium block">चयनित मंडी स्थिति</span>
                    <span className="text-base sm:text-lg font-black text-amber-950 truncate block">
                      {selectedMandiName === 'ALL' ? `${stats.mandisCount} मंडियां` : (currentSelectedMandiObj?.nameHi || selectedMandiName)}
                    </span>
                    <span className="text-[10px] text-amber-700 block mt-0.5">सक्रिय रिपोर्टिंग</span>
                  </div>
                  <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-3">
                    <span className="text-[11px] text-emerald-800 font-medium block">कुल फसल प्रविष्टियां</span>
                    <span className="text-lg font-black text-emerald-950">{stats.totalEntries}</span>
                    <span className="text-[10px] text-emerald-700 block mt-0.5">किस्में उपलब्ध</span>
                  </div>
                  <div className="bg-blue-50/70 border border-blue-200/80 rounded-xl p-3">
                    <span className="text-[11px] text-blue-800 font-medium block">सर्वोच्च मॉडल भाव</span>
                    <span className="text-lg font-black text-blue-950">₹ {stats.highestCrop?.modalPrice}</span>
                    <span className="text-[10px] text-blue-700 block truncate mt-0.5">{stats.highestCrop?.commodityHi}</span>
                  </div>
                  <div className="bg-purple-50/70 border border-purple-200/80 rounded-xl p-3">
                    <span className="text-[11px] text-purple-800 font-medium block">न्यूनतम मॉडल भाव</span>
                    <span className="text-lg font-black text-purple-950">₹ {stats.lowestCrop?.modalPrice}</span>
                    <span className="text-[10px] text-purple-700 block truncate mt-0.5">{stats.lowestCrop?.commodityHi}</span>
                  </div>
                </div>
              )}

              {/* Responsive Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
                {paginatedRecords.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs hover:shadow-md hover:border-amber-400/80 transition-all flex flex-col justify-between"
                  >
                    <div>
                      {/* Card Header: Crop Name & APMC */}
                      <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-100">
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h3 className="font-bold text-slate-900 text-base">
                              {item.commodityHi}
                            </h3>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-medium font-mono">
                              {item.commodity}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                            <Building2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            <span className="font-semibold text-slate-800">{item.market}</span>
                            <span>•</span>
                            <span className="text-[11px] text-slate-500">{item.district}</span>
                          </div>
                        </div>

                        {/* Arrival Date Badge */}
                        <div className="text-right shrink-0">
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                            <Calendar className="w-3 h-3 text-slate-500" />
                            {item.arrivalDate || calendarInfo.formattedDate}
                          </span>
                        </div>
                      </div>

                      {/* Variety & Grade tags */}
                      <div className="flex items-center gap-2 py-2 text-[11px] text-slate-600">
                        <span className="px-2 py-0.5 bg-slate-50 border border-slate-200 rounded-md">
                          किस्म: <strong className="text-slate-800">{item.variety}</strong>
                        </span>
                        <span className="px-2 py-0.5 bg-slate-50 border border-slate-200 rounded-md">
                          ग्रेड: <strong className="text-slate-800">{item.grade}</strong>
                        </span>
                      </div>

                      {/* Prices Grid */}
                      <div className="mt-2 grid grid-cols-3 gap-2 bg-gradient-to-r from-slate-50 to-amber-50/40 p-2.5 rounded-xl border border-slate-100 text-center">
                        <div className="p-1">
                          <span className="text-[10px] font-semibold text-slate-500 block">न्यूनतम भाव</span>
                          <span className="text-xs sm:text-sm font-bold text-slate-800">
                            ₹ {item.minPrice}
                          </span>
                        </div>
                        <div className="p-1 bg-white rounded-lg shadow-2xs border border-amber-200/80">
                          <span className="text-[10px] font-bold text-amber-700 block">मॉडल भाव (प्रचलित)</span>
                          <span className="text-sm sm:text-base font-black text-amber-900">
                            ₹ {item.modalPrice}
                          </span>
                        </div>
                        <div className="p-1">
                          <span className="text-[10px] font-semibold text-slate-500 block">अधिकतम भाव</span>
                          <span className="text-xs sm:text-sm font-bold text-slate-800">
                            ₹ {item.maxPrice}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Unit & Source Attribution */}
                    <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                      <span>इकाई: <strong className="text-slate-700">{item.unit}</strong></span>
                      <span className="text-[10px] text-emerald-800 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        AGMARKNET सत्यापित
                      </span>
                    </div>

                  </div>
                ))}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="mt-6 pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
                  <div>
                    कुल <strong>{filteredRecords.length}</strong> में से{' '}
                    <strong>{(currentPage - 1) * itemsPerPage + 1}</strong> से{' '}
                    <strong>{Math.min(currentPage * itemsPerPage, filteredRecords.length)}</strong> भाव प्रदर्शित
                  </div>

                  <div className="flex items-center space-x-1.5">
                    <button
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed font-medium inline-flex items-center gap-1 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>पिछला</span>
                    </button>

                    <div className="px-3 py-1 font-bold text-slate-800 bg-slate-100 rounded-lg">
                      पृष्ठ {currentPage} / {totalPages}
                    </div>

                    <button
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed font-medium inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>अगला</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

            </div>
          )}

        </div>

        {/* Footer Attribution */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 text-xs text-slate-600 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              <strong>आधिकारिक स्रोत:</strong> कृषि एवं किसान कल्याण मंत्रालय, भारत सरकार (DMI / AGMARKNET via data.gov.in)
            </span>
          </div>
          <div className="text-[11px] text-slate-500">
            दैनिक थोक बाजार भाव (₹ प्रति क्विंटल) • अंतिम सिंक: {lastFetchedAt || calendarInfo.fullTimestampIST}
          </div>
        </div>

      </div>

    </div>
  );
}
