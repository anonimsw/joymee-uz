import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  TrendingUp, 
  DollarSign, 
  Layers, 
  ShieldCheck, 
  Info, 
  Calculator, 
  Loader2, 
  CheckCircle2, 
  ArrowUpRight, 
  ArrowDownRight,
  ChevronDown,
  Building2,
  Maximize2
} from 'lucide-react';
import { api } from '../../lib/api';
import { ValuationRequest, ValuationResult, CategoryType, RepairType } from '../../types';

interface PropertyValuationWidgetProps {
  initialListingData?: Partial<ValuationRequest>;
  listingPrice?: number;
  className?: string;
}

export const PropertyValuationWidget: React.FC<PropertyValuationWidgetProps> = ({
  initialListingData,
  listingPrice = 0,
  className = '',
}) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ValuationResult | null>(null);
  const [showCalculatorModal, setShowCalculatorModal] = useState(false);

  // Form state for custom interactive valuation
  const [formData, setFormData] = useState<ValuationRequest>({
    city: initialListingData?.city || 'Ташкент',
    district: initialListingData?.district || 'Чиланзарский р-н',
    category: initialListingData?.category || 'apartment',
    type: initialListingData?.type || 'sale',
    area: initialListingData?.area || 65,
    rooms: initialListingData?.rooms || 2,
    repair: initialListingData?.repair || 'euro',
    floor: initialListingData?.floor || 3,
    totalFloors: initialListingData?.totalFloors || 9,
    furniture: initialListingData?.furniture ?? true,
    listingPrice: listingPrice || initialListingData?.listingPrice || 0,
  });

  const fetchValuation = async (dataToEvaluate = formData) => {
    setLoading(true);
    try {
      const valuation = await api.getValuation(dataToEvaluate);
      setResult(valuation);
    } catch (err) {
      console.error('Valuation error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchValuation();
  }, [initialListingData?.area, initialListingData?.district, listingPrice]);

  const districts = [
    'Чиланзарский р-н',
    'Юнусабадский р-н',
    'Мирабадский р-н',
    'Яккасарайский р-н',
    'Шайхантахурский р-н',
    'Мирзо-Улугбекский р-н',
    'Сергелийский р-н',
    'Алмазарский р-н',
    'Учтепинский р-н',
    'Яшнабадский р-н',
  ];

  return (
    <div className={`bg-gradient-to-br from-slate-900 via-slate-850 to-teal-950 text-white rounded-3xl p-6 shadow-xl border border-teal-500/30 relative overflow-hidden ${className}`}>
      
      {/* Background Decorative Glow */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header Badge */}
      <div className="flex items-center justify-between gap-4 mb-5 border-b border-white/10 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-gradient-to-tr from-teal-500 to-emerald-400 text-white rounded-2xl shadow-lg shadow-teal-500/30">
            <Sparkles className="w-5 h-5 animate-spin" style={{ animationDuration: '6s' }} />
          </div>
          <div>
            <h3 className="text-lg font-black tracking-tight flex items-center gap-2">
              Joymee AI Valuation
              <span className="text-[10px] uppercase tracking-wider font-extrabold px-2 py-0.5 bg-teal-400/20 text-teal-300 border border-teal-400/30 rounded-full">
                Gemini 3.6
              </span>
            </h3>
            <p className="text-xs text-slate-300">
              Нейросетевая оценка рыночной стоимости недвижимости
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowCalculatorModal(true)}
          className="px-3.5 py-2 bg-white/10 hover:bg-white/20 text-teal-300 hover:text-white font-bold text-xs rounded-xl border border-white/10 transition-all flex items-center gap-1.5 shrink-0"
        >
          <Calculator className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Пересчитать / Калькулятор</span>
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-teal-400 mx-auto" />
          <p className="text-sm font-semibold text-slate-300">
            Анализируем предложения на рынке Ташкента с Gemini AI...
          </p>
        </div>
      ) : result ? (
        <div className="space-y-6">
          
          {/* Main Price Numbers Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            {/* Recommended Fair Price */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 relative overflow-hidden">
              <span className="text-xs font-semibold text-teal-300 uppercase tracking-wider block mb-1">
                Справедливая оценка AI
              </span>
              <div className="text-2xl sm:text-3xl font-black text-white">
                ${result.fairPrice.toLocaleString()}
              </div>
              <div className="text-xs text-slate-300 mt-1">
                ≈ {(result.fairPrice * 12800).toLocaleString()} сум
              </div>
            </div>

            {/* Price Range */}
            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10">
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1">
                Рыночный коридор
              </span>
              <div className="text-lg font-bold text-slate-100">
                ${result.estimatedMinPrice.toLocaleString()} – ${result.estimatedMaxPrice.toLocaleString()}
              </div>
              <div className="text-xs text-slate-400 mt-1">
                ${result.pricePerSqM} / м²
              </div>
            </div>

            {/* Liquidity & Rental Yield */}
            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10 flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1">
                  Ликвидность & Доходность
                </span>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-lg text-xs font-bold">
                    Ликвидность: {result.liquidityScore}
                  </span>
                  {result.rentalYieldPercent && (
                    <span className="px-2.5 py-0.5 bg-blue-500/20 text-blue-300 border border-blue-500/30 rounded-lg text-xs font-bold">
                      {result.rentalYieldPercent}% ROI
                    </span>
                  )}
                </div>
              </div>
              <div className="text-[11px] text-teal-300 mt-2 font-medium">
                Тренды: {result.marketTrend || 'Высокая активность'}
              </div>
            </div>
          </div>

          {/* Price Comparison Badge */}
          {result.priceComparisonText && (
            <div className={`p-3.5 rounded-2xl border text-xs font-semibold flex items-center gap-2.5 ${
              result.comparisonBadge === 'below'
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                : result.comparisonBadge === 'above'
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-200'
                : 'bg-teal-500/15 border-teal-500/40 text-teal-200'
            }`}>
              {result.comparisonBadge === 'below' ? (
                <ArrowDownRight className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : result.comparisonBadge === 'above' ? (
                <ArrowUpRight className="w-5 h-5 text-amber-400 shrink-0" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-teal-400 shrink-0" />
              )}
              <span>{result.priceComparisonText}</span>
            </div>
          )}

          {/* Key Value Factors */}
          {result.keyFactors && result.keyFactors.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                Факторы формирования цены:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {result.keyFactors.map((factor, idx) => (
                  <div key={idx} className="flex items-center gap-2 bg-white/5 px-3 py-2 rounded-xl text-xs font-medium text-slate-200 border border-white/5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                    <span>{factor}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AI Commentary */}
          <div className="bg-slate-950/60 p-4 rounded-2xl border border-white/10 text-xs text-slate-300 leading-relaxed">
            <div className="font-bold text-teal-300 mb-1 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5" />
              <span>Аналитическое заключение AI:</span>
            </div>
            <p>{result.analysisSummary}</p>
          </div>
        </div>
      ) : null}

      {/* Interactive Calculator Modal */}
      {showCalculatorModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-teal-500/40 rounded-3xl p-6 max-w-lg w-full text-white space-y-4 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Calculator className="w-5 h-5 text-teal-400" />
                <h4 className="font-bold text-base">ИИ-Калькулятор стоимости недвижимости</h4>
              </div>
              <button
                onClick={() => setShowCalculatorModal(false)}
                className="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Район Ташкента</label>
                <select
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-white font-medium outline-none"
                >
                  {districts.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Площадь (м²)</label>
                  <input
                    type="number"
                    value={formData.area}
                    onChange={(e) => setFormData({ ...formData, area: Number(e.target.value) })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-white font-medium outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Комнат</label>
                  <input
                    type="number"
                    value={formData.rooms}
                    onChange={(e) => setFormData({ ...formData, rooms: Number(e.target.value) })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-white font-medium outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Состояние ремонта</label>
                  <select
                    value={formData.repair}
                    onChange={(e) => setFormData({ ...formData, repair: e.target.value as RepairType })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-white font-medium outline-none"
                  >
                    <option value="euro">Евроремонт</option>
                    <option value="designer">Дизайнерский</option>
                    <option value="cosmetic">Косметический</option>
                    <option value="none">Без ремонта (Черновая)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Оценка цены ($)</label>
                  <input
                    type="number"
                    value={formData.listingPrice || ''}
                    placeholder="Например 85000"
                    onChange={(e) => setFormData({ ...formData, listingPrice: Number(e.target.value) })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-white font-medium outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="calc-furniture"
                  checked={formData.furniture}
                  onChange={(e) => setFormData({ ...formData, furniture: e.target.checked })}
                  className="w-4 h-4 rounded text-teal-500 accent-teal-500 cursor-pointer"
                />
                <label htmlFor="calc-furniture" className="cursor-pointer text-slate-200 font-medium">
                  С мебелью и бытовой техникой
                </label>
              </div>
            </div>

            <button
              onClick={() => {
                fetchValuation(formData);
                setShowCalculatorModal(false);
              }}
              className="w-full py-3 bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-bold rounded-xl shadow-lg transition-all hover:brightness-110 flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Оценить объект с помощью Gemini</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
