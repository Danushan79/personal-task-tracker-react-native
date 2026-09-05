import { api } from '@/api/client';
import type {
  AuthResponse,
  AuthTokens,
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  LoginRequest,
  LogoutRequest,
  RefreshRequest,
  RegisterRequest,
  UpdateMeRequest,
  User,
} from '@/types/api';

export const authApi = {
  register: (body: RegisterRequest) => api.post<AuthResponse>('/auth/register', body, { skipAuth: true }),

  login: (body: LoginRequest) => api.post<AuthResponse>('/auth/login', body, { skipAuth: true }),

  refresh: (body: RefreshRequest) => api.post<AuthTokens>('/auth/refresh', body, { skipAuth: true }),

  logout: (body: LogoutRequest) => api.post<void>('/auth/logout', body),

  me: () => api.get<User>('/auth/me'),

  updateMe: (body: UpdateMeRequest) => api.patch<User>('/auth/me', body),

  forgotPassword: (body: ForgotPasswordRequest) =>
    api.post<ForgotPasswordResponse>('/auth/forgot-password', body, { skipAuth: true }),
};
