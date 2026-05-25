package com.soundwave.controller;

import com.soundwave.dto.response.SearchResponse;
import com.soundwave.service.ISearchService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/search")
@RequiredArgsConstructor
@Tag(name = "Search", description = "Search songs, artists, and albums")
public class SearchController {

    private final ISearchService searchService;

    @GetMapping
    @Operation(summary = "Search catalog", description = "Search across songs, artists, and albums by keyword")
    public ResponseEntity<SearchResponse> search(
            @RequestParam String q,
            @RequestParam(defaultValue = "10") int limit) {
        return ResponseEntity.ok(searchService.search(q, limit));
    }
}
