import axios from 'axios';

// Adapte le port si ton backend n'est pas sur le 3000
const API_URL = 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Injection automatique du token
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export default api;

// Types partagés
export interface User {
  id: number;
  nom: string;
  email: string;
  role: 'agent' | 'citoyen';
}

export interface Signalement {
  id: number;
  type_infraction: string;
  description: string;
  statut: string;
  latitude: number;
  longitude: number;
  created_at?: string;
}