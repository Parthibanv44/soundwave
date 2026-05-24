package com.soundwave.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SongResponse {
    private Long id;
    private String title;
    private ArtistResponse artist;
    private AlbumResponse album;
    private Integer durationSecs;
    private String coverUrl;
    private String genre;
    private Long playCount;
    private boolean liked;
}
