export type ListingType = 'sale' | 'rent' | 'daily';

export type CategoryType = 
  | 'apartment' 
  | 'house' 
  | 'commercial' 
  | 'land' 
  | 'office' 
  | 'newbuild';

export type RepairType = 'none' | 'cosmetic' | 'euro' | 'designer';

export type CurrencyType = 'UZS' | 'USD';

export type ListingStatus = 'draft' | 'pending' | 'active' | 'rejected' | 'archived';

export type UserRole = 'user' | 'agent' | 'moderator' | 'admin';

export interface User {
  id: string;
  phone: string;
  email?: string;
  name: string;
  avatarUrl?: string;
  role: UserRole;
  isVerified: boolean;
  createdAt: string;
}

export interface ListingPhoto {
  id: string;
  listingId: string;
  url: string;
  sortOrder: number;
  isMain: boolean;
}

export interface Listing {
  id: string;
  userId: string;
  user?: Partial<User>;
  title: string;
  description: string;
  type: ListingType;
  category: CategoryType;
  price: number;
  currency: CurrencyType;
  area: number;
  rooms: number;
  floor: number;
  totalFloors: number;
  repair: RepairType;
  furniture: boolean;
  city: string;
  district: string;
  address: string;
  lat: number;
  lng: number;
  status: ListingStatus;
  isVip: boolean;
  isTop: boolean;
  viewsCount: number;
  photos: ListingPhoto[];
  createdAt: string;
  updatedAt: string;
  isFavorite?: boolean;
}

export interface SearchFilters {
  type?: ListingType | 'all';
  category?: CategoryType | 'all';
  city?: string;
  district?: string;
  rooms?: number[];
  priceMin?: number;
  priceMax?: number;
  areaMin?: number;
  areaMax?: number;
  repair?: RepairType[];
  furniture?: boolean;
  currency?: CurrencyType;
  search?: string;
  sort?: 'default' | 'price_asc' | 'price_desc' | 'newest' | 'popular';
  page?: number;
  limit?: number;
  isVip?: boolean;
  isTop?: boolean;
  viewMode?: 'grid' | 'list' | 'map';
}

export interface Conversation {
  id: string;
  listingId: string;
  listing?: Listing;
  buyerId: string;
  buyer?: Partial<User>;
  sellerId: string;
  seller?: Partial<User>;
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount?: number;
  createdAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  sender?: Partial<User>;
  body: string;
  type: 'text' | 'system';
  readAt?: string;
  createdAt: string;
}

export interface Report {
  id: string;
  reporterId: string;
  listingId: string;
  reason: string;
  comment?: string;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt: string;
}

export interface SavedSearch {
  id: string;
  userId: string;
  title: string;
  filters: SearchFilters;
  emailNotify: boolean;
  pushNotify: boolean;
  createdAt: string;
  matchCount?: number;
}

export interface ValuationRequest {
  city?: string;
  district?: string;
  category?: CategoryType;
  type?: ListingType;
  area: number;
  rooms: number;
  repair?: RepairType;
  floor?: number;
  totalFloors?: number;
  furniture?: boolean;
  listingTitle?: string;
  listingPrice?: number;
}

export interface ValuationResult {
  estimatedMinPrice: number;
  estimatedMaxPrice: number;
  fairPrice: number;
  pricePerSqM: number;
  liquidityScore: 'High' | 'Medium' | 'Low';
  rentalYieldPercent?: number;
  keyFactors: string[];
  analysisSummary: string;
  priceComparisonText?: string;
  comparisonBadge?: 'fair' | 'below' | 'above';
  marketTrend?: string;
}
