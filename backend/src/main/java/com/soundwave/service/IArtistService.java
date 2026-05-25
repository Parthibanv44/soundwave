package com.soundwave.service;

import com.soundwave.dto.response.AlbumResponse;
import com.soundwave.dto.response.ArtistResponse;
import com.soundwave.entity.Album;
import com.soundwave.entity.Artist;
import org.springframework.data.domain.Page;

import java.util.List;

/**
 * Service interface for artist browsing and follow operations.
 * Also exposes mapper methods used by SearchService.
 */
public interface IArtistService {

    Page<ArtistResponse> findAll(int page, int size);

    ArtistResponse findById(Long id);

    List<AlbumResponse> getAlbums(Long artistId);

    void followArtist(Long artistId, String email);

    void unfollowArtist(Long artistId, String email);

    /**
     * Entity-to-DTO mapper — used by SearchService.
     */
    ArtistResponse toResponse(Artist a);

    /**
     * Entity-to-DTO mapper for albums — used by SearchService.
     */
    AlbumResponse toAlbumResponse(Album a);
}
