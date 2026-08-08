package com.soundwave.service;

import com.soundwave.dto.response.SongResponse;
import com.soundwave.entity.Artist;
import com.soundwave.entity.Song;
import com.soundwave.exception.ResourceNotFoundException;
import com.soundwave.repository.SongRepository;
import com.soundwave.repository.UserRepository;
import com.soundwave.service.impl.SongServiceImpl;
import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("SongService Unit Tests")
class SongServiceTest {

    @Mock
    private SongRepository songRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private MeterRegistry meterRegistry;
    @Mock
    private Counter counter;
    @Mock
    private AtomicInteger activeStreamsCounter;

    @InjectMocks
    private SongServiceImpl songService;

    private Song testSong;
    private Artist testArtist;

    @BeforeEach
    void setUp() {
        testArtist = Artist.builder().id(1L).name("Test Artist").verified(true).build();
        testSong = Song.builder()
                .id(1L).title("Test Song").artist(testArtist)
                .durationSecs(200).genre("Pop").playCount(1000L).build();
    }

    @Test
    @DisplayName("Should find all songs with pagination")
    void findAll_shouldReturnPagedSongs() {
        Page<Song> songPage = new PageImpl<>(List.of(testSong));
        when(songRepository.findAll(any(Pageable.class))).thenReturn(songPage);

        Page<SongResponse> result = songService.findAll(0, 20, "playCount");

        assertThat(result).isNotNull();
        assertThat(result.getContent()).hasSize(1);
        assertThat(result.getContent().get(0).getTitle()).isEqualTo("Test Song");
    }

    @Test
    @DisplayName("Should find song by ID")
    void findById_shouldReturnSong_whenExists() {
        when(songRepository.findById(1L)).thenReturn(Optional.of(testSong));

        SongResponse response = songService.findById(1L, null);

        assertThat(response).isNotNull();
        assertThat(response.getId()).isEqualTo(1L);
        assertThat(response.getTitle()).isEqualTo("Test Song");
        assertThat(response.getArtist().getName()).isEqualTo("Test Artist");
    }

    @Test
    @DisplayName("Should throw ResourceNotFoundException when song not found")
    void findById_shouldThrow_whenNotFound() {
        when(songRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> songService.findById(99L, null))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("99");
    }

    @Test
    @DisplayName("Should return top played songs")
    void findTopPlayed_shouldReturnLimitedList() {
        when(songRepository.findTopPlayed(any(Pageable.class))).thenReturn(List.of(testSong));

        List<SongResponse> result = songService.findTopPlayed(10);

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getPlayCount()).isEqualTo(1000L);
    }

    @Test
    @DisplayName("Song response should not include liked flag when no user")
    void toResponse_shouldSetLikedFalse_whenNoUser() {
        SongResponse response = songService.toResponse(testSong, null);

        assertThat(response.isLiked()).isFalse();
        assertThat(response.getTitle()).isEqualTo("Test Song");
        assertThat(response.getGenre()).isEqualTo("Pop");
    }
}
