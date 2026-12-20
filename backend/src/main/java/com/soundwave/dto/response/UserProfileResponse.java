package com.soundwave.dto.response;

import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserProfileResponse {

    private UserResponse user;
    private List<ArtistResponse> topArtists;
    private List<SongResponse> topSongs;
    private List<String> topGenres;
    private List<SongResponse> recentlyPlayed;
    private List<SoundCapsuleResponse> soundCapsules;
    private UserStatsResponse stats;
}
