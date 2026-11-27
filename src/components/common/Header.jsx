import React from 'react';
import { Sprout, PhoneCall, Menu, X, Info } from 'lucide-react';

export default function Header({ mobileMenuOpen, setMobileMenuOpen, onHelpClick, activeTab, setActiveTab }) {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-emerald-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-1.5">
          
          {/* Logo & Tagline */}
          <div className="flex items-center space-x-1.5 sm:space-x-4 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1.5 sm:p-2 rounded-lg text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 shrink-0"
              aria-label="मेनू खोलें"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
            </button>

            <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
              <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br from-emerald-500 to-green-700 flex items-center justify-center text-white shadow-md shadow-emerald-600/20 shrink-0">
                <Sprout className="w-5 h-5 sm:w-7 sm:h-7" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-base sm:text-2xl lg:text-3xl font-extrabold text-emerald-900 tracking-tight truncate">
                    कृषि सहायक
                  </h1>
                  <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                    किसान पोर्टल
                  </span>
                </div>
                <p className="hidden sm:block text-xs sm:text-sm font-medium text-emerald-700 truncate">
                  स्मार्ट खेती, बेहतर निर्णय
                </p>
              </div>
            </div>
          </div>

          {/* Right section: About Us, Prototype Status & Helpline */}
          <div className="flex items-center space-x-1.5 sm:space-x-3 shrink-0">
            
            {/* About Us Navigation Button */}
            {setActiveTab && (
              <button
                onClick={() => setActiveTab('about')}
                className={`flex items-center space-x-1 sm:space-x-1.5 px-2 py-1.5 sm:px-3 sm:py-2 rounded-xl text-[11px] sm:text-sm font-semibold transition-smooth border whitespace-nowrap ${
                  activeTab === 'about'
                    ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                    : 'bg-emerald-50/80 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                }`}
              >
                <Info className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span>हमारे बारे में</span>
              </button>
            )}

            {/* Live API disclaimer indicator */}
            <div className="hidden md:flex items-center space-x-2 bg-emerald-50 border border-emerald-300 text-emerald-900 px-3 py-1.5 rounded-full text-xs font-medium" title="मौसम डेटा Open-Meteo लाइव उपग्रह API से सीधे जुड़ा है">
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
              <span className="font-semibold text-emerald-800">मौसम API लाइव (Open-Meteo)</span>
            </div>

            {/* Kisan Call Center Helpline */}
            <button
              onClick={onHelpClick}
              className="flex items-center space-x-1 sm:space-x-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white px-2 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-[11px] sm:text-sm font-semibold shadow-sm transition-smooth whitespace-nowrap"
            >
              <PhoneCall className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span className="hidden sm:inline">किसान हेल्पलाइन</span>
              <span className="sm:hidden">1551</span>
              <span className="hidden md:inline bg-emerald-700 px-2 py-0.5 rounded text-xs">1800-180-1551</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
}
