package com.soundwave.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SearchResponse {
    private List<SongResponse> songs;
    private List<ArtistResponse> artists;
    private List<AlbumResponse> albums;
    private int totalResults;
}
