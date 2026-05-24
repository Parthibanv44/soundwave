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
public class PlaylistResponse {
    private Long id;
    private String name;
    private String description;
    private String coverUrl;
    private UserResponse owner;
    private Boolean isPublic;
    private int trackCount;
    private List<SongResponse> songs;
}
