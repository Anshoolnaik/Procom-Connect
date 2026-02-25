import { Request, Response } from 'express';

// Sample data for Indian states and cities
const INDIA_STATES = [
  { id: 'KA', name: 'Karnataka' },
  { id: 'MH', name: 'Maharashtra' },
  { id: 'DL', name: 'Delhi' },
  { id: 'TN', name: 'Tamil Nadu' },
  { id: 'UP', name: 'Uttar Pradesh' },
  { id: 'GJ', name: 'Gujarat' },
  { id: 'RJ', name: 'Rajasthan' },
  { id: 'WB', name: 'West Bengal' },
];

const INDIA_CITIES: { [key: string]: string[] } = {
  Karnataka: ['Bangalore', 'Mysore', 'Mangalore', 'Hubli', 'Belgaum'],
  Maharashtra: ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad'],
  Delhi: ['New Delhi', 'Central Delhi', 'South Delhi', 'North Delhi'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem'],
  'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Agra', 'Varanasi', 'Noida'],
  Gujarat: ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Gandhinagar'],
  Rajasthan: ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Ajmer'],
  'West Bengal': ['Kolkata', 'Howrah', 'Durgapur', 'Siliguri', 'Asansol'],
};

export const getStates = (req: Request, res: Response) => {
  res.json(INDIA_STATES);
};

export const getCities = (req: Request, res: Response) => {
  const { state } = req.params;
  const cities = INDIA_CITIES[state] || [];
  res.json(cities);
};
