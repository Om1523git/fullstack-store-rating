INSERT INTO users (email, password_hash, first_name, last_name, role) VALUES
('admin@example.com', '$2b$10$example_hash', 'System', 'Administrator', 'admin');

INSERT INTO users (email, password_hash, first_name, last_name, role) VALUES
('owner1@example.com', '$2b$10$example_hash', 'John', 'Smith', 'store_owner'),
('owner2@example.com', '$2b$10$example_hash', 'Jane', 'Doe', 'store_owner'),
('owner3@example.com', '$2b$10$example_hash', 'Mike', 'Johnson', 'store_owner');

INSERT INTO users (email, password_hash, first_name, last_name, role) VALUES
('user1@example.com', '$2b$10$example_hash', 'Alice', 'Wilson', 'normal_user'),
('user2@example.com', '$2b$10$example_hash', 'Bob', 'Brown', 'normal_user'),
('user3@example.com', '$2b$10$example_hash', 'Carol', 'Davis', 'normal_user');


INSERT INTO stores (name, description, address, phone, email, website, owner_id) VALUES
('Tech Paradise', 'Your one-stop shop for all technology needs', '123 Tech Street, Silicon Valley, CA', '555-0101', 'info@techparadise.com', 'https://techparadise.com', 2),
('Green Grocers', 'Fresh organic produce and healthy foods', '456 Green Ave, Portland, OR', '555-0102', 'hello@greengrocers.com', 'https://greengrocers.com', 3),
('Fashion Forward', 'Trendy clothing and accessories', '789 Style Blvd, New York, NY', '555-0103', 'contact@fashionforward.com', 'https://fashionforward.com', 4),
('Book Haven', 'Rare and popular books for all ages', '321 Library Lane, Boston, MA', '555-0104', 'books@bookhaven.com', 'https://bookhaven.com', 2),
('Coffee Corner', 'Artisan coffee and cozy atmosphere', '654 Brew Street, Seattle, WA', '555-0105', 'info@coffeecorner.com', 'https://coffeecorner.com', 3);

INSERT INTO ratings (user_id, store_id, rating, comment) VALUES
(5, 1, 5, 'Excellent service and great product selection!'),
(6, 1, 4, 'Good store, but could improve checkout speed.'),
(7, 1, 5, 'Love shopping here, always find what I need.'),
(5, 2, 4, 'Fresh produce, but prices are a bit high.'),
(6, 2, 5, 'Best organic vegetables in town!'),
(7, 3, 3, 'Nice clothes but limited size options.'),
(5, 3, 4, 'Great fashion selection and helpful staff.'),
(6, 4, 5, 'Amazing book collection, found rare titles here.'),
(7, 5, 4, 'Great coffee, cozy atmosphere for reading.');
