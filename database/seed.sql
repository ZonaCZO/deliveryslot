CREATE DATABASE IF NOT EXISTS deliveryslot
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE deliveryslot;

-- Test users
INSERT INTO users (email, password_hash, role)
VALUES
('carrier@test.com', 'scrypt$18a6a40618f65f584ca22521deb5ef02$12e0287c4e834e2efd0b6cf760d411a1fb48530160fe38d2c8501d679284d5110637080f65fe394cd3f0eb84b1899e9501c5f0d49274abe0cfb059f0fd64099d', 'carrier'),
('staff@test.com', 'scrypt$5c5efc147e5f1ecc24ca0a7d9024b5f1$fd53224415a1628ea0c59cb4be71cfa008df41446f9a49d94f577256a8c7ef58d173a9eca32c03a974342c52c6559fa5d92511fee017e9256ad59c545b3f1836', 'warehouse_staff');

-- Test delivery slots
INSERT INTO delivery_slots (start_time_utc, end_time_utc, status)
VALUES
('2026-12-03 08:00:00', '2026-12-03 09:00:00', 'open'),
('2026-12-03 09:00:00', '2026-12-03 10:00:00', 'open'),
('2026-12-03 10:00:00', '2026-12-03 11:00:00', 'open');
