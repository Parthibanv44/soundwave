-- =====================================================
-- SoundWave Seed Data V2
-- Flyway Migration: V2__seed_data.sql
-- =====================================================

-- Passwords (BCrypt hash of "Admin@123" and "User@123")
INSERT INTO users (email, username, password, role, avatar_url)
VALUES ('admin@soundwave.com', 'Admin', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/Lewc.5ZrNDH7pTGdm', 'ADMIN',
        'https://api.dicebear.com/7.x/avataaars/svg?seed=admin'),
       ('user@soundwave.com', 'Music Lover', '$2a$12$92dJCOKwuVPFHqH0T8p.heYNIWh7UO2oMpL9gHJZ9XLH./8y3dAaG', 'USER',
        'https://api.dicebear.com/7.x/avataaars/svg?seed=user'),
       ('alice@example.com', 'Alice', '$2a$12$92dJCOKwuVPFHqH0T8p.heYNIWh7UO2oMpL9gHJZ9XLH./8y3dAaG', 'USER',
        'https://api.dicebear.com/7.x/avataaars/svg?seed=alice');

-- Artists
INSERT INTO artists (name, bio, image_url, verified)
VALUES ('The Weeknd',
        'Abel Tesfaye, known professionally as The Weeknd, is a Canadian singer, songwriter, and record producer.',
        'https://i.scdn.co/image/ab6761610000e5eb214f3cf1cbe7139c1e26ffbb', TRUE),
       ('Dua Lipa',
        'Dua Lipa is an English-Albanian singer and songwriter. After working as a model, she signed with a major label.',
        'https://i.scdn.co/image/ab6761610000e5ebb4d6b2b2b2f1e26ffbb', TRUE),
       ('Arctic Monkeys',
        'Arctic Monkeys are an English rock band formed in Sheffield in 2002. They are one of the most acclaimed bands.',
        'https://i.scdn.co/image/ab6761610000e5eb7da39dea0a72f581535fb11f', TRUE),
       ('Billie Eilish',
        'Billie Eilish Pirate Baird O''Connell is an American singer and songwriter.',
        'https://i.scdn.co/image/ab6761610000e5ebb4d6b2b21e26ffbb', TRUE),
       ('Ed Sheeran',
        'Edward Christopher Sheeran MBE is an English singer-songwriter.',
        'https://i.scdn.co/image/ab6761610000e5eb3abba21e26ffbb', TRUE);

-- Albums
INSERT INTO albums (title, artist_id, cover_url, release_date, album_type)
VALUES ('Starboy', 1, 'https://i.scdn.co/image/ab67616d0000b273a048415db06a5b6fa7ec4e1a', '2016-11-25', 'ALBUM'),
       ('After Hours', 1, 'https://i.scdn.co/image/ab67616d0000b2738863bc11d2aa12b54f5aeb35', '2020-03-20', 'ALBUM'),
       ('Future Nostalgia', 2, 'https://i.scdn.co/image/ab67616d0000b27319e1e450dc1a97cbc5f73bc9', '2020-03-27', 'ALBUM'),
       ('AM', 3, 'https://i.scdn.co/image/ab67616d0000b273b63f9f5af5dc5f50d8a28e5b', '2013-09-09', 'ALBUM'),
       ('Happier Than Ever', 4, 'https://i.scdn.co/image/ab67616d0000b2732a038d3bf875d23e4aeaa84e', '2021-07-30', 'ALBUM'),
       ('Divide', 5, 'https://i.scdn.co/image/ab67616d0000b273ba5db46f4b838ef6027e6f96', '2017-03-03', 'ALBUM');

-- Songs
INSERT INTO songs (title, artist_id, album_id, duration_secs, file_path, cover_url, genre, play_count)
VALUES
-- The Weeknd - Starboy album
('Starboy', 1, 1, 230, '/audio/starboy.mp3', 'https://i.scdn.co/image/ab67616d0000b273a048415db06a5b6fa7ec4e1a','Pop', 9500000),
('Die For You', 1, 1, 260, '/audio/die-for-you.mp3', 'https://i.scdn.co/image/ab67616d0000b273a048415db06a5b6fa7ec4e1a','R&B', 8200000),
-- The Weeknd - After Hours album
('Blinding Lights', 1, 2, 200, '/audio/blinding-lights.mp3', 'https://i.scdn.co/image/ab67616d0000b2738863bc11d2aa12b54f5aeb35','Synth-Pop', 15000000),
('Save Your Tears', 1, 2, 215, '/audio/save-your-tears.mp3', 'https://i.scdn.co/image/ab67616d0000b2738863bc11d2aa12b54f5aeb35','Pop', 11000000),
-- Dua Lipa - Future Nostalgia
('Levitating', 2, 3, 203, '/audio/levitating.mp3', 'https://i.scdn.co/image/ab67616d0000b27319e1e450dc1a97cbc5f73bc9','Dance-Pop', 13000000),
('Don''t Start Now', 2, 3, 183, '/audio/dont-start-now.mp3', 'https://i.scdn.co/image/ab67616d0000b27319e1e450dc1a97cbc5f73bc9','Nu-Disco', 12000000),
('Physical', 2, 3, 193, '/audio/physical.mp3', 'https://i.scdn.co/image/ab67616d0000b27319e1e450dc1a97cbc5f73bc9','Pop', 8500000),
-- Arctic Monkeys - AM
('Do I Wanna Know?', 3, 4, 272, '/audio/do-i-wanna-know.mp3', 'https://i.scdn.co/image/ab67616d0000b273b63f9f5af5dc5f50d8a28e5b','Indie Rock', 14000000),
('R U Mine?', 3, 4, 201, '/audio/ru-mine.mp3', 'https://i.scdn.co/image/ab67616d0000b273b63f9f5af5dc5f50d8a28e5b','Indie Rock', 11000000),
('Why''d You Only Call Me When You''re High?', 3, 4, 163, '/audio/why-call-me.mp3', 'https://i.scdn.co/image/ab67616d0000b273b63f9f5af5dc5f50d8a28e5b','Indie Rock', 9000000),
-- Billie Eilish - Happier Than Ever
('Happier Than Ever', 4, 5, 298, '/audio/happier-than-ever.mp3', 'https://i.scdn.co/image/ab67616d0000b2732a038d3bf875d23e4aeaa84e','Alt-Pop', 10000000),
('NDA', 4, 5, 211, '/audio/nda.mp3', 'https://i.scdn.co/image/ab67616d0000b2732a038d3bf875d23e4aeaa84e','Alt-Pop', 7500000),
-- Ed Sheeran - Divide
('Shape of You', 5, 6, 233, '/audio/shape-of-you.mp3', 'https://i.scdn.co/image/ab67616d0000b273ba5db46f4b838ef6027e6f96','Pop', 20000000),
('Perfect', 5, 6, 263, '/audio/perfect.mp3', 'https://i.scdn.co/image/ab67616d0000b273ba5db46f4b838ef6027e6f96','Pop', 16000000),
('Castle on the Hill', 5, 6, 261, '/audio/castle-on-the-hill.mp3', 'https://i.scdn.co/image/ab67616d0000b273ba5db46f4b838ef6027e6f96','Pop Rock', 9500000);

-- Sample playlists (owned by user@soundwave.com = id 2)
INSERT INTO playlists (name, description, owner_id, is_public, cover_url)
VALUES ('My Favorites', 'All my favorite songs in one place!', 2, TRUE,
        'https://misc.scdn.co/liked-songs/liked-songs-300.png'),
       ('Chill Vibes', 'Perfect for relaxing and unwinding', 2, TRUE,
        'https://i.scdn.co/image/ab67616d0000b273chill'),
       ('Workout Mix', 'High energy songs for the gym', 2, FALSE,
        'https://i.scdn.co/image/ab67616d0000b273workout');

-- Add songs to playlists
INSERT INTO playlist_songs (playlist_id, song_id, position)
VALUES (1, 3, 1), (1, 5, 2), (1, 8, 3), (1, 13, 4), (1, 14, 5),
       (2, 4, 1), (2, 14, 2), (2, 11, 3),
       (3, 3, 1), (3, 5, 2), (3, 8, 3), (3, 9, 4);

-- Liked songs for user 2
INSERT INTO liked_songs (user_id, song_id)
VALUES (2, 3), (2, 5), (2, 8), (2, 13), (2, 14);

-- Play history for user 2
INSERT INTO play_history (user_id, song_id, played_at)
VALUES (2, 3, NOW() - INTERVAL 1 HOUR),
       (2, 5, NOW() - INTERVAL 2 HOUR),
       (2, 8, NOW() - INTERVAL 3 HOUR),
       (2, 13, NOW() - INTERVAL 1 DAY),
       (2, 14, NOW() - INTERVAL 2 DAY);
