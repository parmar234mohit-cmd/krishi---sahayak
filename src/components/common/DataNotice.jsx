import React, { useState } from 'react';
import { AlertTriangle, X, DatabaseZap, ShieldCheck } from 'lucide-react';

export default function DataNotice() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="mb-6 rounded-2xl bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 border border-amber-200 p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start space-x-3">
          <div className="p-2 rounded-xl bg-amber-100 text-amber-800 shrink-0 mt-0.5">
            <AlertTriangle className="w-5 h-5 text-amber-700" />
          </div>
          <div className="text-xs sm:text-sm text-amber-900 leading-relaxed">
            <p className="font-bold text-amber-950 flex items-center gap-1.5 flex-wrap">
              <span>पारदर्शी विकास स्थिति</span>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold">
                ✓ मौसम: लाइव Open-Meteo
              </span>
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold">
                ✓ मंडी भाव: लाइव AGMARKNET
              </span>
            </p>
            <p className="mt-1 text-amber-800">
              <strong>मौसम व मंडी भाव:</strong> मध्य प्रदेश के सभी 55 जिलों व गांवों हेतु Open-Meteo लाइव मौसम और भारत सरकार के कृषि मंत्रालय (data.gov.in / AGMARKNET) से वास्तविक मंडी भाव सीधे कनेक्टेड हैं।
            </p>
          </div>
        </div>
        <button
          onClick={() => setDismissed(true)}
          className="text-amber-500 hover:text-amber-800 p-1 rounded-lg hover:bg-amber-100/50 transition-colors shrink-0"
          title="सूचना बंद करें"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
