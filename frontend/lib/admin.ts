import axios from 'axios';
import { getToken } from './auth';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const getAuthHeaders = () => ({
  headers: { Authorization: `Bearer ${getToken()}` },
});

export const getDashboardStats = async () => {
  const response = await axios.get(`${API_URL}/admin/stats`, getAuthHeaders());
  return response.data;
};

export const getPendingLawyers = async () => {
  const response = await axios.get(`${API_URL}/admin/lawyers/pending`, getAuthHeaders());
  return response.data;
};

export const getAllLawyers = async () => {
  const response = await axios.get(`${API_URL}/admin/lawyers`, getAuthHeaders());
  return response.data;
};

export const approveLawyer = async (id: number) => {
  const response = await axios.patch(
    `${API_URL}/admin/lawyers/${id}/approve`,
    {},
    getAuthHeaders()
  );
  return response.data;
};

export const rejectLawyer = async (id: number, reason: string) => {
  const response = await axios.patch(
    `${API_URL}/admin/lawyers/${id}/reject`,
    { reason },
    getAuthHeaders()
  );
  return response.data;
};
