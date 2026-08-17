import React, { useEffect, useState } from 'react';
import { Listing } from '../types';
import { api } from '../lib/api';
import { ListingCard } from '../components/listing/ListingCard';
import { useFavoritesStore } from '../store/favoritesStore';
import { Heart, Search, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const FavoritesPage: React.FC = () => {
  const [favListings, setFavListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const { favoriteIds } = useFavoritesStore();

  useEffect(() => {
    const fetchFavs = async () => {
      setLoading(true);
      try {
        const data = await api.getMyFavorites();
        setFavListings(data);
      } catch (err) {
        console.error('Failed to fetch favorites:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFavs();
  }, [favoriteIds]);

  return (
    <div className="min-h-screen bg-slate-50/60 pt-8 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <Heart className="w-7 h-7 text-red-500 fill-red-500" />
              Избранные объявления
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Сохраненные объекты недвижимости для быстрого сравнения и отслеживания цен
            </p>
          </div>
          <span className="text-sm font-bold text-slate-600 bg-white px-3 py-1.5 rounded-xl border border-slate-200">
            {favListings.length} объектов
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-80 bg-slate-200 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : favListings.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-xs space-y-4 max-w-md mx-auto">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto">
              <Heart className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-800">Список избранного пуст</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Нажимайте на иконку сердечка на карточках объявлений, чтобы сохранять интересующие вас варианты.
            </p>
            <Link
              to="/search"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-bold rounded-xl text-sm shadow-md shadow-blue-500/20"
            >
              <span>Найти недвижимость</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {favListings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
