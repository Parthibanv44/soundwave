package com.soundwave.service;

import com.soundwave.dto.response.SoundCapsuleResponse;
import com.soundwave.entity.User;

import java.util.List;

/**
 * Service interface for Sound Capsule operations.
 * Sound Capsule is an annual listening summary (similar to Spotify Wrapped).
 */
public interface ISoundCapsuleService {

    /**
     * Generate a sound capsule for a specific year and user.
     */
    SoundCapsuleResponse generateCapsule(User user, Integer year);

    /**
     * Get a user's sound capsule for a specific year.
     */
    SoundCapsuleResponse getCapsuleByYear(User user, Integer year);

    /**
     * Get all sound capsules for a user, ordered by year (descending).
     */
    List<SoundCapsuleResponse> getUserCapsules(User user);

    /**
     * Automatically generate capsules for the previous year (called via scheduled
     * task).
     */
    void generateNewYearCapsules();
}
