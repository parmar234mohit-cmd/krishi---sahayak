import React from 'react';
  import {
    LayoutDashboard,
    CloudSun,
    TrendingUp,
    ScanEye,
    BookOpenCheck,
    Info,
    HelpCircle,
    CheckCircle2,
    X
  } from 'lucide-react';

  export const navItems = [
    { id: 'dashboard', label: 'मुख्य डैशबोर्ड', icon: LayoutDashboard, badge: null },
    { id: 'weather', label: 'मौसम की जानकारी', icon: CloudSun, badge: 'लाइव' },
    { id: 'mandi', label: 'मंडी भाव', icon: TrendingUp, badge: 'लाइव' },
    { id: 'disease', label: 'फसल रोग पहचान', icon: ScanEye, badge: 'AI' },
    { id: 'records', label: 'खेती का रिकॉर्ड', icon: BookOpenCheck, badge: 'बहीखाता' },
    { id: 'schemes', label: 'किसान योजनाएं', icon: HelpCircle, badge: null },
  ];

  export default function Sidebar({ activeTab, setActiveTab, mobileMenuOpen, setMobileMenuOpen }) {
    const handleSelect = (id) => {
      setActiveTab(id);
      if (setMobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };

    const sidebarContent = (
      <div className="flex flex-col h-full bg-white border-r border-slate-200">
        {/* Navigation list */}
        <div className="p-4 flex-1 overflow-y-auto space-y-1.5">
          <div className="px-3 pb-2 text-xs font-bold text-slate-600 uppercase tracking-wider">
            मुख्य मेनू (नेविगेशन)
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-700/20'
                    : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-800'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                      isActive
                        ? 'bg-emerald-700 text-white'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom Status Card */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/80">
          <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-200">
            <div className="flex items-start space-x-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <div className="text-xs text-emerald-900 leading-relaxed">
                <span className="font-bold block">सत्यापित किसान पोर्टल</span>
                मौसम (Open-Meteo) एवं मंडी भाव (AGMARKNET) लाइव डेटा से संचालित हैं।
              </div>
            </div>
          </div>
          <div className="mt-2 text-center text-[11px] text-slate-600">
            कृषि सहायक • मध्य प्रदेश (हिंदी)
          </div>
        </div>
      </div>
    );

    return (
      <>
        {/* Desktop Sidebar (visible on lg screens) */}
        <aside className="hidden lg:block w-64 shrink-0 min-h-[calc(100vh-5rem)] sticky top-20">
          {sidebarContent}
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
              onClick={() => setMobileMenuOpen(false)}
            />
            {/* Drawer */}
            <div className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-200">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-base">
                    कृ
                  </div>
                  <span className="font-bold text-slate-800 text-base">कृषि सहायक मेनू</span>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                {sidebarContent}
              </div>
            </div>
          </div>
        )}
      </>
    );
  }
