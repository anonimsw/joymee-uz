import { ListingType, CategoryType, RepairType, CurrencyType } from '../types';

export function formatPrice(price: number, currency: CurrencyType = 'USD'): string {
  if (currency === 'USD') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(price).replace('$', '$ ');
  }
  return new Intl.NumberFormat('ru-RU').format(price) + ' сум';
}

export function convertCurrency(price: number, from: CurrencyType, to: CurrencyType, usdRate = 12700): number {
  if (from === to) return price;
  if (from === 'USD' && to === 'UZS') return Math.round(price * usdRate);
  if (from === 'UZS' && to === 'USD') return Math.round(price / usdRate);
  return price;
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - date.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays <= 1) {
    return `Сегодня в ${date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}`;
  }
  if (diffDays === 2) {
    return `Вчера в ${date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}`;
  }

  return date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function translateType(type: ListingType): string {
  switch (type) {
    case 'sale':
      return 'Продажа';
    case 'rent':
      return 'Аренда (долгосрочно)';
    case 'daily':
      return 'Посуточно';
    default:
      return type;
  }
}

export function translateCategory(category: CategoryType): string {
  switch (category) {
    case 'apartment':
      return 'Квартира';
    case 'house':
      return 'Дом / Дача';
    case 'commercial':
      return 'Коммерческая недвижимость';
    case 'land':
      return 'Земельный участок';
    case 'office':
      return 'Офис';
    case 'newbuild':
      return 'Новостройка';
    default:
      return category;
  }
}

export function translateRepair(repair: RepairType): string {
  switch (repair) {
    case 'none':
      return 'Без ремонта';
    case 'cosmetic':
      return 'Косметический';
    case 'euro':
      return 'Евроремонт';
    case 'designer':
      return 'Дизайнерский';
    default:
      return repair;
  }
}

export const CITIES = ['Ташкент', 'Самарканд', 'Бухара', 'Андижан', 'Наманган', 'Фергана', 'Карши'];

export const TASHKENT_DISTRICTS = [
  'Чиланзарский р-н',
  'Юнусабадский р-н',
  'Мирабадский р-н',
  'Яккасарайский р-н',
  'Шайхантахурский р-н',
  'Алмазарский р-н',
  'Сергелийский р-н',
  'Мирзо-Улугбекский р-н',
  'Учтепинский р-н',
  'Яшнабадский р-н',
  'Бектемирский р-н',
  'Янгихаетский р-н'
];

export function getDistrictsForCity(city: string): string[] {
  if (city === 'Ташкент') return TASHKENT_DISTRICTS;
  if (city === 'Самарканд') return ['Центр', 'Железнодорожный р-н', 'Сиабский р-н', 'Улугбек'];
  if (city === 'Бухара') return ['Центр', 'Старый город', '5-й микрорайон'];
  return ['Центральный р-н', 'Северный р-н', 'Южный р-н'];
}
