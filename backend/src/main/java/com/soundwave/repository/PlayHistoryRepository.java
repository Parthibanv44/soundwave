package com.soundwave.repository;

import com.soundwave.entity.PlayHistory;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface PlayHistoryRepository extends JpaRepository<PlayHistory, Long> {

    @Query("SELECT ph FROM PlayHistory ph JOIN FETCH ph.song s JOIN FETCH s.artist WHERE ph.user.id = :userId ORDER BY ph.playedAt DESC")
    List<PlayHistory> findRecentByUserId(@Param("userId") Long userId, Pageable pageable);

    List<PlayHistory> findAllByUserIdAndPlayedAtBetween(Long userId, LocalDateTime start, LocalDateTime end);
}
