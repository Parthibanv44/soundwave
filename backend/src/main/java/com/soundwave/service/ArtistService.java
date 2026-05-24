package com.soundwave.service;

import com.soundwave.dto.response.ArtistResponse;
import com.soundwave.dto.response.AlbumResponse;
import com.soundwave.entity.Artist;
import com.soundwave.entity.Album;
import com.soundwave.exception.ResourceNotFoundException;
import com.soundwave.repository.ArtistRepository;
import com.soundwave.repository.AlbumRepository;
import com.soundwave.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ArtistService {

    private final ArtistRepository artistRepository;
    private final AlbumRepository albumRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public Page<ArtistResponse> findAll(int page, int size) {
        return artistRepository.findAll(PageRequest.of(page, size)).map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public ArtistResponse findById(Long id) {
        return artistRepository.findById(id)
                .map(this::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Artist", id));
    }

    @Transactional(readOnly = true)
    public List<AlbumResponse> getAlbums(Long artistId) {
        artistRepository.findById(artistId)
                .orElseThrow(() -> new ResourceNotFoundException("Artist", artistId));
        return albumRepository.findByArtistIdOrderByReleaseDateDesc(artistId)
                .stream().map(this::toAlbumResponse).collect(Collectors.toList());
    }

    @Transactional
    public void followArtist(Long artistId, String email) {
        Artist artist = artistRepository.findById(artistId)
                .orElseThrow(() -> new ResourceNotFoundException("Artist", artistId));
        userRepository.findByEmail(email).ifPresent(user -> {
            user.getFollowedArtists().add(artist);
            userRepository.save(user);
            log.info("User {} followed artist {}", email, artist.getName());
        });
    }

    @Transactional
    public void unfollowArtist(Long artistId, String email) {
        artistRepository.findById(artistId)
                .orElseThrow(() -> new ResourceNotFoundException("Artist", artistId));
        userRepository.findByEmail(email).ifPresent(user -> {
            user.getFollowedArtists().removeIf(a -> a.getId().equals(artistId));
            userRepository.save(user);
        });
    }

    public ArtistResponse toResponse(Artist a) {
        return ArtistResponse.builder()
                .id(a.getId()).name(a.getName()).bio(a.getBio())
                .imageUrl(a.getImageUrl()).verified(a.getVerified())
                .build();
    }

    public AlbumResponse toAlbumResponse(Album a) {
        return AlbumResponse.builder()
                .id(a.getId()).title(a.getTitle())
                .coverUrl(a.getCoverUrl()).releaseDate(a.getReleaseDate())
                .albumType(a.getAlbumType() != null ? a.getAlbumType().name() : "ALBUM")
                .trackCount(a.getSongs() != null ? a.getSongs().size() : 0)
                .artist(toResponse(a.getArtist()))
                .build();
    }
}
