CREATE TABLE deliveries (
  delivery_id VARCHAR(50) PRIMARY KEY,
  status VARCHAR(50),
  updated_at DATETIME
);

CREATE TABLE delivery_events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  delivery_id VARCHAR(50),
  status VARCHAR(50),
  UNIQUE KEY unique_delivery_status (delivery_id, status)
);

CREATE TABLE failed_notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  delivery_id VARCHAR(50),
  client_id VARCHAR(50),
  attempted_at DATETIME,
  failure_reason TEXT
);