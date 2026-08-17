import React, { useEffect, useState, useTransition } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Listing, SearchFilters } from '../types';
import { api } from '../lib/api';
import { ListingCard } from '../components/listing/ListingCard';
import { FilterSidebar } from '../components/search/FilterSidebar';
import { ListingMap } from '../components/map/ListingMap';
import { 
  LayoutGrid, 
  List, 
  MapPin, 
  SlidersHorizontal, 
  X, 
  ArrowUpDown,
  Search as SearchIcon,
  Loader2
} from 'lucide-react';

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [listings, setListings] = useState<Listing[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Extract filters from URL
  const filters: SearchFilters = {
    type: (searchParams.get('type') as any) || 'all',
    category: (searchParams.get('category') as any) || 'all',
    city: searchParams.get('city') || 'Ташкент',
    district: searchParams.get('district') || '',
    rooms: searchParams.get('rooms') ? searchParams.get('rooms')?.split(',').map(Number) : [],
    priceMin: searchParams.get('priceMin') ? Number(searchParams.get('priceMin')) : undefined,
    priceMax: searchParams.get('priceMax') ? Number(searchParams.get('priceMax')) : undefined,
    areaMin: searchParams.get('areaMin') ? Number(searchParams.get('areaMin')) : undefined,
    areaMax: searchParams.get('areaMax') ? Number(searchParams.get('areaMax')) : undefined,
    repair: searchParams.get('repair') ? (searchParams.get('repair')?.split(',') as any) : [],
    furniture: searchParams.get('furniture') === 'true',
    search: searchParams.get('search') || '',
    sort: (searchParams.get('sort') as any) || 'default',
    isVip: searchParams.get('isVip') === 'true',
    viewMode: (searchParams.get('viewMode') as any) || 'grid',
  };

  const fetchListingsData = async (currentPage: number, append = false) => {
    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }

    try {
      const res = await api.getListings({
        ...filters,
        page: currentPage,
        limit: 12,
      });

      if (append) {
        setListings((prev) => [...prev, ...res.listings]);
      } else {
        setListings(res.listings);
      }

      setTotal(res.total);
      setPage(res.page);
      setTotalPages(res.totalPages);
    } catch (err) {
      console.error('Failed to fetch search listings:', err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchListingsData(1, false);
  }, [searchParams]);

  const updateFilters = (updated: Partial<SearchFilters>) => {
    const newFilters = { ...filters, ...updated };
    const params = new URLSearchParams();

    Object.entries(newFilters).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '' && val !== 'all') {
        if (Array.isArray(val)) {
          if (val.length > 0) params.set(key, val.join(','));
        } else {
          params.set(key, String(val));
        }
      }
    });

    setSearchParams(params);
  };

  const handleResetFilters = () => {
    setSearchParams(new URLSearchParams({ city: 'Ташкент' }));
  };

  const handleLoadMore = () => {
    if (page < totalPages) {
      fetchListingsData(page + 1, true);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pt-6 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top bar with Controls */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Title & Count */}
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              Недвижимость в {filters.city}е
              <span className="text-xs font-semibold px-2.5 py-1 bg-blue-50 text-blue-600 rounded-full border border-blue-200">
                {total} объявлений
              </span>
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Поиск по району, комнатам, цене и характеристикам
            </p>
          </div>

          {/* Controls: View Mode & Sorting */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-between md:justify-end">
            
            {/* Mobile filter toggle */}
            <button
              onClick={() => setMobileFilterOpen(true)}
              className="md:hidden px-3.5 py-2 bg-slate-100 text-slate-800 font-semibold text-xs rounded-xl flex items-center gap-1.5"
            >
              <SlidersHorizontal className="w-4 h-4 text-blue-600" />
              <span>Фильтры</span>
            </button>

            {/* Sort Selector */}
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={filters.sort || 'default'}
                onChange={(e) => updateFilters({ sort: e.target.value as any })}
                className="bg-transparent outline-none cursor-pointer"
              >
                <option value="default">Сначала популярные</option>
                <option value="price_asc">Сначала дешевле</option>
                <option value="price_desc">Сначала дороже</option>
                <option value="newest">Сначала новые</option>
              </select>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl gap-1 text-xs">
              <button
                onClick={() => updateFilters({ viewMode: 'grid' })}
                className={`p-2 rounded-lg transition-colors ${
                  filters.viewMode === 'grid' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Сетка"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => updateFilters({ viewMode: 'list' })}
                className={`p-2 rounded-lg transition-colors ${
                  filters.viewMode === 'list' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Список"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => updateFilters({ viewMode: 'map' })}
                className={`p-2 rounded-lg transition-colors ${
                  filters.viewMode === 'map' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Карта"
              >
                <MapPin className="w-4 h-4 text-red-500" />
              </button>
            </div>
          </div>
        </div>

        {/* Main Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Desktop Filter Sidebar */}
          <div className="hidden lg:block lg:col-span-1">
            <FilterSidebar
              filters={filters}
              onChange={updateFilters}
              onReset={handleResetFilters}
              totalResults={total}
            />
          </div>

          {/* Results Area */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="h-80 bg-slate-200 animate-pulse rounded-2xl" />
                ))}
              </div>
            ) : listings.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-xs space-y-4">
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto">
                  <SearchIcon className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-800">По вашему запросу ничего не найдено</h3>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  Попробуйте сбросить фильтры или расширить условия поиска (выберите другой район или диапазоны цен).
                </p>
                <button
                  onClick={handleResetFilters}
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm transition-colors"
                >
                  Сбросить все фильтры
                </button>
              </div>
            ) : filters.viewMode === 'map' ? (
              <div className="h-[650px] w-full">
                <ListingMap listings={listings} />
              </div>
            ) : (
              <div className="space-y-8">
                <div className={
                  filters.viewMode === 'list'
                    ? 'space-y-4'
                    : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'
                }>
                  {listings.map((listing) => (
                    <ListingCard
                      key={listing.id}
                      listing={listing}
                      variant={filters.viewMode === 'list' ? 'list' : 'grid'}
                    />
                  ))}
                </div>

                {/* Pagination Load More */}
                {page < totalPages && (
                  <div className="text-center pt-6">
                    <button
                      onClick={handleLoadMore}
                      disabled={loadingMore}
                      className="px-8 py-3.5 bg-white border border-slate-300 hover:border-blue-600 text-slate-800 hover:text-blue-600 font-bold rounded-2xl shadow-sm transition-all inline-flex items-center gap-2 active:scale-95 disabled:opacity-50"
                    >
                      {loadingMore ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                          <span>Загрузка...</span>
                        </>
                      ) : (
                        <span>Загрузить ещё объявления ({total - listings.length})</span>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Drawer Filter */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end md:hidden">
          <div className="w-full max-w-xs bg-white h-full overflow-y-auto p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="font-bold text-slate-900">Фильтры</span>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <FilterSidebar
              filters={filters}
              onChange={updateFilters}
              onReset={handleResetFilters}
              totalResults={total}
            />
            <button
              onClick={() => setMobileFilterOpen(false)}
              className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl"
            >
              Показать результаты ({total})
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
