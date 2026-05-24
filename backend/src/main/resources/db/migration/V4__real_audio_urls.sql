-- =====================================================
-- SoundWave V4 - Real Audio URLs (Bundled Static Files)
-- Flyway Migration: V4__real_audio_urls.sql
--
-- Points file_path to real MP3s bundled with the app
-- served at http://localhost:8080/audio/<filename>
-- via Spring Boot's static resource serving.
--
-- All 5 tracks: Kevin MacLeod (incompetech.com)
-- CC BY 3.0 - https://creativecommons.org/licenses/by/3.0/
-- =====================================================

-- Mood mapping:
--   happy-upbeat.mp3   = "Happy Happy Game Show" (bright, energetic pop)
--   energetic-pop.mp3  = "Funky Chunk"           (R&B / dance grooves)
--   chill-vibes.mp3    = "Backed Vibes Clean"    (smooth, mellow R&B)
--   dance-pop.mp3      = "Carefree"              (light, uplifting dance)
--   pop-ballad.mp3     = "Impact Moderato"       (orchestral, cinematic)

UPDATE songs SET file_path = '/audio/happy-upbeat.mp3',   duration_secs = 184 WHERE id = 1;   -- Starboy
UPDATE songs SET file_path = '/audio/chill-vibes.mp3',    duration_secs = 211 WHERE id = 2;   -- Die For You
UPDATE songs SET file_path = '/audio/energetic-pop.mp3',  duration_secs = 193 WHERE id = 3;   -- Blinding Lights
UPDATE songs SET file_path = '/audio/chill-vibes.mp3',    duration_secs = 211 WHERE id = 4;   -- Save Your Tears
UPDATE songs SET file_path = '/audio/happy-upbeat.mp3',   duration_secs = 184 WHERE id = 5;   -- Levitating
UPDATE songs SET file_path = '/audio/energetic-pop.mp3',  duration_secs = 193 WHERE id = 6;   -- Don't Start Now
UPDATE songs SET file_path = '/audio/dance-pop.mp3',      duration_secs = 203 WHERE id = 7;   -- Physical
UPDATE songs SET file_path = '/audio/pop-ballad.mp3',     duration_secs = 182 WHERE id = 8;   -- Do I Wanna Know?
UPDATE songs SET file_path = '/audio/energetic-pop.mp3',  duration_secs = 193 WHERE id = 9;   -- R U Mine?
UPDATE songs SET file_path = '/audio/pop-ballad.mp3',     duration_secs = 182 WHERE id = 10;  -- Why'd You Call Me
UPDATE songs SET file_path = '/audio/pop-ballad.mp3',     duration_secs = 182 WHERE id = 11;  -- Happier Than Ever
UPDATE songs SET file_path = '/audio/chill-vibes.mp3',    duration_secs = 211 WHERE id = 12;  -- NDA
UPDATE songs SET file_path = '/audio/happy-upbeat.mp3',   duration_secs = 184 WHERE id = 13;  -- Shape of You
UPDATE songs SET file_path = '/audio/dance-pop.mp3',      duration_secs = 203 WHERE id = 14;  -- Perfect
UPDATE songs SET file_path = '/audio/energetic-pop.mp3',  duration_secs = 193 WHERE id = 15;  -- Castle on the Hill
