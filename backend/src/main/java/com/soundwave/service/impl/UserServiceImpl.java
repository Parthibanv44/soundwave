package com.soundwave.service.impl;

import com.soundwave.dto.response.SongResponse;
import com.soundwave.dto.response.UserResponse;
import com.soundwave.entity.Song;
import com.soundwave.entity.User;
import com.soundwave.exception.ResourceNotFoundException;
import com.soundwave.repository.PlayHistoryRepository;
import com.soundwave.repository.SongRepository;
import com.soundwave.repository.UserRepository;
import com.soundwave.service.ISongService;
import com.soundwave.service.IUserService;
import io.micrometer.core.instrument.MeterRegistry;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserServiceImpl implements IUserService {

    private final UserRepository userRepository;
    private final SongRepository songRepository;
    private final PlayHistoryRepository playHistoryRepository;
    private final ISongService songService;
    private final MeterRegistry meterRegistry;

    @Override
    @Transactional(readOnly = true)
    public UserResponse getProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
        return toResponse(user);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SongResponse> getLikedSongs(String email) {
        User user = userRepository.findByIdWithLikedSongs(
                userRepository.findByEmail(email)
                        .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email)).getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
        return user.getLikedSongs().stream()
                .map(s -> songService.toResponse(s, user)).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void likeSong(Long songId, String email) {
        User user = userRepository.findByIdWithLikedSongs(
                userRepository.findByEmail(email)
                        .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email)).getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
        Song song = songRepository.findById(songId)
                .orElseThrow(() -> new ResourceNotFoundException("Song", songId));
        user.getLikedSongs().add(song);
        userRepository.save(user);
        meterRegistry.counter("soundwave.songs.liked").increment();
        log.info("User {} liked song {}", email, songId);
    }

    @Override
    @Transactional
    public void unlikeSong(Long songId, String email) {
        User user = userRepository.findByIdWithLikedSongs(
                userRepository.findByEmail(email)
                        .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email)).getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
        user.getLikedSongs().removeIf(s -> s.getId().equals(songId));
        userRepository.save(user);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SongResponse> getRecentHistory(String email, int limit) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
        return playHistoryRepository.findRecentByUserId(user.getId(), PageRequest.of(0, limit))
                .stream().map(ph -> songService.toResponse(ph.getSong(), user))
                .collect(Collectors.toList());
    }

    private UserResponse toResponse(User u) {
        return UserResponse.builder()
                .id(u.getId()).email(u.getEmail()).username(u.getUsername())
                .role(u.getRole().name()).avatarUrl(u.getAvatarUrl()).build();
    }
}
