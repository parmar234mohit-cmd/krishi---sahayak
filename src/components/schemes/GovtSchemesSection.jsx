import React, { useState, useMemo } from 'react';
import {
  HelpCircle,
  PhoneCall,
  ExternalLink,
  ShieldCheck,
  CreditCard,
  Sprout,
  Landmark,
  Sun,
  Tractor,
  Droplets,
  Search,
  Clock,
  AlertCircle,
  Info,
  FileText,
  CheckCircle2,
  Bell,
  X,
  Radio,
  Building2,
  ChevronRight
} from 'lucide-react';
import {
  SCHEMES_METADATA,
  SCHEME_CATEGORIES,
  OFFICIAL_LIVE_NOTICE_BOARDS,
  LATEST_ANNOUNCEMENTS,
  VERIFIED_SCHEMES,
  OFFICIAL_HELPLINES
} from '../../data/mpFarmerSchemes';

export default function GovtSchemesSection() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [expandedDocs, setExpandedDocs] = useState({});

  // Category Icon Mapping
  const getCategoryIcon = (catId) => {
    switch (catId) {
      case 'pmkisan':
        return Landmark;
      case 'solar':
        return Sun;
      case 'machinery':
        return Tractor;
      case 'irrigation':
        return Droplets;
      case 'inputs':
        return Sprout;
      case 'loans':
        return CreditCard;
      case 'insurance':
        return ShieldCheck;
      case 'mp_state':
        return Building2;
      default:
        return Sprout;
    }
  };

  // Toggle document checklist expansion
  const toggleDocExpand = (schemeId) => {
    setExpandedDocs(prev => ({
      ...prev,
      [schemeId]: !prev[schemeId]
    }));
  };

  // Filter schemes based on search, category and status
  const filteredSchemes = useMemo(() => {
    return VERIFIED_SCHEMES.filter(scheme => {
      // Category match
      const matchesCategory = selectedCategory === 'all' || scheme.category === selectedCategory;

      // Status match
      const matchesStatus = selectedStatus === 'all' || scheme.status === selectedStatus;

      // Search match (name, benefit, eligibility, department, portal)
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch = !q ||
        scheme.name.toLowerCase().includes(q) ||
        scheme.shortName.toLowerCase().includes(q) ||
        scheme.benefit.toLowerCase().includes(q) ||
        scheme.department.toLowerCase().includes(q) ||
        scheme.portalName.toLowerCase().includes(q) ||
        scheme.eligibility.some(e => e.toLowerCase().includes(q));

      return matchesCategory && matchesStatus && matchesSearch;
    });
  }, [selectedCategory, selectedStatus, searchQuery]);

  return (
    <div className="space-y-6">
      
      {/* 1. Header & Official Verification Notice */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 bg-gradient-to-r from-emerald-50/70 to-blue-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-sm shrink-0">
              <Landmark className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                  मध्य प्रदेश किसान कल्याण योजनाएं व आधिकारिक सूचनाएं
                </h2>
                <span className="text-[11px] px-2 py-0.5 rounded-full font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  सत्यापित सरकारी पोर्टल
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                पीएम-किसान, मुख्यमंत्री किसान कल्याण, सोलर पंप, सूर्य घर, कृषि यंत्र, ड्रिप सिंचाई, 0% ब्याज ऋण व फसल बीमा
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 self-start sm:self-center bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-xs text-slate-600 text-[11px]">
            <Clock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>अंतिम सत्यापन: <strong className="text-slate-800 font-semibold">{SCHEMES_METADATA.lastVerifiedDate}</strong></span>
          </div>
        </div>

        {/* Transparent API & Real-time Disclaimer */}
        <div className="px-4 py-3 bg-amber-50/60 border-b border-amber-100 flex items-start gap-2.5 text-xs text-amber-900">
          <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="leading-relaxed text-[11px] sm:text-xs">
            <span className="font-bold text-amber-950">पारदर्शिता सूचना: </span>
            {SCHEMES_METADATA.liveUpdateDisclaimer}
          </div>
        </div>
      </div>

      {/* 2. Official Live Notice Boards Direct Launchpad (आधिकारिक लाइव नोटिस बोर्ड) */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-4 sm:p-5">
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-blue-100 text-blue-800">
              <Radio className="w-4 h-4" />
            </div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              आधिकारिक लाइव नोटिस बोर्ड व विज्ञप्ति पृष्ठ (सीधे लिंक)
            </h3>
          </div>
          <span className="text-[11px] text-slate-500 hidden sm:inline">
            सीधे विभागीय पोर्टल पर वर्तमान स्थिति देखें
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {OFFICIAL_LIVE_NOTICE_BOARDS.map((nb, idx) => (
            <a
              key={idx}
              href={nb.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-emerald-300 hover:shadow-xs transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                    {nb.name}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 transition-colors shrink-0" />
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  {nb.desc}
                </p>
              </div>
              <div className="pt-2 mt-2 border-t border-slate-200/60 text-[10px] text-emerald-700 font-semibold flex items-center justify-between">
                <span>{nb.portal}</span>
                <span className="group-hover:translate-x-0.5 transition-transform">खोलें →</span>
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* 3. Latest Chronological Announcements & Notices (नवीनतम सरकारी सूचनाएं) */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-4 sm:p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-800">
              <Bell className="w-4 h-4" />
            </div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              ताज़ा सरकारी आदेश, लॉटरी तिथियां व समय-सीमाएं (कालानुक्रमिक)
            </h3>
          </div>
          <span className="text-[11px] text-slate-500 hidden sm:inline">
            नवीनतम सूचनाएं सबसे ऊपर
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {LATEST_ANNOUNCEMENTS.map((ann) => (
            <div
              key={ann.id}
              className="p-4 rounded-xl border border-slate-200/90 bg-slate-50/50 hover:bg-white hover:border-emerald-300 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${ann.statusBadgeColor}`}>
                    {ann.statusLabel}
                  </span>
                  <div className="flex items-center gap-1 text-[11px] text-slate-500 shrink-0">
                    <Clock className="w-3 h-3 text-slate-400" />
                    <span>{ann.publishedDate}</span>
                  </div>
                </div>

                <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug mb-1">
                  {ann.title}
                </h4>

                <p className="text-[11px] text-emerald-700 font-medium mb-2">
                  {ann.department}
                </p>

                <p className="text-xs text-slate-600 leading-relaxed mb-3">
                  {ann.summary}
                </p>
              </div>

              <div className="pt-2.5 border-t border-slate-200/60 flex items-center justify-between text-[11px]">
                <span className="text-slate-400 text-[10px]">सत्यापित: {ann.verifiedDate}</span>
                <a
                  href={ann.officialLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
                >
                  <span>{ann.linkText}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Search and Category Filter Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-4 sm:p-5 space-y-4">
        
        {/* Search Input Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="योजना का नाम, यंत्र, सब्सिडी, या कीवर्ड खोजें (उदा. सोलर, सूर्य घर, ट्रैक्टर, बीमा, खाद, 0% ब्याज)..."
            className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
              aria-label="खोज साफ़ करें"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Category Pills (Horizontal Scrolling on mobile) */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-700">
              योजना श्रेणी चुनें:
            </span>
            <span className="text-[11px] text-slate-500">
              परिणाम: <strong className="text-emerald-700 font-bold">{filteredSchemes.length}</strong> योजनाएं
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar -mx-1 px-1">
            {SCHEME_CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all shrink-0 flex items-center gap-1.5 border ${
                    isSelected
                      ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-2 pt-2 border-t border-slate-100 flex-wrap">
          <span className="text-[11px] font-semibold text-slate-500 mr-1">स्थिति फ़िल्टर:</span>
          {[
            { id: 'all', label: 'सभी स्थितियां' },
            { id: 'active', label: '🟢 आवेदन चालू' },
            { id: 'upcoming', label: '🟡 आगामी / प्रक्रियाधीन' },
            { id: 'permanent', label: '🔵 वर्षभर चालू' }
          ].map(s => (
            <button
              key={s.id}
              onClick={() => setSelectedStatus(s.id)}
              className={`text-[11px] px-2.5 py-1 rounded-lg border transition-all ${
                selectedStatus === s.id
                  ? 'bg-slate-900 text-white border-slate-900 font-bold'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

      </div>

      {/* 5. Schemes List Grid */}
      {filteredSchemes.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
          <AlertCircle className="w-10 h-10 text-amber-500 mx-auto" />
          <h4 className="text-base font-bold text-slate-800">
            कोई योजना नहीं मिली
          </h4>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            आपके द्वारा खोजे गए कीवर्ड या चयनित फ़िल्टर के अनुसार कोई योजना उपलब्ध नहीं है। कृपया दूसरे कीवर्ड से खोजें।
          </p>
          <button
            onClick={() => { setSelectedCategory('all'); setSelectedStatus('all'); setSearchQuery(''); }}
            className="text-xs font-semibold px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors"
          >
            सभी फ़िल्टर साफ़ करें
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredSchemes.map((scheme) => {
            const Icon = getCategoryIcon(scheme.category);
            const isDocsExpanded = !!expandedDocs[scheme.id];

            return (
              <div
                key={scheme.id}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:border-emerald-300 transition-all flex flex-col justify-between overflow-hidden"
              >
                {/* Card Top */}
                <div className="p-4 sm:p-5">
                  
                  {/* Status & Category Bar */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold border ${scheme.statusBadgeColor}`}>
                      {scheme.statusLabel}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      सत्यापित: {scheme.verifiedDate}
                    </span>
                  </div>

                  {/* Title & Department */}
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                        {scheme.name}
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {scheme.department}
                      </p>
                    </div>
                  </div>

                  {/* Benefit Highlight Box */}
                  <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-100 mb-3.5">
                    <span className="text-[11px] font-bold text-emerald-900 block mb-0.5">
                      💰 मुख्य लाभ व सहायता:
                    </span>
                    <p className="text-xs sm:text-sm font-semibold text-emerald-800 leading-relaxed">
                      {scheme.benefit}
                    </p>
                  </div>

                  {/* Eligibility Criteria */}
                  <div className="space-y-1.5 mb-3.5">
                    <span className="text-xs font-bold text-slate-700 block">
                      पात्रता की मुख्य शर्तें:
                    </span>
                    <ul className="space-y-1 text-xs text-slate-600">
                      {scheme.eligibility.map((el, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span className="leading-snug">{el}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Application Procedure */}
                  <div className="text-xs text-slate-600 mb-3.5">
                    <strong className="text-slate-700">आवेदन प्रक्रिया: </strong>
                    <span className="leading-relaxed">{scheme.procedure}</span>
                  </div>

                  {/* Documents Required (Collapsible on mobile) */}
                  <div className="border-t border-slate-100 pt-3">
                    <button
                      onClick={() => toggleDocExpand(scheme.id)}
                      className="w-full flex items-center justify-between text-xs font-semibold text-slate-700 hover:text-emerald-700 transition-colors py-1"
                    >
                      <span className="flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-slate-400" />
                        <span>आवश्यक दस्तावेज ({scheme.documents.length})</span>
                      </span>
                      <span className="text-[11px] text-emerald-600 font-medium">
                        {isDocsExpanded ? 'छुपाएं ▲' : 'देखें ▼'}
                      </span>
                    </button>

                    {isDocsExpanded && (
                      <div className="mt-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1 text-[11px] text-slate-600">
                        {scheme.documents.map((doc, idx) => (
                          <div key={idx} className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                            <span>{doc}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>

                {/* Card Bottom / Footer Actions */}
                <div className="p-4 bg-slate-50/70 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="text-[11px] text-slate-500">
                    <span className="font-semibold text-slate-700">हेल्पलाइन: </span>
                    <span className="font-bold text-slate-800">{scheme.helpline}</span>
                  </div>

                  <a
                    href={scheme.officialLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs transition-all active:scale-[0.98]"
                  >
                    <span>{scheme.portalName} पर जाएं</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* 6. Emergency Helpline Section (आधिकारिक किसान सहायता हेल्पलाइन नंबर) */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-800 to-green-900 text-white shadow-sm">
        <div className="flex items-center space-x-2 mb-2">
          <PhoneCall className="w-5 h-5 text-emerald-300" />
          <h3 className="text-base sm:text-lg font-bold text-white">
            आधिकारिक किसान सहायता व शिकायत हेल्पलाइन नंबर
          </h3>
        </div>
        <p className="text-xs text-emerald-100 mb-4 max-w-2xl leading-relaxed">
          योजनाओं में देरी, खाद-बीज की कालाबाजारी, गिरदावरी सुधार या प्राकृतिक आपदा सूचना हेतु सीधे आधिकारिक टोल-फ्री नंबरों पर संपर्क करें:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {OFFICIAL_HELPLINES.map((h, i) => (
            <div key={i} className="bg-white/10 rounded-xl p-3 border border-white/15 backdrop-blur-xs flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold text-emerald-200 block">{h.title}</span>
                <span className="text-base sm:text-lg font-black text-amber-300 block mt-1">{h.number}</span>
                <p className="text-[10px] text-emerald-100 mt-1 line-clamp-2">{h.desc}</p>
              </div>
              <span className="text-[10px] text-emerald-300 block mt-2 pt-2 border-t border-white/10">{h.time}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
