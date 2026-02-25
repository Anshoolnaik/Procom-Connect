export interface User {
  id: number;
  email: string;
  name: string;
  phone: string;
  role: 'client' | 'lawyer';
}

export interface Lawyer {
  id: number;
  user_id: number;
  name: string;
  email: string;
  phone: string;
  specialization: string[];
  bar_council_registration: string;
  experience_years: number;
  city: string;
  state: string;
  bio: string;
  rating: number;
  profile_image?: string;
}

export interface LegalService {
  id: number;
  lawyer_id: number;
  lawyer_name: string;
  lawyer_rating: number;
  title: string;
  description: string;
  category: string;
  price: number;
  city: string;
  state: string;
  turnaround_time: string;
}

export interface Order {
  id: number;
  client_id: number;
  service_id: number;
  lawyer_id: number;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  total_amount: number;
  payment_status: 'pending' | 'paid' | 'refunded';
  service_title?: string;
  lawyer_name?: string;
  lawyer_city?: string;
}

export interface CartItem {
  service: LegalService;
  quantity: number;
}
