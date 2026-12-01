import axios from 'axios';

const isServer = typeof window === 'undefined';

export const apiBaseUrl = isServer
  ? `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/v1`
  : '/api/v1';

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 12000,
});
