import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// The server root (no trailing /api) — this is where uploaded images are served from.
export const SERVER_URL = API_URL.replace(/\/api\/?$/, '');

// A self-contained placeholder (no network request, no third-party service).
// Used whenever a product has no image or its image fails to load.
const buildPlaceholder = (label = 'GymGear') => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
    <rect width="400" height="300" fill="#6366f1"/>
    <text x="50%" y="50%" fill="#ffffff" font-family="Inter, Arial, sans-serif" font-size="28" font-weight="700" text-anchor="middle" dominant-baseline="middle">${label}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const PLACEHOLDER_IMAGE = buildPlaceholder();

// Product images are stored in the DB as relative paths like "/uploads/abc.jpg".
// Turn that into a full URL against the backend so <img> tags can actually load it.
// Falls back to a local placeholder when there's no image at all.
export const getImageUrl = (path) => {
  if (!path) {
    return PLACEHOLDER_IMAGE;
  }
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('blob:') || path.startsWith('data:')) {
    return path;
  }
  return `${SERVER_URL}${path.startsWith('/') ? path : `/${path}`}`;
};

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;