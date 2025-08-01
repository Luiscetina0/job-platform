import type { AxiosRequestConfig } from 'axios';

import axios from 'axios';

// ----------------------------------------------------------------------

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BACKEND_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject((error.response && error.response.data) || 'Something went wrong!')
);

export default api;

export const fetcher = async <T>(args: string | [string, AxiosRequestConfig]): Promise<T> => {
  try {
    const [url, config] = Array.isArray(args) ? args : [args];

    const res = await api(url, { ...config });

    return res.data as T;
  } catch (error) {
    console.error('Failed to fetch:', error);
    throw error;
  }
};