import axios from 'axios';

// Instancia apuntando directo a FastAPI
export const apiClient = axios.create({
    baseURL: import.meta.env.VITE_FASTAPI_URL || 'http://localhost:8000/api/v1', //TODO: Replace with actual FastAPI URL
});