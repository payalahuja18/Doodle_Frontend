export interface TokenResponse {
  access: string;
  refresh: string;
}

export interface RefreshTokenResponse {
  access: string;
}

export interface AuthUser {
  username: string;
}

export type StreamStatus = 'idle' | 'loading' | 'streaming' | 'completed' | 'error';
