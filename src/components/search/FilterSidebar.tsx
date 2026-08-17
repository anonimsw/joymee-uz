import React, { useState } from 'react';
import { SearchFilters, ListingType, CategoryType, RepairType } from '../../types';
import { CITIES, TASHKENT_DISTRICTS, getDistrictsForCity } from '../../lib/utils';
import { SlidersHorizontal, RotateCcw, Check, ChevronDown, BookmarkPlus, Mic } from 'lucide-react';
import { VoiceSearchBar } from './VoiceSearchBar';
import { SaveSearchModal } from './SaveSearchModal';

interface FilterSidebarProps {
  filters: SearchFilters;
  onChange: (updatedFilters: Partial<SearchFilters>) => void;
  onReset: () => void;
  totalResults?: number;
}

export const FilterSidebar: React.FC<FilterSidebarProps> = ({
  filters,
  onChange,
  onReset,
  totalResults = 0,
}) => {
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const currentCity = filters.city || 'Ташкент';
  const districts = getDistrictsForCity(currentCity);

  const toggleRoom = (roomNum: number) => {
    const currentRooms = filters.rooms || [];
    if (currentRooms.includes(roomNum)) {
      onChange({ rooms: currentRooms.filter((r) => r !== roomNum) });
    } else {
      onChange({ rooms: [...currentRooms, roomNum] });
    }
  };

  const toggleRepair = (repairType: RepairType) => {
    const currentRepairs = filters.repair || [];
    if (currentRepairs.includes(repairType)) {
      onChange({ repair: currentRepairs.filter((r) => r !== repairType) });
    } else {
      onChange({ repair: [...currentRepairs, repairType] });
    }
  };

  return (
    <aside className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
          <SlidersHorizontal className="w-5 h-5 text-teal-600" />
          <span>Фильтры поиска</span>
        </div>
        <button
          onClick={onReset}
          className="text-xs text-slate-500 hover:text-rose-600 font-semibold flex items-center gap-1 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Сбросить
        </button>
      </div>

      {/* Voice Search Widget */}
      <div className="space-y-1.5">
        <span className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
          Голосовой поиск AI
        </span>
        <VoiceSearchBar
          onFiltersParsed={(parsed) => onChange(parsed)}
          compact
        />
      </div>

      {/* Deal Type Tabs */}
      <div>
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
          Тип сделки
        </label>
        <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-full text-xs font-semibold">
          {[
            { id: 'sale', label: 'Купить' },
            { id: 'rent', label: 'Снять' },
            { id: 'daily', label: 'Посуточно' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => onChange({ type: item.id as ListingType })}
              className={`py-2 rounded-full text-center transition-all ${
                filters.type === item.id
                  ? 'bg-teal-500 text-white shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category */}
      <div>
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
          Категория
        </label>
        <select
          value={filters.category || 'all'}
          onChange={(e) => onChange({ category: e.target.value as CategoryType | 'all' })}
          className="w-full py-2.5 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:border-teal-500 outline-none transition-all"
        >
          <option value="all">Все категории</option>
          <option value="apartment">Квартира</option>
          <option value="house">Дом / Дача</option>
          <option value="commercial">Коммерческая</option>
          <option value="land">Земельный участок</option>
          <option value="office">Офис</option>
          <option value="newbuild">Новостройка</option>
        </select>
      </div>

      {/* City & District */}
      <div className="space-y-3">
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            Город
          </label>
          <select
            value={currentCity}
            onChange={(e) => onChange({ city: e.target.value, district: '' })}
            className="w-full py-2.5 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:border-teal-500 outline-none transition-all"
          >
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            Район
          </label>
          <select
            value={filters.district || ''}
            onChange={(e) => onChange({ district: e.target.value })}
            className="w-full py-2.5 px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:border-teal-500 outline-none transition-all"
          >
            <option value="">Все районы</option>
            {districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Rooms */}
      <div>
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
          Количество комнат
        </label>
        <div className="grid grid-cols-5 gap-1.5">
          {[1, 2, 3, 4, 5].map((r) => {
            const isSelected = (filters.rooms || []).includes(r);
            return (
              <button
                key={r}
                onClick={() => toggleRoom(r)}
                className={`py-2 rounded-xl text-xs font-bold transition-all ${
                  isSelected
                    ? 'bg-teal-500 text-white shadow-md shadow-teal-500/20'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {r === 5 ? '5+' : r}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Цена ($ USD)
          </label>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="От"
            value={filters.priceMin || ''}
            onChange={(e) => onChange({ priceMin: e.target.value ? Number(e.target.value) : undefined })}
            className="py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-teal-500"
          />
          <input
            type="number"
            placeholder="До"
            value={filters.priceMax || ''}
            onChange={(e) => onChange({ priceMax: e.target.value ? Number(e.target.value) : undefined })}
            className="py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-teal-500"
          />
        </div>
      </div>

      {/* Area Range */}
      <div>
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
          Площадь (м²)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="От"
            value={filters.areaMin || ''}
            onChange={(e) => onChange({ areaMin: e.target.value ? Number(e.target.value) : undefined })}
            className="py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-teal-500"
          />
          <input
            type="number"
            placeholder="До"
            value={filters.areaMax || ''}
            onChange={(e) => onChange({ areaMax: e.target.value ? Number(e.target.value) : undefined })}
            className="py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 outline-none focus:bg-white focus:border-teal-500"
          />
        </div>
      </div>

      {/* Repair Type */}
      <div>
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
          Ремонт
        </label>
        <div className="space-y-2">
          {[
            { id: 'euro', label: 'Евроремонт' },
            { id: 'designer', label: 'Дизайнерский' },
            { id: 'cosmetic', label: 'Косметический' },
            { id: 'none', label: 'Без ремонта' },
          ].map((item) => {
            const isSelected = (filters.repair || []).includes(item.id as RepairType);
            return (
              <label
                key={item.id}
                className="flex items-center gap-2.5 text-xs text-slate-700 font-medium cursor-pointer select-none hover:text-slate-900"
              >
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => toggleRepair(item.id as RepairType)}
                  className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500 border-slate-300"
                />
                <span>{item.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Furniture */}
      <div className="pt-2 border-t border-slate-100">
        <label className="flex items-center justify-between text-xs font-bold text-slate-800 cursor-pointer">
          <span>Только с мебелью</span>
          <input
            type="checkbox"
            checked={Boolean(filters.furniture)}
            onChange={(e) => onChange({ furniture: e.target.checked })}
            className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500 border-slate-300"
          />
        </label>
      </div>

      {/* Save Search Action */}
      <div className="pt-2 border-t border-slate-100 space-y-2">
        <button
          type="button"
          onClick={() => setSaveModalOpen(true)}
          className="w-full py-2.5 bg-teal-50 hover:bg-teal-100 text-teal-700 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 border border-teal-200 shadow-2xs"
        >
          <BookmarkPlus className="w-4 h-4 text-teal-600" />
          <span>Сохранить поиск & Уведомления</span>
        </button>

        <div className="text-center">
          <span className="text-xs font-medium text-slate-500">
            Найдено объектов: <strong className="text-teal-600 font-bold">{totalResults}</strong>
          </span>
        </div>
      </div>

      {/* Save Search Modal */}
      <SaveSearchModal
        currentFilters={filters}
        isOpen={saveModalOpen}
        onClose={() => setSaveModalOpen(false)}
        onApplyFilters={(applied) => onChange(applied)}
      />
    </aside>
  );
};
