package com.soundwave.repository;

import com.soundwave.entity.Song;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SongRepository extends JpaRepository<Song, Long> {

    Page<Song> findByArtistId(Long artistId, Pageable pageable);

    Page<Song> findByAlbumId(Long albumId, Pageable pageable);

    Page<Song> findByGenreIgnoreCase(String genre, Pageable pageable);

    @Query("SELECT s FROM Song s WHERE LOWER(s.title) LIKE LOWER(CONCAT('%', :query, '%'))")
    Page<Song> searchByTitle(@Param("query") String query, Pageable pageable);

    @Query("SELECT s FROM Song s ORDER BY s.playCount DESC")
    List<Song> findTopPlayed(Pageable pageable);

    @Modifying
    @Query("UPDATE Song s SET s.playCount = s.playCount + 1 WHERE s.id = :id")
    void incrementPlayCount(@Param("id") Long id);

    @Query("SELECT s FROM Song s JOIN s.album a JOIN a.artist ar WHERE ar.id = :artistId ORDER BY s.playCount DESC")
    List<Song> findTopSongsByArtist(@Param("artistId") Long artistId, Pageable pageable);
}
