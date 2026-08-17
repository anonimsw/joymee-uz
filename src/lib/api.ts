import { 
  Listing, 
  SearchFilters, 
  User, 
  Conversation, 
  Message, 
  Report,
  SavedSearch,
  ValuationRequest,
  ValuationResult
} from '../types';

const API_BASE = '/api/v1';

function getHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const token = localStorage.getItem('joymee_token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error?.message || data.message || 'Ошибка сервера');
  }
  return data as T;
}

export const api = {
  // Auth
  sendOtp: async (phone: string): Promise<{ success: boolean; code?: string; message: string }> => {
    const res = await fetch(`${API_BASE}/auth/send-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone }),
    });
    return handleResponse(res);
  },

  verifyOtp: async (phone: string, code: string): Promise<{ token: string; user: User }> => {
    const res = await fetch(`${API_BASE}/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, code }),
    });
    const data = await handleResponse<{ token: string; user: User }>(res);
    if (data.token) {
      localStorage.setItem('joymee_token', data.token);
    }
    return data;
  },

  getMe: async (): Promise<User> => {
    const res = await fetch(`${API_BASE}/users/me`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  updateMe: async (data: Partial<User>): Promise<User> => {
    const res = await fetch(`${API_BASE}/users/me`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  // Listings
  getListings: async (filters: SearchFilters = {}): Promise<{ listings: Listing[]; total: number; page: number; totalPages: number }> => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '' && val !== 'all') {
        if (Array.isArray(val)) {
          if (val.length > 0) {
            params.append(key, val.join(','));
          }
        } else {
          params.append(key, String(val));
        }
      }
    });

    const res = await fetch(`${API_BASE}/listings?${params.toString()}`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  getListing: async (id: string): Promise<Listing> => {
    const res = await fetch(`${API_BASE}/listings/${id}`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  createListing: async (data: Partial<Listing>): Promise<Listing> => {
    const res = await fetch(`${API_BASE}/listings`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  updateListing: async (id: string, data: Partial<Listing>): Promise<Listing> => {
    const res = await fetch(`${API_BASE}/listings/${id}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  deleteListing: async (id: string): Promise<{ success: boolean }> => {
    const res = await fetch(`${API_BASE}/listings/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  toggleFavorite: async (id: string): Promise<{ isFavorite: boolean }> => {
    const res = await fetch(`${API_BASE}/listings/${id}/favorite`, {
      method: 'POST',
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  reportListing: async (id: string, reason: string, comment?: string): Promise<Report> => {
    const res = await fetch(`${API_BASE}/listings/${id}/report`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ reason, comment }),
    });
    return handleResponse(res);
  },

  // Users personal lists
  getMyListings: async (): Promise<Listing[]> => {
    const res = await fetch(`${API_BASE}/users/me/listings`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  getMyFavorites: async (): Promise<Listing[]> => {
    const res = await fetch(`${API_BASE}/users/me/favorites`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  // Chat / Conversations
  getConversations: async (): Promise<Conversation[]> => {
    const res = await fetch(`${API_BASE}/conversations`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  startConversation: async (listingId: string): Promise<Conversation> => {
    const res = await fetch(`${API_BASE}/conversations`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ listingId }),
    });
    return handleResponse(res);
  },

  getMessages: async (conversationId: string): Promise<Message[]> => {
    const res = await fetch(`${API_BASE}/conversations/${conversationId}/messages`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  sendMessage: async (conversationId: string, body: string): Promise<Message> => {
    const res = await fetch(`${API_BASE}/conversations/${conversationId}/messages`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ body }),
    });
    return handleResponse(res);
  },

  // Admin
  getModerationQueue: async (): Promise<Listing[]> => {
    const res = await fetch(`${API_BASE}/admin/listings/queue`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  approveListing: async (id: string): Promise<Listing> => {
    const res = await fetch(`${API_BASE}/admin/listings/${id}/approve`, {
      method: 'PATCH',
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  rejectListing: async (id: string, reason: string): Promise<Listing> => {
    const res = await fetch(`${API_BASE}/admin/listings/${id}/reject`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ reason }),
    });
    return handleResponse(res);
  },

  getUsers: async (): Promise<User[]> => {
    const res = await fetch(`${API_BASE}/admin/users`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  banUser: async (id: string): Promise<User> => {
    const res = await fetch(`${API_BASE}/admin/users/${id}/ban`, {
      method: 'PATCH',
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  // Valuation
  getValuation: async (data: ValuationRequest): Promise<ValuationResult> => {
    const res = await fetch(`${API_BASE}/valuation`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse(res);
  },

  // Voice Search Parse
  parseVoiceQuery: async (query: string): Promise<Partial<SearchFilters>> => {
    const res = await fetch(`${API_BASE}/voice-parse`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ query }),
    });
    return handleResponse(res);
  },

  // Saved Searches
  getSavedSearches: async (): Promise<SavedSearch[]> => {
    const res = await fetch(`${API_BASE}/saved-searches`, {
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  createSavedSearch: async (title: string, filters: SearchFilters, emailNotify: boolean = true, pushNotify: boolean = true): Promise<SavedSearch> => {
    const res = await fetch(`${API_BASE}/saved-searches`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ title, filters, emailNotify, pushNotify }),
    });
    return handleResponse(res);
  },

  deleteSavedSearch: async (id: string): Promise<{ success: boolean }> => {
    const res = await fetch(`${API_BASE}/saved-searches/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  toggleSavedSearchNotify: async (id: string, emailNotify?: boolean, pushNotify?: boolean): Promise<SavedSearch> => {
    const res = await fetch(`${API_BASE}/saved-searches/${id}/notify`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ emailNotify, pushNotify }),
    });
    return handleResponse(res);
  },
};
