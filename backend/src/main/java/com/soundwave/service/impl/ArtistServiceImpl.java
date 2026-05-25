package com.soundwave.service.impl;

import com.soundwave.dto.response.AlbumResponse;
import com.soundwave.dto.response.ArtistResponse;
import com.soundwave.entity.Album;
import com.soundwave.entity.Artist;
import com.soundwave.exception.ResourceNotFoundException;
import com.soundwave.repository.AlbumRepository;
import com.soundwave.repository.ArtistRepository;
import com.soundwave.repository.UserRepository;
import com.soundwave.service.IArtistService;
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
public class ArtistServiceImpl implements IArtistService {

    private final ArtistRepository artistRepository;
    private final AlbumRepository albumRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public Page<ArtistResponse> findAll(int page, int size) {
        return artistRepository.findAll(PageRequest.of(page, size)).map(this::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public ArtistResponse findById(Long id) {
        return artistRepository.findById(id)
                .map(this::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Artist", id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<AlbumResponse> getAlbums(Long artistId) {
        artistRepository.findById(artistId)
                .orElseThrow(() -> new ResourceNotFoundException("Artist", artistId));
        return albumRepository.findByArtistIdOrderByReleaseDateDesc(artistId)
                .stream().map(this::toAlbumResponse).collect(Collectors.toList());
    }

    @Override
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

    @Override
    @Transactional
    public void unfollowArtist(Long artistId, String email) {
        artistRepository.findById(artistId)
                .orElseThrow(() -> new ResourceNotFoundException("Artist", artistId));
        userRepository.findByEmail(email).ifPresent(user -> {
            user.getFollowedArtists().removeIf(a -> a.getId().equals(artistId));
            userRepository.save(user);
        });
    }

    @Override
    public ArtistResponse toResponse(Artist a) {
        return ArtistResponse.builder()
                .id(a.getId()).name(a.getName()).bio(a.getBio())
                .imageUrl(a.getImageUrl()).verified(a.getVerified())
                .build();
    }

    @Override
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
