package com.soundwave.dto.response;

import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SoundCapsuleResponse {

    private Long id;
    private Integer year;
    private Integer totalMinutesListened;
    private List<SongResponse> topSongs;
    private List<ArtistResponse> topArtists;
    private List<String> topGenres;
}
