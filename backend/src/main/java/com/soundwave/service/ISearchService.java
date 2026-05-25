package com.soundwave.service;

import com.soundwave.dto.response.SearchResponse;

/**
 * Service interface for full-text search across songs, artists and albums.
 */
public interface ISearchService {

    SearchResponse search(String query, int limit);
}
