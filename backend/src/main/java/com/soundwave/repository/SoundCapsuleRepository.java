package com.soundwave.repository;

import com.soundwave.entity.SoundCapsule;
import com.soundwave.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.List;

@Repository
public interface SoundCapsuleRepository extends JpaRepository<SoundCapsule, Long> {

    Optional<SoundCapsule> findByUserAndYear(User user, Integer year);

    List<SoundCapsule> findByUserOrderByYearDesc(User user);

    boolean existsByUserAndYear(User user, Integer year);

    @Query("SELECT DISTINCT sc.year FROM SoundCapsule sc WHERE sc.user = :user ORDER BY sc.year DESC")
    List<Integer> findYearsByUser(User user);

    @Query("SELECT sc FROM SoundCapsule sc " +
            "LEFT JOIN FETCH sc.topSongs " +
            "LEFT JOIN FETCH sc.topArtists " +
            "WHERE sc.user = :user AND sc.year = :year")
    Optional<SoundCapsule> findByUserAndYearWithDetails(User user, Integer year);
}
