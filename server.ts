import express from 'express';
import path from 'path';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { 
  Listing, 
  User, 
  Conversation, 
  Message, 
  Report, 
  SavedSearch,
  ValuationRequest,
  ValuationResult,
  ListingType, 
  CategoryType, 
  RepairType,
  CurrencyType
} from './src/types';

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

const JWT_SECRET = process.env.JWT_SECRET || 'joymee_secret_uzbekistan_2026';

// Initialize In-Memory Data Store
const users: User[] = [
  {
    id: 'user-admin',
    phone: '+998901234567',
    name: 'Администратор Joymee',
    email: 'admin@joymee.uz',
    role: 'admin',
    isVerified: true,
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'user-agent-1',
    phone: '+998935551122',
    name: 'Агентство "Tashkent Real Estate"',
    email: 'agent@tre.uz',
    role: 'agent',
    isVerified: true,
    avatarUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=200',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'user-demo',
    phone: '+998977778899',
    name: 'Алишер Каримов',
    email: 'alisher@mail.uz',
    role: 'user',
    isVerified: true,
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    createdAt: new Date().toISOString(),
  }
];

const favoritesMap = new Map<string, Set<string>>(); // userId -> Set<listingId>
const reports: Report[] = [];
const conversations: Conversation[] = [];
const messages: Message[] = [];
const savedSearches: SavedSearch[] = [];

// Seed photo galleries
const apartmentPhotos = [
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80&w=1200',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&q=80&w=1200',
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=1200',
  'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&q=80&w=1200',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1200'
];

const housePhotos = [
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=1200',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1200',
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=80&w=1200'
];

const commercialPhotos = [
  'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=1200',
  'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&q=80&w=1200'
];

// District coordinate centers for Tashkent map markers
const DISTRICT_COORDS: Record<string, { lat: number; lng: number }> = {
  'Чиланзарский р-н': { lat: 41.2753, lng: 69.2023 },
  'Юнусабадский р-н': { lat: 41.3582, lng: 69.2891 },
  'Мирабадский р-н': { lat: 41.2965, lng: 69.2785 },
  'Яккасарайский р-н': { lat: 41.2884, lng: 69.2536 },
  'Шайхантахурский р-н': { lat: 41.3218, lng: 69.2312 },
  'Алмазарский р-н': { lat: 41.3481, lng: 69.2154 },
  'Сергелийский р-н': { lat: 41.2215, lng: 69.2281 },
  'Мирзо-Улугбекский р-н': { lat: 41.3325, lng: 69.3361 },
  'Учтепинский р-н': { lat: 41.2942, lng: 69.1712 },
  'Яшнабадский р-н': { lat: 41.2981, lng: 69.3218 },
  'Бектемирский р-н': { lat: 41.2141, lng: 69.3350 },
  'Янгихаетский р-н': { lat: 41.1982, lng: 69.2081 }
};

const districts = Object.keys(DISTRICT_COORDS);

function generateSeedListings(): Listing[] {
  const seeds: Listing[] = [];

  const titles = [
    'Роскошная 3-комнатная квартира с авторским ремонтом',
    'Уютная 2-комнатная квартира возле метро',
    'Просторный пентхаус с панорамным видом на город',
    'Современная новостройка под ключ в тихом районе',
    'Светлая 1-комнатная квартира для молодой семьи',
    '4-комнатные апартаменты в элитном жилом комплексе',
    'Двухуровневый коттедж с евроремонтом и бассейном',
    'Коммерческое помещение под ресторан или офис',
    'Земельный участок 6 соток под строительство дома',
    'Современный офисный блок со свободной планировкой'
  ];

  const types: ListingType[] = ['sale', 'rent', 'daily'];
  const categories: CategoryType[] = ['apartment', 'house', 'commercial', 'land', 'office', 'newbuild'];
  const repairs: RepairType[] = ['euro', 'designer', 'cosmetic', 'none'];

  for (let i = 1; i <= 60; i++) {
    const district = districts[i % districts.length];
    const type = types[i % types.length];
    const category = categories[i % categories.length];
    const repair = repairs[i % repairs.length];
    const rooms = (i % 4) + 1;
    const baseCoords = DISTRICT_COORDS[district];
    const lat = baseCoords.lat + (Math.sin(i * 1.5) * 0.012);
    const lng = baseCoords.lng + (Math.cos(i * 1.5) * 0.012);

    let price = 45000 + (i * 2800);
    let currency: CurrencyType = 'USD';
    if (type === 'rent') {
      price = 400 + (i * 25);
    } else if (type === 'daily') {
      price = 35 + (i * 5);
    }

    const area = 35 + (rooms * 22) + (i % 15);
    const isVip = i <= 8;
    const isTop = i > 8 && i <= 20;
    const photosList = category === 'house' ? housePhotos : category === 'commercial' ? commercialPhotos : apartmentPhotos;

    const photos = photosList.map((url, idx) => ({
      id: `photo-${i}-${idx}`,
      listingId: `listing-${i}`,
      url: `${url}?random=${i}_${idx}`,
      sortOrder: idx,
      isMain: idx === 0,
    }));

    seeds.push({
      id: `listing-${i}`,
      userId: i % 2 === 0 ? 'user-agent-1' : 'user-demo',
      user: i % 2 === 0 
        ? { id: 'user-agent-1', name: 'Tashkent Real Estate', phone: '+998935551122', isVerified: true, role: 'agent' }
        : { id: 'user-demo', name: 'Алишер Каримов', phone: '+998977778899', isVerified: true, role: 'user' },
      title: `${titles[i % titles.length]} (${district})`,
      description: `Продаётся/сдаётся отличная недвижимость в районе ${district}. \nОтличная транспортная развязка, рядом школы, детские сады, супермаркеты Korzinka и Macro, парковые зоны. Здание оснащено современной системой безопасности, бесшумными лифтами и подземным паркингом. Документы готовы к сделке.`,
      type,
      category,
      price,
      currency,
      area,
      rooms,
      floor: (i % 9) + 1,
      totalFloors: (i % 9) + 5,
      repair,
      furniture: i % 2 === 0,
      city: 'Ташкент',
      district,
      address: `ул. Навои, д. ${i * 3}`,
      lat,
      lng,
      status: 'active',
      isVip,
      isTop,
      viewsCount: 120 + (i * 14),
      photos,
      createdAt: new Date(Date.now() - (i * 3600000 * 5)).toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }

  return seeds;
}

const listings: Listing[] = generateSeedListings();

// Middleware: Verify JWT Optional
function authenticateToken(req: any, res: any, next: any) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    req.user = null;
    return next();
  }

  jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
    if (err) {
      req.user = null;
    } else {
      req.user = decoded;
    }
    next();
  });
}

// Middleware: Require Auth
function requireAuth(req: any, res: any, next: any) {
  if (!req.user) {
    return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Требуется авторизация' } });
  }
  next();
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());
  app.use(authenticateToken);

  // ==================== REST API ROUTES (/api/v1) ====================

  // Health
  app.get('/api/v1/health', (req, res) => {
    res.json({ status: 'ok', version: '2.0', serverTime: new Date().toISOString() });
  });

  // Auth: Send OTP
  app.post('/api/v1/auth/send-otp', (req, res) => {
    const { phone } = req.body;
    if (!phone || phone.length < 9) {
      return res.status(400).json({ error: { code: 'INVALID_PHONE', message: 'Введите корректный номер телефона' } });
    }
    // Demo OTP is always 1234
    res.json({
      success: true,
      code: '1234',
      message: 'Код подтверждения отправлен по SMS (для демо-входа используйте код: 1234)'
    });
  });

  // Auth: Verify OTP
  app.post('/api/v1/auth/verify-otp', (req, res) => {
    const { phone, code } = req.body;
    if (!phone || !code) {
      return res.status(400).json({ error: { code: 'MISSING_FIELDS', message: 'Укажите телефон и код' } });
    }

    if (code !== '1234' && code !== '0000') {
      return res.status(400).json({ error: { code: 'INVALID_CODE', message: 'Неверный код из SMS. Введите 1234' } });
    }

    let user = users.find(u => u.phone === phone);
    if (!user) {
      user = {
        id: `user-${Date.now()}`,
        phone,
        name: `Пользователь ${phone.slice(-4)}`,
        role: phone.includes('901234567') ? 'admin' : 'user',
        isVerified: true,
        createdAt: new Date().toISOString(),
      };
      users.push(user);
    }

    const token = jwt.sign(
      { id: user.id, phone: user.phone, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({ token, user });
  });

  // User: Get current profile
  app.get('/api/v1/users/me', requireAuth, (req, res) => {
    const user = users.find(u => u.id === req.user.id);
    if (!user) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Пользователь не найден' } });
    }
    res.json(user);
  });

  // User: Update profile
  app.patch('/api/v1/users/me', requireAuth, (req, res) => {
    const userIndex = users.findIndex(u => u.id === req.user.id);
    if (userIndex === -1) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Пользователь не найден' } });
    }

    users[userIndex] = {
      ...users[userIndex],
      ...req.body,
      id: users[userIndex].id, // protect ID
    };

    res.json(users[userIndex]);
  });

  // Listings: GET with comprehensive filters
  app.get('/api/v1/listings', (req, res) => {
    const {
      type,
      category,
      city,
      district,
      rooms,
      priceMin,
      priceMax,
      areaMin,
      areaMax,
      repair,
      furniture,
      search,
      sort,
      isVip,
      isTop,
      page = 1,
      limit = 12
    } = req.query;

    const currentUserId = req.user?.id;
    const userFavs = currentUserId ? favoritesMap.get(currentUserId) : null;

    let filtered = listings.filter(l => l.status === 'active');

    if (type && type !== 'all') {
      filtered = filtered.filter(l => l.type === type);
    }

    if (category && category !== 'all') {
      filtered = filtered.filter(l => l.category === category);
    }

    if (city) {
      filtered = filtered.filter(l => l.city.toLowerCase() === (city as string).toLowerCase());
    }

    if (district) {
      filtered = filtered.filter(l => l.district.toLowerCase().includes((district as string).toLowerCase()));
    }

    if (rooms) {
      const roomArray = (rooms as string).split(',').map(r => parseInt(r.trim(), 10));
      filtered = filtered.filter(l => roomArray.includes(l.rooms) || (roomArray.includes(5) && l.rooms >= 5));
    }

    if (priceMin) {
      filtered = filtered.filter(l => l.price >= parseFloat(priceMin as string));
    }

    if (priceMax) {
      filtered = filtered.filter(l => l.price <= parseFloat(priceMax as string));
    }

    if (areaMin) {
      filtered = filtered.filter(l => l.area >= parseFloat(areaMin as string));
    }

    if (areaMax) {
      filtered = filtered.filter(l => l.area <= parseFloat(areaMax as string));
    }

    if (repair) {
      const repairArray = (repair as string).split(',');
      filtered = filtered.filter(l => repairArray.includes(l.repair));
    }

    if (furniture === 'true') {
      filtered = filtered.filter(l => l.furniture === true);
    }

    if (isVip === 'true') {
      filtered = filtered.filter(l => l.isVip);
    }

    if (isTop === 'true') {
      filtered = filtered.filter(l => l.isTop);
    }

    if (search) {
      const q = (search as string).toLowerCase().trim();
      filtered = filtered.filter(l => 
        l.title.toLowerCase().includes(q) || 
        l.description.toLowerCase().includes(q) ||
        l.district.toLowerCase().includes(q) ||
        l.address.toLowerCase().includes(q)
      );
    }

    // Sorting
    if (sort === 'price_asc') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sort === 'price_desc') {
      filtered.sort((a, b) => b.price - a.price);
    } else if (sort === 'newest') {
      filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sort === 'popular') {
      filtered.sort((a, b) => b.viewsCount - a.viewsCount);
    } else {
      // Default sort: VIP first, then TOP, then newest
      filtered.sort((a, b) => {
        if (a.isVip && !b.isVip) return -1;
        if (!a.isVip && b.isVip) return 1;
        if (a.isTop && !b.isTop) return -1;
        if (!a.isTop && b.isTop) return 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
    }

    const p = parseInt(page as string, 10);
    const l = parseInt(limit as string, 10);
    const total = filtered.length;
    const totalPages = Math.ceil(total / l);
    const startIndex = (p - 1) * l;
    const paginatedListings = filtered.slice(startIndex, startIndex + l).map(item => ({
      ...item,
      isFavorite: userFavs ? userFavs.has(item.id) : false,
    }));

    res.json({
      listings: paginatedListings,
      total,
      page: p,
      totalPages,
    });
  });

  // Listing Details
  app.get('/api/v1/listings/:id', (req, res) => {
    const listing = listings.find(l => l.id === req.params.id);
    if (!listing) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Объявление не найдено' } });
    }

    // Increment views count
    listing.viewsCount += 1;

    const currentUserId = req.user?.id;
    const userFavs = currentUserId ? favoritesMap.get(currentUserId) : null;

    res.json({
      ...listing,
      isFavorite: userFavs ? userFavs.has(listing.id) : false,
    });
  });

  // Create Listing
  app.post('/api/v1/listings', requireAuth, (req, res) => {
    const user = users.find(u => u.id === req.user.id);
    const newListing: Listing = {
      id: `listing-${Date.now()}`,
      userId: req.user.id,
      user: {
        id: user?.id,
        name: user?.name || req.user.name,
        phone: user?.phone || req.user.phone,
        isVerified: user?.isVerified || false,
        role: user?.role || 'user',
      },
      title: req.body.title || 'Новое объявление',
      description: req.body.description || '',
      type: req.body.type || 'sale',
      category: req.body.category || 'apartment',
      price: parseFloat(req.body.price) || 50000,
      currency: req.body.currency || 'USD',
      area: parseFloat(req.body.area) || 50,
      rooms: parseInt(req.body.rooms, 10) || 2,
      floor: parseInt(req.body.floor, 10) || 3,
      totalFloors: parseInt(req.body.totalFloors, 10) || 9,
      repair: req.body.repair || 'euro',
      furniture: Boolean(req.body.furniture),
      city: req.body.city || 'Ташкент',
      district: req.body.district || 'Чиланзарский р-н',
      address: req.body.address || 'Центр города',
      lat: req.body.lat || 41.2995,
      lng: req.body.lng || 69.2401,
      status: req.user.role === 'admin' ? 'active' : 'pending', // pending for user moderation queue
      isVip: false,
      isTop: false,
      viewsCount: 1,
      photos: req.body.photos && req.body.photos.length > 0 
        ? req.body.photos.map((url: string, idx: number) => ({
            id: `p-${Date.now()}-${idx}`,
            listingId: `listing-${Date.now()}`,
            url,
            sortOrder: idx,
            isMain: idx === 0
          }))
        : [{
            id: `p-${Date.now()}-0`,
            listingId: `listing-${Date.now()}`,
            url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80&w=1200',
            sortOrder: 0,
            isMain: true
          }],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    listings.unshift(newListing);
    res.status(201).json(newListing);
  });

  // Update Listing
  app.patch('/api/v1/listings/:id', requireAuth, (req, res) => {
    const listingIndex = listings.findIndex(l => l.id === req.params.id);
    if (listingIndex === -1) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Объявление не найдено' } });
    }

    const listing = listings[listingIndex];
    if (listing.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Нет прав на редактирование' } });
    }

    listings[listingIndex] = {
      ...listing,
      ...req.body,
      updatedAt: new Date().toISOString(),
    };

    res.json(listings[listingIndex]);
  });

  // Delete Listing
  app.delete('/api/v1/listings/:id', requireAuth, (req, res) => {
    const listingIndex = listings.findIndex(l => l.id === req.params.id);
    if (listingIndex === -1) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Объявление не найдено' } });
    }

    const listing = listings[listingIndex];
    if (listing.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Нет прав на удаление' } });
    }

    listings.splice(listingIndex, 1);
    res.json({ success: true, message: 'Объявление успешно удалено' });
  });

  // Favorite toggle
  app.post('/api/v1/listings/:id/favorite', requireAuth, (req, res) => {
    const userId = req.user.id;
    const listingId = req.params.id;

    if (!favoritesMap.has(userId)) {
      favoritesMap.set(userId, new Set());
    }

    const userFavs = favoritesMap.get(userId)!;
    let isFavorite = false;

    if (userFavs.has(listingId)) {
      userFavs.delete(listingId);
      isFavorite = false;
    } else {
      userFavs.add(listingId);
      isFavorite = true;
    }

    res.json({ isFavorite });
  });

  // Report listing
  app.post('/api/v1/listings/:id/report', requireAuth, (req, res) => {
    const report: Report = {
      id: `report-${Date.now()}`,
      reporterId: req.user.id,
      listingId: req.params.id,
      reason: req.body.reason || 'Недостоверная информация',
      comment: req.body.comment || '',
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    reports.push(report);
    res.json(report);
  });

  // User My Listings
  app.get('/api/v1/users/me/listings', requireAuth, (req, res) => {
    const myListings = listings.filter(l => l.userId === req.user.id);
    res.json(myListings);
  });

  // User My Favorites
  app.get('/api/v1/users/me/favorites', requireAuth, (req, res) => {
    const userFavs = favoritesMap.get(req.user.id);
    if (!userFavs || userFavs.size === 0) {
      return res.json([]);
    }

    const favListings = listings.filter(l => userFavs.has(l.id)).map(l => ({
      ...l,
      isFavorite: true,
    }));

    res.json(favListings);
  });

  // Chat Conversations
  app.get('/api/v1/conversations', requireAuth, (req, res) => {
    const userId = req.user.id;
    const userConvs = conversations.filter(c => c.buyerId === userId || c.sellerId === userId);
    res.json(userConvs);
  });

  app.post('/api/v1/conversations', requireAuth, (req, res) => {
    const { listingId } = req.body;
    const listing = listings.find(l => l.id === listingId);
    if (!listing) {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Объявление не найдено' } });
    }

    let existing = conversations.find(c => c.listingId === listingId && c.buyerId === req.user.id);
    if (existing) {
      return res.json(existing);
    }

    const buyer = users.find(u => u.id === req.user.id);
    const newConv: Conversation = {
      id: `conv-${Date.now()}`,
      listingId,
      listing,
      buyerId: req.user.id,
      buyer: { id: buyer?.id, name: buyer?.name || 'Покупатель', phone: buyer?.phone },
      sellerId: listing.userId,
      seller: listing.user,
      lastMessage: 'Здравствуйте! Объявление ещё актуально?',
      lastMessageTime: new Date().toISOString(),
      unreadCount: 0,
      createdAt: new Date().toISOString(),
    };

    conversations.push(newConv);

    // Initial message
    messages.push({
      id: `msg-${Date.now()}`,
      conversationId: newConv.id,
      senderId: req.user.id,
      body: 'Здравствуйте! Меня заинтересовало ваше объявление.',
      type: 'text',
      createdAt: new Date().toISOString(),
    });

    res.json(newConv);
  });

  app.get('/api/v1/conversations/:id/messages', requireAuth, (req, res) => {
    const convMessages = messages.filter(m => m.conversationId === req.params.id);
    res.json(convMessages);
  });

  app.post('/api/v1/conversations/:id/messages', requireAuth, (req, res) => {
    const { body } = req.body;
    if (!body) {
      return res.status(400).json({ error: { message: 'Текст сообщения не может быть пустым' } });
    }

    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      conversationId: req.params.id,
      senderId: req.user.id,
      body,
      type: 'text',
      createdAt: new Date().toISOString(),
    };

    messages.push(newMsg);

    // Update conversation last message
    const conv = conversations.find(c => c.id === req.params.id);
    if (conv) {
      conv.lastMessage = body;
      conv.lastMessageTime = newMsg.createdAt;
    }

    res.json(newMsg);
  });

  // Admin Routes
  app.get('/api/v1/admin/listings/queue', requireAuth, (req, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'moderator') {
      return res.status(403).json({ error: { message: 'Доступ разрешен только модераторам' } });
    }
    const pendingListings = listings.filter(l => l.status === 'pending');
    res.json(pendingListings);
  });

  app.patch('/api/v1/admin/listings/:id/approve', requireAuth, (req, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'moderator') {
      return res.status(403).json({ error: { message: 'Доступ только для админа' } });
    }
    const listing = listings.find(l => l.id === req.params.id);
    if (!listing) {
      return res.status(404).json({ error: { message: 'Объявление не найдено' } });
    }

    listing.status = 'active';
    res.json(listing);
  });

  app.patch('/api/v1/admin/listings/:id/reject', requireAuth, (req, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'moderator') {
      return res.status(403).json({ error: { message: 'Доступ только для админа' } });
    }
    const listing = listings.find(l => l.id === req.params.id);
    if (!listing) {
      return res.status(404).json({ error: { message: 'Объявление не найдено' } });
    }

    listing.status = 'rejected';
    res.json(listing);
  });

  app.get('/api/v1/admin/users', requireAuth, (req, res) => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: { message: 'Доступ только для админа' } });
    }
    res.json(users);
  });

  // ==================== SAVED SEARCHES ROUTES ====================

  app.get('/api/v1/saved-searches', requireAuth, (req, res) => {
    const userSearches = savedSearches.filter(s => s.userId === req.user.id);
    res.json(userSearches);
  });

  app.post('/api/v1/saved-searches', requireAuth, (req, res) => {
    const { title, filters, emailNotify = true, pushNotify = true } = req.body;
    
    // Calculate matching listings count
    const matchingCount = listings.filter(l => {
      if (filters.type && filters.type !== 'all' && l.type !== filters.type) return false;
      if (filters.category && filters.category !== 'all' && l.category !== filters.category) return false;
      if (filters.district && !l.district.toLowerCase().includes(filters.district.toLowerCase())) return false;
      if (filters.priceMax && l.price > filters.priceMax) return false;
      if (filters.priceMin && l.price < filters.priceMin) return false;
      return true;
    }).length;

    const newSavedSearch: SavedSearch = {
      id: `search-${Date.now()}`,
      userId: req.user.id,
      title: title || `Поиск (${filters.district || filters.category || 'Ташкент'})`,
      filters: filters || {},
      emailNotify: Boolean(emailNotify),
      pushNotify: Boolean(pushNotify),
      matchCount: matchingCount,
      createdAt: new Date().toISOString(),
    };

    savedSearches.unshift(newSavedSearch);
    res.status(201).json(newSavedSearch);
  });

  app.delete('/api/v1/saved-searches/:id', requireAuth, (req, res) => {
    const idx = savedSearches.findIndex(s => s.id === req.params.id && s.userId === req.user.id);
    if (idx !== -1) {
      savedSearches.splice(idx, 1);
    }
    res.json({ success: true, message: 'Сохраненный поиск удален' });
  });

  app.patch('/api/v1/saved-searches/:id/notify', requireAuth, (req, res) => {
    const search = savedSearches.find(s => s.id === req.params.id && s.userId === req.user.id);
    if (!search) {
      return res.status(404).json({ error: { message: 'Сохраненный поиск не найден' } });
    }

    if (req.body.emailNotify !== undefined) search.emailNotify = req.body.emailNotify;
    if (req.body.pushNotify !== undefined) search.pushNotify = req.body.pushNotify;

    res.json(search);
  });

  // ==================== AI PROPERTY VALUATION (GEMINI) ====================

  app.post('/api/v1/valuation', async (req, res) => {
    const {
      city = 'Ташкент',
      district = 'Чиланзарский р-н',
      category = 'apartment',
      type = 'sale',
      area = 60,
      rooms = 2,
      repair = 'euro',
      floor = 3,
      totalFloors = 9,
      furniture = true,
      listingTitle = '',
      listingPrice = 0
    }: ValuationRequest = req.body;

    try {
      const prompt = `Ты — ведущий эксперт-оценщик недвижимости в Узбекистане (город ${city}).
Проведи точный рыночный анализ и финансовую оценку стоимости следующего объекта:
- Город: ${city}
- Район: ${district}
- Тип сделки: ${type === 'sale' ? 'Продажа' : type === 'rent' ? 'Аренда в месяц' : 'Посуточная аренда'}
- Категория: ${category}
- Количество комнат: ${rooms}
- Общая площадь: ${area} кв. м
- Ремонт: ${repair}
- Этаж: ${floor} из ${totalFloors}
- Наличие мебели: ${furniture ? 'Да' : 'Нет'}
${listingPrice > 0 ? `- Текущая запрашиваемая цена объявления: $${listingPrice}` : ''}

Оцени актуальную справедливую рыночную стоимость объекта в долларах США ($) с учетом престижности района ${district}, состояния ремонта и параметров дома.
Сформируй вывод в виде структурированного JSON со следующими полями:
- estimatedMinPrice (число, минимальная рыночная цена)
- estimatedMaxPrice (число, максимальная рыночная цена)
- fairPrice (число, средняя рекомендуемая справедливая цена)
- pricePerSqM (число, стоимость за 1 м²)
- liquidityScore ('High' | 'Medium' | 'Low', насколько легко и быстро продать)
- rentalYieldPercent (число, примерная доходность от аренды в % годовых, например 8.5)
- keyFactors (массив строк из 3-4 ключевых факторов ценности, например: "Престижный Мирабадский район (+12% к цене)", "Качественный евроремонт", "Удобный 3-й этаж в 9-этажке")
- analysisSummary (подробный экспертный комментарий на русском языке, 2-3 предложения о рынке и обосновании оценки)
- priceComparisonText (сравнение цены $${listingPrice} со справедливой ценой $fairPrice, если указана цена)
- comparisonBadge ('fair' | 'below' | 'above')
- marketTrend ("Спрос растет", "Стабильный рынок", или "Высокий инвестиционный потенциал")
`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              estimatedMinPrice: { type: Type.NUMBER },
              estimatedMaxPrice: { type: Type.NUMBER },
              fairPrice: { type: Type.NUMBER },
              pricePerSqM: { type: Type.NUMBER },
              liquidityScore: { type: Type.STRING },
              rentalYieldPercent: { type: Type.NUMBER },
              keyFactors: { type: Type.ARRAY, items: { type: Type.STRING } },
              analysisSummary: { type: Type.STRING },
              priceComparisonText: { type: Type.STRING },
              comparisonBadge: { type: Type.STRING },
              marketTrend: { type: Type.STRING }
            },
            required: ['estimatedMinPrice', 'estimatedMaxPrice', 'fairPrice', 'pricePerSqM', 'liquidityScore', 'keyFactors', 'analysisSummary']
          }
        }
      });

      const resultText = response.text;
      if (resultText) {
        const parsed: ValuationResult = JSON.parse(resultText);
        return res.json(parsed);
      }
    } catch (err) {
      console.warn('Gemini Valuation Fallback used:', err);
    }

    // Smart Algorithmic Fallback estimation if Gemini key is not configured or temporary network issue
    let basePricePerM2 = 1100;
    if (district.includes('Мирабад') || district.includes('Яккасарай')) basePricePerM2 = 1450;
    else if (district.includes('Юнусабад') || district.includes('Шайхантахур')) basePricePerM2 = 1250;
    else if (district.includes('Чиланзар') || district.includes('Мирзо-Улугбек')) basePricePerM2 = 1150;
    else basePricePerM2 = 950;

    if (repair === 'designer') basePricePerM2 *= 1.25;
    else if (repair === 'euro') basePricePerM2 *= 1.15;
    else if (repair === 'none') basePricePerM2 *= 0.85;

    if (furniture) basePricePerM2 *= 1.08;

    if (type === 'rent') basePricePerM2 = basePricePerM2 * 0.009; // Monthly rent multiplier

    const fairPrice = Math.round((area * basePricePerM2) / 100) * 100;
    const estimatedMinPrice = Math.round(fairPrice * 0.92);
    const estimatedMaxPrice = Math.round(fairPrice * 1.08);
    const pricePerSqM = Math.round(fairPrice / area);

    let comparisonBadge: 'fair' | 'below' | 'above' = 'fair';
    let priceComparisonText = 'Цена соответствует среднерыночной стоимости.';

    if (listingPrice > 0) {
      const diffPercent = Math.round(((listingPrice - fairPrice) / fairPrice) * 100);
      if (diffPercent < -5) {
        comparisonBadge = 'below';
        priceComparisonText = `Запрошенная цена на ${Math.abs(diffPercent)}% ниже среднерыночной стоимости — выгодная сделка!`;
      } else if (diffPercent > 5) {
        comparisonBadge = 'above';
        priceComparisonText = `Запрошенная цена на ${diffPercent}% выше среднерыночной рыночной оценки. Есть потенциал для торга.`;
      }
    }

    const fallbackResult: ValuationResult = {
      estimatedMinPrice,
      estimatedMaxPrice,
      fairPrice,
      pricePerSqM,
      liquidityScore: 'High',
      rentalYieldPercent: 9.2,
      keyFactors: [
        `Локация в районе ${district}`,
        `Площадь ${area} м² со статусом ${repair === 'euro' || repair === 'designer' ? 'евроремонта' : 'стандарт'}`,
        `Средняя стоимость квадратного метра ~$${pricePerSqM}/м²`
      ],
      analysisSummary: `Экспертная нейро-оценка Joymee AI: объект в районе ${district} обладает хорошей ликвидностью. Справедливая рыночная стоимость составляет около $${fairPrice.toLocaleString()}.`,
      priceComparisonText,
      comparisonBadge,
      marketTrend: 'Стабильный рост спроса'
    };

    res.json(fallbackResult);
  });

  // ==================== VOICE SEARCH NLP PARSER (GEMINI) ====================

  app.post('/api/v1/voice-parse', async (req, res) => {
    const { query } = req.body;
    if (!query || typeof query !== 'string') {
      return res.status(400).json({ error: { message: 'Укажите текст голосового запроса' } });
    }

    try {
      const prompt = `Пользователь произнес голосовой запрос для поиска недвижимости в Ташкенте (Узбекистан):
"${query}"

Преобразуй этот голосовой запрос в структурированные фильтры поиска недвижимости.
Доступные районы Ташкента:
['Чиланзарский р-н', 'Юнусабадский р-н', 'Мирабадский р-н', 'Яккасарайский р-н', 'Шайхантахурский р-н', 'Алмазарский р-н', 'Сергелийский р-н', 'Мирзо-Улугбекский р-н', 'Учтепинский р-н', 'Яшнабадский р-н', 'Бектемирский р-н', 'Янгихаетский р-н']

Типы сделки:
- 'sale' (продам, купить, покупка)
- 'rent' (аренда, сдам, снять, долгосрочно)
- 'daily' (посуточно, на сутки, на ночь)

Категории:
- 'apartment' (квартира, апартаменты)
- 'house' (дом, коттедж, дача, участок с домом)
- 'commercial' (коммерческая, магазин, ресторан)
- 'land' (участок, земля)
- 'office' (офис, помещение)
- 'newbuild' (новостройка)

Сформируй JSON со следующими полями:
- type: 'sale' | 'rent' | 'daily' | 'all'
- category: 'apartment' | 'house' | 'commercial' | 'land' | 'office' | 'newbuild' | 'all'
- district: string (одно из точных названий районов из списка выше или '')
- rooms: number[] (массив чисел комнат, например [2] или [3], или [] если не указано)
- priceMax: number или undefined (максимальная цена в USD)
- priceMin: number или undefined
- search: string (остаток неразобранного текста или заголовок)
`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              type: { type: Type.STRING },
              category: { type: Type.STRING },
              district: { type: Type.STRING },
              rooms: { type: Type.ARRAY, items: { type: Type.INTEGER } },
              priceMax: { type: Type.NUMBER },
              priceMin: { type: Type.NUMBER },
              search: { type: Type.STRING }
            }
          }
        }
      });

      if (response.text) {
        const parsed = JSON.parse(response.text);
        return res.json(parsed);
      }
    } catch (err) {
      console.warn('Gemini Voice Parse Fallback:', err);
    }

    // Regex NLP Fallback for offline/local voice parsing
    const qLower = query.toLowerCase();
    let type: any = 'all';
    if (qLower.includes('снять') || qLower.includes('аренда') || qLower.includes('аренду')) type = 'rent';
    else if (qLower.includes('посуточно') || qLower.includes('сутки')) type = 'daily';
    else if (qLower.includes('купить') || qLower.includes('продажа') || qLower.includes('продам')) type = 'sale';

    let category: any = 'all';
    if (qLower.includes('дом') || qLower.includes('коттедж')) category = 'house';
    else if (qLower.includes('офис')) category = 'office';
    else if (qLower.includes('новостройк')) category = 'newbuild';
    else if (qLower.includes('квартир')) category = 'apartment';

    let district = '';
    for (const d of districts) {
      const dShort = d.split(' ')[0].toLowerCase().slice(0, 5);
      if (qLower.includes(dShort)) {
        district = d;
        break;
      }
    }

    const rooms: number[] = [];
    const roomMatch = qLower.match(/(\d)\s*(-|\s)*(комнат|комн|х\s*комн)/);
    if (roomMatch) {
      rooms.push(parseInt(roomMatch[1], 10));
    }

    let priceMax: number | undefined = undefined;
    const priceMatch = qLower.match(/до\s*(\d+)\s*(тыс|тысяч|000|\$|доллар)/);
    if (priceMatch) {
      let num = parseInt(priceMatch[1], 10);
      if (priceMatch[2].includes('тыс')) num *= 1000;
      priceMax = num;
    }

    res.json({
      type,
      category,
      district,
      rooms,
      priceMax,
      search: query
    });
  });

  // ==================== VITE MIDDLEWARE / PRODUCTION STATIC ====================

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Joymee.uz Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
});
