// Server API client
// 优先走服务端 API，失败时 fallback 到 IndexedDB

const API_BASE = import.meta.env.VITE_API_URL || '';

// Token 管理
let _token: string | null = null;

export function setToken(token: string | null) {
  _token = token;
  if (token) localStorage.setItem('erp_token', token);
  else localStorage.removeItem('erp_token');
}

export function getToken(): string | null {
  if (!_token) {
    _token = localStorage.getItem('erp_token');
  }
  return _token;
}

function authHeaders(): Record<string, string> {
  const token = getToken();
  return token ? { 'Authorization': `Bearer ${token}` } : {};
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(),
      ...(options.headers || {}),
    },
  });
  if (res.status === 401) {
    // Token 过期，清除
    setToken(null);
    throw new Error('登录已过期，请重新登录');
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || `请求失败 ${res.status}`);
  }
  // 204 No Content
  if (res.status === 204) return undefined as T;
  return res.json();
}

// ==================== 认证 ====================

export async function login(username: string, password: string): Promise<{ access_token: string; user: any }> {
  const result = await request<{ access_token: string; user: any }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  setToken(result.access_token);
  return result;
}

export function logout() {
  setToken(null);
}

// ==================== 通用 CRUD ====================

export async function apiGetAll<T = any>(storeName: string): Promise<T[]> {
  const encoded = encodeURIComponent(storeName);
  return request<T[]>(`/api/crud/${encoded}`);
}

export async function apiCreate<T = any>(storeName: string, data: Partial<T>): Promise<T> {
  const encoded = encodeURIComponent(storeName);
  return request<T>(`/api/crud/${encoded}`, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function apiUpdate<T = any>(storeName: string, id: string, data: Partial<T>): Promise<T> {
  const encoded = encodeURIComponent(storeName);
  return request<T>(`/api/crud/${encoded}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function apiDelete(storeName: string, id: string): Promise<void> {
  const encoded = encodeURIComponent(storeName);
  return request<void>(`/api/crud/${encoded}/${id}`, {
    method: 'DELETE',
  });
}

// ==================== 检测服务器是否可用 ====================

let _serverAvailable: boolean | null = null;
let _lastCheck = 0;

export async function isServerAvailable(): Promise<boolean> {
  const now = Date.now();
  // 每 30 秒重新检测一次
  if (_serverAvailable !== null && now - _lastCheck < 30000) {
    return _serverAvailable;
  }
  try {
    const res = await fetch(`/api/erp/contacts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: '__health_check__', password: '' }),
      signal: AbortSignal.timeout(3000),
    });
    // 401 = 服务在线（只是认证失败）
    _serverAvailable = res.ok || res.status === 401 || res.status === 400 || res.status === 404;
  } catch {
    _serverAvailable = false;
  }
  _lastCheck = now;
  return _serverAvailable;
}
