import axios from 'axios';

// Base URL comes from the environment — no hardcoded URLs.
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${API_URL}/api`,
});

/**
 * Resolve a stored relative photo path (e.g. "/uploads/abc.png") to an
 * absolute URL the browser can load.
 */
export const resolvePhotoUrl = (photoPath) =>
  photoPath ? `${API_URL}${photoPath}` : '';

export default api;
