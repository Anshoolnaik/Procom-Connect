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
  created_at: string;
}
