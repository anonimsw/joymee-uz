import React from 'react';
import { Link } from 'react-router-dom';
import { Listing } from '../../types';
import { formatPrice, formatDate, translateCategory, translateRepair, convertCurrency } from '../../lib/utils';
import { useFavoritesStore } from '../../store/favoritesStore';
import { Heart, MapPin, Layers, Maximize2, Sparkles, ShieldCheck } from 'lucide-react';

interface ListingCardProps {
  listing: Listing;
  variant?: 'grid' | 'list';
}

export const ListingCard: React.FC<ListingCardProps> = ({ listing, variant = 'grid' }) => {
  const { isFavorite, toggleFavorite } = useFavoritesStore();
  const favorited = isFavorite(listing.id);

  const mainPhoto = listing.photos?.find(p => p.isMain)?.url || listing.photos?.[0]?.url || 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80&w=800';

  const priceUzs = convertCurrency(listing.price, listing.currency, 'UZS');

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(listing.id);
  };

  if (variant === 'list') {
    return (
      <div className={`group relative bg-white rounded-2xl border transition-all duration-200 hover:shadow-xl overflow-hidden flex flex-col sm:flex-row ${
        listing.isVip ? 'border-amber-300 ring-2 ring-amber-400/40 shadow-amber-100' : 'border-slate-200 hover:border-teal-300'
      }`}>
        {/* Photo container */}
        <div className="relative w-full sm:w-64 h-48 sm:h-auto shrink-0 bg-slate-100 overflow-hidden">
          <img
            src={mainPhoto}
            alt={listing.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
            {listing.isVip && (
              <span className="inline-flex items-center gap-1 bg-amber-400 text-slate-900 text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow-md">
                <Sparkles className="w-3 h-3 text-slate-900" /> VIP
              </span>
            )}
            {listing.isTop && !listing.isVip && (
              <span className="bg-teal-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-md">
                ТОП
              </span>
            )}
            <span className="bg-slate-900/80 backdrop-blur-md text-white text-[11px] font-medium px-2.5 py-1 rounded-full">
              {translateCategory(listing.category)}
            </span>
          </div>

          {/* Favorite button */}
          <button
            onClick={handleFavoriteClick}
            className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-md hover:bg-white text-slate-700 hover:text-rose-500 rounded-full shadow-md transition-all active:scale-90 z-10"
            title="Добавить в избранное"
          >
            <Heart className={`w-4 h-4 ${favorited ? 'fill-rose-500 text-rose-500' : ''}`} />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-4 mb-1">
              <div>
                <span className="text-2xl font-black text-slate-900">
                  {formatPrice(listing.price, listing.currency)}
                </span>
                <span className="block text-xs font-medium text-slate-500">
                  ≈ {formatPrice(priceUzs, 'UZS')}
                </span>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg shrink-0">
                {translateRepair(listing.repair)}
              </span>
            </div>

            <Link to={`/listing/${listing.id}`} className="block mt-2">
              <h3 className="text-lg font-bold text-slate-800 group-hover:text-teal-600 transition-colors line-clamp-2">
                {listing.title}
              </h3>
            </Link>

            <p className="mt-1 text-xs text-slate-500 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-teal-500 shrink-0" />
              <span>{listing.city}, {listing.district}</span>
              <span className="text-slate-300">•</span>
              <span>{listing.address}</span>
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <div className="flex items-center gap-4">
              <span className="font-semibold">{listing.rooms}-комн.</span>
              <span>{listing.area} м²</span>
              <span>{listing.floor}/{listing.totalFloors} эт.</span>
            </div>
            <span className="text-slate-400">{formatDate(listing.createdAt)}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`group relative bg-white rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl overflow-hidden flex flex-col justify-between ${
      listing.isVip ? 'border-amber-300 ring-2 ring-amber-400/40 shadow-amber-100' : 'border-slate-200/80 hover:border-teal-300'
    }`}>
      <div>
        {/* Photo Container */}
        <div className="relative aspect-4/3 w-full bg-slate-100 overflow-hidden">
          <img
            src={mainPhoto}
            alt={listing.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
            {listing.isVip && (
              <span className="inline-flex items-center gap-1 bg-amber-400 text-slate-900 text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow-md">
                <Sparkles className="w-3 h-3 text-slate-900" /> VIP
              </span>
            )}
            {listing.isTop && !listing.isVip && (
              <span className="bg-teal-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-md">
                ТОП
              </span>
            )}
            <span className="bg-slate-900/80 backdrop-blur-md text-white text-[11px] font-semibold px-2.5 py-1 rounded-full">
              {translateCategory(listing.category)}
            </span>
          </div>

          {/* Favorite button */}
          <button
            onClick={handleFavoriteClick}
            className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-md hover:bg-white text-slate-700 hover:text-rose-500 rounded-full shadow-md transition-all active:scale-90 z-10"
            title="Добавить в избранное"
          >
            <Heart className={`w-4 h-4 ${favorited ? 'fill-rose-500 text-rose-500' : ''}`} />
          </button>

          {/* Quick Specs Overlay at bottom of photo */}
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs bg-slate-900/60 backdrop-blur-md px-3 py-1.5 rounded-xl font-medium">
            <span>{listing.rooms}-комн.</span>
            <span>•</span>
            <span>{listing.area} м²</span>
            <span>•</span>
            <span>{listing.floor}/{listing.totalFloors} эт.</span>
          </div>
        </div>

        {/* Info */}
        <div className="p-4">
          {/* Price */}
          <div className="mb-2">
            <div className="text-xl font-black text-slate-900 tracking-tight">
              {formatPrice(listing.price, listing.currency)}
            </div>
            <div className="text-[11px] font-medium text-slate-500">
              ≈ {formatPrice(priceUzs, 'UZS')}
            </div>
          </div>

          {/* Title */}
          <Link to={`/listing/${listing.id}`}>
            <h3 className="font-bold text-slate-800 text-sm line-clamp-2 leading-snug group-hover:text-teal-600 transition-colors">
              {listing.title}
            </h3>
          </Link>

          {/* Location */}
          <div className="mt-2 text-xs text-slate-500 flex items-center gap-1 truncate">
            <MapPin className="w-3.5 h-3.5 text-teal-500 shrink-0" />
            <span className="truncate">{listing.district}, {listing.city}</span>
          </div>
        </div>
      </div>

      {/* Footer info */}
      <div className="px-4 py-3 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
        <span className="truncate">{formatDate(listing.createdAt)}</span>
        <span className="font-medium text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
          {translateRepair(listing.repair)}
        </span>
      </div>
    </div>
  );
};
