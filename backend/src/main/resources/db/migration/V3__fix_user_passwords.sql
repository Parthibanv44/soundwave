-- =====================================================
-- SoundWave Password Fix V3
-- Flyway Migration: V3__fix_user_passwords.sql
-- Updates seed user passwords to correct BCrypt hashes
-- Admin@123 for admin@soundwave.com
-- User@123  for user@soundwave.com and alice@example.com
-- =====================================================

UPDATE users
SET password = '$2a$12$rUSKp6MpUxiYezaJnRdFUu4TFllJcUUjFFc99ghunY3ANEodb8gF6'
WHERE email = 'admin@soundwave.com';

UPDATE users
SET password = '$2a$12$bZ7bgDRMGDJPofs2C4MPZuz1ieMR0W4w9uWt8c4RLB4zgbzOUFjci'
WHERE email IN ('user@soundwave.com', 'alice@example.com');
