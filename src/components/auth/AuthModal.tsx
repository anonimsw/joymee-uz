import React, { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { X, Phone, Lock, CheckCircle2, AlertCircle } from 'lucide-react';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, closeAuthModal, sendOtp, verifyOtp } = useAuthStore();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('+998');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [demoHint, setDemoHint] = useState('');

  if (!isAuthModalOpen) return null;

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length < 12) {
      setError('Введите полный номер телефона (+998 XX XXX-XX-XX)');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const res = await sendOtp(phone);
      setStep('otp');
      setDemoHint(res.code || '1234');
    } catch (err: any) {
      setError(err.message || 'Ошибка отправки SMS');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length < 4) {
      setError('Введите 4-значный код из SMS');
      return;
    }

    setError('');
    setLoading(true);
    try {
      await verifyOtp(phone, code);
      closeAuthModal();
      // Reset form
      setStep('phone');
      setCode('');
    } catch (err: any) {
      setError(err.message || 'Неверный код из SMS');
    } finally {
      setLoading(false);
    }
  };

  const handleFillDemoAdmin = () => {
    setPhone('+998901234567');
    setCode('1234');
  };

  const handleFillDemoUser = () => {
    setPhone('+998977778899');
    setCode('1234');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-100">
        {/* Header */}
        <div className="bg-gradient-to-r from-teal-600 via-emerald-600 to-teal-700 p-6 text-white relative">
          <button
            onClick={closeAuthModal}
            className="absolute top-4 right-4 text-white/80 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium mb-3">
            <span>🇺🇿 Joymee.uz Вход</span>
          </div>
          <h2 className="text-2xl font-bold">
            {step === 'phone' ? 'Войти по номеру' : 'Подтверждение SMS'}
          </h2>
          <p className="text-teal-100 text-sm mt-1">
            {step === 'phone'
              ? 'Введите ваш номер телефона для входа или быстрой регистрации'
              : `Код подтверждения отправлен на ${phone}`}
          </p>
        </div>

        {/* Content */}
        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          {step === 'phone' ? (
            <form onSubmit={handleSendCode} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Номер телефона (Узбекистан)
                </label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+998 90 123 45 67"
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-100 outline-none text-slate-900 font-medium transition-all"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-teal-500 hover:bg-teal-600 text-white font-bold rounded-xl shadow-lg shadow-teal-500/25 active:scale-[0.99] transition-all disabled:opacity-50"
              >
                {loading ? 'Отправка...' : 'Получить код SMS'}
              </button>

              <div className="pt-4 border-t border-slate-100">
                <div className="text-xs text-slate-500 font-medium mb-2">Демо-аккаунты для тестирования:</div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleFillDemoUser}
                    className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium text-left transition-colors"
                  >
                    👤 Обычный юзер
                  </button>
                  <button
                    type="button"
                    onClick={handleFillDemoAdmin}
                    className="px-3 py-2 bg-teal-50 hover:bg-teal-100 text-teal-700 rounded-lg text-xs font-semibold text-left transition-colors"
                  >
                    👑 Админ сайта
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerifyCode} className="space-y-4">
              {demoHint && (
                <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-xs flex items-center justify-between">
                  <span>SMS код для входа: <strong className="text-sm font-bold tracking-wider">{demoHint}</strong></span>
                  <button
                    type="button"
                    onClick={() => setCode(demoHint)}
                    className="text-amber-700 underline text-xs font-semibold hover:text-amber-900"
                  >
                    Вставить код
                  </button>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  4-значный код из SMS
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    maxLength={4}
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="1234"
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-100 outline-none text-center font-bold tracking-widest text-2xl text-slate-900 transition-all"
                    required
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('phone')}
                  className="w-1/3 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-xl text-sm transition-colors"
                >
                  Назад
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-2/3 py-3 bg-teal-500 hover:bg-teal-600 text-white font-bold rounded-xl shadow-lg shadow-teal-500/25 transition-all disabled:opacity-50"
                >
                  {loading ? 'Проверка...' : 'Войти в аккаунт'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
