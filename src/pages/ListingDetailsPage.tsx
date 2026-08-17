import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Listing } from '../types';
import { api } from '../lib/api';
import { useAuthStore } from '../store/authStore';
import { useFavoritesStore } from '../store/favoritesStore';
import { formatPrice, formatDate, translateCategory, translateRepair, translateType, convertCurrency } from '../lib/utils';
import { ListingMap } from '../components/map/ListingMap';
import { ListingCard } from '../components/listing/ListingCard';
import { Panorama360Viewer } from '../components/listing/Panorama360Viewer';
import { PropertyValuationWidget } from '../components/valuation/PropertyValuationWidget';
import { 
  Heart, 
  Share2, 
  Phone, 
  MessageSquare, 
  MapPin, 
  Eye, 
  Calendar, 
  ShieldCheck, 
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Check,
  X,
  Sparkles,
  Camera,
  Compass
} from 'lucide-react';

export const ListingDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, openAuthModal } = useAuthStore();
  const { isFavorite, toggleFavorite } = useFavoritesStore();

  const [listing, setListing] = useState<Listing | null>(null);
  const [similar, setSimilar] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [mediaMode, setMediaMode] = useState<'photos' | 'panorama360'>('photos');
  const [showPhone, setShowPhone] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Недостоверная информация');
  const [reportComment, setReportComment] = useState('');
  const [reportSuccess, setReportSuccess] = useState(false);
  const [fullscreenPhoto, setFullscreenPhoto] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const fetchListing = async () => {
      setLoading(true);
      setShowPhone(false);
      try {
        const data = await api.getListing(id);
        setListing(data);

        // Fetch similar
        const simRes = await api.getListings({
          category: data.category,
          district: data.district,
          limit: 3,
        });
        setSimilar(simRes.listings.filter((l) => l.id !== data.id));
      } catch (err) {
        console.error('Failed to load listing details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchListing();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="h-96 bg-slate-200 animate-pulse rounded-3xl" />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-800">Объявление не найдено</h2>
        <p className="text-slate-500">Возможно, оно было удалено или перемещено в архив.</p>
        <Link to="/search" className="inline-block px-6 py-2.5 bg-blue-600 text-white font-bold rounded-xl">
          Вернуться к поиску
        </Link>
      </div>
    );
  }

  const favorited = isFavorite(listing.id);
  const priceUzs = convertCurrency(listing.price, listing.currency, 'UZS');
  const mainPhoto = listing.photos?.[activePhotoIndex]?.url || listing.photos?.[0]?.url;

  const handleStartChat = async () => {
    if (!user) {
      openAuthModal();
      return;
    }

    try {
      const conv = await api.startConversation(listing.id);
      navigate(`/chat`);
    } catch (err) {
      console.error('Failed to start chat:', err);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      openAuthModal();
      return;
    }

    try {
      await api.reportListing(listing.id, reportReason, reportComment);
      setReportSuccess(true);
      setTimeout(() => {
        setReportModalOpen(false);
        setReportSuccess(false);
      }, 2000);
    } catch (err) {
      console.error('Report failed:', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pt-6 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
          <Link to="/" className="hover:text-blue-600">Главная</Link>
          <span>/</span>
          <Link to={`/search?type=${listing.type}`} className="hover:text-blue-600">
            {translateType(listing.type)}
          </Link>
          <span>/</span>
          <Link to={`/search?category=${listing.category}`} className="hover:text-blue-600">
            {translateCategory(listing.category)}
          </Link>
          <span>/</span>
          <span className="text-slate-800 truncate max-w-xs">{listing.district}</span>
        </div>

        {/* Header Title Block */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col md:flex-row justify-between items-start gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              {listing.isVip && (
                <span className="inline-flex items-center gap-1 bg-gradient-to-r from-amber-500 to-amber-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
                  <Sparkles className="w-3.5 h-3.5" /> VIP Объявление
                </span>
              )}
              <span className="bg-blue-50 text-blue-700 text-xs font-bold px-3 py-1 rounded-full border border-blue-200">
                {translateCategory(listing.category)}
              </span>
              <span className="bg-slate-100 text-slate-700 text-xs font-semibold px-3 py-1 rounded-full">
                {translateType(listing.type)}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
              {listing.title}
            </h1>

            <div className="flex items-center gap-4 text-xs text-slate-500 mt-2">
              <span className="flex items-center gap-1 font-medium text-slate-700">
                <MapPin className="w-4 h-4 text-blue-600" />
                {listing.city}, {listing.district}, {listing.address}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                Опубликовано {formatDate(listing.createdAt)}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" />
                {listing.viewsCount} просмотров
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => toggleFavorite(listing.id)}
              className={`p-3 rounded-2xl border transition-all flex items-center gap-2 text-xs font-bold ${
                favorited
                  ? 'bg-red-50 border-red-200 text-red-600'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Heart className={`w-5 h-5 ${favorited ? 'fill-red-500 text-red-500' : ''}`} />
              <span>{favorited ? 'В избранном' : 'В избранное'}</span>
            </button>
          </div>
        </div>

        {/* Main Grid: Gallery & Seller Card */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Gallery & Details */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Media Selector Tabs & Gallery */}
            <div className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-xs space-y-3">
              
              {/* Media mode switch buttons */}
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                <button
                  onClick={() => setMediaMode('photos')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    mediaMode === 'photos'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <Camera className="w-4 h-4" />
                  <span>Фотогалерея ({listing.photos.length})</span>
                </button>

                <button
                  onClick={() => setMediaMode('panorama360')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    mediaMode === 'panorama360'
                      ? 'bg-gradient-to-r from-teal-500 to-emerald-500 text-white shadow-md'
                      : 'bg-teal-50 text-teal-700 hover:bg-teal-100'
                  }`}
                >
                  <Compass className="w-4 h-4 animate-spin" style={{ animationDuration: '10s' }} />
                  <span>360° Виртуальный тур</span>
                </button>
              </div>

              {mediaMode === 'panorama360' ? (
                <Panorama360Viewer listingTitle={listing.title} />
              ) : (
                <>
                  <div className="relative aspect-16/10 w-full rounded-2xl overflow-hidden bg-slate-900 group">
                    <img
                      src={mainPhoto}
                      alt={listing.title}
                      className="w-full h-full object-cover cursor-pointer"
                      onClick={() => setFullscreenPhoto(mainPhoto)}
                    />

                    <button
                      onClick={() => setFullscreenPhoto(mainPhoto)}
                      className="absolute bottom-4 right-4 p-2.5 bg-slate-900/80 backdrop-blur-md text-white rounded-xl hover:bg-slate-900 transition-colors"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>

                    {listing.photos.length > 1 && (
                      <>
                        <button
                          onClick={() =>
                            setActivePhotoIndex((prev) =>
                              prev === 0 ? listing.photos.length - 1 : prev - 1
                            )
                          }
                          className="absolute left-3 top-1/2 -translate-y-1/2 p-2 bg-white/90 backdrop-blur-md rounded-full shadow-lg hover:bg-white text-slate-800 transition-all opacity-0 group-hover:opacity-100"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() =>
                            setActivePhotoIndex((prev) =>
                              prev === listing.photos.length - 1 ? 0 : prev + 1
                            )
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-white/90 backdrop-blur-md rounded-full shadow-lg hover:bg-white text-slate-800 transition-all opacity-0 group-hover:opacity-100"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </>
                    )}
                  </div>

                  {/* Thumbnail Strip */}
                  {listing.photos.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {listing.photos.map((photo, idx) => (
                        <button
                          key={photo.id}
                          onClick={() => setActivePhotoIndex(idx)}
                          className={`relative w-20 h-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                            activePhotoIndex === idx
                              ? 'border-blue-600 scale-95 shadow-md'
                              : 'border-transparent opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img src={photo.url} alt="" className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* AI Property Valuation Widget */}
            <PropertyValuationWidget
              initialListingData={{
                city: listing.city,
                district: listing.district,
                category: listing.category,
                type: listing.type,
                area: listing.area,
                rooms: listing.rooms,
                repair: listing.repair,
                floor: listing.floor,
                totalFloors: listing.totalFloors,
                furniture: listing.furniture,
                listingTitle: listing.title,
                listingPrice: listing.price,
              }}
              listingPrice={listing.price}
            />

            {/* Specifications Card */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
              <h3 className="text-lg font-bold text-slate-900 pb-2 border-b border-slate-100">
                Характеристики объекта
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div className="bg-slate-50 p-3.5 rounded-2xl">
                  <span className="block text-xs font-medium text-slate-500">Комнат</span>
                  <span className="text-base font-bold text-slate-900">{listing.rooms}-комнатная</span>
                </div>
                <div className="bg-slate-50 p-3.5 rounded-2xl">
                  <span className="block text-xs font-medium text-slate-500">Общая площадь</span>
                  <span className="text-base font-bold text-slate-900">{listing.area} м²</span>
                </div>
                <div className="bg-slate-50 p-3.5 rounded-2xl">
                  <span className="block text-xs font-medium text-slate-500">Этаж / Этажность</span>
                  <span className="text-base font-bold text-slate-900">{listing.floor} из {listing.totalFloors}</span>
                </div>
                <div className="bg-slate-50 p-3.5 rounded-2xl">
                  <span className="block text-xs font-medium text-slate-500">Состояние / Ремонт</span>
                  <span className="text-base font-bold text-slate-900">{translateRepair(listing.repair)}</span>
                </div>
                <div className="bg-slate-50 p-3.5 rounded-2xl">
                  <span className="block text-xs font-medium text-slate-500">Мебель</span>
                  <span className="text-base font-bold text-slate-900">{listing.furniture ? 'Да (с мебелью)' : 'Нет'}</span>
                </div>
                <div className="bg-slate-50 p-3.5 rounded-2xl">
                  <span className="block text-xs font-medium text-slate-500">Район</span>
                  <span className="text-base font-bold text-slate-900">{listing.district}</span>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
              <h3 className="text-lg font-bold text-slate-900 pb-2 border-b border-slate-100">
                Описание объекта
              </h3>
              <div className="text-slate-700 text-sm leading-relaxed whitespace-pre-line font-normal">
                {listing.description}
              </div>
            </div>

            {/* Location Map */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
              <h3 className="text-lg font-bold text-slate-900 pb-2 border-b border-slate-100">
                Расположение на карте
              </h3>
              <div className="h-80 w-full rounded-2xl overflow-hidden">
                <ListingMap
                  listings={[listing]}
                  center={[listing.lat, listing.lng]}
                  zoom={14}
                />
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Seller & Price Widget */}
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xl space-y-6 sticky top-24">
              
              {/* Price Header */}
              <div className="pb-4 border-b border-slate-100">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Стоимость {translateType(listing.type)}
                </div>
                <div className="text-3xl font-black text-slate-900 tracking-tight">
                  {formatPrice(listing.price, listing.currency)}
                </div>
                <div className="text-sm font-semibold text-slate-500 mt-0.5">
                  ≈ {formatPrice(priceUzs, 'UZS')}
                </div>
              </div>

              {/* Seller profile */}
              <div className="flex items-center gap-3">
                <img
                  src={listing.user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'}
                  alt=""
                  className="w-12 h-12 rounded-2xl object-cover border border-slate-200"
                />
                <div>
                  <div className="font-bold text-slate-900 text-base flex items-center gap-1.5">
                    <span>{listing.user?.name || 'Продавец Joymee'}</span>
                    <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                  </div>
                  <span className="text-xs text-slate-500 font-medium">
                    {listing.user?.role === 'agent' ? 'Агентство недвижимости' : 'Частное лицо'}
                  </span>
                </div>
              </div>

              {/* Contact Buttons */}
              <div className="space-y-3">
                {showPhone ? (
                  <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-center animate-in fade-in duration-200">
                    <span className="block text-xs font-medium text-emerald-700 mb-1">Номер телефона продавца:</span>
                    <a
                      href={`tel:${listing.user?.phone}`}
                      className="text-xl font-black text-emerald-900 hover:underline"
                    >
                      {listing.user?.phone || '+998 90 123 45 67'}
                    </a>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowPhone(true)}
                    className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
                  >
                    <Phone className="w-5 h-5" />
                    <span>Показать номер телефона</span>
                  </button>
                )}

                <button
                  onClick={handleStartChat}
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl shadow-md shadow-blue-600/20 flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
                >
                  <MessageSquare className="w-5 h-5" />
                  <span>Написать в чат</span>
                </button>
              </div>

              {/* Safety notice */}
              <div className="pt-4 border-t border-slate-100 text-xs text-slate-500 space-y-2">
                <div className="flex items-center gap-1.5 font-bold text-slate-700">
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  Советы по безопасности:
                </div>
                <p>Никогда не отправляйте предоплату до личного осмотра объекта и проверки документов.</p>
                <button
                  onClick={() => setReportModalOpen(true)}
                  className="text-red-600 hover:underline font-semibold flex items-center gap-1 pt-2"
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Пожаловаться на объявление
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Similar Listings */}
        {similar.length > 0 && (
          <div className="pt-12">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Похожие объекты недвижимости</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {similar.map((sim) => (
                <ListingCard key={sim.id} listing={sim} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Photo Modal */}
      {fullscreenPhoto && (
        <div
          onClick={() => setFullscreenPhoto(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 cursor-pointer"
        >
          <button className="absolute top-4 right-4 p-3 text-white">
            <X className="w-8 h-8" />
          </button>
          <img
            src={fullscreenPhoto}
            alt=""
            className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl"
          />
        </div>
      )}

      {/* Report Modal */}
      {reportModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-lg">Пожаловаться на объявление</h3>
              <button onClick={() => setReportModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            {reportSuccess ? (
              <div className="py-8 text-center text-emerald-600 space-y-2">
                <Check className="w-12 h-12 mx-auto bg-emerald-100 rounded-full p-2" />
                <p className="font-bold">Жалоба успешно отправлена модераторам!</p>
              </div>
            ) : (
              <form onSubmit={handleReportSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Причина жалобы</label>
                  <select
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium"
                  >
                    <option value="Недостоверная информация">Недостоверная информация / Цена</option>
                    <option value="Объявление уже не актуально">Объявление уже не актуально</option>
                    <option value="Мошенничество">Мошенничество / Подозрительные контакты</option>
                    <option value="Спам или дубликат">Спам или дубликат</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Комментарий</label>
                  <textarea
                    rows={3}
                    value={reportComment}
                    onChange={(e) => setReportComment(e.target.value)}
                    placeholder="Опишите подробнее проблему..."
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-md shadow-red-600/20"
                >
                  Отправить жалобу
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
