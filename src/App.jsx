import React, { useState } from 'react';
import Header from './components/common/Header';
import Sidebar from './components/common/Sidebar';
import DataNotice from './components/common/DataNotice';
import { WeatherProvider } from './context/WeatherContext';

// Sections
import DashboardOverview from './components/dashboard/DashboardOverview';
import WeatherSection from './components/weather/WeatherSection';
import MandiSection from './components/mandi/MandiSection';
import DiseaseDiagnosisSection from './components/disease/DiseaseDiagnosisSection';
import FarmRecordsSection from './components/records/FarmRecordsSection';
import GovtSchemesSection from './components/schemes/GovtSchemesSection';
import AboutUsSection from './components/about/AboutUsSection';

import {
  PhoneCall,
  X,
  Heart,
  Sprout,
  ShieldCheck,
  CheckCircle,
  HelpCircle,
  Clock
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [helpModalOpen, setHelpModalOpen] = useState(false);

  const renderActiveSection = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardOverview setActiveTab={setActiveTab} />;
      case 'weather':
        return <WeatherSection />;
      case 'mandi':
        return <MandiSection />;
      case 'disease':
        return <DiseaseDiagnosisSection />;
      case 'records':
        return <FarmRecordsSection />;
      case 'schemes':
        return <GovtSchemesSection />;
      case 'about':
        return <AboutUsSection setActiveTab={setActiveTab} />;
      default:
        return <DashboardOverview setActiveTab={setActiveTab} />;
    }
  };

  return (
    <WeatherProvider>
      <div className="min-h-screen bg-slate-50 flex flex-col font-hindi">
      
      {/* Header */}
      <Header
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        onHelpClick={() => setHelpModalOpen(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Body */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 gap-6">
        
        {/* Sidebar Navigation */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
        />

        {/* Content Area */}
        <main className="flex-1 min-w-0">
          
          {/* Breadcrumb / Section indicator */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center space-x-1.5 sm:space-x-2 text-xs sm:text-sm text-slate-500 font-medium">
              <span
                onClick={() => setActiveTab('dashboard')}
                className="cursor-pointer hover:text-emerald-700 transition-colors"
              >
                कृषि सहायक
              </span>
              <span>/</span>
              <span className="text-emerald-800 font-bold bg-emerald-50 px-2 py-0.5 sm:px-2.5 sm:py-0.5 rounded-lg border border-emerald-200/60 text-xs sm:text-sm">
                {activeTab === 'dashboard' && 'मुख्य डैशबोर्ड'}
                {activeTab === 'weather' && 'मौसम की जानकारी'}
                {activeTab === 'mandi' && 'मंडी भाव'}
                {activeTab === 'disease' && 'फसल रोग पहचान'}
                {activeTab === 'records' && 'खेती का रिकॉर्ड'}
                {activeTab === 'schemes' && 'किसान कल्याण योजनाएं'}
                {activeTab === 'about' && 'हमारे बारे में'}
              </span>
            </div>

            {activeTab !== 'dashboard' && (
              <button
                onClick={() => setActiveTab('dashboard')}
                className="text-xs font-bold text-emerald-700 hover:text-emerald-900 bg-white border border-slate-200 px-2.5 py-1 sm:px-3 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <span className="hidden sm:inline">← डैशबोर्ड पर वापस जाएं</span>
                <span className="sm:hidden">← डैशबोर्ड</span>
              </button>
            )}
          </div>

          {/* Transparent Live Data Notice */}
          <DataNotice />

          {/* Active Tab View */}
          {renderActiveSection()}

        </main>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8 mt-12 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 space-y-3">
          <div className="flex items-center justify-center space-x-2">
            <div className="w-6 h-6 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
              <Sprout className="w-4 h-4" />
            </div>
            <span className="font-extrabold text-slate-800 text-sm">
              कृषि सहायक
            </span>
            <span className="text-slate-400">|</span>
            <span className="text-emerald-700 font-semibold">
              स्मार्ट खेती, बेहतर निर्णय
            </span>
          </div>

          <p className="max-w-2xl mx-auto text-slate-600 text-[11px] leading-relaxed">
            यह प्लेटफ़ॉर्म भारत के किसान भाइयों की सुविधा हेतु विकसित किया गया आधुनिक मंच है। 
            मौसम पूर्वानुमान (Open-Meteo API) एवं मध्य प्रदेश मंडी भाव (भारत सरकार AGMARKNET / data.gov.in) लाइव सत्यापित डेटा से संचालित हैं। 
            जहाँ किसी मंडी में अवकाश के कारण डेटा अनुपलब्ध हो, वहाँ स्पष्ट रूप से <strong>'आवक दर्ज नहीं'</strong> दर्शाया गया है।
          </p>

          <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-600 gap-2">
            <div>
              किसान कॉल सेंटर: <span className="font-bold text-emerald-700">1800-180-1551</span> (टोल-फ्री)
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setActiveTab('about');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="font-bold text-emerald-700 hover:text-emerald-900 hover:underline cursor-pointer"
              >
                हमारे बारे में (About Us)
              </button>
              <span className="text-slate-300">|</span>
              <span>© 2026 कृषि सहायक • पूर्ण रूप से देवनागरी (हिंदी) में निर्मित</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Quick Helpline Modal */}
      {helpModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 border-b border-slate-100 bg-emerald-700 text-white flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 rounded-xl bg-white/20 text-white">
                  <PhoneCall className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base">
                    किसान आपातकालीन हेल्पलाइन
                  </h3>
                  <p className="text-xs text-emerald-100">
                    सरकारी टोल-फ्री सहायता केंद्र
                  </p>
                </div>
              </div>
              <button
                onClick={() => setHelpModalOpen(false)}
                className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs sm:text-sm">
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                <span className="font-bold text-emerald-950 block text-sm">
                  राष्ट्रीय किसान कॉल सेंटर (KCC)
                </span>
                <span className="text-2xl font-extrabold text-emerald-700 block my-1">
                  1800-180-1551 / 1551
                </span>
                <p className="text-emerald-800 text-xs">
                  सुबह 6:00 से रात 10:00 बजे तक, सप्ताह के सातों दिन। 22 भारतीय भाषाओं में निशुल्क कृषि वैज्ञानिक परामर्श।
                </p>
              </div>

              <div className="p-4 rounded-xl bg-blue-50 border border-blue-200">
                <span className="font-bold text-blue-950 block text-sm">
                  प्रधानमंत्री फसल बीमा शिकायत हेल्पलाइन
                </span>
                <span className="text-xl font-bold text-blue-800 block my-1">
                  14447
                </span>
                <p className="text-blue-700 text-xs">
                  प्राकृतिक आपदा या फसल क्षति के 72 घंटे के भीतर टोल-फ्री कॉल करके दावा दर्ज कराएं।
                </p>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-600 flex items-start gap-2">
                <Clock className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                <span>
                  कॉल करने से पहले अपने खेत का खसरा नंबर या किसान क्रेडिट कार्ड नंबर पास रखें ताकि विशेषज्ञ तुरंत सहायता कर सकें।
                </span>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 text-right">
              <button
                onClick={() => setHelpModalOpen(false)}
                className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold"
              >
                बंद करें
              </button>
            </div>
          </div>
        </div>
      )}

      </div>
    </WeatherProvider>
  );
}
