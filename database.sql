-- SQL Script for La vache Laamirat Database

-- Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL UNIQUE,
    role VARCHAR(20) DEFAULT 'client'
);

-- Services Table
CREATE TABLE services (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    duration_minutes INT NOT NULL
);

-- Bookings Table
CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id),
    service_id INT REFERENCES services(id),
    booking_date DATE NOT NULL,
    time_slot VARCHAR(10) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_booking UNIQUE(booking_date, time_slot)
);

-- Indexes for performance
CREATE INDEX idx_booking_date ON bookings(booking_date);
CREATE INDEX idx_user_phone ON users(phone);

-- Initial Data
INSERT INTO services (name, description, price, duration_minutes) VALUES
('غسل السيارات (Car Wash)', 'تنظيف شامل للهيكل والداخلية', 50.00, 45),
('غسل المحركات (Engine Wash)', 'تنظيف عميق للمحرك بأدوات متخصصة', 100.00, 60);
