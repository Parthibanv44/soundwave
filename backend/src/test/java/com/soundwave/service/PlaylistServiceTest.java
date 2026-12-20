package com.soundwave.service;

import com.soundwave.dto.request.PlaylistRequest;
import com.soundwave.dto.response.PlaylistResponse;
import com.soundwave.entity.Playlist;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import com.soundwave.entity.Song;
import com.soundwave.service.impl.PlaylistServiceImpl;
import com.soundwave.entity.User;
import com.soundwave.exception.ResourceNotFoundException;
import com.soundwave.exception.UnauthorizedException;
import com.soundwave.repository.PlaylistRepository;
import com.soundwave.repository.SongRepository;
import com.soundwave.repository.UserRepository;
import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.ArrayList;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
@DisplayName("PlaylistService Unit Tests")
class PlaylistServiceTest {

    @Mock
    private PlaylistRepository playlistRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private SongRepository songRepository;
    @Mock
    private ISongService songService;
    @Mock
    private MeterRegistry meterRegistry;
    @Mock
    private Counter counter;

    @InjectMocks
    private PlaylistServiceImpl playlistService;

    private User owner;
    private Playlist playlist;
    private Song song;

    @BeforeEach
    void setUp() {
        owner = User.builder().id(1L).email("owner@test.com").username("Owner").role(User.Role.USER).build();
        playlist = Playlist.builder().id(1L).name("Test Playlist").owner(owner)
                .isPublic(true).songs(new ArrayList<>()).build();
        song = Song.builder().id(10L).title("A Song").build();

        when(meterRegistry.counter(anyString())).thenReturn(counter);
    }

    @Test
    @DisplayName("Should create playlist")
    void create_shouldSaveAndReturnPlaylist() {
        PlaylistRequest request = new PlaylistRequest();
        request.setName("My Playlist");
        request.setIsPublic(true);

        when(userRepository.findByEmail("owner@test.com")).thenReturn(Optional.of(owner));
        when(playlistRepository.save(any(Playlist.class))).thenReturn(playlist);

        PlaylistResponse response = playlistService.create(request, "owner@test.com");

        assertThat(response).isNotNull();
        assertThat(response.getName()).isEqualTo("Test Playlist");
        verify(counter).increment();
    }

    @Test
    @DisplayName("Should delete owned playlist")
    void delete_shouldDelete_whenOwner() {
        when(playlistRepository.findById(1L)).thenReturn(Optional.of(playlist));

        playlistService.delete(1L, "owner@test.com");

        verify(playlistRepository).delete(playlist);
    }

    @Test
    @DisplayName("Should throw UnauthorizedException when non-owner deletes playlist")
    void delete_shouldThrow_whenNotOwner() {
        User other = User.builder().id(2L).email("other@test.com").build();
        Playlist otherPlaylist = Playlist.builder().id(1L).name("P").owner(other)
                .isPublic(false).songs(new ArrayList<>()).build();

        when(playlistRepository.findById(1L)).thenReturn(Optional.of(otherPlaylist));

        assertThatThrownBy(() -> playlistService.delete(1L, "attacker@test.com"))
                .isInstanceOf(UnauthorizedException.class);
    }

    @Test
    @DisplayName("Should add song to playlist")
    void addSong_shouldAddSongToPlaylist() {
        when(playlistRepository.findById(1L)).thenReturn(Optional.of(playlist));
        when(songRepository.findById(10L)).thenReturn(Optional.of(song));
        when(playlistRepository.save(any(Playlist.class))).thenReturn(playlist);
        when(playlistRepository.findByIdWithSongs(1L)).thenReturn(Optional.of(playlist));

        playlistService.addSong(1L, 10L, "owner@test.com");

        assertThat(playlist.getSongs()).contains(song);
    }

    @Test
    @DisplayName("Should throw ResourceNotFoundException for unknown playlist")
    void getById_shouldThrow_whenNotFound() {
        when(playlistRepository.findByIdWithSongs(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> playlistService.getById(99L, "user@test.com"))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
