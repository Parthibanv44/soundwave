package com.soundwave.controller;

import com.soundwave.dto.response.SongResponse;
import com.soundwave.service.ISongService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/songs")
@RequiredArgsConstructor
@Tag(name = "Songs", description = "Browse and stream songs")
public class SongController {

    private final ISongService songService;

    @GetMapping
    @Operation(summary = "Get all songs (paginated)")
    public ResponseEntity<Page<SongResponse>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "playCount") String sortBy,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(songService.findAll(page, size, sortBy));
    }

    @GetMapping("/top")
    @Operation(summary = "Get top played songs")
    public ResponseEntity<List<SongResponse>> getTopPlayed(
            @RequestParam(defaultValue = "10") int limit) {
        return ResponseEntity.ok(songService.findTopPlayed(limit));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get song by ID")
    public ResponseEntity<SongResponse> getById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        String email = userDetails != null ? userDetails.getUsername() : null;
        return ResponseEntity.ok(songService.findById(id, email));
    }

    @GetMapping("/{id}/stream")
    @Operation(summary = "Stream song audio", description = "Returns audio bytes for streaming. Supports HTTP Range requests.", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<Resource> stream(
            @PathVariable Long id,
            HttpServletRequest request,
            HttpServletResponse response,
            @AuthenticationPrincipal UserDetails userDetails) {
        String email = userDetails != null ? userDetails.getUsername() : null;
        return songService.streamSong(id, request, response, email);
    }
}
