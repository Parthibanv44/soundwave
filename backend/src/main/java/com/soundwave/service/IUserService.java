package com.soundwave.service;

import com.soundwave.dto.response.SongResponse;
import com.soundwave.dto.response.UserResponse;

import java.util.List;

/**
 * Service interface for user profile and music library operations.
 */
public interface IUserService {

    UserResponse getProfile(String email);

    List<SongResponse> getLikedSongs(String email);

    void likeSong(Long songId, String email);

    void unlikeSong(Long songId, String email);

    List<SongResponse> getRecentHistory(String email, int limit);
}
