// API Service functions for the library system

export interface ApiError {
  error: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
  };
}

// Generic fetch wrapper with error handling
async function fetchApi<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "An error occurred");
  }

  return data;
}

// Books/Resources API
export interface Resource {
  id: string;
  title: string;
  isbn: string | null;
  description: string | null;
  publicationDate: string | null;
  coverImage: string | null;
  authors: Author[];
  genres: Genre[];
  items: Item[];
  _count: {
    items: number;
    reservations: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Author {
  id: string;
  name: string;
  bio: string | null;
  image: string | null;
  _count?: {
    resources: number;
  };
}

export interface Genre {
  id: string;
  name: string;
  image: string | null;
  _count?: {
    resources: number;
  };
}

export interface Item {
  id: string;
  barcode: string;
  rfid: string | null;
  status:
    | "available"
    | "borrowed"
    | "reserved"
    | "lost"
    | "maintenance"
    | "damaged";
  acquisitionDate: string;
  price: number | null;
  resourceId: string;
  rackId: string | null;
  resource?: {
    id: string;
    title: string;
    authors: Author[];
  };
  rack?: Rack | null;
  _count?: {
    transactions: number;
  };
}

export interface Rack {
  id: string;
  identifier: string;
  description: string | null;
  _count?: {
    items: number;
  };
}

export interface User {
  id: string;
  name: string;
  email: string;
  memberId: string | null;
  role: "user" | "admin";
  status: string;
  maxItems: number;
  createdAt: string;
}

export interface Transaction {
  id: string;
  borrowDate: string;
  dueDate: string;
  returnDate: string | null;
  status: "active" | "returned" | "overdue";
  userId: string;
  itemId: string;
  user: {
    id: string;
    name: string;
    email: string;
    memberId: string | null;
  };
  item: {
    id: string;
    barcode: string;
    resource: {
      id: string;
      title: string;
      authors: Author[];
    };
  };
  fine?: Fine | null;
}

export interface Reservation {
  id: string;
  requestDate: string;
  expiryDate: string;
  status: "pending" | "fulfilled" | "cancelled" | "expired";
  userId: string;
  resourceId: string;
  user?: User;
  resource?: Resource;
}

export interface Fine {
  id: string;
  amount: number;
  reason: string;
  paid: boolean;
  transactionId: string;
  userId: string;
}

export interface DashboardStats {
  statistics: {
    resources: { total: number };
    items: {
      total: number;
      available: number;
      borrowed: number;
      reserved: number;
    };
    users: { total: number; active: number };
    transactions: { active: number; overdue: number; completed: number };
    reservations: { pending: number };
    fines: {
      total: number;
      unpaid: number;
      paid: number;
      totalAmount: number;
      collectedAmount: number;
      outstandingAmount: number;
    };
  };
  recentTransactions: Transaction[];
  popularResources: (Resource & { totalBorrows: number })[];
  overdueTransactions: Transaction[];
  allTransactions: {
    borrowDate: string;
    returnDate: string | null;
    status: string;
  }[];
  allItems: {
    status: string;
    resource: {
      genres: { name: string }[];
    };
  }[];
  allUsers: {
    createdAt: string;
    _count: {
      transactions: number;
    };
  }[];
}

// Books API
export const booksApi = {
  getAll: async (params?: {
    search?: string;
    genreId?: string;
    authorId?: string;
    available?: boolean;
    limit?: number;
    offset?: number;
  }): Promise<Resource[]> => {
    const searchParams = new URLSearchParams();
    if (params?.search) searchParams.set("search", params.search);
    if (params?.genreId) searchParams.set("genreId", params.genreId);
    if (params?.authorId) searchParams.set("authorId", params.authorId);
    if (params?.available !== undefined)
      searchParams.set("available", String(params.available));
    if (params?.limit) searchParams.set("limit", String(params.limit));
    if (params?.offset) searchParams.set("offset", String(params.offset));

    return fetchApi<Resource[]>(`/api/books?${searchParams.toString()}`);
  },

  getById: async (id: string): Promise<Resource> => {
    return fetchApi<Resource>(`/api/books/${id}`);
  },

  create: async (data: {
    title: string;
    isbn?: string;
    description?: string;
    publicationDate?: string;
    coverImage?: string;
    authorIds?: string[];
    genreIds?: string[];
    subjectIds?: string[];
  }): Promise<Resource> => {
    return fetchApi<Resource>("/api/books", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  update: async (
    id: string,
    data: {
      title?: string;
      isbn?: string;
      description?: string;
      publicationDate?: string;
      coverImage?: string;
      authorIds?: string[];
      genreIds?: string[];
      subjectIds?: string[];
    }
  ): Promise<Resource> => {
    return fetchApi<Resource>(`/api/books/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  delete: async (id: string): Promise<void> => {
    return fetchApi<void>(`/api/books/${id}`, {
      method: "DELETE",
    });
  },
};

// Items API
export const itemsApi = {
  getAll: async (params?: {
    search?: string;
    status?: string;
    resourceId?: string;
    rackId?: string;
    limit?: number;
    offset?: number;
  }): Promise<PaginatedResponse<Item>> => {
    const searchParams = new URLSearchParams();
    if (params?.search) searchParams.set("search", params.search);
    if (params?.status) searchParams.set("status", params.status);
    if (params?.resourceId) searchParams.set("resourceId", params.resourceId);
    if (params?.rackId) searchParams.set("rackId", params.rackId);
    if (params?.limit) searchParams.set("limit", String(params.limit));
    if (params?.offset) searchParams.set("offset", String(params.offset));

    return fetchApi<PaginatedResponse<Item>>(
      `/api/items?${searchParams.toString()}`
    );
  },

  create: async (data: {
    barcode: string;
    rfid?: string;
    resourceId: string;
    rackId?: string;
    price?: number;
  }): Promise<Item> => {
    return fetchApi<Item>("/api/items", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  update: async (
    id: string,
    data: {
      barcode?: string;
      rfid?: string;
      status?: string;
      rackId?: string | null;
      price?: number;
    }
  ): Promise<Item> => {
    return fetchApi<Item>(`/api/items/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  delete: async (id: string): Promise<void> => {
    return fetchApi<void>(`/api/items/${id}`, {
      method: "DELETE",
    });
  },
};

// Authors API
export const authorsApi = {
  getAll: async (params?: {
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<PaginatedResponse<Author>> => {
    const searchParams = new URLSearchParams();
    if (params?.search) searchParams.set("search", params.search);
    if (params?.limit) searchParams.set("limit", String(params.limit));
    if (params?.offset) searchParams.set("offset", String(params.offset));

    return fetchApi<PaginatedResponse<Author>>(
      `/api/authors?${searchParams.toString()}`
    );
  },

  create: async (data: {
    name: string;
    bio?: string;
    image?: string;
  }): Promise<Author> => {
    return fetchApi<Author>("/api/authors", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },
};

// Genres API
export const genresApi = {
  getAll: async (params?: {
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<Genre[]> => {
    const searchParams = new URLSearchParams();
    if (params?.search) searchParams.set("search", params.search);
    if (params?.limit) searchParams.set("limit", String(params.limit));
    if (params?.offset) searchParams.set("offset", String(params.offset));

    return fetchApi<Genre[]>(`/api/genres?${searchParams.toString()}`);
  },

  create: async (data: { name: string; image?: string }): Promise<Genre> => {
    return fetchApi<Genre>("/api/genres", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },
};

// Racks API
export const racksApi = {
  getAll: async (params?: {
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<PaginatedResponse<Rack>> => {
    const searchParams = new URLSearchParams();
    if (params?.search) searchParams.set("search", params.search);
    if (params?.limit) searchParams.set("limit", String(params.limit));
    if (params?.offset) searchParams.set("offset", String(params.offset));

    return fetchApi<PaginatedResponse<Rack>>(
      `/api/racks?${searchParams.toString()}`
    );
  },

  create: async (data: {
    identifier: string;
    description?: string;
  }): Promise<Rack> => {
    return fetchApi<Rack>("/api/racks", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },
};

// Transactions API
export const transactionsApi = {
  getAll: async (params?: {
    userId?: string;
    itemId?: string;
    status?: string;
    overdue?: boolean;
    limit?: number;
    offset?: number;
  }): Promise<PaginatedResponse<Transaction>> => {
    const searchParams = new URLSearchParams();
    if (params?.userId) searchParams.set("userId", params.userId);
    if (params?.itemId) searchParams.set("itemId", params.itemId);
    if (params?.status) searchParams.set("status", params.status);
    if (params?.overdue !== undefined)
      searchParams.set("overdue", String(params.overdue));
    if (params?.limit) searchParams.set("limit", String(params.limit));
    if (params?.offset) searchParams.set("offset", String(params.offset));

    return fetchApi<PaginatedResponse<Transaction>>(
      `/api/transactions?${searchParams.toString()}`
    );
  },

  create: async (data: {
    userId: string;
    itemId: string;
    dueDate: string;
  }): Promise<Transaction> => {
    return fetchApi<Transaction>("/api/transactions", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  return: async (
    transactionId: string,
    returnDate?: string
  ): Promise<Transaction> => {
    return fetchApi<Transaction>(`/api/transactions/${transactionId}`, {
      method: "PATCH",
      body: JSON.stringify({ returnDate }),
    });
  },
};

// Reservations API
export const reservationsApi = {
  getAll: async (params?: {
    userId?: string;
    resourceId?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<PaginatedResponse<Reservation>> => {
    const searchParams = new URLSearchParams();
    if (params?.userId) searchParams.set("userId", params.userId);
    if (params?.resourceId) searchParams.set("resourceId", params.resourceId);
    if (params?.status) searchParams.set("status", params.status);
    if (params?.limit) searchParams.set("limit", String(params.limit));
    if (params?.offset) searchParams.set("offset", String(params.offset));

    return fetchApi<PaginatedResponse<Reservation>>(
      `/api/reservations?${searchParams.toString()}`
    );
  },

  create: async (data: {
    userId: string;
    resourceId: string;
    expiryDate: string;
  }): Promise<Reservation> => {
    return fetchApi<Reservation>("/api/reservations", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  updateStatus: async (id: string, status: string): Promise<Reservation> => {
    return fetchApi<Reservation>(`/api/reservations/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },
};

// Dashboard API
export const dashboardApi = {
  getStats: async (): Promise<DashboardStats> => {
    return fetchApi<DashboardStats>("/api/dashboard");
  },
};

// Search API
export const searchApi = {
  search: async (
    query: string
  ): Promise<{
    resources: Resource[];
    authors: Author[];
    items: Item[];
  }> => {
    return fetchApi(`/api/search?q=${encodeURIComponent(query)}`);
  },
};

// Member/User types for the frontend
export interface Member {
  id: string;
  name: string;
  email: string;
  memberId: string | null;
  role: "user" | "admin";
  status: string;
  maxItems: number;
  image: string | null;
  booksBorrowed: number;
  fines: number;
  createdAt: string;
  updatedAt: string;
}

export interface MemberDetails {
  id: string;
  name: string;
  email: string;
  memberId: string | null;
  role: "user" | "admin";
  status: string;
  maxItems: number;
  image: string | null;
  transactions: Transaction[];
  reservations: Reservation[];
  fines: Fine[];
  _count: {
    transactions: number;
    reservations: number;
    fines: number;
  };
  createdAt: string;
  updatedAt: string;
}

// Users API
export const usersApi = {
  getAll: async (params?: {
    search?: string;
    role?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<PaginatedResponse<Member>> => {
    const searchParams = new URLSearchParams();
    if (params?.search) searchParams.set("search", params.search);
    if (params?.role) searchParams.set("role", params.role);
    if (params?.status) searchParams.set("status", params.status);
    if (params?.limit) searchParams.set("limit", String(params.limit));
    if (params?.offset) searchParams.set("offset", String(params.offset));

    return fetchApi<PaginatedResponse<Member>>(
      `/api/users?${searchParams.toString()}`
    );
  },

  getById: async (id: string): Promise<MemberDetails> => {
    return fetchApi<MemberDetails>(`/api/users/${id}`);
  },

  update: async (
    id: string,
    data: {
      name?: string;
      memberId?: string | null;
      role?: string;
      status?: string;
      maxItems?: number;
    }
  ): Promise<Member> => {
    return fetchApi<Member>(`/api/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },
};

// Notification type
export interface Notification {
  id: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  userId: string;
}

export interface NotificationsResponse {
  data: Notification[];
  unreadCount: number;
  pagination: {
    total: number;
    limit: number;
    offset: number;
  };
}

// Notifications API
export const notificationsApi = {
  getAll: async (params?: {
    limit?: number;
    offset?: number;
    unreadOnly?: boolean;
  }): Promise<NotificationsResponse> => {
    const searchParams = new URLSearchParams();
    if (params?.limit) searchParams.set("limit", String(params.limit));
    if (params?.offset) searchParams.set("offset", String(params.offset));
    if (params?.unreadOnly) searchParams.set("unreadOnly", "true");

    return fetchApi<NotificationsResponse>(
      `/api/notifications?${searchParams.toString()}`
    );
  },

  markAsRead: async (id: string): Promise<Notification> => {
    return fetchApi<Notification>(`/api/notifications/${id}`, {
      method: "PATCH",
    });
  },

  markAllAsRead: async (): Promise<{ success: boolean }> => {
    return fetchApi<{ success: boolean }>("/api/notifications", {
      method: "PATCH",
    });
  },

  delete: async (id: string): Promise<void> => {
    return fetchApi<void>(`/api/notifications/${id}`, {
      method: "DELETE",
    });
  },
};
