import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// Register Client
export const registerClient = async (data: any) => {
  const response = await axios.post(`${API_URL}/auth/register/client`, data);
  return response.data;
};

// Register Lawyer
export const registerLawyer = async (data: any) => {
  const response = await axios.post(`${API_URL}/auth/register/lawyer`, data);
  return response.data;
};

// Login
export const login = async (email: string, password: string, role: string) => {
  const response = await axios.post(`${API_URL}/auth/login`, { email, password, role });
  return response.data;
};

// Admin Login
export const adminLogin = async (email: string, password: string) => {
  const response = await axios.post(`${API_URL}/auth/admin/login`, { email, password });
  return response.data;
};

// Get current user
export const getCurrentUser = async (token: string) => {
  const response = await axios.get(`${API_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

// Token management
export const setToken = (token: string) => {
  localStorage.setItem('token', token);
};

export const getToken = () => {
  return localStorage.getItem('token');
};

export const removeToken = () => {
  localStorage.removeItem('token');
};

export const logout = () => {
  removeToken();
  localStorage.removeItem('user');
  window.location.href = '/login';
};
