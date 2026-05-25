package com.soundwave.controller;

import com.soundwave.dto.request.PlaylistRequest;
import com.soundwave.dto.response.PlaylistResponse;
import com.soundwave.service.IPlaylistService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/playlists")
@RequiredArgsConstructor
@Tag(name = "Playlists", description = "Manage user playlists")
@SecurityRequirement(name = "bearerAuth")
public class PlaylistController {

    private final IPlaylistService playlistService;

    @GetMapping
    @Operation(summary = "Get current user's playlists")
    public ResponseEntity<List<PlaylistResponse>> getMyPlaylists(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(playlistService.getUserPlaylists(userDetails.getUsername()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get playlist by ID with songs")
    public ResponseEntity<PlaylistResponse> getById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        String email = userDetails != null ? userDetails.getUsername() : null;
        return ResponseEntity.ok(playlistService.getById(id, email));
    }

    @PostMapping
    @Operation(summary = "Create a new playlist")
    public ResponseEntity<PlaylistResponse> create(
            @Valid @RequestBody PlaylistRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(playlistService.create(request, userDetails.getUsername()));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a playlist")
    public ResponseEntity<PlaylistResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody PlaylistRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(playlistService.update(id, request, userDetails.getUsername()));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a playlist")
    public ResponseEntity<Void> delete(@PathVariable Long id, @AuthenticationPrincipal UserDetails userDetails) {
        playlistService.delete(id, userDetails.getUsername());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/songs/{songId}")
    @Operation(summary = "Add a song to a playlist")
    public ResponseEntity<PlaylistResponse> addSong(
            @PathVariable Long id,
            @PathVariable Long songId,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(playlistService.addSong(id, songId, userDetails.getUsername()));
    }

    @DeleteMapping("/{id}/songs/{songId}")
    @Operation(summary = "Remove a song from a playlist")
    public ResponseEntity<Void> removeSong(
            @PathVariable Long id,
            @PathVariable Long songId,
            @AuthenticationPrincipal UserDetails userDetails) {
        playlistService.removeSong(id, songId, userDetails.getUsername());
        return ResponseEntity.noContent().build();
    }
}
