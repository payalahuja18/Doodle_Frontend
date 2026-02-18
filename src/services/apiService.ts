import axios, { AxiosError, type AxiosRequestConfig } from 'axios';
import type { TokenResponse, RefreshTokenResponse } from '../types';
import { REFRESH_TOKEN_KEY, API_TIMEOUT } from '../utils/constants';
import { API_BASE_URL } from '../config/env';

let accessToken: string | null = null;
let refreshPromise: Promise<string> | null = null;

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

function setRefreshToken(token: string | null): void {
  if (token) {
    localStorage.setItem(REFRESH_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  }
}

export async function signUp(username: string, email: string, password: string): Promise<TokenResponse> {
  // Backend may use /api/register/, /api/auth/register/, or /api/users/ - adjust if needed
  const response = await axios.post<TokenResponse>(
    `${API_BASE_URL}/api/register/`,
    { username, email, password },
    {
      timeout: API_TIMEOUT,
      headers: { 'Content-Type': 'application/json' },
    }
  );
  const data = response.data;
  accessToken = data.access;
  setRefreshToken(data.refresh);
  return data;
}

export async function login(username: string, password: string): Promise<TokenResponse> {
  const response = await axios.post<TokenResponse>(
    `${API_BASE_URL}/api/token/`,
    { username, password },
    {
      timeout: API_TIMEOUT,
      headers: { 'Content-Type': 'application/json' },
    }
  );
  const data = response.data;
  accessToken = data.access;
  setRefreshToken(data.refresh);
  return data;
}

export async function refreshAccessToken(): Promise<string> {
  if (refreshPromise) return refreshPromise;
  const refresh = getRefreshToken();
  if (!refresh) throw new Error('No refresh token');

  refreshPromise = axios
    .post<RefreshTokenResponse>(
      `${API_BASE_URL}/api/token/refresh/`,
      { refresh },
      { timeout: API_TIMEOUT, headers: { 'Content-Type': 'application/json' } }
    )
    .then((res: { data: RefreshTokenResponse }) => {
      accessToken = res.data.access;
      refreshPromise = null;
      return res.data.access;
    })
    .catch((err: unknown) => {
      refreshPromise = null;
      setRefreshToken(null);
      accessToken = null;
      throw err;
    });
  return refreshPromise;
}

export function logout(): void {
  accessToken = null;
  setRefreshToken(null);
  refreshPromise = null;
}

interface ApiCallOptions extends Omit<AxiosRequestConfig, 'baseURL'> {
  retryOn401?: boolean;
}

export async function apiCall<T>(
  config: ApiCallOptions & { method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'; url: string }
): Promise<T> {
  const { retryOn401 = true, ...axiosConfig } = config;
  const token = getAccessToken();

  const request = () =>
    axios.request<T>({
      ...axiosConfig,
      baseURL: API_BASE_URL,
      timeout: axiosConfig.timeout ?? API_TIMEOUT,
      headers: {
        ...axiosConfig.headers,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

  try {
    const response = await request();
    return response.data;
  } catch (err) {
    const axiosError = err as AxiosError<{ detail?: string }>;
    if (axiosError.response?.status === 401 && retryOn401) {
      try {
        const newToken = await refreshAccessToken();
        setAccessToken(newToken);
        const retryResponse = await axios.request<T>({
          ...axiosConfig,
          baseURL: API_BASE_URL,
          timeout: axiosConfig.timeout ?? API_TIMEOUT,
          headers: {
            ...axiosConfig.headers,
            Authorization: `Bearer ${newToken}`,
          },
        });
        return retryResponse.data;
      } catch {
        throw axiosError;
      }
    }
    throw err;
  }
}

export async function postStreaming(
  url: string,
  body: object,
  onChunk: (chunk: string) => void,
  signal?: AbortSignal
): Promise<void> {
  const controller = new AbortController();
  if (signal) {
    signal.addEventListener('abort', () => controller.abort());
  }

  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${url}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (err) {
    clearTimeout(timeoutId);
    if (err instanceof Error && err.name === 'AbortError') return;
    throw new Error('Network request failed');
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    let text = '';
    try {
      text = await response.text();
    } catch {
      text = `HTTP ${response.status}`;
    }
    throw new Error(text || `HTTP ${response.status}`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response body');

  const decoder = new TextDecoder();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      try {
        const chunk = decoder.decode(value, { stream: true });
        if (chunk) onChunk(chunk);
      } catch {
        break;
      }
    }
  } finally {
    reader.releaseLock();
  }
}
