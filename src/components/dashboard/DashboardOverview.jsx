import React, { useState, useEffect } from 'react';
import {
  CloudSun,
  TrendingUp,
  Sprout,
  ScanEye,
  BookOpenCheck,
  ArrowRight,
  Droplets,
  Wind,
  PlusCircle,
  HelpCircle,
  AlertTriangle,
  Sparkles,
  PhoneCall,
  RefreshCw,
  Radio,
  CheckCircle2
} from 'lucide-react';
import { diseaseSamples, initialFarmRecords } from '../../data/mockData';
import { useWeather } from '../../context/useWeather';
import { fetchLiveMandiPrices } from '../../services/mandiService';
import { getEmptyMandiNotice } from '../../services/mandiCalendarService';

export default function DashboardOverview({ setActiveTab }) {
  const { selectedLocation, weatherData, loading: weatherLoading, isGpsActive } = useWeather();
  const [liveMandiRecords, setLiveMandiRecords] = useState([]);
  const [mandiLoading, setMandiLoading] = useState(false);
  const recentDisease = diseaseSamples[0];

  useEffect(() => {
    let isMounted = true;
    const districtName = selectedLocation?.district?.name || 'INDORE';
    setMandiLoading(true);

    fetchLiveMandiPrices({ district: districtName, limit: 10 })
      .then((res) => {
        if (!isMounted) return;
        if (res.success && res.records && res.records.length > 0) {
          setLiveMandiRecords(res.records.slice(0, 3));
        } else if (districtName.toUpperCase() !== 'INDORE') {
          // If no records for current district, check Indore without hammering
          fetchLiveMandiPrices({ district: 'Indore', limit: 5 }).then((fallbackRes) => {
            if (isMounted && fallbackRes.success && fallbackRes.records && fallbackRes.records.length > 0) {
              setLiveMandiRecords(fallbackRes.records.slice(0, 3));
            }
          }).catch(() => {});
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setMandiLoading(false);
      });

    return () => { isMounted = false; };
  }, [selectedLocation?.district?.name]);

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-emerald-800 via-emerald-700 to-green-800 text-white p-6 sm:p-8 shadow-md relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-900/60 text-emerald-200 text-xs font-semibold mb-3 border border-emerald-600/40">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>स्मार्ट खेती, बेहतर निर्णय</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            स्वागत है कृषि सहायक पोर्टल पर
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-emerald-100 leading-relaxed">
            मध्य प्रदेश के किसान भाइयों के लिए सटीक मौसम पूर्वानुमान, सत्यापित सरकारी मंडी भाव, 
            फसल रोग पहचान और खेती के बहीखाते का आधुनिक एवं सहज मंच।
          </p>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              onClick={() => setActiveTab('disease')}
              className="px-4 py-2.5 rounded-xl bg-white text-emerald-900 hover:bg-emerald-50 text-xs sm:text-sm font-bold shadow-sm transition-all flex items-center gap-2"
            >
              <ScanEye className="w-4 h-4 text-emerald-700" />
              <span>रोग स्कैन करें</span>
            </button>
            <button
              onClick={() => setActiveTab('mandi')}
              className="px-4 py-2.5 rounded-xl bg-emerald-600/80 hover:bg-emerald-600 text-white border border-emerald-400/30 text-xs sm:text-sm font-semibold transition-all flex items-center gap-2"
            >
              <TrendingUp className="w-4 h-4" />
              <span>मंडी भाव देखें</span>
            </button>
            <button
              onClick={() => setActiveTab('records')}
              className="px-4 py-2.5 rounded-xl bg-emerald-900/50 hover:bg-emerald-900 text-emerald-200 border border-emerald-700 text-xs sm:text-sm font-semibold transition-all flex items-center gap-2"
            >
              <BookOpenCheck className="w-4 h-4" />
              <span>बहीखाता देखें</span>
            </button>
          </div>
        </div>

        {/* Decorative background circle */}
        <div className="absolute -right-10 -bottom-10 w-72 h-72 rounded-full bg-emerald-600/20 blur-2xl pointer-events-none" />
      </div>

      {/* Grid of 4 Core Dashboard Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* 1. मौसम की जानकारी Card */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2.5">
                <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700">
                  <CloudSun className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    1. मौसम की जानकारी
                  </h3>
                  <span className="text-[11px] text-slate-600 font-medium truncate block max-w-[140px] sm:max-w-none">
                    {selectedLocation.village ? `ग्राम ${selectedLocation.village}, ` : ''}
                    {selectedLocation.tehsil ? `तहसील ${selectedLocation.tehsil}, ` : ''}
                    {selectedLocation.district || selectedLocation.name}
                  </span>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
                <span>{isGpsActive ? 'GPS लाइव' : 'लाइव API'}</span>
              </span>
            </div>

            {weatherLoading ? (
              <div className="py-6 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                <RefreshCw className="w-4 h-4 text-emerald-600 animate-spin" />
                <span>लाइव मौसम लोड हो रहा है...</span>
              </div>
            ) : weatherData ? (
              <>
                <div className="mt-4 flex items-baseline justify-between">
                  <div>
                    <span className="text-3xl font-extrabold text-slate-900">
                      {weatherData.current.temp}°C
                    </span>
                    <span className="text-xs text-slate-500 block mt-0.5">
                      {weatherData.current.conditionText} (महसूस: {weatherData.current.feelsLike}°C)
                    </span>
                  </div>
                  <div className="text-right text-xs text-slate-600 space-y-1">
                    <div>हवा: <span className="font-bold">{weatherData.current.windSpeed} किमी/घं</span></div>
                    <div>नमी: <span className="font-bold">{weatherData.current.humidity}%</span></div>
                    <div>वर्षा: <span className="font-bold text-blue-600">{weatherData.forecast[0]?.rainProb || 0}%</span></div>
                  </div>
                </div>

                <div className="mt-4 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600">
                  <span className="font-semibold text-slate-800">सलाह: </span>
                  {weatherData.advisories[0]?.text || "मौसम सामान्य है। अवस्था अनुसार फसल प्रबंधन जारी रखें।"}
                </div>
              </>
            ) : (
              <div className="py-6 text-center text-xs text-slate-500">
                मौसम डेटा लोड नहीं हो सका
              </div>
            )}
          </div>

          <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[11px] text-slate-500 font-mono">
              {selectedLocation.lat?.toFixed(2)}°N, {selectedLocation.lon?.toFixed(2)}°E {selectedLocation.isExact ? '✓' : '~'}
            </span>
            <button
              onClick={() => setActiveTab('weather')}
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 group"
            >
              <span>पूरा विवरण देखें</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

        {/* 2. मंडी भाव Card */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2.5">
                <div className="p-2.5 rounded-xl bg-amber-50 text-amber-700">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    2. मंडी भाव
                  </h3>
                  <span className="text-[11px] text-slate-500">
                    {selectedLocation?.district?.nameHi || 'इंदौर'} व निकटतम मंडियां
                  </span>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                AGMARKNET लाइव
              </span>
            </div>

            {mandiLoading ? (
              <div className="py-6 text-center text-xs text-slate-400 space-y-1">
                <div className="w-5 h-5 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <div>लाइव भाव लोड हो रहे हैं...</div>
              </div>
            ) : liveMandiRecords.length > 0 ? (
              <div className="mt-3 divide-y divide-slate-100 text-xs">
                {liveMandiRecords.map((c) => (
                  <div key={c.id} className="py-2 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-slate-800">{c.commodityHi || c.commodity}</span>
                      <span className="text-[10px] text-slate-400 block">{c.market} ({c.arrivalDate})</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-amber-700">₹ {c.modalPrice}</span>
                      <span className="text-[10px] text-slate-400 block">{c.unit}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-4 text-center text-xs text-amber-900 bg-amber-50/60 rounded-xl p-3 border border-amber-200/70">
                {getEmptyMandiNotice().primaryMessage}
              </div>
            )}

            <div className="mt-2 text-[10px] text-emerald-800 bg-emerald-50/70 p-2 rounded-lg flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>स्रोत: भारत सरकार कृषि मंत्रालय (data.gov.in)</span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[11px] text-slate-400">सभी 55 जिले उपलब्ध</span>
            <button
              onClick={() => setActiveTab('mandi')}
              className="text-xs font-bold text-amber-700 hover:text-amber-800 flex items-center gap-1 group"
            >
              <span>मंडी भाव देखें</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

        {/* 3. फसल रोग पहचान Card */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2.5">
                <div className="p-2.5 rounded-xl bg-teal-50 text-teal-700">
                  <ScanEye className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    3. फसल रोग पहचान
                  </h3>
                  <span className="text-[11px] text-slate-500">फोटो स्कैनिंग तकनीक</span>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-100 text-teal-800">
                कंप्यूटर विज़न
              </span>
            </div>

            <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">
                  {recentDisease.crop} - {recentDisease.diseaseName}
                </span>
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${recentDisease.badgeColor}`}>
                  {recentDisease.severity}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 mt-1 line-clamp-2">
                {recentDisease.symptoms}
              </p>
            </div>

            <p className="mt-3 text-xs text-slate-500">
              अपनी फसल की पत्ती की तस्वीर अपलोड करें और तत्काल जैविक/रासायनिक दवा जानें।
            </p>
          </div>

          <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[11px] text-slate-400">सटीक समाधान</span>
            <button
              onClick={() => setActiveTab('disease')}
              className="text-xs font-bold text-teal-700 hover:text-teal-800 flex items-center gap-1 group"
            >
              <span>फोटो स्कैन करें</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

        {/* 4. खेती का रिकॉर्ड Card */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2.5">
                <div className="p-2.5 rounded-xl bg-blue-50 text-blue-700">
                  <BookOpenCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    4. खेती का रिकॉर्ड
                  </h3>
                  <span className="text-[11px] text-slate-500">किसान बहीखाता</span>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                डिजिटल खाता
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-3.5">
              <div className="bg-red-50 p-2.5 rounded-xl border border-red-100">
                <span className="text-[10px] text-red-700 font-bold block">कुल दर्ज खर्च</span>
                <span className="text-base font-extrabold text-red-950">₹ 16,550</span>
              </div>
              <div className="bg-emerald-50 p-2.5 rounded-xl border border-emerald-100">
                <span className="text-[10px] text-emerald-700 font-bold block">कुल दर्ज आय</span>
                <span className="text-base font-extrabold text-emerald-950">₹ 48,600</span>
              </div>
            </div>

            <div className="mt-3 p-2.5 rounded-xl bg-blue-50/70 border border-blue-100 flex items-center justify-between text-xs">
              <span className="text-blue-900 font-medium">अनुमानित शुद्ध बचत:</span>
              <span className="font-extrabold text-blue-950 text-sm">₹ 32,050</span>
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[11px] text-slate-400">नया खर्च दर्ज करें</span>
            <button
              onClick={() => setActiveTab('records')}
              className="text-xs font-bold text-blue-700 hover:text-blue-800 flex items-center gap-1 group"
            >
              <span>खाता खोलें</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

      </div>

      {/* Emergency Kisan Call Center Banner */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 rounded-2xl bg-emerald-600 text-white shrink-0">
            <PhoneCall className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm sm:text-base font-bold text-slate-900">
              कृषि संबंधित समस्या के लिए तत्काल फोन पर सहायता
            </h4>
            <p className="text-xs text-slate-600 mt-0.5">
              राष्ट्रीय किसान कॉल सेंटर (टोल-फ्री): <span className="font-bold text-emerald-800">1800-180-1551</span> या <span className="font-bold text-emerald-800">1551</span> (सुबह 6:00 से रात 10:00 तक)
            </p>
          </div>
        </div>
        <button
          onClick={() => setActiveTab('schemes')}
          className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shrink-0 transition-colors"
        >
          सरकारी योजनाएं देखें
        </button>
      </div>

    </div>
  );
}
