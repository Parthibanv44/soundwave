package com.soundwave.service.impl;

import com.soundwave.dto.response.ArtistResponse;
import com.soundwave.dto.response.SongResponse;
import com.soundwave.dto.response.SoundCapsuleResponse;
import com.soundwave.entity.Song;
import com.soundwave.entity.SoundCapsule;
import com.soundwave.entity.User;
import com.soundwave.repository.PlayHistoryRepository;
import com.soundwave.repository.SoundCapsuleRepository;
import com.soundwave.repository.UserRepository;
import com.soundwave.service.ISoundCapsuleService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.Year;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class SoundCapsuleServiceImpl implements ISoundCapsuleService {

    private final SoundCapsuleRepository soundCapsuleRepository;
    private final PlayHistoryRepository playHistoryRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public SoundCapsuleResponse generateCapsule(User user, Integer year) {
        log.info("Generating sound capsule for user: {}, year: {}", user.getId(), year);

        // Check if capsule already exists
        if (soundCapsuleRepository.existsByUserAndYear(user, year)) {
            log.warn("Sound capsule already exists for user: {}, year: {}", user.getId(), year);
            return getCapsuleByYear(user, year);
        }

        // Get all plays in the year
        LocalDateTime startOfYear = LocalDateTime.of(year, 1, 1, 0, 0, 0);
        LocalDateTime endOfYear = LocalDateTime.of(year, 12, 31, 23, 59, 59);

        var yearPlays = playHistoryRepository
                .findAllByUserIdAndPlayedAtBetween(user.getId(), startOfYear, endOfYear);

        log.debug("Found {} plays for user {} in year {}", yearPlays.size(), user.getId(), year);

        // If no plays, return empty capsule
        if (yearPlays.isEmpty()) {
            log.warn("No plays found for user {} in year {}", user.getId(), year);
            SoundCapsule capsule = SoundCapsule.builder()
                    .user(user)
                    .year(year)
                    .totalMinutesListened(0)
                    .topSongs(new ArrayList<>())
                    .topArtists(new ArrayList<>())
                    .topGenres(new ArrayList<>())
                    .generatedAt(LocalDateTime.now())
                    .build();
            soundCapsuleRepository.save(capsule);
            return mapToResponse(capsule);
        }

        // 1. Calculate top songs (by play count) - take top 10
        Map<Song, Long> songPlayCounts = yearPlays.stream()
                .map(ph -> ph.getSong())
                .collect(Collectors.groupingByConcurrent(
                        song -> song,
                        Collectors.counting()));

        List<Song> topSongs = songPlayCounts.entrySet().stream()
                .sorted(Map.Entry.<Song, Long>comparingByValue().reversed())
                .limit(10)
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());

        log.debug("Top songs for capsule: {}", topSongs.size());

        // 2. Calculate top artists (from top songs)
        List<String> topArtistIds = topSongs.stream()
                .map(song -> song.getArtist().getId())
                .distinct()
                .map(String::valueOf)
                .limit(5)
                .collect(Collectors.toList());

        var topArtists = topSongs.stream()
                .map(Song::getArtist)
                .distinct()
                .limit(5)
                .collect(Collectors.toList());

        log.debug("Top artists for capsule: {}", topArtists.size());

        // 3. Calculate total listening minutes
        Integer totalMinutes = yearPlays.stream()
                .map(ph -> ph.getSong().getDurationSecs() / 60)
                .reduce(0, Integer::sum);

        log.debug("Total listening minutes: {}", totalMinutes);

        // 4. Get top genres (from top songs)
        List<String> topGenres = topSongs.stream()
                .map(Song::getGenre)
                .filter(Objects::nonNull)
                .distinct()
                .limit(5)
                .collect(Collectors.toList());

        log.debug("Top genres for capsule: {}", topGenres.size());

        // 5. Save capsule
        SoundCapsule capsule = SoundCapsule.builder()
                .user(user)
                .year(year)
                .topSongs(topSongs)
                .topArtists(topArtists)
                .totalMinutesListened(totalMinutes)
                .topGenres(topGenres)
                .generatedAt(LocalDateTime.now())
                .build();

        SoundCapsule savedCapsule = soundCapsuleRepository.save(capsule);
        log.info("Sound capsule generated successfully for user: {}, year: {}", user.getId(), year);

        return mapToResponse(savedCapsule);
    }

    @Override
    @Transactional(readOnly = true)
    public SoundCapsuleResponse getCapsuleByYear(User user, Integer year) {
        log.debug("Fetching sound capsule for user: {}, year: {}", user.getId(), year);

        return soundCapsuleRepository.findByUserAndYearWithDetails(user, year)
                .map(this::mapToResponse)
                .orElseThrow(() -> new RuntimeException(
                        "Sound capsule not found for user: " + user.getId() + ", year: " + year));
    }

    @Override
    @Transactional(readOnly = true)
    public List<SoundCapsuleResponse> getUserCapsules(User user) {
        log.debug("Fetching all sound capsules for user: {}", user.getId());

        return soundCapsuleRepository.findByUserOrderByYearDesc(user)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Scheduled task to generate sound capsules for all users on Jan 1st.
     * This runs once a year automatically.
     */
    @Scheduled(cron = "0 0 1 1 * *") // Run on Jan 1st at 00:00
    @Transactional
    public void generateNewYearCapsules() {
        log.info("Starting automatic sound capsule generation for new year");

        try {
            List<User> allUsers = userRepository.findAll();
            Integer lastYear = Year.now().getValue() - 1;

            for (User user : allUsers) {
                if (!soundCapsuleRepository.existsByUserAndYear(user, lastYear)) {
                    try {
                        generateCapsule(user, lastYear);
                        log.debug("Generated capsule for user: {}", user.getId());
                    } catch (Exception e) {
                        log.error("Error generating capsule for user: {}", user.getId(), e);
                        // Continue with next user
                    }
                }
            }

            log.info("Completed automatic sound capsule generation");
        } catch (Exception e) {
            log.error("Error in scheduled sound capsule generation", e);
        }
    }

    private SoundCapsuleResponse mapToResponse(SoundCapsule capsule) {
        return SoundCapsuleResponse.builder()
                .id(capsule.getId())
                .year(capsule.getYear())
                .totalMinutesListened(capsule.getTotalMinutesListened())
                .topSongs(capsule.getTopSongs() != null ? capsule.getTopSongs().stream()
                        .map(song -> SongResponse.builder()
                                .id(song.getId())
                                .title(song.getTitle())
                                .durationSecs(song.getDurationSecs())
                                .coverUrl(song.getCoverUrl())
                                .genre(song.getGenre())
                                .playCount(song.getPlayCount())
                                .artist(ArtistResponse.builder()
                                        .id(song.getArtist().getId())
                                        .name(song.getArtist().getName())
                                        .bio(song.getArtist().getBio())
                                        .imageUrl(song.getArtist().getImageUrl())
                                        .verified(song.getArtist().getVerified())
                                        .build())
                                .build())
                        .collect(Collectors.toList())
                        : new ArrayList<>())
                .topArtists(capsule.getTopArtists() != null ? capsule.getTopArtists().stream()
                        .map(artist -> ArtistResponse.builder()
                                .id(artist.getId())
                                .name(artist.getName())
                                .bio(artist.getBio())
                                .imageUrl(artist.getImageUrl())
                                .verified(artist.getVerified())
                                .build())
                        .collect(Collectors.toList())
                        : new ArrayList<>())
                .topGenres(capsule.getTopGenres() != null ? capsule.getTopGenres() : new ArrayList<>())
                .build();
    }

    // Helper mappers (simplified versions - you might already have these in your
    // project)
    private static class SongResponseMapper {
        public com.soundwave.dto.response.SongResponse mapToResponse(Song song) {
            return com.soundwave.dto.response.SongResponse.builder()
                    .id(song.getId())
                    .title(song.getTitle())
                    .durationSecs(song.getDurationSecs())
                    .coverUrl(song.getCoverUrl())
                    .genre(song.getGenre())
                    .build();
        }
    }

    private static class ArtistResponseMapper {
        public com.soundwave.dto.response.ArtistResponse mapToResponse(Song song) {
            return com.soundwave.dto.response.ArtistResponse.builder()
                    .id(song.getArtist().getId())
                    .name(song.getArtist().getName())
                    .imageUrl(song.getArtist().getImageUrl())
                    .verified(song.getArtist().getVerified())
                    .build();
        }
    }
}
