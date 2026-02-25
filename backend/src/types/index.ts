export interface User {
  id: number;
  email: string;
  password: string;
  name: string;
  phone: string;
  role: 'client' | 'lawyer';
  created_at: Date;
}

export interface Lawyer {
  id: number;
  user_id: number;
  specialization: string[];
  bar_council_registration: string;
  experience_years: number;
  city: string;
  state: string;
  bio: string;
  rating: number;
  profile_image?: string;
  created_at: Date;
}

export interface LegalService {
  id: number;
  lawyer_id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  city: string;
  state: string;
  turnaround_time: string;
  created_at: Date;
}

export interface Order {
  id: number;
  client_id: number;
  service_id: number;
  lawyer_id: number;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  total_amount: number;
  payment_status: 'pending' | 'paid' | 'refunded';
  documents?: string[];
  created_at: Date;
  updated_at: Date;
}

export interface Review {
  id: number;
  order_id: number;
  client_id: number;
  lawyer_id: number;
  rating: number;
  comment: string;
  created_at: Date;
}
