import { apiFetch } from './client';
import { AuthResponse, SignupPayload, LoginPayload } from '../types';

export const signup = (payload: SignupPayload): Promise<AuthResponse> =>
  apiFetch<AuthResponse>('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const login = (payload: LoginPayload): Promise<AuthResponse> =>
  apiFetch<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

