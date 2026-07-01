CREATE DATABASE IF NOT EXISTS rrnagar_map;
USE rrnagar_map;

-- PLACES TABLE
CREATE TABLE places (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(80),
  address VARCHAR(255),
  lat DOUBLE,
  lng DOUBLE,
  opening_hours VARCHAR(255),
  avg_rating DECIMAL(2,1) DEFAULT 0,
  rating_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- RATINGS TABLE
CREATE TABLE ratings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  place_id INT,
  rating INT CHECK (rating BETWEEN 1 AND 5),
  review TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (place_id) REFERENCES places(id)
);

-- CROWD REPORT TABLE
CREATE TABLE crowd_reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  place_id INT,
  level ENUM('low','medium','high') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (place_id) REFERENCES places(id)
);
