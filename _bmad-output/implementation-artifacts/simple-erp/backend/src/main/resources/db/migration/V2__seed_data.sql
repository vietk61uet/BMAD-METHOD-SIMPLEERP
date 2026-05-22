-- Seed roles
INSERT INTO roles (name, description) VALUES
('ADMIN', 'Full system access'),
('MANAGER', 'Can manage employees and products'),
('VIEWER', 'Read-only access');

-- Seed admin user (password: admin123)
-- Note: In production, use proper password hashing
INSERT INTO users (username, email, password_hash, first_name, last_name, is_active)
VALUES ('admin', 'admin@simpleerp.com', '$2a$12$.4oOyByk1lwt3Nbg88SQ8e5z9YKd/uUisT0VuJuDOjNhTXrHL7wte', 'System', 'Administrator', true);

-- Assign ADMIN role to admin user
INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u, roles r
WHERE u.username = 'admin' AND r.name = 'ADMIN';

-- Seed sample departments
INSERT INTO departments (name, description) VALUES
('Engineering', 'Software development and IT'),
('Sales', 'Sales and marketing team'),
('HR', 'Human resources department'),
('Operations', 'Operations and logistics');

-- Seed sample categories
INSERT INTO categories (name, description) VALUES
('Electronics', 'Electronic devices and components'),
('Office Supplies', 'General office supplies'),
('Furniture', 'Office furniture and fixtures'),
('Software', 'Software licenses and subscriptions');
