// In dev, Vite proxies /api to localhost:8000, so leave this empty.
// In production, set VITE_API_URL to your deployed backend's URL,
// e.g. VITE_API_URL=https://your-backend.onrender.com
export const API_BASE = import.meta.env.VITE_API_URL || ''
