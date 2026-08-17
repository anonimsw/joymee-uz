import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { api } from '../lib/api';
import { ListingType, CategoryType, RepairType, CurrencyType } from '../types';
import { CITIES, TASHKENT_DISTRICTS } from '../lib/utils';
import { 
  Building2, 
  MapPin, 
  Upload, 
  DollarSign, 
  Check, 
  X, 
  Plus, 
  Sparkles, 
  Layers,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';

export const CreateListingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, openAuthModal } = useAuthStore();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Form State
  const [type, setType] = useState<ListingType>('sale');
  const [category, setCategory] = useState<CategoryType>('apartment');
  const [rooms, setRooms] = useState(2);
  const [area, setArea] = useState(65);
  const [floor, setFloor] = useState(3);
  const [totalFloors, setTotalFloors] = useState(9);
  const [repair, setRepair] = useState<RepairType>('euro');
  const [furniture, setFurniture] = useState(true);
  const [city, setCity] = useState('Ташкент');
  const [district, setDistrict] = useState('Чиланзарский р-н');
  const [address, setAddress] = useState('ул. Катартал, д. 12');
  const [price, setPrice] = useState(72000);
  const [currency, setCurrency] = useState<CurrencyType>('USD');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState<string[]>([
    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80&w=1200',
    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&q=80&w=1200',
  ]);
  const [photoInput, setPhotoInput] = useState('');

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto">
          <Building2 className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800">Для подачи объявления требуется вход</h2>
        <p className="text-slate-500 text-sm">Войдите по номеру телефона, чтобы разместить объект на Joymee.uz</p>
        <button
          onClick={openAuthModal}
          className="px-6 py-3 bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-500/25"
        >
          Войти в аккаунт
        </button>
      </div>
    );
  }

  const handleAddPhotoUrl = () => {
    if (photoInput.trim()) {
      setPhotos([...photos, photoInput.trim()]);
      setPhotoInput('');
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const computedTitle = title || `${rooms}-комн. ${category === 'apartment' ? 'квартира' : 'дом'}, ${area} м² (${district})`;
      const created = await api.createListing({
        title: computedTitle,
        description: description || 'Просторное жилье с хорошим ремонтом в обустроенном районе.',
        type,
        category,
        rooms,
        area,
        floor,
        totalFloors,
        repair,
        furniture,
        city,
        district,
        address,
        price,
        currency,
        photos,
        lat: 41.2995 + (Math.random() - 0.5) * 0.05,
        lng: 69.2401 + (Math.random() - 0.5) * 0.05,
      });

      navigate(`/listing/${created.id}`);
    } catch (err) {
      console.error('Failed to create listing:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 pt-8 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        
        {/* Step Indicator */}
        <div className="mb-8 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between text-xs font-bold text-slate-600">
          <span className={step >= 1 ? 'text-blue-600 font-extrabold' : ''}>1. Категория</span>
          <span>→</span>
          <span className={step >= 2 ? 'text-blue-600 font-extrabold' : ''}>2. Параметры</span>
          <span>→</span>
          <span className={step >= 3 ? 'text-blue-600 font-extrabold' : ''}>3. Адрес</span>
          <span>→</span>
          <span className={step >= 4 ? 'text-blue-600 font-extrabold' : ''}>4. Фото & Цена</span>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
            <h1 className="text-2xl font-black">Подача объявления о недвижимости</h1>
            <p className="text-blue-100 text-xs mt-1">
              Заполните основные характеристики вашего объекта для публикации на Joymee.uz
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            
            {/* STEP 1: Deal type & Category */}
            {step === 1 && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">
                    Тип сделки
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: 'sale', label: 'Продажа' },
                      { id: 'rent', label: 'Аренда (долгосрочно)' },
                      { id: 'daily', label: 'Аренда посуточно' },
                    ].map((item) => (
                      <button
                        type="button"
                        key={item.id}
                        onClick={() => setType(item.id as ListingType)}
                        className={`py-3.5 px-3 rounded-2xl border font-bold text-sm text-center transition-all ${
                          type === item.id
                            ? 'bg-blue-50 border-blue-600 text-blue-700 ring-2 ring-blue-500/20'
                            : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">
                    Категория недвижимости
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {[
                      { id: 'apartment', label: 'Квартира' },
                      { id: 'house', label: 'Дом / Дача' },
                      { id: 'newbuild', label: 'Новостройка' },
                      { id: 'commercial', label: 'Коммерческая' },
                      { id: 'land', label: 'Земельный участок' },
                      { id: 'office', label: 'Офисное помещение' },
                    ].map((item) => (
                      <button
                        type="button"
                        key={item.id}
                        onClick={() => setCategory(item.id as CategoryType)}
                        className={`py-3.5 px-3 rounded-2xl border font-bold text-xs text-center transition-all ${
                          category === item.id
                            ? 'bg-blue-50 border-blue-600 text-blue-700 ring-2 ring-blue-500/20'
                            : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-6 py-3 bg-blue-600 text-white font-bold rounded-xl flex items-center gap-2"
                  >
                    <span>Далее: Параметры</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Characteristics */}
            {step === 2 && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                      Количество комнат
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={rooms}
                      onChange={(e) => setRooms(Number(e.target.value))}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                      Площадь (м²)
                    </label>
                    <input
                      type="number"
                      value={area}
                      onChange={(e) => setArea(Number(e.target.value))}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                      Этаж
                    </label>
                    <input
                      type="number"
                      value={floor}
                      onChange={(e) => setFloor(Number(e.target.value))}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                      Всего этажей в доме
                    </label>
                    <input
                      type="number"
                      value={totalFloors}
                      onChange={(e) => setTotalFloors(Number(e.target.value))}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                    Состояние ремонта
                  </label>
                  <select
                    value={repair}
                    onChange={(e) => setRepair(e.target.value as RepairType)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                  >
                    <option value="euro">Евроремонт</option>
                    <option value="designer">Дизайнерский</option>
                    <option value="cosmetic">Косметический</option>
                    <option value="none">Без ремонта</option>
                  </select>
                </div>

                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                  <input
                    type="checkbox"
                    id="furn"
                    checked={furniture}
                    onChange={(e) => setFurniture(e.target.checked)}
                    className="w-5 h-5 text-blue-600 rounded"
                  />
                  <label htmlFor="furn" className="text-sm font-bold text-slate-800 cursor-pointer">
                    Продаётся/сдаётся с мебелью
                  </label>
                </div>

                <div className="pt-4 flex justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-6 py-3 bg-slate-100 text-slate-700 font-bold rounded-xl flex items-center gap-2"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Назад</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="px-6 py-3 bg-blue-600 text-white font-bold rounded-xl flex items-center gap-2"
                  >
                    <span>Далее: Расположение</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Location */}
            {step === 3 && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                      Город
                    </label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                    >
                      {CITIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                      Район
                    </label>
                    <select
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                    >
                      {TASHKENT_DISTRICTS.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                    Улица и дом
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="ул. Навои, д. 24"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                    required
                  />
                </div>

                <div className="pt-4 flex justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="px-6 py-3 bg-slate-100 text-slate-700 font-bold rounded-xl flex items-center gap-2"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Назад</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="px-6 py-3 bg-blue-600 text-white font-bold rounded-xl flex items-center gap-2"
                  >
                    <span>Далее: Фото и Цена</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: Photos, Price & Details */}
            {step === 4 && (
              <div className="space-y-6 animate-in fade-in duration-200">
                
                {/* Price */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                      Стоимость
                    </label>
                    <input
                      type="number"
                      value={price}
                      onChange={(e) => setPrice(Number(e.target.value))}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-extrabold text-lg"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                      Валюта
                    </label>
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value as CurrencyType)}
                      className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                    >
                      <option value="USD">$ USD</option>
                      <option value="UZS">сум UZS</option>
                    </select>
                  </div>
                </div>

                {/* Title & Description */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                    Заголовок объявления
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Например: Просторная 3-комн. квартира в Чиланзаре"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                    Подробное описание
                  </label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Опишите преимущества объекта, инфраструктуру района, транспорт..."
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-medium outline-none"
                  />
                </div>

                {/* Photos */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                    Фотографии объекта (Ссылка на фото)
                  </label>
                  <div className="flex gap-2 mb-3">
                    <input
                      type="text"
                      value={photoInput}
                      onChange={(e) => setPhotoInput(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                    />
                    <button
                      type="button"
                      onClick={handleAddPhotoUrl}
                      className="px-4 py-3 bg-slate-900 text-white font-bold rounded-xl text-xs"
                    >
                      Добавить URL
                    </button>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {photos.map((url, idx) => (
                      <div key={idx} className="relative aspect-4/3 rounded-xl overflow-hidden border border-slate-200 group">
                        <img src={url} alt="" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(idx)}
                          className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-full opacity-80 hover:opacity-100"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 flex justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="px-6 py-3 bg-slate-100 text-slate-700 font-bold rounded-xl flex items-center gap-2"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Назад</span>
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/25 flex items-center gap-2"
                  >
                    {loading ? 'Публикация...' : 'Опубликовать объявление'}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
