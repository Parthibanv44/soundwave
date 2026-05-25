package com.soundwave.controller;

import com.soundwave.dto.response.SongResponse;
import com.soundwave.dto.response.UserResponse;
import com.soundwave.service.IUserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Tag(name = "Users", description = "User profile, liked songs, and listening history")
@SecurityRequirement(name = "bearerAuth")
public class UserController {

    private final IUserService userService;

    @GetMapping("/me")
    @Operation(summary = "Get current user profile")
    public ResponseEntity<UserResponse> getProfile(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(userService.getProfile(userDetails.getUsername()));
    }

    @GetMapping("/me/liked-songs")
    @Operation(summary = "Get liked songs")
    public ResponseEntity<List<SongResponse>> getLikedSongs(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(userService.getLikedSongs(userDetails.getUsername()));
    }

    @PostMapping("/me/liked-songs/{songId}")
    @Operation(summary = "Like a song")
    public ResponseEntity<Void> likeSong(@PathVariable Long songId, @AuthenticationPrincipal UserDetails userDetails) {
        userService.likeSong(songId, userDetails.getUsername());
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/me/liked-songs/{songId}")
    @Operation(summary = "Unlike a song")
    public ResponseEntity<Void> unlikeSong(@PathVariable Long songId,
            @AuthenticationPrincipal UserDetails userDetails) {
        userService.unlikeSong(songId, userDetails.getUsername());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me/history")
    @Operation(summary = "Get recently played songs")
    public ResponseEntity<List<SongResponse>> getHistory(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "20") int limit) {
        return ResponseEntity.ok(userService.getRecentHistory(userDetails.getUsername(), limit));
    }
}
