-- =====================================================
-- SoundWave Database Schema V1
-- Flyway Migration: V1__create_schema.sql
-- =====================================================

CREATE TABLE IF NOT EXISTS users
(
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    email      VARCHAR(255) NOT NULL UNIQUE,
    username   VARCHAR(100) NOT NULL,
    password   VARCHAR(255) NOT NULL,
    role       ENUM ('USER', 'ADMIN') DEFAULT 'USER',
    avatar_url VARCHAR(500),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_email (email)
);

CREATE TABLE IF NOT EXISTS artists
(
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(255) NOT NULL,
    bio        TEXT,
    image_url  VARCHAR(500),
    verified   BOOLEAN      DEFAULT FALSE,
    created_at DATETIME     DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_artists_name (name)
);

CREATE TABLE IF NOT EXISTS albums
(
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    title        VARCHAR(255)                     NOT NULL,
    artist_id    BIGINT                           NOT NULL,
    cover_url    VARCHAR(500),
    release_date DATE,
    album_type   ENUM ('ALBUM', 'EP', 'SINGLE') DEFAULT 'ALBUM',
    created_at   DATETIME                         DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_album_artist FOREIGN KEY (artist_id) REFERENCES artists (id) ON DELETE CASCADE,
    INDEX idx_albums_artist (artist_id)
);

CREATE TABLE IF NOT EXISTS songs
(
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    title         VARCHAR(255) NOT NULL,
    artist_id     BIGINT       NOT NULL,
    album_id      BIGINT,
    duration_secs INT          NOT NULL DEFAULT 0,
    file_path     VARCHAR(500),
    cover_url     VARCHAR(500),
    genre         VARCHAR(100),
    play_count    BIGINT                DEFAULT 0,
    created_at    DATETIME              DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_song_artist FOREIGN KEY (artist_id) REFERENCES artists (id) ON DELETE CASCADE,
    CONSTRAINT fk_song_album FOREIGN KEY (album_id) REFERENCES albums (id) ON DELETE SET NULL,
    INDEX idx_songs_artist (artist_id),
    INDEX idx_songs_album (album_id),
    INDEX idx_songs_genre (genre),
    FULLTEXT INDEX ft_songs_title (title)
);

CREATE TABLE IF NOT EXISTS playlists
(
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    description TEXT,
    cover_url   VARCHAR(500),
    owner_id    BIGINT       NOT NULL,
    is_public   BOOLEAN      DEFAULT TRUE,
    created_at  DATETIME     DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_playlist_owner FOREIGN KEY (owner_id) REFERENCES users (id) ON DELETE CASCADE,
    INDEX idx_playlists_owner (owner_id)
);

CREATE TABLE IF NOT EXISTS playlist_songs
(
    playlist_id BIGINT   NOT NULL,
    song_id     BIGINT   NOT NULL,
    position    INT      NOT NULL DEFAULT 0,
    added_at    DATETIME          DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (playlist_id, song_id),
    CONSTRAINT fk_ps_playlist FOREIGN KEY (playlist_id) REFERENCES playlists (id) ON DELETE CASCADE,
    CONSTRAINT fk_ps_song FOREIGN KEY (song_id) REFERENCES songs (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS liked_songs
(
    user_id  BIGINT   NOT NULL,
    song_id  BIGINT   NOT NULL,
    liked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, song_id),
    CONSTRAINT fk_liked_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_liked_song FOREIGN KEY (song_id) REFERENCES songs (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS play_history
(
    id        BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id   BIGINT   NOT NULL,
    song_id   BIGINT   NOT NULL,
    played_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_history_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_history_song FOREIGN KEY (song_id) REFERENCES songs (id) ON DELETE CASCADE,
    INDEX idx_history_user (user_id),
    INDEX idx_history_played_at (played_at)
);

CREATE TABLE IF NOT EXISTS follows
(
    follower_id BIGINT   NOT NULL,
    artist_id   BIGINT   NOT NULL,
    followed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (follower_id, artist_id),
    CONSTRAINT fk_follow_user FOREIGN KEY (follower_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_follow_artist FOREIGN KEY (artist_id) REFERENCES artists (id) ON DELETE CASCADE
);
