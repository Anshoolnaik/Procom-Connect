-- Legal Advisory Platform Database Schema

-- Users table (both clients and lawyers)
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  role VARCHAR(20) CHECK (role IN ('client', 'lawyer')) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Lawyers profile table
CREATE TABLE lawyers (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  specialization TEXT[] NOT NULL,
  bar_council_registration VARCHAR(100) UNIQUE NOT NULL,
  experience_years INTEGER NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  bio TEXT,
  rating DECIMAL(3, 2) DEFAULT 0.00,
  profile_image VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Legal services table
CREATE TABLE legal_services (
  id SERIAL PRIMARY KEY,
  lawyer_id INTEGER REFERENCES lawyers(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(100) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  turnaround_time VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Orders table
CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  client_id INTEGER REFERENCES users(id),
  service_id INTEGER REFERENCES legal_services(id),
  lawyer_id INTEGER REFERENCES lawyers(id),
  status VARCHAR(20) CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')) DEFAULT 'pending',
  total_amount DECIMAL(10, 2) NOT NULL,
  payment_status VARCHAR(20) CHECK (payment_status IN ('pending', 'paid', 'refunded')) DEFAULT 'pending',
  documents TEXT[],
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Reviews table
CREATE TABLE reviews (
  id SERIAL PRIMARY KEY,
  order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
  client_id INTEGER REFERENCES users(id),
  lawyer_id INTEGER REFERENCES lawyers(id),
  rating INTEGER CHECK (rating >= 1 AND rating <= 5) NOT NULL,
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_lawyers_location ON lawyers(city, state);
CREATE INDEX idx_services_location ON legal_services(city, state);
CREATE INDEX idx_services_category ON legal_services(category);
CREATE INDEX idx_orders_client ON orders(client_id);
CREATE INDEX idx_orders_lawyer ON orders(lawyer_id);
CREATE INDEX idx_reviews_lawyer ON reviews(lawyer_id);

-- Sample data for testing
INSERT INTO users (email, password, name, phone, role) VALUES
('lawyer1@example.com', 'hashed_password', 'Rajesh Kumar', '+91-9876543210', 'lawyer'),
('lawyer2@example.com', 'hashed_password', 'Priya Sharma', '+91-9876543211', 'lawyer'),
('lawyer3@example.com', 'hashed_password', 'Amit Patel', '+91-9876543212', 'lawyer'),
('client1@example.com', 'hashed_password', 'Suresh Reddy', '+91-9876543213', 'client');

INSERT INTO lawyers (user_id, specialization, bar_council_registration, experience_years, city, state, bio, rating, profile_image) VALUES
(1, ARRAY['Property Law', 'Civil Law'], 'KA/12345/2015', 8, 'Bangalore', 'Karnataka', 'Experienced property lawyer specializing in real estate transactions and disputes.', 4.5, 'https://via.placeholder.com/150'),
(2, ARRAY['Family Law', 'Divorce'], 'KA/23456/2018', 5, 'Bangalore', 'Karnataka', 'Compassionate family law expert with focus on divorce and custody cases.', 4.8, 'https://via.placeholder.com/150'),
(3, ARRAY['Corporate Law', 'Startup Legal'], 'MH/34567/2016', 7, 'Mumbai', 'Maharashtra', 'Helping startups and businesses with legal compliance and contracts.', 4.6, 'https://via.placeholder.com/150');

INSERT INTO legal_services (lawyer_id, title, description, category, price, city, state, turnaround_time) VALUES
(1, 'Property Registration', 'Complete property registration services including document verification and BBMP approval', 'Property Law', 15000.00, 'Bangalore', 'Karnataka', '7-10 days'),
(1, 'Rental Agreement Drafting', 'Professional rental agreement as per Karnataka Rent Control Act', 'Property Law', 2500.00, 'Bangalore', 'Karnataka', '2-3 days'),
(2, 'Divorce Consultation', 'Initial consultation and filing for mutual/contested divorce', 'Family Law', 5000.00, 'Bangalore', 'Karnataka', '1 day'),
(2, 'Child Custody Case', 'Legal representation for child custody matters', 'Family Law', 25000.00, 'Bangalore', 'Karnataka', '30-45 days'),
(3, 'Startup Registration', 'Complete startup registration including LLP/Pvt Ltd formation', 'Corporate Law', 12000.00, 'Mumbai', 'Maharashtra', '10-15 days'),
(3, 'Contract Review', 'Review and analysis of business contracts and agreements', 'Corporate Law', 3000.00, 'Mumbai', 'Maharashtra', '1-2 days');
