import React, { useState, useEffect } from 'react';
import { 
  BookmarkPlus, 
  Bell, 
  Mail, 
  Trash2, 
  Check, 
  X, 
  SlidersHorizontal, 
  Loader2, 
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { api } from '../../lib/api';
import { SearchFilters, SavedSearch } from '../../types';

interface SaveSearchModalProps {
  currentFilters: SearchFilters;
  isOpen: boolean;
  onClose: () => void;
  onApplyFilters?: (filters: SearchFilters) => void;
}

export const SaveSearchModal: React.FC<SaveSearchModalProps> = ({
  currentFilters,
  isOpen,
  onClose,
  onApplyFilters,
}) => {
  const [title, setTitle] = useState('');
  const [emailNotify, setEmailNotify] = useState(true);
  const [pushNotify, setPushNotify] = useState(true);
  const [loading, setLoading] = useState(false);
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  const [activeTab, setActiveTab] = useState<'create' | 'list'>('create');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Auto generate title
  useEffect(() => {
    const parts: string[] = [];
    if (currentFilters.district) parts.push(currentFilters.district);
    if (currentFilters.rooms && currentFilters.rooms.length > 0) parts.push(`${currentFilters.rooms.join(',')} комн.`);
    if (currentFilters.priceMax) parts.push(`до $${currentFilters.priceMax}`);
    if (currentFilters.type && currentFilters.type !== 'all') parts.push(currentFilters.type === 'sale' ? 'Продажа' : 'Аренда');

    setTitle(parts.length > 0 ? parts.join(' • ') : 'Поиск недвижимости в Ташкенте');
  }, [currentFilters]);

  const loadSavedSearches = async () => {
    try {
      const searches = await api.getSavedSearches();
      setSavedSearches(searches);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadSavedSearches();
    }
  }, [isOpen]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const newSearch = await api.createSavedSearch(
        title,
        currentFilters,
        emailNotify,
        pushNotify
      );
      setSuccessMsg('Поиск успешно сохранен! Уведомления о новых объявлениях включены.');
      await loadSavedSearches();
      setTimeout(() => {
        setActiveTab('list');
        setSuccessMsg(null);
      }, 1500);
    } catch (err: any) {
      alert(err.message || 'Ошибка сохранения поиска');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.deleteSavedSearch(id);
      setSavedSearches((prev) => prev.filter((s) => s.id !== id));
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleNotify = async (id: string, email: boolean, push: boolean) => {
    try {
      const updated = await api.toggleSavedSearchNotify(id, email, push);
      setSavedSearches((prev) =>
        prev.map((s) => (s.id === id ? updated : s))
      );
    } catch (e) {
      console.error(e);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-100 animate-in fade-in zoom-in-95">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-teal-50 text-teal-600 rounded-xl">
              <BookmarkPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Сохраненные поиски и подписки</h3>
              <p className="text-xs text-slate-500">Уведомления о новых объявлениях на Email и Push</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-100 bg-slate-100/60 p-1 mx-5 mt-4 rounded-xl text-xs font-bold">
          <button
            onClick={() => setActiveTab('create')}
            className={`flex-1 py-2 rounded-lg transition-all ${
              activeTab === 'create' ? 'bg-white text-teal-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Сохранить текущий поиск
          </button>
          <button
            onClick={() => setActiveTab('list')}
            className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'list' ? 'bg-white text-teal-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Мои поиски ({savedSearches.length})
          </button>
        </div>

        {/* Tab 1: Create Saved Search */}
        {activeTab === 'create' && (
          <form onSubmit={handleSave} className="p-5 space-y-4">
            {successMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-xl flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Название подписки / поиска
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 outline-none focus:border-teal-500 focus:bg-white"
                placeholder="Например: Квартиры в Чиланзаре до $80,000"
              />
            </div>

            {/* Notification channels toggles */}
            <div className="space-y-2.5 pt-2 border-t border-slate-100">
              <span className="block text-xs font-bold text-slate-700">Каналы уведомлений:</span>

              <label className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-teal-600" />
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">Email-уведомления</span>
                    <span className="text-[11px] text-slate-500">Присылать подборку новых объектов раз в день</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={emailNotify}
                  onChange={(e) => setEmailNotify(e.target.checked)}
                  className="w-4 h-4 text-teal-600 accent-teal-600 rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <Bell className="w-4 h-4 text-teal-600" />
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">Мгновенные Push-уведомления</span>
                    <span className="text-[11px] text-slate-500">Уведомлять в браузере при появлении варианта</span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={pushNotify}
                  onChange={(e) => setPushNotify(e.target.checked)}
                  className="w-4 h-4 text-teal-600 accent-teal-600 rounded cursor-pointer"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-sm active:scale-98 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <BookmarkPlus className="w-4 h-4" />
                  <span>Сохранить и подписаться</span>
                </>
              )}
            </button>
          </form>
        )}

        {/* Tab 2: Saved Searches List */}
        {activeTab === 'list' && (
          <div className="p-5 max-h-[60vh] overflow-y-auto space-y-3">
            {savedSearches.length === 0 ? (
              <div className="text-center py-8 text-slate-400 space-y-2">
                <BookmarkPlus className="w-8 h-8 mx-auto text-slate-300" />
                <p className="text-xs font-semibold">У вас пока нет сохраненных поисков</p>
              </div>
            ) : (
              savedSearches.map((search) => (
                <div
                  key={search.id}
                  className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col justify-between gap-3 hover:border-teal-300 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-slate-900 text-xs sm:text-sm">{search.title}</h4>
                      <span className="text-[11px] text-slate-500 font-medium">
                        Найдено объектов: {search.matchCount ?? 0}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {onApplyFilters && (
                        <button
                          onClick={() => {
                            onApplyFilters(search.filters);
                            onClose();
                          }}
                          className="p-1.5 bg-teal-50 text-teal-700 hover:bg-teal-100 rounded-lg text-xs font-bold flex items-center gap-1"
                          title="Применить поиск"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Применить</span>
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(search.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg transition-colors"
                        title="Удалить"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Notification channel badges */}
                  <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200/60 text-slate-600">
                    <span className="text-[11px] font-semibold text-slate-500">Уведомления:</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleNotify(search.id, !search.emailNotify, search.pushNotify)}
                        className={`px-2 py-0.5 rounded-md font-bold text-[10px] flex items-center gap-1 ${
                          search.emailNotify ? 'bg-teal-100 text-teal-800' : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        <Mail className="w-3 h-3" />
                        <span>Email</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleNotify(search.id, search.emailNotify, !search.pushNotify)}
                        className={`px-2 py-0.5 rounded-md font-bold text-[10px] flex items-center gap-1 ${
                          search.pushNotify ? 'bg-teal-100 text-teal-800' : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        <Bell className="w-3 h-3" />
                        <span>Push</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
