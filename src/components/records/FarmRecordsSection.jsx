import React, { useState, useEffect, useMemo } from 'react';
import { initialFarmRecords } from '../../data/mockData';
import {
  BookOpenCheck,
  PlusCircle,
  TrendingDown,
  TrendingUp,
  Wallet,
  Trash2,
  Calendar,
  Filter,
  DollarSign,
  AlertCircle,
  X,
  FileSpreadsheet
} from 'lucide-react';

export default function FarmRecordsSection() {
  const [records, setRecords] = useState(() => {
    try {
      const saved = localStorage.getItem('krishi_farm_records');
      return saved ? JSON.parse(saved) : initialFarmRecords;
    } catch {
      return initialFarmRecords;
    }
  });

  const [filterType, setFilterType] = useState('सभी');
  const [filterCrop, setFilterCrop] = useState('सभी');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New Record Form State
  const [formData, setFormData] = useState({
    type: 'खर्च',
    crop: 'गेहूं',
    category: 'उर्वरक / खाद',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    note: ''
  });

  // Save to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('krishi_farm_records', JSON.stringify(records));
    } catch (e) {
      console.error(e);
    }
  }, [records]);

  // Financial Calculations
  const stats = useMemo(() => {
    let totalExpense = 0;
    let totalIncome = 0;

    records.forEach((r) => {
      const amt = Number(r.amount) || 0;
      if (r.type === 'खर्च') {
        totalExpense += amt;
      } else if (r.type === 'आय') {
        totalIncome += amt;
      }
    });

    const netProfit = totalIncome - totalExpense;
    return { totalExpense, totalIncome, netProfit };
  }, [records]);

  // Filtered records
  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      const matchType = filterType === 'सभी' || r.type === filterType;
      const matchCrop = filterCrop === 'सभी' || r.crop === filterCrop;
      return matchType && matchCrop;
    });
  }, [records, filterType, filterCrop]);

  const handleAddRecord = (e) => {
    e.preventDefault();
    if (!formData.amount || Number(formData.amount) <= 0) return;

    const newRecord = {
      id: 'rec-' + Date.now(),
      type: formData.type,
      crop: formData.crop,
      category: formData.category,
      amount: Number(formData.amount),
      date: formData.date,
      note: formData.note || '-'
    };

    setRecords([newRecord, ...records]);
    setIsModalOpen(false);
    setFormData({
      type: 'खर्च',
      crop: 'गेहूं',
      category: 'उर्वरक / खाद',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      note: ''
    });
  };

  const handleDeleteRecord = (id) => {
    setRecords(records.filter((r) => r.id !== id));
  };

  const handleResetToDefault = () => {
    setRecords(initialFarmRecords);
  };

  const handleClearAll = () => {
    setRecords([]);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
      
      {/* Header bar */}
      <div className="p-4 sm:p-5 border-b border-slate-100 bg-gradient-to-r from-emerald-50/70 to-blue-50/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
            <BookOpenCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                खेती का रिकॉर्ड (किसान बहीखाता)
              </h2>
              <span className="text-[11px] px-2 py-0.5 rounded-full font-semibold bg-blue-100 text-blue-800 border border-blue-200">
                डिजिटल डायरी
              </span>
            </div>
            <p className="text-xs text-slate-500">
              अपनी फसलों के हर खर्च व उपज की बिक्री का सरल हिसाब-किताब
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold shadow-sm transition-smooth"
        >
          <PlusCircle className="w-4 h-4" />
          <span>नया लेन-देन दर्ज करें</span>
        </button>
      </div>

      <div className="p-4 sm:p-6">
        
        {/* Financial Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          
          {/* Total Expense */}
          <div className="p-4 rounded-2xl bg-red-50/70 border border-red-200/80">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-red-800">कुल खेती खर्च</span>
              <div className="p-2 rounded-xl bg-red-100 text-red-700">
                <TrendingDown className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2 text-2xl font-extrabold text-red-950">
              ₹ {stats.totalExpense.toLocaleString('en-IN')}
            </div>
            <span className="text-[11px] text-red-700 block mt-0.5">
              बीज, खाद, जुताई, मजदूरी व्यय
            </span>
          </div>

          {/* Total Income */}
          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-800">कुल फसल आय</span>
              <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2 text-2xl font-extrabold text-emerald-950">
              ₹ {stats.totalIncome.toLocaleString('en-IN')}
            </div>
            <span className="text-[11px] text-emerald-700 block mt-0.5">
              मंडी बिक्री एवं उपज से प्राप्त राशि
            </span>
          </div>

          {/* Net Profit */}
          <div className={`p-4 rounded-2xl border ${
            stats.netProfit >= 0
              ? 'bg-blue-50/70 border-blue-200/80 text-blue-950'
              : 'bg-amber-50/70 border-amber-200/80 text-amber-950'
          }`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">शुद्ध बचत / मुनाफा</span>
              <div className="p-2 rounded-xl bg-white/80 text-slate-700">
                <Wallet className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2 text-2xl font-extrabold">
              ₹ {stats.netProfit.toLocaleString('en-IN')}
            </div>
            <span className="text-[11px] opacity-80 block mt-0.5">
              (कुल आय - कुल खर्च)
            </span>
          </div>

        </div>

        {/* Filter Controls Bar */}
        <div className="bg-slate-50 p-3 sm:p-4 rounded-xl border border-slate-200 mb-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          
          {/* Type filters */}
          <div className="flex items-center space-x-1.5">
            <span className="text-xs font-bold text-slate-700 mr-1 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" />
              प्रकार:
            </span>
            {['सभी', 'खर्च', 'आय'].map((t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  filterType === t
                    ? 'bg-slate-800 text-white shadow-2xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Crop filter */}
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold text-slate-600">फसल:</span>
            <select
              value={filterCrop}
              onChange={(e) => setFilterCrop(e.target.value)}
              className="bg-white border border-slate-300 text-slate-800 text-xs font-medium rounded-lg px-2.5 py-1.5 focus:ring-2 focus:ring-emerald-500 focus:outline-none cursor-pointer"
            >
              <option value="सभी">सभी फसलें</option>
              <option value="गेहूं">गेहूं</option>
              <option value="सोयाबीन">सोयाबीन</option>
              <option value="चना">चना</option>
              <option value="सरसों">सरसों</option>
              <option value="धान">धान</option>
              <option value="सब्जी">सब्जी</option>
            </select>

            <button
              onClick={handleResetToDefault}
              className="text-xs text-blue-700 hover:underline px-2 py-1 font-medium"
              title="नमूना रिकॉर्ड वापस लाएं"
            >
              रीसेट
            </button>
            {records.length > 0 && (
              <button
                onClick={handleClearAll}
                className="text-xs text-red-600 hover:underline px-2 py-1 font-medium"
                title="सभी रिकॉर्ड हटाएं"
              >
                खाली करें
              </button>
            )}
          </div>

        </div>

        {/* Records Table or Empty State */}
        {filteredRecords.length === 0 ? (
          <div className="text-center py-12 px-4 rounded-xl bg-slate-50 border-2 border-dashed border-slate-200">
            <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
              <FileSpreadsheet className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-slate-800">
              डेटा उपलब्ध नहीं है
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              इस फ़िल्टर (प्रकार: {filterType}, फसल: {filterCrop}) के अंतर्गत कोई लेन-देन रिकॉर्ड दर्ज नहीं है।
            </p>
            <div className="mt-4 flex items-center justify-center gap-2">
              <button
                onClick={() => {
                  setFilterType('सभी');
                  setFilterCrop('सभी');
                }}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-100"
              >
                फ़िल्टर साफ़ करें
              </button>
              <button
                onClick={() => setIsModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
              >
                पहला रिकॉर्ड दर्ज करें
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold uppercase text-[11px] tracking-wider">
                <tr>
                  <th className="py-3 px-4">दिनांक</th>
                  <th className="py-3 px-4">फसल</th>
                  <th className="py-3 px-4">प्रकार व श्रेणी</th>
                  <th className="py-3 px-4">विवरण / टिप्पणी</th>
                  <th className="py-3 px-4 text-right">राशि (₹)</th>
                  <th className="py-3 px-4 text-center">क्रिया</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRecords.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                      {r.date}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {r.crop}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          r.type === 'आय'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {r.type}
                        </span>
                        <span className="text-slate-700 text-xs">{r.category}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600 text-xs max-w-xs truncate">
                      {r.note}
                    </td>
                    <td className={`py-3 px-4 text-right font-bold text-sm sm:text-base whitespace-nowrap ${
                      r.type === 'आय' ? 'text-emerald-700' : 'text-red-700'
                    }`}>
                      {r.type === 'आय' ? '+' : '-'} ₹ {Number(r.amount).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => handleDeleteRecord(r.id)}
                        className="text-slate-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                        title="हटाएं"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>

      {/* Add New Record Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                  <PlusCircle className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">
                  नया लेन-देन दर्ज करें
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddRecord} className="p-5 space-y-4">
              
              {/* Type Toggle */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  लेन-देन का प्रकार:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'खर्च' })}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                      formData.type === 'खर्च'
                        ? 'bg-red-50 border-red-500 text-red-700 ring-1 ring-red-500'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    खर्च (व्यय)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'आय' })}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                      formData.type === 'आय'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-700 ring-1 ring-emerald-500'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    आय (बिक्री)
                  </button>
                </div>
              </div>

              {/* Crop & Category */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    फसल:
                  </label>
                  <select
                    value={formData.crop}
                    onChange={(e) => setFormData({ ...formData, crop: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-medium focus:bg-white focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="गेहूं">गेहूं</option>
                    <option value="सोयाबीन">सोयाबीन</option>
                    <option value="चना">चना</option>
                    <option value="सरसों">सरसों</option>
                    <option value="धान">धान</option>
                    <option value="कपास">कपास</option>
                    <option value="सब्जी">सब्जी</option>
                    <option value="सामान्य">सामान्य खेत</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    श्रेणी:
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-medium focus:bg-white focus:ring-2 focus:ring-emerald-500"
                  >
                    {formData.type === 'खर्च' ? (
                      <>
                        <option value="उर्वरक / खाद">उर्वरक / खाद</option>
                        <option value="बीज खरीद">बीज खरीद</option>
                        <option value="जुताई व तैयारी">जुताई व तैयारी</option>
                        <option value="कीटनाशक व दवा">कीटनाशक व दवा</option>
                        <option value="सिंचाई डीजल/बिजली">सिंचाई डीजल/बिजली</option>
                        <option value="कटाई व थ्रेशिंग">कटाई व थ्रेशिंग</option>
                        <option value="मजदूरी">मजदूरी</option>
                        <option value="अन्य खर्च">अन्य खर्च</option>
                      </>
                    ) : (
                      <>
                        <option value="फसल उपज बिक्री">फसल उपज बिक्री</option>
                        <option value="सरकारी अनुदान">सरकारी अनुदान</option>
                        <option value="बीज/चारा बिक्री">बीज/चारा बिक्री</option>
                        <option value="अन्य आय">अन्य आय</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              {/* Amount & Date */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    राशि (₹):
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="उदा. 2500"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-medium focus:bg-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    दिनांक:
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-medium focus:bg-white focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Note */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  विवरण / टिप्पणी (वैकल्पिक):
                </label>
                <input
                  type="text"
                  placeholder="उदा. 2 बोरी DAP, ट्रैक्टर किराया..."
                  value={formData.note}
                  onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-medium focus:bg-white focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50"
                >
                  रद्द करें
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm"
                >
                  सुरक्षित करें
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
