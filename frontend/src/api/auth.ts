import client from './client';
import type { ApiResponse, AuthResponse, User } from '../types';

export async function register(data: { name: string; email: string; password: string }) {
  const res = await client.post<ApiResponse<AuthResponse>>('/auth/register', data);
  return res.data.data!;
}

export async function login(data: { email: string; password: string }) {
  const res = await client.post<ApiResponse<AuthResponse>>('/auth/login', data);
  return res.data.data!;
}

export async function getMe() {
  const res = await client.get<ApiResponse<User>>('/auth/me');
  return res.data.data!;
}
