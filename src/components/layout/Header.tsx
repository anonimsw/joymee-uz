import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useFavoritesStore } from '../../store/favoritesStore';
import { 
  PlusCircle, 
  Heart, 
  MessageSquare, 
  User as UserIcon, 
  MapPin, 
  LogOut, 
  ShieldCheck, 
  SlidersHorizontal,
  Menu,
  X,
  Building2,
  ChevronDown
} from 'lucide-react';

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, openAuthModal, logout } = useAuthStore();
  const { favoriteIds } = useFavoritesStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const favCount = favoriteIds.size;

  const handleCreateListing = () => {
    if (!user) {
      openAuthModal();
    } else {
      navigate('/listing/create');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      {/* Top micro bar */}
      <div className="bg-slate-900 text-slate-300 text-xs py-1.5 px-4 hidden sm:block">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Joymee.uz — Недвижимость Узбекистана
            </span>
            <span className="text-slate-500">|</span>
            <span className="text-slate-400">Ташкент, Самарканд, Бухара, Фергана и др.</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Служба поддержки: <strong className="text-white font-medium">+998 (71) 200-00-00</strong></span>
            <span>Курс ЦБ: <strong className="text-white font-medium">1 USD = 12,700 сум</strong></span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Logo & Navigation */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center text-white font-black text-xl shadow-md shadow-teal-500/20 group-hover:scale-105 transition-transform">
                J
              </div>
              <div>
                <span className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-1">
                  Joymee<span className="text-teal-500">.uz</span>
                </span>
                <span className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider -mt-1">
                  Недвижимость
                </span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              <Link
                to="/search?type=sale"
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
                  location.search.includes('type=sale')
                    ? 'bg-teal-50 text-teal-600 font-bold'
                    : 'text-slate-700 hover:text-teal-600 hover:bg-teal-50/50'
                }`}
              >
                Купить
              </Link>
              <Link
                to="/search?type=rent"
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
                  location.search.includes('type=rent')
                    ? 'bg-teal-50 text-teal-600 font-bold'
                    : 'text-slate-700 hover:text-teal-600 hover:bg-teal-50/50'
                }`}
              >
                Снять
              </Link>
              <Link
                to="/search?type=daily"
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
                  location.search.includes('type=daily')
                    ? 'bg-teal-50 text-teal-600 font-bold'
                    : 'text-slate-700 hover:text-teal-600 hover:bg-teal-50/50'
                }`}
              >
                Посуточно
              </Link>
              <Link
                to="/search?category=newbuild"
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors ${
                  location.search.includes('category=newbuild')
                    ? 'bg-teal-50 text-teal-600 font-bold'
                    : 'text-slate-700 hover:text-teal-600 hover:bg-teal-50/50'
                }`}
              >
                Новостройки
              </Link>
              <Link
                to="/search?viewMode=map"
                className="px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:text-teal-600 hover:bg-teal-50/50 flex items-center gap-1.5 transition-colors"
              >
                <MapPin className="w-4 h-4 text-rose-500" />
                Карта
              </Link>
              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-100 text-amber-800 hover:bg-amber-200 transition-colors flex items-center gap-1"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Модерация
                </Link>
              )}
            </nav>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            {/* Favorites Icon */}
            <Link
              to="/favorites"
              className="relative p-2.5 rounded-xl text-slate-600 hover:text-rose-500 hover:bg-slate-100 transition-colors"
              title="Избранное"
            >
              <Heart className="w-5 h-5" />
              {favCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-xs">
                  {favCount}
                </span>
              )}
            </Link>

            {/* Chat Messages */}
            <Link
              to="/chat"
              className="p-2.5 rounded-xl text-slate-600 hover:text-teal-600 hover:bg-teal-50 transition-colors hidden sm:flex"
              title="Сообщения"
            >
              <MessageSquare className="w-5 h-5" />
            </Link>

            {/* Add Listing CTA */}
            <button
              onClick={handleCreateListing}
              className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 bg-teal-500 hover:bg-teal-600 text-white text-sm font-bold rounded-full shadow-lg shadow-teal-500/20 active:scale-[0.98] transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Подать объявление</span>
            </button>

            {/* User Auth / Profile Dropdown */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition-colors"
                >
                  <img
                    src={user.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'}
                    alt={user.name}
                    className="w-9 h-9 rounded-xl object-cover border border-slate-200"
                  />
                  <span className="hidden lg:inline text-xs font-semibold text-slate-800 max-w-[100px] truncate">
                    {user.name}
                  </span>
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-900 truncate">{user.name}</p>
                      <p className="text-[11px] text-slate-500">{user.phone}</p>
                    </div>

                    <Link
                      to="/profile"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                    >
                      <UserIcon className="w-4 h-4 text-blue-600" />
                      Мои объявления
                    </Link>

                    <Link
                      to="/chat"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                    >
                      <MessageSquare className="w-4 h-4 text-indigo-600" />
                      Сообщения
                    </Link>

                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-amber-700 bg-amber-50/50 hover:bg-amber-100 font-medium transition-colors"
                      >
                        <ShieldCheck className="w-4 h-4 text-amber-600" />
                        Панель модератора
                      </Link>
                    )}

                    <div className="border-t border-slate-100 my-1"></div>

                    <button
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-medium text-left transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Выйти из профиля
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={openAuthModal}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold rounded-xl transition-colors"
              >
                <UserIcon className="w-4 h-4 text-slate-600" />
                <span>Войти</span>
              </button>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-600 hover:bg-slate-100 rounded-xl md:hidden"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-3">
          <Link
            to="/search?type=sale"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2.5 font-semibold text-slate-800 border-b border-slate-100"
          >
            Купить недвижимость
          </Link>
          <Link
            to="/search?type=rent"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2.5 font-semibold text-slate-800 border-b border-slate-100"
          >
            Снять жильё
          </Link>
          <Link
            to="/search?type=daily"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2.5 font-semibold text-slate-800 border-b border-slate-100"
          >
            Аренда посуточно
          </Link>
          <Link
            to="/search?category=newbuild"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2.5 font-semibold text-slate-800 border-b border-slate-100"
          >
            Новостройки Ташкента
          </Link>
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              handleCreateListing();
            }}
            className="w-full py-3 bg-blue-600 text-white font-semibold rounded-xl flex items-center justify-center gap-2 shadow-md shadow-blue-500/20"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Подать объявление</span>
          </button>
        </div>
      )}
    </header>
  );
};
