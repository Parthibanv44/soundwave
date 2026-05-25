package com.soundwave.service.impl;

import com.soundwave.dto.request.PlaylistRequest;
import com.soundwave.dto.response.PlaylistResponse;
import com.soundwave.dto.response.SongResponse;
import com.soundwave.dto.response.UserResponse;
import com.soundwave.entity.Playlist;
import com.soundwave.entity.Song;
import com.soundwave.entity.User;
import com.soundwave.exception.ResourceNotFoundException;
import com.soundwave.exception.UnauthorizedException;
import com.soundwave.repository.PlaylistRepository;
import com.soundwave.repository.SongRepository;
import com.soundwave.repository.UserRepository;
import com.soundwave.service.IPlaylistService;
import com.soundwave.service.ISongService;
import io.micrometer.core.instrument.MeterRegistry;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class PlaylistServiceImpl implements IPlaylistService {

    private final PlaylistRepository playlistRepository;
    private final UserRepository userRepository;
    private final SongRepository songRepository;
    private final ISongService songService;
    private final MeterRegistry meterRegistry;

    @Override
    @Transactional(readOnly = true)
    public List<PlaylistResponse> getUserPlaylists(String email) {
        User user = getUser(email);
        return playlistRepository.findByOwnerIdOrderByCreatedAtDesc(user.getId())
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public PlaylistResponse getById(Long id, String email) {
        Playlist playlist = playlistRepository.findByIdWithSongs(id)
                .orElseThrow(() -> new ResourceNotFoundException("Playlist", id));
        if (!playlist.getIsPublic() && !playlist.getOwner().getEmail().equals(email)) {
            throw new UnauthorizedException("Access denied to private playlist");
        }
        return toResponseWithSongs(playlist, email);
    }

    @Override
    @Transactional
    public PlaylistResponse create(PlaylistRequest request, String email) {
        User user = getUser(email);
        Playlist playlist = Playlist.builder()
                .name(request.getName())
                .description(request.getDescription())
                .coverUrl(request.getCoverUrl())
                .owner(user)
                .isPublic(request.getIsPublic())
                .build();
        playlist = playlistRepository.save(playlist);
        meterRegistry.counter("soundwave.playlists.created").increment();
        log.info("Playlist created: id={}, name='{}', owner={}", playlist.getId(), playlist.getName(), email);
        return toResponse(playlist);
    }

    @Override
    @Transactional
    public PlaylistResponse update(Long id, PlaylistRequest request, String email) {
        Playlist playlist = getOwnedPlaylist(id, email);
        playlist.setName(request.getName());
        playlist.setDescription(request.getDescription());
        if (request.getCoverUrl() != null)
            playlist.setCoverUrl(request.getCoverUrl());
        if (request.getIsPublic() != null)
            playlist.setIsPublic(request.getIsPublic());
        return toResponse(playlistRepository.save(playlist));
    }

    @Override
    @Transactional
    public void delete(Long id, String email) {
        Playlist playlist = getOwnedPlaylist(id, email);
        playlistRepository.delete(playlist);
        log.info("Playlist deleted: id={}, owner={}", id, email);
    }

    @Override
    @Transactional
    public PlaylistResponse addSong(Long playlistId, Long songId, String email) {
        Playlist playlist = getOwnedPlaylist(playlistId, email);
        Song song = songRepository.findById(songId)
                .orElseThrow(() -> new ResourceNotFoundException("Song", songId));
        if (!playlist.getSongs().contains(song)) {
            playlist.getSongs().add(song);
            playlistRepository.save(playlist);
        }
        return toResponseWithSongs(playlist, email);
    }

    @Override
    @Transactional
    public void removeSong(Long playlistId, Long songId, String email) {
        Playlist playlist = getOwnedPlaylist(playlistId, email);
        playlist.getSongs().removeIf(s -> s.getId().equals(songId));
        playlistRepository.save(playlist);
    }

    private Playlist getOwnedPlaylist(Long id, String email) {
        Playlist playlist = playlistRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Playlist", id));
        if (!playlist.getOwner().getEmail().equals(email)) {
            throw new UnauthorizedException("You don't own this playlist");
        }
        return playlist;
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
    }

    private PlaylistResponse toResponse(Playlist p) {
        return PlaylistResponse.builder()
                .id(p.getId()).name(p.getName()).description(p.getDescription())
                .coverUrl(p.getCoverUrl())
                .owner(UserResponse.builder().id(p.getOwner().getId()).username(p.getOwner().getUsername()).build())
                .isPublic(p.getIsPublic()).trackCount(p.getSongs().size())
                .build();
    }

    private PlaylistResponse toResponseWithSongs(Playlist p, String email) {
        User currentUser = email != null ? userRepository.findByEmail(email).orElse(null) : null;
        List<SongResponse> songs = p.getSongs().stream()
                .map(s -> songService.toResponse(s, currentUser)).collect(Collectors.toList());
        PlaylistResponse r = toResponse(p);
        r.setSongs(songs);
        return r;
    }
}
