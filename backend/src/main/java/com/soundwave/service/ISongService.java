package com.soundwave.service;

import com.soundwave.dto.response.SongResponse;
import com.soundwave.entity.Song;
import com.soundwave.entity.User;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;

import java.util.List;

/**
 * Service interface for song browsing and streaming operations.
 */
public interface ISongService {

    Page<SongResponse> findAll(int page, int size, String sortBy);

    SongResponse findById(Long id, String currentUserEmail);

    List<SongResponse> findTopPlayed(int limit);

    Page<SongResponse> findByArtist(Long artistId, int page, int size);

    Page<SongResponse> findByAlbum(Long albumId, int page, int size);

    ResponseEntity<Resource> streamSong(Long id, HttpServletRequest request,
                                        HttpServletResponse response, String userEmail);

    /**
     * Utility mapper — also used by PlaylistService, SearchService, UserService.
     */
    SongResponse toResponse(Song song, User currentUser);
}
