package com.soundwave.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AlbumResponse {
    private Long id;
    private String title;
    private ArtistResponse artist;
    private String coverUrl;
    private LocalDate releaseDate;
    private String albumType;
    private int trackCount;
}
