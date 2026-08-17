import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { Listing } from '../types';
import { api } from '../lib/api';
import { ListingCard } from '../components/listing/ListingCard';
import { 
  User as UserIcon, 
  Building2, 
  Heart, 
  Trash2, 
  Edit, 
  PlusCircle, 
  CheckCircle,
  Clock,
  XCircle,
  Archive
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, updateProfile, openAuthModal } = useAuthStore();
  const [myListings, setMyListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'pending' | 'rejected'>('all');

  // Edit profile state
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (!user) return;
    const fetchMyListings = async () => {
      setLoading(true);
      try {
        const data = await api.getMyListings();
        setMyListings(data);
      } catch (err) {
        console.error('Failed to fetch my listings:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMyListings();
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-800">Вы не вошли в аккаунт</h2>
        <button
          onClick={openAuthModal}
          className="px-6 py-2.5 bg-blue-600 text-white font-bold rounded-xl"
        >
          Войти по номеру телефона
        </button>
      </div>
    );
  }

  const handleDeleteListing = async (id: string) => {
    if (confirm('Вы уверены, что хотите удалить это объявление?')) {
      try {
        await api.deleteListing(id);
        setMyListings((prev) => prev.filter((l) => l.id !== id));
      } catch (err) {
        console.error('Delete failed:', err);
      }
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile({ name, email });
      setIsEditing(false);
    } catch (err) {
      console.error('Profile update failed:', err);
    }
  };

  const filteredListings = myListings.filter((l) => {
    if (statusFilter === 'all') return true;
    return l.status === statusFilter;
  });

  return (
    <div className="min-h-screen bg-slate-50/60 pt-8 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* User Banner */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <img
              src={user.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'}
              alt=""
              className="w-16 h-16 rounded-2xl object-cover border-2 border-blue-600"
            />
            <div>
              <h1 className="text-2xl font-black text-slate-900">{user.name}</h1>
              <p className="text-sm text-slate-500 font-medium">{user.phone} • {user.email || 'Email не указан'}</p>
              <span className="inline-block mt-1 px-2.5 py-0.5 bg-blue-50 text-blue-700 text-[11px] font-bold rounded-full">
                {user.role === 'admin' ? 'Администратор Joymee' : user.role === 'agent' ? 'Агентство' : 'Частное лицо'}
              </span>
            </div>
          </div>

          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-xl text-sm"
          >
            {isEditing ? 'Отмена' : 'Редактировать профиль'}
          </button>
        </div>

        {/* Profile Edit Form */}
        {isEditing && (
          <form onSubmit={handleSaveProfile} className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-md space-y-4 max-w-xl">
            <h3 className="font-bold text-slate-900 text-base">Редактирование профиля</h3>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Имя и Фамилия</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium"
              />
            </div>
            <button type="submit" className="px-6 py-2.5 bg-blue-600 text-white font-bold rounded-xl text-sm">
              Сохранить изменения
            </button>
          </form>
        )}

        {/* My Listings Section */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-black text-slate-900">Мои объявления</h2>
              <p className="text-xs text-slate-500">Управление размещенной недвижимостью</p>
            </div>

            {/* Status Filter Tabs */}
            <div className="flex gap-2 bg-slate-100 p-1 rounded-xl text-xs font-bold">
              {[
                { id: 'all', label: 'Все' },
                { id: 'active', label: 'Активные' },
                { id: 'pending', label: 'На модерации' },
                { id: 'rejected', label: 'Отклоненные' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setStatusFilter(tab.id as any)}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    statusFilter === tab.id ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-64 bg-slate-200 animate-pulse rounded-2xl" />
              ))}
            </div>
          ) : filteredListings.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-xs space-y-3">
              <Building2 className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="font-bold text-slate-800">У вас пока нет объявлений</h3>
              <p className="text-xs text-slate-500">Подайте первое объявление о продаже или аренде недвижимости</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredListings.map((listing) => (
                <div key={listing.id} className="relative group">
                  <ListingCard listing={listing} />
                  
                  {/* Overlay Action Bar */}
                  <div className="mt-2 flex items-center justify-between bg-white p-2.5 rounded-xl border border-slate-200 text-xs">
                    <span className={`font-bold flex items-center gap-1 ${
                      listing.status === 'active' ? 'text-emerald-600' : listing.status === 'pending' ? 'text-amber-600' : 'text-red-600'
                    }`}>
                      {listing.status === 'active' && <CheckCircle className="w-3.5 h-3.5" />}
                      {listing.status === 'pending' && <Clock className="w-3.5 h-3.5" />}
                      {listing.status === 'rejected' && <XCircle className="w-3.5 h-3.5" />}
                      {listing.status === 'active' ? 'Активно' : listing.status === 'pending' ? 'Модерация' : 'Отклонено'}
                    </span>

                    <button
                      onClick={() => handleDeleteListing(listing.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                      title="Удалить"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
