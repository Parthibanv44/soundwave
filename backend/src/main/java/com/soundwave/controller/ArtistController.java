package com.soundwave.controller;

import com.soundwave.dto.response.AlbumResponse;
import com.soundwave.dto.response.ArtistResponse;
import com.soundwave.service.IArtistService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/artists")
@RequiredArgsConstructor
@Tag(name = "Artists", description = "Browse artists and manage follows")
public class ArtistController {

    private final IArtistService artistService;

    @GetMapping
    @Operation(summary = "List all artists (paginated)")
    public ResponseEntity<Page<ArtistResponse>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(artistService.findAll(page, size));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get artist by ID")
    public ResponseEntity<ArtistResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(artistService.findById(id));
    }

    @GetMapping("/{id}/albums")
    @Operation(summary = "Get albums by artist")
    public ResponseEntity<List<AlbumResponse>> getAlbums(@PathVariable Long id) {
        return ResponseEntity.ok(artistService.getAlbums(id));
    }

    @PostMapping("/{id}/follow")
    @Operation(summary = "Follow an artist", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<Void> follow(@PathVariable Long id, @AuthenticationPrincipal UserDetails userDetails) {
        artistService.followArtist(id, userDetails.getUsername());
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}/follow")
    @Operation(summary = "Unfollow an artist", security = @SecurityRequirement(name = "bearerAuth"))
    public ResponseEntity<Void> unfollow(@PathVariable Long id, @AuthenticationPrincipal UserDetails userDetails) {
        artistService.unfollowArtist(id, userDetails.getUsername());
        return ResponseEntity.noContent().build();
    }
}
