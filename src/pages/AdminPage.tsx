import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../store/authStore';
import { Listing, User } from '../types';
import { api } from '../lib/api';
import { formatPrice, formatDate } from '../lib/utils';
import { 
  ShieldCheck, 
  Check, 
  X, 
  Users, 
  Building2, 
  Eye, 
  AlertCircle,
  Clock
} from 'lucide-react';

export const AdminPage: React.FC = () => {
  const { user, openAuthModal } = useAuthStore();
  const [queue, setQueue] = useState<Listing[]>([]);
  const [userList, setUserList] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectModalId, setRejectModalId] = useState<string | null>(null);

  useEffect(() => {
    if (!user || (user.role !== 'admin' && user.role !== 'moderator')) return;

    const fetchAdminData = async () => {
      setLoading(true);
      try {
        const [q, u] = await Promise.all([
          api.getModerationQueue(),
          api.getUsers(),
        ]);
        setQueue(q);
        setUserList(u);
      } catch (err) {
        console.error('Failed to fetch admin data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, [user]);

  if (!user || (user.role !== 'admin' && user.role !== 'moderator')) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <ShieldCheck className="w-12 h-12 text-amber-500 mx-auto" />
        <h2 className="text-2xl font-bold text-slate-800">Доступ только для модераторов</h2>
        <p className="text-xs text-slate-500">Войдите под администраторским аккаунтом (+998 90 123 45 67, код 1234)</p>
        <button
          onClick={openAuthModal}
          className="px-6 py-2.5 bg-blue-600 text-white font-bold rounded-xl"
        >
          Войти как Админ
        </button>
      </div>
    );
  }

  const handleApprove = async (id: string) => {
    try {
      await api.approveListing(id);
      setQueue((prev) => prev.filter((l) => l.id !== id));
    } catch (err) {
      console.error('Approve failed:', err);
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectModalId) return;

    try {
      await api.rejectListing(rejectModalId, rejectReason || 'Несоответствие правилам сервиса');
      setQueue((prev) => prev.filter((l) => l.id !== rejectModalId));
      setRejectModalId(null);
      setRejectReason('');
    } catch (err) {
      console.error('Reject failed:', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pt-8 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Admin Header */}
        <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white p-6 rounded-3xl shadow-xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-black">Панель модерации Joymee.uz</h1>
              <p className="text-xs text-slate-300">Проверка новых объявлений и управление пользователями</p>
            </div>
          </div>
          <span className="px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold rounded-full">
            Права: Администратор
          </span>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <span className="block text-xs font-bold text-slate-400 uppercase">Очередь модерации</span>
              <span className="text-2xl font-black text-slate-900">{queue.length} объектов</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <span className="block text-xs font-bold text-slate-400 uppercase">Пользователи</span>
              <span className="text-2xl font-black text-slate-900">{userList.length} человек</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <span className="block text-xs font-bold text-slate-400 uppercase">Статус системы</span>
              <span className="text-2xl font-black text-emerald-600">Штатно 100%</span>
            </div>
          </div>
        </div>

        {/* Queue Table */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Объявления, ожидающие проверки ({queue.length})</h2>

          {loading ? (
            <div className="h-32 bg-slate-100 animate-pulse rounded-2xl" />
          ) : queue.length === 0 ? (
            <div className="py-8 text-center text-slate-400 text-xs">
              Очередь модерации пуста! Все опубликованные объявления проверены.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {queue.map((item) => (
                <div key={item.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={item.photos?.[0]?.url || ''}
                      alt=""
                      className="w-16 h-12 rounded-xl object-cover shrink-0"
                    />
                    <div>
                      <div className="font-bold text-slate-900 text-sm">{item.title}</div>
                      <div className="text-xs text-slate-500 font-medium mt-0.5">
                        {item.city}, {item.district} • {formatPrice(item.price, item.currency)} • Продавец: {item.user?.name || item.userId}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleApprove(item.id)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
                    >
                      <Check className="w-4 h-4" />
                      <span>Одобрить</span>
                    </button>
                    <button
                      onClick={() => setRejectModalId(item.id)}
                      className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs rounded-xl flex items-center gap-1.5"
                    >
                      <X className="w-4 h-4" />
                      <span>Отклонить</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Reject Reason Modal */}
      {rejectModalId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="font-bold text-slate-900 text-lg">Причина отклонения</h3>
            <form onSubmit={handleRejectSubmit} className="space-y-4">
              <textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Укажите причину (неполная информация, фейковое фото...)"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none"
                required
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setRejectModalId(null)}
                  className="w-1/3 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="w-2/3 py-2.5 bg-red-600 text-white font-bold rounded-xl text-xs shadow-md shadow-red-600/20"
                >
                  Отклонить объявление
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
