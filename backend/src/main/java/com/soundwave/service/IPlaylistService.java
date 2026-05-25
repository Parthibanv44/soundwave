package com.soundwave.service;

import com.soundwave.dto.request.PlaylistRequest;
import com.soundwave.dto.response.PlaylistResponse;

import java.util.List;

/**
 * Service interface for playlist CRUD and song management operations.
 */
public interface IPlaylistService {

    List<PlaylistResponse> getUserPlaylists(String email);

    PlaylistResponse getById(Long id, String email);

    PlaylistResponse create(PlaylistRequest request, String email);

    PlaylistResponse update(Long id, PlaylistRequest request, String email);

    void delete(Long id, String email);

    PlaylistResponse addSong(Long playlistId, Long songId, String email);

    void removeSong(Long playlistId, Long songId, String email);
}
