import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Location APIs
export const getStates = async () => {
  const response = await api.get('/locations/states');
  return response.data;
};

export const getCities = async (state: string) => {
  const response = await api.get(`/locations/cities/${state}`);
  return response.data;
};

// Service APIs
export const getServices = async () => {
  const response = await api.get('/services');
  return response.data;
};

export const getServicesByLocation = async (city: string, state: string) => {
  const response = await api.get(`/services/location/${city}/${state}`);
  return response.data;
};

export const getServiceById = async (id: string) => {
  const response = await api.get(`/services/${id}`);
  return response.data;
};

export const getServicesByCategory = async (category: string) => {
  const response = await api.get(`/services/category/${category}`);
  return response.data;
};

export const getServiceCategories = async () => {
  const response = await api.get('/services/categories');
  return response.data;
};

// Lawyer APIs
export const getLawyers = async () => {
  const response = await api.get('/lawyers');
  return response.data;
};

export const getLawyersByLocation = async (city: string, state: string) => {
  const response = await api.get(`/lawyers/location/${city}/${state}`);
  return response.data;
};

export const getLawyerById = async (id: string) => {
  const response = await api.get(`/lawyers/${id}`);
  return response.data;
};

export const getSpecializations = async () => {
  const response = await api.get('/lawyers/specializations');
  return response.data;
};

// Order APIs
export const createOrder = async (orderData: any) => {
  const response = await api.post('/orders', orderData);
  return response.data;
};

export const getOrderById = async (id: string) => {
  const response = await api.get(`/orders/${id}`);
  return response.data;
};

export const updateOrderStatus = async (id: string, status: string) => {
  const response = await api.patch(`/orders/${id}/status`, { status });
  return response.data;
};

// Message APIs
export const sendMessage = async (messageData: any, file?: File) => {
  const token = localStorage.getItem('token');

  const formData = new FormData();
  formData.append('receiver_id', messageData.receiver_id);
  if (messageData.lawyer_id) {
    formData.append('lawyer_id', messageData.lawyer_id);
  }
  if (messageData.message) {
    formData.append('message', messageData.message);
  }
  if (file) {
    formData.append('file', file);
  }

  const response = await api.post('/messages', formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const getConversations = async () => {
  const token = localStorage.getItem('token');
  const response = await api.get('/messages/conversations', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export const getConversation = async (userId: string) => {
  const token = localStorage.getItem('token');
  const response = await api.get(`/messages/conversation/${userId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export const markMessagesAsRead = async (senderId: string) => {
  const token = localStorage.getItem('token');
  const response = await api.patch(`/messages/read/${senderId}`, {}, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export const getUnreadCount = async () => {
  const token = localStorage.getItem('token');
  const response = await api.get('/messages/unread-count', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

// Rating APIs
export const submitRating = async (ratingData: {
  lawyer_id: number;
  rating: number;
  comment?: string;
  order_id?: number;
}) => {
  const token = localStorage.getItem('token');
  const response = await api.post('/ratings', ratingData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export const getLawyerRatings = async (lawyerId: string) => {
  const response = await api.get(`/ratings/lawyer/${lawyerId}`);
  return response.data;
};

export const checkUserRating = async (lawyerId: string) => {
  const token = localStorage.getItem('token');
  const response = await api.get(`/ratings/check/${lawyerId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export default api;
