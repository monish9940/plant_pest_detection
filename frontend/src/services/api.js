import axios from 'axios';

const API = axios.create({
  baseURL: 'http://127.0.0.1:5001', // Direct backend URL to ensure correct routing
  timeout: 30000 // 30 seconds timeout
});

// Automatically inject JWT token from localStorage into Bearer auth headers
API.interceptors.request.use(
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

// Response error handler interceptor
API.interceptors.response.use(
  (response) => response,
  (error) => {
    // If unauthorized (token expired/invalid), wipe local details
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login' && window.location.pathname !== '/' && window.location.pathname !== '/register') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default API;

// Pest endpoints
export const identifyPest = (formData) => API.post('/api/pest/identify', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const getPestHistory = () => API.get('/api/pest/history');

// Weather endpoints
export const getWeatherRisk = (lat, lon) => API.get(`/api/weather/risk?lat=${lat}&lon=${lon}`);
export const getCurrentWeather = (lat, lon) => API.get(`/api/weather/current?lat=${lat}&lon=${lon}`);

// Forecast endpoints
export const forecastSpread = (data) => API.post('/api/forecast/spread', data);
export const getForecastHistory = () => API.get('/api/forecast/history');

// Treatment endpoints
export const recommendTreatment = (data) => API.post('/api/treatment/recommend', data);
export const getTreatmentHistory = () => API.get('/api/treatment/history');

// Fertilizer endpoints
export const recommendFertilizer = (data) => API.post('/api/fertilizer/recommend', data);

// Quantum endpoints
export const getQuantumVisualization = (scanId) => API.get(`/api/quantum/visualize/${scanId}`);
export const getQuantumResults = () => API.get('/api/quantum/results');

// Voice endpoints
export const voiceChat = (data) => API.post('/api/voice/chat', data);
export const getVoiceSessions = () => API.get('/api/voice/sessions');
