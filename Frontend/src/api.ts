import { API_URL } from './config';
import { User, Inventory, Category, Item, DashboardStats, ItemCreate, ItemUpdate } from './types';

const TOKEN_KEY = 'inventrack_token';

function getAuthHeader(): { Authorization: string } | {} {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}

function handleUnauthorized() {
  localStorage.removeItem(TOKEN_KEY);
  window.location.href = '/login';
}

async function apiCall<T>(
  endpoint: string,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
  body?: unknown
): Promise<T> {
  const url = `${API_URL}${endpoint}`;
  const options: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader(),
    },
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url, options);

  if (response.status === 401) {
    handleUnauthorized();
    throw new Error('Unauthorized');
  }

  const data = await response.json();

  if (!response.ok) {
    const error = new Error(data.detail || `HTTP ${response.status}`);
    (error as any).detail = data.detail;
    throw error;
  }

  return data;
}

// Auth functions
export async function register(
  email: string,
  password: string,
  name?: string
): Promise<{ access_token: string; token_type: string }> {
  const response = await apiCall<{ access_token: string; token_type: string }>(
    '/auth/register',
    'POST',
    { email, password, name }
  );
  return response;
}

export async function login(
  email: string,
  password: string
): Promise<{ access_token: string; token_type: string }> {
  const response = await apiCall<{ access_token: string; token_type: string }>(
    '/auth/login',
    'POST',
    { email, password }
  );
  return response;
}

export function storeToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

// User functions
export async function getMe(): Promise<User> {
  return apiCall<User>('/auth/me', 'GET');
}

// Dashboard functions
export async function getDashboardStats(): Promise<DashboardStats> {
  return apiCall<DashboardStats>('/dashboard/stats', 'GET');
}

// Inventory functions
export async function getInventories(): Promise<Inventory[]> {
  return apiCall<Inventory[]>('/inventories', 'GET');
}

export async function getInventory(id: string): Promise<Inventory> {
  return apiCall<Inventory>(`/inventories/${id}`, 'GET');
}

export async function createInventory(
  name: string,
  description?: string
): Promise<Inventory> {
  return apiCall<Inventory>('/inventories', 'POST', { name, description });
}

export async function updateInventory(
  id: string,
  name: string,
  description?: string
): Promise<Inventory> {
  return apiCall<Inventory>(`/inventories/${id}`, 'PUT', { name, description });
}

export async function deleteInventory(id: string): Promise<void> {
  await apiCall<void>(`/inventories/${id}`, 'DELETE');
}

// Category functions
export async function getCategories(invId: string): Promise<Category[]> {
  return apiCall<Category[]>(`/inventories/${invId}/categories`, 'GET');
}

export async function createCategory(
  invId: string,
  name: string,
  description?: string
): Promise<Category> {
  return apiCall<Category>(`/inventories/${invId}/categories`, 'POST', {
    name,
    description,
  });
}

export async function updateCategory(
  invId: string,
  catId: string,
  name: string,
  description?: string
): Promise<Category> {
  return apiCall<Category>(
    `/inventories/${invId}/categories/${catId}`,
    'PUT',
    { name, description }
  );
}

export async function deleteCategory(invId: string, catId: string): Promise<void> {
  await apiCall<void>(`/inventories/${invId}/categories/${catId}`, 'DELETE');
}

// Item functions
export async function getItems(params?: {
  cat_id?: string;
  inv_id?: string;
}): Promise<Item[]> {
  let endpoint = '/items';
  if (params) {
    const queryParams = new URLSearchParams();
    if (params.cat_id) queryParams.append('cat_id', params.cat_id);
    if (params.inv_id) queryParams.append('inv_id', params.inv_id);
    if (queryParams.toString()) {
      endpoint += `?${queryParams.toString()}`;
    }
  }
  return apiCall<Item[]>(endpoint, 'GET');
}

export async function createItem(data: ItemCreate): Promise<Item> {
  return apiCall<Item>('/items', 'POST', data);
}

export async function updateItem(id: string, data: ItemUpdate): Promise<Item> {
  return apiCall<Item>(`/items/${id}`, 'PUT', data);
}

export async function deleteItem(id: string): Promise<void> {
  await apiCall<void>(`/items/${id}`, 'DELETE');
}
