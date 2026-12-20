package com.soundwave.entity;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "sound_capsules", uniqueConstraints = {
        @UniqueConstraint(columnNames = { "user_id", "year" })
})
@EntityListeners(AuditingEntityListener.class)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SoundCapsule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private Integer year;

    @Column(name = "total_minutes_listened")
    @Builder.Default
    private Integer totalMinutesListened = 0;

    // Many-to-Many with Song for top songs
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(name = "sound_capsule_top_songs", joinColumns = @JoinColumn(name = "capsule_id"), inverseJoinColumns = @JoinColumn(name = "song_id"))
    @OrderColumn(name = "position")
    @Builder.Default
    private List<Song> topSongs = new ArrayList<>();

    // Many-to-Many with Artist for top artists
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(name = "sound_capsule_top_artists", joinColumns = @JoinColumn(name = "capsule_id"), inverseJoinColumns = @JoinColumn(name = "artist_id"))
    @OrderColumn(name = "position")
    @Builder.Default
    private List<Artist> topArtists = new ArrayList<>();

    // Element collection for genres (max 5)
    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(name = "sound_capsule_top_genres", joinColumns = @JoinColumn(name = "capsule_id"))
    @Column(name = "genre", length = 100)
    @OrderColumn(name = "position")
    @Builder.Default
    private List<String> topGenres = new ArrayList<>();

    @Column(name = "generated_at")
    private LocalDateTime generatedAt;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
