import React, { useState, useEffect, useCallback, useRef } from 'react';
import { MapPin, ChevronDown, Loader2, AlertCircle, Search, Building2, Landmark, Home } from 'lucide-react';
import {
  getAllDistricts,
  getTehsilsByDistrict,
  fetchVillagesByTehsil,
} from '../../services/mpLocationService';

const VILLAGES_PAGE_SIZE = 50;

// Searchable select dropdown for District & Tehsil
function SearchableSelect({ options, value, onChange, placeholder, disabled, loading, label, icon: Icon }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filtered = query.trim()
    ? options.filter(o =>
        (o.nameHi || o.name || '').toLowerCase().includes(query.toLowerCase()) ||
        (o.name || '').toLowerCase().includes(query.toLowerCase())
      )
    : options;

  const selected = options.find(o => String(o.id) === String(value));

  return (
    <div ref={ref} className="relative">
      <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5">
        {Icon && <Icon className="w-3.5 h-3.5 text-emerald-600" />}
        <span>{label}</span>
      </label>
      
      <button
        type="button"
        disabled={disabled || loading}
        onClick={() => {
          if (!disabled && !loading) setOpen(o => !o);
          setQuery('');
        }}
        className={`w-full flex items-center justify-between px-3.5 py-2.5 border rounded-xl text-left text-xs sm:text-sm font-medium transition-all shadow-2xs
          ${disabled ? 'bg-slate-100 text-slate-400 cursor-not-allowed border-slate-200' : 'bg-white hover:border-emerald-500 cursor-pointer text-slate-800'}
          ${open ? 'border-emerald-500 ring-2 ring-emerald-500/20' : 'border-slate-300'}`}
      >
        <span className={selected ? 'text-slate-900 font-semibold' : 'text-slate-400'}>
          {loading ? (
            <span className="flex items-center gap-1.5">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-600" /> लोड हो रहा है...
            </span>
          ) : (
            selected ? (selected.nameHi || selected.name) : placeholder
          )}
        </span>
        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute z-50 mt-1.5 w-full bg-white border border-slate-200 rounded-xl shadow-xl max-h-64 overflow-hidden flex flex-col animate-fadeIn">
          <div className="p-2 border-b border-slate-100 bg-slate-50">
            <div className="flex items-center gap-2 px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white">
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="खोजें..."
                className="flex-1 text-xs outline-none bg-transparent font-medium text-slate-800"
              />
            </div>
          </div>
          
          <div className="overflow-y-auto flex-1 divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <div className="px-4 py-3 text-xs text-slate-500 text-center">कोई परिणाम नहीं मिला</div>
            ) : (
              filtered.map(o => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => {
                    onChange(o.id, o);
                    setOpen(false);
                    setQuery('');
                  }}
                  className={`w-full text-left px-3.5 py-2.5 text-xs sm:text-sm hover:bg-emerald-50 hover:text-emerald-900 transition-colors flex items-center justify-between
                    ${String(o.id) === String(value) ? 'bg-emerald-50 text-emerald-800 font-bold' : 'text-slate-700'}`}
                >
                  <span>{o.nameHi || o.name}</span>
                  {o.nameHi && o.name !== o.nameHi && (
                    <span className="text-[11px] text-slate-400 ml-1">({o.name})</span>
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Village selector with search & pagination
function VillageSelector({ districtId, tehsilId, value, onChange, disabled }) {
  const [villages, setVillages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!districtId || !tehsilId) {
      setVillages([]);
      return;
    }
    setLoading(true);
    setError(null);
    setVillages([]);
    setPage(1);

    fetchVillagesByTehsil(districtId, tehsilId)
      .then(data => {
        setVillages(data);
      })
      .catch(err => {
        setError(err.message || "गाँव लोड करने में विफल");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [districtId, tehsilId]);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filtered = query.trim()
    ? villages.filter(v =>
        (v.nameHi || v.name || '').toLowerCase().includes(query.toLowerCase()) ||
        v.name.toLowerCase().includes(query.toLowerCase())
      )
    : villages;

  const totalPages = Math.ceil(filtered.length / VILLAGES_PAGE_SIZE);
  const paged = filtered.slice(0, page * VILLAGES_PAGE_SIZE);
  const selected = villages.find(v => String(v.id) === String(value));
  const isDisabled = disabled || loading || !tehsilId;

  return (
    <div ref={ref} className="relative">
      <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-1.5">
        <Home className="w-3.5 h-3.5 text-emerald-600" />
        <span>ग्राम / गाँव (Village)</span>
      </label>

      {error && (
        <div className="text-[11px] text-red-600 flex items-center gap-1 mb-1 font-medium">
          <AlertCircle className="w-3 h-3" /> {error}
        </div>
      )}

      <button
        type="button"
        disabled={isDisabled}
        onClick={() => {
          if (!isDisabled) setOpen(o => !o);
          setQuery('');
          setPage(1);
        }}
        className={`w-full flex items-center justify-between px-3.5 py-2.5 border rounded-xl text-left text-xs sm:text-sm font-medium transition-all shadow-2xs
          ${isDisabled ? 'bg-slate-100 text-slate-400 cursor-not-allowed border-slate-200' : 'bg-white hover:border-emerald-500 cursor-pointer text-slate-800'}
          ${open ? 'border-emerald-500 ring-2 ring-emerald-500/20' : 'border-slate-300'}`}
      >
        <span className={selected ? 'text-slate-900 font-semibold' : 'text-slate-400'}>
          {loading ? (
            <span className="flex items-center gap-1.5">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-600" /> गाँव लोड हो रहे हैं...
            </span>
          ) : (
            selected ? (selected.nameHi || selected.name) : 'गाँव चुनें (वैकल्पिक)'
          )}
        </span>
        <div className="flex items-center gap-1.5">
          {!loading && villages.length > 0 && (
            <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-mono">
              {villages.length} गाँव
            </span>
          )}
          <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {open && (
        <div className="absolute z-50 mt-1.5 w-full bg-white border border-slate-200 rounded-xl shadow-xl max-h-72 overflow-hidden flex flex-col animate-fadeIn">
          <div className="p-2 border-b border-slate-100 bg-slate-50">
            <div className="flex items-center gap-2 px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white">
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={e => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder={`${villages.length} गाँवों में खोजें...`}
                className="flex-1 text-xs outline-none bg-transparent font-medium text-slate-800"
              />
            </div>
          </div>

          <div className="overflow-y-auto flex-1 divide-y divide-slate-100">
            {paged.length === 0 ? (
              <div className="px-4 py-3 text-xs text-slate-500 text-center">
                {query ? 'कोई गाँव नहीं मिला' : 'इस तहसील में कोई गाँव डेटा उपलब्ध नहीं'}
              </div>
            ) : (
              <>
                {paged.map(v => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      onChange(v.id, v);
                      setOpen(false);
                      setQuery('');
                    }}
                    className={`w-full text-left px-3.5 py-2.5 text-xs sm:text-sm hover:bg-emerald-50 hover:text-emerald-900 transition-colors flex items-center justify-between
                      ${String(v.id) === String(value) ? 'bg-emerald-50 text-emerald-800 font-bold' : 'text-slate-700'}`}
                  >
                    <span>{v.nameHi || v.name}</span>
                    {v.nameHi && v.name !== v.nameHi && (
                      <span className="text-[11px] text-slate-400 ml-1">({v.name})</span>
                    )}
                  </button>
                ))}
                
                {page < totalPages && (
                  <button
                    type="button"
                    onClick={() => setPage(p => p + 1)}
                    className="w-full px-4 py-2.5 text-xs text-emerald-700 hover:bg-emerald-50 border-t border-slate-100 text-center font-bold transition-colors"
                  >
                    और {Math.min(VILLAGES_PAGE_SIZE, filtered.length - paged.length)} गाँव लोड करें (कुल {filtered.length})
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function MPLocationSelector({ onLocationSelect, initialSelection = {} }) {
  const districts = getAllDistricts();
  const [selectedDistrict, setSelectedDistrict] = useState(initialSelection.districtId || '396'); // Default Bhopal
  const [selectedTehsil, setSelectedTehsil] = useState(initialSelection.tehsilId || '3413'); // Default Huzur
  const [selectedVillage, setSelectedVillage] = useState(initialSelection.villageId || '');
  const [selectedVillageObj, setSelectedVillageObj] = useState(null);
  const [tehsils, setTehsils] = useState(() => getTehsilsByDistrict(initialSelection.districtId || '396'));

  // Sync state when initialSelection changes externally (e.g. GPS or localStorage)
  useEffect(() => {
    if (initialSelection.districtId && initialSelection.districtId !== selectedDistrict) {
      setSelectedDistrict(initialSelection.districtId);
      setTehsils(getTehsilsByDistrict(initialSelection.districtId));
      setSelectedTehsil(initialSelection.tehsilId || '');
      setSelectedVillage(initialSelection.villageId || '');
    } else if (initialSelection.tehsilId && initialSelection.tehsilId !== selectedTehsil) {
      setSelectedTehsil(initialSelection.tehsilId);
      setSelectedVillage(initialSelection.villageId || '');
    }
  }, [initialSelection.districtId, initialSelection.tehsilId, initialSelection.villageId]);

  // Reset chain when district changes
  const handleDistrictChange = useCallback((distId, distObj) => {
    setSelectedDistrict(distId);
    setSelectedTehsil('');
    setSelectedVillage('');
    setSelectedVillageObj(null);
    if (distId) {
      setTehsils(getTehsilsByDistrict(distId));
    } else {
      setTehsils([]);
    }
    onLocationSelect({
      districtId: distId,
      tehsilId: null,
      villageId: null,
      villageObj: null,
      districtObj: distObj
    });
  }, [onLocationSelect]);

  // Reset village when tehsil changes
  const handleTehsilChange = useCallback((tehsilId, tehsilObj) => {
    setSelectedTehsil(tehsilId);
    setSelectedVillage('');
    setSelectedVillageObj(null);
    onLocationSelect({
      districtId: selectedDistrict,
      tehsilId: tehsilId,
      villageId: null,
      villageObj: null,
      tehsilObj: tehsilObj
    });
  }, [selectedDistrict, onLocationSelect]);

  // When village is selected
  const handleVillageChange = useCallback((villageId, villageObj) => {
    setSelectedVillage(villageId);
    setSelectedVillageObj(villageObj);
    onLocationSelect({
      districtId: selectedDistrict,
      tehsilId: selectedTehsil,
      villageId: villageId,
      villageObj: villageObj
    });
  }, [selectedDistrict, selectedTehsil, onLocationSelect]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs">
      
      {/* State fixed badge & Hierarchy title */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-800">
            <MapPin className="w-4 h-4 text-emerald-700" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">राज्य:</span>
              <span className="text-sm font-extrabold text-slate-900 bg-emerald-50 text-emerald-900 border border-emerald-200 px-2.5 py-0.5 rounded-lg">
                मध्य प्रदेश (Madhya Pradesh)
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
          <span className="bg-slate-100 px-2 py-0.5 rounded-full font-semibold text-slate-700">
            {districts.length} जिले
          </span>
          <span>·</span>
          <span className="bg-slate-100 px-2 py-0.5 rounded-full font-semibold text-slate-700">
            422 तहसील
          </span>
          <span>·</span>
          <span className="bg-slate-100 px-2 py-0.5 rounded-full font-semibold text-slate-700">
            55,777 ग्राम
          </span>
        </div>
      </div>

      {/* 3-Tier Hierarchy Dropdowns */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        
        {/* Tier 1: District */}
        <SearchableSelect
          label="1. जिला (District)"
          icon={Building2}
          options={districts}
          value={selectedDistrict}
          onChange={handleDistrictChange}
          placeholder="जिला चुनें..."
          disabled={false}
          loading={false}
        />

        {/* Tier 2: Tehsil */}
        <SearchableSelect
          label="2. तहसील / उप-जिला (Tehsil)"
          icon={Landmark}
          options={tehsils}
          value={selectedTehsil}
          onChange={handleTehsilChange}
          placeholder={selectedDistrict ? 'तहसील चुनें...' : 'पहले जिला चुनें'}
          disabled={!selectedDistrict}
          loading={false}
        />

        {/* Tier 3: Village */}
        <VillageSelector
          districtId={selectedDistrict}
          tehsilId={selectedTehsil}
          value={selectedVillage}
          onChange={handleVillageChange}
          disabled={!selectedTehsil}
        />

      </div>

      {/* Source disclosure */}
      <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
        <span>
          स्थान डेटाबेस: <strong>भारत सरकार स्थानीय शासन निर्देशिका (LGD - Ministry of Panchayati Raj)</strong>
        </span>
        <span className="text-emerald-700 font-medium">
          ✓ आधिकारिक LGD कोड आधारित
        </span>
      </div>

    </div>
  );
}
