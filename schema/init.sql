
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    stock_quantity INT NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
    image_url VARCHAR(512),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO products (name, description, price, inventory)
VALUES 
('ShopGo Performance Hoodie', 'Breathable, lightweight athletic hoodie perfect for developers.', 49.99, 50),
('Mechanical Keyboard (Blue Switches)', 'Tactile, clicky, and responsive for crushing code blocks.', 89.99, 20),
('Ultra-Wide Monitor 34"', 'See your frontend, backend, and terminal layouts seamlessly.', 349.99, 10)
ON CONFLICT DO NOTHING;