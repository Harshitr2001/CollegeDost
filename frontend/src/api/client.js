import axios from 'axios';

const TOKEN_KEY = 'token';
const baseURL = import.meta.env.VITE_API_URL || '/api';

export const client = axios.create({ baseURL });

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const saveToken = token => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

let handleUnauthorized = () => {};
export const onUnauthorized = handler => {
  handleUnauthorized = handler;
};

client.interceptors.request.use(request => {
  const token = getToken();
  if (token) request.headers.Authorization = `Bearer ${token}`;
  return request;
});

client.interceptors.response.use(
  response => response.data,
  error => {
    const sentToken = Boolean(error.config?.headers?.Authorization);
    if (error.response?.status === 401 && sentToken) {
      clearToken();
      handleUnauthorized();
    }
    const message =
      error.response?.data?.message ??
      'The server could not be reached. Please try again.';
    return Promise.reject(new Error(message, { cause: error }));
  }
);

/** Files stored by a local API have relative addresses. Hosted files pass through unchanged. */
export const mediaUrl = url =>
  url && new URL(url, new URL(baseURL, window.location.origin)).href;

/** Builds a form that can carry a file. Empty values are left out. */
export const toFormData = fields => {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) {
    if (value) data.append(name, value);
  }
  return data;
};
