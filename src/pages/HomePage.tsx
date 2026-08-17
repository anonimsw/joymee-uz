import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Listing, SearchFilters, CategoryType } from '../types';
import { api } from '../lib/api';
import { ListingCard } from '../components/listing/ListingCard';
import { VoiceSearchBar } from '../components/search/VoiceSearchBar';
import { CITIES, TASHKENT_DISTRICTS } from '../lib/utils';
import { 
  Search, 
  Sparkles, 
  Building2, 
  Home as HomeIcon, 
  Store, 
  Trees, 
  Briefcase, 
  PlusCircle, 
  ArrowRight,
  ShieldCheck,
  Zap,
  MapPin,
  Clock
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [vipListings, setVipListings] = useState<Listing[]>([]);
  const [freshListings, setFreshListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  // Search state
  const [dealType, setDealType] = useState<'sale' | 'rent' | 'daily'>('sale');
  const [category, setCategory] = useState<CategoryType | 'all'>('all');
  const [city, setCity] = useState('Ташкент');
  const [district, setDistrict] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [vipRes, freshRes] = await Promise.all([
          api.getListings({ isVip: true, limit: 6 }),
          api.getListings({ limit: 12, sort: 'newest' }),
        ]);
        setVipListings(vipRes.listings);
        setFreshListings(freshRes.listings);
      } catch (err) {
        console.error('Error loading home listings:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (dealType) params.append('type', dealType);
    if (category !== 'all') params.append('category', category);
    if (city) params.append('city', city);
    if (district) params.append('district', district);
    if (searchQuery) params.append('search', searchQuery);

    navigate(`/search?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-slate-50/50">
      {/* HERO SECTION */}
      <section className="relative bg-slate-900 pt-12 pb-24 px-4 overflow-hidden">
        {/* Background Overlay */}
        <div className="absolute inset-0 z-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1920')] bg-cover bg-center" />
        <div className="absolute inset-0 z-0 bg-gradient-to-b from-slate-900/80 via-slate-900/95 to-slate-900" />

        <div className="relative z-10 max-w-5xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30 text-xs font-semibold backdrop-blur-md">
            <Sparkles className="w-4 h-4 text-teal-400" />
            <span>№1 Платформа недвижимости в Узбекистане</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight">
            Найдите идеальную квартиру или дом в <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 via-emerald-300 to-teal-200">Узбекистане</span>
          </h1>

          <p className="text-slate-300 text-sm sm:text-base max-w-2xl mx-auto font-medium">
            Тысячи проверенных объявлений продажи, аренды и посуточного жилья в Ташкенте, Самарканде и других городах.
          </p>

          {/* MAIN SEARCH WIDGET */}
          <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-2xl border border-slate-100 max-w-4xl mx-auto text-left space-y-4">
            
            {/* Voice Search Bar Component */}
            <VoiceSearchBar className="w-full" />

            {/* Deal type tabs */}
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3 pt-1">
              {[
                { id: 'sale', label: 'Купить' },
                { id: 'rent', label: 'Снять надолго' },
                { id: 'daily', label: 'Посуточно' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setDealType(tab.id as any)}
                  className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all ${
                    dealType === tab.id
                      ? 'bg-teal-500 text-white shadow-md shadow-teal-500/25'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Category selector */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Тип объекта
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 outline-none focus:bg-white focus:border-teal-500"
                >
                  <option value="all">Любая недвижимость</option>
                  <option value="apartment">Квартира</option>
                  <option value="house">Дом / Дача</option>
                  <option value="commercial">Коммерческая</option>
                  <option value="land">Участок</option>
                  <option value="office">Офис</option>
                  <option value="newbuild">Новостройка</option>
                </select>
              </div>

              {/* City */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Город
                </label>
                <select
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value);
                    setDistrict('');
                  }}
                  className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 outline-none focus:bg-white focus:border-teal-500"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* District */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Район
                </label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 outline-none focus:bg-white focus:border-teal-500"
                >
                  <option value="">Все районы</option>
                  {TASHKENT_DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              {/* Submit button */}
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-3 px-4 bg-teal-500 hover:bg-teal-600 text-white font-bold rounded-xl shadow-lg shadow-teal-500/25 flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
                >
                  <Search className="w-4 h-4" />
                  <span>Найти жильё</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* QUICK CATEGORY TILES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-20">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {[
            { title: 'Квартиры', cat: 'apartment', icon: Building2, color: 'text-teal-600 bg-teal-50' },
            { title: 'Дома и дачи', cat: 'house', icon: HomeIcon, color: 'text-emerald-600 bg-emerald-50' },
            { title: 'Новостройки', cat: 'newbuild', icon: Zap, color: 'text-cyan-600 bg-cyan-50' },
            { title: 'Коммерческая', cat: 'commercial', icon: Store, color: 'text-amber-600 bg-amber-50' },
            { title: 'Участки', cat: 'land', icon: Trees, color: 'text-emerald-700 bg-emerald-100/50' },
            { title: 'Офисы', cat: 'office', icon: Briefcase, color: 'text-purple-600 bg-purple-50' },
          ].map((item) => {
            const IconComp = item.icon;
            return (
              <Link
                key={item.cat}
                to={`/search?category=${item.cat}`}
                className="bg-white hover:bg-slate-50 border border-slate-200/80 rounded-2xl p-4 shadow-xs hover:shadow-md transition-all text-center group flex flex-col items-center justify-center"
              >
                <div className={`w-12 h-12 rounded-2xl ${item.color} flex items-center justify-center mb-2.5 group-hover:scale-110 transition-transform`}>
                  <IconComp className="w-6 h-6" />
                </div>
                <span className="text-xs font-bold text-slate-800 group-hover:text-teal-600 transition-colors">
                  {item.title}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* VIP & TOP LISTINGS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-100 text-amber-900 text-xs font-extrabold rounded-full mb-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              Премиум предложения
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              VIP объявления в Ташкенте
            </h2>
          </div>
          <Link
            to="/search?isVip=true"
            className="text-sm font-bold text-teal-600 hover:text-teal-700 flex items-center gap-1 group"
          >
            <span>Смотреть все</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-80 bg-slate-200 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {vipListings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </section>

      {/* CTA BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
        <div className="bg-gradient-to-r from-teal-600 via-emerald-600 to-teal-700 rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden shadow-xl shadow-teal-600/10">
          <div className="relative z-10 max-w-2xl space-y-4">
            <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-bold text-teal-100 uppercase tracking-wider">
              Бесплатное размещение
            </span>
            <h2 className="text-2xl sm:text-4xl font-black leading-tight">
              Сдаёте или продаёте недвижимость?
            </h2>
            <p className="text-teal-100 text-sm sm:text-base leading-relaxed">
              Разместите объявление на Joymee.uz за 1 минуту и получите прямое обращение от тысяч покупателей и арендаторов по всему Узбекистану.
            </p>
            <div className="pt-2">
              <Link
                to="/listing/create"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-white text-teal-800 hover:bg-teal-50 font-bold rounded-full shadow-lg transition-all active:scale-[0.98]"
              >
                <PlusCircle className="w-5 h-5 text-teal-600" />
                <span>Подать объявление бесплатно</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FRESH LISTINGS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-teal-50 text-teal-700 text-xs font-bold rounded-full mb-1">
              <Clock className="w-3.5 h-3.5 text-teal-600" />
              Свежие поступления
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Новые объявления недвижимости
            </h2>
          </div>
          <Link
            to="/search"
            className="text-sm font-bold text-teal-600 hover:text-teal-700 flex items-center gap-1 group"
          >
            <span>Перейти к поиску</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="h-80 bg-slate-200 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {freshListings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}

        <div className="mt-12 text-center">
          <Link
            to="/search"
            className="inline-flex items-center gap-2 px-8 py-4 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-2xl shadow-lg transition-all"
          >
            <span>Показать все объявления (60+)</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </div>
  );
};
