package com.soundwave.service.impl;

import com.soundwave.dto.response.SearchResponse;
import com.soundwave.repository.AlbumRepository;
import com.soundwave.repository.ArtistRepository;
import com.soundwave.repository.SongRepository;
import com.soundwave.service.IArtistService;
import com.soundwave.service.ISearchService;
import com.soundwave.service.ISongService;
import io.micrometer.core.instrument.MeterRegistry;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class SearchServiceImpl implements ISearchService {

    private final SongRepository songRepository;
    private final ArtistRepository artistRepository;
    private final AlbumRepository albumRepository;
    private final ISongService songService;
    private final IArtistService artistService;
    private final MeterRegistry meterRegistry;

    @Override
    @Transactional(readOnly = true)
    public SearchResponse search(String query, int limit) {
        meterRegistry.counter("soundwave.search.queries").increment();
        log.info("Search query: '{}'", query);

        var songs = songRepository.searchByTitle(query, PageRequest.of(0, limit))
                .stream().map(s -> songService.toResponse(s, null)).collect(Collectors.toList());

        var artists = artistRepository.searchByName(query, PageRequest.of(0, limit))
                .stream().map(artistService::toResponse).collect(Collectors.toList());

        var albums = albumRepository.searchByTitle(query, PageRequest.of(0, limit))
                .stream().map(artistService::toAlbumResponse).collect(Collectors.toList());

        return SearchResponse.builder()
                .songs(songs).artists(artists).albums(albums)
                .totalResults(songs.size() + artists.size() + albums.size())
                .build();
    }
}
