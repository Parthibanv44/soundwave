package com.soundwave.dto.response;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserStatsResponse {

    private Integer totalSongsLiked;
    private Integer totalPlaylistsCreated;
    private Integer totalFollowers;
    private Integer totalFollowing;
    private Integer totalMinutesListened;
    private Integer averagePlaylistSize;
}
