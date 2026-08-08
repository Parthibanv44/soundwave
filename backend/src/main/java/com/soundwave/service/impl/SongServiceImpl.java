package com.soundwave.service.impl;

import com.soundwave.dto.response.AlbumResponse;
import com.soundwave.dto.response.ArtistResponse;
import com.soundwave.dto.response.SongResponse;
import com.soundwave.entity.Album;
import com.soundwave.entity.Artist;
import com.soundwave.entity.Song;
import com.soundwave.entity.User;
import com.soundwave.exception.ResourceNotFoundException;
import com.soundwave.repository.AlbumRepository;
import com.soundwave.repository.ArtistRepository;
import com.soundwave.repository.SongRepository;
import com.soundwave.repository.UserRepository;
import com.soundwave.service.ISongService;
import io.micrometer.core.instrument.MeterRegistry;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.MalformedURLException;
import java.net.URI;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Set;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class SongServiceImpl implements ISongService {

        private final SongRepository songRepository;
        private final UserRepository userRepository;
        private final MeterRegistry meterRegistry;
        private final AtomicInteger activeStreamsCounter;

        @Value("${soundwave.audio.storage-path:/data/audio}")
        private String audioStoragePath;

        @Override
        @Transactional(readOnly = true)
        public Page<SongResponse> findAll(int page, int size, String sortBy) {
                Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy).descending());
                return songRepository.findAll(pageable).map(song -> toResponse(song, null));
        }

        @Override
        @Transactional(readOnly = true)
        public SongResponse findById(Long id, String currentUserEmail) {
                Song song = songRepository.findById(id)
                                .orElseThrow(() -> new ResourceNotFoundException("Song", id));
                User user = currentUserEmail != null ? userRepository.findByEmail(currentUserEmail).orElse(null) : null;
                return toResponse(song, user);
        }

        @Override
        @Transactional(readOnly = true)
        public List<SongResponse> findTopPlayed(int limit) {
                Pageable pageable = PageRequest.of(0, limit);
                return songRepository.findTopPlayed(pageable).stream()
                                .map(s -> toResponse(s, null))
                                .collect(Collectors.toList());
        }

        @Override
        @Transactional(readOnly = true)
        public Page<SongResponse> findByArtist(Long artistId, int page, int size) {
                return songRepository.findByArtistId(artistId, PageRequest.of(page, size))
                                .map(s -> toResponse(s, null));
        }

        @Override
        @Transactional(readOnly = true)
        public Page<SongResponse> findByAlbum(Long albumId, int page, int size) {
                return songRepository.findByAlbumId(albumId, PageRequest.of(page, size))
                                .map(s -> toResponse(s, null));
        }

        @Override
        @Transactional
        public ResponseEntity<Resource> streamSong(Long id, HttpServletRequest request,
                        HttpServletResponse response, String userEmail) {
                Song song = songRepository.findById(id)
                                .orElseThrow(() -> new ResourceNotFoundException("Song", id));

                // Increment play count & metrics
                songRepository.incrementPlayCount(id);
                meterRegistry.counter("soundwave.songs.streamed").increment();
                activeStreamsCounter.incrementAndGet();

                log.info("Streaming song: id={}, title='{}', user={}", id, song.getTitle(), userEmail);

                try {
                        String filePath = song.getFilePath();

                        // ── Static resource (/audio/filename.mp3) — redirect to Spring's static server
                        // ──
                        if (filePath != null && filePath.startsWith("/audio/")) {
                                ClassPathResource staticResource = new ClassPathResource("static" + filePath);
                                if (!staticResource.exists()) {
                                        activeStreamsCounter.decrementAndGet();
                                        log.warn("Referenced static audio file not found: {}", filePath);
                                        throw new ResourceNotFoundException("Audio file not found: " + filePath);
                                }
                                activeStreamsCounter.decrementAndGet();
                                String baseUrl = request.getScheme() + "://" + request.getServerName()
                                                + ":" + request.getServerPort();
                                return ResponseEntity.status(HttpStatus.FOUND)
                                                .location(URI.create(baseUrl + filePath))
                                                .header(HttpHeaders.CONTENT_TYPE, "audio/mpeg")
                                                .build();
                        }

                        // ── External URL (http/https) — redirect the browser directly ────────
                        if (filePath != null && (filePath.startsWith("http://") || filePath.startsWith("https://"))) {
                                activeStreamsCounter.decrementAndGet();
                                return ResponseEntity.status(HttpStatus.FOUND)
                                                .location(URI.create(filePath))
                                                .header(HttpHeaders.CONTENT_TYPE, "audio/mpeg")
                                                .build();
                        }

                        // ── Local disk file ──────────────────────────────────────────────────
                        Path localPath = Paths.get(audioStoragePath)
                                        .resolve(filePath != null ? filePath.replaceFirst("^/audio/", "") : "");
                        Resource resource;
                        try {
                                resource = new UrlResource(localPath.toUri());
                        } catch (MalformedURLException e) {
                                activeStreamsCounter.decrementAndGet();
                                return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
                        }

                        if (!resource.exists()) {
                                log.warn("Audio file not found on disk: {}", localPath);
                                activeStreamsCounter.decrementAndGet();
                                return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
                        }

                        activeStreamsCounter.decrementAndGet();
                        return ResponseEntity.ok()
                                        .header(HttpHeaders.CONTENT_TYPE, "audio/mpeg")
                                        .header(HttpHeaders.ACCEPT_RANGES, "bytes")
                                        .header(HttpHeaders.CONTENT_DISPOSITION,
                                                        "inline; filename=\"" + song.getTitle() + ".mp3\"")
                                        .body(resource);

                } catch (Exception e) {
                        log.error("Error streaming song {}: {}", id, e.getMessage());
                        activeStreamsCounter.decrementAndGet();
                        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
                }
        }

        @Override
        public SongResponse toResponse(Song song, User currentUser) {
                Set<Song> likedSongs = currentUser != null ? currentUser.getLikedSongs() : Set.of();
                boolean liked = likedSongs.stream().anyMatch(ls -> ls.getId().equals(song.getId()));

                ArtistResponse artistResponse = song.getArtist() != null
                                ? ArtistResponse.builder()
                                                .id(song.getArtist().getId())
                                                .name(song.getArtist().getName())
                                                .imageUrl(song.getArtist().getImageUrl())
                                                .verified(song.getArtist().getVerified())
                                                .build()
                                : null;

                AlbumResponse albumResponse = song.getAlbum() != null
                                ? AlbumResponse.builder()
                                                .id(song.getAlbum().getId())
                                                .title(song.getAlbum().getTitle())
                                                .coverUrl(song.getAlbum().getCoverUrl())
                                                .releaseDate(song.getAlbum().getReleaseDate())
                                                .build()
                                : null;

                return SongResponse.builder()
                                .id(song.getId())
                                .title(song.getTitle())
                                .artist(artistResponse)
                                .album(albumResponse)
                                .durationSecs(song.getDurationSecs())
                                .coverUrl(song.getCoverUrl() != null ? song.getCoverUrl()
                                                : (song.getAlbum() != null ? song.getAlbum().getCoverUrl() : null))
                                .genre(song.getGenre())
                                .playCount(song.getPlayCount())
                                .liked(liked)
                                .build();
        }
}
